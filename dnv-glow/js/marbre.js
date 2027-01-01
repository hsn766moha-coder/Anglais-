// Marbre noir veiné d'or : deux calques, l'un éteint, l'autre éclairé par une lumière qui suit le doigt.
window.marbre = (() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function veins(W, H, seed, calmLeft, count) {
    let s = seed; const r = () => (s = s * 16807 % 2147483647) / 2147483647, out = [];
    const run = (x, y, a, w, len, d) => { let k = 0; while (len-- > 0 && x > -60 && x < W + 60 && y > -60 && y < H + 60) {
      a += (r() - .5) * .95; k += (r() - .5) * .5; const st = 5 + r() * 9, nx = x + Math.cos(a) * st, ny = y + Math.sin(a) * st, q = Math.max(.35, w * (.55 + Math.abs(Math.sin(k)) * .9));
      out.push([x, y, nx, ny, q]); if (r() < .035 && w > 1) for (let i = 0; i < 5; i++) out.push([x + r() * 12, y + r() * 12, x + r() * 20 - 4, y + r() * 20 - 4, w * (.8 + r() * 1.6)]);
      x = nx; y = ny; a += Math.sin(len * .05 + seed) * .03; if (d < 3 && r() < .045) run(x, y, a + (r() < .5 ? -1 : 1) * (.5 + r() * .8), w * .55, 14 + r() * 50, d + 1); } };
    const n = count || Math.round(3 + W / 260); for (let i = 0; i < n; i++) { const t = (i + r() * .8) / n; run(W * (calmLeft && W > 820 ? .42 + t * .6 : t), r() < .5 ? -10 : H * r() * .5, .9 + r() * 1.1, .7 + r() * 1.7, H / 4 + W / 12, 0); }
    return out;
  }
  window.veines = veins;
  const all = [...document.querySelectorAll('.marble')].map((el, i) => {
    const off = document.createElement('canvas'), lit = document.createElement('canvas'); off.className = 'm0'; lit.className = 'm1'; el.prepend(off, lit);
    const o = { el, lit, seen: false, x: .7, y: .4, tx: .7, ty: .4, w: 0 };
    const draw = () => { const W = el.clientWidth, H = el.clientHeight; if (!W || (Math.abs(W - o.w) < 2 && Math.abs(H - o.h) < 90)) return; o.w = W; o.h = H; const d = Math.min(1.5, devicePixelRatio || 1), v = veins(W, H, 911 + i * 377, el.dataset.calm);
      for (const [c, col, glow] of [[off, 'rgba(168,126,54,.42)', 0], [lit, '#ffdf8f', 1]]) { c.width = W * d; c.height = H * d; const g = c.getContext('2d'); g.scale(d, d); g.lineCap = 'round';
        for (let p = glow ? 0 : 1; p < 2; p++) { g.strokeStyle = p ? col : 'rgba(255,186,74,.13)'; for (const q of v) { g.lineWidth = p ? q[4] : q[4] * 7; g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[2], q[3]); g.stroke(); } } } };
    new ResizeObserver(draw).observe(el); draw();
    el.addEventListener('pointermove', e => { const b = el.getBoundingClientRect(); o.tx = (e.clientX - b.left) / b.width; o.ty = (e.clientY - b.top) / b.height; o.hold = performance.now(); go(); }, { passive: true });
    new IntersectionObserver(e => { o.seen = e[0].isIntersecting; if (o.seen) go(); }).observe(el); return o;
  });
  let raf = 0; function go() { if (!raf) raf = requestAnimationFrame(tick); }
  let skip = false; function tick(t) { raf = 0; skip = !skip; if (skip && !calm) return go(); let on = false; for (const o of all) { if (!o.seen) continue; if (!calm && t - (o.hold || -1e5) > 2200) { o.tx = .55 + Math.sin(t / 3100) * .38; o.ty = .42 + Math.sin(t / 2300) * .3; } o.x += (o.tx - o.x) * .1; o.y += (o.ty - o.y) * .1; o.lit.style.setProperty('--lx', (o.x * 100).toFixed(1) + '%'); o.lit.style.setProperty('--ly', (o.y * 100).toFixed(1) + '%'); on = true; } if (on && !calm) go(); }
  go();
})();
