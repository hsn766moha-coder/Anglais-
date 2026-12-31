(() => {
  const { Nail, design, COLORS, W } = Nails, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fit = (cv, ctx) => { const d = Math.min(2, devicePixelRatio || 1), r = cv.getBoundingClientRect(); cv.width = r.width * d; cv.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); ctx.dpr = d; return [r.width, r.height]; };

  /* ---------- Accueil : la couleur choisie se pose sur la photo ---------- */
  const cv = $('#vernis'), ctx = cv.getContext('2d'), brush = $('#brush'), hero = $('.hero'), ton = $('#ton');
  const ORIGIN = [568, 570]; // position des calques de vernis dans la photo (1600 × 1954)
  // chaque ongle : [cuticule, pointe, largeur du pinceau]
  const strokes = [[[568, 640], [668, 584], 110], [[920, 806], [1040, 742], 120], [[1030, 950], [1240, 890], 150], [[1018, 1216], [1236, 1160], 150]];
  const layers = {};
  const load = k => layers[k] ??= new Promise((ok, no) => {
    const i = new Image(); i.onload = () => ok(i); i.onerror = () => { layers[k] = null; no(); }; i.src = `img/vernis-${k}.webp`;
  });
  let run = 0, touched = false;

  /* La photo est cadrée en « cover » : mêmes calculs pour placer le pinceau. */
  function place([x, y]) {
    const r = cv.getBoundingClientRect(), s = Math.max(r.width / 1600, r.height / 1954);
    const [ox, oy] = getComputedStyle(cv).objectPosition.split(' ').map(v => parseFloat(v) / 100);
    brush.style.transform = `translate(${x * s + (r.width - 1600 * s) * ox}px,${y * s + (r.height - 1954 * s) * oy}px) rotate(14deg)`;
  }
  async function pick(k) {
    const me = ++run;
    hero.dataset.c = k; ton.textContent = COLORS[k].nom[0].toUpperCase() + COLORS[k].nom.slice(1);
    $$('#inks button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === k));
    let img; try { img = await load(k); } catch { return; }
    if (me !== run) return;
    const full = () => { ctx.clearRect(0, 0, 1600, 1954); ctx.drawImage(img, ...ORIGIN); };
    if (calm) return full();
    const ink = document.createElement('canvas'); ink.width = 1600; ink.height = 1954; ink.getContext('2d').drawImage(img, ...ORIGIN);
    ctx.strokeStyle = ctx.createPattern(ink, 'no-repeat'); ctx.lineCap = 'round';
    brush.style.setProperty('--ink', COLORS[k].hex); brush.classList.add('on');
    const each = 210; let t0, done = 0;
    const tick = t => {
      if (me !== run) return;
      t0 ??= t; const p = (t - t0) / each;
      for (let i = done; i < 4 && i <= p; i++) {
        const [a, b, w] = strokes[i], e = Math.min(1, p - i), at = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
        ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(at[0] + .01, at[1]); ctx.stroke(); place(at);
        if (e === 1) done = i + 1;
      }
      if (done < 4) return requestAnimationFrame(tick);
      full(); brush.classList.remove('on');
    };
    requestAnimationFrame(tick);
  }
  $$('#inks button').forEach(b => b.addEventListener('click', () => {
    touched = true; pick(b.dataset.c); form.elements.couleur.value = b.dataset.c; update();
  }));
  Object.keys(COLORS).forEach(k => load(k).catch(() => {}));
  // Une première couche à l'ouverture montre que la couleur se change.
  setTimeout(() => { if (!touched) { pick('bordeaux'); ton.textContent = 'Touchez une couleur'; } }, 900);
  let lw = innerWidth; addEventListener('resize', () => { if (innerWidth !== lw) { lw = innerWidth; drawHand(); drip(); } });

  /* ---------- Composer sa pose ---------- */
  const hand = $('#hand'), hx = hand.getContext('2d'), form = $('#form');
  const sizes = [.98, .9, 1, .92, .74], drop = [.2, .03, 0, .05, .16], turn = [-.1, -.05, 0, .05, .11];
  const where = { tous: [0, 1, 2, 3, 4], deux: [1, 3], un: [3] };
  let five = [];
  const val = n => form.elements[n].value;
  function drawHand() {
    const [w, h] = fit(hand, hx); hx.clearRect(0, 0, w, h);
    const s = Math.min(w / (W * 5.35), h / 680), gap = W * 1.06 * s, base = h / 2 + five[2].g.H * s / 2 + 8;
    let x = w / 2 - gap * 1.92;
    five.forEach((n, i) => { n.draw(hx, x, base - drop[i] * -90 * s, s * sizes[i], turn[i]); x += gap * (i === 3 ? .9 : .97); });
  }
  const names = { amande: 'amande', ovale: 'ovale', carree: 'carrée' };
  const motifs = { uni: 'unie', french: 'avec une french', lisere: 'avec un liseré doré', pois: 'avec des pois', noeud: 'avec un nœud', diagonale: 'avec une diagonale pailletée' };
  const spots = { tous: 'sur tous les ongles', deux: 'sur deux ongles', un: 'sur un seul ongle' };
  function update() {
    const f = val('forme'), l = val('longueur'), c = val('couleur'), m = val('motif'), o = val('place');
    $('#place').disabled = m === 'uni';
    five = five.length && five[0].k === f + l ? five : sizes.map(() => Object.assign(new Nail(f, l), { k: f + l }));
    const a = design(five[0].g, c, m), b = design(five[0].g, c, 'uni');
    five.forEach((n, i) => n.coat(m !== 'uni' && where[o].includes(i) ? a : b)); drawHand();
    const j = $('#jour').value, q = val('moment'), note = $('#note').value.trim();
    let t = `Bonjour Sarra, j’aimerais une pose ${names[f]}, longueur ${l}, en ${COLORS[c].nom}, ${motifs[m]}${m === 'uni' ? '' : ' ' + spots[o]}.`;
    if (j) t += ` Seriez-vous disponible le ${new Date(j + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}${q ? ', ' + q : ''} ?`;
    else if (q) t += ` Je suis plutôt disponible ${q}.`;
    if (note) t += ' ' + note;
    if (!j) t += ' Quels sont vos prochains créneaux ?';
    $('#msg').textContent = t; $('#status').textContent = '';
    hand.setAttribute('aria-label', `Aperçu : pose ${names[f]}, longueur ${l}, ${COLORS[c].nom}, ${motifs[m]}`);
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
  const svg = $('#drip'), drops = [[.05, 34, .45], [.13, 58, .95], [.24, 26, .3], [.34, 44, .62], [.47, 30, .2], [.58, 64, .8], [.69, 28, .42], [.79, 48, 1], [.9, 36, .55]];
  function drip() {
    const w = svg.clientWidth, r = svg.getBoundingClientRect(), small = w < 700, max = small ? 120 : 210;
    const p = calm ? 1 : Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * .75))), b = 10;
    let s = `M0 0H${w}V${b}`;
    [...drops].reverse().filter((_, i) => !small || i % 2 === 1).forEach(([x, q, k]) => {
      q *= small ? .72 : 1; const f = q * .55, y = b + f + max * k * p, R = x * w + q / 2, L = R - q;
      s += `H${R + f}Q${R} ${b} ${R} ${b + f}V${y}A${q / 2} ${q / 2} 0 0 1 ${L} ${y}V${b + f}Q${L} ${b} ${L - f} ${b}`;
    });
    svg.firstElementChild.setAttribute('d', s + 'H0Z');
  }
  drip(); addEventListener('scroll', drip, { passive: true });
})();
