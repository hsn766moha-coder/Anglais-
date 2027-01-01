/* Ongles du configurateur.
   Lumière, reflets et ombres viennent de rendus 3D (img/pose3d) ; ici on peint la couleur, le motif et le marbre. */
(() => {
  const W = 300, LEN = { courte: 350, moyenne: 440, longue: 550 };
  const COLORS = {
    blanc: { hex: '#f1e6e0', nom: 'blanc laiteux' },
    rose: { hex: '#dd9698', nom: 'rose' },
    rouge: { hex: '#c4121b', nom: 'rouge' },
    bordeaux: { hex: '#5e0c1c', nom: 'bordeaux' },
    noir: { hex: '#15110f', nom: 'noir' },
    chocolat: { hex: '#4e2c21', nom: 'chocolat' }
  };
  const NUDE = '#eec6bc', ROSE = '#e3aca4', LAIT = '#f3e5df';
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  /* Mêmes contours que la scène 3D. */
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

  /* Le motif est posé en relief : une ombre portée très courte, comme une couche de gel. */
  const relief = (c, on) => { c.shadowColor = on ? 'rgba(70,20,16,.45)' : 'transparent'; c.shadowBlur = on ? 5 : 0; c.shadowOffsetX = on ? 2 : 0; c.shadowOffsetY = on ? 3 : 0; };

  /* Trait de pinceau fin : plein au milieu, effilé aux deux bouts. */
  function brushLine(c, p, w0, w1, w2) {
    const L = [], R = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40, u = 1 - t, q = k => u * u * u * p[k] + 3 * u * u * t * p[k + 2] + 3 * u * t * t * p[k + 4] + t * t * t * p[k + 6];
      const d = k => 3 * u * u * (p[k + 2] - p[k]) + 6 * u * t * (p[k + 4] - p[k + 2]) + 3 * t * t * (p[k + 6] - p[k + 4]);
      const x = q(0), y = q(1), dx = d(0), dy = d(1), n = Math.hypot(dx, dy) || 1, w = (u * u * w0 + 2 * u * t * w1 + t * t * w2) / 2;
      L.push([x - dy / n * w, y + dx / n * w]); R.unshift([x + dy / n * w, y - dx / n * w]);
    }
    c.beginPath(); [...L, ...R].forEach((a, i) => i ? c.lineTo(...a) : c.moveTo(...a)); c.closePath(); c.fill();
  }
  function bow(c, x, y, s, col) {
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(-.1); c.fillStyle = col; relief(c, true);
    for (const m of [-1, 1]) {
      brushLine(c, [0, 0, m * 24, -58, m * 92, -66, m * 92, -18], 5, 14, 12);
      brushLine(c, [m * 92, -18, m * 92, 22, m * 34, 16, 0, 0], 12, 13, 5);
      brushLine(c, [0, 4, m * 10, 48, m * 52, 62, m * 50, 128], 8, 15, 2);
    }
    c.beginPath(); c.ellipse(0, 0, 14, 12, 0, 0, 7); c.fill();
    const g = c.createRadialGradient(-3, -4, 1, 0, 0, 9); g.addColorStop(0, '#fff'); g.addColorStop(.5, '#e9e2dc'); g.addColorStop(1, '#a89a90');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 8, 0, 7); c.fill(); c.restore();
  }
  const gold = (c, H) => { const g = c.createLinearGradient(0, 0, W, H); ['#8d5f1c', '#e9c46f', '#fff1bd', '#c08a34', '#f2d484', '#8d5f1c'].forEach((v, i) => g.addColorStop(i / 5, v)); return g; };

  function design(shape, len, color, motif, letter) {
    const H = LEN[len], path = outline(shape, H), cv = canvas(W, H), c = cv.getContext('2d'), col = COLORS[color].hex;
    const full = f => { c.fillStyle = f; c.fillRect(0, 0, W, H); };
    const nude = () => { const g = c.createLinearGradient(0, 0, 0, H), n = color === 'blanc' ? ROSE : NUDE; g.addColorStop(0, '#f2d5cc'); g.addColorStop(.35, n); g.addColorStop(1, n); full(g); };
    if (motif === 'french' || motif === 'frenchpois') {
      nude();
      const y = shape === 'amande' ? .5 * W : shape === 'ovale' ? .36 * W : .27 * W, dip = shape === 'carree' ? .2 * W : .3 * W;
      c.fillStyle = col; relief(c, true); c.beginPath(); c.moveTo(-20, -20); c.lineTo(W + 20, -20); c.lineTo(W + 20, y + dip * 1.1);
      c.quadraticCurveTo(W / 2, y - dip * 1.1, -20, y + dip * 1.1); c.fill();
      if (motif === 'frenchpois') { c.save(); c.clip(); relief(c, false); c.fillStyle = color === 'blanc' ? '#b07a72' : '#fff4ea'; let r = 0; for (let v = 8; v < y + dip; v += 27, r++) for (let x = r % 2 ? 4 : 19; x < W; x += 31) { c.beginPath(); c.arc(x, v, 5, 0, 7); c.fill(); } c.restore(); }
    } else if (motif === 'lisere') {
      full(col);
      c.save(); c.translate(W * .1, H * .09); c.scale(.8, 1);
      c.fillStyle = color === 'blanc' ? ROSE : LAIT; c.fill(path); c.restore();
      c.save(); c.translate(W * .1, H * .09); c.scale(.8, 1); relief(c, true);
      c.lineWidth = 9; c.strokeStyle = gold(c, H); c.stroke(path); c.restore();
    } else if (motif === 'pois') {
      color === 'blanc' ? nude() : full(LAIT); c.fillStyle = col; relief(c, true);
      let r = 0; for (let y = 30; y < H; y += 58, r++) for (let x = r % 2 ? 8 : 46; x < W; x += 78) {
        c.beginPath(); c.arc(x + (r * 37 % 11) - 5, y + (x * 13 % 9) - 4, 10 + (x + r * 5) % 5, 0, 7); c.fill(); }
    } else if (motif === 'initiale') {
      full(col); c.fillStyle = color === 'blanc' ? '#a9742a' : '#fffaf4'; relief(c, true); c.font = '190px Prata, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(letter || 'D', W / 2, H * .55);
    } else if (motif === 'marbre') {
      full(col); c.lineCap = 'round'; c.strokeStyle = gold(c, H); relief(c, true);
      for (const q of veines(W, H, 4242, false, 4)) { c.lineWidth = q[4] * 2.6; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.stroke(); }
    } else if (motif === 'noeud') {
      nude(); bow(c, W / 2, H * .47, 1.12, col);
    } else if (motif === 'diagonale') {
      nude(); const a = H * .74, b = H * .16;
      c.fillStyle = col; relief(c, true); c.beginPath(); c.moveTo(-9, -9); c.lineTo(W + 9, -9); c.lineTo(W + 9, b); c.lineTo(-9, a); c.fill(); relief(c, false);
      let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
      for (let i = 0; i < 900; i++) { const t = rnd(), k = (rnd() + rnd() + rnd() - 1.5) * 20;
        c.fillStyle = ['#f3d48a', '#c9963c', '#7e5415', '#fff6d8', '#e2b65a'][i % 5]; c.beginPath(); c.arc(t * W, a + (b - a) * t + k, .9 + rnd() * rnd() * 4, 0, 7); c.fill(); }
    } else full(col);
    return cv;
  }

  /* Disposition identique à la scène 3D : unité = largeur d'ongle, cadre 6 × 3,75. */
  const SIZES = [.98, .9, 1, .92, .74], TURN = [-.13, -.055, 0, .055, .14], DROP = [.30, .07, 0, .07, .27], GAP = .135, VW = 1200, VH = 750, SH = 1700, U = VW / 6;
  function layout(len) {
    const H = LEN[len] / 300; let x = 0; const xs = SIZES.map(s => { const c = x + s / 2; x += s + GAP; return c; }); x -= GAP;
    return SIZES.map((s, i) => ({ x: (xs[i] - x / 2 + 3) * U, y: (1.875 + H / 2 - .02 + DROP[i] * .62) * U, s: s * U / W, r: TURN[i] }));
  }

  const image = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const store = {};
  const scene = (shape, len) => { const k = `${shape}-${len}`; return store[k] ??= Promise.all(['mat', 'gloss'].map(n => image(`img/pose3d/${k}-${n}.webp`))).then(([mat, gloss]) => ({ mat, gloss })).catch(e => { store[k] = null; throw e; }); };

  /* Plateau en marbre noir poli, veiné d'or, éclairé d'en haut à gauche. */
  const slab = (() => { const cv = canvas(VW, SH), c = cv.getContext('2d'); let g = c.createRadialGradient(430, 720, 40, 560, 850, 900); g.addColorStop(0, '#3a3029'); g.addColorStop(.5, '#1b1613'); g.addColorStop(1, '#090807'); c.fillStyle = g; c.fillRect(0, 0, VW, SH);
    const v = veines(VW, SH, 2031, false, 4); c.lineCap = 'round';
    for (const [k, col] of [[9, 'rgba(214,150,60,.07)'], [1.5, 'rgba(226,172,84,.8)'], [.5, '#ffe9b0']]) { c.strokeStyle = col; for (const q of v) { c.lineWidth = q[4] * k; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.stroke(); } }
    g = c.createLinearGradient(0, 300, VW, 1400); g.addColorStop(.1, 'rgba(255,240,214,0)'); g.addColorStop(.3, 'rgba(255,240,214,.13)'); g.addColorStop(.42, 'rgba(255,240,214,.02)'); g.addColorStop(.7, 'rgba(255,240,214,.07)'); g.addColorStop(.8, 'rgba(255,240,214,0)'); c.fillStyle = g; c.fillRect(0, 0, VW, SH); return cv; })();

  class Hand {
    constructor(cv) { this.cv = cv; this.c = cv.getContext('2d'); cv.width = VW; cv.height = VH; this.lay = canvas(VW, VH); this.tmp = canvas(W, LEN.longue); this.shift = 0; this.turn = 0; }

    /* look = { shape, len, color, motif, on: [index des ongles décorés] } */
    async show(look, still) {
      const turn = ++this.turn, sc = await scene(look.shape, look.len); if (turn !== this.turn) return;
      const deco = design(look.shape, look.len, look.color, look.motif, look.letter), plain = design(look.shape, look.len, look.color, 'uni');
      const paints = SIZES.map((_, i) => look.motif !== 'uni' && look.on.includes(i) ? deco : plain), key = look.shape + look.len;
      const same = this.key === key;
      if (same && this.paints) this.settle();
      const ghost = !same && this.key && !still ? canvas(VW, this.cv.height) : null; if (ghost) ghost.getContext('2d').drawImage(this.cv, 0, 0);
      const old = same ? this.paints : null;
      Object.assign(this, { sc, key, path: outline(look.shape, LEN[look.len]), H: LEN[look.len], pos: layout(look.len), old, next: paints, wipe: old && !still ? 0 : 1 });
      if (!old) this.paints = paints;
      if (still || (!ghost && !old)) { this.settle(); return this.draw(); }
      const ms = ghost ? 420 : 900; let t0;
      const tick = t => {
        if (turn !== this.turn) return; t0 ??= t; const p = Math.min(1, (t - t0) / ms);
        if (ghost) { this.wipe = 1; this.draw(); this.c.globalAlpha = 1 - p * p * (3 - 2 * p); this.c.drawImage(ghost, 0, 0); this.c.globalAlpha = 1; }
        else { this.wipe = p; this.draw(); }
        p < 1 ? requestAnimationFrame(tick) : (this.settle(), this.draw());
      };
      requestAnimationFrame(tick);
    }
    /* Le plateau prend la hauteur disponible, les cinq ongles restent entiers. */
    fit() { const r = this.cv.parentElement, h = Math.min(SH, Math.max(600, Math.round(VW * r.clientHeight / r.clientWidth))); if (Math.abs(h - this.cv.height) > 8) { this.cv.height = h; this.draw(); } }
    settle() { this.paints = this.next || this.paints; this.old = null; this.wipe = 1; }

    /* Le nouveau vernis avance de la cuticule vers la pointe, avec un front arrondi. */
    coat(i) {
      if (!this.old || this.old[i] === this.next[i]) return this.next[i];
      const p = Math.min(1, Math.max(0, (this.wipe - i * .1) / .6)), e = p * p * (3 - 2 * p); if (!p) return this.old[i]; if (p === 1) return this.next[i];
      const t = this.tmp.getContext('2d'), H = this.H, r = 200 + e * (H + 60);
      t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, W, H); t.drawImage(this.next[i], 0, 0);
      const g = t.createRadialGradient(W / 2, H + 200, Math.max(0, r - 34), W / 2, H + 200, r); g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent');
      t.globalCompositeOperation = 'destination-in'; t.fillStyle = g; t.fillRect(0, 0, W, H);
      t.globalCompositeOperation = 'destination-over'; t.drawImage(this.old[i], 0, 0); return this.tmp;
    }
    draw() {
      if (!this.sc) return; const { c, sc } = this, l = this.lay.getContext('2d');
      l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = 'source-over'; l.clearRect(0, 0, VW, VH);
      this.pos.forEach((n, i) => {
        l.save(); l.translate(n.x, n.y); l.rotate(n.r); l.scale(n.s, n.s); l.translate(-W / 2, -this.H); l.clip(this.path);
        l.drawImage(this.coat(i), 0, 0); l.setTransform(1, 0, 0, 1, 0, 0);
        l.globalCompositeOperation = 'multiply'; l.drawImage(sc.mat, 0, 0, VW, VH);
        l.globalCompositeOperation = 'screen'; l.drawImage(sc.gloss, this.shift, 0, VW, VH); l.restore();
      });
      const oy = (this.cv.height - VH) / 2; c.drawImage(slab, 0, (this.cv.height - SH) / 2);
      for (const [b, x, y, col] of [[46, 0, 0, 'rgba(255,196,104,.34)'], [34, 20, 30, 'rgba(0,0,0,.95)'], [9, 4, 7, 'rgba(0,0,0,.9)']]) { c.save(); c.shadowBlur = b; c.shadowOffsetX = x; c.shadowOffsetY = y; c.shadowColor = col; c.drawImage(this.lay, 0, oy); c.restore(); }
    }
    /* La lumière glisse un peu sur les ongles quand on bouge. v entre -1 et 1. */
    light(v) { const s = Math.round(v * 14) / 2; if (s !== this.shift) { this.shift = s; if (this.wipe === 1) this.draw(); } }
  }
  window.Nails = { Hand, COLORS };
})();
