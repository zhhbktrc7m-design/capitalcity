// The nine building fronts. Each painter returns { img, door, lit, depth }:
// door = door centre measured from the left edge, lit = windows that glow at night, depth = how much of the footprint is solid.
import { paint, outline, dark, lite, mix, textWidth, hash } from './px.js';

const CREAM = '#fbf0d8', GLASS = '#5f8fb8', WARM = '#f7c860';
const make = (w, h, door, depth, fn) => { const lit = []; const img = outline(paint(w, h, p => fn(p, lit))); return { img, door: door + 1, lit: lit.map(([x, y, a, b]) => [x + 1, y + 1, a, b]), depth }; };
const wall = (p, x, y, w, h, c, kind) => {
  p(x, y, w, h, c); const m = dark(c, .12), l = lite(c, .25);
  if (kind === 'brick') for (let r = 0; r < h; r += 4) { p(x, y + r + 3, w, 1, m); for (let i = (r / 4 % 2) * 5; i < w; i += 10) { p(x + i, y + r, 1, 3, m); if (hash(i, r, w) > .78) p(x + i + 1, y + r, Math.min(9, w - i - 1), 3, hash(i, r) > .5 ? l : m); } }
  if (kind === 'stone') for (let r = 0; r < h; r += 7) { p(x, y + r + 6, w, 1, m); for (let i = (r / 7 % 2) * 8; i < w; i += 16) { p(x + i, y + r, 1, 6, m); if (hash(i, r, 3) > .7) p(x + i + 1, y + r, Math.min(15, w - i - 1), 1, l); } }
  if (kind === 'plank') for (let i = 0; i < w; i += 7) p(x + i, y, 1, h, m);
  if (kind === 'panel') { for (let i = 0; i < w; i += 21) p(x + i, y, 1, h, m); p(x, y + (h >> 1), w, 1, m); }
  p(x + w - 2, y, 2, h, dark(c, .16)); p(x, y, w, 2, dark(c, .28));
};
const hip = (p, x, y, w, h, inset, c) => {
  for (let i = 0; i < h; i++) { const a = Math.round(inset * (1 - i / h)); p(x + a, y + i, w - 2 * a, 1, i % 5 === 4 ? dark(c, .14) : c); const s = Math.round(inset * 1.5 * (i / h)); p(x + w - a - s, y + i, s, 1, dark(c, i % 5 === 4 ? .34 : .24)); p(x + a, y + i, s >> 1, 1, lite(c, .13)); if (i % 5 < 4 && i % 5) for (let k = (i / 5 | 0) % 2 * 4 + a; k < w - 2 * a - s; k += 8) if (k > s) p(x + a + k, y + i, 1, 1, dark(c, .11)); }
  p(x + inset, y, w - 2 * inset, 1, lite(c, .4)); p(x - 2, y + h, w + 4, 2, lite(c, .55)); p(x - 2, y + h + 2, w + 4, 2, dark(c, .45));
};
const win = (p, lit, x, y, w, h, { f = CREAM, arch, box, glass = WARM } = {}) => {
  p(x - 1, y - 1, w + 2, h + 2, dark(f, .35)); p(x, y, w, h, glass); if (arch) { p(x, y, 2, 1, dark(f, .35)); p(x + w - 2, y, 2, 1, dark(f, .35)); }
  p(x, y + (h * .55 | 0), w, h - (h * .55 | 0), mix(glass, '#e08a3c', glass === WARM ? .35 : .1)); p(x + (w >> 1), y, 1, h, dark(f, .35)); p(x, y + (h >> 1), w, 1, dark(f, .35)); p(x + 1, y + 1, 2, 1, '#ffffff'); p(x - 2, y + h + 1, w + 4, 2, f);
  if (box) { p(x - 2, y + h + 2, w + 4, 4, '#7a4a30'); for (let i = 0; i < w + 4; i += 2) { p(x - 2 + i, y + h + 1 - (i % 4 ? 0 : 1), 2, 2, '#4f8f4a'); if (i % 6 === 0) p(x - 2 + i, y + h, 1, 1, box); } } lit.push([x, y, w, h]);
};
const door = (p, x, y, w, h, c, two) => { p(x - 3, y - 3, w + 6, h + 3, CREAM); p(x - 3, y - 3, w + 6, 1, dark(CREAM, .3)); p(x, y, w, h, c); p(x, y, w, 1, dark(c, .4)); if (two) p(x + (w >> 1), y, 1, h, dark(c, .5)); const n = two ? 2 : 1, q = Math.floor(w / n); for (let i = 0; i < n; i++) { p(x + i * q + 2, y + 3, q - 4, h * .4 | 0, dark(c, .22)); p(x + i * q + 2, y + (h * .4 | 0) + 6, q - 4, h - (h * .4 | 0) - 9, dark(c, .22)); } p(x + (two ? (w >> 1) - 3 : w - 4), y + (h * .55 | 0), 2, 2, '#ffd15c'); };
const sign = (p, cx, y, s, bg = '#3a2742', fg = '#ffe9b0') => { const w = textWidth(s), x = Math.round(cx - w / 2); p(x - 6, y - 1, w + 12, 13, lite(bg, .35)); p(x - 5, y, w + 10, 11, bg); p.text(s, x, y + 2, fg); };
const steps = (p, x, y, w) => { p(x, y, w, 2, '#e6dcc8'); p(x - 3, y + 2, w + 6, 3, '#cfc3b2'); p(x - 3, y + 4, w + 6, 1, '#a99c96'); };
const base = (p, x, y, w) => { p(x, y, w, 6, '#bdb2ac'); for (let i = 0; i < w; i += 11) p(x + i, y, 1, 6, '#978c90'); p(x, y, w, 1, '#dcd2c6'); };

const PAINT = {
  // A planning citadel: twin watchtowers and a big chart window.
  forecast: c => make(150, 124, 75, 62, (p, lit) => {
    hip(p, 24, 22, 102, 30, 16, dark(c.color, .12)); wall(p, 22, 56, 106, 62, '#e8e3cf', 'stone');
    for (const x of [2, 120]) { wall(p, x, 34, 28, 84, '#d9d3c0', 'stone'); for (let i = 0; i < 4; i++) p(x + i * 8 - 1, 26, 5, 6, '#d9d3c0'); p(x - 1, 31, 30, 5, '#efe8d4'); p(x - 1, 35, 30, 1, '#a39a94'); win(p, lit, x + 9, 48, 10, 18, { arch: 1 }); win(p, lit, x + 9, 82, 10, 18, { arch: 1 }); }
    p(15, 2, 1, 24, '#5a4a52'); p(16, 2, 13, 8, c.color); p(16, 8, 13, 2, dark(c.color)); p(134, 2, 1, 24, '#5a4a52'); p(135, 2, 13, 8, '#ffd15c'); p(135, 8, 13, 2, '#d99a35');
    p(56, 26, 38, 24, CREAM); p(58, 28, 34, 20, '#1f3b4a'); [6, 9, 8, 13, 16].forEach((h, i) => p(61 + i * 6, 46 - h, 4, h, i > 2 ? '#7ef0cf' : c.color)); lit.push([58, 28, 34, 20]);
    sign(p, 75, 62, 'CORPORATE FINANCE', dark(c.color, .55), '#e9fff6'); win(p, lit, 36, 82, 16, 20, { box: '#ffd15c' }); win(p, lit, 98, 82, 16, 20, { box: '#ffd15c' }); door(p, 66, 86, 18, 32, '#2a7f78', 1); base(p, 0, 118, 150); steps(p, 62, 117, 26);
  }),
  // A cluster of glass deal towers.
  skyline: c => make(146, 164, 73, 60, (p, lit) => {
    const tower = (x, y, w, h, g) => { p(x, y, w, h, g); p(x, y, w, 5, '#2c2f55'); p(x, y, w, 1, '#7c86c9'); for (let r = y + 9; r < y + h - 6; r += 9) for (let i = x + 4; i < x + w - 6; i += 9) { const on = hash(i, r, 5) > .45; p(i, r, 6, 6, on ? WARM : lite(g, .28)); p(i, r, 6, 1, on ? '#fff0b8' : lite(g, .5)); if (on) lit.push([i, r, 6, 6]); } p(x + w - 3, y + 5, 3, h - 5, dark(g, .25)); };
    tower(4, 58, 42, 100, '#3b5aa6'); tower(102, 40, 40, 118, '#4468bd'); tower(34, 16, 78, 142, '#2f4b96'); p(70, 0, 2, 16, '#c9d3ff'); p(69, 0, 4, 3, '#e2445c'); p(42, 11, 22, 5, '#555c8f'); p(84, 9, 16, 7, '#555c8f');
    p(26, 100, 94, 5, '#dfe6ff'); p(26, 105, 94, 53, '#27376e'); sign(p, 73, 107, 'INVESTMENT BANKING', '#141c42', '#ffd15c');
    for (const x of [32, 90]) { p(x, 124, 24, 30, '#8fb8ec'); p(x, 124, 24, 2, '#dbeaff'); p(x + 11, 124, 1, 30, '#27376e'); for (let i = 0; i < 16; i++) p(x + 2 + (i >> 1), 150 - i, 2, 1, '#c6dcfb'); lit.push([x, 124, 24, 30]); }
    p(61, 120, 24, 38, '#c9b06a'); p(63, 122, 20, 36, '#9fc6f2'); p(72, 122, 2, 36, '#c9b06a'); p(65, 126, 3, 14, '#e4f1ff'); p(70, 140, 1, 5, '#fff'); p(75, 140, 1, 5, '#fff'); lit.push([63, 122, 20, 36]); base(p, 0, 158, 146); p(58, 156, 30, 6, '#c03a50'); p(58, 156, 30, 1, '#e8707f');
  }),
  // A classical banking hall with a coin in the pediment.
  vault: c => make(148, 116, 74, 62, (p, lit) => {
    p(12, 30, 124, 8, '#c9c0b0'); for (let i = 0; i < 30; i++) { const w = Math.round(i * 2.1); p(74 - w, i + 4, w * 2, 1, i < 2 ? '#fff' : '#ece2cf'); if (i > 5) { const q = Math.round((i - 4) * 1.75); p(74 - q, i + 4, q * 2, 1, '#d8cbb6'); } }
    p(74 - 65, 34, 130, 4, '#fbf3e2'); p(74 - 65, 38, 130, 2, '#a5968e'); p.disc(74, 23, 8, '#b06a1a'); p.disc(74, 23, 7, '#ffc84a'); p.text('$', 72, 20, '#a8641c');
    wall(p, 10, 40, 128, 70, '#cdbfae'); p(10, 40, 128, 15, '#efe5d2'); p(10, 55, 128, 2, '#a5968e'); sign(p, 74, 42, 'COMMERCIAL BANKING', '#6d3a1c', '#ffe3a6');
    for (const x of [30, 98]) win(p, lit, x, 66, 18, 28, { arch: 1, f: '#e8d9bd' });
    for (const x of [12, 52, 86, 126]) { p(x, 57, 10, 53, '#f7eedd'); p(x + 7, 57, 3, 53, '#cbbdab'); p(x + 3, 57, 1, 53, '#e0d3bf'); p(x - 2, 57, 14, 4, '#fffaf0'); p(x - 2, 106, 14, 4, '#fffaf0'); }
    door(p, 65, 70, 18, 40, '#a8622a', 1); base(p, 4, 110, 140); steps(p, 58, 109, 32);
  }),
  // A domed observatory on a stone drum.
  observatory: c => make(142, 138, 71, 60, (p, lit) => {
    const D = '#7a55cf'; for (let y = 0; y < 52; y++) { const w = Math.round(50 * Math.sqrt(1 - ((52 - y) / 52) ** 2)); p(71 - w, y + 8, w * 2, 1, D); p(71 - w, y + 8, w * .35, 1, lite(D, .2)); p(71 + w * .5, y + 8, w * .5, 1, dark(D, .22)); }
    p(62, 9, 18, 50, '#1b1636'); p(61, 9, 1, 50, '#ffd15c'); p(80, 9, 1, 50, '#ffd15c'); for (const [x, y] of [[65, 14], [74, 18], [69, 27], [76, 34]]) p(x, y, 1, 1, '#fff');
    for (let i = 0; i < 26; i++) p(72 + i, 40 - i, 7, 7, i > 21 ? '#ffe08a' : i % 9 === 8 ? '#b78a35' : '#e6b84c'); p(16, 58, 110, 5, '#ffe9b0'); p(16, 63, 110, 2, '#8d6b3a');
    wall(p, 18, 65, 106, 67, '#d9cfe6', 'stone'); sign(p, 71, 68, 'ASSET MANAGEMENT', '#38215f', '#ffe08a'); for (const x of [28, 98]) win(p, lit, x, 90, 16, 26, { arch: 1, box: '#ff8fc0' });
    for (const x of [2, 118]) { wall(p, x, 92, 22, 40, '#c6bad8', 'stone'); hip(p, x, 78, 22, 11, 9, D); win(p, lit, x + 7, 100, 8, 14, { arch: 1 }); } door(p, 62, 94, 18, 38, '#5a3aa6'); base(p, 0, 132, 142); steps(p, 57, 131, 28);
  }),
  // Half brick forge, half rocket workshop.
  foundry: c => make(154, 136, 52, 60, (p, lit) => {
    p(10, 8, 12, 44, '#8f3f3c'); p(8, 6, 16, 5, '#6d2f34'); for (let i = 0; i < 3; i++) for (let k = 0; k < 20; k++) p(4 + i * 32 + k * 1.6 | 0, 52 - k, 33 - (k * 1.6 | 0), 1, k > 17 ? '#ffc9b0' : k % 4 === 3 ? '#54303e' : '#6e4150');
    for (let i = 0; i < 3; i++) { p(8 + i * 32, 40, 22, 8, '#8fc0d8'); lit.push([20 + i * 32, 40, 10, 8]); } p(2, 53, 102, 3, '#f0c9a0'); wall(p, 4, 56, 98, 74, '#b85a48', 'brick'); sign(p, 53, 59, 'PRIVATE EQUITY', '#2f2036', '#ffb3c7');
    win(p, lit, 12, 82, 20, 24, { f: '#4a3340' }); win(p, lit, 72, 82, 20, 24, { f: '#4a3340' }); door(p, 43, 90, 18, 40, '#5b3a30', 1);
    wall(p, 102, 74, 50, 56, '#e6dfe6', 'panel'); p(100, 70, 54, 5, c.color); p(100, 74, 54, 1, dark(c.color, .4)); sign(p, 127, 78, 'VENTURE', c.color, '#fff'); p(110, 94, 34, 36, '#7d7390'); for (let r = 97; r < 130; r += 5) p(110, r, 34, 1, '#5f5675');
    const R = '#f7f2ea'; p(121, 28, 12, 40, R); p(130, 28, 3, 40, '#cfc6d0'); for (let i = 0; i < 9; i++) p(126 - (i * .7 | 0), 19 + i, 2 + (i * 1.4 | 0), 1, c.color); p.disc(127, 40, 4, '#3a3050'); p.disc(127, 40, 3, '#8fe0ff'); p(116, 56, 5, 14, c.color); p(133, 56, 5, 14, dark(c.color)); p(121, 50, 12, 2, c.color); base(p, 0, 130, 154); steps(p, 38, 129, 28);
  }),
  // A manor with ivy and a rose bed.
  garden: c => make(152, 118, 76, 62, (p, lit) => {
    p(112, 2, 12, 26, '#c08a70'); p(110, 0, 16, 5, '#8f5d4e'); hip(p, 6, 12, 140, 40, 28, '#3d8b5c'); for (const x of [38, 98]) { p(x, 24, 18, 20, CREAM); hip(p, x - 2, 17, 22, 8, 9, '#2f7049'); win(p, lit, x + 4, 31, 10, 11); }
    wall(p, 10, 56, 132, 56, '#f6ead0', 'plank'); sign(p, 76, 59, 'WEALTH MANAGEMENT', '#21543a', '#ffe9b0'); for (const x of [22, 112]) win(p, lit, x, 78, 20, 20, { box: '#ff7f98' }); win(p, lit, 50, 80, 10, 18, { arch: 1 }); win(p, lit, 92, 80, 10, 18, { arch: 1 });
    for (let i = 0; i < 90; i++) { const x = 10 + hash(i, 1) * 9 + (i % 2 ? 123 : 0), y = 58 + hash(i, 2) * 48; p(x | 0, y | 0, 3, 2, i % 3 ? '#4c9155' : '#79b765'); if (i % 13 === 0) p(x | 0, y | 0, 2, 2, '#ff9db0'); }
    p(64, 72, 24, 4, '#3d8b5c'); p(66, 76, 3, 36, '#fffaf0'); p(83, 76, 3, 36, '#fffaf0'); door(p, 71, 80, 10, 32, '#a8433f'); base(p, 4, 112, 144); steps(p, 62, 111, 28); for (let i = 0; i < 18; i++) if (i < 6 || i > 11) { p(6 + i * 8, 108, 7, 5, '#4c9155'); p(8 + i * 8, 107, 2, 2, ['#ff7f98', '#ffd15c', '#ffffff'][i % 3]); }
  }),
  // A clean white research station.
  lab: c => make(146, 122, 73, 60, (p, lit) => {
    p(8, 24, 130, 34, '#43506f'); p(8, 24, 130, 2, '#8fa3c4'); for (let i = 0; i < 5; i++) { p(16 + i * 14, 32, 11, 16, '#24406e'); p(16 + i * 14, 32, 11, 1, '#6fb7f0'); p(21 + i * 14, 32, 1, 16, '#3b62a0'); } p(110, 12, 3, 16, '#aeb9d1'); for (let i = 0; i < 12; i++) p(100 + i, 2 + i, 24 - i * 2 > 0 ? 24 - i * 2 : 1, 1, i ? '#eef4ff' : '#c8d6ee'); p(111, 0, 1, 6, '#e2445c');
    p(4, 54, 138, 5, c.color); wall(p, 6, 59, 134, 57, '#eef3fb', 'panel'); sign(p, 73, 63, 'RISK & QUANT', '#0f2447', '#7ef0ff'); for (const x of [14, 98]) { p(x, 82, 34, 24, '#17325e'); const pts = [18, 17, 14, 8, 4, 3, 4, 8, 14, 17, 18]; for (let i = 0; i < 10; i++) p.line(x + 2 + i * 3, 83 + pts[i], x + 5 + i * 3, 83 + pts[i + 1], '#7ef0ff'); p(x, 80, 34, 2, '#b8c6de'); lit.push([x, 82, 34, 24]); }
    p(58, 80, 30, 36, '#b8c6de'); p(60, 82, 26, 34, '#86d7f5'); p(72, 82, 2, 34, '#b8c6de'); p(63, 86, 3, 12, '#e4faff'); lit.push([60, 82, 26, 34]); p(6, 110, 52, 4, c.color); p(88, 110, 52, 4, c.color); base(p, 2, 116, 142); steps(p, 56, 115, 34);
  }),
  // The public careers hall: comparisons live here.
  // The Stock Exchange: a columned hall under a wide pediment, with a price board across the front.
  exchange: () => make(178, 134, 89, 62, (p, lit) => {
    const W = '#ece3d2', D = '#cbbfae', G = '#d9a441';
    for (let i = 0; i < 30; i++) { p(89 - i * 3 - 1, 8 + i, i * 6 + 2, 1, i % 6 === 5 ? dark(W, .12) : W); p(89 + i * 3 - 6, 8 + i, 6, 1, D); } p(0, 38, 178, 5, lite(W, .5)); p(0, 42, 178, 2, dark(W, .35));
    p.disc(89, 26, 9, dark(G, .25)); p.disc(89, 26, 8, G); p.line(84, 29, 87, 26, '#fff6d8'); p.line(87, 26, 90, 28, '#fff6d8'); p.line(90, 28, 94, 22, '#fff6d8'); p(92, 22, 3, 1, '#fff6d8'); p(94, 22, 1, 3, '#fff6d8');
    p(88, 0, 2, 9, '#5a4a52'); p(90, 0, 15, 8, '#2f9e5b'); p(90, 6, 15, 2, '#1f7a45');
    wall(p, 6, 44, 166, 84, '#d8cdbb', 'stone'); p(4, 44, 170, 16, '#17132b'); p(4, 44, 170, 1, G); p(4, 59, 170, 1, G); p.text('THE STOCK EXCHANGE', 89 - (textWidth('THE STOCK EXCHANGE') >> 1), 48, '#ffd368'); lit.push([4, 44, 170, 16]);
    p(12, 66, 154, 56, '#6f7f9a'); for (let x = 14; x < 164; x += 12) for (const y of [68, 86, 104]) { p(x, y, 10, 16, hash(x, y, 4) > .35 ? '#8fc4e8' : WARM); p(x, y, 10, 2, '#dff0fb'); lit.push([x, y, 10, 16]); }
    for (const x of [8, 34, 58, 108, 132, 158]) { p(x - 2, 60, 16, 4, lite(W, .4)); p(x, 64, 12, 58, W); p(x + 9, 64, 3, 58, D); p(x + 2, 64, 1, 58, D); p(x + 6, 64, 1, 58, D); p(x, 64, 2, 58, lite(W, .5)); p(x - 2, 121, 16, 5, lite(W, .3)); }
    door(p, 78, 88, 22, 40, '#7a4a30', 1); lit.push([80, 91, 18, 14]); base(p, 0, 126, 178); for (let i = 0; i < 3; i++) p(64 - i * 3, 124 + i * 3, 50 + i * 6, 3, i % 2 ? '#cfc3b2' : '#e6dcc8');
  }),
  // The train to SandP City.
  station: () => make(112, 92, 56, 52, (p, lit) => {
    hip(p, 6, 12, 100, 26, 18, '#4a6fc0'); p(48, 2, 16, 12, '#fbf0d8'); p.disc(56, 8, 4, '#241a38'); p.disc(56, 8, 3, '#fffaf0'); p(56, 6, 1, 3, '#241a38'); wall(p, 10, 42, 92, 44, '#e6d6bc', 'brick'); p(4, 42, 104, 12, '#17132b'); p(4, 42, 104, 1, '#ffd368'); p(4, 53, 104, 1, '#ffd368'); p.text('SANDP CITY TRAIN', 56 - (textWidth('SANDP CITY TRAIN') >> 1), 45, '#ffd368'); lit.push([4, 42, 104, 12]);
    for (const x of [18, 78]) win(p, lit, x, 62, 16, 14, {}); door(p, 46, 60, 20, 26, '#2f4b96', 1); base(p, 4, 86, 104); steps(p, 42, 85, 28);
  }),
  hall: () => Object.assign(make(172, 132, 86, 64, (p, lit) => {
    hip(p, 6, 30, 160, 34, 24, '#d9684a'); wall(p, 10, 68, 152, 58, '#f3e2bf', 'brick'); wall(p, 66, 18, 40, 108, '#fbf0d8'); hip(p, 62, 4, 48, 13, 20, '#d9684a'); p(84, 0, 4, 5, '#ffd15c');
    p.disc(86, 36, 11, '#6d3a2c'); p.disc(86, 36, 9, '#fffaf0'); lit.push([77, 27, 18, 18]); sign(p, 86, 56, 'CAREERS HALL', '#7a2f2c', '#ffe9b0');
    for (const x of [18, 42, 114, 138]) win(p, lit, x, 80, 14, 26, { arch: 1, box: '#ffd15c' }); door(p, 76, 86, 20, 40, '#a8433f', 1); base(p, 4, 126, 164); steps(p, 68, 125, 36);
  }), { clock: [87, 37] })
};
export const building = (env, c = {}) => PAINT[env](c);
export { GLASS };
