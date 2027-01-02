(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches, etroit = matchMedia('(max-width:900px)');
const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), part = (p, a, b) => borne((p - a) / (b - a)), lisse = t => t * t * (3 - 2 * t);

/* ---- Accueil : le portail s'ouvre ---- */
const hero = $('#hero'), scene = $('.scene'), photo = $('#hphoto'), pimg = $('img', photo), texte = $('#htexte'), legende = $('#legende'), forge = $('#forge');
let W, H, GH, G, vg, vd, cg, cd;
function monter() {
  W = scene.clientWidth; H = scene.clientHeight; const mob = W <= 900;
  const sous = texte.offsetTop + texte.offsetHeight;
  GH = mob ? Math.max(250, H - sous - 26) : Math.max(300, H - sous - 22);
  const GW = mob ? Math.min(W - 26, GH * 1.25) : Math.min(W * .74, GH * 1.75);
  G = Forge.construire(forge, GW, GH, W, mob); [vg, vd, cg, cd] = ['.vg', '.vd', '.cg', '.cd'].map(s => $(s, forge));
}
function heroImage(p) {
  const o = lisse(part(p, .06, .7)), z = lisse(part(p, .18, .86)), k = 1 + z * .5;
  /* ouverture : du cintre du portail au plein écran */
  const n = 20, top = H - GH, pts = [];
  const mix = (a, b) => a + (b - a) * z;
  for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1; pts.push(`${mix(W / 2 + u * G.D, W / 2 + u * W / 2).toFixed(1)}px ${mix(top + G.arc(u * G.D), 0).toFixed(1)}px`); }
  pts.push(`${mix(W / 2 + G.D, W).toFixed(1)}px ${H}px`, `${mix(W / 2 - G.D, 0).toFixed(1)}px ${H}px`);
  photo.style.clipPath = z > .999 ? 'none' : `polygon(${pts.join()})`;
  pimg.style.transform = `scale(${mix(Math.min(1, Math.max(2 * G.D / W, GH / H) + .03), 1)})`;
  const dx = z * (W / 2 - G.D + 60);
  vg.style.transform = `translate3d(${-dx}px,0,0) scale(${k}) rotateY(${o * 88}deg)`; vd.style.transform = `translate3d(${dx}px,0,0) scale(${k}) rotateY(${-o * 88}deg)`;
  const cx = z * (G.gx + 90); cg.style.transform = `translate3d(${-cx}px,0,0)`; cd.style.transform = `translate3d(${cx}px,0,0)`;
  const t = part(p, .03, .27); texte.style.opacity = 1 - t; texte.style.transform = `translateY(${-t * 70}px)`; texte.style.visibility = t === 1 ? 'hidden' : '';
  forge.style.opacity = 1 - part(p, .72, .84);
  legende.classList.toggle('on', p > .84);
}

/* ---- Pergolas : la travée défile ---- */
const perg = $('.perg'), rail = $('#rail'), ps = $('.perg-scene'); let course = 0;
function mesurerRail() {
  if (etroit.matches || calme) { perg.style.height = ''; ps.style.cssText = ''; rail.style.transform = ''; course = 0; return; }
  course = Math.max(0, rail.scrollWidth - innerWidth); ps.style.cssText = 'position:sticky;top:0;height:100vh'; perg.style.height = innerHeight + course + 'px';
}
const figs = $$('figure', rail);
function voirToiles() { figs.forEach(g => { const r = g.getBoundingClientRect(); if (r.left < innerWidth * .82 && r.top < innerHeight * .75 && r.bottom > 0) g.classList.add('vu'); }); }
ps.addEventListener('scroll', voirToiles, { passive: true });
/* clavier : un lien ou une flèche amène la photo voulue */
rail.addEventListener('keydown', e => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!s) return; e.preventDefault(); if (course) scrollBy({ top: s * 500, behavior: 'smooth' }); else ps.scrollBy({ left: s * 300, behavior: 'smooth' }); });

/* ---- Boucle ---- */
const top = $('.top'); let cible = 0, cours = 0, avant = scrollY, anime = false, rx = 0;
function pas() {
  cours += (cible - cours) * .16; if (Math.abs(cible - cours) < .0004) cours = cible; heroImage(cours);
  let bouge = cours !== cible;
  if (course) { const c = borne(-perg.getBoundingClientRect().top, 0, course); rx += (c - rx) * .18; if (Math.abs(c - rx) < .3) rx = c; else bouge = true; rail.style.transform = `translate3d(${-rx}px,0,0)`; }
  voirToiles();
  if (bouge) requestAnimationFrame(pas); else anime = false;
}
const reveil = () => { if (!anime) { anime = true; requestAnimationFrame(pas); } };
function lire() {
  cible = calme ? 0 : borne(scrollY / Math.max(1, hero.offsetHeight - innerHeight));
  if (cible > .01) fini();
  top.classList.toggle('plein', scrollY > hero.offsetHeight - 80);
  if (Math.abs(scrollY - avant) > 6) { top.classList.toggle('cache', scrollY > avant && scrollY > 120); avant = scrollY; }
  reveil();
}
addEventListener('scroll', lire, { passive: true });
let prete = false; const fini = () => { if (prete) scene.classList.add('fini'); };
function mesurer() { monter(); mesurerRail(); gcVue(); lire(); cours = cible; heroImage(cours); }
let lw = innerWidth, rz; addEventListener('resize', () => { if (innerWidth === lw && etroit.matches) return; clearTimeout(rz); rz = setTimeout(() => { lw = innerWidth; scene.classList.add('fini'); mesurer(); }, 120); });

/* ---- Portail et portillon ---- */
const por = $('#porscene'), bP = $('#b-portail'), bp = $('#b-portillon');
const regler = (btn, cls, nom, o) => { por.classList.toggle(cls, o); btn.setAttribute('aria-pressed', o); btn.textContent = `${o ? 'Fermer' : 'Ouvrir'} le ${nom}`; };
bP.onclick = () => { const o = !por.classList.contains('ouvert'); regler(bp, 'pieton', 'portillon', false); regler(bP, 'ouvert', 'portail', o); };
bp.onclick = () => { const o = !por.classList.contains('pieton'); regler(bP, 'ouvert', 'portail', false); regler(bp, 'pieton', 'portillon', o); };

/* ---- Garde-corps ---- */
const svg = $('#gcsvg'), gf = $('#gcform'), NS = 'http://www.w3.org/2000/svg';
const MOD = {
  bagues: { ecart: 0, bague: 1, barre: 1, cap: ['Saint-Mitre-les-Remparts', 'Barreaux droits à bagues'], dit: 'à barreaux droits avec bagues' },
  incline: { ecart: 1, bague: 0, barre: 1, cap: ['Le Rove', 'Barreaux inclinés, thermolaqué'], dit: 'à barreaux inclinés' },
  lisse: { ecart: 0, bague: 0, barre: 0, cap: ['Martigues', "Rampe d'escalier, finition Hammerite châtaigne"], dit: 'avec main courante et lisse' } };
const FINI = { chataigne: ['#54392c', 'châtaigne'], noir: ['#17191b', 'noire'], anthracite: ['#4b535f', 'anthracite'] };
const INC = [-.5, .35, .62, -.28, .1, -.66, .42, .2, -.45, .58, -.12, .5, -.6, .25, .66, -.35, .05, -.5, .38, .6, -.2, .45, -.55, .3];
let VW, VH, NB, el = {}; const et = { ecart: 0, bague: 1, barre: 1, a: 18 }, but = { ...et }; let gcA = false;
const cree = (t, a) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); svg.append(n); return n; };
function gcVue() {
  const mob = etroit.matches; VW = mob ? 640 : 900; VH = mob ? 760 : 860; NB = mob ? 12 : 17; svg.setAttribute('viewBox', `0 0 ${VW} ${VH}`); svg.innerHTML = '';
  el = { sol: cree('path', { fill: '#fff' }), ombre: cree('path', { fill: 'none', stroke: '#a9bccb', 'stroke-width': 3 }), b: [], g: [] };
  for (let i = 0; i < NB; i++) { el.b.push(cree('line', { 'stroke-width': mob ? 7 : 8 })); el.g.push([cree('ellipse', {}), cree('ellipse', {}), cree('ellipse', {})]); }
  el.mid = cree('line', { 'stroke-width': 11 }); el.bas = cree('line', { 'stroke-width': 12 }); el.haut = cree('line', { 'stroke-width': 18 }); el.p = [0, 1, 2].map(() => cree('line', { 'stroke-width': 19 })); gcDessin();
}
const lig = (n, x1, y1, x2, y2) => { n.setAttribute('x1', x1); n.setAttribute('y1', y1); n.setAttribute('x2', x2); n.setAttribute('y2', y2); };
function gcDessin() {
  if (!el.p) return;
  const mob = VW < 800, t = Math.tan(et.a * Math.PI / 180), x0 = mob ? 60 : 95, x1 = VW - x0, L = x1 - x0, mx = VW / 2, hR = mob ? 215 : 235;
  /* la pente monte vers la droite, on recentre pour rester dans le cadre */
  const y = x => VH - 80 - (x - x0) * t;
  const nm = mob ? 6 : 8, pm = L / nm; let d = `M-1400 ${VH}V${y(x0) + 14}H${x0}`, o = `M-1400 ${y(x0) + 14}H${x0}`;
  for (let i = 0; i < nm; i++) { const yy = y(x0 + (i + 1) * pm) + 14; d += `V${yy}H${x0 + (i + 1) * pm}`; o += `V${yy}H${x0 + (i + 1) * pm}`; }
  d += `H${VW + 60}V${VH}Z`; o += `H${VW + 60}`; el.sol.setAttribute('d', d); el.ombre.setAttribute('d', o);
  const b = 34, mil = hR * .52;
  for (let i = 0; i < NB; i++) {
    const x = x0 + (i + 1) * L / (NB + 1), inc = INC[i] * et.ecart * L / (NB + 1) * .95, xa = x - inc, xb = x + inc, k = et.barre;
    const ya = y(xa) - b + 0, yb = y(xb) - hR, ym = (ya + yb) / 2; el.b[i].style.opacity = k < .03 ? 0 : 1;
    lig(el.b[i], x + (xa - x) * k, ym + (ya - ym) * k, x + (xb - x) * k, ym + (yb - ym) * k);
    el.g[i].forEach((n, j) => { const r = et.bague; n.setAttribute('cx', x); n.setAttribute('cy', ym + (j - 1) * 9); n.setAttribute('rx', Math.max(0, (j === 1 ? 10.5 : 7.5) * r)); n.setAttribute('ry', Math.max(0, (j === 1 ? 6 : 4) * r)); });
  }
  lig(el.haut, x0 - 14, y(x0 - 14) - hR, x1 + 14, y(x1 + 14) - hR); lig(el.bas, x0, y(x0) - b - (1 - et.barre) * (mil - b), x1, y(x1) - b - (1 - et.barre) * (mil - b));
  lig(el.mid, x0, y(x0) - mil, x1, y(x1) - mil); el.mid.style.opacity = et.barre > .5 ? 0 : 1;
  [x0, mx, x1].forEach((x, i) => lig(el.p[i], x, y(x) + 12 - (i === 1 ? 0 : 0), x, y(x) - hR));
}
function gcPas() { let b = false; for (const k in et) { const d = but[k] - et[k]; if (Math.abs(d) > .002) { et[k] += calme ? d : d * .13; b = true; } else et[k] = but[k]; } gcDessin(); if (b) requestAnimationFrame(gcPas); else gcA = false; }
let choixGC = null;
function gcLire() {
  const d = new FormData(gf), m = MOD[d.get('modele')], c = FINI[d.get('fini')]; but.ecart = m.ecart; but.bague = m.bague; but.barre = m.barre; but.a = +$('#pente').value;
  $('.gc').style.setProperty('--fini', c[0]); $('#pval').textContent = but.a + '°';
  $$('#gcphoto img').forEach(i => i.classList.toggle('on', i.dataset.m === d.get('modele')));
  $('#gccap').innerHTML = `<b>${m.cap[0]}</b><span>${m.cap[1]}</span>`;
  if (!gcA) { gcA = true; requestAnimationFrame(gcPas); }
  return `un garde-corps ${m.dit}, finition ${c[1]}${but.a ? `, pente d'environ ${but.a}°` : ''}`;
}
gf.addEventListener('input', () => { const t = gcLire(); if (choixGC) { choixGC = t; rediger(); } });
gf.addEventListener('submit', e => e.preventDefault());
$('#gcgo').addEventListener('click', () => { choixGC = gcLire(); $('input[value="un garde-corps"]').checked = true; rediger(); });

/* ---- Verrière ---- */
const ver = $('#ver'), bV = $('#b-ver'); $('#vitres').innerHTML = Array.from({ length: 12 }, (_, i) => `<i style="--x:${i % 4};--y:${i / 4 | 0}"></i>`).join('');
const porte = o => { ver.classList.toggle('porte', o); bV.setAttribute('aria-pressed', o); bV.textContent = o ? 'Fermer la porte' : 'Ouvrir la porte'; };
let touche = false; bV.onclick = () => { touche = true; porte(!ver.classList.contains('porte')); };

/* ---- Sac de frappe : pendule ---- */
const sac = $('#sac'); let an = 0, vi = 0, sA = false, st;
function balance(t) { const dt = Math.min(.03, (t - (st || t)) / 1000); st = t; vi += (-26 * an - 1.1 * vi) * dt; an += vi * dt; sac.style.transform = `rotate(${an}rad)`; if (Math.abs(an) + Math.abs(vi) > .004) requestAnimationFrame(balance); else { sA = false; st = 0; sac.style.transform = ''; } }
const frapper = f => { if (calme) return; vi = borne(vi + f, -3.2, 3.2); if (!sA) { sA = true; st = 0; requestAnimationFrame(balance); } };
sac.addEventListener('click', e => { const r = sac.getBoundingClientRect(); frapper(e.clientX && e.clientX < r.left + r.width / 2 ? -2.2 : 2.2); });

/* ---- Entrées uniques ---- */
const une = (n, f, m = '-35%') => { const o = new IntersectionObserver(es => es.some(e => e.isIntersecting) && (o.disconnect(), f()), { rootMargin: `0px 0px ${m} 0px` }); o.observe(n); };
une($('.boxe-texte h2'), () => { $('.boxe').classList.add('tombe'); setTimeout(() => frapper(1.5), 480); }, '-12%');
if (!calme) { une($('.boutons'), () => { if (!por.classList.contains('ouvert') && !por.classList.contains('pieton')) bp.click(); }, '-15%'); une($('.ver-texte p'), () => setTimeout(() => touche || porte(true), 500), '-15%'); }

/* ---- Menu ---- */
const burger = $('.burger'), menu = $('#menu');
const basculer = o => { menu.hidden = !o; burger.setAttribute('aria-expanded', o); burger.textContent = o ? 'Fermer' : 'Menu'; document.body.style.overflow = o ? 'hidden' : ''; $('main').inert = o; };
burger.onclick = () => basculer(menu.hidden); menu.addEventListener('click', e => e.target.closest('a') && basculer(false));
addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { basculer(false); burger.focus(); } });
etroit.addEventListener('change', e => !e.matches && basculer(false));

/* ---- Message ---- */
const form = $('#form'), msg = $('#message'), info = $('#etat');
const mot = () => { const d = new FormData(form), v = d.get('ville').trim(), o = d.get('ouvrage'); return `Bonjour, je souhaite faire réaliser ${o === 'un garde-corps' && choixGC ? choixGC + ',' : o} pour ${d.get('lieu')}${v ? `, à ${v}` : ''}.`; };
function rediger() { msg.textContent = mot(); info.textContent = ''; }
form.addEventListener('input', rediger); form.addEventListener('submit', e => e.preventDefault());
$('#envoyer').addEventListener('click', () => { const p = navigator.clipboard ? navigator.clipboard.writeText(mot()) : Promise.reject(); p.then(() => { info.textContent = 'Message copié. Collez-le dans la conversation Instagram.'; }, () => { info.textContent = 'La copie a échoué. Sélectionnez le message ci-dessus et collez-le dans Instagram.'; }); });

gcLire(); rediger();
Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 900))]).then(() => { mesurer(); requestAnimationFrame(() => scene.classList.add('forge-on')); setTimeout(() => { prete = true; if (cible > .01) fini(); }, calme ? 0 : 900); setTimeout(() => scene.classList.add('fini'), calme ? 0 : 5200); });
addEventListener('load', mesurerRail);
})();
