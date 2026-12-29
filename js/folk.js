// Townsfolk. They are scripted signposts, not AI: each says one or two fixed, checkable things about the town.
import { createCharacter } from './characters.js';
import { path } from './nav.js';
const WHO = [
  { name: 'Priya', look: { skin: '#a8693f', hair: 'pony', hairColor: '#2a1a16', coat: '#e8963c', legs: '#4a4f86', shirt: '#fff6e0' }, stops: [[31, 20], [35, 30], [42, 21], [38, 37]], says: ['Every building here is a different finance job. The sign over each door says which one.', 'Go inside and you can ask the person there anything you like.'] },
  { name: 'Tom', look: { skin: '#f0c4a0', hair: 'side', hairColor: '#c98a3a', coat: '#4a8f6a', legs: '#4a3a4a', glasses: true, shirt: '#ffffff' }, stops: [[49, 15], [58, 16], [61, 24], [52, 25]], says: ['I used to mix up investment banking and private equity.', 'Bankers advise on a deal, then move on to the next one. Private equity buys the company and has to live with it.'] },
  { name: 'Rosa', look: { skin: '#d9a070', hair: 'long', hairColor: '#4a2a22', coat: '#d1477a', legs: '#33406b', skirt: true, earrings: true, shirt: '#ffe9f3' }, stops: [[28, 36], [20, 36], [16, 25], [26, 25]], says: ['Not sure where to start? Ask two different people the same question.', 'The way their answers differ tells you more than either answer alone.'] },
  { name: 'Ben', look: { skin: '#6f452e', hair: 'fade', hairColor: '#17120f', coat: '#5a78d8', legs: '#2f3350', beard: true, shirt: '#fff1c4' }, stops: [[24, 15], [33, 15], [38, 8], [16, 16]], says: ['The Careers Hall is the big orange roof north of the fountain.', 'There is a table in there that sets the jobs side by side: pay, hours, the lot.'] },
  { name: 'Mei', look: { skin: '#f0cba4', hair: 'bun', hairColor: '#241a22', coat: '#8a5be8', legs: '#3b2a55', shirt: '#fff6e0' }, stops: [[44, 38], [38, 41], [56, 37], [30, 37]], says: ['If you have really done one of these jobs, leave a career review on the purple board.', 'Students need to hear from people who were there.'] }
];
export function townsfolk(world) {
  return WHO.map((w, n) => { const ch = createCharacter(w.look); return Object.assign(ch, { who: w, x: w.stops[0][0] * 16, y: w.stops[0][1] * 16, stop: 0, rest: 1 + n * 1.3, route: [], base: 0 }); }).map(f => (f.update = (dt, player, frozen) => {
    const close = Math.hypot(player.x - f.x, player.y - f.y) < 26; f.moving = false; if (frozen || close) { if (close) f.dir = Math.abs(player.x - f.x) > Math.abs(player.y - f.y) ? (player.x > f.x ? 'right' : 'left') : player.y > f.y ? 'down' : 'up'; return; }
    if (f.rest > 0) { f.rest -= dt; return; }
    if (!f.route.length) { f.stop = (f.stop + 1) % f.who.stops.length; const [x, y] = f.who.stops[f.stop]; f.route = path(world, f, { x: x * 16, y: y * 16 }) ?? []; if (!f.route.length) { f.rest = 3; return; } }
    const t = f.route[0], dx = t.x - f.x, dy = t.y - f.y, d = Math.hypot(dx, dy), s = 30 * dt; if (d <= s) { f.x = t.x; f.y = t.y; f.route.shift(); if (!f.route.length) f.rest = 2 + Math.random() * 4; return; }
    f.x += dx / d * s; f.y += dy / d * s; f.moving = true; f.step += s; f.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
  }, f));
}
export const HOST = { name: 'Ada', look: { skin: '#c98a5e', hair: 'afro', hairColor: '#5a3a2e', coat: '#c0504a', legs: '#4a3040', shirt: '#fff6e0', trim: '#ffd15c', glasses: true, skirt: true } };
