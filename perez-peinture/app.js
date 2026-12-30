(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
root.classList.add('js');

/* ---- nuancier : teintes de l'Hérault ---- */
const TEINTES = [
  ['Bleu de Thau', '#2f7aa5', '#fff'],
  ['Vert garrigue', '#8fae86', '#0e2a38'],
  ['Terre du Salagou', '#b5563c', '#fff'],
  ['Rose flamant', '#f0b3aa', '#0e2a38'],
  ['Jaune genêt', '#f2c04e', '#0e2a38'],
];
let actuelle = -1;
const rangee = $('#nuancier'), stage = $('.stage'), img = $('#piece'), cv = $('#mur'), ctx = cv.getContext('2d');
const rouleau = $('#roller'), titre = $('.hero-title');
const masques = {}, mobile = matchMedia('(max-width:899px)');
let W = 0, H = 0, map = null, dessous = null;

const masque = () => {
  const src = mobile.matches ? '/img/piece-mur-m.webp' : '/img/piece-mur.webp';
  return masques[src] ||= new Promise((ok, ko) => { const m = new Image(); m.onload = () => ok(m); m.onerror = ko; m.src = src; });
};
/* même calcul que object-fit:cover, pour caler le détourage sur la photo */
function mesurer() {
  const r = stage.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.5);
  W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
  const ratio = mobile.matches ? 840 / 1058 : 2000 / 1335;
  const w = Math.max(W, H * ratio), h = w / ratio, px = mobile.matches ? .09 : 0, py = mobile.matches ? .5 : .45;
  map = { x: (W - w) * px, y: (H - h) * py, w, h };
  $('.hero').style.setProperty('--wall', Math.round(map.y + h * (mobile.matches ? .245 : .285)) + 'px');
}
/* hauteur de mur à peindre dans chaque bande, lue dans le détourage */
function bandes(m, n) {
  const c = document.createElement('canvas'), w = c.width = 240, h = c.height = Math.max(1, Math.round(240 * H / W));
  const x = c.getContext('2d', { willReadFrequently: true }), e = w / W;
  x.drawImage(m, map.x * e, map.y * e, map.w * e, map.h * e);
  const d = x.getImageData(0, 0, w, h).data, res = [];
  for (let i = 0; i < n; i++) {
    let y0 = h, y1 = 0;
    for (let px = Math.floor(i * w / n); px < Math.floor((i + 1) * w / n); px++)
      for (let y = 0; y < h; y++) if (d[(y * w + px) * 4 + 3] > 100) { if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (y1 <= y0) { y0 = 0; y1 = 1; }
    res.push([Math.max(0, y0 / e - 8), Math.min(H, y1 / e + 8)]);
  }
  /* durée d'une bande proportionnelle à sa hauteur */
  const poids = res.map(([p, q]) => q - p + H * .12), total = poids.reduce((s, v) => s + v, 0);
  let t = 0;
  return res.map(([p, q], i) => { const o = { haut: p, bas: q, t0: t / total }; t += poids[i]; o.t1 = t / total; return o; });
}
/* une image de l'animation : l'ancienne couleur dessous, les bandes neuves dessus */
function peindre(m, fond, couleur, p, bs) {
  const n = bs.length, lw = W / n, zones = [];
  let pos = null;
  bs.forEach((b, i) => {
    if (p <= b.t0 && p < 1) return;
    const u = (p - b.t0) / (b.t1 - b.t0), k = p >= 1 ? 1 : Math.min(1, u / .86), g = Math.max(0, Math.min(1, (u - .86) / .14));
    const l = (b.bas - b.haut) * k, desc = i % 2 === 0, suiv = bs[i + 1];
    zones.push({ x: i * lw, y: k >= 1 || desc ? 0 : b.bas - l, w: lw, h: k >= 1 ? H : desc ? b.haut + l : H - b.bas + l });
    const y = desc ? b.haut + l : b.bas - l, cible = suiv ? (desc ? suiv.bas : suiv.haut) : y;
    pos = { x: (i + (suiv ? g : 0)) * lw, y: y + (cible - y) * g };
  });
  ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, W, H);
  if (fond) { ctx.fillStyle = fond; ctx.fillRect(0, 0, W, H); }
  ctx.fillStyle = couleur;
  zones.forEach(z => ctx.fillRect(Math.floor(z.x), z.y, Math.ceil(z.w) + 1, z.h));
  ctx.globalCompositeOperation = 'destination-in';
  ctx.drawImage(m, map.x, map.y, map.w, map.h);
  return { pos, zones };
}
/* le titre change de couleur exactement là où la peinture passe */
const neuf = titre.cloneNode(true);
neuf.setAttribute('aria-hidden', 'true'); neuf.classList.add('neuf');
const faux = document.createElement('div');
faux.className = 'h1'; faux.innerHTML = $('h1', neuf).innerHTML; $('h1', neuf).replaceWith(faux);
titre.after(neuf);
const decouper = zones => {
  const x = titre.offsetLeft, y = titre.offsetTop;
  neuf.style.clipPath = `path('${zones.map(z => `M${z.x - x} ${z.y - y}h${z.w + 1}v${z.h}h${-z.w - 1}z`).join('') || 'M0 0h0'}')`;
};
const finir = (m, c, on) => {
  peindre(m, null, c, 1, [{ haut: 0, bas: H, t0: 0, t1: 1 }]);
  titre.style.color = on; neuf.style.visibility = 'hidden'; rouleau.classList.remove('on'); dessous = c;
};
let enCours = null, suivante = null;
function choisir(i) {
  const [nom, c, on] = TEINTES[i];
  actuelle = i;
  $$('.chip').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  root.style.setProperty('--paint', c); root.style.setProperty('--on', on);
  $('#couleur').value = nom; $('#choix-nom').textContent = nom;
}
async function appliquer(i, duree) {
  choisir(i);
  /* clic pendant que le mur se peint : on termine vite, puis on enchaîne */
  if (enCours) { suivante = i; enCours.vite = true; return; }
  const [, c, on] = TEINTES[i], avant = dessous, moi = enCours = { vite: false };
  let m;
  try { m = await masque(); } catch { if (enCours === moi) enCours = null; return; }
  if (enCours !== moi) return;
  const fin = () => {
    finir(m, c, on); enCours = null;
    const s = suivante; suivante = null;
    if (s !== null && s !== i) appliquer(s, 1700);
  };
  if (calme || !duree) return fin();
  const n = mobile.matches ? 4 : 6, bs = bandes(m, n), lw = W / n;
  rouleau.style.width = lw * 1.1 + 'px'; rouleau.style.setProperty('--r', c);
  neuf.style.color = on; decouper([]); neuf.style.visibility = 'visible';
  let q = 0, der = performance.now();
  const pas = t => {
    if (enCours !== moi) return;
    q += Math.min(50, Math.max(0, t - der)) / duree * (moi.vite ? 5 : 1); der = t;
    if (q >= 1) return fin();
    const p = .5 * q + .5 * (q < .5 ? 2 * q * q : 1 - 2 * (1 - q) ** 2), { pos, zones } = peindre(m, avant, c, p, bs);
    decouper(zones);
    if (pos) { rouleau.style.transform = `translate(${pos.x - lw * .03}px,${pos.y - lw * .17}px)`; rouleau.classList.add('on'); }
    requestAnimationFrame(pas);
  };
  requestAnimationFrame(pas);
}
TEINTES.forEach(([nom, c], i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'chip'; b.style.setProperty('--c', c);
  b.innerHTML = `<i></i><span>${nom}</span>`; b.setAttribute('aria-pressed', i === 0);
  b.onclick = () => { if (i !== actuelle) appliquer(i, 1700); };
  rangee.append(b);
});
mesurer();
const lancer = () => appliquer(0, 2800);
img.complete ? lancer() : img.addEventListener('load', lancer, { once: true });
/* redimensionnement ou rotation : on recale et on repose la couleur choisie */
let rz; addEventListener('resize', () => {
  clearTimeout(rz); rz = setTimeout(() => {
    if (Math.abs(stage.clientWidth - W) < 1 && Math.abs(stage.clientHeight - H) < 1) return;
    enCours = null; suivante = null; mesurer();
    appliquer(Math.max(0, actuelle), 0);
  }, 100);
});

/* ---- menu ---- */
const burger = $('.burger'), menu = $('#menu');
const basculer = o => { menu.hidden = !o; burger.setAttribute('aria-expanded', o); $('span', burger).textContent = o ? 'Fermer' : 'Menu'; document.body.classList.toggle('menu-on', o); $('main').inert = o; $('.pied').inert = o; };
burger.onclick = () => basculer(menu.hidden);
menu.addEventListener('click', e => e.target.closest('a') && basculer(false));
addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { basculer(false); burger.focus(); } });
matchMedia('(min-width:1021px)').addEventListener('change', e => e.matches && basculer(false));

/* ---- défilement ---- */
const top = $('.top'), bande = $('#bande'), flot = $('.flottant'), devis = $('#devis');
let att = false;
const suivre = () => {
  att = false;
  const vh = innerHeight, b = bande.getBoundingClientRect(), d = devis.getBoundingClientRect();
  top.classList.toggle('pose', scrollY > 40);
  bande.style.setProperty('--p', calme ? 1 : Math.max(0, Math.min(1.06, (vh * .95 - b.top) / (vh * .85))).toFixed(4));
  flot.classList.toggle('on', scrollY > vh * .9 && d.top > vh * .8);
};
addEventListener('scroll', () => { if (!att) { att = true; requestAnimationFrame(suivre); } }, { passive: true });
suivre();
const vu = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vu'); vu.unobserve(e.target); } }), { threshold: 0, rootMargin: '0px 0px -18% 0px' });
$$('.unroll,.etapes').forEach(e => vu.observe(e));

/* ---- galerie ---- */
const zoom = $('#zoom'), vues = $$('#galerie button'); let v = 0;
const montrer = i => { v = (i + vues.length) % vues.length; const s = $('img', vues[v]); $('img', zoom).src = s.src; $('img', zoom).alt = s.alt; $('figcaption', zoom).textContent = $('span', vues[v]).textContent; };
vues.forEach((b, i) => b.onclick = () => { montrer(i); zoom.showModal(); });
zoom.addEventListener('click', e => { const p = e.target.dataset?.pas; if (p) montrer(v + +p); else if (e.target === zoom || 'fermer' in e.target.dataset) zoom.close(); });
zoom.addEventListener('keydown', e => { if (e.key === 'ArrowRight') montrer(v + 1); if (e.key === 'ArrowLeft') montrer(v - 1); });

/* ---- devis ---- */
$$('[data-type]').forEach(a => a.addEventListener('click', () => { $('#travaux').value = a.dataset.type; }));
const form = $('#form-devis'), etat = $('#etat');
form.addEventListener('submit', async e => {
  e.preventDefault();
  const b = $('button', form); b.disabled = true; etat.textContent = 'Envoi en cours…';
  try {
    const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() });
    if (!r.ok) throw 0;
    form.reset(); $('#couleur').value = TEINTES[Math.max(0, actuelle)][0];
    etat.textContent = 'Demande envoyée. On vous recontacte au numéro indiqué.';
  } catch { etat.textContent = "La demande n'est pas partie. Vérifiez votre connexion et réessayez, ou écrivez-nous sur Instagram."; }
  b.disabled = false;
});
})();
