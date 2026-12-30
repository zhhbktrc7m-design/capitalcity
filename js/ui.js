// Every window, dialogue box and chart. Talks to the world only through the "game" object passed to initUI.
import { careers, career } from './data.js';
import { state, save, topicOf, TOPICS } from './state.js';
import { ai, ask, allowance, initAI } from './ai.js';
import { play } from './sound.js';
import { HERO_OPTIONS, portrait } from './characters.js';
import { canvas } from './px.js';
import { gamesMenu, start as playGame } from './games.js';
import { jar, found } from './extras.js';
import { finder } from './city.js';

const $ = s => document.querySelector(s);
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const list = a => `<ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
const first = c => c.rep.name.startsWith('Dr.') ? 'Dr. Novak' : c.rep.name.split(' ')[0];
// Icons are small bitmaps: one string per row, # is a filled pixel.
const I = s => { const r = s.split('/'); return `<svg class="ico" viewBox="0 0 ${r[0].length} ${r.length}" aria-hidden="true" shape-rendering="crispEdges">${r.map((q, y) => [...q.matchAll(/#+/g)].map(m => `<rect x="${m.index}" y="${y}" width="${m[0].length}" height="1"/>`).join('')).join('')}</svg>`; };
export const ICON = {
  map: I('###...###/#.##.##.#/#..#.#..#/#..###..#/#..#.#..#/#..#.#..#/##.#.#.##/.###.###.'), scale: I('....#..../.#######./.#..#..#./###.#.###/###.#.###/....#..../....#..../..#####..'), menu: I('.#######./.#.....#./.#.....#./.#.....#./.#.....#./.#######./.#..#..#./.#######.'),
  book: I('.###.###./#...#...#/#.#.#.#.#/#...#...#/#.#.#.#.#/#...#...#/####.####/....#....'), star: I('....#..../...###.../#########/.#######./..#####../..#####../.##...##./.#.....#.'), job: I('...###.../...#.#.../#########/#########/####.####/#...#...#/#########/#########'),
  sound: I('...#...../..##..#../####...#./####.#.#./####.#.#./####...#./..##..#../...#.....'), mute: I('...#...../..##...../####.#.#./####..#../####..#../####.#.#./..##...../...#.....'), text: I('###....../.#......./.#..###../.#...#.../.#...#.../.#...#...'), help: I('..####.../.#....#../......#../....##.../...#...../........./...#.....'),
  person: I('...###.../...###.../...###.../.#######./.#######./.#.###.#./...#.#.../..##.##..'), close: I('#.....#/.#...#./..#.#../...#.../..#.#../.#...#./#.....#'), send: I('....#..../.....#.../......#../#########/......#../.....#.../....#....'), stop: I('######/######/######/######/######/######'), door: I('.#######./.#.....#./.#.....#./.#.....#./.#...#.#./.#.....#./.#.....#./#########'), log: I('#########/#.......#/#.#####.#/#.......#/#.###...#/#.......#/#########/..##.....')
};
// Safe mini-markdown: escape first, then allow bold, italics and lists.
const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|\W)\*([^*\n]+)\*(?=\W|$)/g, '$1<i>$2</i>');
export function rich(text) {
  return text.trim().split(/\n{2,}/).map(b => {
    const rows = b.split('\n'); let html = '', items = [], kind = '';
    const flush = () => { if (items.length) html += `<${kind}>${items.map(i => `<li>${i}</li>`).join('')}</${kind}>`; items = []; };
    let para = []; const fp = () => { if (para.length) html += `<p>${para.join('<br>')}</p>`; para = []; };
    for (const r of rows) { const m = r.match(/^\s*(?:([-*•])|(\d+)[.)])\s+(.*)/); if (m) { fp(); const k = m[1] ? 'ul' : 'ol'; if (k !== kind) flush(); kind = k; items.push(inline(m[3])); } else { flush(); para.push(inline(r.replace(/^#+\s*/, ''))); } }
    flush(); fp(); return html;
  }).join('');
}

let game, panelClose = null, lastFocus = null;
export const isOpen = () => !$('#panel').hidden;
export function panel(html, { cls = '', color = '#3f6df0', onClose } = {}) {
  const p = $('#panel'); if (p.hidden) lastFocus = document.activeElement; panelClose?.(); panelClose = onClose ?? null;
  p.hidden = false; p.className = cls; p.style.setProperty('--c', color);
  p.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" tabindex="-1">${html}<button class="x" data-do="close" aria-label="Close">${ICON.close}</button></div>`;
  p.firstElementChild.focus({ preventScroll: true }); document.body.classList.add('paneled'); if (cls === 'list') p.querySelector('.rows button')?.focus({ preventScroll: true });
}
export function closePanel() { const p = $('#panel'); if (p.hidden) return; p.hidden = true; p.innerHTML = ''; document.body.classList.remove('paneled'); const f = panelClose; panelClose = null; f?.(); lastFocus?.focus?.({ preventScroll: true }); }

// --- HUD --------------------------------------------------------------------
let whenText = '';
export function clock(t, night, place) { whenText = t; $('#clock b').textContent = t; $('#clock').classList.toggle('night', night); $('#place').textContent = place; hudLeft(); }
function hudLeft() { $('#clock small').textContent = ai.mode === 'server' ? `${ai.left ?? ai.limit} questions left` : ai.mode === 'claude' ? 'Guides ready' : 'Guides offline'; }
export function hud(where) { hudLeft(); if (where !== undefined) { $('#btn-town').hidden = where === 'town'; const b = $('#btn-town span'); if (b) b.textContent = where === 'city' ? 'Leave' : 'Outside'; } document.body.classList.toggle('plain', state.plain); }
let areaTimer; export function areaCard(name) { const a = $('#area'); a.textContent = name; a.hidden = false; a.style.animation = 'none'; void a.offsetWidth; a.style.animation = ''; clearTimeout(areaTimer); areaTimer = setTimeout(() => a.hidden = true, 1900); }
const queue = []; let showing = false;
export function toast(html) { queue.push(html); if (!showing) next(); }
function next() { const q = queue.shift(); if (!q) { showing = false; return; } showing = true; const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = q; $('#toasts').append(t); setTimeout(() => { t.classList.add('out'); setTimeout(() => { t.remove(); next(); }, 260); }, 2600); }

// --- title and hero --------------------------------------------------------
export function title() {
  const h = state.hero, fresh = !h;
  $('#title').hidden = false;
  $('#title').innerHTML = `<div class="logo"><h1><span>Capital</span> <span>City</span></h1><p>Explore seven finance careers, ask AI guides anything, and find out which one fits you. Everyone can paper trade too, with pretend money.</p></div>
  <form class="maker"><h2>${fresh ? 'Who are you?' : 'Welcome back'}</h2><div class="look"><canvas id="hero-view" width="24" height="32" aria-hidden="true"></canvas><div>
  <label for="hero-name">Name</label><input id="hero-name" maxlength="16" autocomplete="off" placeholder="Nickname" value="${esc(h?.name ?? '')}">
  ${[['outfit', 'Outfit'], ['hair', 'Hair']].map(([k, n]) => `<fieldset class="pick"><legend>${n}</legend><button type="button" class="mini" data-turn="${k}" data-by="-1" aria-label="Previous ${n.toLowerCase()}">&lt;</button><output id="${k}-name" aria-live="polite"></output><button type="button" class="mini" data-turn="${k}" data-by="1" aria-label="Next ${n.toLowerCase()}">&gt;</button></fieldset>`).join('')}</div></div>
  ${[['coat', 'Outfit colour'], ['hairColor', 'Hair colour'], ['skin', 'Skin']].map(([k, n]) => `<fieldset><legend>${n}</legend>${HERO_OPTIONS[k].map((c, i) => `<button type="button" class="dot" data-hero="${k}" data-v="${c}" style="--c:${c}" aria-label="${n} ${i + 1}"></button>`).join('')}</fieldset>`).join('')}
  <button class="go" type="submit">${fresh ? 'Move in' : 'Continue'}</button></form>`;
  // New players get a fresh random look on every load. A saved character always keeps its own.
  const any = k => { const o = HERO_OPTIONS[k], x = o[Math.floor(Math.random() * o.length)]; return Array.isArray(x) ? x[0] : x; };
  const hero = h ? { skin: '#e0a878', hair: 'part', hairColor: '#3d2619', outfit: 'jacket', coat: '#26345e', ...h } : Object.fromEntries(['skin', 'hair', 'hairColor', 'outfit', 'coat'].map(k => [k, any(k)]));
  const sync = () => { document.querySelectorAll('[data-hero]').forEach(b => b.setAttribute('aria-pressed', hero[b.dataset.hero] === b.dataset.v)); for (const k of ['outfit', 'hair']) $(`#${k}-name`).textContent = HERO_OPTIONS[k].find(o => o[0] === hero[k])?.[1] ?? hero[k]; game.previewHero(hero); };
  $('#title').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.hero) hero[b.dataset.hero] = b.dataset.v; else if (b.dataset.turn) { const k = b.dataset.turn, H = HERO_OPTIONS[k]; hero[k] = H[(H.findIndex(o => o[0] === hero[k]) + +b.dataset.by + H.length) % H.length][0]; } else return; play('tap'); sync(); };
  $('.maker').onsubmit = e => { e.preventDefault(); state.hero = { ...hero, name: $('#hero-name').value.trim() || 'Explorer' }; save(); play('open'); $('#title').hidden = true; $('#title').innerHTML = ''; hud(); game.start(); };
  sync();
}

// --- menus and map ------------------------------------------------------------
const row = (icon, label, note, attrs, color) => `<button ${attrs}${color ? ` style="--c:${color}"` : ''}>${icon ? ICON[icon] : '<i class="chip"></i>'}<span>${esc(label)}</span><small>${esc(note)}</small></button>`;
export function menuPanel() {
  play('open'); panel(`<h2>Menu</h2><div class="rows">${row('map', game.where === 'city' ? 'City map' : 'Town map', game.where === 'city' ? 'Take a taxi' : 'Walk somewhere', 'data-open="map"')}${row('scale', 'Compare careers', 'Side by side', 'data-open="compare"')}${row('book', 'Career profiles', 'All seven', 'data-open="profiles"')}${row('star', 'Money games', 'Three short ones', 'data-open="games"')}${game.where === 'city' ? row('door', 'Capital City', 'Take the ferry back', 'data-enter="town"') : row('door', 'S&P City', '500 made-up companies', 'data-enter="city"')}${row('help', 'Lost pennies', `${found()} of 12`, 'data-open="jar"')}${row(state.sound ? 'sound' : 'mute', 'Sound', state.sound ? 'On' : 'Off', 'data-open="sound"')}${row('text', 'Lettering', state.plain ? 'Plain' : 'Pixel', 'data-open="text"')}${row('person', 'Change my look', '', 'data-open="look"')}${row('help', 'How to play', '', 'data-open="help"')}</div>`, { cls: 'list', color: '#6d4bc0' });
}
const OPEN = { games: gamesMenu, jar, map: () => mapPanel(), compare: () => comparePanel(), profiles: () => profilesMenu(), help: () => helpPanel(), sound: () => { state.sound = !state.sound; save(); play('tap'); menuPanel(); $('[data-open="sound"]').focus(); }, text: () => { state.plain = !state.plain; save(); hud(); menuPanel(); $('[data-open="text"]').focus(); }, look: () => { closePanel(); game.editHero(); } };
export function profilesMenu() { panel(`<h2>Career profiles</h2><div class="rows">${careers.map(c => row('', c.short, c.place, `data-profile="${c.id}"`, c.color)).join('')}</div>`, { cls: 'list', color: '#d9684a' }); }
// "You are here": a big gold cursor whose tip is on the player, with rings around the spot. It follows for as long as the map is open.
const ARROW = ['X', 'XX', 'XoX', 'XooX', 'XoooX', 'XooooX', 'XoooooX', 'XooooooX', 'XoooooooX', 'XooooooooX', 'XoooooXXXXX', 'XooXooX', 'XoX XooX', 'XX  XooX', 'X    XooX', '     XooX', '      XX'];
export const mapView = (src, alt) => `<div class="view"><img src="${src}" alt="${alt}"><div class="here" role="img" aria-label="You are here"><i class="hit"></i><i></i><i></i><canvas width="11" height="17"></canvas><b>You are here</b></div></div>`;
export function trackHere() {
  const el = $('.here'), img = el.parentElement.querySelector('img'), g = el.querySelector('canvas').getContext('2d'); ARROW.forEach((r, y) => [...r].forEach((c, x) => { if (c !== ' ') { g.fillStyle = c === 'X' ? '#2a1c3c' : x < 2 ? '#fff0b0' : '#ffc93c'; g.fillRect(x, y, 1, 1); } })); let was = '';
  const step = () => { if (!el.isConnected) return; const p = game.here(), x = p.x / p.w * 100, now = `${x}%,${p.y / p.h * 100}%`; if (now + img.clientHeight !== was) { was = now + img.clientHeight; [el.style.left, el.style.top] = now.split(','); const v = el.parentElement; el.classList.toggle('left', p.x / p.w * v.clientWidth + 160 > v.clientWidth); el.classList.toggle('up', p.y / p.h * v.clientHeight + 84 > v.clientHeight); } requestAnimationFrame(step); };
  const show = () => { if (!el.isConnected) return; const s = $('.sheet'), a = el.getBoundingClientRect(), b = s.getBoundingClientRect(); if (a.top + 90 > b.bottom) s.scrollTop += a.top - b.top - b.height * .55; };
  step(); if (img.complete) show(); else img.onload = show;
}
let mini;
export function mapPanel() {
  if (game.where === 'city') return finder();
  const t = game.townMap(); mini ??= (() => { const m = canvas(t.w / 2, t.h / 2), g = m.getContext('2d'); g.imageSmoothingEnabled = false; g.scale(.5, .5); g.drawImage(t.ground, 0, 0); for (const o of [...t.things].sort((a, b) => a.base - b.base)) g.drawImage(o.img, o.x, o.y); return m.toDataURL(); })();
  const pin = (id, label, color) => { const d = t.doors[id]; return d ? `<button class="pin" data-enter="${id}" style="--c:${color};--x:${d.x / t.w * 100}%;--y:${d.y / t.h * 100}%"><b>${esc(label)}</b></button>` : ''; };
  panel(`<h2>Town map</h2><p class="lead">Pick a building and you'll walk there.</p><div class="atlas">${mapView(mini, 'Map of Capital City')}${careers.map(c => pin(c.id, c.short, c.color)).join('')}${pin('hall', 'Careers Hall', '#d9684a')}${pin('exchange', 'Stock Exchange', '#d9a441')}${pin('city', 'S&P City ferry', '#4a6fc0')}</div>`, { cls: 'wide', color: '#2f9e5b' }); trackHere();
}

// --- dialogue box ---------------------------------------------------------------
// One box for everyone. Scripted talk (signs, townsfolk, notes) and AI conversations share its frame.
let typing = null, mouth = null;
const faceOf = look => look ? [0, 1].map(t => portrait(look, t).toDataURL()) : null;
function openBox(html, color, cls = '') { const b = $('#box'); b.hidden = false; b.className = cls; b.style.setProperty('--c', color); b.innerHTML = html; }
export function closeBox() { talk?.ctl?.abort(); talk = null; clearInterval(typing); clearInterval(mouth); typing = null; const b = $('#box'); b.hidden = true; b.innerHTML = ''; }
function speak(on, look) { clearInterval(mouth); const im = $('#box .face'); if (!im || !look) return; const f = im.faces ??= faceOf(look); im.src = f[0]; if (on) { let n = 0; mouth = setInterval(() => { im.src = f[++n % 2]; }, 140); } }
export function say({ name, sub = '', look, color = '#6d4bc0', text, options }) {
  openBox(`<header>${look ? '<img class="face" alt="">' : ''}<div><h2>${esc(name)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div></header><p id="line" aria-hidden="true"></p><p class="sr" role="status">${esc(text)}</p><div class="rows">${options.map((o, i) => `<button data-i="${i}"><span>${esc(o.label)}</span><small>${esc(o.note ?? '')}</small></button>`).join('')}</div>`, color, 'say');
  const line = $('#line'), done = () => { clearInterval(typing); typing = null; line.textContent = text; speak(false, look); };
  // Reserve the finished height first so the box doesn't grow while the words appear.
  line.textContent = text; line.style.minHeight = line.offsetHeight + 'px'; clearInterval(typing);
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) done(); else { let n = 0; line.textContent = ''; speak(true, look); typing = setInterval(() => { n += 2; line.textContent = text.slice(0, n); if (n % 6 === 0) play('blip'); if (n >= text.length) done(); }, 28); }
  $('#box').onclick = e => { const b = e.target.closest('.rows button'); if (b) { play('tap'); options[+b.dataset.i].act(); } else if (typing) done(); };
  $('#box .rows button').focus({ preventScroll: true });
}
const bye = (label = 'Goodbye') => ({ label, act: () => game.endTalk() }), then = f => () => { game.endTalk(); f(); };
export function signTalk(id) {
  if (id === 'town') return say({ name: 'Welcome to Capital City', color: '#ffd15c', text: 'Seven buildings, seven finance careers. Go in and question the person who works there. The Careers Hall, north of the fountain, has the comparison table. The Stock Exchange, in the bottom right corner, lets you trade with pretend money. The ferry at the pier, south of the square, goes to S&P City, an island where all 500 companies have a building.', options: [{ label: 'Look at the map', act: then(mapPanel) }, bye('Walk on')] });
  const c = career(id); say({ name: c.place, sub: c.name, color: c.color, text: c.intro, options: [{ label: 'Go inside', note: c.rep.name, act: () => { game.endTalk(); game.travel(id); } }, { label: 'Career profile', note: `${c.hours.low}-${c.hours.high} hours a week`, act: then(() => profilePanel(id)) }, bye('Walk on')] });
}
export function noteTalk(c, i) { const n = c.notes[i]; say({ name: n.title, sub: `Field note ${i + 1} of 3`, color: c.color, text: n.text, options: [{ label: `Ask ${first(c)} about this`, act: () => { game.endTalk(); draft = `I found a field note called "${n.title}". Can you explain it with an example?`; game.travel(c.id); } }, bye('Put it back')] }); }
export function folkTalk(w, i = 0) { say({ name: w.name, look: w.look, color: w.look.coat, text: w.says[i], options: i < w.says.length - 1 ? [{ label: 'Next', act: () => folkTalk(w, i + 1) }] : [{ label: 'Thanks', act: () => game.endTalk() }] }); }
export function viewTalk() { say({ name: 'The lake', color: '#3f9fb8', text: 'Two boats drift past. For a moment, nobody needs anything by Friday.', options: [bye('Head back')] }); }
export function hostTalk(h) {
  say({ name: h.name, sub: 'Careers Hall host', look: h.look, color: '#d9684a', text: 'Welcome! I look after the tables. The charts on your left compare careers side by side, and the shelves on your right hold the profiles. What do you need?', options: [{ label: 'Compare careers', act: then(comparePanel) }, { label: 'Read career profiles', act: then(profilesMenu) }, bye()] });
}

// --- AI conversation ----------------------------------------------------------
let talk = null, draft = '';
const chatOf = id => (state.chats[id] ??= []);
export function openChat(c) {
  talk = { c, ctl: null };
  openBox(`<header><img class="face" alt=""><div><h2>${esc(c.rep.name)}</h2><p>${esc(c.rep.title)}, AI guide</p></div><button class="alt" id="past" aria-pressed="false">Past talk</button><button class="alt" data-profile="${c.id}">Profile</button><button class="alt" id="chat-new">Start over</button><button class="x" id="chat-x" aria-label="Say goodbye">${ICON.close}</button></header>
  <div id="log" role="log" aria-live="polite" tabindex="0"></div><div id="chips" class="rows"></div>
  <form id="say"><textarea id="q" rows="1" maxlength="1500" placeholder="Ask ${esc(first(c))} anything" aria-label="Your question"></textarea><button class="go" id="send" aria-label="Send">${ICON.send}</button></form><p id="left"></p>`, c.color, 'chat');
  $('#box').onclick = null; $('#chat-x').onclick = () => game.endTalk();
  $('#chat-new').onclick = () => { talk.ctl?.abort(); state.chats[c.id] = []; save(); past(false); drawChat(); };
  $('#past').onclick = () => { play('tap'); past(!$('#log').classList.contains('all')); };
  $('#say').onsubmit = e => { e.preventDefault(); talk.ctl ? talk.ctl.abort() : send($('#q').value); };
  $('#q').onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!talk.ctl) send($('#q').value); } if (e.key === 'Escape') game.endTalk(); if (e.key === 'ArrowUp' && !$('#q').value) { e.preventDefault(); [...document.querySelectorAll('#chips button')].at(-1)?.focus(); } };
  $('#q').oninput = e => { e.target.style.height = 'auto'; e.target.style.height = Math.min(110, e.target.scrollHeight + 4) + 'px'; };
  $('#chips').onclick = e => { const b = e.target.closest('button'); if (b) send(b.querySelector('span').textContent); };
  drawChat(); if (draft) { $('#q').value = draft; draft = ''; $('#q').oninput({ target: $('#q') }); } if (matchMedia('(hover:hover)').matches) $('#q').focus({ preventScroll: true });
  initAI().then(() => talk?.c === c && drawLeft());
}
function past(on) { $('#log').classList.toggle('all', on); $('#past').setAttribute('aria-pressed', on); toEnd(); }
const bubble = (who, html, cls = '') => { const d = document.createElement('div'); d.className = `msg ${who} ${cls}`; d.innerHTML = html; $('#log').append(d); return d; };
const toEnd = () => { const l = $('#log'); if (l) l.scrollTop = l.scrollHeight; };
function drawLeft() { if ($('#left')) $('#left').textContent = `${allowance()}. ${first(talk.c)} is an AI simulation and can be wrong.`; hudLeft(); }
function drawChat() {
  const { c } = talk, old = chatOf(c.id); $('#log').innerHTML = ''; old.forEach(m => bubble(m.role === 'user' ? 'me' : 'npc', m.role === 'user' ? `<p>${esc(m.content)}</p>` : rich(m.content)));
  bubble('npc', rich(c.rep.greeting), 'now'); $('#past').hidden = !old.length; speak(true, c.rep.look); setTimeout(() => talk && !talk.ctl && speak(false, c.rep.look), 1800);
  drawChips(); drawLeft(); $('#log').scrollTop = 0;
}
function drawChips() {
  const { c } = talk, said = new Set(chatOf(c.id).filter(m => m.role === 'user').map(m => m.content)), asked = new Set([...said].map(topicOf));
  const more = { pay: 'What does pay look like after 5, 10 and 20 years?', hiring: 'How competitive is it to get in?', ai: 'How will AI change this job?', hard: "What's the hardest part?", study: 'What should I major in?', balance: "What's the work-life balance really like?", path: 'What does the career path look like?', firms: 'How does it differ between firms?' };
  const all = [...c.starters, ...Object.entries(more).filter(([k]) => !asked.has(k)).map(([, v]) => v)].filter(q => !said.has(q));
  $('#chips').innerHTML = all.slice(0, 3).map(q => `<button type="button"><span>${esc(q)}</span></button>`).join('');
}
async function send(text) {
  text = text.trim(); if (!text || talk.ctl) return;
  const { c } = talk, me = talk, log = chatOf(c.id); $('#q').value = ''; $('#q').style.height = 'auto'; $('#chips').innerHTML = ''; document.querySelectorAll('#log .now').forEach(x => x.classList.remove('now'));
  const asked = bubble('me', `<p>${esc(text)}</p>`, 'now'), out = bubble('npc', '<span class="dots" aria-label="Thinking"><i></i><i></i><i></i></span>', 'now'); toEnd(); play('tap');
  me.ctl = new AbortController(); $('#send').innerHTML = ICON.stop; $('#send').setAttribute('aria-label', 'Stop'); game.mentor('think'); speak(false, c.rep.look);
  let soFar = '', here = () => talk === me;
  const slow = setTimeout(() => { if (here() && !soFar && me.ctl) { out.insertAdjacentHTML('beforeend', `<p class="quiet">${esc(first(c))} is ${ai.warm ? "getting ready. The first answer can take up to half a minute, then it's quicker." : 'still thinking. Hang on a moment.'}</p>`); toEnd(); } }, 5000);
  try {
    const answer = await ask(c, [...log, { role: 'user', content: text }], t => { if (!here()) return; if (!soFar) { game.mentor('talk'); speak(true, c.rep.look); } soFar = t; const l = $('#log'), stick = l.scrollHeight - l.scrollTop - l.clientHeight < 90; out.innerHTML = rich(t); if (stick) toEnd(); }, me.ctl.signal) ?? soFar;
    if (answer) { log.push({ role: 'user', content: text }, { role: 'assistant', content: answer }); if (log.length > 60) log.splice(0, log.length - 60); save(); if (here()) { out.innerHTML = rich(answer); $('#past').hidden = false; } }
    else { out.remove(); asked.remove(); }
  } catch (e) {
    if (here()) { out.className = 'msg note now'; out.innerHTML = (soFar ? rich(soFar) : '') + (e.code === 'no_ai' ? handbook(c, text) : `<p>${esc(e.message)}</p>`); if (!$('#q').value && !['no_ai', 'care'].includes(e.code)) $('#q').value = text; }
  }
  me.ctl = null; clearTimeout(slow); if (!here()) return;
  game.mentor('idle'); speak(false, c.rep.look); $('#send').innerHTML = ICON.send; $('#send').setAttribute('aria-label', 'Send'); drawChips(); drawLeft(); const l = $('#log'); if (!l.classList.contains('all')) l.scrollTop = 0; else toEnd();
}
// Shown only when no AI is connected. Labelled as a lookup, never dressed up as a conversation.
function handbook(c, q) {
  const t = topicOf(q), H = { day: c.tuesday, pay: [...c.pay.structure, ...c.pay.facts], balance: [`${c.hours.low}-${c.hours.high} hours. ${c.hours.note}`], study: [...c.majors, ...c.qualifications], skills: [...c.technical, ...c.interpersonal], hiring: c.recruiting, path: c.ladder.map(l => `${l.title} (${l.years}): ${l.does}`), hard: [c.hardest, ...c.cons], ai: [c.ai], firms: c.firms, craft: c.scenarios };
  return `<p><b>The AI mentors aren't connected on this version of the game</b>, so ${esc(first(c))} can't have a real conversation here.</p><p>Here's what the career handbook says under “${esc(TOPICS[t][0].toLowerCase())}”:</p>${list(H[t])}`;
}

// --- learning panels -------------------------------------------------------
export function trialPanel(c) {
  let i = 0, score = 0;
  const step = () => {
    const q = c.quiz[i];
    if (!q) { $('.sheet .body').innerHTML = `<p class="score">${score} of 4</p><p class="lead">${score === 4 ? "Clean sweep. You're thinking like a professional." : score === 3 ? 'Strong instincts.' : `Talk these through with ${esc(first(c))}, then try again.`}</p><div class="row"><button class="${score >= 3 ? 'alt' : 'go'}" id="again">Try again</button><button class="${score >= 3 ? 'go' : 'alt'}" data-do="close">Back to the room</button></div>`; $('#again').onclick = () => { i = score = 0; step(); }; return; }
    $('.sheet .body').innerHTML = `<p class="step">Decision ${i + 1} of 4</p><h3>${esc(q.q)}</h3><div class="opts">${q.o.map((o, k) => `<button data-k="${k}">${esc(o)}</button>`).join('')}</div><div id="why" aria-live="polite"></div>`;
    $('.opts').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const ok = +b.dataset.k === q.a; score += ok; play(ok ? 'right' : 'wrong'); document.querySelectorAll('.opts button').forEach((x, k) => { x.disabled = true; if (k === q.a) x.className = 'yes'; else if (x === b) x.className = 'no'; }); $('#why').innerHTML = `<p><b>${ok ? 'Good call.' : 'Not quite.'}</b> ${esc(q.why)}</p><button class="go">${i < 3 ? 'Next decision' : 'See result'}</button>`; $('#why button').onclick = () => { i++; step(); }; $('#why button').focus(); };
  };
  panel(`<div class="banner"><small>${esc(c.short)}</small><h2>Decision trial</h2></div><div class="body"></div>`, { cls: 'card', color: c.color }); step();
}
const money = k => k >= 1000 ? `$${(k / 1000).toFixed(k % 1000 ? 1 : 0)}M` : `$${k}K`;
const range = b => b.lo === b.hi ? `about ${money(b.lo)}` : `${money(b.lo)}-${money(b.hi)}`;
const BASIS = { base: 'base only', total: 'total pay', mixed: 'mixed base and total' };
const sources = c => `<p class="src">Sources: ${c.sources.map(s => `<a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.t)}</a>`).join(', ')}. US figures, checked December 2026.</p>`;
export function profilePanel(id) {
  const c = career(id);
  panel(`<div class="banner"><small>Career profile</small><h2>${esc(c.name)}</h2></div><p class="lead">${esc(c.focus)}</p>
  <nav class="tabs">${['Overview', 'Getting in', 'Career path', 'Pay', 'A Tuesday'].map((t, i) => `<button data-tab="${i}" aria-pressed="${!i}">${t}</button>`).join('')}</nav>
  <section class="cols"><div><h3>Start as</h3>${list(c.entry)}<h3>Hours</h3><p><b>${c.hours.low}-${c.hours.high} a week.</b> ${esc(c.hours.note)}</p></div><div><h3>Upsides</h3>${list(c.pros)}</div><div><h3>Downsides</h3>${list(c.cons)}</div><div><h3>The hardest part</h3><p>${esc(c.hardest)}</p></div></section>
  <section class="cols" hidden><div><h3>Typical qualifications</h3>${list(c.qualifications)}</div><div><h3>Useful majors</h3>${list(c.majors)}<h3>How hiring works</h3>${list(c.recruiting)}</div><div><h3>Technical skills</h3>${list(c.technical)}</div><div><h3>People skills</h3>${list(c.interpersonal)}</div></section>
  <section hidden><ol class="ladder">${c.ladder.map(l => `<li><small>${esc(l.level)}, ${esc(l.years)}</small><b>${esc(l.title)}</b><p>${esc(l.does)}</p></li>`).join('')}</ol><h3>Where people go next</h3><p>${c.exits.map(esc).join(', ')}.</p><h3>Different kinds of employer</h3>${list(c.firms)}</section>
  <section hidden><div class="bands">${c.pay.bands.map(b => `<div><small>${b.stage}</small><b>${range(b)}</b><p>${esc(b.who)}<br>${BASIS[b.basis]}</p></div>`).join('')}</div><h3>How pay is built</h3>${list(c.pay.structure)}<h3>What the numbers cover</h3>${list([...c.pay.facts, c.pay.unknown])}${sources(c)}</section>
  <section hidden><p class="lead">A realistic, illustrative day for someone early in this career.</p><ol class="day">${c.tuesday.map(t => { const m = t.match(/^([\d:]+(?: am)?) (.*)/); return `<li><b>${m[1]}</b><span>${esc(m[2])}</span></li>`; }).join('')}</ol></section>`, { cls: 'wide', color: c.color });
  const tabs = $('.tabs'); tabs.onclick = e => { const b = e.target.closest('button'); if (!b) return; play('tap'); tabs.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); document.querySelectorAll('.sheet > section').forEach((s, i) => s.hidden = i !== +b.dataset.tab); $('.sheet').scrollTop = 0; };
}

// --- comparison ------------------------------------------------------------
let picked = ['investment-banking', 'private-equity-vc', 'wealth-management', 'asset-management'], tab = 'charts', council = { q: '', out: {} }, councilCtl = null;
const AX = [50, 100, 250, 500, 1000, 2000], X = v => Math.log(Math.min(2200, Math.max(40, v)) / 40) / Math.log(2200 / 40) * 100;
const TRAITS = { competition: ['Competition to get in', 'Easier', 'Fiercest'], predictability: ['Predictable schedule', 'Chaotic', 'Steady'], people: ['Client and people time', 'Little', 'Constant'], math: ['Maths intensity', 'Light', 'Heavy'], travel: ['Travel', 'Rare', 'Frequent'] };
export function comparePanel() {
  panel(`<h2>Compare careers</h2><p class="lead">Choose two or more.</p><div class="picks">${careers.map(c => `<button data-pick="${c.id}" style="--c:${c.color}">${esc(c.short)}</button>`).join('')}</div><nav class="tabs"><button data-t="charts">Side by side</button><button data-t="council">Ask them all one question</button></nav><div class="body"></div>`, { cls: 'wide compare', color: '#1fb8a6', onClose: () => councilCtl?.abort() });
  $('.picks').onclick = e => { const id = e.target.closest('button')?.dataset.pick; if (!id || councilCtl) return; if (picked.includes(id)) { if (picked.length > 2) picked = picked.filter(p => p !== id); else return toast('Keep at least two careers selected'); } else picked = [...picked, id]; play('tap'); draw(); };
  $('.tabs').onclick = e => { const t = e.target.closest('button')?.dataset.t; if (t && !councilCtl) { tab = t; play('tap'); draw(); } };
  const draw = () => {
    document.querySelectorAll('[data-pick]').forEach(b => b.setAttribute('aria-pressed', picked.includes(b.dataset.pick))); document.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === tab));
    const cs = careers.filter(c => picked.includes(c.id)); $('.sheet .body').innerHTML = tab === 'charts' ? charts(cs) : councilView(cs);
    if (tab === 'council') bindCouncil(cs);
  };
  draw();
}
const tag = c => `<span class="tag" style="--c:${c.color}">${esc(c.short)}</span>`;
function charts(cs) {
  const stages = ['Entry', 'Mid', 'Senior'];
  return `<section><h3>Pay by career stage</h3><p>Solid bars are total pay. Striped bars are base salary, or mix base and total, so they understate the full picture. The scale stretches: each gridline is roughly double the last.</p>
  <div class="chart pay"><div class="axis"><span></span><div>${AX.map(v => `<i style="left:${X(v)}%">${money(v)}</i>`).join('')}</div></div>${stages.map(s => `<h4>${s}</h4>${cs.map(c => { const b = c.pay.bands.find(x => x.stage === s), l = X(b.lo), w = Math.max(1.6, X(b.hi) - l); return `<div class="r" tabindex="0" title="${esc(`${b.who}: ${range(b)}, ${BASIS[b.basis]}`)}">${tag(c)}<div class="track">${AX.map(v => `<u style="left:${X(v)}%"></u>`).join('')}<b class="${b.basis === 'total' ? '' : 'hatch'}" style="left:${l}%;width:${w}%;--c:${c.color}"></b><em style="${l + w > 62 ? `right:${100 - l}%` : `left:${l + w}%`}">${range(b)}</em></div><small>${esc(b.who)}, ${BASIS[b.basis]}</small></div>`; }).join('')}`).join('')}</div><p class="src">Entry means different things: PE associates usually arrive after about two years in banking. Many figures are self-reported or recruiter estimates. Open a career profile for sources.</p></section>
  <section><h3>Hours in a typical week</h3><div class="chart"><div class="axis"><span></span><div>${[40, 60, 80, 100].map(v => `<i style="left:${(v - 30) / 70 * 100}%">${v}h</i>`).join('')}</div></div>${cs.map(c => `<div class="r" tabindex="0" title="${esc(c.hours.note)}">${tag(c)}<div class="track">${[40, 60, 80, 100].map(v => `<u style="left:${(v - 30) / 70 * 100}%"></u>`).join('')}<b style="left:${(c.hours.low - 30) / 70 * 100}%;width:${(c.hours.high - c.hours.low) / 70 * 100}%;--c:${c.color}"></b><em style="${c.hours.high > 75 ? `right:${100 - (c.hours.low - 30) / 70 * 100}%` : `left:${(c.hours.high - 30) / 70 * 100}%`}">${c.hours.low}-${c.hours.high}${c.hours.high >= 90 ? '+' : ''}</em></div></div>`).join('')}</div></section>
  <section><h3>What it feels like</h3><p>Our editorial ratings out of five, to show relative differences. They aren't survey data.</p><div class="traits">${Object.entries(TRAITS).map(([k, [n, a, z]]) => `<div><h4>${n}</h4>${cs.map(c => `<div class="r">${tag(c)}<span class="five" role="img" aria-label="${c.scores[k]} of 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= c.scores[k] ? 'on' : ''}" style="--c:${c.color}"></i>`).join('')}</span></div>`).join('')}<small>${a} to ${z.toLowerCase()}</small></div>`).join('')}</div></section>
  <section><h3>Career progression</h3><div class="lanes">${cs.map(c => `<div>${tag(c)}<ol>${c.ladder.map(l => `<li><b>${esc(l.title)}</b><small>${esc(l.years)}</small></li>`).join('')}</ol></div>`).join('')}</div></section>
  <section><h3>The practical details</h3><div class="side" style="--n:${cs.length}">${cs.map(c => `<article style="--c:${c.color}"><h4>${esc(c.short)}</h4><b>Responsibilities</b><p>${esc(c.focus)}</p><b>Education</b><p>${esc(c.qualifications[0])}. Useful majors: ${esc(c.majors.slice(0, 3).join(', '))}.</p><b>Getting in</b><p>${esc(c.scoreNote.competition)}</p><b>Best thing</b><p>${esc(c.pros[0])}</p><b>Biggest catch</b><p>${esc(c.cons[0])}</p><button class="alt" data-profile="${c.id}">Full profile</button></article>`).join('')}</div></section>`;
}
const COUNCIL_Q = ['What does your Tuesday look like?', 'Who should not choose your career?', 'What does pay look like after 10 years?', 'How will AI change your job?'];
function councilView(cs) {
  return `<section><p>One question, a separate answer from each mentor. This uses ${cs.length} of your questions.</p><form id="council"><input id="cq" maxlength="400" value="${esc(council.q)}" placeholder="Ask the same thing of ${cs.length} mentors" aria-label="Question for all mentors"><button class="go">Ask all ${cs.length}</button></form><div id="cchips">${COUNCIL_Q.map(q => `<button type="button">${esc(q)}</button>`).join('')}</div><div class="side answers" style="--n:${cs.length}">${cs.map(c => `<article style="--c:${c.color}"><h4>${esc(c.rep.name)}</h4><small>${esc(c.short)}</small><div data-a="${c.id}">${council.out[c.id] ? rich(council.out[c.id]) : `<p class="quiet">Ready when you are.</p>`}</div></article>`).join('')}</div><p class="src">${esc(allowance())}. Mentors are AI simulations and can be wrong.</p></section>`;
}
function bindCouncil(cs) {
  const go = async q => {
    q = q.trim(); if (!q || councilCtl) return; council = { q, out: {} }; councilCtl = new AbortController(); const ctl = councilCtl; $('#cq').value = q; $('#council button').disabled = true; await initAI();
    await Promise.all(cs.map(async c => { const el = document.querySelector(`[data-a="${c.id}"]`); el.innerHTML = '<span class="dots"><i></i><i></i><i></i></span>'; try { const a = await ask(c, [{ role: 'user', content: q }], t => el.innerHTML = rich(t), ctl.signal); if (!a) return; council.out[c.id] = a; el.innerHTML = rich(a); } catch (e) { el.innerHTML = `<p class="quiet">${esc(e.code === 'no_ai' ? "The AI mentors aren't connected on this copy of the game. See the README to switch them on." : e.message)}</p>`; } }));
    councilCtl = null; if ($('#council')) $('#council button').disabled = false;
  };
  $('#council').onsubmit = e => { e.preventDefault(); go($('#cq').value); }; $('#cchips').onclick = e => { const b = e.target.closest('button'); if (b) go(b.textContent); }; $('#cq').onkeydown = e => e.stopPropagation();
}

// --- help -------------------------------------------------------------------
export function helpPanel() {
  panel(`<h2>How to play</h2><dl class="facts"><div><dt>Walk</dt><dd>WASD or the arrow keys, and hold Shift to run. Move the cursor to aim where you face. Click the ground to walk there, or hold the button down to keep following the cursor. On a phone, tap the ground or use the stick.</dd></div><div><dt>Interact</dt><dd>Walk up to a door, person or object and press E. Or just click it.</dd></div><div><dt>Explore</dt><dd>Each building holds one career: a guide to question, three field notes and a decision trial. The Careers Hall has comparisons.</dd></div><div><dt>S&P City</dt><dd>Take the ferry from the pier to walk among 500 made-up companies. Taller means bigger. The arrow on the roof is the last day's price change, and a gold flag means you own shares.</dd></div><div><dt>Money games</dt><dd>Try the lemonade stand, the savings machine and Scam or safe? in town, or open them from the menu. The town also hides a few surprises.</dd></div><div><dt>Shortcuts</dt><dd>M opens the map, Q opens the menu and Esc closes any window.</dd></div><div><dt>The guides</dt><dd>${ai.mode === 'off' ? "Not connected on this copy, so they can't answer yet. See the README." : `AI simulations powered by ${esc(ai.label)}. ${esc(allowance())}.`} They aren't real people, they haven't worked anywhere, and they can make mistakes. Check big decisions with a counsellor or someone in the job.</dd></div><div><dt>Townsfolk</dt><dd>The people strolling outside say fixed lines. They aren't AI.</dd></div><div><dt>Privacy</dt><dd>Your questions go to the AI provider, so leave out your full name, school, address and contact details. Your chats are saved in this browser only. <button class="link" id="wipe">Erase saved chats</button></dd></div></dl><div class="row"><button class="go" data-do="close">Play</button></div>`, { cls: 'card', color: '#3f6df0' });
  $('#wipe').onclick = e => { if (e.target.dataset.sure) { state.chats = {}; save(); e.target.textContent = 'Saved chats erased'; e.target.disabled = true; } else { e.target.dataset.sure = 1; e.target.textContent = 'Press again to erase all saved chats'; } };
}

export function initUI(g) {
  game = g;
  for (const [id, icon, label] of [['town', 'door', 'Outside'], ['map', 'map', 'Map'], ['compare', 'scale', 'Compare'], ['menu', 'menu', 'Menu']]) { const b = $('#btn-' + id); b.innerHTML = `${ICON[icon]}<span>${label}</span>`; b.setAttribute('aria-label', label); }
  $('#btn-town').onclick = () => { closePanel(); game.travel('town'); }; $('#btn-map').onclick = () => { play('open'); mapPanel(); }; $('#btn-compare').onclick = () => { play('open'); comparePanel(); }; $('#btn-menu').onclick = () => menuPanel();
  document.addEventListener('click', e => { const b = e.target.closest('[data-do],[data-open],[data-enter],[data-profile],[data-game]'); if (!b) return; const d = b.dataset; play('tap'); if (d.do === 'close') closePanel(); else if (d.game) playGame(d.game); else if (d.open) OPEN[d.open](); else if (d.enter) { closePanel(); game.travel(d.enter); } else if (d.profile) profilePanel(d.profile); });
  $('#panel').addEventListener('pointerdown', e => { if (e.target.id === 'panel') closePanel(); });
  $('#panel').addEventListener('keydown', e => { if (e.key === 'Tab') { const f = [...$('#panel').querySelectorAll('button:not([disabled]),input,textarea,select,a[href],[tabindex="0"]')].filter(x => x.offsetParent), a = f[0], z = f.at(-1); if (e.shiftKey && (document.activeElement === a || document.activeElement.classList.contains('sheet'))) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } });
  // Arrow keys move the highlight through any list of rows, as in a console menu.
  addEventListener('keydown', e => {
    const at = document.activeElement?.closest?.('.rows'); if (at && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); const b = [...at.querySelectorAll('button')], i = b.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1); if (i >= b.length && at.id === 'chips') $('#q').focus(); else b[(i + b.length) % b.length].focus(); play('blip'); }
    if (e.key === 'Escape') { if (isOpen()) closePanel(); else if (!$('#box').hidden) game.endTalk(); }
  });
  hud('town');
}
