// Boot, camera, movement, interaction and the trips between the town and its interiors.
import { loadCareers, careers, career } from './data.js';
import { state, save } from './state.js';
import { createCharacter, heroLook } from './characters.js';
import { canvas as sheet, paint, pen, outline, hash } from './px.js';
import { buildTown, TILE } from './town.js';
import { buildRoom } from './rooms.js';
import { townsfolk, HOST } from './folk.js';
import { blocked, path, stride } from './nav.js';
import { cat } from './nature.js';
import { now as today, pretend, hourOf, hands } from './time.js';
import { initAI, warmUp } from './ai.js';
import { play } from './sound.js';
import * as ui from './ui.js';
import * as exchange from './exchange.js';
import * as city from './city.js';
import * as extras from './extras.js';
import { start as playGame } from './games.js';

const $ = s => document.querySelector(s), cv = $('#world'), g = cv.getContext('2d', { alpha: false }), p = pen(g), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let S = 3, VW = 420, VH = 260, light = sheet(1, 1), world, town, folk = [], where = 'town', mode = 'title', player, near = null, route = [], goal = null, trip = null, busy = false, time = 0, last = 0, run = false, held = false, pushUp = 0, ping = null, talkTo = null, areaName = '';
const cam = { x: 0, y: 0 }, keys = new Set(), stick = { x: 0, y: 0 }, kitty = { x: 35.6 * TILE, y: 21.4 * TILE, img: [cat(0), cat(1)] };

// Whole-number scaling keeps every pixel square and crisp.
function size() {
  const d = devicePixelRatio || 1, w = innerWidth * d, h = innerHeight * d, tall = w / h < .8; S = Math.max(1, Math.round(Math.min(w / (tall ? 215 : 470), h / 270)));
  VW = cv.width = Math.ceil(w / S); VH = cv.height = Math.ceil(h / S); cv.style.width = VW * S / d + 'px'; cv.style.height = VH * S / d + 'px'; light = sheet(VW, VH); g.imageSmoothingEnabled = false;
}
addEventListener('resize', () => { size(); aimCamera(true); });
// A phone's keyboard can leave the page pushed up after it closes, so touches miss. Put it back.
const settle = () => { scrollTo(0, 0); document.documentElement.scrollTop = document.body.scrollTop = 0; };
addEventListener('focusout', () => setTimeout(() => { if (!/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) settle(); }, 60));

// --- worlds -----------------------------------------------------------------
function setWorld(w, at) { world = w; folk = w.folk ?? []; if (w.outside) extras.scatter(w); Object.assign(player, { x: at.x, y: at.y, moving: false }); near = goal = null; route = []; keys.clear(); held = false; aimCamera(true); }
const makeRoom = id => id === 'city' ? city.build() : id === 'exchange' ? buildRoom('exchange', null, null, exchange.crew()) : id === 'hall' ? buildRoom('hall', null, createCharacter(HOST.look)) : buildRoom(career(id).env, career(id), createCharacter(career(id).rep.look));
async function fade(title, color, swap) {
  if (busy) return; busy = true; keys.clear(); const c = $('#curtain'); c.innerHTML = title ? `<p style="--c:${color}">${ui.esc(title)}</p>` : ''; c.className = 'shut'; await wait(calm ? 40 : 260);
  try { swap(); } finally { await wait(calm ? 40 : title ? 520 : 120); c.className = 'open'; busy = false; }
}
const PLACES = { hall: 'Careers Hall', exchange: 'The Stock Exchange', city: 'Ferry to S&P City' };
const enter = async id => { if (id === 'city') { if (busy) return; busy = true; try { await city.load(); } catch { ui.toast('The ferry is late. Check your connection and try again'); return; } finally { busy = false; } } return fade(PLACES[id] ?? career(id).place, career(id)?.color ?? (id === 'city' ? '#4a6fc0' : '#d9684a'), () => { play(id === 'city' ? 'horn' : 'door'); where = id; if (career(id)) warmUp(id); if (id === 'exchange') exchange.refresh(); const room = makeRoom(id); setWorld(room, room.spawn); player.dir = 'up'; ui.hud(where); }); };
city.setTaxi((s, name) => fade('Taxi to ' + name, '#ffc84a', () => { play('travel'); Object.assign(player, { x: s.x, y: s.y + (s.kind === 'district' ? 6 : 0), dir: 'up' }); route = []; goal = trip = null; aimCamera(true); }));
addEventListener('exchange-closed', () => { if (where === 'city') city.refresh(); });
const leave = () => fade(where === 'city' ? 'Ferry to Capital City' : '', where === 'city' ? '#4a6fc0' : '', () => { play(where === 'city' ? 'horn' : 'door'); const d = town.doors[where]; where = 'town'; setWorld(town, d); player.dir = 'down'; ui.hud(where); });

const game = {
  previewHero(h) { const old = player; player = createCharacter(heroLook(h)); if (old) Object.assign(player, { x: old.x, y: old.y, dir: old.dir }); },
  start() { document.activeElement?.blur?.(); settle(); setTimeout(settle, 400); mode = 'walk'; document.body.classList.add('playing'); cv.focus({ preventScroll: true }); if (!state.welcomed) { state.welcomed = true; save(); ui.toast(matchMedia('(hover:none)').matches ? 'Tap a building to walk to its door' : 'Walk with the arrow keys. Press E at a door'); } },
  editHero() { game.endTalk(); mode = 'title'; document.body.classList.remove('playing'); ui.title(); },
  // Walks there, the long way round if the player is indoors.
  async travel(id) { if (career(id)) warmUp(id);
    if (busy || mode === 'title') return; game.endTalk(); if (id === 'town') { if (world.id !== 'town') await leave(); return; } if (id === where && id === 'city') return city.finder(); if (id === where) { const r = world.spots.find(s => s.kind === 'rep' || s.kind === 'host' || s.tab === 'trade'); if (r) go(r); return; }
    if (world.id !== 'town') await leave(); const door = world.spots.find(s => s.kind === 'door' && s.id === id); if (!door) return; if (calm) return enter(id); trip = door; go(door);
  },
  endTalk() { if (mode === 'talk') mode = 'walk'; if (talkTo) { talkTo.talking = talkTo.thinking = false; talkTo = null; } document.body.classList.remove('talking'); ui.closeBox(); cv.focus({ preventScroll: true }); },
  mentor(s) { if (talkTo) { talkTo.talking = s === 'talk'; talkTo.thinking = s === 'think'; } },
  get where() { return where; }, townMap: () => town,
  // Where the player is on the map outside. Indoors that is the door of the building.
  here() { const w = world.outside ? world : town, at = world.outside ? player : town.doors[where] ?? town.spawn; return { x: at.x, y: at.y, w: w.w, h: w.h }; }
};
function talk(who, open) {
  mode = 'talk'; document.body.classList.add('talking'); route = []; goal = trip = null; keys.clear(); talkTo = who ?? null;
  if (who) { const dx = who.x - player.x, dy = who.y - player.y; player.dir = Math.abs(dx) > Math.abs(dy) * 1.2 ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; who.dir = { up: 'down', down: 'up', left: 'right', right: 'left' }[player.dir]; }
  open();
}
function interact(s) {
  if (busy || mode !== 'walk' || ui.isOpen()) return; route = []; goal = null; trip = null; const c = career(where); if (s.kind !== 'door' && s.kind !== 'exit') play('open');
  if (s.kind === 'door') enter(s.id); else if (s.kind === 'exit') leave();
  else if (s.kind === 'rep') talk(world.rep, () => ui.openChat(c));
  else if (s.kind === 'host') talk(world.rep, () => ui.hostTalk(HOST));
  else if (s.kind === 'folk') talk(s.f, () => s.staff ? exchange.staffTalk(s.f.who, game.endTalk) : ui.folkTalk(s.f.who));
  else if (s.kind === 'exchange') exchange.open(s.tab);
  else if (s.kind === 'co') talk(null, () => city.visit(s.co, game.endTalk)); else if (s.kind === 'district') talk(null, () => city.district(s.id, game.endTalk)); else if (s.kind === 'seesaw') talk(null, () => city.statue(game.endTalk));
  else if (s.kind === 'finder') city.finder(); else if (s.kind === 'market') exchange.open('market'); else if (s.kind === 'game') playGame(s.id); else if (s.kind === 'penny') talk(null, () => extras.pickUp(world, s, game.endTalk)); else if (s.kind === 'fountain') talk(null, () => extras.fountain(game.endTalk)); else if (s.kind === 'duck') talk(null, () => extras.duck(game.endTalk));
  else if (s.kind === 'cat') { play('purr'); ui.toast('The cat leans into your hand'); }
  else if (s.kind === 'sign') talk(null, () => ui.signTalk(s.id)); else if (s.kind === 'note') talk(null, () => ui.noteTalk(c, s.i)); else if (s.kind === 'view') talk(null, () => ui.viewTalk());
  else if (s.kind === 'trial') ui.trialPanel(c); else if (s.kind === 'compare') ui.comparePanel(); else if (s.kind === 'profiles') ui.profilesMenu();
}
const spotsNow = () => world.outside ? [...world.spots, ...folk.map(f => ({ kind: 'folk', f, label: f.who.name, x: f.x, y: f.y + 3, r: 25, ax: f.x, ay: f.y, hit: [f.x - 11, f.y - 31, 22, 34] })), ...(world.id !== 'town' ? [] : [{ kind: 'cat', label: 'Pet the cat', x: kitty.x, y: kitty.y + 2, r: 18, hit: [kitty.x - 11, kitty.y - 15, 22, 17] }])] : world.spots;
function go(s) { if (mode !== 'walk' || busy) return; const d = Math.hypot(player.x - s.x, player.y - s.y); if (d < (s.kind === 'door' ? 8 : 12)) return interact(s); goal = s; route = path(world, player, s) ?? []; if (!route.length) goal = trip = null; }

// --- input --------------------------------------------------------------------
const toWorld = e => { const k = VW / (parseFloat(cv.style.width) || innerWidth); return { x: e.clientX * k + Math.round(cam.x), y: e.clientY * k + Math.round(cam.y) }; };
const hitAt = q => spotsNow().filter(s => s.hit && q.x >= s.hit[0] && q.x <= s.hit[0] + s.hit[2] && q.y >= s.hit[1] && q.y <= s.hit[1] + s.hit[3]).sort((a, b) => (a.kind === 'door') - (b.kind === 'door') || b.y - a.y)[0];
cv.addEventListener('pointerdown', e => { if (mode !== 'walk' || busy) return; trip = null; const q = toWorld(e), s = hitAt(q); if (s) return go(s); goal = null; route = path(world, player, q) ?? []; ping = { ...(route.at(-1) ?? q), t: 1 }; held = true; mouse = { clientX: e.clientX, clientY: e.clientY }; });
addEventListener('pointermove', e => { if (e.target === cv && mode === 'walk') cv.style.cursor = hitAt(toWorld(e)) ? 'pointer' : 'crosshair'; mouse = { clientX: e.clientX, clientY: e.clientY }; if (e.pointerType === 'mouse' && e.target === cv && mode === 'walk' && !busy && !player.moving && !ui.isOpen()) face(toWorld(e)); });
// The cursor aims: standing still, the player turns to it; with the button held, they keep walking toward it.
let mouse = null;
const face = q => { const x = q.x - player.x, y = q.y - (player.y - 14); if (Math.hypot(x, y) > 10) player.dir = Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up'; };
function follow() { if (!held || !mouse || goal || keys.size || (time * 8 | 0) === last) return; last = time * 8 | 0; const q = toWorld(mouse); route = Math.hypot(q.x - player.x, q.y - player.y) > 10 ? path(world, player, q) ?? [] : []; }
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { held = false; });
const MOVE = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
addEventListener('keydown', e => {
  run = e.shiftKey; if (mode !== 'walk' || busy || ui.isOpen() || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey) return;
  if (MOVE[e.code]) { keys.add(e.code); route = []; goal = trip = null; e.preventDefault(); }
  if ((e.code === 'KeyE' || ((e.code === 'Enter' || e.code === 'Space') && e.target.tagName !== 'BUTTON')) && near && !e.repeat) { e.preventDefault(); interact(near); }
  if (e.code === 'KeyM') ui.mapPanel(); if (e.code === 'KeyQ' || e.code === 'Escape') { e.stopImmediatePropagation(); ui.menuPanel(); }
});
addEventListener('keyup', e => { run = e.shiftKey; keys.delete(e.code); }); addEventListener('blur', () => { keys.clear(); held = false; });
const pad = $('#stick'), knob = pad.firstElementChild, tilt = e => { const r = pad.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, d = Math.hypot(x, y), m = r.width / 2 - 12, k = d > m ? m / d : 1; stick.x = d < 10 ? 0 : x / Math.max(d, m); stick.y = d < 10 ? 0 : y / Math.max(d, m); knob.style.transform = `translate(${x * k}px,${y * k}px)`; route = []; goal = trip = null; };
const release = () => { finger = null; stick.x = stick.y = 0; knob.style.transform = ''; };
// Fingers use touch events: phones cancel pointer events too easily, for long presses and page gestures.
let finger = null; const mine = e => [...e.changedTouches].find(t => t.identifier === finger);
pad.addEventListener('touchstart', e => { e.preventDefault(); if (finger !== null && [...e.touches].some(t => t.identifier === finger)) return; const t = e.changedTouches[0]; finger = t.identifier; tilt(t); }, { passive: false });
pad.addEventListener('touchmove', e => { e.preventDefault(); const t = mine(e); if (t) tilt(t); }, { passive: false });
for (const n of ['touchend', 'touchcancel']) pad.addEventListener(n, e => { if (mine(e)) release(); });
pad.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') return; pad.setPointerCapture(e.pointerId); tilt(e); }); pad.addEventListener('pointermove', e => { if (e.pointerType !== 'touch' && pad.hasPointerCapture(e.pointerId)) tilt(e); });
for (const n of ['pointerup', 'pointercancel']) pad.addEventListener(n, e => { if (e.pointerType !== 'touch') release(); });
addEventListener('blur', release); document.addEventListener('visibilitychange', release); pad.addEventListener('contextmenu', e => e.preventDefault());
// Some phones claim to have a mouse, so the first real touch also switches the touch controls on.
const touchy = () => document.documentElement.classList.add('touch'); if (matchMedia('(hover:none)').matches) touchy(); addEventListener('touchstart', touchy, { passive: true, once: true });
$('#act').onclick = () => near && interact(near);

// --- movement ---------------------------------------------------------------------
function walk(dt) {
  if (!busy && !ui.isOpen()) follow();
  let dx = stick.x, dy = stick.y; for (const k of keys) { dx += MOVE[k][0]; dy += MOVE[k][1]; } if (ui.isOpen() || busy) { dx = dy = 0; } const free = !!(dx || dy);
  if (!free && !ui.isOpen() && !busy && route.length) { dx = route[0].x - player.x; dy = route[0].y - player.y; if (Math.hypot(dx, dy) < .1) { route.shift(); if (!route.length && goal) return interact(goal); dx = dy = 0; if (route.length) { dx = route[0].x - player.x; dy = route[0].y - player.y; } } }
  const d = Math.hypot(dx, dy); player.moving = d > 0;
  if (d) {
    const pace = (trip ? 2.1 : run ? 1.6 : 1) * (free ? Math.min(1, Math.max(.45, d)) : 1) * 88 * dt, s = route.length && !free ? Math.min(pace, d) : pace, mx = dx / d * s, my = dy / d * s, ox = player.x, oy = player.y;
    if (!free) stride(world, player, mx, my);
    else { if (!blocked(world, player.x + mx, player.y)) player.x += mx; else if (!my) for (const n of [-1, 1]) if (!blocked(world, player.x + mx, player.y + n * 5)) { player.y += n * s * .7; break; }
    if (!blocked(world, player.x, player.y + my)) player.y += my; else if (!mx) for (const n of [-1, 1]) if (!blocked(world, player.x + n * 5, player.y + my)) { player.x += n * s * .7; break; } }
    const gone = Math.hypot(player.x - ox, player.y - oy); if (!free && gone < s * .1) { route = []; goal = trip = null; } const b = Math.floor(player.step / 18); player.step += Math.max(gone, .2); if (Math.floor(player.step / 18) !== b) play('step');
    player.dir = Math.abs(dx) > Math.abs(dy) * 1.05 ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
  }
  near = null; let best = 1e9; for (const s of spotsNow()) { const q = Math.hypot(player.x - s.x, player.y - s.y); if (q < s.r && q - (s.kind === 'folk' ? 4 : 0) < best) { best = q; near = s; } }
  // Walk straight into a doorway to use it, like stepping through.
  if (free && dy < 0 && near?.kind === 'door' && near.id !== 'city' && Math.abs(player.x - near.x) < 9 && player.dir === 'up') { pushUp += dt; if (pushUp > .12) { pushUp = 0; interact(near); } } else pushUp = 0;
  if (world.inside && player.y > world.frame.h + 9 && free) leave();
}

// --- camera -------------------------------------------------------------------------
function aimCamera(snap, dt = 0) {
  if (!world) return; let x = player.x - VW / 2, y = player.y - 14 - VH / 2;
  if (mode === 'title') { const tall = VW / VH < .8; x = 38.5 * TILE - VW / 2 + (tall ? 0 : VW * .16) + Math.sin(time * .12) * (calm ? 0 : 26); y = (tall ? 27 : 14.6) * TILE - VH / 2; }
  const box = mode === 'talk' ? ($('#box').offsetHeight || 0) * VH / innerHeight : 0;
  if (world.inside) { x = world.w <= VW - 12 ? (world.w - VW) / 2 : clamp(x, -10, world.w - VW + 10); y = world.h <= VH - 20 ? (world.h - VH) / 2 : clamp(y, -20, world.h - VH + 20); } else { x = clamp(x, 0, world.w - VW); y = clamp(y, 0, world.h - VH); }
  if (box) { const who = talkTo ?? player, top = Math.min(who.y, player.y) - 34, room = VH - box - 10; y = Math.max(y, Math.min(top - 14, Math.max(who.y, player.y) + 6 - room)); if (Math.max(who.y, player.y) + 8 - y > room) y = Math.max(who.y, player.y) + 8 - room; }
  const k = snap || calm ? 1 : 1 - Math.exp(-dt * (mode === 'title' ? 2 : 9)); cam.x += (x - cam.x) * k; cam.y += (y - cam.y) * k;
}

// --- drawing ---------------------------------------------------------------------------
const glow = {}, halo = (r, c) => glow[r + c] ??= (() => { const s = sheet(r * 2, r * 2), q = s.getContext('2d'), a = q.createRadialGradient(r, r, 0, r, r, r); a.addColorStop(0, c); a.addColorStop(.35, c + 'b0'); a.addColorStop(1, c + '00'); q.fillStyle = a; q.fillRect(0, 0, r * 2, r * 2); return s; })();
const SKY = [[0, 74, 80, 158], [5, 80, 86, 164], [6.5, 236, 186, 178], [8, 255, 255, 255], [16.8, 255, 255, 255], [18.4, 246, 184, 150], [20, 100, 98, 178], [24, 74, 80, 158]];
const ambient = h => { const i = SKY.findIndex(k => k[0] > h), a = SKY[i - 1], b = SKY[i], t = (h - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(n => a[n] + (b[n] - a[n]) * t); };
const bubble = outline(paint(13, 12, q => { q(1, 0, 11, 8, '#fffaf0'); q(0, 1, 13, 6, '#fffaf0'); q(4, 8, 3, 1, '#fffaf0'); q(4, 9, 2, 1, '#fffaf0'); for (const x of [3, 6, 9]) q(x, 3, 1, 2, '#6d4bc0'); }));
const MARK = { note: outline(paint(9, 10, q => { q(0, 0, 9, 10, '#fffaf0'); q(6, 0, 3, 3, '#e8dcc0'); for (const y of [2, 4, 6]) q(2, y + 1, y === 2 ? 3 : 5, 1, '#a08cc0'); })), trial: outline(paint(9, 11, q => { q(1, 0, 7, 2, '#ffd15c'); q(0, 1, 2, 3, '#ffd15c'); q(7, 1, 2, 4, '#ffd15c'); q(4, 4, 4, 2, '#ffd15c'); q(3, 5, 3, 3, '#ffd15c'); q(3, 9, 3, 2, '#ffd15c'); })), star: outline(paint(9, 9, q => { q(4, 0, 1, 9, '#ffc84a'); q(0, 3, 9, 2, '#ffc84a'); q(2, 2, 5, 5, '#ffc84a'); q(1, 7, 2, 2, '#ffc84a'); q(6, 7, 2, 2, '#ffc84a'); })), job: outline(paint(11, 9, q => { q(0, 2, 11, 7, '#b08be8'); q(3, 0, 5, 1, '#b08be8'); q(3, 0, 1, 2, '#b08be8'); q(7, 0, 1, 2, '#b08be8'); q(5, 4, 1, 2, '#fff1c4'); })) };
function draw(dt) {
  const cx = Math.round(cam.x), cy = Math.round(cam.y); g.setTransform(1, 0, 0, 1, 0, 0); p(0, 0, VW, VH, world.inside ? '#17112a' : '#2f6e8a');
  if (world.inside) { for (let y = -cy % 8 - 8; y < VH; y += 8) for (let x = ((y + cy) >> 3) % 2 * 8 - 16 - cx % 16; x < VW; x += 16) p(x, y, 2, 1, '#1e1736'); }
  g.translate(-cx, -cy);
  if (world.inside) { const { w, h, gap } = world.frame; p(-14, -14, w + 32, h + gap + 24, '#0f0a1e'); p(-18, -18, w + 36, h + gap + 22, '#2c2246'); p(-18, -18, w + 36, 1, '#3d3160'); p(-4, 40, 4, h - 36, '#4a3d70'); p(w, 40, 4, h - 36, '#4a3d70'); p(-4, h, w / 2 - 10, 5, '#4a3d70'); p(w / 2 + 14, h, w / 2 - 10, 5, '#4a3d70'); p(w / 2 - 18, h, 4, gap, '#4a3d70'); p(w / 2 + 14, h, 4, gap, '#4a3d70'); }
  const sx = Math.max(0, cx), sy = Math.max(0, cy), sw = Math.min(world.ground.width, cx + VW) - sx, sh = Math.min(world.ground.height, cy + VH) - sy; if (sw > 0 && sh > 0) g.drawImage(world.ground, sx, sy, sw, sh, sx, sy, sw, sh);
  if (world.inside) { for (const c of world.clocks) hands(p, c, today()); const a = ambient(hourOf(today())); g.globalAlpha = (a[0] - 74) / 181; for (const v of world.views) g.drawImage(...v); g.globalAlpha = 1; if (a[0] < 250) { g.globalCompositeOperation = 'multiply'; for (const [x, y, w, h] of world.panes) p(x, y, w, h, `rgb(${a.map(Math.round)})`); g.globalCompositeOperation = 'source-over'; } }
  if (world.id === 'exchange') exchange.boards(p, time, calm);
  if (world.id === 'city') for (let v = Math.floor(cy / 40); v * 40 < cy + VH; v++) for (let u = Math.floor(cx / 52); u * 52 < cx + VW; u++) { const q = (time * .22 + hash(u, v, 1)) % 1, a = Math.floor(time * .22 + hash(u, v, 1)), x = u * 52 + hash(u, v, a) * 46 | 0, y = v * 40 + hash(v, u, a) * 36 | 0; if (q < .5 && world.wet(x, y) && world.wet(x + 6, y)) p(x, y, q < .12 || q > .38 ? 3 : 6, 1, '#cdeef4'); }
  if (world.id === 'town') for (let i = 0; i < 40; i++) { const q = (time * .22 + i * .37) % 1, a = Math.floor(time * .22 + i * .37), x = (i * 131 + a * 57) % world.w, y = 47.6 * TILE + (i * 71 + a * 31) % (8 * TILE); if (q < .5 && world.wet(x, y) && world.wet(x + 6, y)) p(x | 0, y | 0, q < .12 || q > .38 ? 3 : 6, 1, '#cdeef4'); }
  if (ping) { ping.t -= dt * 2.4; if (ping.t <= 0) ping = null; else { const r = 3 + (1 - ping.t) * 5 | 0, x = ping.x | 0, y = ping.y - 2 | 0; for (const [a, b] of [[-r, 0], [r, 0], [0, -r >> 1], [0, r >> 1]]) p(x + a - 1, y + b, 3, 1, '#fff'); } }
  const list = []; for (const t of world.things) { const y = t.bob && !calm ? t.y + Math.round(Math.sin(time * 1.4 + t.x)) : t.y; if (t.x < cx + VW && t.x + (t.w ?? t.img.width) > cx && t.y < cy + VH && t.y + (t.h ?? t.img.height) + 2 > cy) list.push({ b: t.base, img: t.frames ? t.frames[Math.floor(time * t.rate) % t.frames.length] : t.img, x: t.x, y }); }
  const ppl = mode === 'title' ? [] : [player]; if (world.rep) ppl.push(world.rep); if (world.people) ppl.push(...world.people); if (world.outside) { ppl.push(...folk); } if (world.id === 'town') { const k = kitty.img[Math.floor(time * 1.6) % 2]; list.push({ b: kitty.y, img: k, x: kitty.x - 9, y: kitty.y - k.height, s: 6 }); }
  if (world.street) list.push(...world.street(time, { x: cx, y: cy, w: VW, h: VH }, calm, player));
  for (const c of ppl) { const im = c.sprite(time), x = Math.round(c.x - im.width / 2), y = Math.round(c.y - im.height + 1); list.push({ b: c.y, img: im, x, y, s: 7 }); }
  list.sort((a, b) => a.b - b.b); g.fillStyle = 'rgba(30,18,52,.28)';
  for (const o of list) { if (o.s) { g.fillStyle = 'rgba(30,18,52,.28)'; const m = Math.round(o.x + o.img.width / 2), y = Math.round(o.y + o.img.height) - 3; g.fillRect(m - o.s, y, o.s * 2, 3); g.fillRect(m - o.s + 2, y - 1, o.s * 2 - 4, 5); } g.drawImage(o.img, o.x, o.y); }
  if (world.outside) { for (const c of world.clocks) hands(p, c, today()); shine(cx, cy); }
  if (world.outside) { extras.glints(p, world, time); world.overlay?.(p, time, { x: cx, y: cy, w: VW, h: VH }, calm); }
  const bob = calm ? 0 : Math.round(Math.sin(time * 3.2) * 1.4);
  if (mode === 'walk') { for (const c of ppl) if (c !== player && Math.hypot(c.x - player.x, c.y - player.y) < (world.people?.length ? 90 : world.inside ? 400 : 120)) g.drawImage(bubble, Math.round(c.x) - 3, Math.round(c.y) - 45 + bob); for (const s of world.spots) if (s.mark) g.drawImage(MARK[s.mark], Math.round(s.mx) - 5, Math.round(s.my) + (s === near ? -bob : bob)); }
  if (talkTo?.thinking) { const x = Math.round(talkTo.x) - 7, y = Math.round(talkTo.y) - 40; for (let i = 0; i < 3; i++) p(x + i * 5, y + (Math.floor(time * 5) % 3 === i ? -2 : 0), 3, 3, '#fffaf0'); }
  g.setTransform(1, 0, 0, 1, 0, 0); if (mode === 'talk') { g.fillStyle = 'rgba(20,12,42,.3)'; g.fillRect(0, 0, VW, VH); }
  extras.sky(p, VW, VH, dt, calm);
}
function shine(cx, cy) {
  const a = ambient(hourOf(today())), dim = 1 - (a[0] + a[1] + a[2]) / 765; if (dim < .02) return; const q = light.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.fillStyle = `rgb(${a.map(Math.round)})`; q.fillRect(0, 0, VW, VH); q.globalCompositeOperation = 'lighter'; q.globalAlpha = Math.min(1, dim * 1.7);
  for (const l of world.lights) { if (l.glow) { const t = l.glow; if (t.art && t.x < cx + VW && t.x + t.w > cx && t.y < cy + VH && t.y + t.h > cy) q.drawImage(t.art.glow, t.x - cx, t.y - cy); } else if (l.rect) { const [x, y, w, h] = l.rect; if (x < cx + VW && x + w > cx && y < cy + VH && y + h > cy) { q.fillStyle = '#ffdca0'; q.fillRect(x - cx, y - cy, w, h); } } else if (Math.abs(l.x - cx - VW / 2) < VW / 2 + l.r && Math.abs(l.y - cy - VH / 2) < VH / 2 + l.r + 30) q.drawImage(halo(l.r, l.c), l.x - cx - l.r, l.y - cy - l.r + 10); }
  q.globalAlpha = 1; g.globalCompositeOperation = 'multiply'; g.drawImage(light, cx, cy); g.globalCompositeOperation = 'source-over';
  if (dim > .35) for (let i = 0; i < 26; i++) { const x = (i * 173 % world.w) + Math.sin(time * .5 + i) * 18 | 0, y = (i * 97 * (world.id === 'town' ? 1 : 5) % (world.id === 'town' ? 44 * TILE : world.h)) + Math.cos(time * .4 + i * 2) * 12 | 0; if (Math.sin(time * 1.7 + i * 3) > 0) p(x, y, 1, 1, '#f4ff9c'); }
}

// --- frame -----------------------------------------------------------------------------------
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']; let prev = 0, shown = '', frames = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - prev) / 1000 || 0); prev = now; if (!world || (document.hidden && frames)) return; frames++; time += dt;
  if (mode === 'walk') walk(dt); else player.moving = false; if (world.outside) for (const f of folk) f.update(dt, mode === 'title' ? { x: -99, y: -99 } : player, f === talkTo || ui.isOpen());
  if (mode === 'walk') for (const r of [world.rep, ...(world.people ?? [])]) if (r && (r === world.rep || Math.hypot(player.x - r.x, player.y - r.y) < 60)) { const dx = player.x - r.x, dy = player.y - r.y; r.dir = Math.abs(dx) > Math.abs(dy) * 1.4 ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; }
  // Find every lost penny and the cat follows you around town.
  if (world.id === 'town' && mode === 'walk' && extras.allFound()) { const dx = player.x - kitty.x, dy = player.y - kitty.y, d = Math.hypot(dx, dy); if (d > 26) { const v = Math.min(d - 24, (d > 90 ? 150 : 74) * dt); kitty.x += dx / d * v; kitty.y += dy / d * v; } }
  aimCamera(false, dt); draw(dt);
  const d = today(), h = d.getHours(), clock = `${DAYS[d.getDay()]} ${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`, place = world.area(player.x, player.y); if (clock + place !== shown) { shown = clock + place; ui.clock(clock, h < 6 || h >= 19, place); if (place !== areaName && mode === 'walk' && (world.outside || world.people?.length) && areaName) ui.areaCard(place); areaName = place; }
  const act = $('#act'), show = near && mode === 'walk' && !ui.isOpen() && !busy; act.hidden = !show; if (show) { const s = near, t = s.kind === 'door' && s.id !== 'city' ? 'Enter ' + s.label : s.kind === 'rep' || s.kind === 'folk' || s.kind === 'host' ? 'Talk to ' + s.label : s.label; if (act.dataset.k !== t) { act.dataset.k = t; act.innerHTML = `<kbd>E</kbd>${ui.esc(t)}`; } }
  const w = $('#going'), on = !!(trip && route.length && mode === 'walk'); w.hidden = !on; if (on && w.dataset.k !== trip.id) { w.dataset.k = trip.id; w.textContent = `Walking to ${trip.label}`; }
  const hv = $('#hero-view'); if (hv && mode === 'title') { const q = hv.getContext('2d'), was = player.dir; player.dir = 'down'; player.moving = false; q.clearRect(0, 0, 24, 32); q.drawImage(player.sprite(time), 1, 1); player.dir = was; player.moving = false; }
}

try {
  await loadCareers(); await Promise.race([Promise.all([document.fonts.load('20px "Jersey 20"'), document.fonts.load('20px VT323')]), wait(1500)]); initAI().then(() => ui.hud(where));
  player = createCharacter(heroLook(state.hero ?? { skin: '#e0a878', hair: 'part', hairColor: '#3d2619', outfit: 'suit', coat: '#26345e' })); size(); town = buildTown(careers); town.folk = townsfolk(town); ui.initUI(game); setWorld(town, town.spawn); ui.title(); aimCamera(true); requestAnimationFrame(frame); $('#loading').remove(); freshen();
} catch (e) { console.error(e); $('#loading').innerHTML = `<p>The town couldn't load.</p><small>${ui.esc(e.message)}. Reload the page. If you opened the file directly, start the server instead (see README).</small>`; }
// Browsers keep the page for ten minutes. If a newer one is out, load it now, while the player is still on the first screen.
async function freshen() {
  const mine = +new URL(import.meta.url).searchParams.get('v'); if (!mine) return;
  try { const t = await (await fetch(location.pathname, { cache: 'reload' })).text(), v = +t.match(/main\.js\?v=(\d+)/)?.[1]; if (v > mine && mode === 'title' && performance.now() < 8000 && sessionStorage.getItem('fresh') !== String(v)) { sessionStorage.setItem('fresh', v); location.reload(); } } catch { /* offline, or the page is still going out: play on */ }
}
globalThis.__game = { game, go: k => { const s = spotsNow().find(x => x.kind === k || x.id === k); if (s) go(s); return !!s; }, get near() { return near; }, get pos() { return { x: player.x, y: player.y, where, mode }; }, get world() { return world; }, put(x, y) { player.x = x; player.y = y; route = []; }, hour: pretend, view: () => [VW, VH, S], check() { const w = world, bad = []; for (const s of w.spots) { const r = path(w, w.spawn, s), e = r?.at(-1); if (blocked(w, s.x, s.y) || !e || Math.hypot(e.x - s.x, e.y - s.y) > 3) bad.push([s.kind, s.id ?? s.i ?? s.label, s.x | 0, s.y | 0]); } return bad; } };
