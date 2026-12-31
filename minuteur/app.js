'use strict';
const $ = id => document.getElementById(id);
const PLAY = '<svg viewBox="0 0 24 24"><path class="fill" d="M8 5v14l11-7z"/></svg>';
const PAUSE = '<svg viewBox="0 0 24 24"><path stroke-width="4.5" d="M8 6v12M16 6v12"/></svg>';
const REDO = '<svg viewBox="0 0 24 24"><path d="M5 12a7 7 0 1 0 2.5-5.4M5 4v4.5h4.5"/></svg>';
const clone = o => JSON.parse(JSON.stringify(o));

/* ---------- Données ---------- */
const KEY = 'minuteur-v1';
// Remet un minuteur d'aplomb : anciennes sauvegardes et liens reçus passent par ici
const int = (v, min, max, d) => Number.isFinite(+v) && v !== null && v !== '' ? Math.max(min, Math.min(max, Math.round(+v))) : d;
function norm(t) {
  return {
    name: String(t.name || 'Exercice').slice(0, 40), folder: String(t.folder || '').slice(0, 40),
    sets: int(t.sets, 1, 99, 1), work: int(t.work, 1, 5999, 30), rest: int(t.rest, 0, 5999, 0),
    cycles: int(t.cycles, 1, 50, 1), crest: int(t.crest, 0, 5999, 60),
    warm: int(t.warm, 0, 5999, 0), cool: int(t.cool, 0, 5999, 0),
  };
}
let data = {
  timers: [
    { name: 'Pompes', folder: 'Ma séance', sets: 4, work: 30, rest: 45 },
    { name: 'Squats', folder: 'Ma séance', sets: 4, work: 40, rest: 30 },
    { name: 'Gainage', folder: 'Ma séance', sets: 3, work: 60, rest: 30 },
  ],
  prep: 10, between: 60, sound: true, voice: true, bell: false,
};
try { data = { ...data, ...JSON.parse(localStorage.getItem(KEY)) }; } catch {}
data.timers = data.timers.map(norm);
function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {} }

const fmt = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const nice = s => s < 60 ? s + ' s' : s % 60 ? Math.floor(s / 60) + ' min ' + String(s % 60).padStart(2, '0') : s / 60 + ' min';
const length = t => body(t).reduce((a, s) => a + s.dur, 0);

/* ---------- Vues (le bouton retour du téléphone revient à la liste) ---------- */
let view = 'home', cur = 0;
function show(v) {
  view = v;
  for (const id of ['home', 'new', 'import', 'edit', 'settings', 'play']) $(id).hidden = id !== v;
  if (v !== 'play') scrollTo(0, 0);
}
function open(v) { hideToast(); if (view === 'home') history.pushState({ v }, ''); show(v); }
const back = () => history.back();
addEventListener('popstate', () => {
  if (view === 'home') return;
  if (view === 'play') stop();
  renderList(); show('home');
});

/* ---------- Liste, rangée par séance ---------- */
const groups = () => [...new Set(data.timers.map(t => t.folder))].map(f => [f, data.timers.filter(t => t.folder === f)]);
function renderList() {
  const box = $('list');
  box.textContent = '';
  for (const [folder, timers] of groups()) {
    const sec = document.createElement('section');
    sec.innerHTML = '<div class="row group"><h2></h2><button class="sh">Partager</button><button class="main chain">Enchaîner</button></div><ul></ul>';
    sec.querySelector('h2').textContent = folder || 'Sans séance';
    sec.querySelector('.sh').onclick = () => share(timers);
    sec.querySelector('.chain').onclick = () => start(timers);
    sec.querySelector('.chain').hidden = timers.length < 2;
    timers.forEach(t => sec.querySelector('ul').append(swipe(card(t), t)));
    box.append(sec);
  }
  if (!data.timers.length) box.innerHTML = '<p class="empty">Aucun minuteur. Ajoute ton premier exercice.</p>';
}
function card(t) {
  const li = document.createElement('li');
  li.innerHTML = `<div class="row"><button class="open"><h3></h3><span></span></button><button class="ic go">${PLAY}</button></div><div class="strip" aria-hidden="true"></div>`;
  li.querySelector('h3').textContent = t.name;
  li.querySelector('span').textContent = (t.cycles > 1 ? `${t.cycles} cycles de ` : '') + (t.sets > 1 ? `${t.sets} × ` : '') + nice(t.work)
    + (t.sets > 1 && t.rest ? `, pause ${nice(t.rest)}` : '');
  li.querySelector('.open').onclick = () => edit(data.timers.indexOf(t));
  const go = li.querySelector('.go');
  go.setAttribute('aria-label', 'Lancer ' + t.name);
  go.onclick = () => start([t]);
  li.querySelector('.strip').innerHTML = body(t).slice(0, 40).map(s => `<i class="${s.type}" style="flex:${s.dur}"></i>`).join('');
  return li;
}

function remove(t) {
  const i = data.timers.indexOf(t);
  data.timers.splice(i, 1); save();
  return () => toast(`« ${t.name} » supprimé`, () => { data.timers.splice(i, 0, t); save(); renderList(); });
}
// Glisser vers la gauche supprime le minuteur (annulable)
function swipe(li, t) {
  const slide = document.createElement('div');
  slide.className = 'slide';
  slide.append(...li.childNodes);
  li.innerHTML = '<div class="bin" aria-hidden="true">Supprimer</div>';
  li.append(slide);
  let id = null, x0, y0, dx = 0, drag = false, moved = false;
  slide.onpointerdown = e => { if (id === null && !e.button) { id = e.pointerId; x0 = e.clientX; y0 = e.clientY; dx = 0; drag = moved = false; } };
  slide.onpointermove = e => {
    if (e.pointerId !== id) return;
    const x = e.clientX - x0;
    if (!drag) {
      if (x > -10 || Math.abs(x) < Math.abs(e.clientY - y0)) return;
      drag = moved = true; li.classList.add('drag'); slide.setPointerCapture(id);
    }
    dx = Math.min(0, x);
    slide.style.transform = `translateX(${dx}px)`;
    li.classList.toggle('ready', -dx > li.clientWidth * .4);
  };
  const end = ok => e => {
    if (e.pointerId !== id) return;
    id = null;
    if (!drag) return;
    drag = false;
    const gone = ok && -dx > li.clientWidth * .4;
    li.classList.remove('drag');
    slide.style.transform = gone ? 'translateX(-100%)' : '';
    if (gone) { slide.style.pointerEvents = 'none'; const done = remove(t); setTimeout(() => { renderList(); done(); }, 180); }
    else setTimeout(() => { if (!drag) li.classList.remove('ready'); }, 180);
  };
  slide.onpointerup = end(true);
  slide.onpointercancel = end(false);
  // Un glissement ne doit pas ouvrir ni lancer le minuteur
  slide.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  return li;
}

/* ---------- Nouveau : modèles ---------- */
const MODELS = [
  ['Personnalisé', 'Tu règles tout toi-même', { name: 'Exercice', sets: 4, work: 30, rest: 30 }],
  ['Tabata', '8 × 20 s, pause 10 s', { name: 'Tabata', sets: 8, work: 20, rest: 10 }],
  ['HIIT', '3 cycles de 5 × 40 s, pause 20 s', { name: 'HIIT', sets: 5, work: 40, rest: 20, cycles: 3, crest: 60, warm: 120, cool: 120 }],
  ['EMOM', '10 min, un départ chaque minute', { name: 'EMOM', sets: 10, work: 60, rest: 0 }],
  ['AMRAP', '12 min, un maximum de tours', { name: 'AMRAP', sets: 1, work: 720, rest: 0 }],
  ['Boxe', '6 rounds de 3 min, pause 1 min', { name: 'Boxe', sets: 6, work: 180, rest: 60 }],
];
for (const [title, sub, t] of MODELS) {
  const li = document.createElement('li');
  li.innerHTML = `<button class="open model"><h3>${title}</h3><span>${sub}</span></button>`;
  li.firstChild.onclick = () => {
    const last = data.timers[data.timers.length - 1];
    data.timers.push(norm({ ...t, folder: last ? last.folder : '' }));
    save(); edit(data.timers.length - 1, true);
  };
  $('models').append(li);
}
$('add').onclick = () => { $('paste').value = ''; $('perr').hidden = true; open('new'); };
$('nback').onclick = () => back();

/* ---------- Partage : tout le contenu est dans le lien ---------- */
const COLS = ['name', 'sets', 'work', 'rest', 'cycles', 'crest', 'warm', 'cool', 'folder'];
function encode(timers) {
  const bytes = new TextEncoder().encode(JSON.stringify(timers.map(t => COLS.map(c => t[c]))));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function decode(link) {
  try {
    const code = link.match(/#s=([\w-]+)/)[1].replace(/-/g, '+').replace(/_/g, '/');
    const rows = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(code), c => c.charCodeAt(0))));
    const out = rows.slice(0, 100).map(row => norm(Object.fromEntries(COLS.map((c, i) => [c, row[i]]))));
    return out.length ? out : null;
  } catch { return null; }
}
async function share(timers) {
  const url = location.origin + location.pathname + '#s=' + encode(timers);
  try {
    if (navigator.share) return await navigator.share({ title: timers.length > 1 ? timers[0].folder || 'Minuteurs' : timers[0].name, url });
  } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url); toast('Lien copié'); } catch { toast('Le partage est bloqué par ce navigateur'); }
}
let incoming = null;
function offer(timers) {
  incoming = timers;
  $('ilist').textContent = '';
  timers.forEach(t => { const li = card(t); li.querySelector('.go').remove(); li.querySelector('.open').disabled = true; $('ilist').append(li); });
  open('import');
}
$('iok').onclick = () => { data.timers.push(...incoming); save(); back(); };
$('ino').onclick = () => back();
$('pok').onclick = () => {
  const t = decode($('paste').value);
  $('perr').hidden = !!t;
  if (t) offer(t);
};
function fromHash() {
  if (!location.hash.startsWith('#s=')) return;
  const t = decode(location.hash);
  history.replaceState(null, '', location.pathname);
  if (t) offer(t); else toast('Ce lien de partage est incomplet');
}
addEventListener('hashchange', fromHash);

/* ---------- Champs − valeur + ---------- */
function field(box, label, color, obj, key, o, changed) {
  const el = document.createElement('div');
  el.className = 'field' + (color ? '' : ' plain');
  if (color) el.style.setProperty('--c', color);
  const inputs = o.time
    ? `<input inputmode="numeric" aria-label="${label}, minutes">:<input inputmode="numeric" aria-label="${label}, secondes">`
    : `<input inputmode="numeric" aria-label="${label}">`;
  el.innerHTML = `<b>${label}</b><button class="ic" aria-label="Moins, ${label}"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button><div class="val num">${inputs}</div><button class="ic" aria-label="Plus, ${label}"><svg viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></svg></button>`;
  const ins = [...el.querySelectorAll('input')];
  const paint = () => {
    if (o.time) { ins[0].value = Math.floor(obj[key] / 60); ins[1].value = String(obj[key] % 60).padStart(2, '0'); }
    else ins[0].value = obj[key];
  };
  const set = v => { obj[key] = Math.max(o.min, Math.min(o.max, v)); save(); changed && changed(); };
  const num = i => parseInt(i.value.replace(/\D/g, ''), 10) || 0;
  ins.forEach(i => {
    i.onfocus = () => setTimeout(() => i.select(), 0);
    i.oninput = () => set(o.time ? num(ins[0]) * 60 + num(ins[1]) : num(ins[0]));
    i.onblur = paint;
    i.onkeydown = e => { if (e.key === 'Enter') i.blur(); };
  });
  // Appui long : la valeur défile
  el.querySelectorAll('button').forEach((b, n) => {
    const step = () => {
      const st = o.step, v = obj[key];
      set(n ? (Math.floor(v / st) + 1) * st : (Math.ceil(v / st) - 1) * st); paint();
    };
    let hold, held = false;
    const end = () => clearTimeout(hold);
    b.onpointerdown = () => {
      held = false; end();
      const rep = () => { held = true; step(); hold = setTimeout(rep, 90); };
      hold = setTimeout(rep, 450);
    };
    b.onpointerup = b.onpointerleave = b.onpointercancel = end;
    b.oncontextmenu = e => e.preventDefault();
    b.onclick = () => { if (!held) step(); held = false; };
  });
  paint(); box.append(el);
}

/* ---------- Modifier un minuteur ---------- */
function edit(i, isNew) {
  cur = i;
  const t = data.timers[i];
  const total = () => { $('total').textContent = 'Durée totale : ' + nice(length(t)); };
  $('editTitle').textContent = isNew ? 'Nouveau minuteur' : 'Modifier';
  $('name').value = t.name;
  $('fields').textContent = '';
  field($('fields'), 'Séries', '', t, 'sets', { min: 1, max: 99, step: 1 }, total);
  field($('fields'), 'Exercice', 'var(--work)', t, 'work', { min: 1, max: 5999, step: 5, time: 1 }, total);
  field($('fields'), 'Pause', 'var(--rest)', t, 'rest', { min: 0, max: 5999, step: 5, time: 1 }, total);
  $('more').textContent = '';
  field($('more'), 'Cycles', '', t, 'cycles', { min: 1, max: 50, step: 1 }, total);
  field($('more'), 'Pause entre cycles', 'var(--rest)', t, 'crest', { min: 0, max: 5999, step: 5, time: 1 }, total);
  field($('more'), 'Échauffe\u00adment', 'var(--warm)', t, 'warm', { min: 0, max: 5999, step: 30, time: 1 }, total);
  field($('more'), 'Retour au calme', 'var(--cool)', t, 'cool', { min: 0, max: 5999, step: 30, time: 1 }, total);
  $('adv').open = t.cycles > 1 || t.warm > 0 || t.cool > 0;
  $('folder').value = t.folder;
  $('folders').textContent = '';
  groups().forEach(([f]) => f && $('folders').append(new Option(f)));
  total(); order(); open('edit');
}
// Monter et descendre se font à l'intérieur de la séance
function neighbour(d) {
  const a = data.timers;
  let i = cur + d;
  while (a[i] && a[i].folder !== a[cur].folder) i += d;
  return a[i] ? i : -1;
}
function order() { $('up').disabled = neighbour(-1) < 0; $('down').disabled = neighbour(1) < 0; }
function move(d) {
  const a = data.timers, i = neighbour(d);
  [a[cur], a[i]] = [a[i], a[cur]];
  cur = i; save(); order();
}
$('folder').oninput = e => { data.timers[cur].folder = e.target.value.trim(); save(); order(); };
$('folder').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
$('send').onclick = () => share([data.timers[cur]]);
$('name').oninput = e => { data.timers[cur].name = e.target.value.trim() || 'Exercice'; save(); };
$('name').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
$('up').onclick = () => move(-1);
$('down').onclick = () => move(1);
$('dup').onclick = () => { data.timers.splice(cur + 1, 0, clone(data.timers[cur])); save(); back(); };
$('del').onclick = () => { const done = remove(data.timers[cur]); back(); done(); };
$('ok').onclick = back;
let tt;
function hideToast() { clearTimeout(tt); $('toast').hidden = true; }
function toast(msg, undo) {
  hideToast();
  $('tmsg').textContent = msg; $('toast').hidden = false;
  $('undo').hidden = !undo;
  $('undo').onclick = () => { undo(); hideToast(); };
  tt = setTimeout(hideToast, 6000);
}

/* ---------- Réglages ---------- */
$('toSettings').onclick = () => {
  $('sfields').textContent = '';
  field($('sfields'), 'Préparation', 'var(--prep)', data, 'prep', { min: 0, max: 300, step: 5, time: 1 });
  field($('sfields'), 'Entre exercices', 'var(--rest)', data, 'between', { min: 0, max: 5999, step: 5, time: 1 });
  $('sound').checked = data.sound; $('voice').checked = data.voice; $('bell').checked = data.bell;
  open('settings');
};
$('sound').onchange = e => { data.sound = e.target.checked; save(); };
$('voice').onchange = e => { data.voice = e.target.checked; save(); if (!data.voice) hush(); };
$('bell').onchange = e => { data.bell = e.target.checked; save(); };
$('test').onclick = () => { unlock(); signal('work'); say('Pompes, série 1'); };
$('sok').onclick = back;

/* ---------- Son, vibration, écran allumé ---------- */
let ctx, lock;
function unlock() {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  } catch {}
}
function beep(freq, dur, at = 0) {
  if (!ctx || !data.sound) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
  o.type = 'square'; o.frequency.value = freq;
  g.gain.setValueAtTime(.35, t);
  g.gain.setValueAtTime(.35, t + dur - .03);
  g.gain.linearRampToValueAtTime(0, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + dur);
}
// Cloche : plusieurs partiels qui s'éteignent lentement
function ring(at) {
  if (!ctx || !data.sound) return;
  const t = ctx.currentTime + at;
  [[620, .3, 1.6], [1240, .2, 1.1], [1870, .16, .8], [2790, .1, .5]].forEach(([f, v, d]) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = f;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + d);
  });
}
function signal(type) {
  if (data.bell) { ring(0); if (type !== 'work') ring(.35); }
  else beep(type === 'work' ? 1320 : 520, .5);
}
const hush = () => { try { speechSynthesis.cancel(); } catch {} };
function say(text) {
  if (!data.voice || !('speechSynthesis' in window)) return;
  try {
    hush();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'fr-FR';
    speechSynthesis.speak(u);
  } catch {}
}
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };
async function awake(on) {
  try {
    if (!on) { const l = lock; lock = null; if (l) await l.release(); return; }
    if (lock && !lock.released) return;
    const l = await navigator.wakeLock.request('screen');
    if (run && !run.paused && !run.done) lock = l; else l.release();
  } catch {}
}

/* ---------- Lecture : une suite d'étapes, calée sur l'horloge ---------- */
let run = null, loop;
const STEP = (type, dur, t, set, cycle) => ({ type, dur, name: t.name, set, sets: t.sets, cycle, cycles: t.cycles });
function body(t) {
  const out = [];
  const push = (type, dur, set, cycle) => dur > 0 && out.push(STEP(type, dur, t, set, cycle));
  push('warm', t.warm, 1, 1);
  for (let c = 1; c <= t.cycles; c++) {
    for (let s = 1; s <= t.sets; s++) {
      push('work', t.work, s, c);
      if (s < t.sets) push('rest', t.rest, s + 1, c);
    }
    if (c < t.cycles) push('rest', t.crest, 1, c + 1);
  }
  push('cool', t.cool, t.sets, t.cycles);
  return out;
}
const steps = timers => timers.flatMap((t, n) => {
  const d = n ? data.between : data.prep;
  return [...(d > 0 ? [STEP(n ? 'rest' : 'prep', d, t, 1, 1)] : []), ...body(t)];
});
const label = (s, sep = '/') => s.name + (s.type === 'cool' || s.type === 'warm' ? '' :
  (s.sets > 1 ? `, série ${s.set}${sep ? sep + s.sets : ''}` : '') + (s.cycles > 1 ? `, cycle ${s.cycle}${sep ? sep + s.cycles : ''}` : ''));
const PHASE = { prep: 'Prépare-toi', warm: 'Échauffement', work: 'Exercice', rest: 'Pause', cool: 'Retour au calme' };
function start(timers) {
  unlock();
  run = { timers: clone(timers) };
  open('play'); begin();
}
function begin() {
  run = { timers: run.timers, steps: steps(run.timers), i: 0, paused: false, done: false, sec: -1 };
  run.end = Date.now() + run.steps[0].dur * 1000;
  clearInterval(loop); loop = setInterval(tick, 100);
  awake(true); enter(true); tick();
}
function stop() { clearInterval(loop); hush(); run = null; awake(false); }

function enter(sound) {
  const s = run.steps[run.i], n = run.steps.slice(run.i + 1).find(x => x.type === 'work');
  $('play').className = s.type;
  $('phase').textContent = PHASE[s.type];
  $('exo').textContent = label(s);
  $('next').textContent = s.type !== 'work' ? '' : !n ? 'Dernière série' : n.name === s.name && (n.set > s.set || n.cycle > s.cycle) ? '' : 'Ensuite : ' + n.name;
  $('live').textContent = $('phase').textContent + ', ' + $('exo').textContent;
  run.sec = -1;
  if (!sound) return;
  say(s.type === 'work' ? label(s, '') : s.type === 'prep' ? 'Prépare-toi. ' + s.name : PHASE[s.type]);
  if (s.type !== 'prep') { signal(s.type); buzz(s.type === 'work' ? 500 : [200, 100, 200]); }
}
// Nom du dernier exercice fait, étape en cours comprise
const lastWork = () => (run.steps.slice(0, run.i + 1).reverse().find(x => x.type === 'work') || {}).name;
function tick() {
  if (!run || run.done) return;
  const now = Date.now();
  if (!run.paused) {
    let moved = false;
    while (now >= run.end) {
      if (run.i === run.steps.length - 1) return finish();
      run.i++; run.end += run.steps[run.i].dur * 1000; moved = true;
    }
    if (moved) enter(true);
  }
  const s = run.steps[run.i];
  const ms = run.paused ? run.left : run.end - now;
  const sec = Math.min(s.dur, Math.ceil(ms / 1000));
  $('level').style.transform = `scaleY(${Math.max(0, Math.min(1, ms / 1000 / s.dur))})`;
  if (sec !== run.sec) {
    if (!run.paused && sec <= 3 && sec < s.dur) { beep(880, .12); buzz(60); }
    // Annonce le prochain exercice un peu avant la fin de l'étape
    const nx = run.steps[run.i + 1];
    if (!run.paused && sec === 8 && s.dur >= 15 && nx && nx.type === 'work' && lastWork() !== nx.name) say('Ensuite, ' + label(nx, ''));
    run.sec = sec;
    $('time').textContent = sec < 60 ? sec : fmt(sec);
    $('time').className = 'big' + (sec >= 60 ? ' long' : '');
    const rest = run.steps.slice(run.i + 1).reduce((a, x) => a + x.dur, sec);
    $('left').textContent = 'Reste ' + fmt(rest);
  }
  const icon = run.paused ? 'play' : 'pause';
  if ($('pp').dataset.i !== icon) {
    $('pp').dataset.i = icon;
    $('pp').innerHTML = run.paused ? PLAY : PAUSE;
    $('pp').setAttribute('aria-label', run.paused ? 'Reprendre' : 'Mettre en pause');
  }
  $('prev').hidden = $('skip').hidden = false;
}
function finish() {
  run.done = true; clearInterval(loop); awake(false);
  $('play').className = 'done';
  $('phase').textContent = ''; $('time').textContent = 'Fini'; $('time').className = 'big long';
  $('exo').textContent = 'Bien joué'; $('next').textContent = ''; $('left').textContent = '';
  $('live').textContent = 'Séance terminée';
  $('pp').dataset.i = 'redo'; $('pp').innerHTML = REDO; $('pp').setAttribute('aria-label', 'Recommencer');
  $('prev').hidden = $('skip').hidden = true;
  say('Terminé, bien joué');
  if (data.bell) { ring(0); ring(.35); ring(.7); } else { beep(880, .18); beep(1100, .18, .22); beep(1320, .6, .44); }
  buzz([200, 100, 200, 100, 500]);
}
function jump(d) {
  if (!run || run.done) return;
  unlock();
  const s = run.steps[run.i], left = run.paused ? run.left : run.end - Date.now();
  // « Précédent » relance d'abord l'étape en cours, puis recule si elle vient de commencer
  if (d < 0 && (s.dur * 1000 - left > 2000 || run.i === 0)) d = 0;
  if (run.i + d >= run.steps.length) return finish();
  run.i += d;
  run.left = run.steps[run.i].dur * 1000; run.end = Date.now() + run.left;
  enter(!run.paused); tick();
}
$('pp').onclick = () => {
  unlock();
  if (run.done) return begin();
  if (run.paused) { run.end = Date.now() + run.left; run.paused = false; awake(true); }
  else { tick(); if (run.done) return; run.left = run.end - Date.now(); run.paused = true; awake(false); hush(); }
  tick();
};
$('prev').onclick = () => jump(-1);
$('skip').onclick = () => jump(1);
$('quit').onclick = back;
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && run && !run.done) { unlock(); if (!run.paused) awake(true); tick(); }
});

if (history.state) history.replaceState(null, '');
renderList();
fromHash();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
