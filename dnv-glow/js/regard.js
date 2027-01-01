// Le regard dessiné poil par poil : sourcil, paupière, cils. Chaque soin change le dessin.
window.regard = (() => {
  const cv = document.getElementById('eye'), c = cv.getContext('2d'), W = 720, H = 560; cv.width = W; cv.height = H;
  let s = 41; const r = () => (s = s * 16807 % 2147483647) / 2147483647, mix = (a, b, t) => a + (b - a) * t;
  const bz = (p, t) => { const u = 1 - t, f = i => u * u * u * p[i] + 3 * u * u * t * p[i + 2] + 3 * u * t * t * p[i + 4] + t * t * t * p[i + 6]; return [f(0), f(1)]; };
  const brow = [120, 218, 250, 116, 430, 92, 610, 196], lid = [150, 372, 260, 470, 450, 476, 580, 352];
  const ep = t => t < .12 ? mix(18, 30, t / .12) : mix(30, 3, Math.pow((t - .12) / .88, 1.25));
  const hair = Array.from({ length: 1500 }, () => ({ t: Math.pow(r(), .93), v: r() * 2 - 1, j: r() - .5, k: r(), l: .7 + r() * .6, z: r() }));
  const stray = Array.from({ length: 34 }, () => ({ t: .12 + r() * .8, v: (r() < .7 ? 1 : -1) * (1.5 + r() * 1.5), j: r() - .5, k: r(), l: .5 + r() * .5 }));
  const lash = Array.from({ length: 74 }, (_, i) => ({ t: (i + r() * .8) / 74, j: r() - .5, k: r() }));
  const P = { lift: 0, tint: 0, full: 0, neat: 0, curl: 0, ltint: 0, ext: 0 }, G = { ...P }; let raf = 0, t0 = 0;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const col = (t, a) => `rgba(${mix(138, 46, t) | 0},${mix(104, 29, t) | 0},${mix(80, 21, t) | 0},${a})`;
  function draw(now = 0) {
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.setTransform(1.24, 0, 0, 1.24, -93, -78); const sway = 0;
    let g = c.createRadialGradient(365, 350, 20, 365, 350, 260); g.addColorStop(0, 'rgba(196,140,112,.34)'); g.addColorStop(1, 'rgba(196,140,112,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.lineCap = 'round';
    if (P.tint > .01) { c.fillStyle = `rgba(86,54,38,${.34 * P.tint})`; c.beginPath(); for (let i = 0; i <= 40; i++) { const [x, y] = bz(brow, i / 40); c.lineTo(x, y - ep(i / 40) * .9); } for (let i = 40; i >= 0; i--) { const [x, y] = bz(brow, i / 40); c.lineTo(x, y + ep(i / 40) * .9); } c.fill(); }
    const one = (h, wild) => { const [x, y] = bz(brow, h.t), [x2, y2] = bz(brow, Math.min(1, h.t + .01)), dir = Math.atan2(y2 - y, x2 - x), e = ep(h.t), px = x - Math.sin(dir) * h.v * e, py = y + Math.cos(dir) * h.v * e;
      const flat = dir + h.v * .2 + h.j * 1.1, up = dir - mix(1.15, .12, h.t) + h.v * .32 * (1 - h.t * .6) + h.j * .16, a = mix(flat, up, P.lift), L = mix(17, 25, P.lift) * h.l * mix(1, .55, h.t) * (h.v < 0 ? 1 + h.v * .45 * P.lift : 1);
      c.strokeStyle = col(Math.min(1, P.tint * .9 + h.k * .22), wild ? .75 * (1 - P.neat) : .86); c.lineWidth = mix(.95, 1.15, P.tint) * (.7 + h.k * .7); c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + Math.cos(a) * L * .55, py + Math.sin(a) * L * .55 - P.lift * 2, px + Math.cos(a + .28) * L, py + Math.sin(a + .28) * L); c.stroke(); };
    for (const h of hair) if (h.z < mix(.42, 1, Math.max(P.full, P.lift * .55))) one(h); if (P.neat < .98) for (const h of stray) one(h, 1);
    // paupière
    c.strokeStyle = 'rgba(150,104,80,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(176, 322); c.bezierCurveTo(280, 384, 430, 388, 556, 304); c.stroke();
    c.strokeStyle = col(Math.max(P.ltint, P.ext * .8), 1); c.lineWidth = mix(3, 5, Math.max(P.ltint, P.ext)); c.beginPath(); c.moveTo(lid[0], lid[1]); c.bezierCurveTo(...lid.slice(2)); c.stroke();
    for (const h of lash) { const [x, y] = bz(lid, h.t), base = mix(2.25, .72, h.t) + h.j * .22 + sway, L = mix(42, 62, Math.max(P.curl * .6, 0)) * mix(1, 1.5, P.ext) * (.72 + Math.sin(h.t * 3.14) * .35 + h.t * .18) * (.85 + h.k * .3), side = h.t < .42 ? 1 : -1, cu = mix(.15, 1.5, Math.max(P.curl, P.ext * .7)) * side * mix(.55, 1, Math.abs(h.t - .42) * 1.8);
      if (h.k > mix(.72, 1.1, Math.max(P.ext, P.ltint * .6))) continue; const mx = x + Math.cos(base) * L * .6, my = y + Math.sin(base) * L * .6;
      c.strokeStyle = col(Math.max(P.ltint, P.ext, .18), .95); c.lineWidth = mix(1.9, 3, Math.max(P.ltint * .8, P.ext)); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(mx, my, mx + Math.cos(base + cu) * L * .55, my + Math.sin(base + cu) * L * .55); c.stroke(); }
  }
  let seen = false; new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) go(); }).observe(cv);
  function go() { if (!raf) raf = requestAnimationFrame(tick); }
  function tick(n) { raf = 0; let d = 0; for (const k in P) { const e = G[k] - P[k]; d = Math.max(d, Math.abs(e)); P[k] = calm || Math.abs(e) < .004 ? G[k] : P[k] + e * .075; } draw(n); if (d > 0 && !calm) go(); }
  draw(); return o => { Object.assign(G, { lift: 0, tint: 0, full: 0, neat: 0, curl: 0, ltint: 0, ext: 0 }, o); go(); };
})();
