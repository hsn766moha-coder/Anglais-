(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
const etroit = matchMedia('(max-width:820px),(max-aspect-ratio:1/1)');
const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const doux = t => t * t * (3 - 2 * t), sortie = t => 1 - (1 - t) ** 3, mix = (a, b, t) => a + (b - a) * t;

/* ---- Accueil : le trait du logo, puis la photo dans les immeubles ---- */
const BAT = [[[0, 281], [0, 156], [100, 115], [100, 281]], [[66, 281], [66, 0], [166, 46], [166, 281]], [[132, 281], [132, 131], [231, 72], [231, 281]], [[197, 281], [197, 142], [297, 177], [297, 281]]];
const TRAIT = [[0, 281], [0, 156], [100, 115], [100, 278], [66, 278], [66, 0], [166, 46], [166, 278], [132, 278], [132, 131], [231, 72], [231, 278], [197, 278], [197, 142], [297, 177], [297, 281]];
const hero = $('#hero'), scene = $('.scene'), fen = $('#fenetre'), photo = $('img', fen), trace = $('#ligne path'), leg = $('#legende');
const F = [148.5, 232];               // point d'entrée du zoom, dans la masse des immeubles
let W, H, s0, s1, x0, y0, t0 = 0, souris = [0, 0], glisse = [0, 0];
function mesurerHero() {
  W = scene.clientWidth; H = scene.clientHeight;
  const pad = parseFloat(getComputedStyle($('.hero-texte')).left);
  if (etroit.matches) {
    const libre = H - $('.hero-texte').offsetTop - $('.hero-texte').offsetHeight - 22;
    s0 = Math.min((W - 2 * pad) / 297, libre / 281); x0 = (W - 297 * s0) / 2;
  } else { s0 = Math.min(W * .47 / 297, H * .78 / 281); x0 = W - pad - 297 * s0; }
  y0 = H - 281 * s0;
  s1 = Math.max(H * .82 / 54, W / 2 / 146, H * .2 / 46) * 1.04;
}
function dessinerHero(p, now) {
  const t = calme ? 9 : (now - t0) / 1000, z = doux(borne(p / .78)), s = s0 * (s1 / s0) ** z;
  const k = (s - s0) / (s1 - s0), fx = mix(x0 + F[0] * s0, W / 2, Math.min(1, z * 1.15)), fy = mix(y0 + F[1] * s0, H * .8, z);
  const X = x => (fx + (x - F[0]) * s).toFixed(1), Y = y => (fy + (y - F[1]) * s).toFixed(1);
  if (z >= .999) fen.style.clipPath = 'none';
  else fen.style.clipPath = `path("${BAT.map((b, i) => { const r = Math.max(sortie(borne((t - 1.15 - i * .17) / 1.15)), z > 0 ? borne(z * 6) : 0); return 'M' + b.map(([x, y]) => X(x) + ' ' + Y(281 - (281 - y) * r)).join('L') + 'Z'; }).join('')}")`;
  /* la photo couvre toujours exactement la partie visible des immeubles, jusqu'au plein écran */
  const g = Math.max(0, +X(0)), d = Math.min(W, +X(297)), h = Math.max(0, +Y(0)), b = Math.min(H, +Y(281));
  const e = Math.max((d - g) / W, (b - h) / H) * 1.07, jeu = (H * e - (b - h)) / 2, r = 1 - k;
  photo.style.transform = `translate(${(g + d) / 2 - W / 2 + glisse[0] * r}px,${(h + b) / 2 - H / 2 + (etroit.matches ? jeu * .35 : 0) + glisse[1] * r}px) scale(${e})`;
  trace.setAttribute('d', 'M' + TRAIT.map(([x, y]) => X(x) + ' ' + Y(y)).join('L'));
  trace.style.strokeDashoffset = 1 - doux(borne((t - .1) / 1.9));
  trace.style.opacity = 1 - borne(z * 1.6 - .25);
  leg.classList.toggle('on', p > .8);
}

/* ---- Avant / après : lames à bâtons rompus ---- */
const aa = $('.aa'), aaS = $('.aa-scene'), cadre = $('.aa-image'), cv = $('#lames'), cx = cv.getContext('2d'), imA = $('#im-avant'), imB = $('#im-apres');
let cw, ch, lames = [], calA, calB, dernier = -1;
const N = 5;
function cale(im, w, h) { const r = Math.max(w / im.naturalWidth, h / im.naturalHeight), iw = im.naturalWidth * r, ih = im.naturalHeight * r; return [(w - iw) / 2, (h - ih) * (etroit.matches ? .6 : .5), iw, ih]; }
function mesurerLames() {
  if (!imA.naturalWidth || !imB.naturalWidth) return;
  const d = Math.min(devicePixelRatio || 1, 2); cw = cadre.clientWidth; ch = cadre.clientHeight;
  cv.width = cw * d; cv.height = ch * d; cx.setTransform(d, 0, 0, d, 0, 0);
  calA = cale(imA, cw, ch); calB = cale(imB, cw, ch);
  const u = Math.max(cw, ch) / (etroit.matches ? 13 : 16), c = Math.SQRT1_2, m = Math.ceil((cw + ch) / u) + 2 * N;
  lames = [];
  const poser = (gx, gy, gw, gh, sens) => {
    const pts = [[gx, gy], [gx + gw, gy], [gx + gw, gy + gh], [gx, gy + gh]].map(([a, b]) => [cw / 2 + (a - b) * c * u, ch / 2 + (a + b) * c * u]);
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
    if (Math.max(...xs) < 0 || Math.min(...xs) > cw || Math.max(...ys) < 0 || Math.min(...ys) > ch) return;
    lames.push({ ton: ['#b98a55', '#c79a66', '#ab7b48', '#bf9160'][lames.length * 7 % 4], pts, x: (pts[0][0] + pts[2][0]) / 2, y: (pts[0][1] + pts[2][1]) / 2, sens });
  };
  for (let j = -m; j <= m; j++) for (let k = -Math.ceil(m / N); k <= Math.ceil(m / N); k++) {
    poser(j + 2 * N * k, j, N, 1, 1);
    poser(j, j - 2 * N + 1 + 2 * N * k, 1, N, -1);
  }
  /* la pose part du bas de la pièce et remonte, rang après rang */
  lames.forEach(l => { l.o = borne(1 - l.y / ch, -.1, 1.1) + Math.abs(l.x / cw - .5) * .22; });
  const a = Math.min(...lames.map(l => l.o)), b = Math.max(...lames.map(l => l.o));
  lames.forEach(l => { l.o = (l.o - a) / (b - a); }); lames.sort((p, q) => p.o - q.o);
  dernier = -1;
}
const chemin = l => { cx.moveTo(...l.pts[0]); for (let i = 1; i < 4; i++) cx.lineTo(...l.pts[i]); cx.closePath(); };
function dessinerLames(p) {
  if (!lames.length || Math.abs(p - dernier) < 1e-4) return; dernier = p;
  const v = borne((p - .1) / .68), DUR = .2;
  aaS.classList.toggle('fait', v > .55);
  cx.clearRect(0, 0, cw, ch);
  if (v >= 1) { cx.drawImage(imB, ...calB); return; }
  cx.drawImage(imA, ...calA);
  if (v <= 0) return;
  const posees = [], vol = [];
  for (const l of lames) { const t = (v - l.o * (1 - DUR)) / DUR; if (t >= 1) posees.push(l); else if (t > 0) vol.push([l, t]); }
  if (posees.length) {
    cx.save(); cx.beginPath(); posees.forEach(chemin); cx.clip(); cx.drawImage(imB, ...calB); cx.restore();
    cx.globalAlpha = borne((1 - v) / .16) * .32; cx.strokeStyle = '#1c130b'; cx.lineWidth = 1; cx.beginPath(); posees.forEach(chemin); cx.stroke(); cx.globalAlpha = 1;
  }
  for (const [l, t] of vol) {
    const e = sortie(t), r = 1 - e;
    cx.save(); cx.globalAlpha = borne(t * 3);
    cx.translate(l.x + l.sens * r * cw * .1, l.y + r * ch * .2); cx.rotate(l.sens * r * .5); cx.scale(1 + r * .3, 1 + r * .3); cx.translate(-l.x, -l.y);
    cx.shadowColor = 'rgba(12,8,4,.55)'; cx.shadowBlur = 26 * r + 2; cx.shadowOffsetY = 22 * r;
    cx.fillStyle = l.ton; cx.beginPath(); chemin(l); cx.fill();
    cx.shadowColor = 'transparent'; cx.clip();
    /* veines du chêne, dans le sens de la lame */
    const [A, B, , D] = l.pts, long = l.sens > 0 ? [A, B, D] : [A, D, B];
    cx.strokeStyle = 'rgba(92,56,22,.3)'; cx.lineWidth = 1; cx.beginPath();
    for (const f of [.14, .3, .42, .63, .8, .9]) { const ox = (long[2][0] - A[0]) * f, oy = (long[2][1] - A[1]) * f, w = (f * 37 % 1 - .5) * 14; cx.moveTo(A[0] + ox, A[1] + oy); cx.quadraticCurveTo((A[0] + long[1][0]) / 2 + ox + w, (A[1] + long[1][1]) / 2 + oy + w, long[1][0] + ox, long[1][1] + oy); }
    cx.stroke(); cx.globalAlpha *= borne(t * 1.5); cx.drawImage(imB, ...calB); cx.restore();
  }
}
$('#rejouer').onclick = () => {
  const haut = aa.getBoundingClientRect().top + scrollY, course = aa.offsetHeight - innerHeight, de = haut + course * .08, vers = haut + course * .84, t = performance.now();
  if (calme) return;
  document.documentElement.style.scrollBehavior = 'auto'; let stop = false; const arret = () => { stop = true; };
  ['wheel', 'touchstart', 'keydown'].forEach(n => addEventListener(n, arret, { once: true, passive: true }));
  const pas = n => { const u = borne((n - t) / 4200); if (!stop) scrollTo(0, mix(de, vers, u)); if (u < 1 && !stop) requestAnimationFrame(pas); else document.documentElement.style.scrollBehavior = ''; };
  requestAnimationFrame(pas);
};

/* ---- Réalisations : défilement horizontal sur ordinateur ---- */
const real = $('.real'), rail = $('#rail'), figs = $$('figure', rail); let course = 0;
function mesurerRail() {
  rail.style.transform = ''; const fixe = !etroit.matches && !calme;
  if (!fixe) { real.style.height = ''; course = 0; if (!etroit.matches) $('.real-scene').style.overflowX = 'auto'; return; }
  course = rail.scrollWidth - innerWidth; real.style.height = course + $('.real-scene').offsetHeight + 'px';
}
function dessinerRail(p) {
  if (!course) return;
  rail.style.transform = `translate3d(${-p * course}px,0,0)`;
  figs.forEach(f => f.style.setProperty('--dx', (-borne((f.offsetLeft - p * course + f.offsetWidth) / (innerWidth + f.offsetWidth))).toFixed(4)));
}

/* ---- Boucle : défilement amorti ---- */
const avance = el => { const r = el.getBoundingClientRect(); return borne(-r.top / Math.max(1, r.height - innerHeight)); };
const proche = el => { const r = el.getBoundingClientRect(); return r.bottom > -200 && r.top < innerHeight + 200; };
const cible = { h: 0, a: 0, r: 0 }, etat = { h: 0, a: 0, r: 0 };
const horizon = $('#horizon'); let raf = 0, avantT = 0;
function lire() {
  cible.h = avance(hero); cible.a = avance(aa); cible.r = avance(real);
  const y = horizon.getBoundingClientRect();
  horizon.style.setProperty('--o', calme ? 0 : (1 - borne((innerHeight - y.top) / (innerHeight * .75))).toFixed(4));
}
function boucle(now) {
  raf = 0; const dt = Math.min(50, now - avantT || 16), a = calme ? 1 : 1 - Math.exp(-dt / 90); avantT = now;
  let bouge = !calme && now - t0 < 3600;
  for (const k in cible) { const d = cible[k] - etat[k]; if (Math.abs(d) > 2e-4) { etat[k] += d * a; bouge = true; } else etat[k] = cible[k]; }
  for (const i of [0, 1]) { const d = souris[i] - glisse[i]; glisse[i] += d * .07; if (Math.abs(d) > .1) bouge = true; }
  if (proche(hero)) dessinerHero(calme ? 0 : etat.h, now);
  if (!calme && proche(aa)) dessinerLames(etat.a);
  if (proche(real)) dessinerRail(etat.r);
  if (bouge) reveil();
}
const reveil = () => { if (!raf) raf = requestAnimationFrame(boucle); };
const top = $('.top'); let yAv = scrollY;
addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - yAv) > 6) { top.classList.toggle('loin', y > yAv && y > 160); yAv = y; } lire(); reveil(); }, { passive: true });
if (matchMedia('(hover:hover)').matches && !calme) scene.addEventListener('pointermove', e => { souris = [(.5 - e.clientX / W) * 26, (.5 - e.clientY / H) * 18]; reveil(); });
function mesurer() { mesurerHero(); mesurerLames(); mesurerRail(); lire(); reveil(); }
let lw = innerWidth, lh = innerHeight, rz;
addEventListener('resize', () => { if (innerWidth === lw && etroit.matches && Math.abs(innerHeight - lh) < 130) return; clearTimeout(rz); rz = setTimeout(() => { lw = innerWidth; lh = innerHeight; mesurer(); }, 120); });
[imA, imB].forEach(i => i.complete || i.addEventListener('load', mesurer, { once: true }));
addEventListener('load', mesurer);
Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 800))]).then(() => { t0 = performance.now(); mesurer(); Object.assign(etat, cible); });

const vu = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vu'); vu.unobserve(e.target); } }), { rootMargin: '0px 0px -30% 0px' });
if (etroit.matches) $$('#rue li').forEach(l => vu.observe(l)); else vu.observe($('#rue'));

/* ---- Menu ---- */
const burger = $('.burger'), menu = $('#menu');
const basculer = o => { menu.hidden = !o; burger.setAttribute('aria-expanded', o); burger.textContent = o ? 'Fermer' : 'Menu'; document.body.classList.toggle('menu-on', o); $('main').inert = o; };
burger.onclick = () => basculer(menu.hidden);
menu.addEventListener('click', e => e.target.closest('a') && basculer(false));
addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { basculer(false); burger.focus(); } });
matchMedia('(min-width:941px)').addEventListener('change', e => e.matches && basculer(false));

/* ---- Message ---- */
const form = $('#form'), msg = $('#message'), info = $('#etat');
const texte = () => { const d = new FormData(form), v = d.get('ville').trim(); return `Bonjour, je souhaite vous parler d'${d.get('projet')} pour ${d.get('lieu')}${v ? `, à ${v}` : ''}.`; };
form.addEventListener('input', () => { msg.textContent = texte(); info.textContent = ''; });
form.addEventListener('submit', e => e.preventDefault());
$('#envoyer').addEventListener('click', () => {
  const p = navigator.clipboard ? navigator.clipboard.writeText(texte()) : Promise.reject();
  p.then(() => { info.textContent = 'Message copié. Collez-le dans la conversation Instagram.'; }, () => { info.textContent = 'La copie a échoué. Sélectionnez le message ci-dessus et collez-le dans Instagram.'; });
});
msg.textContent = texte();
})();
