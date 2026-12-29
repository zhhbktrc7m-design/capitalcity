// Characters: four directions, four walk frames, built from the "look" stored in each career file.
import { paint, outline, flip, dark, lite, INK } from './px.js';

function hair(p, s, H, dir) {
  const D = dark(H, .3), L = lite(H, .18), back = dir === 'up', side = dir === 'side';
  if (s === 'afro') { p(4, 1, 12, 2, H); p(3, 2, 14, 7, H); p(2, 4, 16, 6, H); p(3, 9, 3, 3, H); if (!side) p(14, 9, 3, 3, H); p(5, 2, 7, 1, L); p(4, 4, 2, 1, L); if (back) { p(3, 9, 14, 4, H); p(4, 12, 12, 1, D); } if (side) p(3, 8, 6, 5, H); return; }
  if (s === 'fade') { p(5, 3, 10, 3, H); p(5, 6, 10, 1, D); p(7, 3, 5, 1, L); if (back) { p(5, 4, 10, 6, H); p(5, 10, 10, 1, D); } if (side) p(5, 5, 4, 4, D); return; }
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

function person(k, dir, f, mouth, blink) {
  return outline(paint(20, 29, p => {
    const S = k.skin, SD = dark(S, .2), C = k.coat, CD = dark(C, .26), CL = lite(C, .22), G = k.legs, GD = dark(G, .35), shoe = '#2b2238', step = f % 2, up = step ? 0 : 1, front = dir === 'down', side = dir === 'side';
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
    if (k.skirt) { p(bx, 20, bw, 2, G); p(bx - 1, 22, bw + 2, 2, G); p(bx - 1, 23, bw + 2, 1, GD); }
    if (front) {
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

export const HERO_OPTIONS = {
  skin: ['#f6d0ae', '#e0a878', '#b97d50', '#8a5636', '#5e3a28'],
  hair: ['wavy', 'pony', 'spiky', 'fade', 'long', 'afro', 'bun'],
  hairColor: ['#2a1a16', '#6b3d22', '#c98a3a', '#d9542f', '#7c4be0', '#1fa3c9'],
  coat: ['#3f6df0', '#ef4f7b', '#1fb8a6', '#8a5be8', '#f08a2c', '#2f9e5b']
};
export const heroLook = h => ({ ...h, shirt: '#fff6e0', trim: '#ffd15c', legs: '#33406b' });
