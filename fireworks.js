/**
 * ĐỘNG CƠ PHÁO HOA & PHÁO GIẤY PASTEL (HTML5 CANVAS — TỐI ƯU 60FPS ĐA THIẾT BỊ)
 * Dùng sprite ánh sáng vẽ sẵn (offscreen cache) thay cho ctx.shadowBlur để không gây giật lag.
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

  const MAX_ROCKETS = 6;
  const MAX_SPARKS = 140;
  const MAX_CONFETTI = 75;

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
  const spriteCache = new Map();

  let animFrameId = null;
  let lastFrameTs = 0;
  let showTimers = [];
  let resizeTimer = null;

  function buildGlowSprite(color) {
    const size = 28;
    const half = size / 2;
    const off = document.createElement("canvas");
    off.width = size;
    off.height = size;
    const octx = off.getContext("2d");
    if (!octx) return null;

    const grad = octx.createRadialGradient(half, half, 0.5, half, half, half);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.28, color);
    grad.addColorStop(0.65, color + "66");
    grad.addColorStop(1, color + "00");

    octx.fillStyle = grad;
    octx.fillRect(0, 0, size, size);
    return off;
  }

  function getSprite(color) {
    let sp = spriteCache.get(color);
    if (!sp) {
      sp = buildGlowSprite(color);
      spriteCache.set(color, sp);
    }
    return sp;
  }

  function init(canvasElement) {
    canvas = canvasElement;
    if (!canvas) return;
    ctx = canvas.getContext("2d", { alpha: true, desynchronized: true }) || canvas.getContext("2d");
    PASTEL_PALETTE.forEach(getSprite);
    resize();
    window.addEventListener("resize", () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 150);
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && animFrameId) {
        cancelAnimationFrame(animFrameId);
        animFrameId = null;
        lastFrameTs = 0;
      } else if (!document.hidden && (rockets.length || sparks.length || confetti.length)) {
        ensureRunning();
      }
    });
  }

  function resize() {
    if (!canvas || !ctx) return;
    // Giới hạn DPR tối đa 1.5 giúp giảm mạnh tải fill-rate trên màn Retina / điện thoại 3x
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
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
    if (!animFrameId && ctx && !document.hidden) {
      lastFrameTs = 0;
      animFrameId = requestAnimationFrame(tick);
    }
  }

  function launchFirework(targetX, targetY, withSound = true) {
    if (!ctx || document.hidden) return;
    const tx = typeof targetX === "number" ? targetX : width * (0.18 + Math.random() * 0.64);
    const ty = typeof targetY === "number" ? targetY : height * (0.14 + Math.random() * 0.34);
    const startX = tx + (Math.random() - 0.5) * 120;
    const startY = height + 10;

    if (prefersReducedMotion) {
      explodeFirework(tx, ty, withSound, 18);
      return;
    }

    if (rockets.length >= MAX_ROCKETS) rockets.shift();

    const dx = tx - startX;
    const dy = ty - startY;
    const frames = 24 + Math.random() * 10;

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

  function explodeFirework(x, y, withSound = true, count = 34) {
    const isMobile = width < 640;
    const sparkTotal = isMobile ? Math.min(count, 22) : Math.min(count, 36);
    const primaryColor = pickColor();
    const secondaryColor = pickColor();

    if (sparks.length + sparkTotal > MAX_SPARKS) {
      sparks.splice(0, sparks.length + sparkTotal - MAX_SPARKS);
    }

    for (let i = 0; i < sparkTotal; i++) {
      const angle = (Math.PI * 2 * i) / sparkTotal + (Math.random() - 0.5) * 0.16;
      const speed = 1.9 + Math.random() * 4.4;
      const isInnerRing = i % 3 === 0;
      const finalSpeed = isInnerRing ? speed * 0.56 : speed;
      const color = i % 2 === 0 ? primaryColor : secondaryColor;

      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * finalSpeed,
        vy: Math.sin(angle) * finalSpeed,
        size: isInnerRing ? 12 : 14 + Math.random() * 6,
        sprite: getSprite(color),
        color,
        alpha: 1,
        decay: 0.017 + Math.random() * 0.012,
        gravity: 0.055,
        drag: 0.966,
        twinkle: (i & 1) === 0
      });
    }

    if (withSound && window.BirthdayAudio) {
      window.BirthdayAudio.playFireworkPop();
    }

    ensureRunning();
  }

  function burstAt(x, y, pieceCount = 18) {
    if (!ctx || document.hidden) return;
    explodeFirework(x, y, true, prefersReducedMotion ? 14 : 24);

    const cap = width < 640 ? Math.min(pieceCount, 12) : Math.min(pieceCount, 20);
    if (confetti.length + cap > MAX_CONFETTI) {
      confetti.splice(0, confetti.length + cap - MAX_CONFETTI);
    }

    for (let i = 0; i < cap; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.55;
      const speed = 2.4 + Math.random() * 4.8;
      confetti.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.1,
        w: 6 + Math.random() * 4,
        h: 4 + Math.random() * 3,
        color: pickColor(),
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.22,
        flip: Math.random() * Math.PI,
        flipSpeed: 0.1 + Math.random() * 0.1,
        alpha: 1,
        life: 0,
        maxLife: 75 + Math.random() * 45
      });
    }

    ensureRunning();
  }

  function rainConfetti(count = 40) {
    if (!ctx || document.hidden) return;
    const cap = width < 640 ? Math.min(count, 24) : Math.min(count, 42);
    const total = prefersReducedMotion ? Math.min(cap, 14) : cap;

    if (confetti.length + total > MAX_CONFETTI) {
      confetti.splice(0, confetti.length + total - MAX_CONFETTI);
    }

    for (let i = 0; i < total; i++) {
      confetti.push({
        x: Math.random() * width,
        y: -20 - Math.random() * 180,
        vx: (Math.random() - 0.5) * 1.5,
        vy: 1.9 + Math.random() * 2.4,
        w: 6 + Math.random() * 5,
        h: 4 + Math.random() * 4,
        color: pickColor(),
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.15,
        flip: Math.random() * Math.PI,
        flipSpeed: 0.08 + Math.random() * 0.1,
        alpha: 1,
        life: 0,
        maxLife: 150 + Math.random() * 75
      });
    }

    ensureRunning();
  }

  function startGrandShow() {
    showTimers.forEach((id) => clearTimeout(id));
    showTimers = [];

    rainConfetti(40);

    const schedule = prefersReducedMotion
      ? [0, 800, 1700]
      : [0, 360, 780, 1280, 1820, 2400, 3050, 3750, 4450];

    schedule.forEach((delay, idx) => {
      const id = window.setTimeout(() => {
        const x = width * (0.14 + ((idx * 0.23 + Math.random() * 0.18) % 0.72));
        const y = height * (0.14 + Math.random() * 0.3);
        launchFirework(x, y, idx % 2 === 0);
      }, delay);
      showTimers.push(id);
    });
  }

  function tick(now) {
    if (!ctx || document.hidden) {
      animFrameId = null;
      return;
    }

    // Chuẩn hóa bước thời gian để màn 60Hz / 120Hz đều chạy mượt đều nhau
    const dt = lastFrameTs ? Math.min(2, (now - lastFrameTs) / 16.6667) : 1;
    lastFrameTs = now;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    // 1. Các quả pháo bay lên
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 6) r.trail.shift();

      r.x += r.vx * dt;
      r.y += r.vy * dt;

      if (r.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(r.trail[0].x, r.trail[0].y);
        for (let t = 1; t < r.trail.length; t++) {
          ctx.lineTo(r.trail[t].x, r.trail[t].y);
        }
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2.4;
        ctx.lineCap = "round";
        ctx.globalAlpha = 0.72;
        ctx.stroke();
      }

      const headSprite = getSprite(r.color);
      if (headSprite) {
        ctx.globalAlpha = 0.95;
        ctx.drawImage(headSprite, r.x - 7, r.y - 7, 14, 14);
      }

      if (r.y <= r.targetY) {
        explodeFirework(r.x, r.y, r.withSound);
        rockets.splice(i, 1);
      }
    }

    // 2. Tia lửa pháo hoa (dùng drawImage sprite ánh sáng — KHÔNG dùng shadowBlur!)
    const dragFactor = Math.pow(0.966, dt);
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.vx *= dragFactor;
      s.vy = s.vy * dragFactor + s.gravity * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.alpha -= s.decay * dt;

      if (s.alpha <= 0.03) {
        sparks.splice(i, 1);
        continue;
      }

      const flicker = s.twinkle ? 0.72 + ((i + (now | 0)) % 7) * 0.04 : 1;
      ctx.globalAlpha = Math.max(0, Math.min(1, s.alpha * flicker));
      const half = s.size * 0.5;
      if (s.sprite) {
        ctx.drawImage(s.sprite, s.x - half, s.y - half, s.size, s.size);
      } else {
        ctx.fillStyle = s.color;
        ctx.fillRect(s.x - 1.5, s.y - 1.5, 3, 3);
      }
    }

    // 3. Pháo giấy pastel (setTransform trực tiếp, bỏ save/restore)
    const confDrag = Math.pow(0.99, dt);
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.life += dt;
      c.vx *= confDrag;
      c.vy += 0.055 * dt;
      c.x += (c.vx + Math.sin(c.life * 0.07) * 0.4) * dt;
      c.y += c.vy * dt;
      c.rotation += c.rotSpeed * dt;
      c.flip += c.flipSpeed * dt;

      if (c.life > c.maxLife - 24) {
        c.alpha = Math.max(0, (c.maxLife - c.life) / 24);
      }

      if (c.life >= c.maxLife || c.y > height + 30) {
        confetti.splice(i, 1);
        continue;
      }

      const cosR = Math.cos(c.rotation);
      const sinR = Math.sin(c.rotation);
      const scaleY = Math.cos(c.flip);
      ctx.setTransform(
        cosR * dpr,
        sinR * dpr,
        -sinR * scaleY * dpr,
        cosR * scaleY * dpr,
        c.x * dpr,
        c.y * dpr
      );
      ctx.globalAlpha = c.alpha;
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;

    if (rockets.length > 0 || sparks.length > 0 || confetti.length > 0) {
      animFrameId = requestAnimationFrame(tick);
    } else {
      animFrameId = null;
      lastFrameTs = 0;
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
