(() => {
  "use strict";

  // =========================================================================
  // 0. ADAPTIVE DEVICE & INPUT CAPABILITY DETECTION (DESKTOP / MOBILE)
  // =========================================================================
  const coarseMedia = window.matchMedia("(hover: none), (pointer: coarse)");
  const compactMedia = window.matchMedia("(max-width: 768px)");
  const reducedMotionMedia = window.matchMedia("(prefers-reduced-motion: reduce)");

  const device = {
    isTouch: coarseMedia.matches,
    isCompact: compactMedia.matches,
    reducedMotion: reducedMotionMedia.matches,
  };

  function syncDeviceProfile() {
    device.isTouch = coarseMedia.matches;
    device.isCompact = compactMedia.matches;
    device.reducedMotion = reducedMotionMedia.matches;
    document.documentElement.dataset.device = device.isCompact ? "mobile" : "desktop";
    document.documentElement.dataset.input = device.isTouch ? "touch" : "mouse";
  }

  syncDeviceProfile();

  function watchMedia(mql, cb) {
    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", cb);
    } else if (typeof mql.addListener === "function") {
      mql.addListener(cb);
    }
  }

  // =========================================================================
  // 1. FULLSCREEN INTERACTIVE CYBERPUNK 2077 CANVAS ENGINE
  // =========================================================================
  const canvas = document.getElementById("cyber-canvas");
  const ctx = canvas.getContext("2d");

  let W = window.innerWidth;
  let H = window.innerHeight;
  let lastInitW = W;
  let lastInitH = H;
  let dpr = Math.min(window.devicePixelRatio || 1, device.isCompact ? 1.5 : 2);

  const COLORS = ["#00F0FF", "#FCEE0A", "#FF006E", "#00FF9F", "#B565FF"];
  let fxMode = "attract"; // "attract" | "repulse" | "vortex"
  let gridOffset = 0;

  const mouse = {
    x: W * 0.5,
    y: H * 0.45,
    tx: W * 0.5,
    ty: H * 0.45,
    vx: 0,
    vy: 0,
    active: false,
    down: false,
  };

  const touchTap = {
    active: false,
    x: 0,
    y: 0,
    moved: false,
    interactive: false,
  };

  const particles = [];
  const trail = [];
  const shockwaves = [];
  const sparks = [];

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, device.isCompact ? 1.5 : 2);
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initParticles() {
    particles.length = 0;
    lastInitW = W;
    lastInitH = H;
    const isLightMode = device.isCompact || device.isTouch;
    const count = device.reducedMotion
      ? 24
      : isLightMode
      ? Math.min(40, Math.max(26, Math.floor((W * H) / 11000)))
      : Math.min(130, Math.max(70, Math.floor((W * H) / 14500)));

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * (isLightMode ? 0.65 : 0.9),
        vy: (Math.random() - 0.5) * (isLightMode ? 0.65 : 0.9),
        r: Math.random() * (isLightMode ? 1.8 : 2.1) + 1.0,
        color: COLORS[i % COLORS.length],
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  function triggerShockwave(x, y, power = 1) {
    if (device.reducedMotion) return;
    const scale = device.isCompact ? 0.78 : 1;
    shockwaves.push({
      x,
      y,
      r: 8,
      maxR: (220 + Math.random() * 110) * power * scale,
      alpha: 0.95,
      color: Math.random() > 0.45 ? "#00F0FF" : "#FF006E",
    });
    shockwaves.push({
      x,
      y,
      r: 2,
      maxR: (140 + Math.random() * 70) * power * scale,
      alpha: 0.85,
      color: "#FCEE0A",
    });

    const sparkCount = Math.floor((device.isCompact ? 14 : 24) * power);
    for (let i = 0; i < sparkCount; i++) {
      const ang = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.35;
      const spd = (2.8 + Math.random() * 6.5) * power * scale;
      sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 1,
        decay: 0.018 + Math.random() * 0.02,
        size: 1.8 + Math.random() * 2.4,
        color: COLORS[i % COLORS.length],
      });
    }

    const blastRadius = 290 * power * scale;
    for (const p of particles) {
      const dx = p.x - x;
      const dy = p.y - y;
      const dist = Math.hypot(dx, dy);
      if (dist > 1 && dist < blastRadius) {
        const force = ((1 - dist / blastRadius) * 9.5) * power * scale;
        p.vx += (dx / dist) * force;
        p.vy += (dy / dist) * force;
      }
    }
  }

  function drawCyberGrid() {
    const horizonY = H * 0.62 + ((mouse.y / H) - 0.5) * 44;
    const vanishX = W * 0.5 + ((mouse.x / W) - 0.5) * 140;

    const hGlow = ctx.createRadialGradient(vanishX, horizonY, 10, vanishX, horizonY, W * 0.65);
    hGlow.addColorStop(0, "rgba(255, 0, 110, 0.22)");
    hGlow.addColorStop(0.45, "rgba(0, 240, 255, 0.08)");
    hGlow.addColorStop(1, "rgba(5, 7, 17, 0)");
    ctx.fillStyle = hGlow;
    ctx.fillRect(0, 0, W, H);

    if (mouse.active) {
      const spot = ctx.createRadialGradient(mouse.x, mouse.y, 4, mouse.x, mouse.y, 260);
      spot.addColorStop(0, "rgba(0, 240, 255, 0.16)");
      spot.addColorStop(0.5, "rgba(252, 238, 10, 0.05)");
      spot.addColorStop(1, "rgba(5, 7, 17, 0)");
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, W, H);
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, horizonY, W, H - horizonY);
    ctx.clip();

    const cols = 18;
    ctx.lineWidth = 1;
    for (let i = -cols; i <= cols; i++) {
      const bottomX = vanishX + i * (W / 8.5);
      ctx.strokeStyle = i % 3 === 0 ? "rgba(255, 0, 110, 0.18)" : "rgba(0, 240, 255, 0.13)";
      ctx.beginPath();
      ctx.moveTo(vanishX, horizonY);
      ctx.lineTo(bottomX, H + 40);
      ctx.stroke();
    }

    gridOffset = (gridOffset + 0.011) % 1;
    const rows = 14;
    for (let i = 0; i < rows; i++) {
      const t = (i + gridOffset) / rows;
      const y = horizonY + Math.pow(t, 2.25) * (H - horizonY + 40);
      ctx.strokeStyle = `rgba(0, 240, 255, ${(0.05 + t * 0.24).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    ctx.restore();

    const lineGrad = ctx.createLinearGradient(0, horizonY, W, horizonY);
    lineGrad.addColorStop(0, "rgba(0, 240, 255, 0)");
    lineGrad.addColorStop(0.3, "rgba(0, 240, 255, 0.45)");
    lineGrad.addColorStop(0.5, "rgba(252, 238, 10, 0.55)");
    lineGrad.addColorStop(0.7, "rgba(255, 0, 110, 0.45)");
    lineGrad.addColorStop(1, "rgba(255, 0, 110, 0)");
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(W, horizonY);
    ctx.stroke();
  }

  function updateAndDrawParticles(time) {
    const isLightMode = device.isCompact || device.isTouch;
    const interactRadius = isLightMode ? 155 : 230;
    const linkRadius = isLightMode ? 105 : 128;

    // 触屏端无鼠标悬浮时，使用柔和巡游的虚拟能量节点，保持背景科技流动感
    const useAmbientField = device.isTouch && !mouse.active && !device.reducedMotion;
    const fieldX = useAmbientField ? W * (0.5 + Math.sin(time * 0.00045) * 0.28) : mouse.x;
    const fieldY = useAmbientField ? H * (0.38 + Math.cos(time * 0.00035) * 0.16) : mouse.y;
    const fieldActive = mouse.active || useAmbientField;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      if (fieldActive) {
        const dx = fieldX - p.x;
        const dy = fieldY - p.y;
        const dist = Math.hypot(dx, dy);

        if (dist > 1 && dist < interactRadius) {
          const factor = 1 - dist / interactRadius;
          const forceScale = useAmbientField ? 0.42 : 1;
          if (fxMode === "attract") {
            p.vx += (dx / dist) * factor * 0.32 * forceScale;
            p.vy += (dy / dist) * factor * 0.32 * forceScale;
          } else if (fxMode === "repulse") {
            p.vx -= (dx / dist) * factor * 0.72 * forceScale;
            p.vy -= (dy / dist) * factor * 0.72 * forceScale;
          } else if (fxMode === "vortex") {
            const tx = -dy / dist;
            const ty = dx / dist;
            p.vx += (tx * factor * 0.68 + (dx / dist) * factor * 0.14) * forceScale;
            p.vy += (ty * factor * 0.68 + (dy / dist) * factor * 0.14) * forceScale;
          }

          if (!useAmbientField) {
            ctx.strokeStyle =
              fxMode === "repulse"
                ? `rgba(255, 0, 110, ${(factor * 0.68).toFixed(3)})`
                : fxMode === "vortex"
                ? `rgba(252, 238, 10, ${(factor * 0.65).toFixed(3)})`
                : `rgba(0, 240, 255, ${(factor * 0.7).toFixed(3)})`;
            ctx.lineWidth = 0.7 + factor * 1.4;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(fieldX, fieldY);
            ctx.stroke();
          }
        }
      }

      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.978;
      p.vy *= 0.978;
      p.vx += Math.cos(time * 0.0005 + p.phase) * 0.012;
      p.vy += Math.sin(time * 0.0006 + p.phase) * 0.012;

      if (p.x < -20) p.x = W + 20;
      if (p.x > W + 20) p.x = -20;
      if (p.y < -20) p.y = H + 20;
      if (p.y > H + 20) p.y = -20;
    }

    for (let i = 0; i < particles.length; i++) {
      const a = particles[i];
      for (let j = i + 1; j < particles.length; j++) {
        const b = particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < linkRadius * linkRadius) {
          const alpha = (1 - Math.sqrt(d2) / linkRadius) * 0.26;
          ctx.strokeStyle = `rgba(0, 240, 255, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    for (const p of particles) {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawMouseTrail() {
    for (let i = trail.length - 1; i >= 0; i--) {
      trail[i].life -= 0.048;
      if (trail[i].life <= 0) trail.splice(i, 1);
    }
    if (trail.length < 2) return;

    ctx.save();
    ctx.lineCap = "round";
    for (let i = 1; i < trail.length; i++) {
      const prev = trail[i - 1];
      const curr = trail[i];
      const ratio = i / trail.length;
      ctx.strokeStyle =
        ratio > 0.65
          ? `rgba(252, 238, 10, ${(curr.life * 0.9).toFixed(3)})`
          : ratio > 0.3
          ? `rgba(0, 240, 255, ${(curr.life * 0.8).toFixed(3)})`
          : `rgba(255, 0, 110, ${(curr.life * 0.7).toFixed(3)})`;
      ctx.lineWidth = Math.max(1, ratio * 5.2 * curr.life);
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(curr.x, curr.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawShockwavesAndSparks() {
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const s = shockwaves[i];
      s.r += (s.maxR - s.r) * 0.095 + 2.2;
      s.alpha *= 0.935;
      if (s.alpha < 0.02 || s.r >= s.maxR) {
        shockwaves.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = s.alpha;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vx *= 0.95;
      sp.vy *= 0.95;
      sp.life -= sp.decay;
      if (sp.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = sp.life;
      ctx.fillStyle = sp.color;
      ctx.fillRect(sp.x - sp.size * 0.5, sp.y - sp.size * 0.5, sp.size, sp.size);
      ctx.restore();
    }
  }

  const cursorEl = document.getElementById("cyber-cursor");
  const cursorRing = cursorEl ? cursorEl.querySelector(".cursor-ring") : null;
  const cursorCore = cursorEl ? cursorEl.querySelector(".cursor-core") : null;
  const cursorCoords = document.getElementById("cursor-coords");
  let rx = W * 0.5;
  let ry = H * 0.5;

  function animate(time) {
    mouse.x += (mouse.tx - mouse.x) * 0.35;
    mouse.y += (mouse.ty - mouse.y) * 0.35;
    rx += (mouse.tx - rx) * 0.18;
    ry += (mouse.ty - ry) * 0.18;

    if (!device.isTouch && cursorRing && cursorCore && cursorCoords && mouse.active) {
      cursorRing.style.left = `${rx}px`;
      cursorRing.style.top = `${ry}px`;
      cursorCore.style.left = `${mouse.tx}px`;
      cursorCore.style.top = `${mouse.ty}px`;
      cursorCoords.style.left = `${rx}px`;
      cursorCoords.style.top = `${ry}px`;
      cursorCoords.textContent = `X:${String(Math.round(mouse.tx)).padStart(4, "0")} Y:${String(Math.round(mouse.ty)).padStart(4, "0")}`;
    }

    ctx.fillStyle = "#050711";
    ctx.fillRect(0, 0, W, H);

    drawCyberGrid();
    updateAndDrawParticles(time);
    if (!device.isTouch) {
      drawMouseTrail();
    }
    drawShockwavesAndSparks();

    if (!device.reducedMotion) {
      requestAnimationFrame(animate);
    }
  }

  function handleViewportChange() {
    syncDeviceProfile();
    resize();
    // 防止手机浏览器地址栏展开/收起引起的微小高度变化反复重置粒子
    if (Math.abs(W - lastInitW) > 40 || Math.abs(H - lastInitH) > 160) {
      initParticles();
    }
    if (device.reducedMotion) {
      animate(performance.now());
    }
  }

  window.addEventListener("resize", handleViewportChange);
  watchMedia(coarseMedia, () => {
    syncDeviceProfile();
    if (device.isTouch) {
      mouse.active = false;
      mouse.down = false;
      trail.length = 0;
    }
    initParticles();
  });
  watchMedia(compactMedia, handleViewportChange);
  watchMedia(reducedMotionMedia, () => {
    syncDeviceProfile();
    initParticles();
    requestAnimationFrame(animate);
  });

  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") {
      if (touchTap.active && Math.hypot(e.clientX - touchTap.x, e.clientY - touchTap.y) > 10) {
        touchTap.moved = true;
      }
      return;
    }
    if (device.isTouch) {
      device.isTouch = false;
      document.documentElement.dataset.input = "mouse";
    }
    mouse.active = true;
    if (cursorEl) cursorEl.classList.add("is-visible");
    mouse.vx = e.clientX - mouse.tx;
    mouse.vy = e.clientY - mouse.ty;
    mouse.tx = e.clientX;
    mouse.ty = e.clientY;
    trail.push({ x: e.clientX, y: e.clientY, life: 1 });
    if (trail.length > 26) trail.shift();
  });

  window.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") {
      // 触屏：记录起点，抬起且未滑动且非交互控件时才放轻量脉冲，避免滚屏误触发
      device.isTouch = true;
      document.documentElement.dataset.input = "touch";
      mouse.active = false;
      mouse.down = false;
      if (cursorEl) cursorEl.classList.remove("is-visible", "is-down", "is-hover");
      touchTap.active = true;
      touchTap.x = e.clientX;
      touchTap.y = e.clientY;
      touchTap.moved = false;
      touchTap.interactive = Boolean(e.target.closest("a, button, input, .mobile-drawer"));
      return;
    }
    mouse.down = true;
    if (cursorEl) cursorEl.classList.add("is-down");
    triggerShockwave(e.clientX, e.clientY, 1);
  });

  window.addEventListener("pointerup", (e) => {
    if (e.pointerType !== "mouse") {
      if (touchTap.active && !touchTap.moved && !touchTap.interactive) {
        triggerShockwave(e.clientX, e.clientY, 0.85);
      }
      touchTap.active = false;
      mouse.down = false;
      mouse.active = false;
      return;
    }
    mouse.down = false;
    if (cursorEl) cursorEl.classList.remove("is-down");
  });

  window.addEventListener("pointercancel", () => {
    touchTap.active = false;
    mouse.down = false;
    mouse.active = false;
    if (cursorEl) cursorEl.classList.remove("is-down");
  });

  document.addEventListener("pointerleave", () => {
    mouse.active = false;
    mouse.down = false;
    if (cursorEl) cursorEl.classList.remove("is-visible", "is-down", "is-hover");
  });

  document.addEventListener("mouseover", (e) => {
    if (!cursorEl || device.isTouch) return;
    const interactive = e.target.closest("a, button, input, .tilt-card");
    cursorEl.classList.toggle("is-hover", Boolean(interactive));
  });

  function setFxMode(mode, originX, originY) {
    fxMode = mode;
    document.querySelectorAll(".mode-btn[data-mode]").forEach((b) => {
      b.classList.toggle("active", b.dataset.mode === mode);
    });
    triggerShockwave(originX, originY, 1.05);
  }

  document.querySelectorAll(".mode-btn[data-mode]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const ox = device.isTouch ? W * 0.5 : mouse.tx;
      const oy = device.isTouch ? H * 0.36 : mouse.ty;
      setFxMode(btn.dataset.mode, ox, oy);
      if (device.isCompact) {
        showToast(`FX MODE :: ${btn.textContent.trim()}`);
      }
    });
  });

  function triggerOverdrivePulse() {
    triggerShockwave(W * 0.5, H * 0.42, 1.65);
    setTimeout(() => triggerShockwave(W * 0.25, H * 0.55, 1.2), 130);
    setTimeout(() => triggerShockwave(W * 0.75, H * 0.55, 1.2), 260);
  }

  const overdriveBtn = document.getElementById("btn-overdrive");
  if (overdriveBtn) {
    overdriveBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      triggerOverdrivePulse();
    });
  }

  const mobileOverdriveBtn = document.getElementById("mobile-btn-overdrive");
  if (mobileOverdriveBtn) {
    mobileOverdriveBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      triggerOverdrivePulse();
    });
  }

  // Mobile collapsible navigation drawer
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileDrawer = document.getElementById("mobile-drawer");

  function setMobileDrawerOpen(open) {
    if (!mobileMenuBtn || !mobileDrawer) return;
    mobileMenuBtn.classList.toggle("is-open", open);
    mobileMenuBtn.setAttribute("aria-expanded", String(open));
    mobileDrawer.hidden = !open;
  }

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      setMobileDrawerOpen(mobileDrawer.hidden);
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMobileDrawerOpen(false));
    });

    document.addEventListener("click", (e) => {
      if (!mobileDrawer.hidden && !e.target.closest(".hud-nav")) {
        setMobileDrawerOpen(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !mobileDrawer.hidden) {
        setMobileDrawerOpen(false);
      }
    });
  }

  // =========================================================================
  // 2. TOAST & COPY-TO-CLIPBOARD
  // =========================================================================
  const toastEl = document.getElementById("cyber-toast");
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      e.stopPropagation();
      const val = btn.dataset.copy || "";
      try {
        await navigator.clipboard.writeText(val);
        showToast(`COPIED ✓ ${val}`);
      } catch {
        showToast(`COPY: ${val}`);
      }
      triggerShockwave(e.clientX, e.clientY, 1.1);
    });
  });

  // =========================================================================
  // 3. TYPING EFFECT + GLITCH SCRAMBLE TITLE
  // =========================================================================
  const typingTarget = document.getElementById("typing-text");
  const phrases = [
    "杭州晟淞科技 · 「拼豆拾趣」× AI 股票量化系统作者",
    "Architecting AI Agents & Quant Engines",
    "Building Computer Use & MCP Toolchains",
    "18 y/o AI Full-Stack Builder // Night City Mode",
  ];
  let phraseIdx = 0;
  let charIdx = 0;
  let deleting = false;

  function tickTyping() {
    if (!typingTarget) return;
    const current = phrases[phraseIdx];
    if (!deleting) {
      charIdx++;
      typingTarget.textContent = current.slice(0, charIdx);
      if (charIdx === current.length) {
        deleting = true;
        setTimeout(tickTyping, 1750);
        return;
      }
      setTimeout(tickTyping, 52);
    } else {
      charIdx--;
      typingTarget.textContent = current.slice(0, charIdx);
      if (charIdx === 0) {
        deleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        setTimeout(tickTyping, 320);
        return;
      }
      setTimeout(tickTyping, 28);
    }
  }
  tickTyping();

  const heroTitle = document.getElementById("hero-title");
  if (heroTitle) {
    const original = heroTitle.dataset.text || "A8-ZAURION";
    const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*";
    let scrambleTimer = null;

    function playTitleScramble() {
      if (device.reducedMotion) return;
      clearInterval(scrambleTimer);
      let frame = 0;
      scrambleTimer = setInterval(() => {
        heroTitle.textContent = original
          .split("")
          .map((ch, idx) => (idx < frame ? original[idx] : glyphs[Math.floor(Math.random() * glyphs.length)]))
          .join("");
        frame += 0.55;
        if (frame >= original.length) {
          heroTitle.textContent = original;
          clearInterval(scrambleTimer);
        }
      }, 28);
    }

    heroTitle.addEventListener("mouseenter", () => {
      if (!device.isTouch) playTitleScramble();
    });

    heroTitle.addEventListener("click", (e) => {
      playTitleScramble();
      if (device.isTouch) {
        const rect = heroTitle.getBoundingClientRect();
        triggerShockwave(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, 1.15);
        e.stopPropagation();
      }
    });
  }

  // =========================================================================
  // 4. 3D TILT + RADIAL GLARE ON CARDS (DESKTOP MOUSE ONLY)
  // =========================================================================
  function bindTiltCards(root = document) {
    root.querySelectorAll(".tilt-card").forEach((card) => {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = "1";

      card.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse" || device.isTouch || device.reducedMotion) return;
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rotY = (px - 0.5) * 10;
        const rotX = (0.5 - py) * 8;
        card.style.transform = `perspective(950px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-3px)`;
        card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
        card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      });

      card.addEventListener("pointerleave", (e) => {
        if (e.pointerType !== "mouse") return;
        card.style.transform = "perspective(950px) rotateX(0deg) rotateY(0deg) translateY(0px)";
      });
    });
  }

  // =========================================================================
  // 5. INTERACTIVE LIVE TERMINAL
  // =========================================================================
  const termOut = document.getElementById("term-output");
  const termForm = document.getElementById("term-form");
  const termInput = document.getElementById("term-input");

  function printLine(htmlStr, cls = "") {
    if (!termOut) return;
    const div = document.createElement("div");
    div.className = `term-line ${cls}`;
    div.innerHTML = htmlStr;
    termOut.appendChild(div);
    termOut.scrollTop = termOut.scrollHeight;
  }

  const COMMANDS = {
    whoami() {
      printLine('<span class="term-key">OPERATOR</span> :: <span class="term-hl">A8-Zaurion · 左总</span>');
      printLine('<span class="term-key">COMPANY </span> :: <span class="term-val">杭州晟淞科技有限公司 (https://shengsongkeji.cn)</span>');
      printLine('<span class="term-key">CLASS   </span> :: <span class="term-val">AI 全栈开发师 / AI Full-Stack Architect</span>');
      printLine('<span class="term-key">FLAGSHIP</span> :: <span class="term-hl">「拼豆拾趣」微信小程序 × 全链路 AI 股票量化系统</span>');
    },
    company() {
      printLine('<span class="term-hl">杭州晟淞科技有限公司</span> (HANGZHOU SHENGSONG TECHNOLOGY CO., LTD.)');
      printLine('<span class="term-key">公司官网</span> :: <span class="term-pink">https://shengsongkeji.cn</span>');
      printLine('<span class="term-key">核心方向</span> :: <span class="term-val">AI 全栈消费级应用 · 微信小程序 · 智能金融量化工具</span>');
      printLine('<span class="term-key">双代表作</span> :: <span class="term-val">「拼豆拾趣」微信小程序 × 全链路 AI 股票量化系统</span>');
      printLine('<span class="term-key">ICP 备案</span> :: <span class="term-val">浙ICP备2026107140号-1</span>');
    },
    flagship() {
      printLine('<span class="term-hl">双旗舰软件代表作 // DUAL FLAGSHIP</span>');
      printLine('<span class="term-key">旗舰 01 </span> :: <span class="term-val">「拼豆拾趣」微信小程序（图片转图纸 / 豆格编辑 / 分享短链 / 实景投影）</span>');
      printLine('<span class="term-key">旗舰 02 </span> :: <span class="term-val">全链路 AI 股票量化系统（52源消息面AI初筛 / StockDB五端引擎 / ETF网格 / 黄金套利）</span>');
      printLine('<span class="term-key">公司官网</span> :: <span class="term-pink">https://shengsongkeji.cn</span>');
    },
    skills() {
      printLine('<span class="term-hl">[ AI &amp; AGENTS ]</span>  LLM Agents · MCP Protocol · Computer Use · OpenCV · Prompt');
      printLine('<span class="term-hl">[ FULL-STACK  ]</span>  WeChat MiniProgram · Python · JavaScript · TypeScript · Node.js');
      printLine('<span class="term-hl">[ QUANT &amp; OPS ]</span>  A-Share/ETF/Gold Quant · SQLite · Tencent Cloud · GitHub Actions');
    },
    projects() {
      printLine('<span class="term-hl">★ 商业旗舰: 拼豆拾趣微信小程序</span> → https://shengsongkeji.cn');
      printLine('<span class="term-hl">01. ashare-news-system</span>   → A股短线消息面 AI 交易系统（52源→AI初筛→模拟盘→复盘）');
      printLine('<span class="term-hl">02. stockdb</span>              → 五端联动本地股票数据引擎（Browser/Excel/HTTP/Python/MCP）');
      printLine('<span class="term-hl">03. camera-mouse</span>         → 眸指：计算机视觉隔空控鼠系统');
      printLine('<span class="term-hl">04. zaurion-obsidian-skill</span> → Obsidian 第二大脑 AI Agent Skill');
    },
    contact() {
      printLine('<span class="term-key">OUTLOOK </span> :: <span class="term-hl">zuozihan0816@outlook.com</span>');
      printLine('<span class="term-key">GMAIL   </span> :: <span class="term-val">zuozihan0816@gmail.com</span>');
      printLine('<span class="term-key">WEBSITE </span> :: <span class="term-pink">https://shengsongkeji.cn</span>');
    },
    shockwave() {
      printLine('<span class="term-pink">&gt;&gt; EMP OVERDRIVE DEPLOYED!</span>');
      triggerShockwave(W * 0.5, H * 0.5, 1.9);
      setTimeout(() => triggerShockwave(W * 0.3, H * 0.38, 1.3), 160);
      setTimeout(() => triggerShockwave(W * 0.7, H * 0.62, 1.3), 300);
    },
    help() {
      printLine('<span class="term-key">可用命令:</span> whoami · company · flagship · skills · projects · contact · shockwave · clear');
    },
    clear() {
      if (termOut) termOut.innerHTML = "";
    },
  };

  function runCommand(raw) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    if (cmd !== "clear") {
      printLine(`zaurion@nightcity:~$ ${cmd}`, "term-cmd");
    }
    if (COMMANDS[cmd]) {
      COMMANDS[cmd]();
    } else {
      printLine(`<span class="term-pink">command not found:</span> ${cmd}（输入 <span class="term-hl">help</span> 查看可用指令）`);
    }
  }

  document.querySelectorAll(".cmd-chip").forEach((chip) => {
    chip.addEventListener("click", (e) => {
      e.stopPropagation();
      runCommand(chip.dataset.cmd);
    });
  });

  if (termForm && termInput) {
    termForm.addEventListener("submit", (e) => {
      e.preventDefault();
      runCommand(termInput.value);
      termInput.value = "";
    });
  }

  printLine('<span class="term-hl">[BOOT]</span> CYBERDECK OS v2.077 · 杭州晟淞科技 × A8-ZAURION 节点已上线');
  runCommand("whoami");

  // =========================================================================
  // 6. AUTO-SYNCED GITHUB REPOSITORIES (data/repos.json + fallback snapshot)
  // =========================================================================
  const FALLBACK_REPOS = [
    {
      slug: "ashare-news-system",
      title: "A 股短线消息面 AI 交易系统",
      desc: "52 源实时情报采集 → AI 智能初筛 → 模拟盘推演 → 胜率复盘闭环。",
      category: "quant",
      featured: true,
      tags: ["AI Pipeline", "HTML", "Quant"],
      language: "HTML",
      stars: 0,
      updated: "2026-12-25",
    },
    {
      slug: "stockdb",
      title: "五端联动本地股票数据引擎",
      desc: "本地股票数据库与同步工具，支持 Browser / Excel / HTTP / Python / MCP 五种调用方式。",
      category: "quant",
      featured: true,
      tags: ["Python", "MCP", "Database"],
      language: "Python",
      stars: 0,
      updated: "2026-12-25",
    },
    {
      slug: "camera-mouse",
      title: "眸指 · 计算机视觉隔空控鼠系统",
      desc: "基于摄像头实时视觉识别，把眼神与手部动作转化为零接触桌面鼠标操控。",
      category: "ai",
      featured: true,
      tags: ["Python", "OpenCV", "MIT"],
      language: "Python",
      stars: 0,
      updated: "2026-12-25",
    },
    {
      slug: "zaurion-obsidian-skill",
      title: "Obsidian AI Agent 知识库自动化 Skill",
      desc: "让 AI 智能体直接编排、沉淀与检索个人 Obsidian 知识库，打造第二大脑流水线。",
      category: "ai",
      featured: true,
      tags: ["AI Agent", "Skill", "Obsidian"],
      language: "Skill",
      stars: 0,
      updated: "2026-12-25",
    },
    {
      slug: "pindou-seo-geo-promotion",
      title: "拼豆拾趣 SEO / GEO 推广自动化工具",
      desc: "面向「拼豆拾趣」微信小程序的搜索引擎与生成式引擎优化（SEO/GEO）素材与发布工具。",
      category: "creative",
      featured: false,
      tags: ["Python", "拼豆拾趣", "SEO/GEO"],
      language: "Python",
      stars: 0,
      updated: "2026-12-25",
    },
    {
      slug: "computer-use-quiz-kit",
      title: "桌面端 Computer Use 自动化工具包",
      desc: "面向桌面界面的 Computer Use 自动化执行与测验工具集。",
      category: "ai",
      featured: false,
      tags: ["PowerShell", "Automation", "MIT"],
      language: "PowerShell",
      stars: 0,
      updated: "2026-12-25",
    },
    {
      slug: "claude-ip-check",
      title: "AI 节点 IP 连通性与环境检测工具",
      desc: "快速检测 AI 服务节点 IP 质量、连通性与本地网络环境。",
      category: "ai",
      featured: false,
      tags: ["Network", "CLI"],
      language: "Shell",
      stars: 0,
      updated: "2026-12-25",
    },
    {
      slug: "ocs-kit",
      title: "OCS 快速部署与编排工具包",
      desc: "轻量化 OCS 自动化环境搭建与脚本工具集合。",
      category: "ai",
      featured: false,
      tags: ["JavaScript", "Tooling"],
      language: "JavaScript",
      stars: 0,
      updated: "2026-12-25",
    },
    {
      slug: "etf-intraday-grid",
      title: "日经 ETF 日内网格策略与 T+0 信号工具",
      desc: "ETF 日内网格交易研究、全市场 T+0 标的筛选与实盘信号辅助。",
      category: "quant",
      featured: false,
      tags: ["Python", "ETF Grid"],
      language: "Python",
      stars: 0,
      updated: "2026-12-25",
    },
    {
      slug: "gold-arbitrage-system",
      title: "黄金跨市场套利研究系统",
      desc: "面向黄金跨市场价差监控与套利机会建模的量化研究工具。",
      category: "quant",
      featured: false,
      tags: ["Python", "Arbitrage"],
      language: "Python",
      stars: 0,
      updated: "2026-12-25",
    },
    {
      slug: "us-stock-prepost",
      title: "美股盘前盘后数据与异动监控",
      desc: "追踪美股盘前盘后实时行情变化与异动提醒脚本。",
      category: "quant",
      featured: false,
      tags: ["Python", "US Stock"],
      language: "Python",
      stars: 0,
      updated: "2026-12-25",
    },
    {
      slug: "a-share-data-updater",
      title: "A 股历史行情数据增量同步引擎",
      desc: "自动化下载、清洗与增量维护本地 A 股历史日线/分钟数据。",
      category: "quant",
      featured: false,
      tags: ["Python", "ETL"],
      language: "Python",
      stars: 0,
      updated: "2026-12-25",
    },
    {
      slug: "a-share-n-pattern-research",
      title: "A 股 N 型战法量化研究框架",
      desc: "针对经典 N 型价格形态的规则建模、回测与筛选实验框架。",
      category: "quant",
      featured: false,
      tags: ["Quant", "Strategy"],
      language: "Python",
      stars: 0,
      updated: "2026-12-25",
    },
    {
      slug: "yeren-band-strategy",
      title: "波段交易策略研究与验证",
      desc: "趋势波段择时信号研究与历史回测分析项目。",
      category: "quant",
      featured: false,
      tags: ["Quant", "Backtest"],
      language: "Python",
      stars: 0,
      updated: "2026-12-25",
    },
    {
      slug: "lingjing-shanhai",
      title: "灵境山海漫游 · 交互视觉体验",
      desc: "融合东方幻想与 Web 前端交互的视觉漫游创意项目。",
      category: "creative",
      featured: false,
      tags: ["JavaScript", "Visual", "MIT"],
      language: "JavaScript",
      stars: 0,
      updated: "2026-12-25",
    },
    {
      slug: "vibe-knowledge-film",
      title: "AI 知识短片工作流与视觉实验",
      desc: "探索 AI 驱动的知识可视化短片自动化制作管线。",
      category: "creative",
      featured: false,
      tags: ["JavaScript", "AIGC"],
      language: "JavaScript",
      stars: 0,
      updated: "2026-12-25",
    },
    {
      slug: "valorant-concept-prompt",
      title: "视觉概念生成 Prompt 体系实验",
      desc: "面向赛博与战术射击风格的概念视觉提示词工程实验库。",
      category: "creative",
      featured: false,
      tags: ["Prompt", "Concept Art"],
      language: "Prompt",
      stars: 0,
      updated: "2026-12-25",
    },
  ];

  let activeRepos = FALLBACK_REPOS.slice();
  let currentFilter = "all";

  const projectsGrid = document.getElementById("projects-grid");
  const filterAllBtn = document.getElementById("filter-all-btn");
  const syncStatusText = document.getElementById("sync-status-text");
  const kpiReposEl = document.getElementById("kpi-repos");
  const kpiCommitsEl = document.getElementById("kpi-commits");

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderProjects(filter = currentFilter) {
    currentFilter = filter;
    if (!projectsGrid) return;

    if (filterAllBtn) {
      filterAllBtn.textContent = `全部 (${activeRepos.length})`;
    }

    const list = activeRepos.filter((p) => {
      if (filter === "all") return true;
      if (filter === "featured") return Boolean(p.featured);
      return p.category === filter;
    });

    projectsGrid.innerHTML = list
      .map((p) => {
        const url = p.url || `https://github.com/A8-Zaurion/${encodeURIComponent(p.slug)}`;
        const tags = (p.tags && p.tags.length ? p.tags : [p.language || "Code"]).slice(0, 3);
        const starBadge = typeof p.stars === "number" && p.stars > 0 ? `★ ${p.stars}` : "";
        const updatedLabel = p.updated ? p.updated.slice(0, 10) : "";
        return `
      <a class="project-card tilt-card ${p.featured ? "is-featured" : ""}" href="${escapeHtml(url)}" target="_blank" rel="noopener">
        <div class="card-glare"></div>
        <div class="proj-top">
          <span class="proj-slug">${escapeHtml(p.slug)}</span>
          <span class="proj-badge ${p.featured ? "hot" : ""}">${p.featured ? "★ FEATURED" : escapeHtml((p.category || "CODE").toUpperCase())}</span>
        </div>
        <div class="proj-title">${escapeHtml(p.title || p.slug)}</div>
        <div class="proj-desc">${escapeHtml(p.desc || "GitHub 公开项目，点击查看源码与文档。")}</div>
        <div class="proj-foot">
          <div class="proj-tags">${tags.map((t) => `#${escapeHtml(t)}`).join("  ")}</div>
          <div class="proj-meta-right">
            ${starBadge ? `<span>${escapeHtml(starBadge)}</span>` : ""}
            ${updatedLabel ? `<span>${escapeHtml(updatedLabel)}</span>` : ""}
            <span class="proj-go">OPEN ↗</span>
          </div>
        </div>
      </a>`;
      })
      .join("");

    bindTiltCards(projectsGrid);
  }

  async function loadSyncedRepos() {
    try {
      const resp = await fetch(`./data/repos.json?v=${Date.now()}`, { cache: "no-store" });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const payload = await resp.json();
      if (Array.isArray(payload.repos) && payload.repos.length > 0) {
        activeRepos = payload.repos;
      }
      if (payload.stats) {
        if (kpiReposEl && payload.stats.public_repos) {
          kpiReposEl.textContent = `${payload.stats.public_repos}+`;
        }
        if (kpiCommitsEl && payload.stats.annual_commits) {
          kpiCommitsEl.textContent = `${payload.stats.annual_commits}+`;
        }
      }
      if (syncStatusText && payload.synced_at) {
        syncStatusText.textContent = `AUTO-SYNCED: ${payload.synced_at}`;
      }
      renderProjects(currentFilter);
    } catch {
      if (syncStatusText) {
        syncStatusText.textContent = "LOCAL SNAPSHOT · DAILY SYNC ENABLED";
      }
      renderProjects(currentFilter);
    }
  }

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderProjects(btn.dataset.filter);
    });
  });

  // Boot everything
  resize();
  initParticles();
  renderProjects("all");
  bindTiltCards(document);
  loadSyncedRepos();
  requestAnimationFrame(animate);
})();
