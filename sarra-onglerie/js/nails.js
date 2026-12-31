/* Moteur de rendu des ongles : forme, vernis, motif et reflets, en canvas 2D. */
(() => {
  const W = 300, LEN = { courte: 350, moyenne: 440, longue: 550 };
  const COLORS = {
    blanc: { hex: '#f7f1ee', nom: 'blanc laiteux' },
    rose: { hex: '#e2a3a3', nom: 'rose' },
    rouge: { hex: '#c4121b', nom: 'rouge' },
    bordeaux: { hex: '#5a0c1b', nom: 'bordeaux' },
    chocolat: { hex: '#4b2a20', nom: 'chocolat' }
  };
  const NUDE = '#f0cfc7', GOLD = '#c9963c';
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  function outline(shape, H) {
    const p = new Path2D(), k = H - .42 * W;
    p.moveTo(0, k);
    p.bezierCurveTo(0, H - .1 * W, .2 * W, H, .5 * W, H);
    p.bezierCurveTo(.8 * W, H, W, H - .1 * W, W, k);
    if (shape === 'amande') {
      p.bezierCurveTo(W, H * .34, .74 * W, 0, .5 * W, 0);
      p.bezierCurveTo(.26 * W, 0, 0, H * .34, 0, k);
    } else if (shape === 'ovale') {
      p.lineTo(.985 * W, .52 * W);
      p.bezierCurveTo(.96 * W, .16 * W, .76 * W, 0, .5 * W, 0);
      p.bezierCurveTo(.24 * W, 0, .04 * W, .16 * W, .015 * W, .52 * W);
    } else {
      p.lineTo(.955 * W, .13 * W);
      p.quadraticCurveTo(.945 * W, .025 * W, .84 * W, .018 * W);
      p.quadraticCurveTo(.5 * W, -.015 * W, .16 * W, .018 * W);
      p.quadraticCurveTo(.055 * W, .025 * W, .045 * W, .13 * W);
    }
    p.closePath();
    return p;
  }

  function blur(src, w, h, r) {
    const out = new Float32Array(w * h), tmp = new Float32Array(w * h), n = 2 * r + 1;
    for (let y = 0; y < h; y++) { let s = 0;
      for (let x = -r; x < w; x++) { s += x + r < w ? src[y * w + x + r] : 0; if (x - r - 1 >= 0) s -= src[y * w + x - r - 1]; if (x >= 0) tmp[y * w + x] = s / n; } }
    for (let x = 0; x < w; x++) { let s = 0;
      for (let y = -r; y < h; y++) { s += y + r < h ? tmp[(y + r) * w + x] : 0; if (y - r - 1 >= 0) s -= tmp[(y - r - 1) * w + x]; if (y >= 0) out[y * w + x] = s / n; } }
    return out;
  }
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  /* Éclairage calculé une fois par forme : l'ongle est un cylindre bombé sous une boîte à lumière. */
  const cache = {};
  function geometry(shape, len) {
    const key = shape + len; if (cache[key]) return cache[key];
    const H = LEN[len], P = 24, w = W + 2 * P, h = H + 2 * P, path = outline(shape, H);
    const m = canvas(w, h), mx = m.getContext('2d', { willReadFrequently: true });
    mx.translate(P, P); mx.fill(path);
    const d = mx.getImageData(0, 0, w, h).data, a = new Float32Array(w * h);
    for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] / 255;
    const b = blur(blur(a, w, h, 9), w, h, 9);
    const g = canvas(w, h), gx = g.getContext('2d'), im = gx.createImageData(w, h), o = im.data;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x; if (!a[i]) continue;
      const u = (x - P - W / 2) / (W / 2), v = (y - P) / H;
      let nx = u * .72 - (b[i + 1] - b[i - 1]) * 9, ny = (v - .5) * .34 - (b[i + w] - b[i - w]) * 9;
      const q = Math.hypot(nx, ny, 1); nx /= q; ny /= q; const nz = 1 / q;
      const rx = 2 * nz * nx, ry = 2 * nz * ny;
      const band = ss(-.86, -.74, rx) * (1 - ss(-.6, -.46, rx)) * ss(-.62, -.5, ry) * (1 - ss(.2, .5, ry));
      const thin = ss(.78, .84, rx) * (1 - ss(.9, .97, rx)) * ss(-.5, -.3, ry) * (1 - ss(.1, .5, ry));
      const veil = (1 - ss(-.7, .5, ry)) * .1;
      const hi = Math.min(1, band * .56 + thin * .3 + veil);
      const dark = Math.pow(1 - nz, 1.15) * 1.0 * (rx > 0 ? 1.1 : .85);
      const al = Math.min(1, hi + dark * (1 - hi)), c = al ? hi / al * 255 : 0, j = i * 4;
      o[j] = o[j + 1] = o[j + 2] = c; o[j + 3] = al * 255;
    }
    gx.putImageData(im, 0, 0);
    return cache[key] = { W, H, P, path, gloss: g, shape };
  }

  function bow(c, x, y, s, col) {
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(-.12);
    c.strokeStyle = col; c.lineWidth = 11; c.lineCap = c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(0, 0); c.bezierCurveTo(-30, -62, -100, -58, -84, -8); c.bezierCurveTo(-76, 26, -26, 14, 0, 0);
    c.bezierCurveTo(30, -62, 100, -58, 84, -8); c.bezierCurveTo(76, 26, 26, 14, 0, 0);
    c.moveTo(0, 0); c.bezierCurveTo(-12, 50, -50, 62, -58, 118);
    c.moveTo(0, 0); c.bezierCurveTo(14, 46, 48, 66, 46, 124); c.stroke();
    c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 14, 12, 0, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(-3, -3, 5, 0, 7); c.fill();
    c.restore();
  }

  function design(geo, color, motif) {
    const { H, path, shape } = geo, cv = canvas(W, H), c = cv.getContext('2d'), col = COLORS[color].hex;
    const full = f => { c.fillStyle = f; c.fillRect(0, 0, W, H); };
    const milk = color === 'blanc' ? '#e6b3ac' : NUDE;
    if (motif === 'french') {
      full(milk);
      const y = shape === 'amande' ? .5 * W : shape === 'ovale' ? .36 * W : .27 * W, dip = shape === 'carree' ? .2 * W : .3 * W;
      c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, y + dip);
      c.quadraticCurveTo(W / 2, y - dip, 0, y + dip); c.fill();
    } else if (motif === 'lisere') {
      full(col === COLORS.blanc.hex ? milk : '#f3e3df');
      c.save(); c.clip(path); full(col);
      c.translate(W * .09, H * .085); c.scale(.82, 1);
      c.fillStyle = color === 'blanc' ? milk : '#f5e9e6'; c.fill(path);
      c.lineWidth = 9; c.strokeStyle = GOLD; c.stroke(path); c.restore();
    } else if (motif === 'pois') {
      full(color === 'blanc' ? milk : '#fbf5f1'); c.fillStyle = col;
      let r = 0; for (let y = 28; y < H; y += 56, r++) for (let x = r % 2 ? 6 : 44; x < W; x += 76) {
        c.beginPath(); c.arc(x + (r * 37 % 11) - 5, y + (x * 13 % 9) - 4, 10 + (x + r * 5) % 5, 0, 7); c.fill(); }
    } else if (motif === 'noeud') {
      full(milk); bow(c, W / 2, H * .46, 1.15, col);
    } else if (motif === 'diagonale') {
      full(milk); const a = H * .74, b = H * .16;
      c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, b); c.lineTo(0, a); c.fill();
      let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
      for (let i = 0; i < 520; i++) { const t = rnd(), k = (rnd() + rnd() - 1) * 17;
        c.fillStyle = ['#f3d48a', GOLD, '#9c6b1e', '#fff0c4'][i % 4]; c.beginPath(); c.arc(t * W, a + (b - a) * t + k, 1.5 + rnd() * 3, 0, 7); c.fill(); }
    } else full(col);
    return cv;
  }

  /* Un ongle peignable. paint = couche de vernis dans le repère de l'ongle. */
  class Nail {
    constructor(shape, len) { this.setShape(shape, len); }
    setShape(shape, len) { this.g = geometry(shape, len); this.paint = canvas(W, this.g.H); this.dirty = true; this.out = canvas(W + 48, this.g.H + 48); }
    ink(fill) { return typeof fill === 'string' ? fill : this.paint.getContext('2d').createPattern(fill, 'no-repeat'); }
    stroke(x0, y0, x1, y1, w, fill) {
      const c = this.paint.getContext('2d'); c.strokeStyle = this.ink(fill); c.lineWidth = w; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1 + .01); c.stroke(); this.dirty = true;
    }
    coat(fill) { const c = this.paint.getContext('2d'); c.fillStyle = this.ink(fill); c.fillRect(0, 0, W, this.g.H); this.dirty = true; }
    clear() { this.paint.getContext('2d').clearRect(0, 0, W, this.g.H); this.dirty = true; }
    render() {
      if (!this.dirty) return this.out; this.dirty = false;
      const { H, P, path, gloss } = this.g, o = this.out, c = o.getContext('2d');
      const wet = Nail.tmp || (Nail.tmp = canvas(W + 48, 600)), t = wet.getContext('2d');
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, o.width, o.height);
      const nude = c.createLinearGradient(0, P, 0, P + H);
      nude.addColorStop(0, '#f3e4dc'); nude.addColorStop(.2, '#eccdc2'); nude.addColorStop(.85, '#e5bcb0'); nude.addColorStop(1, '#efd8ce');
      c.save(); c.translate(P, P); c.clip(path); c.translate(-P, -P); c.fillStyle = nude; c.fillRect(0, 0, o.width, o.height);
      c.fillStyle = 'rgba(255,248,243,.45)'; c.beginPath(); c.ellipse(P + W / 2, P + H, W * .3, W * .2, 0, 0, 7); c.fill();
      c.globalAlpha = .45; c.drawImage(gloss, 0, 0); c.globalAlpha = 1;
      t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, wet.width, wet.height);
      t.drawImage(this.paint, P, P); t.globalCompositeOperation = 'source-atop'; t.drawImage(gloss, 0, 0);
      c.shadowColor = 'rgba(40,8,10,.5)'; c.shadowBlur = 9; c.shadowOffsetY = 3; c.drawImage(wet, 0, 0);
      c.restore();
      return o;
    }
    /* x, y = base de l'ongle ; s = échelle ; r = rotation */
    draw(ctx, x, y, s, r) {
      this.m = { x, y, s, r }; const { H, P, path } = this.g, im = this.render(), dpr = ctx.dpr || 1;
      ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); ctx.translate(-W / 2, -H);
      ctx.save(); ctx.shadowColor = 'rgba(20,10,10,.42)'; ctx.shadowBlur = 46 * s * dpr; ctx.shadowOffsetX = 10 * s * dpr; ctx.shadowOffsetY = 26 * s * dpr;
      ctx.fillStyle = '#c99'; ctx.fill(path); ctx.restore();
      ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, -P, -P); ctx.restore();
    }
    local(px, py) {
      const { x, y, s, r } = this.m, dx = px - x, dy = py - y, c = Math.cos(-r), n = Math.sin(-r);
      return [(dx * c - dy * n) / s + W / 2, (dx * n + dy * c) / s + this.g.H];
    }
    world(lx, ly) {
      const { x, y, s, r } = this.m, dx = (lx - W / 2) * s, dy = (ly - this.g.H) * s, c = Math.cos(r), n = Math.sin(r);
      return [x + dx * c - dy * n, y + dx * n + dy * c];
    }
  }
  window.Nails = { Nail, design, COLORS, W };
})();
