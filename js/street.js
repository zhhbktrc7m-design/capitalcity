// Life on the streets of S&P City: people out walking, taxis, vans and a tram, and the bits and pieces on the pavement.
import { paint, outline, flip, dark, lite, hash } from './px.js';
import { createCharacter } from './characters.js';

const wheels = (p, a, b, y) => { for (const x of [a, b]) { p.disc(x, y, 4, '#241a38'); p.disc(x, y, 2, '#a8a4b4'); } };
const car = (c, top) => outline(paint(38, 19, p => { p(8, 1, 19, 8, dark(c, .1)); p(10, 2, 7, 6, '#a8d4ea'); p(19, 2, 7, 6, '#c8e4f2'); p(1, 7, 36, 8, c); p(1, 7, 36, 1, lite(c, .4)); p(1, 13, 36, 2, dark(c, .3)); p(35, 9, 2, 2, '#fff3c4'); p(1, 9, 2, 2, '#e2445c'); p(17, 9, 1, 5, dark(c, .25)); top?.(p); wheels(p, 9, 29, 15); }));
export const taxi = car('#f0c440', p => { p(14, -1, 8, 3, '#fffaf0'); p(15, 0, 6, 1, '#241a38'); for (let i = 3; i < 34; i += 4) p(i, 11, 2, 1, '#241a38'); });
const van = (c, d) => outline(paint(44, 26, p => { p(1, 1, 30, 20, c); p(1, 1, 30, 1, lite(c, .4)); p(31, 7, 11, 14, dark(c, .08)); p(33, 9, 7, 6, '#a8d4ea'); p(1, 19, 41, 2, dark(c, .35)); p(6, 6, 18, 8, '#fffaf0'); d(p); p(40, 16, 2, 2, '#fff3c4'); wheels(p, 10, 34, 21); }));
const tram = outline(paint(74, 32, p => { p(1, 3, 72, 24, '#c0504a'); p(1, 3, 72, 3, '#fff1d0'); p(1, 17, 72, 2, '#ffd15c'); for (let x = 5; x < 68; x += 11) { p(x, 8, 8, 8, '#bfe0f0'); p(x, 8, 8, 1, '#fffaf0'); } p(33, 8, 8, 19, '#8a3440'); p(34, 9, 6, 9, '#bfe0f0'); p(1, 25, 72, 2, '#7c2c44'); p(20, 0, 34, 3, '#5a4a5c'); p(71, 20, 2, 3, '#fff3c4'); wheels(p, 14, 60, 28); }));
const CARS = [taxi, tram, car('#4a7fd8'), van('#7cc06a', p => { p(9, 8, 3, 3, '#e8586b'); p(14, 8, 3, 3, '#ffb84a'); p(19, 8, 3, 3, '#7cc06a'); }), taxi, car('#d8404a'), van('#8f6a48', p => { p(12, 7, 7, 5, '#80583f'); p(19, 8, 2, 3, '#80583f'); }), car('#5a6078')].map(i => [i, flip(i)]);
const LOOKS = [['#f0cba4', 'side', '#3d2619', '#35508c', '#26304c'], ['#5e3a28', 'fade', '#17120f', '#c0504a', '#33406b'], ['#a8693f', 'pony', '#2a1a16', '#3f9a9c', '#4a4f86'], ['#e0a878', 'bun', '#8a4a2a', '#8a62d0', '#3b2a55'], ['#d9a070', 'long', '#241a22', '#e88a3c', '#4a3a4a'], ['#c98a5e', 'part', '#1d1715', '#4a4c62', '#2f3350'], ['#f0c4a0', 'bob', '#c98a3a', '#4f9a5c', '#4a4f86'], ['#6f452e', 'afro', '#241a22', '#c99a3c', '#4a3040'], ['#e8b890', 'fade', '#8a5a3c', '#6a7284', '#26304c'], ['#8a5638', 'long', '#1d1715', '#d0489c', '#33406b']];

export const cart = c => outline(paint(38, 38, p => { p(18, 8, 2, 18, '#6a5a5c'); for (let i = 0; i < 9; i++) p(19 - i * 2, i, i * 4 + 1, 1, (i >> 1) % 2 ? '#fffaf0' : c); for (let i = 0; i < 36; i += 8) { p(1 + i, 9, 4, 3, c); p(5 + i, 9, 4, 3, '#fffaf0'); } p(3, 22, 32, 11, c); p(3, 22, 32, 2, '#fffaf0'); p(7, 26, 10, 5, '#fff1c4'); p(22, 18, 3, 4, '#7cc06a'); p(27, 17, 3, 5, '#e8586b'); wheels(p, 10, 28, 34); }));
export const tables = c => outline(paint(38, 27, p => { p(18, 6, 1, 19, '#6a5a5c'); for (let i = 0; i < 6; i++) p(18 - i * 2.6 | 0, i, i * 5.2 + 2 | 0, 1, i % 2 ? c : lite(c, .25)); p(9, 17, 20, 2, '#fffaf0'); p(18, 19, 2, 6, '#6a5a5c'); p(13, 14, 3, 3, '#fffaf0'); p(22, 14, 3, 3, c); for (const x of [2, 31]) { p(x, 14, 4, 7, c); p(x, 20, 5, 2, dark(c, .2)); p(x, 22, 1, 4, '#6a5a5c'); p(x + 4, 22, 1, 4, '#6a5a5c'); } }));
export const small = [
  outline(paint(9, 13, p => { p(1, 4, 7, 7, '#d8404a'); p(2, 1, 5, 4, '#e8586b'); p(0, 6, 9, 2, '#b0303c'); p(0, 11, 9, 2, '#8a2a38'); })),
  outline(paint(12, 18, p => { p(0, 0, 12, 13, '#4a7fd8'); p(1, 2, 10, 5, '#fffaf0'); p(2, 3, 6, 1, '#5a4a5c'); p(2, 5, 8, 1, '#a8a4b4'); p(1, 9, 10, 2, '#35508c'); p(1, 13, 2, 5, '#3c3a55'); p(9, 13, 2, 5, '#3c3a55'); })),
  outline(paint(25, 16, p => { for (const x of [5, 19]) { p.disc(x, 11, 5, '#3c3a55'); p.disc(x, 11, 3, '#b8b0c0'); } p.line(5, 11, 10, 4, '#d8404a'); p.line(10, 4, 17, 4, '#d8404a'); p.line(17, 3, 19, 11, '#d8404a'); p.line(10, 4, 13, 11, '#d8404a'); p.line(13, 11, 17, 4, '#d8404a'); p(8, 2, 5, 2, '#3c3a55'); p(16, 1, 5, 2, '#3c3a55'); })),
  outline(paint(11, 15, p => { p(1, 2, 9, 12, '#5a7a68'); p(0, 1, 11, 2, '#7a9a88'); p(3, 5, 1, 7, '#48604f'); p(6, 5, 1, 7, '#48604f'); }))
];

// lanes: { y(x), a, b, wide } for every path. Returns what is moving inside the view.
export function streetLife(lanes) {
  const wide = lanes.filter(l => l.wide), people = LOOKS.map(([skin, hair, hairColor, coat, legs], i) => { const c = createCharacter({ skin, hair, hairColor, coat, legs, shirt: '#fffaf0', skirt: i % 5 === 3 }); c.moving = true; return c; });
  const walkers = lanes.flatMap((l, i) => [0, 1, 2].map(j => { const n = i * 3 + j; return { l, c: people[n % people.length], v: 17 + hash(n, 1) * 13, at: hash(n, 2) * 2 * (l.b - l.a), off: Math.round((hash(n, 3) - .5) * 14) }; }));
  const cars = wide.flatMap((l, i) => [0, 1, 2].map(j => ({ l, img: CARS[(i * 3 + j) % CARS.length], x: l.a + (l.b - l.a) * ((j + hash(i, 6)) / 3 % 1), d: j % 2 ? -1 : 1, v: 34 + hash(i, j, 5) * 16 }))); let last = 0;
  return (time, v, calm, player) => {
    const out = [], dt = calm ? 0 : Math.min(.1, Math.max(0, time - last)), seen = (x, y, w, h) => x < v.x + v.w && x + w > v.x && y < v.y + v.h && y + h > v.y; last = time;
    for (const w of walkers) { const n = w.l.b - w.l.a, q = (w.at + (calm ? 0 : time * w.v)) % (2 * n), x = w.l.a + (q < n ? q : 2 * n - q), y = w.l.y(x) + w.off; if (!seen(x - 14, y - 36, 28, 40)) continue; w.c.dir = q < n ? 'right' : 'left'; w.c.step = q; w.c.moving = !calm; const img = w.c.sprite(time); out.push({ b: y, img, x: Math.round(x - img.width / 2), y: Math.round(y - img.height + 1), s: 7 }); }
    // Traffic keeps to its side and waits for anyone standing in the way.
    for (const c of cars) { const lane = c.d > 0 ? 9 : -7, img = c.img[c.d > 0 ? 0 : 1], ahead = (player.x - c.x) * c.d, stop = Math.abs(player.y - c.l.y(c.x) - lane) < 13 && ahead > -img.width / 2 && ahead < img.width / 2 + 24 || cars.some(o => o !== c && o.l === c.l && o.d === c.d && (o.x - c.x) * c.d > 0 && (o.x - c.x) * c.d < 78); if (!stop) c.x += c.d * c.v * dt; if (c.x > c.l.b - 8) { c.x = c.l.b - 8; c.d = -1; } if (c.x < c.l.a + 8) { c.x = c.l.a + 8; c.d = 1; } const y = c.l.y(c.x) + lane; if (seen(c.x - 40, y - 34, 80, 40)) out.push({ b: y, img, x: Math.round(c.x - img.width / 2), y: Math.round(y - img.height + 3), s: img.width / 2 - 3 | 0 }); }
    return out;
  };
}
