(() => {
  const { Hand, COLORS } = Nails, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Accueil : le pinceau pose la couleur choisie sur la photo ---------- */
  const cv = $('#vernis'), ctx = cv.getContext('2d'), brush = $('#brush'), hero = $('.hero'), ton = $('#ton');
  const [PX, PY, PW, PH] = [562, 564, 682, 700]; // cadre des calques de vernis dans la photo (1600 × 1954)
  cv.width = PW; cv.height = PH;
  // chaque ongle : cuticule, pointe, zone
  const spots = [
    { a: [585, 652], b: [664, 584], box: [560, 562, 120, 110] },
    { a: [926, 816], b: [1034, 744], box: [905, 706, 150, 134] },
    { a: [1034, 948], b: [1236, 893], box: [1012, 846, 240, 164] },
    { a: [1022, 1218], b: [1230, 1160], box: [1000, 1118, 244, 146] }
  ];
  const img = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const cache = {}, load = k => cache[k] ??= img(`img/vernis-${k}.webp`).catch(e => { cache[k] = null; throw e; });
  let mask; img('img/vernis-masque.webp').then(i => { mask = i; }).catch(() => {});
  const state = document.createElement('canvas'), tmp = document.createElement('canvas'); state.width = tmp.width = PW; state.height = tmp.height = PH;
  const sx = state.getContext('2d'), tx = tmp.getContext('2d');
  const io = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t, clamp = t => Math.min(1, Math.max(0, t));
  let run = 0, touched = false, shown = 'rouge';

  /* h = hauteur au-dessus de la main : l'ombre s'éloigne et s'adoucit quand le pinceau se lève. */
  function hold(x, y, h, r) {
    brush.style.left = x / 16 + '%'; brush.style.top = y / 19.54 + '%';
    brush.style.setProperty('--h', h.toFixed(3)); brush.style.setProperty('--r', r.toFixed(2) + 'deg');
  }
  function wet(im, s, e) {
    const [bx, by, bw, bh] = s.box, x = bx - PX, y = by - PY, dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1], L = Math.hypot(dx, dy), back = L * .7;
    const cx = s.a[0] - PX - dx / L * back, cy = s.a[1] - PY - dy / L * back, r = back + mix(-L * .1, L * 1.22, e);
    tx.globalCompositeOperation = 'source-over'; tx.clearRect(x, y, bw, bh); tx.drawImage(im, x, y, bw, bh, x, y, bw, bh);
    const g = tx.createRadialGradient(cx, cy, Math.max(0, r - L * .16), cx, cy, r); g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent');
    tx.globalCompositeOperation = 'destination-in'; tx.save(); tx.beginPath(); tx.rect(x, y, bw, bh); tx.clip(); tx.fillStyle = g; tx.fillRect(x, y, bw, bh); tx.restore();
    ctx.drawImage(tmp, x, y, bw, bh, x, y, bw, bh);
  }
  /* Éclat qui parcourt l'ongle une fois verni. */
  function shine(s, e) {
    if (!mask) return;
    const [bx, by, bw, bh] = s.box, x = bx - PX, y = by - PY, dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1], at = mix(-.35, 1.35, e), w = .22;
    const p = t => [s.a[0] - PX + dx * t, s.a[1] - PY + dy * t], g = tx.createLinearGradient(...p(at - w), ...p(at + w));
    g.addColorStop(0, 'rgba(255,246,235,0)'); g.addColorStop(.5, 'rgba(255,246,235,.55)'); g.addColorStop(1, 'rgba(255,246,235,0)');
    tx.globalCompositeOperation = 'source-over'; tx.clearRect(x, y, bw, bh); tx.drawImage(mask, x, y, bw, bh, x, y, bw, bh);
    tx.globalCompositeOperation = 'source-in'; tx.save(); tx.beginPath(); tx.rect(x, y, bw, bh); tx.clip(); tx.fillStyle = g; tx.fillRect(x, y, bw, bh); tx.restore();
    ctx.globalAlpha = Math.sin(Math.PI * e); ctx.drawImage(tmp, x, y, bw, bh, x, y, bw, bh); ctx.globalAlpha = 1;
  }

  const TIN = 240, SWEEP = 330, HOP = 170;
  async function pick(k) {
    const me = ++run;
    ton.textContent = COLORS[k].nom[0].toUpperCase() + COLORS[k].nom.slice(1);
    $$('#inks button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === k));
    hero.dataset.c = shown = k;
    let im; try { im = await load(k); } catch { return; }
    if (me !== run) return;
    const finish = () => { sx.clearRect(0, 0, PW, PH); sx.drawImage(im, 0, 0); };
    if (calm) { finish(); ctx.clearRect(0, 0, PW, PH); ctx.drawImage(state, 0, 0); return; }
    sx.clearRect(0, 0, PW, PH); sx.drawImage(cv, 0, 0); // on repart de ce qui est visible
    $$('img', brush).forEach(i => { i.src = `img/pinceau-${k}.webp`; });
    brush.classList.add('on');
    const end = TIN + 4 * SWEEP + 3 * HOP; let t0;
    const tick = t => {
      if (me !== run) return;
      t0 ??= t; const T = t - t0;
      ctx.clearRect(0, 0, PW, PH); ctx.drawImage(state, 0, 0);
      let pos = null;
      spots.forEach((s, i) => {
        const at = TIN + i * (SWEEP + HOP), e = clamp((T - at) / SWEEP), q = io(e);
        if (e > 0) wet(im, s, q);
        if (e > 0 && e < 1) pos = [mix(s.a[0], s.b[0], q), mix(s.a[1], s.b[1], q), .05 * Math.sin(Math.PI * e), mix(30, 20, q)];
        const g = (T - at - SWEEP - 60) / 620; if (g > 0 && g < 1) shine(s, io(g));
        if (e === 1 && i < 3 && T < at + SWEEP + HOP) { const n = spots[i + 1], j = io((T - at - SWEEP) / HOP); pos = [mix(s.b[0], n.a[0], j), mix(s.b[1], n.a[1], j), .5 * Math.sin(Math.PI * j), mix(20, 30, j)]; }
      });
      if (T < TIN) { const j = io(T / TIN); pos = [mix(760, spots[0].a[0], j), mix(420, spots[0].a[1], j), 1 - j, mix(42, 30, j)]; }
      if (T >= end) { const j = io(clamp((T - end) / 420)), b = spots[3].b; pos = [b[0] + 190 * j, b[1] - 150 * j, j, mix(20, 34, j)]; if (j > .35) brush.classList.remove('on'); }
      hold(...pos);
      if (T < end + 900) return requestAnimationFrame(tick);
      finish(); ctx.clearRect(0, 0, PW, PH); ctx.drawImage(state, 0, 0);
    };
    requestAnimationFrame(tick);
  }
  $$('#inks button').forEach(b => b.addEventListener('click', () => {
    touched = true; if (b.dataset.c !== shown) pick(b.dataset.c); form.elements.couleur.value = b.dataset.c; update();
  }));
  Object.keys(COLORS).forEach(k => { load(k).catch(() => {}); img(`img/pinceau-${k}.webp`).catch(() => {}); });
  // Une première couche à l'ouverture montre que la couleur se change.
  setTimeout(() => { if (!touched) { pick('bordeaux'); ton.textContent = 'Touchez une couleur'; } }, 1100);

  /* ---------- Composer sa pose ---------- */
  const hand = new Hand($('#hand')), form = $('#form');
  const where = { tous: [0, 1, 2, 3, 4], deux: [1, 3], un: [3] };
  let last = '';
  const val = n => form.elements[n].value;
  const names = { amande: 'amande', ovale: 'ovale', carree: 'carrée' };
  const motifs = { uni: 'unie', french: 'avec une french', lisere: 'avec un liseré doré', pois: 'avec des pois', noeud: 'avec un nœud', diagonale: 'avec une diagonale pailletée' };
  const sur = { tous: 'sur tous les ongles', deux: 'sur deux ongles', un: 'sur un seul ongle' };
  function update() {
    const f = val('forme'), l = val('longueur'), c = val('couleur'), m = val('motif'), o = val('place');
    $('#place').disabled = m === 'uni';
    const look = [f, l, c, m, m === 'uni' ? '' : o].join();
    if (look !== last) { hand.show({ shape: f, len: l, color: c, motif: m, on: where[o] }, calm || !last).catch(() => {}); last = look; }
    const j = $('#jour').value, q = val('moment'), note = $('#note').value.trim();
    let t = `Bonjour Sarra, j’aimerais une pose ${names[f]}, longueur ${l}, en ${COLORS[c].nom}, ${motifs[m]}${m === 'uni' ? '' : ' ' + sur[o]}.`;
    if (j) t += ` Seriez-vous disponible le ${new Date(j + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}${q ? ', ' + q : ''} ?`;
    else if (q) t += ` Je suis plutôt disponible ${q}.`;
    if (note) t += ' ' + note;
    if (!j) t += ' Quels sont vos prochains créneaux ?';
    $('#msg').textContent = t; $('#status').textContent = '';
    hand.cv.setAttribute('aria-label', `Aperçu : pose ${names[f]}, longueur ${l}, ${COLORS[c].nom}, ${motifs[m]}`);
  }
  const d = new Date(); $('#jour').min = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  form.addEventListener('input', update); form.addEventListener('submit', e => e.preventDefault()); update();

  async function copy() {
    const t = $('#msg').textContent;
    try { await navigator.clipboard.writeText(t); return true; } catch {
      const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select();
      const ok = document.execCommand('copy'); a.remove(); return ok;
    }
  }
  $$('[data-send]').forEach(a => a.addEventListener('click', () => {
    copy().then(ok => { $('#status').textContent = ok ? 'Message copié. Collez-le dans la conversation avec Sarra.' : 'La copie a échoué. Sélectionnez le message ci-dessus pour le copier.'; });
  }));

  /* « Je veux la même » : la photo règle le configurateur. */
  $$('.poses button').forEach(b => b.onclick = () => {
    const [f, l, c, m, o] = b.dataset.pose.split(' ');
    Object.entries({ forme: f, longueur: l, couleur: c, motif: m, place: o }).forEach(([k, v]) => { form.elements[k].value = v; });
    update(); $('#pose').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  });

  /* ---------- Le vernis coule sous la section bordeaux ---------- */
  const svg = $('#drip'), [body, lights] = $$('path', svg);
  // position, largeur, longueur, inertie
  const drops = [[.05, 32, .42, .05], [.13, 56, .95, .034], [.24, 24, .3, .07], [.34, 42, .62, .045], [.47, 28, .22, .065], [.58, 60, .8, .03], [.69, 26, .42, .06], [.79, 46, 1, .038], [.9, 34, .55, .055]];
  const len = drops.map(() => [0, 0]); let ticking = false;
  function drip() { if (!ticking) { ticking = true; requestAnimationFrame(ooze); } }
  function ooze() {
    const w = svg.clientWidth, r = svg.getBoundingClientRect(), small = w < 700, max = small ? 125 : 215, b = 10;
    const p = calm ? 1 : clamp((innerHeight - r.top) / (innerHeight * .8)); let moving = false, d = `M0 0H${w}V${b}`, g = '';
    for (let i = drops.length - 1; i >= 0; i--) {
      const [x, wide, k, stiff] = drops[i], l = len[i]; if (small && i % 2 === 0) continue;
      if (calm) l[0] = k; else { l[1] = (l[1] + (k * p - l[0]) * stiff) * .84; l[0] += l[1]; if (Math.abs(l[1]) > .0004 || Math.abs(k * p - l[0]) > .002) moving = true; }
      const q = wide * (small ? .74 : 1), R = q / 2, n = R * (1 - .30 * clamp(l[0] * 1.6)), f = R * 1.15, c = x * w, y = b + f + Math.max(0, max * l[0]), top = b + f * .9, mid = mix(top, y, .55);
      // goutte : col qui s'affine, puis renflement en bas
      d += `H${c + n + f}C${c + n + f * .3} ${b} ${c + n} ${b + f * .4} ${c + n} ${top}C${c + n} ${mid} ${c + R} ${mix(top, y, .6)} ${c + R} ${y}A${R} ${R * 1.06} 0 0 1 ${c - R} ${y}C${c - R} ${mix(top, y, .6)} ${c - n} ${mid} ${c - n} ${top}C${c - n} ${b + f * .4} ${c - n - f * .3} ${b} ${c - n - f} ${b}`;
      const gx = c - R * .5, t = Math.max(1.6, q * .075);
      g += `M${c - n * .52 - t} ${top + 4}Q${c - n * .52} ${top - 2} ${c - n * .52 + t} ${top + 4}C${c - n * .5 + t} ${mid} ${gx + t} ${mix(top, y, .7)} ${gx + t} ${y + R * .1}Q${gx} ${y + R * .42} ${gx - t} ${y + R * .1}C${gx - t} ${mix(top, y, .7)} ${c - n * .52 - t} ${mid} ${c - n * .52 - t} ${top + 4}Z`;
    }
    body.setAttribute('d', d + 'H0Z'); lights.setAttribute('d', g);
    ticking = false; if (moving) drip();
  }
  drip();
  const seeStage = () => { const r = hand.cv.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight && !calm) hand.light((r.top + r.height / 2 - innerHeight / 2) / innerHeight * 1.6); };
  addEventListener('scroll', () => { drip(); seeStage(); }, { passive: true });
  addEventListener('resize', drip);
  hand.cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !calm) { const r = hand.cv.getBoundingClientRect(); hand.light((e.clientX - r.left) / r.width * 2 - 1); } });

  /* Les photos s'ouvrent depuis une forme d'ongle. */
  if (!calm && 'IntersectionObserver' in window) {
    const poses = $('.poses'); poses.classList.add('attend');
    const eye = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vu'); eye.unobserve(e.target); } }), { threshold: .12 });
    $$('li', poses).forEach(li => eye.observe(li));
  }
})();
