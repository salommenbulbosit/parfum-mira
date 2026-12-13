/* Yengil qor animatsiyasi (canvas). Sahifa yashirin bo‘lsa to‘xtaydi,
   "kamroq harakat" sozlamasi yoqilgan bo‘lsa — umuman ishlamaydi. */
(function(){
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = document.createElement("canvas");
  c.id = "snow"; c.setAttribute("aria-hidden", "true");
  document.body.appendChild(c);
  const ctx = c.getContext("2d");
  let W, H, dpr, flakes = [];

  function make(randomY){
    const r = Math.random() * 1.8 + .6;                 // o‘lcham
    return {
      x: Math.random() * W,
      y: randomY ? Math.random() * H : -10,
      r,
      vy: r * .35 + Math.random() * .3 + .15,           // tushish tezligi
      sway: Math.random() * Math.PI * 2,                // chayqalish fazasi
      swayV: Math.random() * .01 + .004,
      o: Math.random() * .5 + .35                       // shaffoflik
    };
  }
  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    c.width = W * dpr; c.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(90, Math.max(35, W / 14)));
    while (flakes.length < n) flakes.push(make(true));
    flakes.length = n;
  }
  let raf, last = 0;
  function tick(t){
    const dt = Math.min(3, (t - last) / 16.7 || 1); last = t;
    ctx.clearRect(0, 0, W, H);
    for (const f of flakes){
      f.sway += f.swayV * dt;
      f.y += f.vy * dt;
      f.x += Math.sin(f.sway) * .35 * dt;
      if (f.y > H + 10){ Object.assign(f, make(false)); }
      if (f.x > W + 10) f.x = -10; else if (f.x < -10) f.x = W + 10;
      ctx.globalAlpha = f.o;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill();
    }
    raf = requestAnimationFrame(tick);
  }
  addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(raf); else { last = performance.now(); raf = requestAnimationFrame(tick); }
  });
  resize(); raf = requestAnimationFrame(tick);
})();
