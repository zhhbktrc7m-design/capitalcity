// S&P City: one building for each of the 500 made-up companies, in a district for each kind of business.
// Taller, finer buildings are bigger companies. The arrow on each roof is the last practice price change.
// The buildings come from hqs.js and hq.js, the traffic and people from street.js. Paths here are curves, never straight lines.
import { canvas, paint, outline, pen, dark, lite, hash, textWidth } from './px.js';
import { ROOF } from './hq.js';
import { assign, headquarters, corner, landmark } from './hqs.js';
import { plant } from './garden.js';
import { streetLife, cart, tables, small, taxi as cab } from './street.js';
import * as N from './nature.js';
import { sea, pier, beach, ferry, booth } from './shore.js';
import { townsfolk } from './folk.js';
import { panel, closePanel, isOpen, say, esc, mapView, trackHere } from './ui.js';
import * as exchange from './exchange.js';

// [name, colour, what it is and how it tends to behave, its fund]
export const DISTRICTS = {
  tech: ['Technology District', '#5b8df0', 'Software, chips and gadgets. Buyers often pay high prices for each dollar of profit because they expect growth. When that growth looks slower, these shares can fall fast.', 'TKYXL'],
  money: ['Finance District', '#d9a441', 'Banks, insurers and card companies. Banks earn a lot of their money by lending at a higher rate than they pay on savings, so interest rates matter a great deal here.', 'BNKYX'],
  health: ['Health District', '#e2607a', 'Medicine makers, hospitals and insurers. People need care in good years and bad, so sales can be steadier. One failed drug trial can still sink a single company.', 'DRXLV'],
  shops: ['Shopping District', '#f08a4c', 'Shops, restaurants, cars and travel. People cut back on treats first when money is tight, so these companies feel a weak economy quickly.', null],
  daily: ['Everyday Goods District', '#6cb86a', 'Food, soap and other things people buy every week. Sales barely change in bad times, and they rarely shoot up in good ones either.', null],
  work: ['Machine District', '#a0846c', 'Factories, planes, trucks and building gear. Orders grow when other businesses feel confident enough to expand.', null],
  energy: ['Energy District', '#c0564a', 'Oil and gas companies. Their profit follows the price of oil and gas, which no single company controls. That makes them move together.', 'OILXL'],
  power: ['Power and Water District', '#48b0b0', 'Electric, gas and water companies. Their prices are often set with a government regulator, so profit tends to be steady and growth slow. Many pay dividends.', null],
  stuff: ['Materials District', '#b07a4a', 'Metals, chemicals, paper and concrete. These get sold to other businesses, so demand follows building and manufacturing.', null],
  homes: ['Property District', '#9a7ae0', 'Companies that own offices, flats and warehouses and collect the rent. Many pay most of their income out as dividends. They often borrow a lot, so interest rates matter.', 'LNDLD'],
  media: ['Media District', '#e070c0', 'Phone networks, films, games and social apps. Some earn steady monthly bills. Others depend on the next hit, or on selling adverts.', null]
};
const PLAN = [['tech', 'money', 'work'], ['health', null, 'shops'], ['daily', 'power', 'homes'], ['media', 'stuff', 'energy']], PER = 13, PITCH = 184, AVE = 88, BW = 880, W = 3 * BW + 4 * AVE, M = 360; // M: beach and sea on every side
const get = async u => { const r = await fetch(u); if (!r.ok) throw new Error('missing'); return r.json(); };
const pct = v => `${v > 0 ? '+' : ''}${v.toFixed(2)}%`, usd = v => '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const worth = b => b >= 1000 ? `$${(b / 1000).toFixed(2)} trillion` : `$${b.toFixed(b < 100 ? 1 : 0)} billion`;

const tile = (w, h, fn) => paint(w, h, fn);
const cobble = (set, line, bw, bh) => () => tile(bw * 9, bh * 8, p => { for (let r = 0; r < 8; r++) for (let i = -1; i < 9; i++) { const x = i * bw + (r % 2) * (bw >> 1), c = set[Math.floor(hash((i + 9) % 9, r, bw) * set.length)]; for (const q of [x, x - bw * 9, x + bw * 9]) { p(q, r * bh, bw, bh, c); p(q, r * bh, bw, 1, lite(c, .22)); p(q, r * bh + bh - 1, bw, 1, line); p(q, r * bh, 1, bh, line); } } });
const TILES = {
  grass: () => tile(128, 128, p => { p(0, 0, 128, 128, '#6ba656'); for (const [n, c, r] of [[9, '#67a052', 17], [8, '#72ad5a', 14]]) for (let i = 0; i < n; i++) { const x = hash(i, r) * 128 | 0, y = hash(i, r + 1) * 128 | 0; for (const a of [-128, 0, 128]) for (const b of [-128, 0, 128]) p.disc(x + a, y + b, r, c, r * .6); } for (let i = 0; i < 230; i++) p(hash(i, 1) * 127 | 0, hash(i, 2) * 127 | 0, i % 3 ? 2 : 1, 1, i % 2 ? '#86bd68' : '#569148'); for (let i = 0; i < 6; i++) { const x = 3 + hash(i, 8) * 120 | 0, y = 3 + hash(i, 9) * 120 | 0, f = ['#fff3c4', '#ff9dbb', '#ffffff', '#ffd15c'][i % 4]; p(x, y - 1, 1, 3, f); p(x - 1, y, 3, 1, f); p(x, y, 1, 1, '#e8963c'); } }),
  road: cobble(['#a9a2b4', '#b3acbc', '#bcb5c3', '#a29bb0'], '#8d859c', 16, 9), walk: cobble(['#d8c8ac', '#cfbd9e', '#dccfb6', '#c8b490'], '#b09a78', 12, 7), square: cobble(['#c9c0cc', '#d2cad2', '#beb5c4', '#d8d0d4'], '#a39aae', 18, 9)
};
// The bull and the bear on their seesaw. The bull's end goes up on days the S&P 500 rises.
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

let designs = null, data = null, floor = null, world = null, bySymbol = new Map(), owned = new Set();
export async function load() {
  data ??= await get('data/sandp500.json').then(j => j.stocks.map(([symbol, name, sector, , close, prev, , , , size, , story]) => ({ symbol, name, sector, close, prev, size, story, cap: close * size }))); designs ??= assign(data);
  refresh(); return data;
}
export async function refresh() { try { const [f, o] = await Promise.all([exchange.practiceFloor(), exchange.owned()]); floor = f; owned = o; apply(); } catch { /* the arrows show the last prices we have */ } }
const change = c => (c.close - c.prev) / c.prev * 100;
function apply() { if (!floor?.companies || !data) return; bySymbol = new Map(floor.companies.map(x => [x[0], x])); for (const c of data) { const x = bySymbol.get(c.symbol); if (x) { c.close = x[1]; c.prev = x[2]; } } world?.retune(); }
const index = () => { const s = floor?.funds?.find(f => f.symbol === 'SPYDR'); return s ? (s.close - s.prev) / s.prev * 100 : data.reduce((n, c) => n + c.size * c.close, 0) / data.reduce((n, c) => n + c.size * c.prev, 0) * 100 - 100; };

export function build() {
  if (world) return world;
  const tops = PLAN.map(row => Math.max(...row.map(s => s ? Math.ceil(data.filter(c => c.sector === s).length / PER) : 1))), H = tops.reduce((n, r) => n + r * PITCH + AVE, AVE + 40), ground = canvas(W + 2 * M, H + 2 * M), g = ground.getContext('2d'), p = pen(g), pat = {}; g.translate(M, M); for (const k in TILES) pat[k] = g.createPattern(TILES[k](), 'repeat');
  const fill = (k, x, y, w, h) => { g.fillStyle = pat[k]; g.fillRect(x, y, w, h); }, things = [], solids = [], spots = [], lights = [], cos = [], zones = [], rest = [];
  const add = (img, cx, by, o = {}) => { const t = { img, x: Math.round(cx - img.width / 2), y: Math.round(by - img.height), base: by + (o.lift ?? 0), ...o }; things.push(t); if (o.solid) { const [w, h] = o.solid; solids.push({ x: cx - w / 2, y: by - h, w, h }); } return t; };
  // Everything below is laid out from the corner of the streets. At the end it all moves in from the edge of the map by M.
  fill('grass', -M, -M, W + 2 * M, H + 2 * M); const shore = sea(g, W, H, M), trees = [N.tree('#5f9a52', 1), N.tree('#6fa650', 5), N.tree('#e88a9c', 3), N.pine(), N.tree('#e8a04c', 8)], bushes = [N.bush(), N.bush('#ffffff'), N.bush('#ff9dbb'), N.bush('#ffd15c')], lamp = N.lamp(), caps = data.map(c => c.cap / 1e7), lo = Math.log(Math.min(...caps)), hi = Math.log(Math.max(...caps));
  const light = (x, y) => { add(lamp, x, y, { solid: [6, 4] }); lights.push({ x, y: y - 33, r: 54, c: '#ffca72' }); };
  // Every path is a curve. bend() is how far a row wanders up or down at x; the buildings on it move by the same amount, so each door still meets its path.
  // Neighbouring rows bend almost together, which leaves room between them. The street bows out below the square.
  const station = tops[0] + tops[1] - 1, bend = (x, n) => { const e = n === station ? Math.exp(-(((x - W / 2) / 170) ** 4)) : 0; return (Math.sin(x / 134 + n * .5) * 24 + Math.sin(x / 57 + n * .7) * 7) * (1 - e) + 30 * e; }, sway = (y, n) => Math.sin(y / 126 + n * 1.9) * 20 + Math.sin(y / 53 + n * 3.3) * 5, lanes = [], paths = [], thick = (v, n) => Math.sin(v / 63 + n * 5) * 3 + (hash(v >> 2, n, 7) - .5) * 3;
  const across = (n, y, a, b, half, wide, at = x => y + bend(x, n)) => { const l = { y: at, a, b, wide }; lanes.push(l); paths.push({ across: 1, k: wide ? 'road' : 'walk', a, b, at: l.y, half, n }); };
  for (let i = 0; i < 4; i++) paths.push({ k: 'road', a: 30, b: H - 34, at: v => i * (BW + AVE) + AVE / 2 + sway(v, i), half: 19, n: i + 40 });
  paths.push({ k: 'road', a: H - 95, b: H + 34, at: v => W / 2 + Math.sin(v / 40) * 3, half: 17, n: 50 });
  let y0 = AVE + 30, plaza, number = 0, spare = 0, before = 0; const doors = [], parks = []; PLAN.forEach((row, band) => {
    const h = tops[band] * PITCH, last = y0 + h - 30; across(before + tops[band] - 1, last + 33, AVE / 2 - 8, W - AVE / 2 + 8, 21, true);
    row.forEach((sector, col) => {
      const x0 = AVE + col * (BW + AVE); if (!sector) { plaza = { x: x0, y: y0, w: BW, h }; return; }
      const [name, color] = DISTRICTS[sector]; zones.push([name, x0 - 32, y0 - 32, BW + 64, h + 64, sector]); let parked = false;
      // The biggest companies are in the rows nearest the square. Each row holds a different number, in mixed order.
      const l = data.filter(c => c.sector === sector).sort((a, b) => b.cap - a.cap), R = tops[band], size = new Map();
      for (let i = 0; i < l.length; i += PER) { const g = l.slice(i, i + PER), unit = g.length * 50 / g.reduce((n, c) => n + designs.get(c.symbol).wide, 0); for (const c of g) size.set(c, Math.max(40, Math.min(78, Math.floor(unit * designs.get(c.symbol).wide)))); }
      const want = Array.from({ length: R }, (_, r) => .55 + hash(r, before, col + 31) * .9), total = want.reduce((a, b) => a + b, 0), count = want.map(v => Math.max(3, Math.min(14, Math.round(v / total * l.length))));
      for (let k = 0, left = l.length - count.reduce((a, b) => a + b, 0); left; k++) { const r = k % R, d = Math.sign(left); if (count[r] + d > 2 && count[r] + d < 15) { count[r] += d; left -= d; } }
      // The footpaths of a district climb and dip together, most in the middle rows, and every district has its own hills.
      const p1 = hash(col, band, 41) * 6.3, p2 = hash(col, band, 42) * 6.3, len = 85 + hash(col, band, 43) * 45, hill = (x, r) => r < 0 ? bend(x, before - 1) : bend(x, before + r) + (Math.sin(x / len + p1) * .7 + Math.sin(x / (len * .42) + p2) * .3) * 25 * Math.min(r + 1, R - 1 - r);
      const statue = count.indexOf(Math.min(...count)); let used = 0; const lines = []; for (let i = 0; i < R; i++) { const r = band ? i : R - 1 - i; lines[r] = l.slice(used, used += count[r]); }
      for (let r = 0; r < R; r++) {
        const by = y0 + (r + 1) * PITCH - 30, end = r === R - 1, id = before + r, rnd = (i, k) => hash(i + 1, id * 7 + col, k), base = x => Math.round(by + hill(x, r)), low = end ? 33 : 23;
        if (!end) across(id, by + 23, x0 - AVE / 2, x0 + BW + AVE / 2, 13, false, x => by + 23 + hill(x, r));
        const row = lines[r].map((c, i) => [rnd(i, 1), { c, w: size.get(c) + 2 }]).sort((a, b) => a[0] - b[0]).map(x => x[1]); let spareRoom = BW - row.reduce((n, o) => n + o.w + 5, 0);
        const slip = (o, i) => { row.splice(Math.floor(rnd(i, 2) * (row.length + 1)), 0, o); spareRoom -= o.w + 5; }; if (r === statue) slip({ statue: 1, w: 62 }, 90); if (!parked && spareRoom > 200 && (r === R - 1 || rnd(0, 23) > .4)) { parked = true; slip({ park: 1, w: 182 }, 91); }
        for (let i = 0; spareRoom > 270 + rnd(i, 3) * 160; i++) { const n = spare++; slip(n % 5 < 3 ? { shop: 1, w: 52 } : n % 5 === 3 ? { fountain: 1, w: 66 } : { shop: 1, w: 52 }, i); }
        // Neighbours stand together in clusters of one to seven. Uneven gaps between the clusters use up the room that is left.
        const groups = []; for (let i = 0; i < row.length;) { const n = 1 + Math.floor(rnd(i, 4) * 7); groups.push(row.slice(i, i + n)); i += n; }
        const gaps = Array.from({ length: groups.length + 1 }, (_, i) => (i && i < groups.length ? .22 : 0) + rnd(i, 5) ** 2.6), all = gaps.reduce((a, b) => a + b, 0); let at = x0, trail = 0;
        gaps.forEach((v, k) => {
          const gap = v / all * spareRoom, mid = at + gap / 2;
          // Wide gaps hold a footpath through to the next street, and the garden grows into the rest.
          if (gap > 40 && r && trail < 2 && rnd(k, 6) > .3) { trail++; const from = by - PITCH + 23 + hill(mid, r - 1), to = by + low + hill(mid, r), lean = (rnd(k, 7) - .5) * Math.min(40, gap - 26); paths.push({ k: 'walk', a: Math.round(from), b: Math.round(to), at: q => mid + Math.sin((q - from) / (to - from) * Math.PI * 2) * lean, half: 8, n: k + id * 3 }); }
          at += gap; const deep = rnd(k, 17), arc = (rnd(k, 18) - .5) * 2, mine = [];
          (groups[k] ?? []).forEach((o, i, all) => {
            const c = o.c, d = c && designs.get(c.symbol), wide = o.w - 2, cx = Math.round(at + o.w / 2), tall = c ? Math.max(46, Math.min(92, 46 + Math.round((Math.log(c.cap / 1e7) - lo) / (hi - lo) * 46))) : 46, room = Math.max(0, PITCH - 76 - tall + hill(cx, r) - hill(cx, r - 1)); at += o.w + 5;
            // How far back from the street: the cluster shares a depth, curves a little, and each building steps out of line.
            const back = 6 + Math.round(Math.max(0, Math.min(1, deep + arc * Math.sin((i + .5) / all.length * Math.PI) * .45 + (rnd(k * 6 + i, 19) - .5) * .6)) * room), front = base(cx) - back, n = k * 6 + i;
            if (o.statue) { add(landmark(sector), cx, front - 6, { solid: [38, 14] }); add(bushes[n % 4], cx - 20, front, { solid: [18, 5] }); add(bushes[(n + 1) % 4], cx + 20, front, { solid: [18, 5] }); return; }
            if (o.park) { parks.push([cx, base(cx) - 66]); return; }
            if (o.fountain) { const f = [N.fountain(0), N.fountain(1), N.fountain(2)]; add(f[0], cx, front - 8, { frames: f, rate: 6, solid: [58, 20] }); lights.push({ x: cx, y: front - 28, r: 34, c: '#8fd8ff' }); return; }
            if (o.shop) { const a = corner(number++), t = { x: cx - (a.img.width >> 1), y: front - a.img.height, w: a.img.width, h: a.img.height, base: front - 4, art: a, img: a.img }; things.push(t); lights.push({ glow: t }); solids.push({ x: t.x + 1, y: front - 44, w: t.w - 2, h: 43 }); mine.push([cx, front - 2, back]); return; }
            const t = { x: cx - (wide + 2 >> 1), y: front - tall - ROOF - 2, w: wide + 2, h: tall + ROOF + 2, base: front - 4, co: c, art: null, get img() { return (this.art ??= headquarters(c, d, wide, tall)).img; } }; things.push(t); solids.push({ x: t.x + 2, y: front - Math.min(tall, 80), w: wide - 2, h: Math.min(tall, 80) - 1 });
            const s = { kind: 'co', id: c.symbol, co: c, label: 'Visit ' + c.name, x: cx + d.door, y: front + 7, r: 17, hit: [t.x, front - tall, t.w, tall] }; spots.push(s); mine.push([cx + d.door, front - 2, back]); cos.push({ c, t, s, cx, top: t.y + ROOF, wide: t.w }); lights.push({ glow: t });
          });
          // Buildings set back from the street share a yard, and one winding trail leads down from it.
          const near = Math.min(...mine.map(m => m[2])), yard = x => base(x) - near + 11; if (mine.length > 1 && near > 34) { for (const [x, y] of mine) doors.push([x, y, yard(x)]); paths.push({ across: 1, k: 'walk', a: Math.min(...mine.map(m => m[0])) - 9, b: Math.max(...mine.map(m => m[0])) + 9, at: yard, half: 8, n: k + id }); const x = mine[Math.floor(rnd(k, 21) * mine.length)][0] + (rnd(k, 22) - .5) * 20; doors.push([x, yard(x), base(x) + low, 1]); } else for (const [x, y] of mine) doors.push([x, y, base(x) + low]);
        });
        for (let x = x0 + 30 + rnd(0, 20) * 90, i = 1; x < x0 + BW - 10; x += 90 + rnd(i++, 20) * 90) if (!(end && band === 3 && Math.abs(x - W / 2) < 32)) light(Math.round(x), base(x) + (end ? 58 : 41));
        // Tables, food carts, post boxes and bikes along the far side of the path.
        for (let i = 0; i < 4; i++) { const x = x0 + 40 + i * 212 + hash(i, id, col) * 130 | 0; if (end && [-70, 60, ...band === 3 ? [0] : []].some(o => Math.abs(x0 + BW / 2 + o - x) < 42)) continue; const y = base(x) + (end ? 60 : 43), q = Math.floor(hash(i, id, col + 9) * 9), col_ = ['#e8695a', '#3f9fb8', '#6cb86a', '#8a62d0', '#d9a441'][(i + id + col) % 5]; if (q < 2) add(cart(col_), x, y, { solid: [34, 6] }); else if (q < 4) add(tables(col_), x, y, { solid: [34, 6] }); else if (q < 8) add(small[q - 4], x, y, { solid: [8, 4] }); else add(N.planter('#ff9dbb', '#ffd15c'), x, y, { solid: [26, 6] }); }
      }
      const sx = x0 + BW / 2 + (band === 0 ? -70 : 60), sy = Math.round((band === 0 ? y0 + h + 34 : y0 - AVE + 34) + bend(sx, band ? before - 1 : tops[0] - 1)); add(N.post(color), sx, sy, { solid: [8, 4] }); spots.push({ kind: 'district', id: sector, label: name, x: sx, y: sy + 8, r: 18, hit: [sx - 11, sy - 24, 22, 28] });
    }); y0 += h + AVE; before += tops[band];
  });
  const { x, y, w, h } = plaza, mx = x + w / 2, my = y + h / 2, blob = (k, cx, cy, rx, ry, p_, edge) => { for (let v = -ry; v <= ry; v++) { const q = Math.round(rx * Math.pow(1 - Math.pow(Math.abs(v / ry), p_), 1 / p_) + Math.sin(v / 23 + cx) * 4 + (hash(v >> 2, cx, 3) - .5) * 3); if (q < 1) continue; if (edge) p(cx - q - 1, cy + v, q * 2 + 2, 1, edge); g.fillStyle = pat[k]; g.fillRect(cx - q, cy + v, q * 2, 1); } };
  blob('square', mx, my, (w >> 1) + 60, (h >> 1) + 6, 5, '#7d7590');
  // Which ground is taken, in 4px squares, so that nothing grows on a path.
  const mw = Math.ceil(W / 4), used = new Uint8Array(mw * Math.ceil(H / 4)), take = (x, y, a, b) => { for (let v = Math.max(0, y >> 2); v <= Math.min(H - 1, y + b) >> 2; v++) for (let u = Math.max(0, x >> 2); u <= Math.min(W - 1, x + a) >> 2; u++) used[v * mw + u] = 1; }; take(x - 12, y - 10, w + 24, h + 20);
  // Trodden ground from every door down to its path, then the paths: all the edges first, so crossings join up cleanly.
  for (const [x, a, b, trail] of doors) paths.push({ k: 'walk', a: Math.round(a), b: Math.round(b), at: v => x + Math.sin((v - a) / 13) * (trail ? 5 : 2.5) * (Math.round(x) % 2 ? 1 : -1), half: trail ? 9 : 7, n: x % 97 });
  for (const [e, k] of [[2], [1], [0, 'walk'], [0, 'road']]) for (const l of paths) if (!k || l.k === k) for (let v = Math.round(l.a); v < l.b; v++) { const m = Math.round(l.at(v)), q = Math.round(l.half + thick(v, l.n)) + (e ? 1 : 0); if (e === 2) { g.fillStyle = '#4b8443'; l.across ? take(v, m - q - 1, 1, q * 2 + 2) : take(m - q - 1, v, q * 2 + 2, 1); } else if (e) g.fillStyle = l.k === 'walk' ? '#a98a64' : '#7d7590'; else g.fillStyle = pat[l.k]; if (l.across) g.fillRect(v, m - q - (e === 2 ? 1 : 0), 1, q * 2 + (e === 2 ? 2 : 0)); else g.fillRect(m - q - (e === 2 ? 1 : 0), v, q * 2 + (e === 2 ? 2 : 0), 1); }
  // Trees along the outer edge.
  for (let x = 20; x < W - 10; x += 34) add(trees[Math.floor(hash(x, 3) * 5)], x + hash(x, 4) * 10, 56 + hash(x, 5) * 14, { solid: [10, 6] });
  // The square in the middle: a round-cornered plaza with two gardens, the seesaw, a price board and a taxi rank.
  for (const a of [x + 200, x + w - 200]) blob('grass', a, my, 152, (h >> 1) - 54, 3.4, '#4b8443');
  zones.push(['S&P Square', x - 32, y - 32, w + 64, h + 64, null]); const saw = add(seesaw(0), mx, my + 20, { solid: [100, 14] }), board = add(signBoard('S&P 500', '', '#fff'), mx, y + 96, { solid: [90, 6] }); lights.push({ x: mx, y: my - 20, r: 80, c: '#ffd89a' }, { rect: [mx - 62, y + 38, 124, 42] });
  spots.push({ kind: 'seesaw', label: 'Look at the statue', x: mx, y: my + 28, r: 24, hit: [saw.x, saw.y, saw.img.width, saw.img.height] }, { kind: 'market', label: 'Read the price board', x: mx, y: y + 104, r: 24, hit: [board.x, board.y, board.img.width, board.img.height] });
  const rank = (x, y) => { add(cab, x, y, { solid: [36, 8] }); spots.push({ kind: 'finder', label: 'Take a taxi', x, y: y + 9, r: 20, hit: [x - 20, y - 22, 40, 24] }); }; rank(mx, y + h - 30);
  const kx = mx - 118, ky = my + 100; add(N.board('#ffd15c'), kx, ky, { solid: [34, 5] }); spots.push({ kind: 'finder', label: 'Find a company', x: kx, y: ky + 9, r: 20, hit: [kx - 19, ky - 34, 38, 36] });
  for (const [a, b, t] of [[70, 110, 0], [130, 190, 2], [230, 120, 1], [90, 300, 3], [240, 330, 2], [150, 420, 0], [70, 500, 1], [230, 520, 3]]) { const u = x + a * 1.2, v = Math.round(y + b * h / 660); add(trees[t], u, v, { solid: [10, 6] }); add(trees[(t + 1) % 4], x + w - a * 1.2, v + 14, { solid: [10, 6] }); }
  const bench = N.bench(); for (const [a, b] of [[-70, -70], [70, -70], [-70, 84], [70, 84]]) add(bench, mx + a, my + b, { solid: [28, 6] }); for (const [a, b] of [[-60, -120], [60, -120], [-60, 40], [60, 40], [-60, 190], [60, 190]]) light(mx + a, my + b); for (const a of [-170, 170]) add(N.planter('#ff9dbb', '#ffd15c'), mx + a, my + 6, { solid: [26, 6] });
  const f = [N.fountain(0), N.fountain(1), N.fountain(2)]; for (const a of [-215, 215]) { add(f[0], mx + a, my - 30, { frames: f, rate: 6, solid: [58, 20] }); lights.push({ x: mx + a, y: my - 50, r: 40, c: '#8fd8ff' }); } for (const [a, b, c] of [[-250, 150, '#e8695a'], [250, 160, '#3f9fb8'], [-215, -200, '#d9a441'], [225, -190, '#8a62d0']]) add(N.stall(c), mx + a, my + b, { solid: [40, 12] });
  // The avenues are lit on both sides. Then everything green grows into the ground that is left.
  for (let i = 0; i < 4; i++) for (let v = 130 + i * 37, k = 0; v < H - 60; v += 78 + hash(i, k, 51) * 60, k++) { const u = Math.round(i * (BW + AVE) + AVE / 2 + sway(v, i) + (k % 2 ? 27 : -27)); if (u > 10 && u < W - 10 && !things.some(t => t.base > v && u > t.x - 6 && u < t.x + (t.w ?? t.img.width) + 6 && v > t.y && v < t.y + (t.h ?? t.img.height)) && !used[(v >> 2) * mw + (u >> 2)]) light(u, Math.round(v)); }
  const garden = (a, b) => [x + 200, x + w - 200].some(q => ((a - q) / 144) ** 4 + ((b - my) / ((h >> 1) - 64)) ** 4 < 1);
  plant({ w: W, h: H, g, add, things, spots, lights, solids, seed: 3, ponds: 22, parks: 16, solo: 90, lanterns: 240, grass: (a, b) => a > 0 && b > 0 && a < W && b < H && (!used[(b >> 2) * mw + (a >> 2)] || garden(a, b)), first: { ponds: [[x + 200, my + 230], [x + w - 200, my - 250]], parks: [[x + w - 200, my + 110], [x + 200, my - 250], ...parks] } });
  // The harbour: a pier with the ferry home, a ticket booth, a taxi and the map board.
  const qx = W / 2, qy = H + 26, end = H + 184; pier(p, qx - 34, qy, 68, end - qy); shore.dry(qx - 34, qy, 68, end - qy); const boat = add(ferry, qx + 114, H + 176, { bob: 1 }); lights.push({ x: qx + 110, y: H + 134, r: 74, c: '#ffd89a' });
  add(booth, qx - 66, H + 48, { solid: [44, 14] }); lights.push({ x: qx - 66, y: H + 24, r: 40, c: '#ffcf7a' }); rank(qx + 66, H + 30); add(N.board('#ffd15c'), qx - 120, H + 44, { solid: [34, 5] }); spots.push({ kind: 'finder', label: 'Find a company', x: qx - 120, y: H + 53, r: 20, hit: [qx - 139, H + 10, 38, 36] });
  for (const a of [-42, 42]) light(qx + a, H + 22); for (const v of [80, 150]) lights.push({ x: qx, y: H + v, r: 46, c: '#ffca72' });
  const dock = { x: qx + 20, y: H + 150 }; spots.push({ kind: 'exit', label: 'Take the ferry to Capital City', ...dock, r: 19, hit: [boat.x, boat.y, boat.img.width, boat.img.height] });
  beach({ W, H, M, land: shore.land, add, lights });
  for (const t of things) { t.x += M; t.y += M; t.base += M; } for (const s of solids) { s.x += M; s.y += M; } for (const s of spots) { s.x += M; s.y += M; s.hit = [s.hit[0] + M, s.hit[1] + M, s.hit[2], s.hit[3]]; } for (const l of lights) if (l.rect) l.rect = [l.rect[0] + M, l.rect[1] + M, l.rect[2], l.rect[3]]; else if (!l.glow) { l.x += M; l.y += M; }
  for (const z of zones) { z[1] += M; z[2] += M; } for (const o of cos) { o.cx += M; o.top += M; } for (const l of lanes) { const at = l.y; l.y = v => at(v - M) + M; l.a += M; l.b += M; } const X = mx + M, Y = my + M;
  // Draw the rest of the city quietly in the background, a few buildings at a time.
  const later = [...cos]; const warm = () => { for (const o of later.splice(0, 5)) o.t.img; if (later.length) setTimeout(warm, 40); }; setTimeout(warm, 900);
  const area = (a, b) => b > H + M - 40 && Math.abs(a - M - W / 2) < 200 ? 'Ferry harbour' : a < M - 8 || b < M - 8 || a > W + M + 8 || b > H + M + 8 ? 'The beach' : zones.find(z => a >= z[1] && a < z[1] + z[3] && b >= z[2] && b < z[2] + z[4])?.[0] ?? 'S&P City';
  world = { id: 'city', street: streetLife(lanes), w: W + 2 * M, h: H + 2 * M, ground, things, solids, spots, lights, clocks: [], doors: {}, wet: shore.wet, spawn: { x: qx + M, y: H + M + 126 }, harbour: { x: qx + M, y: H + M + 60, label: 'the ferry harbour' }, outside: true, area, zones, cos, centre: { x: X, y: Y },
    retune() { const i = index(); saw.img = seesaw(Math.abs(i) < .05 ? 0 : i); board.img = signBoard('S&P 500', `${i >= 0 ? 'UP' : 'DOWN'} ${Math.abs(i).toFixed(2)}%`, i >= 0 ? '#7ee0a0' : '#ff9aa8'); },
    // Roof arrows, flags on companies you own, and the airship.
    overlay(q, time, v, calm) {
      for (const o of cos) { if (o.cx < v.x - 45 || o.cx > v.x + v.w + 45 || o.top > v.y + v.h + 30 || o.top < v.y - 40 || !o.t.art) continue; const top = o.t.y + o.t.art.top; const d = change(o.c), n = Math.min(6, 3 + Math.floor(Math.abs(d))), X = o.cx - 1, Y = top - 4, up = d >= 0; if (Math.abs(d) < .005) continue; const row = i => up ? Y - n + i : Y - i; for (let i = 0; i <= n + 1; i++) q(X - Math.min(i, n) - 1, row(i) - (up ? 1 : -1), Math.min(i, n) * 2 + 3, 1, '#17132b'); for (let i = 0; i <= n; i++) q(X - i + (i === n ? 1 : 0), row(i), i * 2 + 1 - (i === n ? 2 : 0), 1, up ? '#6fe39a' : '#ff8496'); if (owned.has(o.c.symbol)) { const fx = o.t.x + o.wide - 8; q(fx, top - 14, 1, 18, '#3c3040'); q(fx + 1, top - 14, 11, 7, '#ffd15c'); q(fx + 1, top - 8, 11, 1, '#c98a2a'); } }
      const bx = calm ? X - 200 : W + 2 * M + 100 - (time * 16 + W * .45) % (W + 2 * M + 300), by = Y - 190 + (calm ? 0 : Math.round(Math.sin(time * .6) * 4)); if (bx < v.x + v.w && bx + 120 > v.x) { q.g.globalAlpha = .18; q.g.fillStyle = '#1e1234'; q.g.fillRect(Math.round(bx + 14), Math.round(by + 150), 84, 8); q.g.globalAlpha = 1; q.g.drawImage(blimp, Math.round(bx), Math.round(by)); const m = floor?.movers?.up ?? [], words = m.length ? [...m.slice(0, 3), ...(floor.movers.down ?? []).slice(0, 3)] : [], k = words[Math.floor(time / 4) % words.length], s = k ? `${k.symbol} ${k.change > 0 ? '+' : ''}${k.change.toFixed(1)}%` : 'S&P CITY'; q.text(s, Math.round(bx) + 57 - (textWidth(s) >> 1), Math.round(by) + 15, k ? k.change > 0 ? '#7ee0a0' : '#ff9aa8' : '#ffd368'); }
    } };
  world.folk = townsfolk(world, PEOPLE.map(q => ({ ...q, stops: [[X / 16 + q.at[0], Y / 16 + q.at[1]], [X / 16 + q.at[0] * .4, Y / 16 + 8], [X / 16 + q.at[1], Y / 16 - 9], [X / 16 + q.at[0] * 1.5, Y / 16 + q.at[1] + 6]] }))); world.retune(); return world;
}

// --- what the player reads
const stats = c => { const d = change(c); return `One share costs ${usd(c.close / 1e4)}. All the shares together are worth about ${worth(c.size * c.close / 1e7)}. On the last trading day it ${Math.abs(d) < .005 ? 'did not move' : `${d > 0 ? 'rose' : 'fell'} ${Math.abs(d).toFixed(2)}%`}.`; };
export function visit(c, end) { say({ name: c.name, sub: `${c.symbol}, made-up company`, color: DISTRICTS[c.sector][1], text: `${c.story} ${stats(c)}`, options: [{ label: 'See its numbers or trade', note: 'Pretend money', act: () => { end(); exchange.open('research', c.symbol); } }, { label: 'Walk on', act: end }] }); }
export function district(id, end) { const [name, color, text, fund] = DISTRICTS[id], l = data.filter(c => c.sector === id), up = l.filter(c => c.close > c.prev).length; say({ name, sub: `${l.length} companies. ${up} rose on the last trading day.`, color, text, options: [...(fund ? [{ label: 'See the fund that holds these companies', note: fund, act: () => { end(); exchange.open('research', fund); } }] : []), { label: 'Find a company', act: () => { end(); finder(id); } }, { label: 'Walk on', act: end }] }); }
export function statue(end) { const i = index(), up = data.filter(c => c.close > c.prev).length; say({ name: 'The Bull and the Bear', color: '#d9a441', text: `A bull market is a long stretch of rising prices. A bear market is a long fall, usually 20% or more. ${i >= 0 ? 'The bull is up' : 'The bear is up'} because the S&P 500 ${i >= 0 ? 'rose' : 'fell'} ${Math.abs(i).toFixed(2)}% on the last trading day. ${up} of the 500 companies went up. One day never makes a bull or a bear market.`, options: [{ label: 'What moved most?', act: () => { end(); exchange.open('market'); } }, { label: 'Walk on', act: end }] }); }

let mini; const picture = () => mini ??= (() => { const k = 4, m = canvas(world.w / k, world.h / k), g = m.getContext('2d'); g.scale(1 / k, 1 / k); g.drawImage(world.ground, 0, 0); for (const t of [...world.things].sort((a, b) => a.base - b.base)) g.drawImage(t.img, t.x, t.y); return m.toDataURL(); })();
let taxi = null; export const setTaxi = f => { taxi = f; };
export function finder(sector = '') {
  const pins = world.zones.map(([n, x, y, w, h, s]) => `<button class="pin" data-c="${s ? 'z:' + s : 'square'}" style="--c:${s ? DISTRICTS[s][1] : '#ffd15c'};--x:${(x + w / 2) / world.w * 100}%;--y:${(y + h / 2 - 40) / world.h * 100}%"><b>${esc(n.replace(' District', ''))}</b></button>`).join('') + `<button class="pin" data-c="ferry" style="--c:#4a6fc0;--x:${world.harbour.x / world.w * 100}%;--y:${world.harbour.y / world.h * 100}%"><b>Ferry</b></button>`;
  panel(`<h2>S&P City map</h2><p class="lead">Take a taxi to any district or company.</p><form class="find"><input type="search" id="cq" autocomplete="off" maxlength="40" placeholder="Search 500 companies" aria-label="Search 500 companies"></form><div class="rows" id="cr" aria-live="polite"></div><div class="atlas city">${mapView(picture(), 'Map of S&P City')}${pins}</div>`, { cls: 'wide', color: '#5b8df0' }); trackHere();
  const list = () => { const q = document.querySelector('#cq').value.trim().toLowerCase(), l = q || sector ? data.filter(c => (q ? c.symbol.toLowerCase().startsWith(q) || c.name.toLowerCase().includes(q) : c.sector === sector)).sort((a, b) => b.size * b.close - a.size * a.close).slice(0, 8) : []; document.querySelector('#cr').innerHTML = l.length ? l.map(c => `<button data-c="c:${c.symbol}"><span>${esc(c.name)}</span><small>${c.symbol}, ${esc(DISTRICTS[c.sector][0].replace(' District', ''))}</small><b class="${change(c) >= 0 ? 'up' : 'down'}">${pct(change(c))}</b></button>`).join('') : q ? '<p class="quiet">No company here matches that.</p>' : ''; };
  const sheet = document.querySelector('.sheet'); sheet.oninput = () => { sector = ''; list(); }; sheet.onsubmit = e => { e.preventDefault(); document.querySelector('#cr button')?.click(); }; sheet.onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; const [k, id] = b.dataset.c.split(':'), s = k === 'c' ? world.spots.find(s => s.kind === 'co' && s.id === id) : k === 'z' ? world.spots.find(s => s.kind === 'district' && s.id === id) : k === 'ferry' ? world.harbour : { x: world.centre.x, y: world.centre.y + 44, label: 'S&P Square' }; closePanel(); taxi?.(s, s.co?.name ?? s.label); }; list();
}
export const company = symbol => data?.find(c => c.symbol === symbol);
