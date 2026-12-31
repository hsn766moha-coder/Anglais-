(() => {
  const { Nail, design, COLORS, W } = Nails, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fit = (cv, ctx) => { const d = Math.min(2, devicePixelRatio || 1), r = cv.getBoundingClientRect(); cv.width = r.width * d; cv.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); ctx.dpr = d; return [r.width, r.height]; };

  /* ---------- Accueil : l'éventail à peindre ---------- */
  const cv = $('#fan'), ctx = cv.getContext('2d'), brush = $('#brush'), hint = $('#hint'), redo = $('#redo');
  const sets = [['chocolat', 'uni'], ['blanc', 'french'], ['bordeaux', 'noeud'], ['bordeaux', 'french'], ['rouge', 'uni']];
  const nails = sets.map(() => new Nail('amande', 'longue'));
  const looks = nails.map((n, i) => design(n.g, ...sets[i]));
  let vw, vh, ink = 'bordeaux', busy = false, queued = false, run = 0;

  function layout() {
    [vw, vh] = fit(cv, ctx);
    const wide = vw > 820;
    const L = wide ? Math.min(vh * .64, vw * .31) : Math.min(vh * .56, vw * .74), s = L / 550;
    const px = wide ? vw * .725 : vw * .5, R = L * (wide ? .92 : .95), py = vh + R - L * (wide ? .12 : .06);
    const step = wide ? .27 : .31;
    nails.forEach((n, i) => { const a = (i - 2) * step; n.pos = [px + Math.sin(a) * R, py - Math.cos(a) * R, s, a]; });
    paintFan();
  }
  function paintFan() { queued = false; ctx.clearRect(0, 0, vw, vh); [0, 4, 1, 3, 2].forEach(i => nails[i].draw(ctx, ...nails[i].pos)); }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(paintFan); } };
  const moveBrush = (x, y) => { brush.style.transform = `translate(${x}px,${y}px)`; };
  const setInk = k => { ink = k; brush.style.setProperty('--ink', COLORS[k].hex); $$('#inks button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === k)); };

  /* Trois passages de pinceau, comme en salon : le centre, puis les côtés. */
  function coat(n, fill, ms) {
    const H = n.g.H, lanes = [.5, .2, .8], token = run;
    return new Promise(done => {
      if (calm) { n.coat(fill); ask(); return done(); }
      let t0, last = [null, null, null];
      const tick = t => {
        if (token !== run) return done();
        t0 ??= t; const p = Math.min(1, (t - t0) / ms) * 3, k = Math.min(2, p | 0);
        for (let j = 0; j <= k; j++) {
          const e = j < k || p >= 3 ? 1 : p - j, x = lanes[j] * W, y = H * (.97 - e * .97), y0 = last[j] ?? H * .97;
          if (last[j] !== y) { n.stroke(x, y0, x, y, W * .46, fill); last[j] = y; if (j === k) moveBrush(...n.world(x, y)); }
        }
        ask(); p < 3 ? requestAnimationFrame(tick) : (n.coat(fill), ask(), done());
      };
      requestAnimationFrame(tick);
    });
  }
  async function intro() {
    const me = ++run; busy = true; nails.forEach(n => n.clear()); ask(); redo.hidden = true;
    brush.classList.add('on');
    for (let i = 0; i < nails.length; i++) { if (me !== run) return; brush.style.setProperty('--ink', COLORS[sets[i][0]].hex); await coat(nails[i], looks[i], 520); }
    if (me !== run) return;
    busy = false; brush.classList.remove('on'); setInk(ink); hint.classList.add('on');
  }
  const top = (x, y) => [2, 3, 1, 4, 0].map(i => nails[i]).find(n => { const [a, b] = n.local(x, y); return a > 0 && a < W && b > 0 && b < n.g.H; });
  let prev = null;
  const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointermove', e => {
    const [x, y] = at(e); if (busy) return;
    brush.classList.add('on'); moveBrush(x, y);
    const n = top(x, y);
    if (n) { const b = n.local(x, y), a = prev && prev.n === n ? prev.p : b; n.stroke(...a, ...b, W * .4, COLORS[ink].hex); prev = { n, p: b }; hint.classList.remove('on'); redo.hidden = false; ask(); } else prev = null;
  });
  cv.addEventListener('pointerleave', () => { prev = null; if (!busy) brush.classList.remove('on'); });
  cv.addEventListener('pointercancel', () => { prev = null; if (!busy) brush.classList.remove('on'); });
  cv.addEventListener('click', async e => {
    const n = top(...at(e)); if (!n || busy) return;
    busy = true; brush.classList.add('on'); hint.classList.remove('on'); redo.hidden = false;
    await coat(n, COLORS[ink].hex, 480); busy = false; brush.classList.remove('on');
  });
  $$('#inks button').forEach(b => b.onclick = () => setInk(b.dataset.c));
  redo.onclick = intro;
  setInk(ink); layout();
  let lw = innerWidth; addEventListener('resize', () => { if (innerWidth !== lw || innerWidth > 820) { lw = innerWidth; layout(); drawHand(); drip(); } });
  calm ? intro() : setTimeout(intro, 350);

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
