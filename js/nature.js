// Outdoor props: trees, lamps, benches, the fountain, boards and boats.
import { paint, outline, dark, lite, hash } from './px.js';

export const tree = (c = '#5f9a52', seed = 1) => outline(paint(44, 50, p => {
  p(19, 32, 6, 17, '#8a5a3c'); p(23, 32, 2, 17, '#6a4030'); p(16, 47, 3, 2, '#8a5a3c'); p(25, 47, 3, 2, '#6a4030'); p(16, 34, 4, 2, '#8a5a3c');
  const blobs = [[12, 25, 11], [32, 25, 11], [22, 28, 12], [9, 17, 8], [35, 17, 8], [22, 14, 13], [14, 11, 8], [30, 11, 8]], D = dark(c, .34), L = lite(c, .2);
  for (const [x, y, r] of blobs) p.disc(x, y + 2, r, D, r * .85); for (const [x, y, r] of blobs) p.disc(x, y, r - 1, c, r * .75);
  for (let i = 0; i < 46; i++) { const b = blobs[i % 8], x = b[0] + (hash(i, seed) - .6) * b[2] * 1.4 | 0, y = b[1] + (hash(i, seed + 9) - .75) * b[2] * 1.1 | 0; p(x, y, 3, 1, L); p(x + 1, y - 1, 1, 1, L); }
  for (let i = 0; i < 20; i++) { const b = blobs[i % 8]; p(b[0] + (hash(i, seed + 3) - .3) * b[2] | 0, b[1] + hash(i, seed + 5) * b[2] * .7 | 0, 3, 1, D); }
}));
export const pine = (c = '#3f7f5f') => outline(paint(30, 50, p => {
  p(13, 42, 4, 7, '#7a4a34'); for (const [y, w, h] of [[1, 6, 13], [10, 9, 14], [20, 12, 14], [30, 14, 13]]) for (let i = 0; i < h; i++) { const q = Math.max(1, Math.round(w * i / h)); p(15 - q, y + i, q * 2, 1, i > h - 3 ? dark(c, .35) : c); p(15 - q, y + i, Math.max(1, q * .6 | 0), 1, i > h - 3 ? dark(c, .2) : lite(c, .13)); }
}));
export const bush = (f) => outline(paint(24, 16, p => { const c = '#5c9950'; p.disc(8, 10, 7, dark(c, .3), 5); p.disc(16, 10, 7, dark(c, .3), 5); p.disc(12, 8, 8, c, 6); p.disc(6, 9, 5, c, 4); p.disc(18, 9, 5, c, 4); for (let i = 0; i < 14; i++) p(3 + hash(i, 2) * 17 | 0, 3 + hash(i, 4) * 9 | 0, 2, 1, lite(c, .22)); if (f) for (let i = 0; i < 8; i++) p(3 + hash(i, 7) * 16 | 0, 4 + hash(i, 8) * 7 | 0, 2, 2, f); }));
export const lamp = () => outline(paint(12, 42, p => { p(5, 14, 2, 24, '#3c3a55'); p(3, 38, 6, 3, '#3c3a55'); p(4, 36, 4, 2, '#56547a'); p(4, 13, 4, 2, '#56547a'); p(2, 4, 8, 10, '#3c3a55'); p(3, 5, 6, 8, '#ffe59a'); p(5, 5, 1, 8, '#fffbe0'); p(3, 1, 6, 3, '#56547a'); p(5, 0, 2, 1, '#56547a'); }));
export const bench = () => outline(paint(30, 18, p => { for (const y of [1, 5]) { p(1, y, 28, 3, '#d99a52'); p(1, y + 2, 28, 1, '#a8683a'); } p(0, 10, 30, 3, '#e0a55c'); p(0, 12, 30, 1, '#a8683a'); for (const x of [2, 25]) { p(x, 0, 2, 17, '#3c3a55'); } }));
export const fountain = f => outline(paint(62, 52, p => {
  p.disc(31, 38, 30, '#8f8798', 12); p.disc(31, 34, 30, '#d8d0d2', 12); p.disc(31, 34, 26, '#8f8798', 9); p.disc(31, 35, 25, '#4fa9c4', 8); for (let i = 0; i < 9; i++) p(9 + (hash(i, 3) * 40 + f * 3) % 42 | 0, 30 + hash(i, 5) * 9 | 0, 4, 1, '#a6e4ee');
  p(28, 18, 6, 18, '#d8d0d2'); p(32, 18, 2, 18, '#a39aa8'); p.disc(31, 19, 11, '#8f8798', 4); p.disc(31, 17, 11, '#e6dedd', 4); p.disc(31, 17, 8, '#6cc2d6', 2);
  p.disc(31, 7, 7, '#b06a1a'); p.disc(31, 7, 6, '#ffc84a'); p.disc(30, 6, 3, '#ffe39a'); p.line(27, 10, 30, 7, '#a8641c'); p.line(30, 7, 32, 9, '#a8641c'); p.line(32, 9, 35, 4, '#a8641c');
  for (const s of [-1, 1]) for (let i = 0; i < 10; i++) if ((i + f) % 3) p(31 + s * (10 + (i * .7 | 0)), 18 + i * 1.6 | 0, 1, 2, '#d2f4f8');
}));
export const board = c => outline(paint(38, 34, p => { p(4, 10, 3, 23, '#7a4a30'); p(31, 10, 3, 23, '#7a4a30'); p(0, 3, 38, 22, '#8f5b38'); p(2, 5, 34, 18, '#d9b98a'); p(0, 0, 38, 4, c); p(0, 3, 38, 1, dark(c, .4)); p(5, 7, 11, 13, '#fffaf0'); for (let i = 0; i < 4; i++) p(7, 9 + i * 3, i % 2 ? 5 : 7, 1, '#8f86a0'); p(20, 10, 12, 9, '#6d4bc0'); p(23, 8, 6, 2, '#6d4bc0'); p(25, 13, 2, 2, '#ffd15c'); }));
export const post = c => outline(paint(20, 22, p => { p(9, 10, 3, 11, '#7a4a30'); p(0, 1, 20, 11, '#8f5b38'); p(1, 2, 18, 9, '#c98f58'); p(3, 4, 14, 2, c); p(3, 7, 9, 1, '#7a4a30'); p(3, 9, 12, 1, '#7a4a30'); }));
export const planter = (a, b) => outline(paint(28, 16, p => { p(0, 8, 28, 8, '#b9aeb0'); p(0, 8, 28, 1, '#e6dedd'); p(0, 14, 28, 2, '#8f8798'); for (let i = 0; i < 13; i++) { p(1 + i * 2, 4 + (i % 3), 3, 5, '#4c8f4a'); if (i % 2) p(1 + i * 2, 2 + (i % 3), 3, 3, i % 4 === 1 ? a : b); } }));
export const stall = c => outline(paint(44, 42, p => { p(3, 12, 2, 29, '#7a4a30'); p(39, 12, 2, 29, '#7a4a30'); p(2, 26, 40, 15, '#a86a40'); p(2, 26, 40, 2, '#d99a52'); for (let i = 0; i < 40; i += 8) p(2 + i, 30, 1, 11, '#7a4a30'); for (let i = 0; i < 44; i += 8) { p(i, 2, 4, 12, c); p(i + 4, 2, 4, 12, '#fff6e6'); p(i, 13, 4, 2, dark(c)); p(i + 4, 13, 4, 2, '#d8cbb8'); } [['#e8586b', 6], ['#ffb84a', 16], ['#7cc06a', 26]].forEach(([k, x]) => { p(x, 23, 8, 4, k); p(x + 1, 22, 2, 1, lite(k)); p(x + 5, 22, 2, 1, lite(k)); }); }));
export const boat = c => outline(paint(40, 34, p => { p(19, 0, 2, 24, '#7a4a30'); for (let i = 0; i < 18; i++) p(22, 3 + i, (i * .8 | 0) + 1, 1, i % 6 === 5 ? c : '#fffaf0'); p(2, 24, 36, 4, c); p(5, 28, 30, 3, dark(c, .2)); p(9, 31, 22, 2, dark(c, .4)); p(2, 24, 36, 1, lite(c, .4)); }));
export const rock = () => outline(paint(16, 11, p => { p.disc(8, 7, 8, '#7d7590', 4); p.disc(7, 5, 6, '#a49cb0', 4); p(4, 3, 4, 1, '#cfc8d6'); }));
export const cat = f => outline(paint(18, 14, p => { const c = '#f0a050'; p(4, 6, 9, 6, c); p(11, 2, 6, 6, c); p(11, 0, 2, 3, c); p(15, 0, 2, 3, c); p(13, 4, 1, 1, '#241a38'); p(15, 4, 1, 1, '#241a38'); p(14, 6, 1, 1, '#e8586b'); p(5, 12, 2, 2, c); p(10, 12, 2, 2, c); p(5, 7, 1, 4, '#c9743a'); p(8, 7, 1, 4, '#c9743a'); p(f ? 1 : 2, 3, 2, 6, c); p(f ? 0 : 2, 1, 2, 3, '#c9743a'); }));
export const duck = f => outline(paint(18, 15, p => { p(3, 7, 12, 5, '#fffaf0'); p(1, 6, 4, 3, '#fffaf0'); p(5, 12, 8, 1, '#d8d0ea'); p(6, 8, 6, 2, '#e4dcf0'); const h = f ? 1 : 0; p(10, 1 + h, 5, 7, '#3f8f5f'); p(10, 6 + h, 5, 1, '#fffaf0'); p(15, 4 + h, 3, 2, '#ffb84a'); p(13, 3 + h, 1, 1, '#241a38'); }));
