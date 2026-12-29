// Characters: four directions, four walk frames, built from the "look" stored in each career file.
import { paint, outline, flip, dark, lite, mix, INK } from './px.js';

function hair(p, s, H, dir) {
  const D = dark(H, .3), L = lite(H, .18), back = dir === 'up', side = dir === 'side';
  if (s === 'afro') { p(4, 1, 12, 2, H); p(3, 2, 14, 7, H); p(2, 4, 16, 6, H); p(3, 9, 3, 3, H); if (!side) p(14, 9, 3, 3, H); p(5, 2, 7, 1, L); p(4, 4, 2, 1, L); if (back) { p(3, 9, 14, 4, H); p(4, 12, 12, 1, D); } if (side) p(3, 8, 6, 5, H); return; }
  if (s === 'fade') { p(5, 3, 10, 3, H); p(5, 6, 10, 1, D); p(7, 3, 5, 1, L); if (back) { p(5, 4, 10, 6, H); p(5, 10, 10, 1, D); } if (side) p(5, 5, 4, 4, D); return; }
  if (CUTS[s]) return CUTS[s](p, H, D, L, dir);
  p(6, 2, 8, 1, H); p(5, 3, 10, 4, H); p(4, 4, 12, 4, H); p(7, 3, 5, 1, L); p(6, 4, 2, 1, L);
  if (s === 'spiky') for (const [x, h] of [[4, 2], [6, 3], [9, 4], [12, 3], [15, 2]]) { p(x, 4 - h, 1, h, H); p(x - 1, 5 - h, 2, h, H); }
  if (back) {
    const end = s === 'long' ? 18 : s === 'wavy' ? 13 : 12; p(4, 4, 12, end - 4, H); p(5, end, 10, 1, D); p(9, 6, 1, end - 7, D);
    if (s === 'bun') { p(7, 0, 6, 4, H); p(8, 0, 3, 1, L); p(7, 4, 6, 1, D); } if (s === 'pony') { p(8, 6, 4, 11, H); p(8, 6, 4, 1, '#e8586b'); p(9, 17, 2, 1, D); } return;
  }
  if (side) {
    const end = s === 'long' ? 17 : s === 'wavy' ? 12 : 11; p(4, 5, 5, end - 5, H); p(4, end, 4, 1, D); p(9, 7, 4, 1, H); p(13, 7, 2, 1, D);
    if (s === 'bun') { p(2, 2, 4, 5, H); p(3, 2, 2, 1, L); } if (s === 'pony') { p(1, 6, 3, 9, H); p(3, 6, 2, 2, '#e8586b'); p(1, 14, 2, 1, D); } return;
  }
  if (s === 'side') { p(4, 7, 2, 3, H); p(14, 7, 2, 3, H); p(5, 7, 6, 1, H); p(12, 7, 3, 1, D); return; }
  p(4, 7, 2, 4, H); p(14, 7, 2, 4, H); p(6, 7, 3, 2, H); p(10, 7, 4, 1, H); p(13, 8, 1, 1, H); p(9, 7, 1, 1, D);
  if (s === 'long') { p(3, 8, 3, 9, H); p(14, 8, 3, 9, H); p(3, 16, 2, 1, D); p(15, 16, 2, 1, D); }
  if (s === 'wavy') { p(3, 8, 2, 4, H); p(15, 8, 2, 4, H); }
  if (s === 'bun') { p(7, 0, 6, 3, H); p(8, 0, 3, 1, L); } if (s === 'pony') { p(15, 9, 2, 5, H); }
}

// Everyday cuts, drawn with strands and shading. The head fills x 4-15, y 4-13; in side view the face looks right.
const CUTS = {
  buzz(p, H, D, L, dir) { const T = mix(H, '#c08a68', .22); p(6, 3, 8, 1, T); p(5, 4, 10, 2, T); if (dir === 'up') { p(4, 5, 12, 5, T); p(5, 10, 10, 1, D); } else if (dir === 'side') { p(4, 5, 9, 2, T); p(4, 7, 5, 3, T); p(5, 10, 2, 1, D); } else { p(4, 5, 2, 3, T); p(14, 5, 2, 3, T); } for (const [x, y] of [[7, 3], [10, 4], [13, 5], [6, 5], [9, 5]]) p(x, y, 1, 1, D); },
  part(p, H, D, L, dir) {
    p(6, 2, 8, 1, H); p(5, 3, 10, 3, H); p(4, 4, 12, 2, H);
    if (dir === 'up') { p(4, 5, 12, 6, H); p(5, 11, 10, 1, D); p(7, 4, 1, 6, D); p(12, 5, 1, 5, D); p(8, 3, 4, 1, L); return; }
    if (dir === 'side') { p(4, 5, 5, 5, H); p(4, 10, 3, 1, D); p(9, 5, 6, 2, H); p(13, 7, 2, 1, H); p(7, 3, 6, 1, L); p(9, 5, 5, 1, D); return; }
    p(4, 6, 1, 3, D); p(15, 6, 1, 3, D); p(5, 6, 1, 1, H); p(7, 6, 8, 1, H); p(10, 7, 4, 1, H); p(6, 2, 1, 4, D); p(8, 3, 5, 1, L); p(9, 5, 4, 1, L); },
  slick(p, H, D, L, dir) {
    p(6, 2, 8, 1, H); p(5, 3, 10, 2, H); p(4, 4, 12, 2, H);
    if (dir === 'up') { p(4, 5, 12, 7, H); p(6, 12, 8, 1, D); for (const x of [6, 9, 12]) p(x, 3, 1, 8, D); p(7, 3, 2, 3, L); return; }
    if (dir === 'side') { p(3, 5, 6, 6, H); p(3, 11, 4, 1, D); for (const y of [4, 6, 8]) p(4, y, 7 - (y >> 1), 1, D); p(6, 3, 6, 1, L); return; }
    p(4, 6, 1, 4, H); p(15, 6, 1, 4, H); for (const x of [6, 9, 12]) p(x, 3, 1, 3, D); p(7, 2, 2, 3, L); p(11, 3, 1, 2, L); },
  curtains(p, H, D, L, dir) {
    p(6, 2, 8, 1, H); p(5, 3, 10, 2, H); p(4, 4, 12, 3, H);
    if (dir === 'up') { p(4, 5, 12, 8, H); p(5, 13, 10, 1, D); p(9, 3, 1, 9, D); p(6, 5, 1, 6, D); p(13, 5, 1, 6, D); p(6, 3, 3, 1, L); return; }
    if (dir === 'side') { p(4, 5, 5, 7, H); p(4, 12, 4, 1, D); p(9, 5, 6, 2, H); p(12, 7, 2, 3, H); p(12, 10, 1, 1, D); p(7, 3, 5, 1, L); p(7, 6, 1, 5, D); return; }
    p(4, 7, 2, 5, H); p(14, 7, 2, 5, H); p(6, 7, 2, 1, H); p(12, 7, 2, 1, H); p(9, 2, 1, 4, D); p(5, 11, 1, 1, D); p(14, 11, 1, 1, D); p(6, 3, 2, 2, L); p(11, 3, 2, 2, L); },
  taper(p, H, D, L, dir) {
    p(6, 2, 8, 2, H); p(5, 3, 10, 3, H);
    if (dir === 'up') { p(4, 4, 12, 3, H); p(4, 7, 12, 3, D); p(5, 10, 10, 1, mix(D, '#c08a68', .5)); p(7, 3, 2, 1, L); p(11, 4, 2, 1, L); return; }
    if (dir === 'side') { p(5, 4, 9, 2, H); p(4, 5, 4, 4, D); p(4, 9, 3, 1, mix(D, '#c08a68', .5)); p(12, 6, 3, 1, H); p(8, 3, 3, 1, L); p(11, 4, 2, 1, L); return; }
    p(4, 5, 1, 3, D); p(15, 5, 1, 3, D); p(5, 6, 10, 1, H); for (const x of [6, 9, 12]) p(x, 7, 2, 1, H); p(7, 3, 2, 1, L); p(11, 4, 2, 1, L); p(8, 5, 1, 1, D); p(13, 5, 1, 1, D); },
  curly(p, H, D, L, dir) {
    for (const [x, y] of [[5, 1], [8, 0], [11, 1], [3, 3], [13, 3], [6, 3], [10, 3]]) p(x, y, 4, 4, H); p(5, 4, 10, 3, H);
    if (dir === 'up') { for (const [x, y] of [[3, 6], [7, 6], [11, 6], [13, 6], [4, 9], [8, 9], [12, 9]]) p(x, y, 4, 4, H); } else if (dir === 'side') { for (const [x, y] of [[3, 6], [6, 6], [4, 8]]) p(x, y, 3, 4, H); p(11, 6, 4, 2, H); } else { p(3, 6, 2, 4, H); p(15, 6, 2, 4, H); p(6, 7, 2, 1, H); p(10, 7, 3, 1, H); }
    for (const [x, y] of [[6, 2], [9, 1], [12, 2], [4, 5], [14, 5], [8, 4], [11, 5]]) { p(x, y, 2, 1, L); p(x + 1, y + 2, 2, 1, D); } if (dir === 'up') for (const [x, y] of [[5, 8], [9, 8], [13, 8], [7, 11], [11, 11]]) p(x, y, 2, 1, D); },
  locs(p, H, D, L, dir) {
    p(6, 2, 8, 1, H); p(5, 3, 10, 3, H); p(4, 4, 12, 3, H);
    const drop = (x, y, h) => { p(x, y, 1, h, H); p(x + 1, y, 1, h - 1, D); p(x, y + h - 1, 1, 1, L); };
    if (dir === 'up') { for (let i = 0; i < 6; i++) drop(4 + i * 2, 5, 12 - (i % 2)); } else if (dir === 'side') { for (let i = 0; i < 3; i++) drop(3 + i * 2, 5, 12 - i); p(9, 6, 5, 1, H); p(13, 7, 1, 2, H); } else { drop(3, 6, 11); drop(15, 6, 11); p(5, 7, 1, 7, H); p(14, 7, 1, 7, H); p(6, 7, 3, 1, H); p(12, 7, 2, 1, H); }
    for (const x of [6, 9, 12]) p(x, 3, 1, 3, D); p(7, 3, 2, 1, L); p(10, 3, 1, 1, L); },
  braids(p, H, D, L, dir) {
    p(6, 2, 8, 1, H); p(5, 3, 10, 3, H); p(4, 4, 12, 3, H);
    const braid = (x, y, h) => { for (let i = 0; i < h; i += 2) { p(x, y + i, 3, 2, H); p(x + (i % 4 ? 0 : 2), y + i, 1, 1, D); p(x + 1, y + i, 1, 1, L); } p(x, y + h, 3, 1, '#e8b84a'); p(x + 1, y + h + 1, 1, 1, H); };
    if (dir === 'up') { p(4, 5, 12, 6, H); p(9, 3, 1, 8, D); braid(4, 10, 8); braid(13, 10, 8); } else if (dir === 'side') { p(4, 5, 5, 5, H); p(9, 6, 5, 1, H); braid(4, 9, 8); } else { p(4, 7, 1, 4, H); p(15, 7, 1, 4, H); p(6, 7, 2, 1, H); p(12, 7, 2, 1, H); braid(3, 10, 8); braid(14, 10, 8); p(9, 2, 1, 4, D); }
    p(6, 3, 2, 1, L); p(11, 3, 2, 1, L); },
  bob(p, H, D, L, dir) {
    p(6, 1, 8, 2, H); p(5, 2, 10, 4, H); p(4, 3, 12, 4, H);
    if (dir === 'up') { p(3, 5, 14, 9, H); p(4, 14, 12, 1, D); for (const x of [6, 10, 13]) p(x, 5, 1, 8, D); p(6, 2, 5, 1, L); return; }
    if (dir === 'side') { p(3, 5, 7, 9, H); p(3, 14, 6, 1, D); p(10, 6, 5, 2, H); p(5, 6, 1, 7, D); p(8, 6, 1, 7, D); p(7, 2, 5, 1, L); return; }
    p(3, 6, 2, 8, H); p(15, 6, 2, 8, H); p(5, 11, 1, 3, H); p(14, 11, 1, 3, H); p(5, 7, 10, 1, H); p(3, 13, 2, 1, D); p(15, 13, 2, 1, D); for (const x of [7, 10, 13]) p(x, 5, 1, 3, D); p(6, 2, 5, 1, L); p(3, 7, 1, 3, L); },
  layers(p, H, D, L, dir) {
    p(6, 2, 8, 1, H); p(5, 3, 10, 3, H); p(4, 4, 12, 3, H);
    if (dir === 'up') { p(3, 5, 14, 12, H); p(4, 17, 4, 1, H); p(10, 17, 5, 1, H); for (const x of [5, 8, 11, 14]) p(x, 6, 1, 11, D); p(7, 3, 5, 1, L); p(6, 8, 1, 5, L); return; }
    if (dir === 'side') { p(3, 5, 6, 12, H); p(4, 17, 3, 1, D); p(9, 5, 6, 2, H); p(5, 6, 1, 10, D); p(7, 6, 1, 7, L); p(12, 7, 2, 1, H); return; }
    p(3, 6, 2, 11, H); p(15, 6, 2, 11, H); p(5, 9, 1, 7, H); p(14, 9, 1, 7, H); p(5, 6, 2, 2, H); p(9, 6, 6, 1, H); p(12, 7, 3, 1, H); p(8, 2, 1, 4, D); p(4, 9, 1, 7, D); p(15, 9, 1, 7, D); p(9, 3, 4, 1, L); p(3, 8, 1, 4, L); p(16, 8, 1, 4, L); },
  low(p, H, D, L, dir) {
    p(6, 2, 8, 1, H); p(5, 3, 10, 2, H); p(4, 4, 12, 2, H);
    if (dir === 'up') { p(4, 5, 12, 5, H); p(5, 10, 10, 1, D); p(7, 9, 6, 5, H); p(8, 10, 2, 1, L); p(7, 13, 6, 1, D); return; }
    if (dir === 'side') { p(4, 5, 5, 5, H); p(1, 8, 4, 5, H); p(2, 9, 2, 1, L); p(1, 12, 4, 1, D); p(9, 5, 5, 1, H); p(6, 4, 4, 1, L); return; }
    p(4, 6, 1, 5, H); p(15, 6, 1, 5, H); p(5, 6, 3, 1, H); p(12, 6, 3, 1, H); p(9, 2, 1, 3, D); p(6, 3, 2, 1, L); p(11, 3, 2, 1, L); }
};
// Smart clothes for the player. Each draws over the plain body: collar, front, sleeves and hands.
function outfit(p, k, dir, f, S, SD, C, CD, CL) {
  const s = k.style, front = dir === 'down', side = dir === 'side', w = k.shirt, wd = dark(w, .18), bare = s === 'polo' || s === 'dress', sleeve = s === 'knit' ? w : C, sleeveD = s === 'knit' ? wd : CD, cuff = ['suit', 'vest', 'tux', 'blazer'].includes(s) ? w : s === 'oxford' ? CL : null;
  const arm = (x, up, c, skin) => { p(x, 15, 2, 5, c); if (bare) p(x, 17, 2, 3, skin); else if (cuff) p(x, 19, 2, 1, cuff); p(x, 20 - up, 2, 2, skin); };
  if (side) { const sw = f === 1 ? 2 : f === 3 ? -2 : 0, x = 9 + Math.sign(sw); if (s === 'knit' || s === 'oxford' || s === 'polo') p(8, 14, 5, 1, s === 'knit' ? w : CL); if (s === 'turtle') p(9, 13, 5, 2, w); if (['suit', 'vest', 'tux', 'blazer'].includes(s)) { p(12, 14, 1, 4, w); p(11, 14, 1, 4, CL); } p(x, 15, 3, bare ? 2 : 4, sleeveD); if (bare) p(x, 17, 3, 2, SD); p(9 + sw, 18, 3, 2, bare ? S : sleeveD); if (cuff) p(9 + sw, 19, 2, 1, cuff); p(9 + sw, 20, 2, 2, S); return; }
  arm(4, front ? (f === 1 ? 1 : 0) : f === 3 ? 1 : 0, sleeve, S); arm(14, front ? (f === 3 ? 1 : 0) : f === 1 ? 1 : 0, sleeveD, SD);
  if (!front) { if (s === 'turtle') p(8, 13, 4, 1, w); else if (!bare) p(8, 14, 4, 1, s === 'knit' ? w : CL); if (['suit', 'vest', 'tux', 'blazer', 'turtle'].includes(s)) p(9, 18, 1, 3, CD); return; }
  if (s === 'polo') { p(8, 14, 1, 1, CL); p(11, 14, 1, 1, CL); p(9, 14, 2, 1, S); p(7, 15, 2, 1, CL); p(11, 15, 2, 1, CL); p(9, 15, 1, 3, CD); p(10, 15, 1, 1, S); p(10, 17, 1, 1, '#fffaf0'); p(12, 17, 1, 1, CL); }
  else if (s === 'oxford') { p(9, 14, 2, 1, S); p(7, 14, 2, 2, CL); p(11, 14, 2, 2, CL); p(8, 15, 1, 1, CD); p(11, 15, 1, 1, CD); p(9, 15, 2, 5, CL); for (const y of [16, 18]) p(10, y, 1, 1, CD); p(12, 17, 1, 1, CD); }
  else if (s === 'knit') { p(8, 14, 4, 1, w); p(9, 15, 2, 1, w); p(9, 16, 2, 2, k.tie); p(9, 15, 2, 1, k.tie); p(8, 15, 1, 2, CL); p(11, 15, 1, 2, CL); p(8, 17, 1, 1, CL); p(11, 17, 1, 1, CL); for (let x = 6; x < 14; x += 2) p(x, 20, 1, 1, CL); }
  else if (s === 'dress') { p(8, 14, 4, 1, S); p(9, 15, 2, 1, S); p(9, 16, 2, 1, '#ffd15c'); p(6, 19, 8, 1, k.trim); }
  else if (s === 'turtle') { p(8, 13, 4, 7, w); p(8, 14, 4, 1, wd); p(7, 14, 1, 6, CL); p(12, 14, 1, 6, CD); p(8, 20, 4, 1, dark(w, .35)); p(9, 21, 2, 3, k.legs); }
  else {
    p(8, 14, 4, 3, w); p(9, 17, 2, 2, w); p(8, 14, 1, 1, wd); p(11, 14, 1, 1, wd); const lap = s === 'tux' ? '#0f0c16' : CL; p(7, 14, 1, 3, lap); p(12, 14, 1, 3, lap); p(8, 16, 1, 2, lap); p(11, 16, 1, 2, lap);
    if (s === 'vest') { p(8, 17, 4, 3, k.trim); p(9, 18, 1, 1, '#fffaf0'); }
    if (s === 'tux') { p(8, 14, 1, 2, '#0f0c16'); p(11, 14, 1, 2, '#0f0c16'); p(9, 14, 2, 1, '#2d2838'); p(9, 16, 1, 1, '#0f0c16'); p(13, 16, 1, 1, '#d8405a'); }
    else if (s === 'blazer') { p(9, 14, 2, 1, S); p(9, 15, 1, 1, S); p(9, 19, 1, 1, '#ffd15c'); p(12, 17, 1, 1, w); }
    else { p(9, 14, 2, 1, dark(k.tie)); p(9, 15, 2, s === 'vest' ? 3 : 4, k.tie); p(10, 16, 1, 2, lite(k.tie, .3)); p(13, 16, 1, 1, w); }
    if (s !== 'blazer') p(10, 19, 1, 1, CD);
  }
}
function person(k, dir, f, mouth, blink) {
  return outline(paint(20, 29, p => {
    const S = k.skin, SD = dark(S, .2), C = k.coat, CD = dark(C, .26), CL = lite(C, .22), G = k.bareLegs ? S : k.legs, GD = dark(G, .35), shoe = '#2b2238', step = f % 2, up = step ? 0 : 1, front = dir === 'down', side = dir === 'side';
    // legs
    if (side) {
      if (!step) { p(8, 21, 4, 6, G); p(8, 21, 1, 6, GD); p(8, 27, 5, 1, shoe); p(8, 26, 4, 1, shoe); }
      else { const a = f === 1 ? G : GD, b = f === 1 ? GD : G; p(6, 21, 3, 4, b); p(5, 24, 3, 2, b); p(4, 26, 4, 1, shoe); p(10, 21, 3, 5, a); p(11, 24, 3, 2, a); p(11, 26, 4, 2, shoe); }
    } else {
      const l = f === 1 ? 2 : 0, r = f === 3 ? 2 : 0; p(7, 21, 6, 2, GD); p(6, 21, 3, 6 - l, G); p(11, 21, 3, 6 - r, G); p(6, 26 - l, 3, 2, shoe); p(11, 26 - r, 3, 2, shoe);
    }
    p.g.translate(0, up);
    // body
    const bx = side ? 7 : 6, bw = side ? 6 : 8; p(bx, 14, bw, 7, C); p(bx, 14, bw, 1, CL); p(bx + bw - 1, 15, 1, 6, CD); p(bx, 20, bw, 1, k.belt ?? CD);
    if (k.long) { p(bx - 1, 18, bw + 2, 6, C); p(bx - 1, 23, bw + 2, 1, CD); p(bx + bw, 18, 1, 6, CD); }
    if (k.skirt) { const Q = k.legs; p(bx, 20, bw, 2, Q); p(bx - 1, 22, bw + 2, 2, Q); p(bx - 1, 23, bw + 2, 1, dark(Q, .35)); }
    if (k.style) outfit(p, k, dir, f, S, SD, C, CD, CL);
    else if (front) {
      p(8, 14, 4, 5, k.shirt); p(9, 18, 2, 1, dark(k.shirt, .2)); p(8, 14, 1, 2, SD); p(9, 14, 2, 1, S); p(11, 14, 1, 2, SD);
      if (k.tie) { p(9, 15, 2, 5, k.tie); p(9, 19, 2, 1, dark(k.tie)); } if (k.vest) { p(7, 15, 1, 5, k.trim); p(12, 15, 1, 5, k.trim); } if (k.long) p(9, 19, 1, 5, CD);
      p(4, 15, 2, 5, C); p(4, 15, 1, 5, CL); p(14, 15, 2, 5, CD); const a = f === 1 ? 1 : 0, b = f === 3 ? 1 : 0; p(4, 20 - a, 2, 2, S); p(14, 20 - b, 2, 2, SD);
    } else if (side) { const sw = f === 1 ? 2 : f === 3 ? -2 : 0; p(9 + (sw > 0 ? 1 : sw < 0 ? -1 : 0), 15, 3, 4, CD); p(9 + sw, 18, 3, 2, CD); p(9 + sw, 20, 2, 2, S); }
    else { p(4, 15, 2, 5, C); p(14, 15, 2, 5, CD); p(4, 20 - (f === 3), 2, 2, S); p(14, 20 - (f === 1), 2, 2, SD); p(9, 15, 1, 5, CD); }
    // head
    p(5, 4, 10, 10, S); p(4, 7, 12, 5, S); p(6, 13, 8, 1, SD);
    const eye = (x) => blink ? p(x, 11, 1, 1, dark(S, .5)) : (p(x, 9, 1, 2, INK), p(x, 8, 1, 1, dark(k.hairColor, .2)));
    if (front) {
      if (k.beard) { p(5, 11, 10, 3, dark(k.hairColor, .05)); p(6, 11, 8, 1, S); p(8, 12, 4, 1, dark(S, .45)); }
      eye(7); eye(12); p(6, 11, 1, 1, mix2(S)); p(13, 11, 1, 1, mix2(S)); if (!k.beard) mouth ? p(9, 12, 2, 1, '#8c2f3f') : p(9, 12, 2, 1, dark(S, .38)); else if (mouth) p(9, 12, 2, 1, '#8c2f3f');
      if (k.moustache) p(7, 11, 6, 1, k.hairColor);
    } else if (side) { eye(13); p(16, 10, 1, 1, S); p(12, 11, 1, 1, mix2(S)); if (k.beard) p(9, 11, 6, 3, k.hairColor); else p(14, 12, 1, 1, mouth ? '#8c2f3f' : dark(S, .38)); if (k.moustache) p(12, 11, 4, 1, k.hairColor); p(9, 10, 1, 2, SD); }
    hair(p, k.hair, k.hairColor, dir);
    if (front && k.glasses) { p(6, 8, 3, 1, '#3a3050'); p(11, 8, 3, 1, '#3a3050'); p(6, 11, 3, 1, '#3a3050'); p(11, 11, 3, 1, '#3a3050'); p(5, 9, 1, 2, '#3a3050'); p(9, 9, 2, 1, '#3a3050'); p(14, 9, 1, 2, '#3a3050'); p(8, 9, 1, 1, '#ffffff'); p(13, 9, 1, 1, '#ffffff'); }
    if (side && k.glasses) { p(12, 8, 3, 1, '#3a3050'); p(12, 11, 3, 1, '#3a3050'); p(9, 9, 3, 1, '#3a3050'); }
    if (k.goggles && !(dir === 'up')) { p(side ? 9 : 5, 4, side ? 7 : 10, 3, '#38405e'); p(side ? 12 : 6, 4, 3, 2, '#7ef0ff'); if (!side) p(11, 4, 3, 2, '#7ef0ff'); } else if (k.goggles) p(4, 5, 12, 2, '#38405e');
    if (k.hat === 'bowler') { const T = '#4a3340'; p(5, 0, 10, 5, T); p(6, 0, 6, 1, lite(T, .3)); p(5, 3, 10, 1, k.trim); p(3, 5, 14, 1, T); }
    if (k.earrings && dir !== 'up') { p(side ? 9 : 4, 12, 1, 1, '#ffd15c'); if (!side) p(15, 12, 1, 1, '#ffd15c'); }
  }));
}
const mix2 = s => { const r = parseInt(s.slice(1, 3), 16); return r > 170 ? '#f09a86' : dark(s, .12); };

export function createCharacter(look) {
  const k = { shirt: '#fff6e0', trim: '#ffd15c', legs: '#33406b', ...look }, cache = {};
  const get = (dir, f, m, b) => cache[dir + f + m + b] ??= dir === 'left' ? flip(person(k, 'side', f, m, b)) : person(k, dir === 'right' ? 'side' : dir, f, m, b);
  return { look: k, x: 0, y: 0, dir: 'down', moving: false, step: 0, talking: false, thinking: false,
    sprite(t) { const f = this.moving ? Math.floor(this.step / 9) % 4 : 0, m = this.talking && Math.floor(t * 7) % 2; return get(this.dir, f, m ? 1 : 0, (t + k.skin.charCodeAt(3) / 9) % 3.7 < .13 ? 1 : 0); } };
}
// Head and shoulders for the dialogue box.
export function portrait(look, talking) { const k = { shirt: '#fff6e0', trim: '#ffd15c', legs: '#33406b', ...look }, s = person(k, 'down', 0, talking ? 1 : 0, 0); return paint(24, 22, p => p.g.drawImage(s, 1, 0)); }

// What the player can choose. Each outfit turns the picked colour into a full set of clothes.
const OUTFITS = {
  jacket: ['Jacket', () => ({ shirt: '#fff6e0', trim: '#ffd15c', legs: '#33406b' })],
  suit: ['Suit and tie', c => ({ style: 'suit', shirt: '#ffffff', tie: tieFor(c), legs: dark(c, .18) })],
  threepiece: ['Three-piece suit', c => ({ style: 'vest', shirt: '#ffffff', tie: tieFor(c), trim: mix(c, '#c8b9a0', .4), legs: dark(c, .18) })],
  skirtsuit: ['Skirt suit', c => ({ style: 'suit', shirt: '#fff6ee', tie: '#fff6ee', legs: dark(c, .18), skirt: true })],
  tuxedo: ['Tuxedo', c => ({ style: 'tux', shirt: '#ffffff', legs: dark(c, .3) })],
  blazer: ['Blazer and chinos', () => ({ style: 'blazer', shirt: '#eaf2ff', legs: '#c0a072', belt: '#6b4226' })],
  oxford: ['Oxford shirt', c => ({ style: 'oxford', shirt: '#ffffff', legs: luma(c) > 120 ? '#2f3a5c' : '#c0a072', belt: '#6b4226' })],
  polo: ['Polo shirt', c => ({ style: 'polo', shirt: '#ffffff', legs: luma(c) > 120 ? '#3a4668' : '#c0a072', belt: '#6b4226' })],
  sweater: ['Sweater vest', c => ({ style: 'knit', shirt: '#ffffff', tie: tieFor(c), legs: '#4a4658' })],
  overcoat: ['Overcoat', c => ({ style: 'turtle', shirt: luma(c) > 120 ? '#2b2733' : '#ece4d6', legs: '#2b2f45', long: true })],
  dress: ['Dress', c => ({ style: 'dress', trim: dark(c, .3), legs: c, skirt: true })]
};
const luma = c => [1, 3, 5].reduce((t, i, n) => t + parseInt(c.slice(i, i + 2), 16) * [.3, .59, .11][n], 0);
const tieFor = c => { const [r, , b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return r > b + 30 ? '#2f4a8c' : '#b8324a'; };
export const HERO_OPTIONS = {
  outfit: Object.entries(OUTFITS).map(([id, [name]]) => [id, name]),
  hair: [['part', 'Side part'], ['taper', 'Taper fade'], ['slick', 'Slicked back'], ['curtains', 'Curtains'], ['buzz', 'Buzz cut'], ['curly', 'Curls'], ['locs', 'Locs'], ['afro', 'Afro'], ['fade', 'Short fade'], ['spiky', 'Spiky'], ['layers', 'Long layers'], ['bob', 'Bob and fringe'], ['braids', 'Two braids'], ['low', 'Low bun'], ['pony', 'Ponytail'], ['bun', 'Top bun'], ['wavy', 'Wavy'], ['long', 'Long']],
  skin: ['#f8dcc0', '#f6d0ae', '#e0a878', '#c98f60', '#b97d50', '#8a5636', '#5e3a28'],
  hairColor: ['#211917', '#3d2619', '#6b3d22', '#94643a', '#c98a3a', '#e2c07a', '#8f3f22', '#d9542f', '#a9a5a8', '#7c4be0', '#1fa3c9'],
  coat: ['#26345e', '#3c3f4d', '#25222e', '#7c2a3f', '#b98a54', '#ece6dc', '#8fb6e0', '#3f6df0', '#1fb8a6', '#2f9e5b', '#8a5be8', '#ef4f7b', '#f08a2c']
};
export const heroLook = h => ({ ...h, ...(OUTFITS[h.outfit] ?? OUTFITS.jacket)[1](h.coat), ...(h.outfit === 'dress' ? { bareLegs: true } : {}) });
