/* Ramazon varianti uchun yulduzli osmon (canvas):
   1) hamma yulduzlar sekin miltillaydi;
   2) vaqti-vaqti bilan bitta yulduz kattalashib, yorqinroq porlaydi (alanga);
   3) ba’zan osmondan uchar yulduz o‘tadi (dumli).
   Sahifa yashirin bo‘lsa to‘xtaydi; "kamroq harakat" yoqilgan bo‘lsa — ishlamaydi. */
(function(){
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  /* --- sozlamalar --- */
  const FLARE_EVERY = [1200, 2600];   // alanga oralig‘i, ms (min, max)
  const FLARE_TIME  = 1800;           // bitta alanga davomiyligi, ms
  const SHOOT_EVERY = [3500, 8000];   // uchar yulduz oralig‘i, ms
  const GOLD = "#e8cf96";

  const c = document.createElement("canvas");
  c.id = "stars"; c.setAttribute("aria-hidden", "true");
  document.body.prepend(c);
  const ctx = c.getContext("2d");
  let W, H, stars = [], shooters = [];
  const rand = (a, b) => a + Math.random() * (b - a);

  function resize(){
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    c.width = W * dpr; c.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(110, Math.max(40, W * H / 9000)));
    stars = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: rand(.3, 1.4),
      ph: Math.random() * Math.PI * 2,
      sp: rand(.0005, .0017),
      gold: Math.random() < .3,
      flare: 0                                  // alanga boshlangan vaqt (0 = yo‘q)
    }));
  }

  /* 4 nurli porlash (kattalashgan yulduz uchun) */
  function sparkle(x, y, r, a, color){
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 6);
    g.addColorStop(0, color); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = a * .35; ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r * 6, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = a * .7; ctx.fillStyle = color;
    const L = r * 5, w = Math.max(.5, r * .35);
    ctx.fillRect(x - L, y - w / 2, L * 2, w);
    ctx.fillRect(x - w / 2, y - L, w, L * 2);
  }

  function shoot(){
    const fromLeft = Math.random() < .5;
    const ang = rand(.35, .65);                 // pastga qiyalik
    const sp = rand(7, 11);
    shooters.push({
      x: fromLeft ? rand(-50, W * .5) : rand(W * .5, W + 50),
      y: rand(-20, H * .35),
      vx: (fromLeft ? 1 : -1) * Math.cos(ang) * sp,
      vy: Math.sin(ang) * sp,
      life: 0, max: rand(55, 85),               // kadrlar
      len: rand(90, 160),
      gold: Math.random() < .5
    });
  }

  let raf, last = 0, nextFlare = 0, nextShoot = 0;
  function tick(t){
    const dt = Math.min(3, (t - last) / 16.7 || 1); last = t;
    if (!nextFlare) nextFlare = t + rand(...FLARE_EVERY);
    if (!nextShoot) nextShoot = t + rand(1500, 3000);

    // yangi alanga
    if (t > nextFlare){
      const s = stars[Math.floor(Math.random() * stars.length)];
      if (s && !s.flare) s.flare = t;
      nextFlare = t + rand(...FLARE_EVERY);
    }
    // yangi uchar yulduz
    if (t > nextShoot){ shoot(); nextShoot = t + rand(...SHOOT_EVERY); }

    ctx.clearRect(0, 0, W, H);

    for (const s of stars){
      let a = .25 + .55 * (.5 + .5 * Math.sin(s.ph + t * s.sp));
      let r = s.r;
      const color = s.gold ? GOLD : "#ffffff";
      if (s.flare){
        const k = (t - s.flare) / FLARE_TIME;
        if (k >= 1) s.flare = 0;
        else {
          const e = Math.sin(k * Math.PI);        // 0 → 1 → 0 silliq
          r = s.r + e * 1.8;
          a = Math.min(1, a + e * .8);
          sparkle(s.x, s.y, r, e, color);
        }
      }
      ctx.globalAlpha = a; ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, Math.PI * 2); ctx.fill();
    }

    // uchar yulduzlar (dumli)
    for (let i = shooters.length - 1; i >= 0; i--){
      const m = shooters[i];
      m.x += m.vx * dt; m.y += m.vy * dt; m.life += dt;
      const k = m.life / m.max;
      if (k >= 1){ shooters.splice(i, 1); continue; }
      const a = Math.sin(k * Math.PI);            // paydo bo‘lib, so‘nadi
      const v = Math.hypot(m.vx, m.vy);
      const tx = m.x - m.vx / v * m.len, ty = m.y - m.vy / v * m.len;
      const col = m.gold ? "232,207,150" : "255,255,255";
      const g = ctx.createLinearGradient(m.x, m.y, tx, ty);
      g.addColorStop(0, `rgba(${col},${.9 * a})`); g.addColorStop(1, `rgba(${col},0)`);
      ctx.globalAlpha = 1; ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(tx, ty); ctx.stroke();
      ctx.globalAlpha = a; ctx.fillStyle = `rgb(${col})`;
      ctx.beginPath(); ctx.arc(m.x, m.y, 1.6, 0, Math.PI * 2); ctx.fill();
    }

    raf = requestAnimationFrame(tick);
  }

  addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else { last = performance.now(); nextFlare = nextShoot = 0; raf = requestAnimationFrame(tick); }
  });
  resize(); raf = requestAnimationFrame(tick);
})();
