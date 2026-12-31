(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- Hero : la chevelure que l'on tond ---------- */
const phone = matchMedia('(max-width:820px)');
function hair() {
  const tap = phone.matches, hint = $('#hint'), redo = $('#redo');   // tap : version téléphone, on rase pour découvrir
  let HB, total = 0, shaved = 0, done = false;
  const hero = $('.hero'), cv = $('#hair'), clip = $('#clipper'), ctx = cv.getContext('2d'), bv = $('#bits'), btx = bv.getContext('2d'), L = window.KC_LOGO;
  const SHADES = tap ? ['#0d0a08', '#1b1410', '#2c2019', '#402e22', '#946829'] : ['#0b0908', '#14100e', '#1e1713', '#2c211a', '#7a5520'];
  let W, H, dpr, N, gap, base, cols, rows, frame = 0, X, Y, DX, DY, LEN, CUR, TGT, SH, CUT, R, last = 0, raf = 0, bits = [], ready = false, visible = true;
  const mix = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };

  function build() {
    W = hero.clientWidth; HB = hero.clientHeight; H = tap ? $('.hero-text').offsetTop - 6 : HB; if (tap) { cv.style.height = H + 'px'; hero.style.setProperty('--zone', H + 'px'); } dpr = Math.min(devicePixelRatio || 1, 1.75);
    dpr = Math.min(dpr, 1.5); cv.width = bv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); bv.height = Math.round(HB * dpr);
    const small = W < 700; gap = tap ? 3.6 : small ? 3.3 : 4.7; base = tap ? 28 : small ? 18 : 34;
    R = tap ? 40 : small ? 34 : 46;
    // masque du logo rasé dans la masse
    const m = document.createElement('canvas'); m.width = W; m.height = H;
    const c = m.getContext('2d', { willReadFrequently: true });
    const lw = Math.min(W * (small ? .88 : .74), H * 1.55), k = lw / L.w;
    const top = small ? H * .17 : Math.max(92, H * .27 - 90 * k);
    c.translate((W - lw) / 2, top); c.scale(k, k);
    const p = new Path2D(L.d); c.fill(p); c.lineWidth = (small ? 2.2 : 3.4) / k; c.stroke(p);
    c.globalCompositeOperation = 'destination-out'; c.lineWidth = (small ? 4.5 : 9) / k;
    c.beginPath(); c.moveTo(-20, L.yl); c.lineTo(L.w + 20, L.yr); c.stroke();
    const px = c.getImageData(0, 0, W, H).data, inLogo = (x, y) => !tap && x > 0 && y > 0 && x < W && y < H && px[((y | 0) * W + (x | 0)) * 4 + 3] > 90;
    const logoEnd = top + 180 * k, f0 = tap ? .8 : Math.min(logoEnd / H - .02, .46), text = $('.hero-text');
    const f1 = tap ? 1 : (text.offsetTop + (small ? 0 : 6)) / H;
    cols = Math.ceil(W / gap) + 2; rows = Math.ceil((H + base) / gap); N = cols * rows;
    [X, Y, DX, DY, LEN, CUR, TGT, CUT] = Array.from({ length: 8 }, () => new Float32Array(N)); SH = new Uint8Array(N);
    for (let r = 0, i = 0; r < rows; r++) for (let q = 0; q < cols; q++, i++) {
      const x = (q - .5 + Math.random() * .9) * gap, y = r * gap - base + Math.random() * gap;
      const a = Math.PI / 2 + Math.sin(x * .0046 + y * .003) * .42 + Math.cos(y * .009 - x * .002) * .16 + (Math.random() - .5) * .3;
      X[i] = x; Y[i] = y; DX[i] = Math.cos(a); DY[i] = Math.sin(a); LEN[i] = base * (.75 + Math.random() * .5);
      const n = Math.random(); SH[i] = n > .987 ? 4 : n * 4.05 | 0;
      // le dégradé : plein, puis de plus en plus ras, puis la peau
      let t = 1 - mix(f0, f1, y / H + (Math.random() - .5) * .035); t = t < .07 ? 0 : t * t * .96 + .04;
      if (t < .4 && Math.random() > t * 2.3 + .12) t = 0;
      if (Y[i] + LEN[i] * t * DY[i] > f1 * H) t = 0;
      if (inLogo(x, y)) t = 0; else for (let s = 3; s < LEN[i] * t; s += 2) if (inLogo(x + DX[i] * s, y + DY[i] * s)) { t = s / LEN[i]; break; }
      TGT[i] = t; CUR[i] = done ? 0 : ready || calm || tap ? t : 1; CUT[i] = 0;
    }
    if (tap) { total = 0; shaved = 0; for (let i = 0; i < N; i++) if (TGT[i] > .05) total++; }
    box = [0, 0, W, H];
  }
  // Seule la zone modifiée est redessinée : box = [x0, y0, x1, y1]
  let box = null, hadBits = false;
  const touch = i => { const x = X[i], y = Y[i], l = base * 1.25; if (!box) box = [x - l, y - 4, x + l, y + l]; else { if (x - l < box[0]) box[0] = x - l; if (y - 4 < box[1]) box[1] = y - 4; if (x + l > box[2]) box[2] = x + l; if (y + l > box[3]) box[3] = y + l; } };
  function draw() {
    if (box) {
      const x0 = Math.max(0, Math.floor(box[0] * dpr)), y0 = Math.max(0, Math.floor(box[1] * dpr)), x1 = Math.min(cv.width, Math.ceil(box[2] * dpr)), y1 = Math.min(cv.height, Math.ceil(box[3] * dpr)); box = null;
      if (x1 > x0 && y1 > y0) {
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip(); ctx.clearRect(x0, y0, x1 - x0, y1 - y0);
        ctx.scale(dpr, dpr); ctx.lineWidth = tap ? 1.9 : W < 700 ? 1.7 : 2.2;
        const m = base * 1.3, r0 = Math.max(0, Math.floor((y0 / dpr - m + base) / gap) - 1) & ~1, r1 = Math.min(rows, Math.ceil((y1 / dpr + base) / gap) + 1), q0 = Math.max(0, Math.floor((x0 / dpr - m) / gap) - 1), q1 = Math.min(cols, Math.ceil((x1 / dpr + m) / gap) + 2);
        // deux rangs à la fois, pour que les teintes se superposent comme de vraies mèches
        for (let r = r0; r < r1; r += 2) for (let s = 0; s < 5; s++) {
          let any = false; ctx.beginPath();
          for (let k = r; k < Math.min(rows, r + 2); k++) for (let i = k * cols + q0, e = k * cols + q1; i < e; i++) if (SH[i] === s && CUR[i] > .02) { const l = LEN[i] * CUR[i]; ctx.moveTo(X[i], Y[i]); ctx.lineTo(X[i] + DX[i] * l, Y[i] + DY[i] * l); any = true; }
          if (any) { ctx.strokeStyle = SHADES[s]; ctx.stroke(); }
        }
        ctx.restore();
      }
    }
    if (bits.length || hadBits) {
      btx.setTransform(dpr, 0, 0, dpr, 0, 0); btx.clearRect(0, 0, W, HB); btx.lineWidth = 2; btx.strokeStyle = SHADES[2]; btx.beginPath();
      for (const b of bits) { const c = Math.cos(b.a) * b.l, s = Math.sin(b.a) * b.l; btx.moveTo(b.x - c, b.y - s); btx.lineTo(b.x + c, b.y + s); }
      btx.stroke(); hadBits = bits.length > 0;
    }
  }
  const spill = (i, vx) => { if (bits.length < 420 && Math.random() < .16) bits.push({ x: X[i], y: Y[i], l: 3 + Math.random() * 7, a: Math.random() * 6, w: (Math.random() - .5) * .3, vx: vx * .08 + (Math.random() - .5) * 2.4, vy: -Math.random() * 2.5 }); };
  function put(x, y, tilt) { clip.style.transform = `translate(${x - clip.clientWidth / 2}px,${y - 14}px) rotate(${tilt}deg)`; clip.style.transformOrigin = '50% 14px'; }

  // passe d'ouverture : deux bandes de dégradé, puis le logo
  let intro = null;
  function startIntro() { intro = { t0: performance.now(), px: 0 }; clip.style.opacity = 1; }
  function introStep(now) {
    if (tap) { // une seule passe, sur le logo
      const l = $('.hero-logo'), u = (now - intro.t0 - 450) / 1000, y = l.offsetTop + l.offsetHeight / 2;
      if (u < 0) { put(-50, y, 80); return; }
      const x = -50 + Math.min(1, u) * (W + 110); R = 46; shave(intro.x ?? -50, y, x, y, now); intro.x = x; put(x, y, 80);
      if (u >= 1) { R = 40; intro = null; ready = true; clip.style.opacity = 0; hint.classList.add('on'); }
      return;
    }
    const bands = [[.76, 1.1, 1, 560], [.52, .76, -1, 520], [-.1, .52, 1, 900]];
    let t = now - intro.t0 - 250; if (t < 0) { put(-60, H * .86, 90); return; }
    for (let b = 0; b < 3; b++) {
      const [a, z, dir, d] = bands[b];
      if (t < d) {
        const u = t / d, x = dir > 0 ? -60 + u * (W + 120) : W + 60 - u * (W + 120), mid = b === 2 ? .3 * H + Math.sin(u * 22) * H * .13 : (a + Math.min(z, 1)) / 2 * H + Math.sin(u * 14) * H * .06;
        for (let i = 0; i < N; i++) if (CUR[i] > TGT[i] && Y[i] >= a * H && Y[i] < z * H && (dir > 0 ? X[i] < x : X[i] > x)) { if (TGT[i] < .5) spill(i, dir * 30); CUR[i] = TGT[i]; touch(i); }
        put(x, mid, dir > 0 ? 78 : -78); return;
      }
      for (let i = 0; i < N; i++) if (Y[i] >= a * H && Y[i] < z * H && CUR[i] > TGT[i]) { CUR[i] = TGT[i]; touch(i); }
      t -= d;
    }
    for (let i = 0; i < N; i++) if (CUR[i] !== TGT[i]) { CUR[i] = TGT[i]; touch(i); } intro = null; ready = true; clip.style.opacity = 0; hero.classList.add('live');
  }
  // passage du visiteur
  let ptr = null;
  function shave(x0, y0, x1, y1, now) {
    const dx = x1 - x0, dy = y1 - y0, q = dx * dx + dy * dy || 1;
    for (let i = 0; i < N; i++) {
      if (tap ? CUR[i] < .02 : Y[i] < 84 || TGT[i] < .03) continue;
      const u = Math.max(0, Math.min(1, ((X[i] - x0) * dx + (Y[i] - y0) * dy) / q)), ex = X[i] - x0 - u * dx, ey = Y[i] - y0 - u * dy;
      if (ex * ex + ey * ey < R * R) {
        if (tap) { spill(i, dx); if (TGT[i] > .05) shaved++; CUR[i] = 0; CUT[i] = 0; touch(i); continue; } if (CUR[i] > .2) spill(i, dx); if (CUR[i] !== TGT[i] || TGT[i] > .06) { CUR[i] = Math.min(TGT[i], .06); touch(i); } CUT[i] = now; }
    }
  }
  // téléphone : passé la moitié, le reste tombe tout seul
  let drop = 0;
  function finish(now) {
    const y = (now - drop) / 650 * H * 1.15;
    for (let i = 0; i < N; i++) if (CUR[i] > .02 && Y[i] < y) { spill(i, 0); CUR[i] = 0; touch(i); }
    if (y > H) { drop = 0; redo.hidden = false; }
  }
  redo.addEventListener('click', () => { redo.hidden = true; done = false; shaved = 0; hero.classList.remove('done'); for (let i = 0; i < N; i++) CUT[i] = 1; hint.classList.add('on'); wake(); });
  function tick(now) {
    raf = 0; frame++; const dt = Math.min(40, now - last || 16) / 16; last = now; let busy = false;
    if (intro) { introStep(now); busy = true; }
    if (tap && ready && !done && shaved > total * .55) { done = true; drop = now; hero.classList.add('done'); clip.style.opacity = 0; hint.classList.remove('on'); }
    if (drop) { finish(now); busy = true; }
    if (ptr && ptr.dirty) { shave(ptr.px, ptr.py, ptr.x, ptr.y, now); ptr.px = ptr.x; ptr.py = ptr.y; ptr.dirty = false; busy = true; }
    if (ready) for (let i = 0; i < N; i++) if (CUT[i]) { busy = true; if (now - CUT[i] > 2600 && frame % 4 === 0) { CUR[i] = Math.min(TGT[i], CUR[i] + .05 * dt); touch(i); if (CUR[i] >= TGT[i]) CUT[i] = 0; } }
    for (const b of bits) { b.vy += .42 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; }
    if (bits.length) { bits = bits.filter(b => b.y < HB + 20); busy = true; }
    draw(); if (busy && visible) wake();
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
  if (tap) {
    const at = e => { const r = hero.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top - 18]; };
    cv.addEventListener('pointerdown', e => { if (!ready || done) return; const [x, y] = at(e); cv.setPointerCapture(e.pointerId); ptr = { x, y, px: x, py: y, tilt: 0, dirty: true }; hint.classList.remove('on'); clip.style.opacity = 1; put(x, y, 0); wake(); });
    cv.addEventListener('pointermove', e => { if (!ptr || done) return; const [x, y] = at(e); ptr.tilt += (Math.max(-50, Math.min(50, (x - ptr.x) * 3)) - ptr.tilt) * .25; ptr.x = x; ptr.y = y; ptr.dirty = true; put(x, y, ptr.tilt); wake(); });
    for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { ptr = null; clip.style.opacity = 0; });
  } else if (!calm) {
    hero.addEventListener('pointermove', e => {
      if (!ready) return; const r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (!ptr) ptr = { x, y, px: x, py: y, tilt: 0 };
      ptr.tilt += (Math.max(-50, Math.min(50, (x - ptr.x) * 2.2)) - ptr.tilt) * .2; ptr.x = x; ptr.y = y; ptr.dirty = true;
      clip.style.opacity = e.target.closest('a') ? 0 : 1; put(x, y, ptr.tilt); wake();
    });
    const out = () => { ptr = null; clip.style.opacity = 0; };
    hero.addEventListener('pointerleave', out); hero.addEventListener('pointercancel', out); hero.addEventListener('pointerup', e => e.pointerType !== 'mouse' && out());
  }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }).observe(hero);
  let w0 = innerWidth, to; addEventListener('resize', () => { if (innerWidth === w0 && (tap || Math.abs(hero.clientHeight - HB) < 2)) return; if (phone.matches !== tap) return location.reload(); w0 = innerWidth; clearTimeout(to); to = setTimeout(() => { if (intro) { intro = null; ready = true; clip.style.opacity = 0; if (!tap) hero.classList.add('live'); } build(); wake(); }, 150); });
  const go = () => { build(); draw(); hero.classList.add('ready'); if (calm) ready = true; else startIntro(); wake(); };
  Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 700))]).then(go);
}
if (!(phone.matches && calm)) hair(); else $('.hero').classList.add('ready');

/* ---------- Barre ---------- */
const bar = $('#bar'); let ly = scrollY;
const onScroll = () => { const y = scrollY, past = y > innerHeight * .5; bar.classList.toggle('solid', past); if (Math.abs(y - ly) > 6) { bar.classList.toggle('away', y > ly && y > 120); ly = y; } };
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* ---------- Avant / après ---------- */
$$('.ba').forEach(b => { const i = $('input', b), set = () => { b.style.setProperty('--x', i.value + '%'); $('.l', b).style.opacity = i.value < 22 ? 0 : 1; $('.r', b).style.opacity = i.value > 78 ? 0 : 1; }; i.addEventListener('input', set); set(); });

/* ---------- La visite : la photo suit la lecture ---------- */
const vs = $$('.v'), pics = $$('#pics img'); let cur = 0;
const show = n => { if (n === cur) return; vs.forEach((v, i) => v.classList.toggle('on', i === n));
  pics.forEach((p, i) => { p.classList.toggle('was', i === cur); p.classList.toggle('on', i === n); p.style.zIndex = i === n ? 2 : i === cur ? 1 : 0; }); cur = n; };
{ const o = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && show(vs.indexOf(e.target))), { rootMargin: '-55% 0px -40% 0px' }); vs.forEach(v => o.observe(v)); }

/* ---------- Rendez-vous ---------- */
const items = $$('#menu li').map(li => {
  const it = { li, n: li.dataset.n, pl: li.dataset.pl, p: +li.dataset.p, q: 0 }, name = $('h3', li).textContent;
  const s = document.createElement('div'); s.className = 'step';
  s.innerHTML = `<button type="button" aria-label="Retirer : ${name}" disabled>−</button><output aria-label="Quantité, ${name}">0</output><button type="button" aria-label="Ajouter : ${name}">+</button>`;
  const [a, z] = $$('button', s), upd = d => { it.q = Math.max(0, Math.min(9, it.q + d)); $('output', s).textContent = it.q; a.disabled = !it.q; z.disabled = it.q === 9; li.classList.toggle('has', it.q > 0); render(); };
  a.onclick = () => upd(-1); z.onclick = () => upd(1); li.append(s); return it;
});
const total = $('#total'), msg = $('#msg'), status = $('#status'), ville = $('#ville'), jour = $('#jour'); let shown = 0, tw;
const d = new Date(); jour.min = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const picked = () => items.filter(i => i.q);
function text() {
  const list = picked(), sum = list.reduce((s, i) => s + i.q * i.p, 0), m = $('[name=m]:checked');
  let t = `Bonjour Kris, je voudrais un rendez-vous à domicile : ${list.map(i => `${i.q} ${i.q > 1 ? i.pl : i.n}`).join(', ')} (${sum}\u00a0€).`;
  if (ville.value.trim()) t += ` Je suis à ${ville.value.trim()}.`;
  const day = jour.value && new Date(jour.value + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  if (day || m) t += ` Idéalement ${[day, m && (m.value === 'matin' ? 'le matin' : m.value === 'soir' ? 'le soir' : 'l’après-midi')].filter(Boolean).join(', ')}.`;
  return t;
}
function render() {
  const list = picked(), sum = list.reduce((s, i) => s + i.q * i.p, 0); status.textContent = '';
  msg.textContent = list.length ? text() : 'Ajoutez au moins une coupe pour préparer votre message.';
  if (window.gsap && !calm) { tw && tw.kill(); const o = { v: shown }; tw = gsap.to(o, { v: sum, duration: .45, ease: 'power3.out', onUpdate() { shown = Math.round(o.v); total.textContent = shown + ' €'; } }); } else total.textContent = sum + ' €';
}
$('#form').addEventListener('input', render); $('#form').addEventListener('submit', e => e.preventDefault()); render();
async function copy(t) { try { await navigator.clipboard.writeText(t); return true; } catch { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok; } }
const send = (url, app) => e => { e.preventDefault();
  if (!picked().length) { status.textContent = 'Ajoutez d’abord une coupe avec le bouton +.'; return; }
  const c = copy(text()); window.open(url, '_blank', 'noopener');
  c.then(ok => status.textContent = ok ? `Message copié. Collez-le dans ${app}.` : `La copie a échoué. Sélectionnez le texte ci-dessus et collez-le dans ${app}.`); };
$('#send').onclick = send('https://ig.me/m/kriscut59', 'Instagram'); $('#snap').onclick = send('https://www.snapchat.com/add/kriscut59', 'Snapchat');

/* ---------- Mouvements liés au défilement ---------- */
if (calm || !window.gsap || phone.matches) return;
gsap.registerPlugin(ScrollTrigger);
const say = $('#say'); say.innerHTML = say.textContent.split(' ').map(w => `<span>${w}</span>`).join(' ');
gsap.fromTo('#say span', { opacity: .14 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: say, start: 'top 78%', end: 'bottom 48%', scrub: .4 } });
gsap.fromTo('#wide', { clipPath: 'polygon(22% 14%,82% 4%,78% 86%,18% 96%)' }, { clipPath: 'polygon(0% 0%,100% 0%,100% 100%,0% 100%)', ease: 'none', scrollTrigger: { trigger: '#wide', start: 'top 92%', end: 'top 12%', scrub: .4 } });
gsap.fromTo('#wide img', { yPercent: -15 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '#wide', start: 'top bottom', end: 'bottom top', scrub: true } });
gsap.fromTo('#track', { x: () => innerWidth * .28 }, { x: () => -Math.max(0, $('#track').scrollWidth - innerWidth), ease: 'none', scrollTrigger: { trigger: '#reel', start: 'top bottom', end: 'bottom 25%', scrub: .5, invalidateOnRefresh: true } });
$$('.ba').forEach((b, k) => { const i = $('input', b), o = { v: 96 }; i.value = 96; i.dispatchEvent(new Event('input')); const t = gsap.to(o, { v: 50, duration: 1.3, delay: k * .15, ease: 'power3.inOut', onUpdate() { i.value = o.v; i.dispatchEvent(new Event('input')); }, scrollTrigger: { trigger: b, start: 'top 60%', once: true } }); i.addEventListener('pointerdown', () => t.kill()); });
const cut = { trigger: '#footword', start: 'top bottom', end: 'bottom 82%', scrub: .4 };
gsap.fromTo('#footword .lt', { x: 150, y: -14 }, { x: 5, y: 0, ease: 'none', scrollTrigger: cut }); gsap.fromTo('#footword .lb', { x: -150, y: 14 }, { x: -5, y: 0, ease: 'none', scrollTrigger: { ...cut } });
addEventListener('load', () => ScrollTrigger.refresh());
})();
