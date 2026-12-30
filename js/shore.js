// The ferry between the two maps, and the beach and sea that make S&P City an island.
import { paint, outline, dark, lite, hash, textWidth } from './px.js';
import * as N from './nature.js';

const centred = (p, s, x, y, c) => p.text(s, x - (textWidth(s) >> 1), y, c);
export const ferry = outline(paint(152, 90, p => {
  p(30, 30, 1, 14, '#5a5676'); p(36, 14, 16, 26, '#e8695a'); p(36, 14, 16, 4, '#241a38'); p(36, 22, 16, 4, '#fffaf0'); p(49, 14, 3, 26, '#c0483e');
  p(74, 18, 42, 20, '#fffaf0'); p(72, 14, 46, 5, '#3f6fc8'); p(72, 14, 46, 1, '#8fb0f0'); for (let x = 78; x < 112; x += 9) { p(x, 23, 7, 9, '#8fd0e8'); p(x, 23, 7, 2, '#dff4fb'); } p(100, 0, 2, 14, '#5a5676'); p(102, 1, 14, 8, '#ffd15c'); p(102, 7, 14, 2, '#d9a441');
  p(20, 38, 108, 24, '#fffaf0'); p(18, 35, 112, 4, '#3f6fc8'); p(18, 35, 112, 1, '#8fb0f0'); p(20, 60, 108, 2, '#d8cfdc'); for (let x = 26; x < 120; x += 13) { p(x, 43, 9, 10, '#8fd0e8'); p(x, 43, 9, 2, '#dff4fb'); p(x, 52, 9, 1, '#c8bfcc'); }
  p(6, 54, 138, 1, '#5a5676'); for (let x = 8; x < 144; x += 9) p(x, 54, 1, 8, '#5a5676'); for (const x of [14, 136]) { p.disc(x, 58, 4, '#e8695a'); p.disc(x, 58, 2, '#fffaf0'); }
  for (let i = 0; i < 27; i++) { const l = 2 + Math.round(i * .4), r = 150 - Math.round(i * .9); p(l, 62 + i, r - l, 1, i < 3 ? '#3f6fc8' : i < 15 ? (i < 5 ? '#ffffff' : '#f4ecf0') : i < 17 ? '#ffd15c' : i < 23 ? '#e8695a' : '#c0483e'); }
  centred(p, 'S&P CITY FERRY', 72, 67, '#2f4b96');
}));
export const booth = outline(paint(46, 52, p => {
  p(3, 14, 40, 37, '#fffaf0'); p(3, 48, 40, 3, '#a89ab0'); for (let i = 0; i < 5; i++) p(3 + i * 8, 34, 8, 14, i % 2 ? '#fffaf0' : '#8fb0f0'); p(9, 20, 28, 12, '#ffe59a'); p(9, 20, 28, 2, '#fff6d8'); p(7, 31, 32, 3, '#a86a40'); p(18, 24, 7, 8, '#7a4a34'); p(19, 25, 5, 4, '#f0cba4');
  p(0, 0, 46, 13, '#2f4b96'); p(0, 0, 46, 1, '#ffd15c'); p(0, 12, 46, 1, '#ffd15c'); centred(p, 'FERRY', 23, 3, '#ffd368');
}));
const palm = k => outline(paint(50, 60, p => {
  for (let i = 0; i < 40; i++) { const x = 23 + Math.round(Math.sin(i / 40 * 1.6) * 7 * k); p(x, 58 - i, 5, 1, i % 5 === 4 ? '#7a5236' : '#a87850'); p(x, 58 - i, 1, 1, '#c89a68'); }
  const tx = 25 + 7 * k; for (const [a, b, n] of [[-1, .1, 21], [1, .1, 21], [-.8, -.45, 17], [.8, -.45, 17], [-.75, .8, 16], [.75, .8, 16], [0, -.6, 13]]) for (let i = 0; i < n; i++) { const x = Math.round(tx + a * i), y = Math.round(18 + b * i + i * i / 44); p(x, y, 2, 4, i % 4 === 3 ? '#4f9048' : '#6cb35a'); p(x, y, 2, 1, '#93d070'); } p.disc(tx, 20, 3, '#8a5a34');
}));
const PALMS = [palm(1), palm(-1)];
const shade = (a, b) => outline(paint(44, 40, p => { p.line(22, 8, 25, 38, '#fffaf0'); p.line(23, 8, 26, 38, '#c8bfcc'); for (let y = 0; y < 14; y++) { const q = Math.round(20 * Math.sqrt(1 - ((13 - y) / 14) ** 2)); for (let x = -q; x < q; x++) p(22 + x, 2 + y, 1, 1, Math.floor((x + q) / (q * 2) * 6) % 2 ? a : b); } p(2, 33, 15, 5, a); p(2, 33, 15, 1, '#fffaf0'); p(5, 35, 9, 1, b); }));
const SHADES = [shade('#e8695a', '#fffaf0'), shade('#4f9fc8', '#ffe59a'), shade('#ffb84a', '#fffaf0')];
const castle = outline(paint(24, 18, p => { p(2, 8, 20, 9, '#d9a868'); for (const x of [0, 9, 18]) { p(x, 4, 6, 13, '#ecc88a'); p(x, 3, 2, 2, '#ecc88a'); p(x + 4, 3, 2, 2, '#ecc88a'); } p(10, 11, 4, 6, '#8a6440'); p(12, 0, 1, 4, '#5a5676'); p(13, 0, 4, 2, '#e8695a'); }));
const lighthouse = outline(paint(48, 104, p => { p.disc(24, 97, 23, '#8f8798', 6); p.disc(24, 95, 21, '#b9b0c0', 5); for (let y = 28; y < 95; y++) { const q = 9 + Math.round((y - 28) / 12); p(24 - q, y, q * 2, 1, Math.floor((y - 28) / 13) % 2 ? '#e8695a' : '#fffaf0'); p(24 + q - 4, y, 4, 1, Math.floor((y - 28) / 13) % 2 ? '#c0483e' : '#d8cfdc'); } p(20, 78, 9, 16, '#5a3a4a'); p(12, 25, 25, 4, '#3c3a55'); p(16, 11, 17, 14, '#ffe59a'); p(16, 11, 17, 2, '#fff8dc'); p(24, 11, 1, 14, '#3c3a55'); for (let i = 0; i < 9; i++) p(24 - i - 2, 2 + i, i * 2 + 5, 1, '#c0483e'); }));

// How far land reaches past the edge of the streets, for a point outside them. Soft waves make bays and headlands.
export function coast(W, H) {
  return (x, y) => {
    const u = Math.max(0, Math.min(W, x)), v = Math.max(0, Math.min(H, y)), dx = x - u, dy = y - v; if (!dx && !dy) return 999;
    const quay = y > H ? Math.exp(-(((u - W / 2) / 150) ** 2)) : 0, corner = Math.abs(2 * dx * dy) / (dx * dx + dy * dy);
    const side = (Math.sin(u / W * Math.PI) + Math.sin(v / H * Math.PI)) * 62, reach = 64 + side + Math.sin(u / 255 + 1) * 52 * Math.sin(u / W * Math.PI) + Math.sin(v / 262 + 2.4) * 56 * Math.sin(v / H * Math.PI) + Math.sin((u + v) / 118) * 24 + Math.sin((u - v) / 41 + 1) * 7 - corner * 6;
    return Math.min(268, Math.max(34, reach)) * (1 - quay) + 82 * quay - Math.hypot(dx, dy);
  };
}
// Paints beach and sea around the streets, in 2px squares, and returns which 4px squares are water.
export function sea(g, W, H, M) {
  const land = coast(W, H), mw = (W + 2 * M) >> 2, mh = (H + 2 * M) >> 2, wet = new Uint8Array(mw * mh), int = c => (255 << 24 | parseInt(c.slice(5, 7), 16) << 16 | parseInt(c.slice(3, 5), 16) << 8 | parseInt(c.slice(1, 3), 16)) >>> 0;
  const [LIP, EDGE, SAND, SAND2, GRAIN, DAMP, FOAM, SHOAL, MID, DEEP, DEEP2, GLINT] = ['#4b8443', '#c39a62', '#ecca8f', '#e6c084', '#cda066', '#d2a86e', '#eefaf8', '#7fcbd2', '#58afc0', '#3f8fae', '#3a86a6', '#5ba7bf'].map(int);
  for (const [bx, by, bw, bh] of [[-M, -M, W + 2 * M, M], [-M, H, W + 2 * M, M], [-M, 0, M, H], [W, 0, M, H]]) {
    const cw = bw >> 1, ch = bh >> 1, c = document.createElement('canvas'); c.width = cw; c.height = ch; const q = c.getContext('2d'), im = q.createImageData(cw, ch), d = new Uint32Array(im.data.buffer);
    for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
      const x = bx + i * 2, y = by + j * 2, e = land(x, y) + (hash(x >> 2, y >> 2, 7) - .5) * 4, r = hash(x, y, 1), soft = Math.sin(x / 47) + Math.sin(y / 39 + x / 90);
      if (e <= 0) wet[((y + M) >> 2) * mw + ((x + M) >> 2)] = 1; if (e > 30) continue;
      d[j * cw + i] = e > 28 ? LIP : e > 25 ? EDGE : e > 7 ? (r > .985 ? GRAIN : soft > .3 ? SAND : SAND2) : e > 0 ? DAMP : e > -4 ? FOAM : e > -20 ? (e < -12 && e > -15 && hash(x >> 4, y >> 4, 3) > .45 ? FOAM : SHOAL) : e > -40 ? MID : (j % 4 === 1 && hash(x >> 4, y >> 3, 6) > .84 ? GLINT : soft > .2 ? DEEP : DEEP2);
    }
    q.putImageData(im, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(c, bx, by, bw, bh);
  }
  return { land, wet: (x, y) => x < 0 || y < 0 || x >= mw * 4 || y >= mh * 4 || wet[(y >> 2) * mw + (x >> 2)] === 1, dry(x, y, w, h) { for (let v = (y + M) >> 2; v < (y + h + M) >> 2; v++) for (let u = (x + M) >> 2; u < (x + w + M) >> 2; u++) wet[v * mw + u] = 0; } };
}
export function pier(p, x, y, w, h) {
  for (let v = 0; v < h; v++) for (let u = 0; u < w; u += w) p(x, y + v, w, 1, v % 7 === 6 ? '#7a4a30' : v % 7 === 0 ? '#d09a62' : '#b97f4c');
  p(x, y, 2, h, '#7a4a30'); p(x + w - 2, y, 2, h, '#7a4a30'); p(x, y + h, w, 5, '#7a4a30'); p(x, y + h + 5, w, 2, '#e4f6f4'); for (let v = 12; v < h; v += 34) for (const a of [x - 1, x + w - 4]) { p(a, y + v - 6, 5, 9, '#5a3826'); p(a, y + v - 6, 5, 2, '#e0c9a2'); }
}
// Palms, parasols, rocks, boats and a lighthouse around the shore.
export function beach({ W, H, M, land, add, lights }) {
  const put = [], clear = (x, y, r) => { if (put.some(q => Math.hypot(q[0] - x, q[1] - y) < r + q[2]) || y > H && Math.abs(x - W / 2) < 165) return false; put.push([x, y, r]); return true; };
  const [lx, ly] = [[W, H], [0, H], [0, 0], [W, 0]].map(([x, y]) => [x + (x ? 22 : -22), y + (y ? 22 : -22)]).sort((a, b) => land(...b) - land(...a))[0]; clear(lx, ly, 46); add(lighthouse, lx, ly, { solid: [40, 14] }); lights.push({ x: lx, y: ly - 86, r: 96, c: '#ffe9a0' });
  const green = [N.tree('#5f9a52', 1), N.tree('#7fb458', 9), N.pine(), N.tree('#e88a9c', 3)], bush = [N.bush(), N.bush('#ff9dbb'), N.bush('#ffd15c')];
  for (let i = 0; i < 5200; i++) {
    const x = Math.round(hash(i, 1, 9) * (W + 2 * M) - M), y = Math.round(hash(i, 2, 9) * (H + 2 * M) - M), e = land(x, y), k = hash(i, 3, 9); if (e === 999 || x < 30 - M || x > W + M - 30 || y < 60 - M || y > H + M - 12) continue;
    if (e > 38) { if (clear(x, y, k < .5 ? 15 : 10)) k < .28 ? add(PALMS[i % 2], x, y, { solid: [8, 6] }) : k < .55 ? add(green[i % 4], x, y, { solid: [10, 6] }) : add(bush[i % 3], x, y, { solid: [18, 5] }); }
    else if (e > 10 && e < 25) { if (clear(x, y, k < .8 ? 32 : 20)) k < .3 ? add(SHADES[i % 3], x, y, { solid: [8, 4] }) : k < .55 ? add(PALMS[i % 2], x, y, { solid: [8, 6] }) : k < .68 ? add(castle, x, y, { solid: [20, 6] }) : add(N.rock(), x, y, { solid: [14, 5] }); }
    else if (e < -50 && k < .3 && clear(x, y, 230)) add(N.boat(['#e8695a', '#3f9fb8', '#ffb84a'][i % 3]), x, y, { bob: 1 });
  }
}
