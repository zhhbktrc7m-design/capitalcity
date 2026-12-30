// The town: one continuous map with streets, a plaza, a park and a lakefront. Everything stands on a 16px grid.
import { canvas, hash, dark, lite, pen } from './px.js';
import { building } from './buildings.js';
import * as N from './nature.js';
import { plant } from './garden.js';
import { ferry, booth } from './shore.js';

export const TILE = 16;
const TW = 76, TH = 56, W = TW * TILE, H = TH * TILE;
// Where each career stands: centre x and front y, in tiles. Extra careers in index.json take the spare lots.
const LOTS = { 'commercial-banking': [10, 13], 'corporate-finance': [23, 13], 'investment-banking': [54, 13], 'asset-management': [67, 13], 'private-equity-vc': [10, 34], 'risk-quant': [23, 34], 'wealth-management': [54, 34] };
const SPARE = [];
// Ground: g grass, d dirt, c cobble, w water, s sand, b boards
const RECTS = [
  ['s', 0, 44, 76, 6], ['w', 0, 48, 76, 8], ['w', 0, 47, 22, 2], ['w', 58, 46, 18, 3], ['b', 36, 45, 5, 8],
  ['w', 66, 18, 7, 6], ['w', 65, 19, 9, 4]
];
function groundAt(tx, ty) { let k = 'g'; for (const [t, x, y, w, h] of RECTS) if (tx >= x && tx < x + w && ty >= y && ty < y + h) k = t; return k; }

// Paths are curves with a changing width, so they wander like trodden ground. Each is [along x or y, from, to, centre at v, half width].
const wave = (v, a, b, s) => Math.sin(v / 92 + s) * a + Math.sin(v / 37 + s * 2.3) * b;
const PATHS = [
  ['x', 30, 1186, v => 251 + wave(v, 8, 4, 1), 20], ['x', 30, 1186, v => 587 + wave(v, 9, 4, 4), 20], ['y', 206, 240, v => 616 + wave(v, 9, 4, 2) * Math.min(1, (232 - v) / 60), 17], ['y', 590, 752, v => 616 + wave(v, 10, 4, 5) * Math.min(1, (744 - v) / 50), 18],
  ['y', 246, 590, v => 984 + wave(v, 12, 5, 3), 17], ['y', 246, 590, v => 264 + wave(v, 12, 5, 0), 17], ['x', 768, 984, v => 402 + wave(v, 7, 4, 2), 13], ['x', 160, 470, v => 408 + wave(v, 7, 4, 5), 13],
  ...[[10, 13], [23, 13], [38.5, 13], [54, 13], [67, 13], [10, 34], [23, 34], [54, 34], [67, 34]].map(([x, y]) => ['y', y * 16 + 4, y * 16 + 34, v => x * 16 + Math.sin(v / 9 + x) * 2, 11])
];
const onPath = (x, y) => PATHS.some(([k, a, b, at, half]) => { const v = k === 'x' ? x : y, u = k === 'x' ? y : x; return v >= a - 6 && v <= b + 6 && Math.abs(u - at(v)) < half + Math.sin(v / 53 + a) * 3 + (hash(v >> 2, half, 7) - .5) * 3 - (v < a ? (a - v) * 2 : v > b ? (v - b) * 2 : 0); });
// The square has rounded, uneven edges, and two garden beds inside it.
const round = (x, y, cx, cy, rx, ry, n) => Math.pow(Math.abs((x - cx) / rx), n) + Math.pow(Math.abs((y - cy) / ry), n) < 1 + Math.sin(Math.atan2(y - cy, x - cx) * 7 + cx) * .05 + (hash(x >> 2, y >> 2, 6) - .5) * .06;
const natural = (x, y) => { for (const cx of [528, 704]) if (round(x, y, cx, 480, 34, 50, 2.8)) return 'g'; if (x > 420 && x < 812 && y > 200 && y < 632 && round(x, y, 616, 416, 172, 196, 5)) return 'c'; return onPath(x, y) ? 'd' : 'g'; };

function paintGround() {
  const kinds = []; for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) kinds.push(groundAt(x, y));
  const at = (x, y) => kinds[Math.min(TH - 1, Math.max(0, y >> 4)) * TW + Math.min(TW - 1, Math.max(0, x >> 4))];
  // Edges wobble by a pixel or two so paths look trodden rather than ruled.
  const K = new Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const j = Math.round((hash(x >> 2, y >> 2, 7) - .5) * 4), k = at(x, y); K[y * W + x] = k === 'b' ? k : (v => v === 'b' ? k : v)(at(x + j, y + (hash(x >> 2, y >> 2, 9) > .5 ? j : -j))); if (K[y * W + x] === 'g') K[y * W + x] = natural(x, y); }
  const c = canvas(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data, cache = {};
  const put = (i, col) => { const v = cache[col] ??= [1, 3, 5].map(n => parseInt(col.slice(n, n + 2), 16)); d[i * 4] = v[0]; d[i * 4 + 1] = v[1]; d[i * 4 + 2] = v[2]; d[i * 4 + 3] = 255; };
  const noise = (x, y, s) => { const a = x / s, b = y / s, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, q = (m, n) => hash(i + m, j + n, s), e = t => t * t * (3 - 2 * t); return (q(0, 0) * (1 - e(u)) + q(1, 0) * e(u)) * (1 - e(v)) + (q(0, 1) * (1 - e(u)) + q(1, 1) * e(u)) * e(v); };
  const G = ['#67a052', '#6ba656', '#72ad5a'], DI = '#cdb189', ST = ['#a9a2b4', '#b3acbc', '#bcb5c3', '#a29bb0'];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, k = K[i], up = y ? K[i - W] : k, r = hash(x, y, 1); let col;
    if (k === 'g') { const n = noise(x, y, 46); col = G[n < .4 ? 0 : n < .62 ? 1 : 2]; const t = hash(x >> 2, y >> 2, 3); if (t > .93 && (x + y) % 4 === 0) col = '#86bd68'; else if (t < .05 && (x + 2 * y) % 5 === 0) col = '#569148'; if (up === 'd' || up === 'c' || up === 's') col = '#82b965'; if (y < H - 1 && (K[i + W] === 'd' || K[i + W] === 'c' || K[i + W] === 's')) col = '#4b8443'; }
    else if (k === 'd') { col = DI; if (r > .985) col = '#b3946c'; else if (r < .012) col = '#e0c9a2'; if (up === 'g') col = '#a98a64'; else if (noise(x, y, 22) > .66) col = '#d3b890'; }
    else if (k === 's') { col = noise(x, y, 26) > .55 ? '#ecca8f' : '#e6c084'; if (r > .988) col = '#cda066'; if (up === 'g') col = '#c39a62'; }
    else if (k === 'c') { const row = Math.floor(y / 9), ox = (row % 2) * 8 + Math.floor(hash(row, 1) * 5), bx = Math.floor((x + ox) / 17), lx = (x + ox) % 17, ly = y % 9; col = ST[Math.floor(hash(bx, row, 4) * 4)]; if (lx === 0 || ly === 8) col = '#8d859c'; else if (ly === 0) col = lite(col, .22); else if (hash(x >> 1, y, 5) > .97) col = dark(col, .1); }
    else if (k === 'b') { col = (x - 576) % 78 < 2 ? '#7a4a30' : y % 7 === 6 ? '#7a4a30' : y % 7 === 0 ? '#d09a62' : '#b97f4c'; }
    else { col = noise(x, y, 40) > .5 ? '#3f8fae' : '#3a86a6'; let e = 0; for (let n = 1; n < 6; n++) if (y >= n && K[i - n * W] !== 'w' && K[i - n * W] !== 'b') { e = n; break; } if (e) col = e < 3 ? '#8f6b4c' : e === 3 ? '#e4f6f4' : '#6fbccb'; else if ((x % 23 + (y >> 3) * 7) % 23 < 5 && y % 8 === 3 && hash(x >> 4, y >> 3, 6) > .6) col = '#5ba7bf'; if (y > 47 * 16 + 40 && noise(x, y, 60) > .55) col = '#347b9b'; }
    put(i, col);
  }
  g.putImageData(im, 0, 0);
  const p = pen(g); for (let n = 0; n < 260; n++) { const x = hash(n, 11) * W | 0, y = hash(n, 12) * H | 0; if (K[y * W + x] === 'g') { const f = ['#fff3c4', '#ff9dbb', '#ffffff', '#ffd15c'][n % 4]; p(x, y - 1, 1, 3, f); p(x - 1, y, 3, 1, f); p(x, y, 1, 1, '#e8963c'); } }
  return { c, kinds, lawn: Uint8Array.from(K, k => k === 'g') };
}

let cached;
export function buildTown(careers) {
  const { c: ground, kinds, lawn } = cached ??= paintGround(), things = [], solids = [], spots = [], lights = [], clocks = [], doors = {};
  const add = (img, cx, by, o = {}) => { const t = { img, x: Math.round(cx - img.width / 2), y: Math.round(by - img.height), base: by + (o.lift ?? 0), ...o }; things.push(t); if (o.solid) { const [w, h] = o.solid; solids.push({ x: cx - w / 2, y: by - h, w, h }); } return t; };
  const house = (env, c, [tx, ty], id, name) => {
    const b = building(env, c), cx = tx * TILE, by = ty * TILE + 10, x = Math.round(cx - b.img.width / 2), y = by - b.img.height, dx = x + b.door; things.push({ img: b.img, x, y, base: by - 4 });
    solids.push({ x: x + 3, y: by - b.depth, w: b.img.width - 6, h: b.depth - 1 }); for (const [a, q, w, h] of b.lit) lights.push({ rect: [x + a, y + q, w, h] }); lights.push({ x: dx, y: by - 8, r: 42, c: '#ffcf7a' });
    if (b.clock) clocks.push({ x: x + b.clock[0], y: y + b.clock[1], r: 7 });
    doors[id] = { x: dx, y: by + 6 }; spots.push({ kind: 'door', id, label: name, x: dx, y: by + 6, r: 15, hit: [x, y, b.img.width, b.img.height] });
    if (c.id) { const sx = Math.min(x + b.img.width - 14, dx + 36); add(N.post(c.color), sx, by + 13, { solid: [8, 4] }); spots.push({ kind: 'sign', id, label: 'Read the sign', x: sx, y: by + 20, r: 17, hit: [sx - 11, by - 12, 22, 26] }); }
  };
  const free = [...SPARE]; careers.forEach(c => { const lot = LOTS[c.id] ?? free.shift(); if (lot) house(c.env, c, lot, c.id, c.short); });
  house('hall', {}, [38.5, 13], 'hall', 'Careers Hall');
  house('exchange', {}, [67, 34], 'exchange', 'The Stock Exchange');

  // The ferry to S&P City is tied up beside the pier.
  const boat = add(ferry, 734, 852, { bob: 1 }); lights.push({ x: 730, y: 808, r: 74, c: '#ffd89a' }); add(booth, 700, 752, { solid: [44, 14] }); lights.push({ x: 700, y: 728, r: 40, c: '#ffcf7a' });
  doors.city = { x: 640, y: 822 }; spots.push({ kind: 'door', id: 'city', label: 'Take the ferry to S&P City', x: 640, y: 822, r: 17, hit: [boat.x, boat.y, boat.img.width, boat.img.height] });

  // Plaza
  const game = (id, label, x, y, hit) => spots.push({ kind: 'game', id, label, x: x * TILE, y: y * TILE, r: 20, hit });
  const F = [N.fountain(0), N.fountain(1), N.fountain(2)], fx = 38.5 * TILE, fy = 23 * TILE; add(F[0], fx, fy, { frames: F, rate: 6, solid: [58, 20] }); lights.push({ x: fx, y: fy - 20, r: 40, c: '#8fd8ff' });
  spots.push({ kind: 'fountain', label: 'Toss a coin', x: fx, y: fy + 9, r: 24, hit: [fx - 31, fy - 52, 62, 52] });
  const B = N.bench(); for (const [x, y] of [[32, 18.6], [45, 18.6], [32, 25.6], [45, 25.6]]) add(B, x * TILE, y * TILE, { solid: [28, 6] });
  add(N.planter('#ff9dbb', '#ffd15c'), 34 * TILE, 35.2 * TILE, { solid: [26, 6] }); add(N.planter('#ffd15c', '#ffffff'), 43 * TILE, 35.2 * TILE, { solid: [26, 6] });
  add(N.stall('#e8695a'), 30.6 * TILE, 22.8 * TILE, { solid: [40, 12] }); add(N.stall('#3f9fb8'), 46.4 * TILE, 22.8 * TILE, { solid: [40, 12] });
  game('lemonade', 'Run the lemonade stand', 30.6, 23.4, [30.6 * TILE - 22, 22.8 * TILE - 44, 44, 44]); game('savings', 'Use the savings machine', 46.4, 23.4, [46.4 * TILE - 22, 22.8 * TILE - 44, 44, 44]);
  add(N.board('#8a5be8'), 47 * TILE, 28.6 * TILE, { solid: [34, 5] }); game('scam', 'Play Scam or safe?', 47, 29.2, [47 * TILE - 19, 28.6 * TILE - 36, 38, 36]);
  add(N.planter('#ff9dbb', '#ffffff'), 33 * TILE, 15.8 * TILE, { solid: [26, 6] }); add(N.planter('#ffd15c', '#ff9dbb'), 44 * TILE, 15.8 * TILE, { solid: [26, 6] });

  // Trees, lamps and bushes
  const greens = [N.tree('#5f9a52', 1), N.tree('#6fa650', 5), N.tree('#e88a9c', 3), N.tree('#e8a04c', 8)], P = N.pine(), P2 = N.pine('#4b8a62'), bushes = [N.bush(), N.bush('#ffffff'), N.bush('#ff9dbb'), N.bush('#ffd15c')];
  const T = (i, x, y) => add(greens[i], x * TILE, y * TILE, { solid: [10, 6] }), PI = (x, y) => add(hash(x | 0, y | 0) > .5 ? P : P2, x * TILE, y * TILE, { solid: [8, 6] }), BU = (i, x, y) => add(bushes[i], x * TILE, y * TILE, { solid: [18, 5] });
  for (let x = 1.5; x < 76; x += 2.6) { const y = 2.6 + hash(x * 10 | 0, 2) * .8; if (Math.abs(x - 38.5) > 7) (hash(x * 10 | 0, 5) > .45 ? PI(x, y) : T(hash(x * 10 | 0, 6) > .5 ? 0 : 1, x, y)); }
  for (let y = 5; y < 44; y += 2.7) { if (Math.abs(y - 15.6) > 2 && Math.abs(y - 36.6) > 2) { (hash(1, y * 10 | 0) > .5 ? PI(1.1, y) : T(0, 1.2, y)); (hash(2, y * 10 | 0) > .5 ? PI(75, y) : T(1, 74.8, y)); } }
  [[3, 21.5, 22], [2, 5.5, 25], [0, 12.6, 21.6], [1, 11, 40.5], [0, 4.6, 41.6], [2, 25.6, 42], [0, 32.9, 30.8], [2, 44, 30.8], [1, 52, 22], [3, 57.6, 21.6], [0, 63.6, 22.4], [0, 52, 41.6], [3, 61, 42], [1, 69, 41.4], [0, 32.4, 8], [1, 45, 8], [0, 16.4, 9], [3, 60.6, 9], [1, 29.6, 41.4], [2, 47.4, 42]].forEach(a => T(...a));
  [[4.6, 21], [27, 21.4], [50, 21], [73.2, 30], [15.4, 41], [57, 40.8], [20.4, 40.4], [66, 40.6], [30.6, 5.6], [47, 5.6]].forEach(a => PI(...a));
  [[0, 3.4, 19], [2, 13, 18.6], [1, 20.4, 18.8], [3, 26.4, 28], [1, 50.4, 28], [2, 58.6, 28], [2, 32, 28.8], [3, 34, 32.4], [1, 43, 28.8], [2, 45, 32.4], [0, 33.4, 41], [3, 43.6, 40.6], [1, 8, 40.2], [2, 63.6, 40]].forEach(a => BU(...a));
  const L = N.lamp(); for (const [x, y] of [[29, 17.6], [48, 17.6], [29, 34.4], [48, 34.4], [35.4, 26.4], [41.6, 26.4], [5, 17.9], [17.8, 13.8], [30.6, 13.9], [46.6, 13.9], [60, 13.8], [72.6, 17.9], [4, 38.9], [17, 38.9], [31, 39.4], [46, 39.4], [60.4, 34.6], [70, 38.9], [35.4, 43.4], [41.4, 43.4], [59.4, 23.8], [18.6, 23.8]]) { add(L, x * TILE, y * TILE, { solid: [6, 4] }); lights.push({ x: x * TILE, y: y * TILE - 33, r: 58, c: '#ffca72' }); }
  add(N.boat('#e8695a'), 30 * TILE, 51.6 * TILE, { bob: 1 }); add(N.boat('#3f9fb8'), 60 * TILE, 53 * TILE, { bob: 1 }); [[8, 46], [24, 45.4], [55, 45.6], [70, 45]].forEach(([x, y]) => add(N.rock(), x * TILE, y * TILE, { solid: [14, 5] }));
  const D = [N.duck(0), N.duck(1)]; add(D[0], 34 * TILE, 50.2 * TILE, { bob: 1, frames: D, rate: .6 }); spots.push({ kind: 'duck', label: 'Talk to the duck', x: 36.6 * TILE, y: 50.4 * TILE, r: 14, hit: [34 * TILE - 12, 50.2 * TILE - 18, 24, 20] });
  spots.push({ kind: 'view', label: 'Look at the lake', x: 38.5 * TILE, y: 52.4 * TILE, r: 18, hit: [38.5 * TILE - 20, 51.6 * TILE, 40, 20] });
  add(N.post('#ffd15c'), 41.6 * TILE, 39.6 * TILE, { solid: [8, 4] }); spots.push({ kind: 'sign', id: 'town', label: 'Read the sign', x: 41.6 * TILE, y: 39.6 * TILE + 8, r: 18, hit: [41.6 * TILE - 11, 39.6 * TILE - 24, 22, 28] });


  const wet = (x, y) => { const tx = x >> 4, ty = y >> 4; return tx < 0 || ty < 0 || tx >= TW || ty >= TH || kinds[ty * TW + tx] === 'w'; };
  // Everything green grows into the open grass that is left.
  plant({ w: W, h: H, g: ground.getContext('2d'), add, things, spots, lights, solids, seed: 7, thick: 1.3, water: wet, ponds: 1, parks: 2, solo: 13, lanterns: 34, first: { parks: [[150, 372]] }, grass: (x, y) => x >= 0 && y >= 0 && x < W && y < H && lawn[(y | 0) * W + (x | 0)] === 1 });
  const areas = [['The ferry dock', 36, 45, 9, 8], ['Town square', 28, 14, 21, 24], ['The lakefront', 0, 42, 76, 14], ['Exchange Square', 60, 26, 16, 14], ['Lily park', 60, 17, 16, 9], ['Bankside', 0, 0, 28, 20], ['Dealmakers\' Row', 49, 0, 27, 20], ['Careers Hall', 28, 0, 21, 14], ['Workshop Lane', 0, 20, 28, 22], ['Manor Green', 49, 20, 27, 22]];
  return { id: 'town', w: W, h: H, ground, things, solids, spots, lights, clocks, doors, wet, spawn: { x: 38.5 * TILE, y: 25.4 * TILE + 8 }, outside: true,
    area: (x, y) => areas.find(([, a, b, w, h]) => x >= a * 16 && x < (a + w) * 16 && y >= b * 16 && y < (b + h) * 16)?.[0] ?? 'Capital City' };
}
export { dark };
