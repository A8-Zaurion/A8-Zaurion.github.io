#!/usr/bin/env python3
"""
自动同步 A8-Zaurion 全部公开 GitHub 仓库与实时统计到 data/repos.json。
零第三方依赖，在 GitHub Actions 中使用内置 GITHUB_TOKEN 运行，确保官网永不触发游客 API 限流。
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import pathlib
import urllib.error
import urllib.request

USERNAME = os.environ.get("GITHUB_USERNAME", "A8-Zaurion")
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUTPUT_PATH = ROOT / "data" / "repos.json"

SKIP_REPOS = {
    USERNAME.lower(),
    f"{USERNAME.lower()}.github.io",
    "python-100-days-reference",
}

CURATED_META: dict[str, dict] = {
    "ashare-news-system": {
        "title": "A 股短线消息面 AI 交易系统",
        "desc": "52 源实时情报采集 → AI 智能初筛 → 模拟盘推演 → 胜率复盘闭环。",
        "category": "quant",
        "featured": True,
        "tags": ["AI Pipeline", "Quant", "HTML"],
        "priority": 100,
    },
    "stockdb": {
        "title": "五端联动本地股票数据引擎",
        "desc": "本地股票数据库与同步工具，支持 Browser / Excel / HTTP / Python / MCP 五种调用方式。",
        "category": "quant",
        "featured": True,
        "tags": ["Python", "MCP", "Database"],
        "priority": 98,
    },
    "camera-mouse": {
        "title": "眸指 · 计算机视觉隔空控鼠系统",
        "desc": "基于摄像头实时视觉识别，把眼神与手部动作转化为零接触桌面鼠标操控。",
        "category": "ai",
        "featured": True,
        "tags": ["Python", "OpenCV", "MIT"],
        "priority": 96,
    },
    "zaurion-obsidian-skill": {
        "title": "Obsidian AI Agent 知识库自动化 Skill",
        "desc": "让 AI 智能体直接编排、沉淀与检索个人 Obsidian 知识库，打造第二大脑流水线。",
        "category": "ai",
        "featured": True,
        "tags": ["AI Agent", "Skill", "Obsidian"],
        "priority": 94,
    },
    "pindou-seo-geo-promotion": {
        "title": "拼豆拾趣 SEO / GEO 推广自动化工具",
        "desc": "面向「拼豆拾趣」微信小程序的搜索引擎与生成式引擎优化（SEO/GEO）素材与发布工具。",
        "category": "creative",
        "featured": False,
        "tags": ["Python", "拼豆拾趣", "SEO/GEO"],
        "priority": 90,
    },
    "etf-intraday-grid": {
        "title": "日经 ETF 日内网格策略与 T+0 信号工具",
        "desc": "ETF 日内网格交易研究、全市场 T+0 标的筛选与实盘信号辅助。",
        "category": "quant",
        "featured": False,
        "tags": ["Python", "ETF Grid"],
        "priority": 86,
    },
    "gold-arbitrage-system": {
        "title": "黄金跨市场套利研究系统",
        "desc": "面向黄金跨市场价差监控与套利机会建模的量化研究工具。",
        "category": "quant",
        "featured": False,
        "tags": ["Python", "Arbitrage"],
        "priority": 84,
    },
    "us-stock-prepost": {
        "title": "美股盘前盘后数据与异动监控",
        "desc": "追踪美股盘前盘后实时行情变化与异动提醒脚本。",
        "category": "quant",
        "featured": False,
        "tags": ["Python", "US Stock"],
        "priority": 82,
    },
    "a-share-data-updater": {
        "title": "A 股历史行情数据增量同步引擎",
        "desc": "自动化下载、清洗与增量维护本地 A 股历史日线/分钟数据。",
        "category": "quant",
        "featured": False,
        "tags": ["Python", "ETL"],
        "priority": 80,
    },
    "a-share-n-pattern-research": {
        "title": "A 股 N 型战法量化研究框架",
        "desc": "针对经典 N 型价格形态的规则建模、回测与筛选实验框架。",
        "category": "quant",
        "featured": False,
        "tags": ["Quant", "Strategy"],
        "priority": 78,
    },
    "yeren-band-strategy": {
        "title": "波段交易策略研究与验证",
        "desc": "趋势波段择时信号研究与历史回测分析项目。",
        "category": "quant",
        "featured": False,
        "tags": ["Quant", "Backtest"],
        "priority": 76,
    },
    "computer-use-quiz-kit": {
        "title": "桌面端 Computer Use 自动化工具包",
        "desc": "面向桌面界面的 Computer Use 自动化执行与测验工具集。",
        "category": "ai",
        "featured": False,
        "tags": ["PowerShell", "Automation", "MIT"],
        "priority": 74,
    },
    "claude-ip-check": {
        "title": "AI 节点 IP 连通性与环境检测工具",
        "desc": "快速检测 AI 服务节点 IP 质量、连通性与本地网络环境。",
        "category": "ai",
        "featured": False,
        "tags": ["Network", "CLI"],
        "priority": 72,
    },
    "ocs-kit": {
        "title": "OCS 快速部署与编排工具包",
        "desc": "轻量化 OCS 自动化环境搭建与脚本工具集合。",
        "category": "ai",
        "featured": False,
        "tags": ["JavaScript", "Tooling"],
        "priority": 70,
    },
    "lingjing-shanhai": {
        "title": "灵境山海漫游 · 交互视觉体验",
        "desc": "融合东方幻想与 Web 前端交互的视觉漫游创意项目。",
        "category": "creative",
        "featured": False,
        "tags": ["JavaScript", "Visual", "MIT"],
        "priority": 68,
    },
    "vibe-knowledge-film": {
        "title": "AI 知识短片工作流与视觉实验",
        "desc": "探索 AI 驱动的知识可视化短片自动化制作管线。",
        "category": "creative",
        "featured": False,
        "tags": ["JavaScript", "AIGC"],
        "priority": 66,
    },
    "valorant-concept-prompt": {
        "title": "视觉概念生成 Prompt 体系实验",
        "desc": "面向赛博与战术射击风格的概念视觉提示词工程实验库。",
        "category": "creative",
        "featured": False,
        "tags": ["Prompt", "Concept Art"],
        "priority": 64,
    },
    "adb-qq-safe-demo": {
        "title": "ADB 自动化离线合成目录演示",
        "desc": "使用虚构示例数据进行离线合成目录与自动化流程演示。",
        "category": "ai",
        "featured": False,
        "tags": ["Python", "ADB", "MIT"],
        "priority": 50,
    },
    "jipin-sanguozhi-control": {
        "title": "交互控制脚本实验",
        "desc": "基于 JavaScript 的自动化交互控制实验项目。",
        "category": "creative",
        "featured": False,
        "tags": ["JavaScript", "Control"],
        "priority": 45,
    },
}

GRAPHQL_QUERY = """
query($login: String!) {
  user(login: $login) {
    repositories(first: 100, privacy: PUBLIC, ownerAffiliations: OWNER, isFork: false, orderBy: {field: UPDATED_AT, direction: DESC}) {
      totalCount
      nodes {
        name
        description
        url
        stargazerCount
        forkCount
        updatedAt
        primaryLanguage { name }
        repositoryTopics(first: 5) {
          nodes { topic { name } }
        }
      }
    }
    contributionsCollection {
      totalCommitContributions
      restrictedContributionsCount
    }
  }
}
"""


def infer_category(name: str, desc: str) -> str:
    text = f"{name} {desc}".lower()
    if any(k in text for k in ("stock", "share", "etf", "gold", "quant", "trade", "grid", "band", "arbitrage")):
        return "quant"
    if any(k in text for k in ("ai", "agent", "skill", "claude", "mcp", "mouse", "quiz", "adb", "auto", "ocs")):
        return "ai"
    return "creative"


def fetch_live(username: str, token: str) -> dict:
    body = json.dumps({"query": GRAPHQL_QUERY, "variables": {"login": username}}).encode("utf-8")
    req = urllib.request.Request(
        "https://api.github.com/graphql",
        data=body,
        headers={
            "Authorization": f"bearer {token}",
            "Content-Type": "application/json",
            "User-Agent": "A8-Zaurion-Site-Sync",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        raw = json.loads(resp.read().decode("utf-8"))

    if "errors" in raw:
        raise RuntimeError(f"GraphQL errors: {raw['errors']}")

    user = raw["data"]["user"]
    nodes = user["repositories"]["nodes"]
    contrib = user["contributionsCollection"]
    annual_commits = contrib["totalCommitContributions"] + contrib["restrictedContributionsCount"]

    items = []
    for node in nodes:
        slug = node["name"]
        if slug.lower() in SKIP_REPOS:
            continue
        curated = CURATED_META.get(slug, {})
        lang = (node.get("primaryLanguage") or {}).get("name") or "Code"
        topics = [t["topic"]["name"] for t in (node.get("repositoryTopics") or {}).get("nodes", [])]
        raw_desc = (node.get("description") or "").strip()
        tags = curated.get("tags") or ([lang] + topics[:2])
        items.append(
            {
                "slug": slug,
                "title": curated.get("title") or slug,
                "desc": curated.get("desc") or raw_desc or f"GitHub 公开开源仓库（{lang}），点击查看完整源码与文档。",
                "category": curated.get("category") or infer_category(slug, raw_desc),
                "featured": bool(curated.get("featured", False)),
                "tags": tags[:3],
                "language": lang,
                "stars": int(node.get("stargazerCount", 0)),
                "forks": int(node.get("forkCount", 0)),
                "updated": str(node.get("updatedAt", ""))[:10],
                "url": node["url"],
                "_priority": curated.get("priority", 60),
            }
        )

    items.sort(key=lambda r: (r["featured"], r["stars"], r["_priority"], r["updated"]), reverse=True)
    for r in items:
        r.pop("_priority", None)

    return {
        "synced_at": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),
        "stats": {
            "public_repos": user["repositories"]["totalCount"],
            "annual_commits": annual_commits,
            "total_stars": sum(r["stars"] for r in items),
        },
        "repos": items,
    }


def fallback_payload() -> dict:
    items = []
    for slug, meta in sorted(CURATED_META.items(), key=lambda kv: kv[1].get("priority", 0), reverse=True):
        items.append(
            {
                "slug": slug,
                "title": meta["title"],
                "desc": meta["desc"],
                "category": meta["category"],
                "featured": bool(meta.get("featured", False)),
                "tags": meta["tags"][:3],
                "language": meta["tags"][0] if meta["tags"] else "Code",
                "stars": 0,
                "forks": 0,
                "updated": "2026-12-25",
                "url": f"https://github.com/{USERNAME}/{slug}",
            }
        )
    return {
        "synced_at": "2026-12-25 UTC",
        "stats": {
            "public_repos": 22,
            "annual_commits": 141,
            "total_stars": 0,
        },
        "repos": items,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Sync GitHub repositories to data/repos.json")
    parser.add_argument("--fallback", action="store_true", help="Generate baseline snapshot without API calls")
    args = parser.parse_args()

    token = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN")
    if args.fallback or not token:
        payload = fallback_payload()
    else:
        try:
            payload = fetch_live(USERNAME, token)
        except (urllib.error.URLError, RuntimeError, KeyError) as exc:
            print(f"[warn] API sync failed, using fallback snapshot: {exc}")
            payload = fallback_payload()

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[ok] Synced {len(payload['repos'])} repos -> {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
