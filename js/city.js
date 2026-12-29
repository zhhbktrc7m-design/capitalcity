// SandP City: one building for each of the 500 made-up companies, in a district for each kind of business.
// Taller buildings are bigger companies. The arrow on each roof is the last practice price change.
import { canvas, paint, outline, pen, dark, lite, hash, textWidth } from './px.js';
import * as N from './nature.js';
import { building } from './buildings.js';
import { townsfolk } from './folk.js';
import { panel, closePanel, isOpen, say, esc } from './ui.js';
import * as exchange from './exchange.js';

// [name, colour, wall colours, what it is and how it tends to behave, its fund]
export const DISTRICTS = {
  tech: ['Technology District', '#5b8df0', ['#4a6fc0', '#5a86d8', '#3f5aa0', '#6a7fc8'], 'Software, chips and gadgets. Buyers often pay high prices for each dollar of profit because they expect growth. When that growth looks slower, these shares can fall fast.', 'TKYXL'],
  money: ['Finance District', '#d9a441', ['#cdb68e', '#b89f78', '#d8c8a4', '#a08c70'], 'Banks, insurers and card companies. Banks earn a lot of their money by lending at a higher rate than they pay on savings, so interest rates matter a great deal here.', 'BNKYX'],
  health: ['Health District', '#e2607a', ['#e6dcdc', '#d8c6cc', '#cfe0e0', '#eee4d6'], 'Medicine makers, hospitals and insurers. People need care in good years and bad, so sales can be steadier. One failed drug trial can still sink a single company.', 'DRXLV'],
  shops: ['Shopping District', '#f08a4c', ['#e8965c', '#d9775a', '#e8b06a', '#c86a5a'], 'Shops, restaurants, cars and travel. People cut back on treats first when money is tight, so these companies feel a weak economy quickly.', null],
  daily: ['Everyday Goods District', '#6cb86a', ['#8cba7c', '#a8c48a', '#6fa070', '#c4cc94'], 'Food, soap and other things people buy every week. Sales barely change in bad times, and they rarely shoot up in good ones either.', null],
  work: ['Machine District', '#a0846c', ['#a58a74', '#8a7668', '#b89c80', '#94887c'], 'Factories, planes, trucks and building gear. Orders grow when other businesses feel confident enough to expand.', null],
  energy: ['Energy District', '#c0564a', ['#8a5650', '#6e5a5c', '#a06a58', '#7c6a60'], 'Oil and gas companies. Their profit follows the price of oil and gas, which no single company controls. That makes them move together.', 'OILXL'],
  power: ['Power and Water District', '#48b0b0', ['#6aa8a8', '#8abcb4', '#5a9098', '#a4c8bc'], 'Electric, gas and water companies. Their prices are often set with a government regulator, so profit tends to be steady and growth slow. Many pay dividends.', null],
  stuff: ['Materials District', '#b07a4a', ['#b48a5c', '#9c7a5a', '#c49c6c', '#8c7464'], 'Metals, chemicals, paper and concrete. These get sold to other businesses, so demand follows building and manufacturing.', null],
  homes: ['Property District', '#9a7ae0', ['#a890d8', '#c0a8d8', '#8c7cc0', '#d0bcd4'], 'Companies that own offices, flats and warehouses and collect the rent. Many pay most of their income out as dividends. They often borrow a lot, so interest rates matter.', 'LNDLD'],
  media: ['Media District', '#e070c0', ['#c870b0', '#a860b8', '#d890b8', '#8860b0'], 'Phone networks, films, games and social apps. Some earn steady monthly bills. Others depend on the next hit, or on selling adverts.', null]
};
const PLAN = [['tech', 'money', 'work'], ['health', null, 'shops'], ['daily', 'power', 'homes'], ['media', 'stuff', 'energy']], PER = 13, LOT = 56, PITCH = 132, AVE = 64, BW = PER * LOT, W = 3 * BW + 4 * AVE;
const get = async u => { const r = await fetch(u); if (!r.ok) throw new Error('missing'); return r.json(); };
const pct = v => `${v > 0 ? '+' : ''}${v.toFixed(2)}%`, usd = v => '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const worth = b => b >= 1000 ? `$${(b / 1000).toFixed(2)} trillion` : `$${b.toFixed(b < 100 ? 1 : 0)} billion`;

// --- building fronts: one painter, varied by sector, size and a number made from the ticker
const seed = s => [...s].reduce((n, c) => n * 31 + c.charCodeAt(0) | 0, 7);
function tower(c) {
  const [, color, walls] = DISTRICTS[c.sector], n = seed(c.symbol), r = k => hash(n, k), body = c.tall, H = body + 16, w = 44 + 2 * Math.floor(r(1) * 3), top = 16, wall = walls[Math.floor(r(2) * walls.length)], lit = [];
  const img = outline(paint(w, H, p => {
    const mid = w >> 1, S = c.sector;
    // roofs
    if (S === 'homes' || (S === 'daily' && r(3) > .5)) { for (let i = 0; i < 12; i++) p(Math.round((12 - i) * 1.5), top - 12 + i, w - 2 * Math.round((12 - i) * 1.5), 1, i % 4 === 3 ? dark(color, .3) : dark(color, .12)); p(w - 13, top - 13, 5, 9, dark(wall, .3)); }
    else if (S === 'money') { for (let i = 0; i < 10; i++) p(mid - i * 2 - 2, top - 10 + i, i * 4 + 4, 1, i < 2 ? '#fff6e0' : '#ece2cf'); p.disc(mid, top - 4, 3, '#ffc84a'); }
    else if (S === 'health') { p(mid - 7, top - 12, 14, 12, '#fffaf0'); p(mid - 1, top - 10, 3, 8, '#e2445c'); p(mid - 4, top - 7, 9, 3, '#e2445c'); }
    else if (S === 'tech') { p(8, top - 14, 1, 14, '#c9d3ff'); p(7, top - 15, 3, 2, '#ff6a7a'); p(w - 18, top - 5, 10, 5, dark(wall, .3)); p(w - 16, top - 9, 5, 4, dark(wall, .15)); }
    else if (S === 'media') { p.disc(mid + 6, top - 7, 6, '#f4eefc', 5); p.disc(mid + 7, top - 7, 4, dark(wall, .1), 3); p(mid + 5, top - 3, 2, 3, '#6a5a80'); p(8, top - 12, 1, 12, '#e4d8f4'); p(6, top - 9, 5, 1, '#e4d8f4'); }
    else if (S === 'work' || S === 'stuff') { const k = r(4) > .5; for (const x of k ? [6, 16] : [w - 14, w - 24]) { p(x, top - 13, 6, 13, dark(wall, .25)); p(x, top - 13, 6, 2, '#e8dcc8'); p(x, top - 9, 6, 2, color); } }
    else if (S === 'energy') { for (let i = 0; i < 14; i++) { p(mid - (i >> 1) - 1, top - 14 + i, 1, 1, '#3c3040'); p(mid + (i >> 1) + 1, top - 14 + i, 1, 1, '#3c3040'); if (i % 4 === 3) p(mid - (i >> 1), top - 14 + i, i + 1, 1, '#3c3040'); } p(5, top - 6, 11, 6, '#d8ccc0'); }
    else if (S === 'power') { p(mid, top - 9, 2, 9, '#e8f4f0'); p(mid - 6, top - 10, 7, 2, '#f8fffc'); p(mid + 1, top - 15, 2, 6, '#f8fffc'); p(mid + 2, top - 9, 6, 2, '#f8fffc'); }
    else { for (let i = 0; i < w - 12; i += 6) { p(6 + i, top - 6, 3, 6, color); p(9 + i, top - 6, 3, 6, '#fff6e6'); } }
    // walls and windows
    p(0, top, w, body, wall); p(0, top, w, 3, lite(wall, .35)); p(0, top + 3, w, 1, dark(wall, .3)); p(w - 4, top + 4, 4, body - 4, dark(wall, .16)); if (r(5) > .55) for (let y = top + 13; y < H - 30; y += 10) p(0, y, w, 1, dark(wall, .14));
    const kind = Math.floor(r(6) * 3), ww = [5, 8, 4][kind], gap = [9, 12, 7][kind], cols = Math.floor((w - 8 + gap - ww) / gap), off = Math.round((w - (cols - 1) * gap - ww) / 2);
    for (let y = top + 7; y < H - 34; y += 10) for (let i = 0; i < cols; i++) { const x = off + i * gap, on = r(y * 7 + i) > .5; p(x, y, ww, 6, on ? '#f7d880' : '#86a8cc'); p(x, y, ww, 1, on ? '#fff3c4' : '#b8d0e8'); if (on && (y + i) % 3 === 0) lit.push([x + 1, y + 1, ww, 6]); }
    // ticker sign, door and shop windows
    const t = textWidth(c.symbol); p(2, H - 30, w - 4, 12, dark(color, .62)); p(2, H - 30, w - 4, 1, lite(color, .3)); p.text(c.symbol, mid - (t >> 1), H - 27, '#fff3d0'); lit.push([3, H - 29, w - 4, 12]);
    p(mid - 6, H - 16, 12, 16, '#fbf0d8'); p(mid - 5, H - 15, 10, 15, dark(color, .4)); p(mid + 2, H - 8, 1, 2, '#ffd15c'); for (const x of [5, w - 14]) { p(x, H - 14, 9, 9, '#a8d0e8'); p(x, H - 14, 9, 2, '#e0f0fa'); } p(0, H - 2, w, 2, dark(wall, .4)); p(mid - 7, H - 2, 14, 2, '#cfc3b2');
  }));
  return { img, lit, h: H + 2 };
}
const tile = (w, h, fn) => paint(w, h, fn);
const TILES = {
  grass: () => tile(48, 48, p => { p(0, 0, 48, 48, '#6ba656'); for (let i = 0; i < 60; i++) p(hash(i, 1) * 47 | 0, hash(i, 2) * 47 | 0, i % 3 ? 2 : 1, 1, i % 2 ? '#7ab565' : '#5c9649'); }),
  road: () => tile(48, 48, p => { p(0, 0, 48, 48, '#8f889f'); for (let i = 0; i < 40; i++) p(hash(i, 5) * 47 | 0, hash(i, 6) * 47 | 0, 1, 1, i % 2 ? '#9b94aa' : '#827b93'); }),
  pave: () => tile(48, 36, p => { for (let y = 0; y < 36; y += 9) for (let x = -8; x < 48; x += 16) { const o = y / 9 % 2 * 8, c = ['#c4bcc8', '#cbc4ce', '#bcb4c2'][Math.floor(hash(x + o + 9, y, 3) * 3)]; p(x + o, y, 16, 9, c); p(x + o, y + 8, 16, 1, '#a59cb0'); p(x + o, y, 1, 9, '#a59cb0'); } })
};
// The bull and the bear on their seesaw. The bull's end goes up on days the SandP 500 rises.
const seesaw = up => outline(paint(112, 74, p => {
  const beast = (x, y, bull) => { const c = bull ? '#e0a83c' : '#8a6248', d = dark(c, .3); p(x + 4, y + 6, 24, 13, c); p(x + 4, y + 16, 24, 3, d); for (const q of [5, 11, 20, 25]) p(x + q, y + 18, 4, 7, d); const h = bull ? x + 24 : x - 4; p(h, y, 13, 12, c); p(h + (bull ? 8 : 0), y + 6, 6, 6, lite(c, .3)); p(h + (bull ? 7 : 4), y + 3, 2, 2, '#241a38'); if (bull) { p(h - 1, y - 4, 2, 5, '#fff6e0'); p(h + 11, y - 4, 2, 5, '#fff6e0'); p(x + 1, y + 6, 3, 2, d); p(x, y + 8, 2, 7, d); } else { p(h, y - 2, 4, 4, c); p(h + 9, y - 2, 4, 4, c); p(x + 27, y + 9, 3, 3, d); } };
  p(18, 66, 76, 8, '#a39aa8'); p(18, 66, 76, 2, '#e6dedd'); for (let i = 0; i < 16; i++) p(56 - i, 48 + i, i * 2, 1, i % 5 === 4 ? '#8f8798' : '#c9c0cc'); const s = up > 0 ? 1 : up < 0 ? -1 : 0;
  for (let x = 4; x < 108; x++) { const y = 46 + Math.round((56 - x) * .16 * s); p(x, y, 1, 4, '#b06a3a'); p(x, y, 1, 1, '#e0a068'); } beast(6, 21 - 7 * -s, false); beast(72, 21 - 7 * s, true);
}));
const signBoard = (a, b, c) => outline(paint(124, 58, p => { p(18, 40, 5, 18, '#3c3a55'); p(101, 40, 5, 18, '#3c3a55'); p(0, 0, 124, 42, '#17132b'); p(0, 0, 124, 2, '#ffd368'); p(0, 40, 124, 2, '#ffd368'); p.text(a, 62 - (textWidth(a) >> 1), 6, '#ffd368'); p.text(b, 62 - (textWidth(b) >> 1), 18, c); p.text('MADE-UP COMPANIES', 62 - (textWidth('MADE-UP COMPANIES') >> 1), 30, '#9db0d8'); }));
const blimp = outline(paint(118, 46, p => { p.disc(56, 18, 54, '#d8d0ea', 17); p.disc(56, 14, 48, '#efeafa', 11); p(98, 4, 16, 9, '#e2607a'); p(98, 24, 16, 9, '#e2607a'); p(40, 34, 32, 9, '#5a4a80'); for (const x of [44, 53, 62]) p(x, 36, 6, 4, '#f7d880'); p(14, 11, 84, 14, '#17132b'); }));

const PEOPLE = [
  { name: 'Dev', look: { skin: '#a8693f', hair: 'part', hairColor: '#1d1715', coat: '#5b8df0', legs: '#33406b', shirt: '#ffffff', glasses: true }, at: [-6, 2], says: ['Taller buildings are bigger companies. Size here means every share added together at today\'s price.', 'A $20 share can belong to a bigger company than a $300 one. It depends how many shares there are.'] },
  { name: 'Nora', look: { skin: '#f0cba4', hair: 'bob', hairColor: '#8a4a2a', coat: '#e2607a', legs: '#4a3a4a', shirt: '#fff6e0', skirt: true }, at: [7, 4], says: ['See the arrows on the roofs? Green points up, red points down. That was the last trading day.', 'Walk one district and the arrows often agree. Companies in the same business get hit by the same news.'] },
  { name: 'Kofi', look: { skin: '#5e3a28', hair: 'fade', hairColor: '#17120f', coat: '#48b0b0', legs: '#2f3350', shirt: '#fff1c4', beard: true }, at: [-9, -5], says: ['A fund owns a little of lots of companies. The SPYDR fund owns some of every single building you can see.', 'So one company closing its doors barely moves it. A bad day for everyone still does.'] },
  { name: 'June', look: { skin: '#e0a878', hair: 'bun', hairColor: '#3d2619', coat: '#d9a441', legs: '#4a4f86', shirt: '#ffe9f3' }, at: [9, -6], says: ['All five hundred of these companies are made up. Some of the names are jokes about real ones.', 'The way prices jump about is realistic. The prices themselves say nothing about any real company.'] }
];

let data = null, floor = null, world = null, bySymbol = new Map(), owned = new Set();
export async function load() {
  data ??= await get('data/sandp500.json').then(j => j.stocks.map(([symbol, name, sector, , close, prev, , , , size, , story]) => ({ symbol, name, sector, close, prev, size, story })));
  refresh(); return data;
}
export async function refresh() { try { const [f, o] = await Promise.all([exchange.practiceFloor(), exchange.owned()]); floor = f; owned = o; apply(); } catch { /* the arrows show the last prices we have */ } }
const change = c => (c.close - c.prev) / c.prev * 100;
function apply() { if (!floor?.companies || !data) return; bySymbol = new Map(floor.companies.map(x => [x[0], x])); for (const c of data) { const x = bySymbol.get(c.symbol); if (x) { c.close = x[1]; c.prev = x[2]; } } world?.retune(); }
const index = () => { const s = floor?.funds?.find(f => f.symbol === 'SPYDR'); return s ? (s.close - s.prev) / s.prev * 100 : data.reduce((n, c) => n + c.size * c.close, 0) / data.reduce((n, c) => n + c.size * c.prev, 0) * 100 - 100; };

export function build() {
  if (world) return world;
  const tops = PLAN.map(row => Math.max(...row.map(s => s ? Math.ceil(data.filter(c => c.sector === s).length / PER) : 1))), H = tops.reduce((n, r) => n + r * PITCH + AVE, AVE + 40), ground = canvas(W, H), g = ground.getContext('2d'), p = pen(g), pat = {}; for (const k in TILES) pat[k] = g.createPattern(TILES[k](), 'repeat');
  const fill = (k, x, y, w, h) => { g.fillStyle = pat[k]; g.fillRect(x, y, w, h); }, things = [], solids = [], spots = [], lights = [], cos = [], zones = [], rest = [];
  const add = (img, cx, by, o = {}) => { const t = { img, x: Math.round(cx - img.width / 2), y: Math.round(by - img.height), base: by + (o.lift ?? 0), ...o }; things.push(t); if (o.solid) { const [w, h] = o.solid; solids.push({ x: cx - w / 2, y: by - h, w, h }); } return t; };
  fill('road', 0, 0, W, H); const trees = [N.tree('#5f9a52', 1), N.tree('#6fa650', 5), N.tree('#e88a9c', 3), N.pine()], lamp = N.lamp(), caps = data.map(c => c.size * c.close / 1e7), lo = Math.log(Math.min(...caps)), hi = Math.log(Math.max(...caps));
  const light = (x, y) => { add(lamp, x, y, { solid: [6, 4] }); lights.push({ x, y: y - 33, r: 54, c: '#ffca72' }); };
  let y0 = AVE + 30, plaza; PLAN.forEach((row, band) => {
    const h = tops[band] * PITCH; row.forEach((sector, col) => {
      const x0 = AVE + col * (BW + AVE); fill('pave', x0 - 14, y0 - 22, BW + 28, h + 34); p(x0 - 14, y0 - 22, BW + 28, 1, '#e6e0ea'); p(x0 - 14, y0 + h + 11, BW + 28, 1, '#7d7590');
      if (!sector) { plaza = { x: x0, y: y0, w: BW, h }; return; }
      const [name, color] = DISTRICTS[sector]; zones.push([name, x0 - 32, y0 - 32, BW + 64, h + 64, sector]);
      // The biggest companies stand on the side nearest the square.
      const l = data.filter(c => c.sector === sector).sort((a, b) => b.size * b.close - a.size * a.close), rows = Math.ceil(l.length / PER);
      for (let r = 0; r < tops[band]; r++) {
        const by = y0 + (r + 1) * PITCH - 30, from = (band === 0 ? rows - 1 - (r - (tops[band] - rows)) : r) * PER, line = from < 0 ? [] : l.slice(from, from + PER), pad = PER - line.length >> 1;
        fill('grass', x0 - 6, by - 84, BW + 12, 84 - 4); p(x0 - 6, by - 4, BW + 12, 2, '#4b8443');
        line.forEach((c, i) => {
          c.tall = 46 + Math.round((Math.log(c.size * c.close / 1e7) - lo) / (hi - lo) * 46); const cx = x0 + (i + pad) * LOT + LOT / 2, t = { x: 0, y: 0, base: by - 4, co: c, art: null, get img() { return (this.art ??= tower(c)).img; } }; c.tall = Math.max(46, Math.min(92, c.tall));
          const wide = 46 + 2 * Math.floor(hash(seed(c.symbol), 1) * 3), hgt = c.tall + 18; t.x = cx - wide / 2; t.y = by - hgt; things.push(t); solids.push({ x: t.x + 1, y: by - Math.min(hgt - 14, 84), w: wide - 2, h: Math.min(hgt - 14, 84) - 1 });
          const s = { kind: 'co', id: c.symbol, co: c, label: 'Visit ' + c.name, x: cx, y: by + 7, r: 17, hit: [t.x, t.y, wide, hgt] }; spots.push(s); cos.push({ c, t, s, cx, top: t.y, wide }); lights.push({ rect: [t.x + 3, by - 30, wide - 6, 12] });
        });
        for (let i = 0; i < PER; i++) if (i < pad || i >= pad + line.length) add(trees[Math.floor(hash(i, r, band * 9 + col) * 4)], x0 + i * LOT + LOT / 2, by - 8, { solid: [10, 6] });
        for (const i of [2, 7, 11]) light(x0 + i * LOT, by + 26);
      }
      const sx = x0 + BW / 2 + 26, sy = band === 0 ? y0 + h + 6 : y0 - 8; add(N.post(color), sx, sy, { solid: [8, 4] }); spots.push({ kind: 'district', id: sector, label: name, x: sx, y: sy + 8, r: 18, hit: [sx - 11, sy - 24, 22, 28] });
    }); y0 += h + AVE;
  });
  for (let i = 0; i < 4; i++) { const vx = i * (BW + AVE) + AVE / 2 - 1; for (let q = 10; q < H - 10; q += 26) p(vx, q, 2, 12, '#cfc8dc'); } let ry = AVE / 2; for (const t of tops) { ry += t * PITCH + AVE; if (ry < H - 20) for (let q = 10; q < W - 10; q += 26) p(q, ry + 24, 12, 2, '#cfc8dc'); }
  // The square in the middle: a park, the seesaw, a price board and the train home.
  const { x, y, w, h } = plaza, mx = x + w / 2, my = y + h / 2; fill('grass', x + 40, y + 50, 250, h - 100); fill('grass', x + w - 290, y + 50, 250, h - 100); for (const a of [x + 40, x + w - 290]) { p(a, y + 50, 250, 1, '#8cc474'); p(a, y + h - 51, 250, 2, '#4b8443'); }
  zones.push(['SandP Square', x - 32, y - 32, w + 64, h + 64, null]); const saw = add(seesaw(0), mx, my + 20, { solid: [100, 14] }), board = add(signBoard('SANDP 500', '', '#fff'), mx, y + 96, { solid: [90, 6] }); lights.push({ x: mx, y: my - 20, r: 80, c: '#ffd89a' }, { rect: [mx - 62, y + 38, 124, 42] });
  spots.push({ kind: 'seesaw', label: 'Look at the statue', x: mx, y: my + 28, r: 24, hit: [saw.x, saw.y, saw.img.width, saw.img.height] }, { kind: 'market', label: 'Read the price board', x: mx, y: y + 104, r: 24, hit: [board.x, board.y, board.img.width, board.img.height] });
  const st = building('station'), sy = y + h - 24, tx = Math.round(mx - st.img.width / 2); things.push({ img: st.img, x: tx, y: sy - st.img.height, base: sy - 4 }); solids.push({ x: tx + 3, y: sy - st.depth, w: st.img.width - 6, h: st.depth - 1 }); for (const [a, b, c, d] of st.lit) lights.push({ rect: [tx + a, sy - st.img.height + b, c, d] }); const door = { x: tx + st.door, y: sy + 8 };
  spots.push({ kind: 'exit', label: 'Take the train to Capital City', x: door.x, y: door.y, r: 17, hit: [tx, sy - st.img.height, st.img.width, st.img.height] });
  const kx = mx - 118, ky = my + 100; add(N.board('#ffd15c'), kx, ky, { solid: [34, 5] }); spots.push({ kind: 'finder', label: 'Find a company', x: kx, y: ky + 9, r: 20, hit: [kx - 19, ky - 34, 38, 36] });
  for (const [a, b, t] of [[70, 110, 0], [130, 190, 2], [230, 120, 1], [90, 300, 3], [240, 330, 2], [150, 420, 0], [70, 500, 1], [230, 520, 3]]) { add(trees[t], x + a, y + b, { solid: [10, 6] }); add(trees[(t + 1) % 4], x + w - a, y + b + 14, { solid: [10, 6] }); }
  const bench = N.bench(); for (const [a, b] of [[-70, -70], [70, -70], [-70, 84], [70, 84]]) add(bench, mx + a, my + b, { solid: [28, 6] }); for (const [a, b] of [[-60, -120], [60, -120], [-60, 40], [60, 40], [-60, 190], [60, 190]]) light(mx + a, my + b); for (const a of [-170, 170]) add(N.planter('#ff9dbb', '#ffd15c'), mx + a, my + 6, { solid: [26, 6] });
  const area = (a, b) => zones.find(z => a >= z[1] && a < z[1] + z[3] && b >= z[2] && b < z[2] + z[4])?.[0] ?? 'SandP City';
  world = { id: 'city', w: W, h: H, ground, things, solids, spots, lights, clocks: [], doors: {}, wet: () => false, spawn: { x: door.x, y: door.y + 6 }, outside: true, area, zones, cos, centre: { x: mx, y: my },
    retune() { const i = index(); saw.img = seesaw(Math.abs(i) < .05 ? 0 : i); board.img = signBoard('SANDP 500', `${i >= 0 ? 'UP' : 'DOWN'} ${Math.abs(i).toFixed(2)}%`, i >= 0 ? '#7ee0a0' : '#ff9aa8'); },
    // Roof arrows, flags on companies you own, and the airship.
    overlay(q, time, v, calm) {
      for (const o of cos) { if (o.cx < v.x - 30 || o.cx > v.x + v.w + 30 || o.top > v.y + v.h || o.top < v.y - 20) continue; const d = change(o.c), n = Math.min(6, 3 + Math.floor(Math.abs(d))), X = o.cx - 1, Y = o.top - 4, up = d >= 0; if (Math.abs(d) < .005) continue; const row = i => up ? Y - n + i : Y - i; for (let i = 0; i <= n + 1; i++) q(X - Math.min(i, n) - 1, row(i) - (up ? 1 : -1), Math.min(i, n) * 2 + 3, 1, '#17132b'); for (let i = 0; i <= n; i++) q(X - i + (i === n ? 1 : 0), row(i), i * 2 + 1 - (i === n ? 2 : 0), 1, up ? '#6fe39a' : '#ff8496'); if (owned.has(o.c.symbol)) { const fx = o.t.x + o.wide - 8; q(fx, o.top - 14, 1, 16, '#3c3040'); q(fx + 1, o.top - 14, 11, 7, '#ffd15c'); q(fx + 1, o.top - 8, 11, 1, '#c98a2a'); } }
      const bx = calm ? mx - 200 : W + 100 - (time * 16 + W * .45) % (W + 300), by = my - 190 + (calm ? 0 : Math.round(Math.sin(time * .6) * 4)); if (bx < v.x + v.w && bx + 120 > v.x) { q.g.globalAlpha = .18; q.g.fillStyle = '#1e1234'; q.g.fillRect(Math.round(bx + 14), Math.round(by + 150), 84, 8); q.g.globalAlpha = 1; q.g.drawImage(blimp, Math.round(bx), Math.round(by)); const m = floor?.movers?.up ?? [], words = m.length ? [...m.slice(0, 3), ...(floor.movers.down ?? []).slice(0, 3)] : [], k = words[Math.floor(time / 4) % words.length], s = k ? `${k.symbol} ${k.change > 0 ? '+' : ''}${k.change.toFixed(1)}%` : 'SANDP CITY'; q.text(s, Math.round(bx) + 57 - (textWidth(s) >> 1), Math.round(by) + 15, k ? k.change > 0 ? '#7ee0a0' : '#ff9aa8' : '#ffd368'); }
    } };
  world.folk = townsfolk(world, PEOPLE.map(q => ({ ...q, stops: [[mx / 16 + q.at[0], my / 16 + q.at[1]], [mx / 16 + q.at[0] * .4, my / 16 + 8], [mx / 16 + q.at[1], my / 16 - 9], [mx / 16 + q.at[0] * 1.5, my / 16 + q.at[1] + 6]] }))); world.retune(); return world;
}

// --- what the player reads
const stats = c => { const d = change(c); return `One share costs ${usd(c.close / 1e4)}. All the shares together are worth about ${worth(c.size * c.close / 1e7)}. On the last trading day it ${Math.abs(d) < .005 ? 'did not move' : `${d > 0 ? 'rose' : 'fell'} ${Math.abs(d).toFixed(2)}%`}.`; };
export function visit(c, end) { say({ name: c.name, sub: `${c.symbol}, made-up company`, color: DISTRICTS[c.sector][1], text: `${c.story} ${stats(c)}`, options: [{ label: 'See its numbers or trade', note: 'Pretend money', act: () => { end(); exchange.open('research', c.symbol); } }, { label: 'Walk on', act: end }] }); }
export function district(id, end) { const [name, color, , text, fund] = DISTRICTS[id], l = data.filter(c => c.sector === id), up = l.filter(c => c.close > c.prev).length; say({ name, sub: `${l.length} companies. ${up} rose on the last trading day.`, color, text, options: [...(fund ? [{ label: 'See the fund that holds these companies', note: fund, act: () => { end(); exchange.open('research', fund); } }] : []), { label: 'Find a company', act: () => { end(); finder(id); } }, { label: 'Walk on', act: end }] }); }
export function statue(end) { const i = index(), up = data.filter(c => c.close > c.prev).length; say({ name: 'The Bull and the Bear', color: '#d9a441', text: `A bull market is a long stretch of rising prices. A bear market is a long fall, usually 20% or more. ${i >= 0 ? 'The bull is up' : 'The bear is up'} because the SandP 500 ${i >= 0 ? 'rose' : 'fell'} ${Math.abs(i).toFixed(2)}% on the last trading day. ${up} of the 500 companies went up. One day never makes a bull or a bear market.`, options: [{ label: 'What moved most?', act: () => { end(); exchange.open('market'); } }, { label: 'Walk on', act: end }] }); }

let mini; const picture = () => mini ??= (() => { const k = 4, m = canvas(world.w / k, world.h / k), g = m.getContext('2d'); g.scale(1 / k, 1 / k); g.drawImage(world.ground, 0, 0); for (const t of [...world.things].sort((a, b) => a.base - b.base)) g.drawImage(t.img, t.x, t.y); return m.toDataURL(); })();
let taxi = null; export const setTaxi = f => { taxi = f; };
export function finder(sector = '') {
  const pins = world.zones.map(([n, x, y, w, h, s]) => `<button class="pin" data-c="${s ? 'z:' + s : 'square'}" style="--c:${s ? DISTRICTS[s][1] : '#ffd15c'};--x:${(x + w / 2) / world.w * 100}%;--y:${(y + h / 2 - 40) / world.h * 100}%"><b>${esc(n.replace(' District', ''))}</b></button>`).join('');
  panel(`<h2>SandP City map</h2><p class="lead">Take a taxi to any district or company.</p><form class="find"><input type="search" id="cq" autocomplete="off" maxlength="40" placeholder="Search 500 companies" aria-label="Search 500 companies"></form><div class="rows" id="cr" aria-live="polite"></div><div class="atlas city"><img src="${picture()}" alt="Map of SandP City">${pins}</div>`, { cls: 'wide', color: '#5b8df0' });
  const list = () => { const q = document.querySelector('#cq').value.trim().toLowerCase(), l = q || sector ? data.filter(c => (q ? c.symbol.toLowerCase().startsWith(q) || c.name.toLowerCase().includes(q) : c.sector === sector)).sort((a, b) => b.size * b.close - a.size * a.close).slice(0, 8) : []; document.querySelector('#cr').innerHTML = l.length ? l.map(c => `<button data-c="c:${c.symbol}"><span>${esc(c.name)}</span><small>${c.symbol}, ${esc(DISTRICTS[c.sector][0].replace(' District', ''))}</small><b class="${change(c) >= 0 ? 'up' : 'down'}">${pct(change(c))}</b></button>`).join('') : q ? '<p class="quiet">No company here matches that.</p>' : ''; };
  const sheet = document.querySelector('.sheet'); sheet.oninput = () => { sector = ''; list(); }; sheet.onsubmit = e => { e.preventDefault(); document.querySelector('#cr button')?.click(); }; sheet.onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; const [k, id] = b.dataset.c.split(':'), s = k === 'c' ? world.spots.find(s => s.kind === 'co' && s.id === id) : k === 'z' ? world.spots.find(s => s.kind === 'district' && s.id === id) : { x: world.centre.x, y: world.centre.y + 44, label: 'SandP Square' }; closePanel(); taxi?.(s, s.co?.name ?? s.label); }; list();
}
export const company = symbol => data?.find(c => c.symbol === symbol);
