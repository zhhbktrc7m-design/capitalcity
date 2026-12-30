// Pixel drawing helpers. Every sprite in the game is drawn in code with these: there are no image files.
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v + (q[i] - v) * t)); };
// Shadows lean violet and highlights lean warm, which keeps the palette coherent.
export const dark = (c, t = .25) => mix(c, '#2a1c4a', t);
export const lite = (c, t = .25) => mix(c, '#fff3d0', t);
export const hash = (x, y = 0, s = 0) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const INK = '#241a38';

// 5x7 lettering, one byte per column, lowest bit at the top.
const F = { A: '7e1111117e', B: '7f49494936', C: '3e41414122', D: '7f4141221c', E: '7f49494941', F: '7f09090901', G: '3e4149497a', H: '7f0808087f', I: '417f41', J: '2040413f01', K: '7f08142241', L: '7f40404040', M: '7f020c027f', N: '7f0408107f', O: '3e4141413e', P: '7f09090906', Q: '3e4151215e', R: '7f09192946', S: '4649494931', T: '01017f0101', U: '3f4040403f', V: '1f2040201f', W: '3f4038403f', X: '6314081463', Y: '0708700807', Z: '6151494543', '&': '3649552250', '?': '0201510906', '$': '242a7f2a12', '%': '2313086462', ' ': '0000', '.': '6060', '1': '427f40', '2': '4261514946', '9': '064949291e', '0': '3e5149453e', '3': '2141454b31', '4': '1814127f10', '5': '2745454539', '6': '3c4a494930', '7': '0171090503', '8': '3649494936', ',': '5030', '-': '080808', '+': '08083e0808', ':': '36', '/': '2010080402' };
export const glyph = ch => (F[ch] ?? F['?']).match(/../g).map(x => parseInt(x, 16));
export const textWidth = s => [...s].reduce((w, ch) => w + glyph(ch).length + 1, -1);

export function pen(g) {
  const p = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  p.g = g;
  p.text = (s, x, y, c) => { for (const ch of s) { const cols = glyph(ch); cols.forEach((b, i) => { for (let r = 0; r < 7; r++) if (b >> r & 1) p(x + i, y + r, 1, 1, c); }); x += cols.length + 1; } };
  p.disc = (cx, cy, r, c, ry = r) => { for (let y = -Math.ceil(ry); y <= ry; y++) { const w = Math.round(r * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry)))); if (w) p(cx - w, cy + y, w * 2, 1, c); } };
  p.line = (x0, y0, x1, y1, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) p(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1, c); };
  p.box = (x, y, w, h, c, edge = dark(c, .5)) => { p(x, y, w, h, edge); p(x + 1, y + 1, w - 2, h - 2, c); p(x + 1, y + 1, w - 2, 1, lite(c, .3)); };
  return p;
}
export function paint(w, h, fn) { const c = canvas(w, h); fn(pen(c.getContext('2d'))); return c; }
// Adds a one pixel dark edge around whatever is drawn. The result is 2px wider and taller.
export function outline(src, color = INK) {
  const o = canvas(src.width + 2, src.height + 2), g = o.getContext('2d');
  for (const [x, y] of [[0, 1], [2, 1], [1, 0], [1, 2]]) g.drawImage(src, x, y);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, o.width, o.height);
  g.globalCompositeOperation = 'source-over'; g.drawImage(src, 1, 1); return o;
}
export const flip = src => { const c = canvas(src.width, src.height), g = c.getContext('2d'); g.translate(src.width, 0); g.scale(-1, 1); g.drawImage(src, 0, 0); return c; };
