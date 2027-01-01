(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const TABS = ['accueil', 'coupes', 'formation', 'salon'];
const TITLES = { accueil: 'L’Atelier du Barbier, Clermont-Ferrand', coupes: 'Coupes et tarifs, L’Atelier du Barbier', formation: 'Formation barbier, L’Atelier du Barbier', salon: 'Le salon, 13 rue Georges Clemenceau' };

/* ---------- Le trait d'or : une seule ligne, quatre dessins ---------- */
const trait = (() => {
  const cv = $('#trait'), ctx = cv.getContext('2d'), F = window.FORMES;
  const N = Math.max(...Object.values(F).map(f => f.length)) + 30, S = {};
  for (const k in F) { // même nombre de segments partout : on coupe les plus longs
    const a = F[k].map(s => s.slice()), len = s => Math.hypot(s[2] - s[0], s[3] - s[1]);
    while (a.length < N) { let m = 0; for (let i = 1; i < a.length; i++) if (len(a[i]) > len(a[m])) m = i; const s = a[m], x = (s[0] + s[2]) / 2, y = (s[1] + s[3]) / 2; a.splice(m, 1, [s[0], s[1], x, y], [x, y, s[2], s[3]]); }
    a.sort((p, q) => p[0] + p[2] + (p[1] + p[3]) * .5 - q[0] - q[2] - (q[1] + q[3]) * .5); S[k] = a;
  }
  const c0 = v => Math.max(0, Math.min(1, v)), ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const PH = { accueil: ['miroirs', 'taper', 'tondeuse', 'texture', 'salon'], coupes: ['texture', 'tondeuse'], formation: ['tondeuse', 'gestes', 'taper'], salon: ['miroirs', 'salon', 'deco'] }, IM = {};
  const pic = n => { if (!IM[n]) { IM[n] = new Image(); IM[n].onload = () => wake(); IM[n].src = 'img/' + n + '.webp'; } return IM[n]; };
  let key = 'accueil', slide = 0, tSlide = 0, old = 0, onScreen = true;
  new IntersectionObserver(e => { onScreen = e[0].isIntersecting; if (onScreen) wake(); }).observe(cv);
  let size = 0, dpr = 1, from = null, to = S.accueil, cur = to.map(s => s.slice()), t0 = 0, mode = 'draw', rx = 0, ry = 0, tx = 0, ty = 0, raf = 0;
  const DUR = 1500;
  function fit() { const r = cv.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2); size = r.width; cv.width = cv.height = Math.round(size * dpr); wake(); }
  function frame(now) {
    raf = 0; let busy = false; const k = size / 800 * dpr, p = Math.min(1, (now - t0) / DUR), draw = mode === 'draw';
    rx += (tx - rx) * .07; ry += (ty - ry) * .07; if (Math.abs(tx - rx) + Math.abs(ty - ry) > .0008) busy = true;
    if (p < 1) busy = true;
    if (!calm && onScreen) busy = true;
    const idle = calm ? 0 : Math.sin(now / 2600) * .09, idle2 = calm ? 0 : Math.cos(now / 3400) * .05;
    const ax = rx + idle2, ay = ry + idle, cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay);
    const P = (x, y) => { x -= 400; y -= 400; const d = Math.hypot(x, y) / 420, z = 150 * (1 - d * d); const X = x * cy + z * sy, Z = z * cy - x * sy, Y = y * cx - Z * sx, q = 1400 / (1400 - (Z * cx + y * sx)); return [(X * q * .96 + 400) * k, (Y * q * .96 + 400) * k]; };
    ctx.clearRect(0, 0, cv.width, cv.height);
    const fill = draw ? c0((p - .55) / .45) : c0((p - .68) / .32);
    if (fill > 0) {
      if (!calm && now - tSlide > 3200 && p === 1) { old = slide; slide = (slide + 1) % PH[key].length; tSlide = now; }
      ctx.save(); ctx.beginPath(); for (const o of window.PLEINS[key]) { for (let i = 0; i < o.length; i += 2) { const q = P(o[i], o[i + 1]); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.closePath(); } ctx.clip(key === 'coupes' ? 'evenodd' : 'evenodd');
      const put = (n, al, z) => { const im = pic(n); if (!im.naturalWidth || al <= 0) return; const W = cv.width, r = Math.max(W / im.naturalWidth, W / im.naturalHeight) * z, w = im.naturalWidth * r, h = im.naturalHeight * r; ctx.globalAlpha = al; ctx.drawImage(im, (W - w) / 2 - ay * W * .16, (W - h) / 2 + ax * W * .16, w, h); };
      const mix = calm ? 1 : c0((now - tSlide) / 1100), zoom = 1.16 + (calm ? 0 : Math.min(1, (now - tSlide) / 4300) * .1);
      if (mix < 1 && old !== slide) put(PH[key][old], fill, 1.26); put(PH[key][slide], fill * (old !== slide ? mix : 1), zoom); ctx.restore();
    }
    const g = ctx.createLinearGradient(0, 0, cv.width, cv.height), sh = .5 + ry * 1.1 + rx * .5, c = v => Math.max(0, Math.min(1, v));
    g.addColorStop(0, '#85581a'); g.addColorStop(c(sh - .28), '#a8772c'); g.addColorStop(c(sh), '#e3bd6c'); g.addColorStop(c(sh + .28), '#a06e25'); g.addColorStop(1, '#7c5118');
    ctx.strokeStyle = g; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(1.6 * dpr, 4.6 * k); ctx.beginPath();
    for (let i = 0; i < N; i++) {
      const u = i / N, b = to[i]; let s, e = 1;
      if (draw) { e = ease(c(p * 1.9 - u * .9)); if (!e) continue; s = [b[0], b[1], b[0] + (b[2] - b[0]) * e, b[1] + (b[3] - b[1]) * e]; }
      else { e = ease(c(p * 1.55 - u * .55)); const a = from[i], w = Math.sin(e * Math.PI) * 46 * (i % 2 ? 1 : -1); s = [0, 1, 2, 3].map(j => a[j] + (b[j] - a[j]) * e + (j % 2 ? w : -w * .5)); }
      cur[i] = draw ? b : s; const [x0, y0] = P(s[0], s[1]), [x1, y1] = P(s[2], s[3]); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
    }
    ctx.stroke(); if (busy) wake();
  }
  function wake() { if (!raf) raf = requestAnimationFrame(frame); }
  addEventListener('pointermove', e => { if (calm || e.pointerType === 'touch') return; ty = (e.clientX / innerWidth - .5) * .75; tx = (e.clientY / innerHeight - .5) * -.45; wake(); }, { passive: true });
  addEventListener('scroll', () => { if (calm || matchMedia('(hover:hover)').matches || scrollY > innerHeight) return; ty = scrollY / innerHeight * .9; tx = scrollY / innerHeight * .25; wake(); }, { passive: true });
  new ResizeObserver(fit).observe(cv);
  return { go(k, first) { key = k; slide = old = 0; tSlide = performance.now() + 1500; PH[k].forEach(pic); const prev = cur.map(s => s.slice()); to = S[k]; if (first || calm) { mode = 'draw'; t0 = calm ? -1e6 : performance.now() + 150; } else { from = prev; mode = 'morph'; t0 = performance.now(); } wake(); } };
})();

/* ---------- Onglets ---------- */
const nav = $('#tabs'), line = $('#tabline'); let now = null;
function underline() { const a = $('[aria-current]', nav); if (a) { line.style.width = a.offsetWidth + 'px'; line.style.transform = `translateX(${a.offsetLeft}px)`; } }
function open(k, first) {
  if (!TABS.includes(k)) k = 'accueil'; if (k === now) { if (!first) scrollTo({ top: 0, behavior: 'smooth' }); return; }
  now = k; $$('.panel').forEach(p => p.hidden = p.id !== 'p-' + k);
  $$('a', nav).forEach(a => a.hash === '#' + k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  underline(); document.title = TITLES[k]; if (!first) scrollTo({ top: 0, behavior: 'instant' }); trait.go(k, first);
  const p = $('#p-' + k), h = $('h1', p);
  if (!calm) { $$('.hero h1, .hero p, .hero .row', p).forEach((el, i) => el.animate([{ clipPath: 'inset(0 0 100% 0)', transform: 'translateY(28px)' }, { clipPath: 'inset(-10% -5% -20% -5%)', transform: 'none' }], { duration: 900, delay: 120 + i * 110, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' })); }
  if (!first) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  requestAnimationFrame(() => { watch(p); onScroll(); });
}
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const k = a.hash.slice(1); if (TABS.includes(k)) { e.preventDefault(); if (k !== now) history.pushState(null, '', '#' + k); open(k); } });
addEventListener('popstate', () => open(location.hash.slice(1) || 'accueil'));
new ResizeObserver(underline).observe(nav);

/* Photos : une seule révélation, façon volet */
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); if (e.target.id === 'note') count(); seen.unobserve(e.target); } }), { threshold: .18 });
const watch = p => $$('.shade:not(.in),.mots:not(.in),#note:not(.in)', p).forEach(x => seen.observe(x));

/* Titres : les mots montent un par un */
if (!calm) $$('h2').forEach(h => { if (h.closest('form')) return; h.setAttribute('aria-label', h.textContent); h.innerHTML = h.textContent.split(' ').map((w, i) => `<span aria-hidden="true" class="m"><span style="--i:${i}">${w}</span></span>`).join(' '); h.classList.add('mots'); });
/* Note : compteur et étoiles */
function count() { const b = $('#note b'); if (calm) return; const t = performance.now(); (function f(n) { const q = Math.min(1, Math.max(0, n - t) / 1400), e = 1 - Math.pow(1 - q, 3); b.textContent = (4.5 * e).toFixed(1).replace('.', ','); if (q < 1) requestAnimationFrame(f); })(t); }

/* ---------- Défilement : rubans, photos qui s'ouvrent, parallaxe ---------- */
const bands = calm ? [] : $$('.band>div').map((d, i) => d.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-50%)' }], { duration: 52000 + i * 9000, iterations: Infinity, direction: d.dataset.dir || 'normal' }));
let lastY = scrollY, rate = 1, goal = 1, spin = 0, tick = 0;
function speed() { rate += (goal - rate) * .08; goal += (1 - goal) * .06; bands.forEach(a => a.playbackRate = rate); spin = Math.abs(rate - 1) + Math.abs(goal - 1) > .02 ? requestAnimationFrame(speed) : 0; }
function onScroll() { if (tick) return; tick = requestAnimationFrame(() => { tick = 0; const y = scrollY; goal = Math.min(7, 1 + Math.abs(y - lastY) / 9); lastY = y; if (bands.length && !spin && goal > 1.1) spin = requestAnimationFrame(speed);
  if (calm) return; const p = $('.panel:not([hidden])'), H = innerHeight;
  $$('.opening', p).forEach(o => { const r = o.getBoundingClientRect(), t = Math.max(0, Math.min(1, (H * .25 - r.top) / (r.height - H * 1.1))); o.style.setProperty('--p', 1 - Math.pow(1 - t, 2.2)); });
  $$('[data-par]', p).forEach(e => { const r = e.parentElement.getBoundingClientRect(); if (r.bottom < -200 || r.top > H + 200) return; e.style.translate = `0 ${((r.top + r.height / 2 - H / 2) / H * e.dataset.par).toFixed(1)}px`; });
  $$('.wide', p).forEach(e => { const r = e.getBoundingClientRect(), t = Math.max(0, Math.min(1, (H - r.top) / (H * .8))); e.style.setProperty('--w', t); });
}); }
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);

/* ---------- Photo en grand ---------- */
const box = $('#box'), big = $('img', box), cap = $('p', box), ALL = [...new Map($$('[data-zoom]').map(b => [b.dataset.zoom, b.dataset.cap])).entries()]; let at = 0;
function show(i, d = 0) { at = (i + ALL.length) % ALL.length; big.src = `img/${ALL[at][0]}.webp`; big.alt = ALL[at][1]; cap.textContent = ALL[at][1]; if (!calm) big.animate([{ opacity: 0, transform: d ? `translateX(${d * 60}px)` : 'scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
document.addEventListener('click', e => { const b = e.target.closest('[data-zoom]'); if (!b) return; show(ALL.findIndex(a => a[0] === b.dataset.zoom)); box.showModal(); });
box.addEventListener('click', e => { const a = e.target.closest('button'); if (a && a.dataset.d) show(at + +a.dataset.d, +a.dataset.d); else if (a || e.target === box) box.close(); });
box.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; d && show(at + d, d); });
{ let x0; box.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true }); box.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x0; Math.abs(d) > 45 && show(at - Math.sign(d), -Math.sign(d)); }); }

/* ---------- Horaires ---------- */
const H = [null, null, [10, 20], [10, 20], [10, 20], [10, 20], [10, 20]];
{ const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date()), g = t => f.find(x => x.type === t).value;
  const d = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday')), h = +g('hour') + g('minute') / 60, o = H[d];
  const q = t => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(t), day = q(new Date()), Y = +day.slice(0, 4);
  const a = Y % 19, b = Y / 100 | 0, c = Y % 100, e = (19 * a + b - (b / 4 | 0) - ((b - ((b + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c / 4 | 0) - e - c % 4) % 7, m = (a + 11 * e + 22 * l) / 451 | 0, s = e + l - 7 * m + 114;
  const pq = n => q(new Date(Date.UTC(Y, (s / 31 | 0) - 1, s % 31 + 1 + n, 12)));
  const ferie = ['01-01', '05-01', '05-08', '07-14', '08-15', '11-01', '11-11', '12-25'].includes(day.slice(5)) || [1, 39, 50].map(pq).includes(day);
  const txt = ferie ? 'Jour férié, disponibilités sur Planity' : d === 0 ? 'Le dimanche, disponibilités sur Planity' : !o ? 'Fermé aujourd’hui, ouvert demain à 10 h' : h < o[0] ? 'Ouvre aujourd’hui à 10 h' : h < o[1] ? 'Ouvert en ce moment, jusqu’à 20 h' : d === 6 ? 'Fermé pour ce soir' : 'Fermé, ouvert demain à 10 h';
  $$('.now').forEach(n => { n.textContent = txt; n.classList.toggle('yes', !ferie && !!o && h >= o[0] && h < o[1]); }); const r = $(`#hours [data-d="${d}"]`); r && r.classList.add('today'); }

/* ---------- Galerie en volets ---------- */
const g = $('#gallery'); g.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(b); });
const pick = b => $$('button', g).forEach(x => x.setAttribute('aria-expanded', x === b));
g.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') { const b = e.target.closest('button'); b && pick(b); } }); g.addEventListener('focusin', e => pick(e.target));

let hold = calm || !matchMedia('(hover:hover) and (min-width:821px)').matches; ['pointerover', 'focusin', 'click'].forEach(t => g.addEventListener(t, () => hold = true));
setInterval(() => { if (hold || document.hidden || now !== 'coupes') return; const r = g.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return; const b = $$('button', g); pick(b[(b.findIndex(x => x.getAttribute('aria-expanded') === 'true') + 1) % b.length]); }, 2600);

/* ---------- Tarifs (relevés sur Planity) ---------- */
const T = {
  Coupe: [['Coupe et coiffage', '30 min', '20 €'], ['Coupe aux ciseaux et coiffage', '30 min', '23 €'], ['Shampoing massage, coupe et coiffage', '30 min', '23 €']],
  'Coupe et barbe': [['Coupe, coiffage et traçage de la barbe', '30 min', '25 €'], ['Shampoing massage, coupe, coiffage, bouc ou moustache', '30 min', '33 €'], ['Coupe, coiffage et barbe', '1 h', '35 €'], ['Shampoing massage, coupe, coiffage et barbe', '1 h', '38 €']],
  Barbe: [['Taille à la tondeuse et soin', '35 min', '20 €'], ['Taille aux ciseaux', '30 min', '20 €'], ['Taille aux ciseaux et soin', '35 min', '24 €']],
  'Étudiant, enfant': [['Étudiant : coupe et coiffage', '30 min', '20 €'], ['Étudiant : shampoing massage, coupe et coiffage', '30 min', '23 €'], ['Étudiant : coupe, coiffage, bouc ou moustache', '30 min', '25 €'], ['Enfant : coupe et coiffage', '20 min', '19 €']],
  'Couleur, boucles': [['Permanente, cheveux courts', '1 h 30', 'dès 50 €'], ['Permanente, cheveux mi-longs', '1 h 30', 'dès 70 €'], ['Couleur, shampoing et massage', '45 min', 'dès 32 €'], ['Teinture de barbe, shampoing et massage', '40 min', 'dès 27 €'], ['Décoloration, par téléphone', '2 à 3 h', '100 à 150 €']]
};
const TP = { Coupe: 'taper', 'Coupe et barbe': 'contours', Barbe: 'barbe', 'Étudiant, enfant': 'texture', 'Couleur, boucles': 'couleur' };
const swap = (w, n) => { $$('img', w).forEach(i => i.classList.toggle('on', i.dataset.n === n)); };
const chips = $('#chips'), list = $('#prices');
function prices(k) { $$('button', chips).forEach(b => b.setAttribute('aria-pressed', b.textContent === k));
  list.innerHTML = T[k].map(([n, d, p]) => `<li><span class="n">${n}</span><span class="d">${d}</span><b>${p}</b></li>`).join('');
  swap($('#pricepic'), TP[k]);
  if (!calm) $$('li', list).forEach((li, i) => li.animate([{ opacity: 0, transform: 'translateX(24px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * 45, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' })); }
for (const k in T) { const b = document.createElement('button'); b.type = 'button'; b.textContent = k; b.onclick = () => prices(k); chips.append(b); } prices('Coupe');

/* ---------- Le dégradé en quatre gestes ---------- */
(() => {
  const cv = $('#fade'), ctx = cv.getContext('2d'), r = $('#step'), out = $$('#steps li'), W = 640, HH = 560, gap = 4.3, A = [];
  const SH = ['#0d0b0a', '#1b1512', '#2b211b', '#44342a'], sm = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
  // contour : tempe à gauche, oreille au centre, nuque à droite
  const low = x => x < .3 ? .6 + .3 * Math.sin(x / .3 * 1.57) * .8 : x < .62 ? .84 - .42 * Math.sqrt(Math.max(0, 1 - ((x - .46) / .165) ** 2)) : .84 + .12 * sm(.62, .9, x);
  let sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  for (let y = -20; y < HH; y += gap) for (let x = 0; x < W; x += gap) { const a = 1.75 + Math.sin(x * .006) * .35 + (rnd() - .5) * .35; A.push([x + rnd() * 4, y + rnd() * 4, Math.cos(a), Math.sin(a), 17 + rnd() * 9, rnd() * 4 | 0, rnd(), rnd() - .5]); }
  const L = [ (v) => v < .5 ? 1 : 0, (v) => v < .46 ? 1 : v < .7 ? .34 : v < .97 ? .1 : 0, (v) => 1 - sm(.2, .97, v), (v) => 1 - .93 * sm(.2, 1, v) ];
  function draw() {
    const p = +r.value, i = Math.min(2, p | 0), f = sm(0, 1, p - i), clean = sm(2, 3, p); ctx.clearRect(0, 0, W, HH); ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    for (let s = 0; s < 4; s++) { ctx.strokeStyle = SH[s]; ctx.beginPath();
      for (const a of A) { if (a[5] !== s) continue; const u = a[0] / W, b = low(u) + a[7] * .11 * (1 - clean), y = a[1] / HH; if (y > b) continue;
        const v = y / low(u) + a[7] * .035; let t = L[i](v) * (1 - f) + L[i + 1](v) * f; if (t < .02 || (t < .3 && a[6] > .5 + t * 2)) continue;
        let l = a[4] * (.08 + t * .92); const mx = (b - y) * HH; if (clean > .5 && l > mx) l = mx; ctx.moveTo(a[0], a[1]); ctx.lineTo(a[0] + a[2] * l, a[1] + a[3] * l); }
      ctx.stroke(); }
    if (clean > 0) { ctx.strokeStyle = '#b07d30'; ctx.lineWidth = 3; ctx.beginPath(); const n = 160 * clean; for (let k = 0; k <= n; k++) { const x = k / 160; k ? ctx.lineTo(x * W, low(x) * HH + 5) : ctx.moveTo(0, low(0) * HH + 5); } ctx.stroke(); }
    const k = Math.round(p); out.forEach((o, j) => o.classList.toggle('on', j === k)); r.setAttribute('aria-valuetext', $('h3', out[k]).textContent); r.style.setProperty('--p', p / 3 * 100 + '%');
  }
  let an; const glide = v => { cancelAnimationFrame(an); const a = +r.value, t = performance.now(); if (calm) { r.value = v; return draw(); } (function f(n) { const q = Math.min(1, (n - t) / 800); r.value = a + (v - a) * sm(0, 1, q); draw(); if (q < 1) an = requestAnimationFrame(f); })(t); };
  r.addEventListener('input', () => { cancelAnimationFrame(an); draw(); }); out.forEach((o, j) => $('button', o).onclick = () => glide(j)); draw();
  new IntersectionObserver((es, ob) => es.forEach(e => { if (e.isIntersecting && +r.value === 0) { ob.disconnect(); setTimeout(() => +r.value === 0 && glide(1), 700); } }), { threshold: .6 }).observe(cv);
})();

$$('.prog details').forEach(d => d.addEventListener('toggle', () => d.open && swap($('#progpic'), d.dataset.n)));

/* ---------- Inscription formation ---------- */
const form = $('#interest'), msg = $('#formmsg');
form.addEventListener('submit', async e => { e.preventDefault(); const n = form.prenom, c = form.contact, b = $('button[type=submit]', form);
  const ok = /^\S+@\S+\.\S{2,}$/.test(c.value.trim()) || c.value.replace(/\D/g, '').length >= 10;
  n.setAttribute('aria-invalid', !n.value.trim()); c.setAttribute('aria-invalid', !ok);
  if (!n.value.trim()) { msg.textContent = 'Indiquez votre prénom.'; return n.focus(); } if (!ok) { msg.textContent = 'Indiquez un téléphone à 10 chiffres ou un e-mail complet.'; return c.focus(); }
  b.disabled = true; msg.textContent = 'Envoi en cours…';
  try { const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)) }); if (!r.ok) throw 0; form.classList.add('sent'); msg.textContent = `C’est noté, ${n.value.trim()}. L’Atelier vous prévient dès l’ouverture.`; }
  catch { b.disabled = false; msg.textContent = 'L’envoi n’a pas abouti. Réessayez, ou appelez le 04 73 16 82 09.'; } });

open(location.hash.slice(1) || 'accueil', true); document.fonts.ready.then(underline);
})();
