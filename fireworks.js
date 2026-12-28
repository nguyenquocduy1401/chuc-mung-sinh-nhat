/**
 * ĐỘNG CƠ PHÁO HOA & PHÁO GIẤY PASTEL (HTML5 CANVAS)
 */

(function () {
  const PASTEL_PALETTE = [
    "#ffe9a8", // vàng ánh nến
    "#ffd17a", // vàng mật ong
    "#f7a6bd", // hồng phấn nhung
    "#f5988c", // san hô ấm
    "#fff6e0", // kem sáng
    "#d8bcf7", // tím nhạt ánh trăng
    "#f2b880"  // hổ phách dịu
  ];

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let canvas = null;
  let ctx = null;
  let width = 0;
  let height = 0;
  let dpr = 1;

  const rockets = [];
  const sparks = [];
  const confetti = [];

  let animFrameId = null;
  let showTimers = [];

  function init(canvasElement) {
    canvas = canvasElement;
    if (!canvas) return;
    ctx = canvas.getContext("2d");
    resize();
    window.addEventListener("resize", resize);
  }

  function resize() {
    if (!canvas || !ctx) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function pickColor() {
    return PASTEL_PALETTE[Math.floor(Math.random() * PASTEL_PALETTE.length)];
  }

  function ensureRunning() {
    if (!animFrameId && ctx) {
      animFrameId = requestAnimationFrame(tick);
    }
  }

  function launchFirework(targetX, targetY, withSound = true) {
    if (!ctx) return;
    const tx = typeof targetX === "number" ? targetX : width * (0.18 + Math.random() * 0.64);
    const ty = typeof targetY === "number" ? targetY : height * (0.14 + Math.random() * 0.34);
    const startX = tx + (Math.random() - 0.5) * 140;
    const startY = height + 12;

    if (prefersReducedMotion) {
      explodeFirework(tx, ty, withSound, 26);
      return;
    }

    const dx = tx - startX;
    const dy = ty - startY;
    const frames = 26 + Math.random() * 12;

    rockets.push({
      x: startX,
      y: startY,
      vx: dx / frames,
      vy: dy / frames,
      targetY: ty,
      color: pickColor(),
      trail: [],
      withSound
    });

    ensureRunning();
  }

  function explodeFirework(x, y, withSound = true, count = 56) {
    const isMobile = width < 640;
    const sparkTotal = isMobile ? Math.min(count, 32) : count;
    const primaryColor = pickColor();
    const secondaryColor = pickColor();

    for (let i = 0; i < sparkTotal; i++) {
      const angle = (Math.PI * 2 * i) / sparkTotal + (Math.random() - 0.5) * 0.16;
      const speed = 1.8 + Math.random() * 4.8;
      const isInnerRing = i % 3 === 0;
      const finalSpeed = isInnerRing ? speed * 0.58 : speed;

      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * finalSpeed,
        vy: Math.sin(angle) * finalSpeed,
        radius: isInnerRing ? 2.4 : 2.8 + Math.random() * 1.4,
        color: i % 2 === 0 ? primaryColor : secondaryColor,
        alpha: 1,
        decay: 0.012 + Math.random() * 0.012,
        gravity: 0.055,
        drag: 0.968,
        twinkle: Math.random() > 0.45
      });
    }

    // Thêm vài hạt tim/sao nhỏ lấp lánh
    if (withSound && window.BirthdayAudio) {
      window.BirthdayAudio.playFireworkPop();
    }

    ensureRunning();
  }

  function burstAt(x, y, pieceCount = 26) {
    if (!ctx) return;
    explodeFirework(x, y, true, prefersReducedMotion ? 18 : 34);

    for (let i = 0; i < pieceCount; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.6;
      const speed = 2.4 + Math.random() * 5.2;
      confetti.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        w: 6 + Math.random() * 5,
        h: 4 + Math.random() * 4,
        color: pickColor(),
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.24,
        flip: Math.random() * Math.PI,
        flipSpeed: 0.1 + Math.random() * 0.12,
        alpha: 1,
        life: 0,
        maxLife: 85 + Math.random() * 55
      });
    }

    ensureRunning();
  }

  function rainConfetti(count = 70) {
    if (!ctx) return;
    const cap = width < 640 ? Math.min(count, 42) : count;
    const total = prefersReducedMotion ? Math.min(cap, 20) : cap;

    for (let i = 0; i < total; i++) {
      confetti.push({
        x: Math.random() * width,
        y: -20 - Math.random() * 220,
        vx: (Math.random() - 0.5) * 1.8,
        vy: 1.8 + Math.random() * 2.6,
        w: 7 + Math.random() * 6,
        h: 4 + Math.random() * 5,
        color: pickColor(),
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.16,
        flip: Math.random() * Math.PI,
        flipSpeed: 0.08 + Math.random() * 0.12,
        alpha: 1,
        life: 0,
        maxLife: 170 + Math.random() * 90
      });
    }

    ensureRunning();
  }

  function startGrandShow() {
    // Dọn timer cũ nếu người dùng kích hoạt lại
    showTimers.forEach((id) => clearTimeout(id));
    showTimers = [];

    rainConfetti(85);

    const schedule = prefersReducedMotion
      ? [0, 700, 1500]
      : [0, 260, 520, 860, 1220, 1650, 2050, 2500, 2980, 3550, 4150, 4800, 5400];

    schedule.forEach((delay, idx) => {
      const id = window.setTimeout(() => {
        const x = width * (0.14 + ((idx * 0.23 + Math.random() * 0.18) % 0.72));
        const y = height * (0.14 + Math.random() * 0.3);
        launchFirework(x, y, idx % 2 === 0);
      }, delay);
      showTimers.push(id);
    });
  }

  function tick() {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    // 1. Vẽ và cập nhật các quả pháo đang bay lên
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 8) r.trail.shift();

      r.x += r.vx;
      r.y += r.vy;

      // Vẽ đuôi ánh sáng ấm
      ctx.beginPath();
      for (let t = 0; t < r.trail.length; t++) {
        const pt = r.trail[t];
        if (t === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2.6;
      ctx.lineCap = "round";
      ctx.globalAlpha = 0.72;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(r.x, r.y, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = "#fff9e8";
      ctx.globalAlpha = 0.95;
      ctx.fill();

      if (r.y <= r.targetY) {
        explodeFirework(r.x, r.y, r.withSound);
        rockets.splice(i, 1);
      }
    }

    // 2. Vẽ và cập nhật tia lửa pháo hoa
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.vx *= s.drag;
      s.vy = s.vy * s.drag + s.gravity;
      s.x += s.vx;
      s.y += s.vy;
      s.alpha -= s.decay;

      if (s.alpha <= 0.02) {
        sparks.splice(i, 1);
        continue;
      }

      const flicker = s.twinkle ? 0.65 + Math.random() * 0.35 : 1;
      ctx.save();
      ctx.globalAlpha = Math.max(0, s.alpha * flicker);
      ctx.fillStyle = s.color;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. Vẽ và cập nhật pháo giấy pastel
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.life += 1;
      c.vx *= 0.99;
      c.vy += 0.055;
      c.x += c.vx + Math.sin(c.life * 0.07) * 0.45;
      c.y += c.vy;
      c.rotation += c.rotSpeed;
      c.flip += c.flipSpeed;

      if (c.life > c.maxLife - 28) {
        c.alpha = Math.max(0, (c.maxLife - c.life) / 28);
      }

      if (c.life >= c.maxLife || c.y > height + 30) {
        confetti.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rotation);
      ctx.scale(1, Math.cos(c.flip));
      ctx.globalAlpha = c.alpha;
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }

    ctx.globalAlpha = 1;

    if (rockets.length > 0 || sparks.length > 0 || confetti.length > 0) {
      animFrameId = requestAnimationFrame(tick);
    } else {
      animFrameId = null;
    }
  }

  window.FireworksEngine = {
    init,
    launchFirework,
    burstAt,
    rainConfetti,
    startGrandShow
  };
})();
