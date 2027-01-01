(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const TEL = '+33607774841', INSTA = 'https://www.instagram.com/dnv.glow/';

/* ---------- Miroir : le monogramme se dessine, puis laisse place aux photos ---------- */
const M = $('#mirror'), ims = $$('.mir img', M), tabs = $$('#looks button'); let cur = -1, timer, hands = false;
function look(i) { if (i === cur) return; cur = i; ims.forEach((im, j) => { if (j === i) { im.style.zIndex = ++look.z; if (!calm) im.animate([{ transform: 'scale(.04)', opacity: 0 }, { opacity: 1, offset: .25 }, { transform: 'none', opacity: 1 }], { duration: 1200, easing: 'cubic-bezier(.3,.7,.1,1)' }); im.classList.add('on'); } }); tabs.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
  if (!calm) $('.halo', M).animate([{ opacity: 1, scale: 1 }, { opacity: .55, scale: 1.05, offset: .3 }, { opacity: 1, scale: 1 }], 1200); }
look.z = 1; tabs.forEach((b, i) => b.onclick = () => { hands = true; clearInterval(timer); look(i); });
M.classList.add('draw'); setTimeout(() => { if (cur < 0) look(0); timer = setInterval(() => { if (!hands && !document.hidden && scrollY < innerHeight) look((cur + 1) % ims.length); }, 4200); if (calm) clearInterval(timer); }, calm ? 0 : 2900);
addEventListener('pointermove', e => { if (calm || e.pointerType === 'touch' || scrollY > innerHeight) return; M.style.setProperty('--rx', ((e.clientY / innerHeight - .5) * -9).toFixed(2) + 'deg'); M.style.setProperty('--ry', ((e.clientX / innerWidth - .5) * 11).toFixed(2) + 'deg'); }, { passive: true });

/* ---------- Apparitions et défilement ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .2 }); $$('.rv,h2,.foot .halo').forEach(e => io.observe(e));
const roll = $('.roll'), track = $('.track'), wide = matchMedia('(min-width:821px)'); let tk = 0;
function size() { roll.style.height = wide.matches && !calm ? track.scrollWidth - innerWidth + innerHeight + 'px' : ''; scr(); }
function scr() { if (tk) return; tk = requestAnimationFrame(() => { tk = 0; const H = innerHeight;
  if (wide.matches && !calm) { const b = roll.getBoundingClientRect(), t = Math.max(0, Math.min(1, -b.top / (b.height - H))); track.style.transform = `translateX(${-t * (track.scrollWidth - innerWidth)}px)`; $('#bar').style.transform = `scaleX(${t})`; }
  else { track.style.transform = ''; const m = innerWidth / 2; $$('.shot', track).forEach(s => { const b = s.getBoundingClientRect(); s.style.setProperty('--d', Math.min(1, Math.abs(b.left + b.width / 2 - m) / innerWidth).toFixed(3)); }); }
  if (!calm) $$('[data-par]').forEach(e => { const b = e.parentElement.getBoundingClientRect(); if (b.bottom > -100 && b.top < H + 100) e.style.translate = `0 ${((b.top + b.height / 2 - H / 2) / H * e.dataset.par).toFixed(1)}px`; });
  const f = $('.place').getBoundingClientRect(); if (f.bottom > 0 && f.top < H) $('.place').style.setProperty('--s', ((H - f.top) / (H + f.height) * 160 - 30).toFixed(1) + '%');
}); }
addEventListener('scroll', scr, { passive: true }); track.addEventListener('scroll', scr, { passive: true }); addEventListener('resize', size); new ResizeObserver(size).observe(track);
const fb = $('.say>div'); if (!calm) { const a = fb.animate([{ transform: 'none' }, { transform: 'translateX(-50%)' }], { duration: 60000, iterations: Infinity }); fb.onpointerenter = () => a.pause(); fb.onpointerleave = () => a.play(); }

/* ---------- Photo en grand ---------- */
const box = $('#box'), big = $('img', box), cap = $('p', box), ALL = $$('.ph').map(b => [$('img', b).getAttribute('src'), $('img', b).alt, $('span', b.parentElement).textContent]); let at = 0;
const show = (i, d = 0) => { at = (i + ALL.length) % ALL.length; big.src = ALL[at][0]; big.alt = ALL[at][1]; cap.textContent = ALL[at][2]; if (!calm) big.animate([{ opacity: 0, transform: d ? `translateX(${d * 60}px)` : 'scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
$$('.ph').forEach((b, i) => b.onclick = () => { show(i); box.showModal(); });
box.onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.d) show(at + +b.dataset.d, +b.dataset.d); else if (b || e.target === box) box.close(); };
box.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) show(at + d, d); };
{ let x; box.addEventListener('touchstart', e => x = e.touches[0].clientX, { passive: true }); box.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x; if (Math.abs(d) > 45) show(at - Math.sign(d), -Math.sign(d)); }); }

/* ---------- Carte des soins (relevée sur Iara) : [nom, minutes, prix] ---------- */
const C = {
  Ongles: [['Pose capsules gel, french ou nail art léger', 120, 35], ['Pose capsules gel, couleur unie', 80, 30], ['Remplissage gel ou renforcement', 60, 20], ['Gel sur ongles naturels', 50, 25], ['Semi-permanent sur ongles naturels', 45, 20], ['Gel, pieds', 60, 30], ['Semi-permanent, pieds', 45, 20], ['Dépose et soin', 30, 10], ['Dépose extérieure et soin', 30, 15]],
  Sourcils: [['Pack complet : browlift, teinture, épilation ou décoloration, restructuration', 75, 50], ['Browlift, teinture, épilation ou décoloration', 60, 40], ['Browlift et teinture', 60, 30], ['Browlift, épilation ou décoloration', 50, 30], ['Browlift', 30, 20], ['Restructuration et teinture', 30, 25], ['Restructuration, épilation ou décoloration', 30, 20], ['Teinture et épilation des sourcils', 30, 20], ['Teinture des sourcils', 20, 15], ['Soin des sourcils', 30, 10]],
  Cils: [['Korean lashlift et teinture', 45, 40], ['Korean lashlift', 35, 35], ['Rehaussement de cils et teinture', 35, 35], ['Rehaussement de cils', 30, 30], ['Pose de cluster', 30, 20], ['Teinture des cils, mascara semi-permanent', 20, 15]],
  Sourire: [['Blanchiment dentaire, 1 séance', 75, 50], ['Blanchiment dentaire, 2 séances', 75, 90]],
  'Épilation': [['Épilation des sourcils', 15, 8], ['Épilation de la moustache', 10, 6]]
};
const POSE = [C.Ongles[0][0], C.Ongles[1][0]]; let note = '';
const pick = new Map(), menu = $('#menu'), cats = $('#cats'), eur = n => n + ' €', dur = m => m < 60 ? m + ' min' : (m / 60 | 0) + ' h' + (m % 60 ? ' ' + String(m % 60).padStart(2, '0') : '');
function cat(k) { $$('button', cats).forEach(b => b.setAttribute('aria-pressed', b.textContent === k)); menu.replaceChildren(...C[k].map((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', pick.has(s[0])); b.innerHTML = `<i></i><span>${s[0]}<small>${dur(s[1])}${s[0].includes('2 séances') ? ' par séance' : ''}</small></span><b>${eur(s[2])}</b>`; b.onclick = () => toggle(s, k); if (!calm) b.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 400, delay: i * 35, fill: 'backwards', easing: 'ease-out' }); return b; })); menu.dataset.k = k; }
function toggle(s) { pick.has(s[0]) ? pick.delete(s[0]) : pick.set(s[0], s); $$('button', menu).forEach((b, i) => b.setAttribute('aria-pressed', pick.has(C[menu.dataset.k][i][0]))); sum(); }
const late = $('#late'), day = $('#day'), msg = $('#msg'), tot = $('#tot'); let shown = 0, an;
{ const d = new Date(); day.min = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }
function text() { const l = [...pick.keys()].map(x => x.charAt(0).toLowerCase() + x.slice(1) + (note && POSE.includes(x) ? ` (${note})` : '')), d = day.value ? new Date(day.value + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) : ''; return `Bonjour DNV Glow, j’aimerais un rendez-vous${d ? ` le ${d}` : ''}${late.checked ? ', après 19 h' : ''}${l.length ? ' pour :\n' + l.map(x => '• ' + x).join('\n') : '.'}\nQuels sont vos prochains créneaux ? Merci !`; }
function sum() { const v = [...pick.values()], p = v.reduce((a, s) => a + s[2], 0) + (late.checked && v.length ? 10 : 0), m = v.reduce((a, s) => a + s[1], 0);
  $('#chosen').innerHTML = v.length ? v.map(s => `<li><span>${s[0]}</span><button type="button" data-n="${s[0]}" aria-label="Retirer ${s[0]}"></button></li>`).join('') : '<li class="none">Touchez les soins qui vous font envie.</li>';
  $('#time').textContent = v.length ? 'environ ' + dur(m) : ''; msg.textContent = text(); $('#sms').href = `sms:${TEL}?&body=${encodeURIComponent(text())}`; $('.go').textContent = v.length ? `Mon rendez-vous (${v.length})` : 'Réserver';
  cancelAnimationFrame(an); const a = shown, t = performance.now(); shown = p; if (calm) tot.textContent = eur(p); else (function f(n) { const q = Math.min(1, Math.max(0, n - t) / 450); tot.textContent = eur(Math.round(a + (p - a) * (1 - (1 - q) ** 3))); if (q < 1) an = requestAnimationFrame(f); })(t); }
$('#chosen').onclick = e => { const b = e.target.closest('button'); if (b) toggle(pick.get(b.dataset.n)); }; late.onchange = day.onchange = sum;
for (const k in C) { const b = document.createElement('button'); b.type = 'button'; b.textContent = k; b.onclick = () => cat(k); cats.append(b); } cat('Ongles'); sum();
$('#copy').onclick = async e => { const o = $('#done'); try { await navigator.clipboard.writeText(text()); o.textContent = 'Message copié. Collez-le dans la conversation Instagram.'; } catch { const r = document.createRange(); r.selectNodeContents(msg); getSelection().removeAllRanges(); getSelection().addRange(r); o.textContent = 'Copiez le message sélectionné, puis collez-le sur Instagram.'; } window.open('https://ig.me/m/dnv.glow', '_blank', 'noopener'); };
$$('[data-cat]').forEach(a => a.addEventListener('click', () => cat(a.dataset.cat)));

let sb = 'Naturels', sk = 'Naturels', touched = false;
/* ---------- Composer sa pose ---------- */
const nf = $('#nails'), hand = new Nails.Hand($('#hand')), NM = { amande: 'amande', ovale: 'ovale', carree: 'carrée' }, MO = { uni: '', french: 'french', frenchpois: 'french à petits pois', lisere: 'liseré doré', initiale: 'initiale', marbre: 'effet marbre et or', noeud: 'nœud', diagonale: 'diagonale pailletée' }, ON = { tous: [0, 1, 2, 3, 4], deux: [1, 3], un: [3] }, OT = { tous: 'sur tous les ongles', deux: 'sur deux ongles', un: 'sur un ongle' }; let nlast = '';
const nget = k => nf.elements[k].value, nset = o => { for (const k in o) nf.elements[k].value = o[k]; paint(); };
function paint() { const [f, l, c, m, o] = ['forme', 'longueur', 'couleur', 'motif', 'sur'].map(nget), L = (nf.elements.lettre.value.match(/\p{L}/u) || ['D'])[0].toUpperCase(), key = [f, l, c, m, o, L].join();
  if (key !== nlast) { hand.show({ shape: f, len: l, color: c, motif: m, on: ON[o], letter: L }, calm || !nlast).catch(() => {}); nlast = key; }
  $('#onwhich').hidden = m === 'uni'; $('#letter').hidden = m !== 'initiale'; const s = C.Ongles[m === 'uni' ? 1 : 0], d = `${NM[f]}, longueur ${l}, ${Nails.COLORS[c].nom}${m === 'uni' ? '' : `, ${MO[m]}${m === 'initiale' ? ' ' + L : ''} ${OT[o]}`}`;
  $('#nailprice').textContent = eur(s[2]); $('#nailtext').textContent = d.charAt(0).toUpperCase() + d.slice(1) + '.'; $('#hand').setAttribute('aria-label', 'Aperçu de la pose : ' + d); $('#naildone').textContent = ''; return [s, d]; }
new ResizeObserver(() => hand.fit()).observe($('.stage')); nf.oninput = paint; nf.onsubmit = e => { e.preventDefault(); const [s, d] = paint(); POSE.forEach(p => pick.delete(p)); pick.set(s[0], s); note = d; sum(); cat('Ongles'); $('#naildone').textContent = 'Ajouté à votre rendez-vous.'; };
document.fonts.load('190px Prata').then(() => { nlast = ''; paint(); });
addEventListener('scroll', () => { const r = hand.cv.getBoundingClientRect(); if (!calm && r.bottom > 0 && r.top < innerHeight) hand.light((r.top + r.height / 2 - innerHeight / 2) / innerHeight * 1.6); }, { passive: true });
hand.cv.addEventListener('pointermove', e => { if (calm || e.pointerType !== 'mouse') return; const r = hand.cv.getBoundingClientRect(); hand.light((e.clientX - r.left) / r.width * 2 - 1); });
new IntersectionObserver((e, ob) => { if (!e[0].isIntersecting) return; ob.disconnect(); setTimeout(() => { if (nlast === 'carree,moyenne,rouge,uni,tous,D') nset({ motif: 'marbre', sur: 'deux' }); }, 900); }, { threshold: .5 }).observe(hand.cv);

/* ---------- « Je veux la même » ---------- */
const go = id => $(id).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
$$('.same').forEach(b => b.onclick = () => { const v = b.dataset.n; if (v) { const [forme, longueur, couleur, motif] = v.split(' '); nset({ forme, longueur, couleur, motif, sur: 'tous' }); go('#ongles'); } else { touched = true; [sb, sk] = b.dataset.r.split('|'); eye(); go('#regard'); } });

/* ---------- Le sourire ---------- */
const sm = $('#smile'), rg = $('#shade'); let drag = false; const shade = v => { rg.value = v; sm.style.setProperty('--x', v); }; rg.oninput = () => { drag = true; shade(rg.value); };
new IntersectionObserver((e, ob) => { if (!e[0].isIntersecting) return; ob.disconnect(); if (calm) return shade(50); let t0; requestAnimationFrame(function f(t) { if (drag) return; t0 ??= t; const q = Math.min(1, (t - t0) / 2400); shade(q < .6 ? 100 - 88 * (1 - (1 - q / .6) ** 3) : 12 + 38 * (1 - (1 - (q - .6) / .4) ** 3)); if (q < 1) requestAnimationFrame(f); }); }, { threshold: .55 }).observe(sm);
$$('#smilepick button').forEach((b, i) => b.onclick = () => { const s = C.Sourire[i]; C.Sourire.forEach(x => pick.delete(x[0])); pick.set(s[0], s); sum(); cat('Sourire'); $('#smiledone').textContent = 'Ajouté à votre rendez-vous.'; });

/* ---------- Essayer son regard ---------- */
const B = { Naturels: [{}, null], Browlift: [{ lift: 1 }, C.Sourcils[4]], 'Browlift et teinture': [{ lift: 1, tint: 1 }, C.Sourcils[2]], 'Pack complet': [{ lift: 1, tint: 1, full: 1, neat: 1 }, C.Sourcils[0]] }, K = { Naturels: [{}, null], Rehaussement: [{ curl: 1 }, C.Cils[3]], 'Rehaussement et teinture': [{ curl: 1, ltint: 1 }, C.Cils[2]], Cluster: [{ curl: .8, ltint: .7, ext: 1 }, C.Cils[4]] }; 
function eye() { regard({ ...B[sb][0], ...K[sk][0] }); for (const [id, v] of [['#brows', sb], ['#lashes', sk]]) $$('button', $(id)).forEach(b => b.setAttribute('aria-pressed', b.textContent === v)); const p = [B[sb][1], K[sk][1]].filter(Boolean); $('#eyeprice').textContent = p.length ? eur(p.reduce((a, s) => a + s[2], 0)) : 'Au naturel'; $('#eyeadd').disabled = !p.length; $('#eyedone').textContent = ''; }
for (const [id, o, set] of [['#brows', B, v => sb = v], ['#lashes', K, v => sk = v]]) for (const n in o) { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.onclick = () => { touched = true; set(n); eye(); }; $(id).append(b); }
$('#eyeadd').onclick = () => { [[B, sb], [K, sk]].forEach(([o, n]) => { Object.values(o).forEach(x => x[1] && pick.delete(x[1][0])); if (o[n][1]) pick.set(o[n][1][0], o[n][1]); }); sum(); cat(menu.dataset.k); $('#eyedone').textContent = 'Ajouté à votre rendez-vous.'; }; eye();
new IntersectionObserver((e, ob) => { if (e[0].isIntersecting) { ob.disconnect(); setTimeout(() => { if (!touched) { sb = 'Browlift et teinture'; sk = 'Rehaussement'; eye(); } }, 1100); } }, { threshold: .6 }).observe($('#eye'));
})();
