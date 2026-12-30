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
let W = 0, H = 0, map = null, dessous = null, anim = 0;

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
  titre.style.setProperty('--wall', Math.round(map.y + h * (mobile.matches ? .262 : .285)) + 'px');
}
function peindre(m, fond, couleur, p, n) {
  ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, W, H);
  if (fond) { ctx.fillStyle = fond; ctx.fillRect(0, 0, W, H); }
  const lw = W / n, bas = Math.min(H, map.y + map.h * .95), t = Math.min(p, 1) * n;
  ctx.fillStyle = couleur;
  let pos = null;
  for (let i = 0; i < n; i++) {
    const k = Math.max(0, Math.min(1, (t - i) / .86)); if (!k) break;
    const haut = k * bas, desc = i % 2 === 0;
    ctx.fillRect(i * lw - 1, desc ? 0 : bas - haut, lw + 5, haut);
    const g = Math.max(0, (t - i - .86) / .14);
    pos = { x: (i + Math.min(g, 1)) * lw, y: desc ? haut : bas - haut };
  }
  if (p >= 1) ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'destination-in';
  ctx.drawImage(m, map.x, map.y, map.w, map.h);
  return pos;
}
async function appliquer(i, duree) {
  const [nom, c, on] = TEINTES[i], avant = dessous;
  actuelle = i;
  $$('.chip').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  root.style.setProperty('--paint', c); root.style.setProperty('--on', on);
  $('#couleur').value = nom; $('#choix-nom').textContent = nom;
  const jeton = ++anim;
  let m; try { m = await masque(); } catch { return; }
  if (jeton !== anim) return;
  const n = mobile.matches ? 4 : 6;
  dessous = c;
  if (calme || !duree) { peindre(m, null, c, 1, n); titre.classList.add('peint'); return; }
  const lw = W / n; rouleau.style.width = lw * 1.1 + 'px'; rouleau.classList.add('on');
  const t0 = performance.now();
  const pas = t => {
    if (jeton !== anim) return;
    const q = Math.max(0, Math.min(1, (t - t0) / duree)), p = q < .5 ? 2 * q * q * .5 + q * .5 : 1 - (2 * (1 - q) ** 2 * .5 + (1 - q) * .5);
    const pos = peindre(m, avant, c, p, n);
    if (pos) rouleau.style.transform = `translate(${pos.x - lw * .03}px,${pos.y - lw * .17}px)`;
    if (p > .42) titre.classList.add('peint');
    if (q < 1) requestAnimationFrame(pas); else rouleau.classList.remove('on');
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
let rz; addEventListener('resize', () => { if (stage.clientWidth === W && Math.abs(stage.clientHeight - H) < 2) return; clearTimeout(rz); rz = setTimeout(() => { mesurer(); rouleau.classList.remove('on'); appliquer(Math.max(0, actuelle), 0); }, 120); });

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
