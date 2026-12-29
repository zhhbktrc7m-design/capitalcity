// Interiors: one room per career plus the Careers Hall. A room is a wall, a floor and a list of props.
import { canvas, paint, outline, pen, dark, lite, mix, hash, textWidth } from './px.js';

const GAP = 22, ZONES = { NYC: 'America/New_York', LDN: 'Europe/London' };
const O = (w, h, fn) => outline(paint(w, h, fn));
const wood = '#a86a40';
// The same skyline as HANG.pane, seen by day.
const skyline = (() => { let s; return () => s ??= paint(50, 30, p => { p(0, 0, 50, 30, '#9fd6f2'); p(6, 5, 12, 2, '#e9f7ff'); p(31, 8, 10, 2, '#e9f7ff'); for (let i = 0; i < 11; i++) { const h = 8 + hash(i, 3) * 18 | 0; p(1 + i * 4.4 | 0, 30 - h, 4, h, i % 2 ? '#7f9cc9' : '#6d89ba'); for (let k = 0; k < h - 3; k += 4) p(2 + i * 4.4 | 0, 32 - h + k, 1, 1, '#d6ebfb'); } p(0, 0, 50, 1, '#a9bdf0'); p(24, 0, 2, 30, '#56649c'); }); })();
const face = (p, x, y, w, h, c) => { p(x, y, w, h, c); p(x, y, w, 1, lite(c, .35)); p(x, y + h - 2, w, 2, dark(c, .35)); p(x + w - 1, y, 1, h, dark(c, .25)); };
const screen = (p, x, y, w, h, c, kind = 'line') => { p(x, y, w, h, '#2a2c48'); p(x + 1, y + 1, w - 2, h - 2, '#142340'); if (kind === 'bars') for (let i = 0; i < (w - 6) / 5; i++) { const b = 3 + hash(i, w, h) * (h - 8) | 0; p(x + 3 + i * 5, y + h - 2 - b, 3, b, i % 3 ? c : '#ffd15c'); } else if (kind === 'bell') { let q; for (let i = 0; i < w - 4; i++) { const u = (i - (w - 4) / 2) / (w / 6), v = y + h - 3 - Math.round((h - 6) * Math.exp(-u * u / 2)); if (q != null) p.line(x + 1 + i, q, x + 2 + i, v, c); q = v; } } else { let v = h * .7, q = y + v | 0; for (let i = 2; i < w - 4; i += 3) { v = Math.max(3, Math.min(h - 4, v + (hash(i, w) - .58) * 7)); const n = y + v | 0; p.line(x + i, q, x + i + 3, n, c); q = n; } } };

// Free-standing props: name -> [image, solid depth]
const PROP = {
  desk: (c = wood, k = '#7ef0cf') => O(46, 34, p => { face(p, 0, 14, 46, 8, lite(c, .1)); face(p, 1, 21, 44, 13, c); p(5, 24, 12, 7, dark(c, .15)); p(29, 24, 12, 7, dark(c, .15)); screen(p, 6, 0, 17, 13, k); p(13, 13, 4, 3, '#2a2c48'); p(28, 15, 11, 4, '#fffaf0'); p(29, 16, 7, 1, '#a79fb5'); p(41, 13, 3, 4, '#e8586b'); }),
  counter: (w, c = wood, top = '#efe2cc') => O(w, 24, p => { face(p, 0, 0, w, 7, top); face(p, 1, 7, w - 2, 17, c); for (let i = 4; i < w - 14; i += 18) { p(i, 10, 14, 10, dark(c, .16)); p(i + 1, 11, 12, 8, lite(c, .06)); } }),
  table: (w, c = wood, items = 1) => O(w, 26, p => { face(p, 0, 0, w, 15, c); p(0, 15, w, 3, dark(c, .35)); p(3, 18, 3, 8, dark(c, .3)); p(w - 6, 18, 3, 8, dark(c, .3)); if (items) for (let i = 8; i < w - 12; i += 20) { p(i, 4, 9, 7, '#fffaf0'); p(i + 1, 6, 6, 1, '#a79fb5'); p(i + 1, 8, 4, 1, '#e8586b'); } }),
  round: (c = wood, extra) => O(30, 25, p => { p.disc(15, 9, 15, dark(c, .35), 8); p.disc(15, 7, 15, lite(c, .1), 7); p(13, 15, 4, 7, dark(c, .3)); p(9, 22, 12, 3, dark(c, .4)); if (extra === 'tea') { p(11, 2, 8, 6, '#fffaf0'); p(19, 3, 2, 3, '#fffaf0'); p(9, 3, 2, 1, '#fffaf0'); p(13, 1, 4, 1, '#ff7f98'); p(5, 6, 4, 3, '#fffaf0'); p(21, 7, 4, 3, '#fffaf0'); } }),
  chair: (c = '#d9604f') => O(18, 22, p => { face(p, 1, 0, 16, 12, c); face(p, 0, 11, 18, 6, lite(c, .12)); p(2, 17, 3, 5, '#5a3a30'); p(13, 17, 3, 5, '#5a3a30'); }),
  sofa: (c = '#4c9166') => O(56, 26, p => { face(p, 4, 0, 48, 14, c); p(28, 1, 1, 12, dark(c, .25)); face(p, 5, 13, 46, 8, lite(c, .15)); face(p, 0, 6, 8, 18, c); face(p, 48, 6, 8, 18, c); p(3, 24, 4, 2, '#5a3a30'); p(49, 24, 4, 2, '#5a3a30'); p(12, 5, 8, 8, '#ffd9a0'); }),
  shelf: (c = '#8a5638', s = 1) => O(44, 50, p => { face(p, 0, 0, 44, 50, c); for (const y of [4, 19, 34]) { p(3, y, 38, 12, dark(c, .5)); let x = 4; for (let i = 0; x < 37; i++) { const w = 2 + (hash(i, y, s) * 3 | 0), h = 8 + (hash(i, y, s + 1) * 4 | 0); if (hash(i, y, s + 2) > .1) { const k = ['#e8586b', '#ffd15c', '#5fb8c9', '#7cc06a', '#b08be8', '#fff1d8', '#f08a4c'][hash(i, y, s + 3) * 7 | 0]; p(x, y + 12 - h, w, h, k); p(x, y + 14 - h, w, 1, dark(k, .3)); } x += w + (i % 4 === 3 ? 1 : 0); } } }),
  plant: (c = '#c8643f') => O(24, 40, p => { for (const [x, y, dx] of [[12, 2, 0], [6, 6, -1], [18, 6, 1], [2, 12, -1], [22, 12, 1], [8, 11, 0], [16, 11, 0]]) { p.line(12, 26, x, y, '#3f7d47'); for (let i = 0; i < 5; i++) p(x - 2 + (i * -dx * .5 | 0), y + i * 2, 4, 3, i % 2 ? '#5fa857' : '#4c9150'); } face(p, 5, 26, 14, 4, lite(c, .15)); face(p, 6, 30, 12, 10, c); }),
  cabinet: (c = '#8f98b4') => O(22, 36, p => { face(p, 0, 0, 22, 36, c); for (const y of [3, 14, 25]) { p(2, y, 18, 9, lite(c, .14)); p(2, y + 8, 18, 1, dark(c, .3)); p(8, y + 3, 6, 2, '#4a4a68'); } p(3, -1, 8, 1, '#fff'); }),
  lectern: c => O(30, 34, p => { face(p, 10, 14, 10, 17, dark(c, .2)); face(p, 5, 30, 20, 4, dark(c, .35)); face(p, 0, 5, 30, 10, c); p(4, 3, 22, 9, '#fffaf0'); p(4, 3, 22, 1, '#fff'); p(13, 5, 4, 1, dark(c, .3)); p(16, 6, 2, 2, dark(c, .3)); p(14, 8, 2, 1, dark(c, .3)); p(14, 10, 2, 1, dark(c, .3)); p(6, 5, 4, 1, '#a79fb5'); p(20, 5, 4, 1, '#a79fb5'); }),
  easel: (c, kind) => O(38, 44, p => { p.line(6, 30, 2, 43, '#7a4a30'); p.line(31, 30, 35, 43, '#7a4a30'); p(18, 32, 2, 10, '#7a4a30'); face(p, 0, 0, 38, 30, '#8f5b38'); p(2, 2, 34, 26, '#fffaf0'); if (kind === 'bridge') { [[4, 16, 9], [10, 11, 5], [16, 9, 4], [22, 8, 6], [28, 6, 20]].forEach(([x, y, h], i) => p(x, y, 5, h, i === 0 || i === 4 ? c : i === 3 ? '#e8586b' : '#5fb878')); } else if (kind === 'org') { p(14, 4, 10, 5, c); p(18, 9, 1, 4, '#8f86a0'); p(6, 13, 26, 1, '#8f86a0'); for (const x of [4, 15, 26]) { p(x, 15, 8, 5, lite(c, .4)); } } else if (kind === 'pie') { p.disc(19, 15, 9, c); p(19, 6, 9, 9, '#ffd15c'); } else { let q = 24; for (let i = 0; i < 28; i++) { const v = 24 - (i * i / 44 | 0); p.line(5 + i, q, 6 + i, v, c); q = v; } p(4, 25, 30, 1, '#8f86a0'); } }),
  server: () => O(26, 48, p => { face(p, 0, 0, 26, 48, '#3a4468'); for (let y = 4; y < 42; y += 8) { p(3, y, 20, 6, '#1a2140'); p(5, y + 2, 9, 1, '#4d5a88'); p(17, y + 2, 2, 2, y % 16 ? '#7ef0cf' : '#ffd15c'); p(20, y + 2, 2, 2, '#7ef0ff'); } }),
  crate: (c = '#b9834f') => O(24, 22, p => { face(p, 0, 0, 24, 22, c); p(0, 6, 24, 1, dark(c, .35)); p(2, 8, 20, 11, lite(c, .1)); p.line(3, 18, 20, 9, dark(c, .3)); }),
  globe: () => O(26, 36, p => { p(12, 26, 3, 6, '#b8863c'); face(p, 5, 31, 16, 5, '#7a4a30'); p.disc(13, 14, 13, '#b8863c'); p.disc(13, 14, 11, '#4a9cc4'); p(6, 7, 8, 6, '#7cc06a'); p(9, 13, 5, 6, '#7cc06a'); p(17, 10, 5, 9, '#7cc06a'); p(7, 6, 5, 1, '#a6d8ee'); }),
  telescope: () => O(52, 56, p => { p.line(26, 30, 12, 55, '#7a4a30'); p.line(27, 30, 13, 55, '#a86a40'); p.line(26, 30, 41, 55, '#7a4a30'); p.line(27, 30, 42, 55, '#a86a40'); p(25, 30, 3, 24, '#a86a40'); for (let i = 0; i < 38; i++) { const h = i > 26 ? 13 : i > 10 ? 10 : 7, y = 34 - (i * .72 | 0); p(6 + i, y - (h >> 1), 1, h, i === 26 || i === 10 ? '#8a5f22' : '#e0b04a'); p(6 + i, y - (h >> 1), 1, 2, '#ffe39a'); p(6 + i, y + (h >> 1) - 2, 1, 2, '#a87a2c'); } p(43, 1, 4, 13, '#fff1c4'); p(22, 26, 8, 7, '#5a3aa6'); }),
  rocket: c => O(40, 70, p => { const B = '#f4eef0'; for (let i = 0; i < 16; i++) p(20 - (i * .55 | 0), i, 1 + (i * 1.1 | 0), 1, c); p(11, 16, 18, 40, B); p(25, 16, 4, 40, '#cfc4d0'); p(11, 16, 3, 40, '#fff'); p.disc(20, 27, 6, '#3a3050'); p.disc(20, 27, 4, '#8fe0ff'); p(18, 24, 2, 2, '#fff'); p(11, 42, 18, 3, c); for (let i = 0; i < 16; i++) { p(11 - (i * .55 | 0), 42 + i, (i * .55 | 0) + 1, 1, c); p(29, 42 + i, (i * .55 | 0) + 1, 1, dark(c)); } p(14, 56, 12, 4, '#56547a'); face(p, 2, 62, 36, 8, '#7d7590'); p(8, 58, 3, 5, '#56547a'); p(29, 58, 3, 5, '#56547a'); }),
  forge: () => O(50, 58, p => { face(p, 14, 0, 22, 24, '#7a4038'); for (let r = 0; r < 24; r += 4) p(14, r + 3, 22, 1, '#5a2f30'); face(p, 0, 22, 50, 36, '#8f4a40'); for (let r = 24; r < 56; r += 5) p(0, r + 4, 50, 1, '#6a3634'); p(9, 32, 32, 20, '#2a1a26'); p(12, 42, 26, 9, '#e8582c'); p(15, 39, 6, 9, '#ff9a3c'); p(24, 36, 7, 12, '#ffb84a'); p(26, 41, 3, 8, '#fff0a0'); p(33, 41, 4, 8, '#ff9a3c'); p(9, 51, 32, 2, '#c9b8a8'); }),
  anvil: () => O(30, 24, p => { p(6, 14, 18, 10, '#7a4a30'); p(6, 14, 18, 2, '#a86a40'); p(3, 3, 24, 6, '#6c6e8c'); p(0, 4, 5, 3, '#6c6e8c'); p(3, 3, 24, 1, '#b7bad4'); p(10, 9, 10, 5, '#4d4f6e'); }),
  bench2: c => O(56, 32, p => { face(p, 0, 8, 56, 9, '#c4935c'); p(3, 17, 5, 15, '#8a5a38'); p(48, 17, 5, 15, '#8a5a38'); p(8, 24, 40, 3, '#8a5a38'); p(8, 1, 12, 8, '#8fa3c4'); p(9, 2, 10, 5, '#dbe6f7'); p(26, 5, 12, 2, '#6c6e8c'); p(36, 3, 4, 6, '#6c6e8c'); p(44, 2, 6, 8, c); }),
  labbench: () => O(58, 34, p => { face(p, 0, 12, 58, 7, '#ffffff'); face(p, 1, 19, 56, 15, '#b9c7df'); for (const x of [6, 24, 42]) p(x, 22, 12, 9, '#a2b3d0'); p(6, 3, 6, 10, '#a4f0e0'); p(8, 0, 2, 3, '#dff'); p(17, 5, 8, 8, '#ff9dbb'); p(20, 1, 2, 4, '#ffe0ea'); screen(p, 32, 0, 21, 13, '#7ef0ff', 'bell'); }),
  dice: () => O(34, 34, p => { face(p, 4, 20, 26, 14, '#3a4468'); p(3, 18, 28, 3, '#17a7e0'); p(10, 3, 15, 15, '#ffffff'); p(22, 3, 3, 15, '#c3d3ea'); p(10, 15, 15, 3, '#c3d3ea'); for (const [x, y] of [[12, 5], [19, 5], [16, 9], [12, 13], [19, 13]]) p(x, y, 2, 2, '#1d3a6e'); }),
  fireplace: () => O(54, 50, p => { face(p, 6, 0, 42, 14, '#e9dcc4'); face(p, 0, 12, 54, 6, '#fff6e2'); face(p, 3, 18, 48, 32, '#e9dcc4'); p(12, 24, 30, 26, '#3a2430'); p(14, 44, 26, 4, '#7a4a30'); p(18, 34, 8, 11, '#f08a3c'); p(26, 30, 7, 15, '#ffb84a'); p(28, 36, 4, 9, '#fff0a0'); p(8, 5, 6, 7, '#ffd15c'); p(24, 4, 8, 8, '#6cb47c'); p(40, 5, 5, 7, '#ff9db0'); }),
  ropes: () => O(44, 22, p => { for (const x of [2, 38]) { p(x, 2, 3, 18, '#d9a441'); p(x - 1, 0, 5, 3, '#ffe39a'); p(x - 2, 19, 7, 3, '#a8742c'); } for (let i = 0; i < 33; i++) p(5 + i, 5 + Math.round(6 * Math.sin(i / 33 * Math.PI)), 1, 3, '#c03a50'); }),
  coffee: () => O(26, 38, p => { face(p, 0, 16, 26, 22, '#7a5a78'); p(3, 20, 20, 14, '#664a66'); face(p, 4, 2, 18, 15, '#4a4a68'); p(7, 5, 5, 3, '#e8586b'); p(9, 11, 8, 6, '#1f1a33'); p(11, 13, 4, 4, '#fff'); }),
  printer: () => O(28, 28, p => { face(p, 0, 12, 28, 16, '#b9bfd4'); p(3, 16, 22, 8, '#a2a9c2'); face(p, 2, 4, 24, 10, '#dfe4f2'); p(6, 0, 16, 5, '#fff'); p(20, 8, 3, 2, '#5fd08a'); }),
  bed: () => O(60, 18, p => { face(p, 0, 9, 60, 9, '#9b6a44'); for (let i = 0; i < 14; i++) { p(2 + i * 4, 4 + i % 2 * 2, 4, 6, '#4c9155'); p(3 + i * 4, 2 + i % 2 * 2, 3, 3, ['#ff7f98', '#ffffff', '#ff9db0', '#ffd15c'][i % 4]); } }),
  terminal: c => O(52, 38, p => { screen(p, 0, 0, 16, 13, '#7ef0cf'); screen(p, 18, 0, 16, 13, '#ffd15c', 'bars'); screen(p, 36, 0, 16, 13, '#7ef0ff'); for (const x of [7, 25, 43]) p(x, 13, 2, 3, '#2a2c48'); face(p, 0, 16, 52, 8, lite(c, .15)); face(p, 1, 23, 50, 15, c); p(8, 18, 14, 3, '#2a2c48'); p(28, 18, 10, 4, '#fffaf0'); p(43, 17, 4, 4, '#e8586b'); p(6, 27, 14, 8, dark(c, .16)); p(32, 27, 14, 8, dark(c, .16)); }),
  post: () => O(54, 46, p => { face(p, 6, 0, 42, 22, '#2a2c48'); screen(p, 8, 2, 18, 17, '#7ef0cf', 'bars'); screen(p, 28, 2, 18, 17, '#ffd15c'); p(24, 20, 6, 6, '#4a4a68'); face(p, 0, 26, 54, 8, '#efe2cc'); face(p, 2, 33, 50, 13, '#8a6a3c'); for (let i = 5; i < 48; i += 12) { p(i, 36, 9, 7, '#6f5230'); } p(8, 27, 7, 4, '#fffaf0'); p(36, 28, 9, 3, '#fffaf0'); }),
  bell: () => O(36, 34, p => { p(4, 4, 3, 30, '#8a6a3c'); p(29, 4, 3, 30, '#8a6a3c'); p(2, 2, 32, 4, '#a8844c'); p(17, 5, 2, 3, '#5a4a52'); p.disc(18, 14, 7, '#d9a441'); p(9, 14, 18, 6, '#d9a441'); p(7, 19, 22, 3, '#b07f2c'); p(12, 9, 2, 9, '#ffe39a'); p(16, 22, 4, 3, '#5a4a52'); p(2, 31, 32, 3, '#6f5230'); }),
  bench3: () => O(40, 18, p => { face(p, 0, 3, 40, 7, '#7c2a3f'); p(3, 10, 4, 8, '#5a3a30'); p(33, 10, 4, 8, '#5a3a30'); }),
  kiosk: c => O(44, 46, p => { face(p, 0, 26, 44, 20, '#8f5b38'); p(4, 30, 36, 12, '#a86a40'); face(p, 3, 0, 38, 27, '#3a3050'); p(5, 2, 34, 22, '#fffaf0'); [[8, 14], [14, 9], [20, 17], [26, 6], [32, 12]].forEach(([x, h], i) => p(x, 22 - h, 4, h, c[i % c.length])); })
};
const DEPTH = { chair: 8, plant: 8, sofa: 12, shelf: 10, telescope: 12, rocket: 12, ropes: 6, lectern: 10, easel: 8, fireplace: 10, table: 18, forge: 12, server: 10, cabinet: 8 };
// Wall decoration, drawn straight on to the wall.
const HANG = {
  window: (p, x, y, sky = '#8fd0ee') => { p(x, y, 26, 22, '#8a5a3c'); p(x + 2, y + 2, 22, 18, sky); p(x + 3, y + 3, 6, 2, '#fff'); p(x + 12, y + 2, 2, 18, '#8a5a3c'); p(x + 2, y + 10, 22, 2, '#8a5a3c'); p(x - 1, y + 22, 28, 3, '#b07a4c'); },
  pane: (p, x, y) => { p(x, y, 50, 30, '#1b2550'); for (let i = 0; i < 11; i++) { const h = 8 + hash(i, 3) * 18 | 0; p(x + 1 + i * 4.4 | 0, y + 30 - h, 4, h, i % 2 ? '#2f4488' : '#273a75'); for (let k = 0; k < h - 3; k += 4) if (hash(i, k, 2) > .5) p(x + 2 + i * 4.4 | 0, y + 32 - h + k, 1, 1, '#ffd98a'); } p(x, y, 50, 1, '#a9bdf0'); p(x + 24, y, 2, 30, '#56649c'); },
  chart: (p, x, y, c, k, w = 44) => { p(x - 1, y - 1, w + 2, 28, '#4a4a68'); screen(p, x, y, w, 26, c, k); },
  frame: (p, x, y, a, b) => { p(x, y, 24, 20, '#c08a3c'); p(x + 2, y + 2, 20, 16, a); p(x + 2, y + 11, 20, 7, b); p(x + 6, y + 6, 4, 4, '#fff1c4'); },
  face: (p, x, y, s, h, c) => { p(x, y, 18, 22, '#c08a3c'); p(x + 2, y + 2, 14, 18, '#5b7a6a'); p(x + 6, y + 6, 6, 6, s); p(x + 5, y + 4, 8, 3, h); p(x + 4, y + 13, 10, 7, c); },
  clock: (p, x, y, lab) => { p.disc(x + 7, y + 7, 7, '#3a3050'); p.disc(x + 7, y + 7, 6, '#fffaf0'); if (lab) p.text(lab, x + 7 - (textWidth(lab) >> 1), y + 16, '#dfe6ff'); },
  vault: (p, x, y) => { p.disc(x + 22, y + 22, 22, '#6b4322'); p.disc(x + 22, y + 22, 20, '#d9a45a'); p.disc(x + 22, y + 22, 16, '#b07a36'); p.disc(x + 22, y + 22, 13, '#e0b46a'); for (let a = 0; a < 8; a++) { const u = Math.cos(a * Math.PI / 4), v = Math.sin(a * Math.PI / 4); p(x + 21 + u * 18 | 0, y + 21 + v * 18 | 0, 2, 2, '#fff0c4'); p.line(x + 22, y + 22, x + 22 + u * 9 | 0, y + 22 + v * 9 | 0, '#6b4322'); } p.disc(x + 22, y + 22, 3, '#6b4322'); },
  stars: (p, x, y) => { p(x, y, 60, 32, '#c08a3c'); p(x + 2, y + 2, 56, 28, '#1b1640'); const s = [[8, 8], [18, 14], [27, 9], [36, 18], [47, 11], [52, 22], [14, 24]]; s.forEach(([a, b], i) => { if (i && i < 6) p.line(x + s[i - 1][0], y + s[i - 1][1], x + a, y + b, '#5a4aa0'); }); s.forEach(([a, b]) => { p(x + a - 1, y + b, 3, 1, '#ffe39a'); p(x + a, y + b - 1, 1, 3, '#ffe39a'); }); },
  tools: (p, x, y) => { p(x, y, 48, 24, '#8a5a3c'); p(x + 1, y + 1, 46, 22, '#a8744a'); p(x + 6, y + 4, 8, 4, '#c3c7da'); p(x + 9, y + 8, 2, 11, '#5a3a30'); p(x + 20, y + 4, 2, 14, '#c3c7da'); p(x + 18, y + 3, 6, 3, '#c3c7da'); p(x + 31, y + 4, 10, 2, '#c3c7da'); p(x + 35, y + 6, 2, 12, '#e8586b'); },
  banner: (p, x, y, s, bg) => { const w = textWidth(s) + 10; x -= w >> 1; p(x, y, w, 13, dark(bg, .4)); p(x + 1, y + 1, w - 2, 11, bg); p.text(s, x + 5, y + 3, '#fff6dc'); },
  lamp: (p, x, y) => { p(x, y, 6, 8, '#ffe59a'); p(x + 1, y + 8, 4, 2, '#8a5a3c'); p(x + 1, y - 2, 4, 2, '#8a5a3c'); }
};

const FLOORS = {
  plank: (g, x, y, a, b) => { const r = y >> 3, q = (x + r * 37) % 48; return y % 8 === 7 || q === 0 ? dark(a, .22) : hash((x + r * 37) / 48 | 0, r) > .6 ? b : a; },
  check: (g, x, y, a, b) => ((x >> 4) + (y >> 4)) % 2 ? (y % 16 === 15 ? dark(a, .1) : a) : (y % 16 === 15 ? dark(b, .1) : b),
  tile: (g, x, y, a, b) => x % 24 === 0 || y % 24 === 0 ? b : hash(x >> 1, y >> 1) > .985 ? b : a,
  carpet: (g, x, y, a, b) => (x + y) % 8 === 0 && (x - y) % 8 === 0 ? b : hash(x, y) > .95 ? b : a,
  marble: (g, x, y, a, b) => x % 32 === 0 || y % 32 === 0 ? dark(b, .12) : ((x % 32) + (y % 32) * 2 + (hash(x >> 3, y >> 3) * 9 | 0)) % 41 < 2 ? b : a,
  slab: (g, x, y, a, b) => { const r = y >> 4, q = (x + r * 13) % 28; return y % 16 === 15 || q === 0 ? dark(a, .28) : hash((x + r * 13) / 28 | 0, r, 2) > .55 ? b : a; }
};

// p: props [name, left, floor y of its front edge, ...args]   w: wall items   rep: where the guide stands   notes: field note spots
const ROOMS = {
  forecast: c => ({ wall: ['#dff0e6', '#2f8f86'], floor: ['carpet', '#4f9f98', '#5cb0a7'], rug: [92, 84, 88, 40, '#f4e6c4', c.color],
    w: [['chart', 100, 9, '#7ef0cf', 'line', 72], ['chart', 30, 10, c.color, 'bars'], ['window', 196, 11], ['clock', 236, 12]],
    p: [['desk', 113, 78, '#a86a40'], ['desk', 12, 80, '#c4935c', c.color], ['chair', 26, 100, '#2f8f86'], ['desk', 12, 134, '#c4935c', '#ffd15c'], ['chair', 26, 154, '#2f8f86'], ['easel', 196, 80, c.color, 'bridge'], ['cabinet', 244, 72], ['cabinet', 244, 104], ['table', 190, 136, 64, '#c4935c'], ['plant', 4, 40], ['plant', 246, 158], ['lectern', 76, 146, c.color]],
    rep: [136, 47], ask: [136, 91], notes: [[215, 90], [222, 146], [35, 112]], trial: [91, 156] }),
  skyline: c => ({ wall: ['#39458a', '#1c2552'], floor: ['tile', '#5a669f', '#4b568e'], rug: [70, 96, 132, 52, '#27336b', '#ffd15c'],
    w: [['pane', 10, 7], ['pane', 66, 7], ['clock', 128, 7, 'NYC'], ['clock', 154, 7, 'LDN'], ['pane', 188, 7]],
    p: [['table', 86, 126, 100, '#7a4a38'], ['chair', 92, 92, '#c03a50'], ['chair', 128, 92, '#c03a50'], ['chair', 164, 92, '#c03a50'], ['desk', 8, 82, '#4a4f86', '#ffd15c'], ['desk', 8, 128, '#4a4f86', '#7ef0ff'], ['printer', 236, 60], ['coffee', 208, 60], ['easel', 226, 118, c.color, 'org'], ['plant', 2, 158], ['lectern', 226, 156, c.color], ['cabinet', 60, 54, '#6b76b8']],
    rep: [136, 66], ask: [116, 74], notes: [[245, 126], [222, 70], [31, 138]], trial: [220, 158], open: 1 }),
  vault: c => ({ wall: ['#f1e4cc', '#8a5638'], floor: ['marble', '#e9dfd0', '#d3c4b4'], rug: [116, 70, 40, 90, '#b0483c', '#ffd15c'],
    w: [['vault', 114, 2], ['frame', 32, 12, '#a9d8ee', '#7cb060'], ['lamp', 88, 14], ['lamp', 178, 14], ['frame', 214, 12, '#f0c9a0', '#8a7bb0'], ['banner', 136, 1, '', '#8a5638']],
    p: [['counter', 8, 74, 78, '#9b5f38'], ['counter', 188, 74, 78, '#9b5f38'], ['desk', 14, 128, '#8a5030', '#ffd15c'], ['chair', 28, 148, '#7a4524'], ['ropes', 198, 112], ['shelf', 220, 152, '#8a5030', 4], ['plant', 2, 40], ['plant', 246, 40], ['lectern', 176, 152, c.color]],
    rep: [136, 62], ask: [136, 88], notes: [[47, 84], [242, 160], [70, 122]], trial: [166, 152], open: 1 }),
  observatory: c => ({ wall: ['#4a3a86', '#2c2158'], floor: ['plank', '#8a6248', '#946b50'], rug: [88, 78, 96, 56, '#5a3aa6', '#ffd968'],
    w: [['stars', 106, 6], ['chart', 36, 9, '#ffd968', 'line'], ['lamp', 92, 14], ['lamp', 174, 14], ['window', 200, 10]],
    p: [['telescope', 200, 88], ['shelf', 4, 56, '#6b3f7a', 2], ['shelf', 4, 108, '#6b3f7a', 7], ['desk', 14, 152, '#8a5638', '#ffd968'], ['globe', 64, 58], ['easel', 226, 144, c.color, 'curve'], ['plant', 178, 44, '#7a55cf'], ['lectern', 188, 156, c.color]],
    rep: [136, 72], ask: [136, 98], notes: [[226, 98], [58, 92], [218, 146]], trial: [180, 154], open: 1 }),
  foundry: c => ({ wall: ['#a85a4a', '#5a3038'], brick: 1, floor: ['slab', '#8f8798', '#9b93a3'], rug: [92, 86, 88, 46, '#4a3a58', c.color],
    w: [['tools', 74, 11], ['chart', 144, 9, '#ff9dbb', 'line'], ['window', 236, 10]],
    p: [['forge', 6, 66], ['anvil', 22, 98], ['rocket', 214, 92, c.color], ['bench2', 6, 144, c.color], ['crate', 196, 60, '#b9834f'], ['crate', 246, 118], ['crate', 238, 142, '#c4935c'], ['easel', 62, 62, c.color, 'pie'], ['lectern', 188, 150, c.color], ['plant', 74, 158]],
    rep: [138, 74], ask: [138, 100], notes: [[37, 108], [81, 72], [226, 102]], trial: [178, 148], open: 1 }),
  garden: c => ({ wall: ['#cfe3c4', '#7a5a40'], floor: ['plank', '#b98a5c', '#c39566'], rug: [82, 74, 108, 64, '#a8433f', '#ffe9b0'],
    w: [['face', 18, 9, '#e0a878', '#4a3228', '#4a6a9c'], ['face', 44, 9, '#b97d50', '#d9d6cf', '#a8433f'], ['window', 76, 10], ['window', 170, 10], ['face', 208, 9, '#8a5636', '#2a1a16', '#6b4a9c'], ['face', 236, 9, '#f6d0ae', '#c98a3a', '#3d8b5c']],
    p: [['fireplace', 109, 50], ['sofa', 10, 92, '#4c9166'], ['round', 24, 122, '#a86a40', 'tea'], ['shelf', 224, 74, '#8a5638', 11], ['chair', 206, 116, '#d98a8f'], ['round', 226, 120, '#a86a40', 'tea'], ['bed', 8, 156], ['plant', 246, 158, '#fffaf0'], ['plant', 82, 44, '#fffaf0'], ['lectern', 196, 156, c.color]],
    rep: [152, 82], ask: [124, 86], notes: [[60, 122], [232, 84], [78, 152]], trial: [186, 154], open: 1 }),
  lab: c => ({ wall: ['#e3ecf8', '#8fa3c4'], floor: ['tile', '#cfdcee', '#b4c5de'], rug: [96, 86, 80, 44, '#23406e', '#7ef0ff'],
    w: [['chart', 34, 9, '#7ef0ff', 'bell', 56], ['chart', 106, 9, '#ff9dbb', 'line', 60], ['chart', 180, 9, '#ffd15c', 'bars', 52]],
    p: [['server', 4, 60], ['server', 34, 60], ['labbench', 6, 108], ['labbench', 6, 150], ['dice', 206, 94], ['desk', 218, 144, '#9fb3d4', '#7ef0ff'], ['server', 242, 62], ['plant', 176, 50, '#ffffff'], ['lectern', 184, 152, c.color]],
    rep: [136, 74], ask: [136, 100], notes: [[36, 120], [223, 104], [73, 146]], trial: [174, 150], open: 1 }),
  // The Stock Exchange is one wide hall: research on the left, the market floor in the middle, paper trading on the right.
  exchange: () => ({ size: [456, 66, 190], wall: ['#2b3558', '#8a6a3c'], floor: ['marble', '#e4dccf', '#cfc4b6'], rugs: [[8, 58, 126, 126, '#31507e', '#8fb6e0'], [322, 58, 126, 126, '#2c6a4c', '#8fd8a8'], [210, 112, 36, 78, '#7c2a3f', '#ffd15c']],
    w: [],
    p: [['shelf', 6, 52, '#6b4a34', 5], ['shelf', 52, 52, '#6b4a34', 12], ['terminal', 14, 104, '#4a6a9c'], ['terminal', 78, 104, '#4a6a9c'], ['terminal', 14, 150, '#4a6a9c'], ['globe', 96, 48], ['plant', 2, 186],
      ['post', 146, 98], ['post', 254, 98], ['bell', 210, 44], ['ropes', 144, 150], ['ropes', 268, 150], ['lectern', 160, 184, '#d9a441'], ['plant', 134, 40], ['plant', 298, 40], ['bench3', 262, 184],
      ['terminal', 328, 104, '#3d8b5c'], ['terminal', 392, 104, '#3d8b5c'], ['terminal', 328, 150, '#3d8b5c'], ['terminal', 392, 150, '#3d8b5c'], ['cabinet', 426, 46], ['plant', 430, 186]],
    people: [[228, 68], [104, 66], [370, 62], [206, 138], [104, 150]],
    stations: [['market', 'Read the market board', [178, 112], 26, [146, 54, 58, 46]], ['market', 'Read the market board', [280, 112], 26, [254, 54, 58, 46]], ['research', 'Research a company', [40, 116], 22, [14, 68, 54, 38]], ['research', 'Research a company', [104, 116], 22, [78, 68, 54, 38]], ['research', 'Research a company', [40, 162], 20, [14, 114, 54, 38]], ['trade', 'Open your portfolio', [354, 116], 22, [328, 68, 54, 38]], ['trade', 'Open your portfolio', [418, 116], 22, [392, 68, 54, 38]], ['trade', 'Open your portfolio', [354, 162], 20, [328, 114, 54, 38]], ['trade', 'Open your portfolio', [418, 162], 20, [392, 114, 54, 38]], ['learn', 'Learn how markets work', [198, 180], 20, [160, 148, 30, 36]]] }),
  hall: () => ({ wall: ['#f6dfb8', '#a8433f'], floor: ['check', '#e6d3b4', '#d6bf9c'], rug: [116, 60, 40, 102, '#a8433f', '#ffd15c'],
    w: [['window', 20, 10], ['window', 60, 10], ['clock', 128, 6], ['window', 186, 10], ['window', 226, 10], ['banner', 136, 28, 'WELCOME', '#7a2f2c']],
    p: [['kiosk', 28, 78, ['#1fb8a6', '#3f6df0', '#d9772b', '#8a5be8', '#ef4f7b']], ['kiosk', 72, 78, ['#2f9e5b', '#17a7e0', '#ef4f7b', '#ffd15c', '#3f6df0']], ['shelf', 176, 68, '#8a5638', 3], ['shelf', 220, 68, '#8a5638', 9], ['counter', 14, 134, 72, '#6d4bc0'], ['sofa', 194, 132, '#c94470'], ['plant', 2, 44], ['plant', 92, 158], ['plant', 158, 158]] })
};

const cache = {};
export function buildRoom(env, c, host, crowd = []) {
  const r = ROOMS[env](c ?? {}), [W, WALL, FLOOR] = r.size ?? [272, 46, 162], H = WALL + FLOOR, key = c?.id ?? env, things = [], solids = [{ x: 0, y: 0, w: W, h: WALL + 2 }], spots = [], lights = [];
  const ground = cache[key] ??= (() => {
    const cv = canvas(W, H + GAP), g = cv.getContext('2d'), p = pen(g), [kind, a, b] = r.floor, fn = FLOORS[kind];
    const strip = (x0, x1, y0, y1) => { for (let y = y0; y < y1; y++) { let run = x0, col = null; for (let x = x0; x <= x1; x++) { const k = x < x1 ? fn(g, x, y, a, b) : null; if (k !== col) { if (col) p(run, y, x - run, 1, col); run = x; col = k; } } } };
    strip(0, W, WALL, H); strip(W / 2 - 14, W / 2 + 14, H, H + GAP);
    p(0, 0, W, WALL, r.wall[0]); if (r.brick) for (let y = 0; y < WALL; y += 5) { p(0, y + 4, W, 1, dark(r.wall[0], .2)); for (let x = y / 5 % 2 * 6; x < W; x += 12) p(x, y, 1, 4, dark(r.wall[0], .2)); }
    p(0, 0, W, 2, dark(r.wall[1], .2)); p(0, WALL - 6, W, 6, r.wall[1]); p(0, WALL - 6, W, 1, lite(r.wall[1], .3)); p(0, WALL - 1, W, 1, dark(r.wall[1], .5));
    g.fillStyle = 'rgba(36,26,56,.16)'; g.fillRect(0, WALL, W, 5); g.fillRect(0, WALL, 3, FLOOR);
    for (const rug of r.rugs ?? (r.rug ? [r.rug] : [])) { const [x, y, w, h, k, e] = rug, q = WALL + y - 34; p(x, q, w, h, dark(k, .35)); p(x + 1, q + 1, w - 2, h - 2, e); p(x + 3, q + 3, w - 6, h - 6, k); for (let i = 6; i < w - 8; i += 8) { p(x + i, q + 5, 3, 1, mix(k, e, .5)); p(x + i, q + h - 6, 3, 1, mix(k, e, .5)); } }
    p(W / 2 - 12, H - 10, 24, 12, '#7a4a30'); p(W / 2 - 11, H - 9, 22, 10, c ? dark(c.color, .15) : '#a8433f'); for (let i = 0; i < 5; i++) p(W / 2 - 8 + i * 4, H - 7, 1, 6, lite(c?.color ?? '#a8433f', .25));
    for (const [n, ...args] of r.w) if (!(n === 'banner' && !args[2])) HANG[n](p, ...args); return cv;
  })();
  for (const [n, x, y, ...args] of r.p) { const img = PROP[n](...args), by = WALL + y, d = DEPTH[n] ?? 14; things.push({ img, n, x: x - 1, y: by - img.height + 1, base: by }); solids.push({ x, y: by - d, w: img.width - 2, h: d }); }
  const spot = (kind, label, [x, y], o = {}) => spots.push({ kind, label, x, y: WALL + y, r: 20, hit: [x - 20, WALL + y - 48, 40, 52], ...o });
  let rep = null;
  if (c) {
    rep = { ...host, x: r.rep[0], y: WALL + r.rep[1] }; rep.sprite = host.sprite; rep = Object.assign(host, { x: r.rep[0], y: WALL + r.rep[1], dir: 'down' });
    if (r.open) solids.push({ x: rep.x - 6, y: rep.y - 6, w: 12, h: 6 });
    spot('rep', c.rep.name, r.ask, { id: c.id, r: 30, ax: rep.x, ay: rep.y, hit: [rep.x - 13, rep.y - 32, 26, 36] });
    // Hang each marker on the piece of furniture nearest to where the player stands.
    const on = ([x, y], fit) => things.filter(t => t.n && fit(t.n)).map(t => ({ t, d: Math.hypot(Math.max(t.x - x, 0, x - t.x - t.img.width), Math.max(t.base - 8 - WALL - y, 0, y + WALL - t.base)) })).sort((a, b) => a.d - b.d)[0].t;
    const stick = (t, up) => ({ hit: [t.x, t.y - 8, t.img.width, t.img.height + 10], mx: t.x + (t.img.width >> 1), my: up ? t.y - 14 : t.y + (t.img.height * .3 | 0) - 6 });
    r.notes.forEach((n, i) => spot('note', 'Read the field note', n, { i, r: 17, mark: 'note', ...stick(on(n, k => !['lectern', 'plant', 'chair'].includes(k))) })); spot('trial', 'Take the decision trial', r.trial, { r: 17, mark: 'trial', ...stick(on(r.trial, k => k === 'lectern'), 1) });
  } else if (r.stations) {
    for (const [tab, label, at, reach, [x, y, w, h]] of r.stations) spot('exchange', label, at, { tab, r: reach, hit: [x, WALL + y - 8, w, h + 10] });
    crowd.forEach((f, i) => { const [x, y] = r.people[i]; Object.assign(f, { x, y: WALL + y, dir: 'down' }); solids.push({ x: x - 6, y: WALL + y - 6, w: 12, h: 6 }); spots.push({ kind: 'folk', f, staff: true, label: f.who.name, x, y: WALL + y + 14, r: 26, ax: x, ay: WALL + y, hit: [x - 11, WALL + y - 31, 22, 34] }); });
  } else {
    rep = Object.assign(host, { x: 136, y: WALL + 34, dir: 'down' }); spot('host', 'Ada', [136, 60], { r: 28, ax: rep.x, ay: rep.y, hit: [rep.x - 13, rep.y - 32, 26, 36] });
    spot('compare', 'Compare careers', [72, 90], { r: 32, hit: [28, WALL + 30, 90, 52] }); spot('profiles', 'Career profiles', [220, 80], { r: 32, hit: [176, WALL + 16, 90, 56] });
  }
  spots.push({ kind: 'exit', label: 'Go outside', x: W / 2, y: H + 8, r: 13, hit: [W / 2 - 14, H - 4, 28, GAP + 4] });
  const wet = (x, y) => x < 5 || x >= W - 5 || y >= H + GAP - 2 || (y >= H - 1 && (x < W / 2 - 9 || x > W / 2 + 9));
  // Clock hands and evening light are drawn live, over the painted wall.
  const hung = k => r.w.filter(w => w[0] === k), clocks = hung('clock').map(([, x, y, lab]) => ({ x: x + 7, y: y + 7, r: 4.6, zone: ZONES[lab] })), panes = hung('window').map(([, x, y]) => [x + 2, y + 2, 22, 18]), views = hung('pane').map(([, x, y]) => [skyline(), x, y]);
  return { clocks, panes, views, id: c?.id ?? env, people: r.stations ? crowd : [], w: W, h: H + GAP, ground, things, solids, spots, lights, wet, rep, inside: true, frame: { w: W, h: H, gap: GAP }, spawn: { x: W / 2, y: H - 6 }, area: r.stations ? x => x < 140 ? 'Research Department' : x > 316 ? 'Paper Trading Floor' : 'Main Market Floor' : () => c ? c.place : 'Careers Hall' };
}
