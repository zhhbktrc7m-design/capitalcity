// Hidden things: lost pennies, the wishing fountain, the duck, and two secret codes. Nothing here is needed to play.
import { say, toast, panel, closePanel, esc } from './ui.js';
import { play } from './sound.js';
import { blocked } from './nav.js';
import * as exchange from './exchange.js';

const KEY = 'capital-city-extras', s = { pennies: [], coins: 0 }; try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); if (Array.isArray(o.pennies)) s.pennies = [...new Set(o.pennies.filter(n => Number.isInteger(n) && n >= 0 && n < 12))]; if (Number.isFinite(o.coins)) s.coins = o.coins; } catch { /* private mode */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* not kept */ } };
const FACTS = [
  ['The rule of 72', 'Divide 72 by a yearly growth rate and you get roughly how many years money takes to double. At 6% a year, that is about 12 years.'],
  ['Getting back to even', 'If something falls 50%, it has to rise 100% to get back to where it was. Big losses are hard to undo.'],
  ['Inflation', 'If prices rise 3% a year, something that costs $10 today will cost about $13.44 in ten years.'],
  ['Card debt', 'Owe $1,000 on a card at 24% a year, pay nothing, and after one year you owe about $1,268.'],
  ['The word "bank"', 'It comes from an old Italian word for bench, where money changers did business.'],
  ['Small fees', 'On $10,000, a fund that charges 1% costs $100 in a year. One that charges 0.05% costs $5.'],
  ['Pay yourself first', 'Many savers move money into savings the day they get paid, before they can spend it.'],
  ['Gross and net', 'Gross pay is what a job offers. Net pay is what reaches you after tax and other deductions. Rent gets paid from net.'],
  ['The word "salary"', 'It comes from the Latin word salarium, which is linked to sal, the word for salt.'],
  ['Rainy day money', 'A common goal is enough savings to cover three to six months of bills, kept somewhere easy to reach.'],
  ['A dollar a day', 'Save $1 a day and you have $365 after a year, before it earns anything at all.'],
  ['Wants and needs', 'Waiting a day before buying something you want is free, and it stops a lot of purchases you would regret.']
];
// Where the pennies lie, in tiles: the first six in the town, the rest in S&P City, measured from its square.
const LIE = [[3, 24], [73, 25], [40, 50], [48, 9], [17, 31], [73, 43]], CITY = [[-19, -9], [20, 8], [-40, -40], [42, 24], [-45, 52], [60, -40]];
export function scatter(w) {
  if (w.pennied) return; w.pennied = true; const l = w.id === 'town' ? LIE.map(([x, y], i) => [i, x * 16, y * 16]) : CITY.map(([x, y], i) => [i + 6, w.centre.x + x * 16, w.centre.y + y * 16]);
  // A penny that would land in or behind something rolls to the nearest open ground.
  const free = (x, y) => !blocked(w, x, y) && ![[-9, 0], [9, 0], [0, -9], [0, 9]].some(([a, b]) => blocked(w, x + a, y + b)) && !w.things.some(t => t.base > y && x > t.x - 5 && x < t.x + (t.w ?? t.img.width) + 5 && y > t.y - 5 && y < t.y + (t.h ?? t.img.height) + 5);
  const roll = (x, y) => { for (let r = 0; r < 200; r += 8) for (let a = 0; a < 12; a++) { const u = Math.round(x + Math.cos(a / 1.91) * r), v = Math.round(y + Math.sin(a / 1.91) * r); if (free(u, v)) return [u, v]; } return [x, y]; };
  for (const [n, a, b] of l) if (!s.pennies.includes(n)) { const [x, y] = roll(a, b); w.spots.push({ kind: 'penny', n, label: 'Pick up the penny', x, y, r: 15, hit: [x - 8, y - 10, 16, 16] }); }
}
export const allFound = () => s.pennies.length === 12;
export function pickUp(w, spot, end) {
  const at = w.spots.indexOf(spot); if (at < 0) return end(); w.spots.splice(at, 1); if (!s.pennies.includes(spot.n)) s.pennies.push(spot.n); save(); play('right'); const [t, m] = FACTS[spot.n], left = 12 - s.pennies.length;
  say({ name: t, sub: left ? `Lost penny ${s.pennies.length} of 12` : 'That was the last penny', color: '#c9743a', text: m + (left ? '' : ' The town cat has noticed you. It thinks you are lucky, and it is going to follow you around town.'), options: [{ label: left ? 'Pocket it' : 'Hello, cat', act: end }] });
}
export function jar() { panel(`<h2>Lost pennies</h2><p class="lead">${s.pennies.length} of 12 found. Six are in Capital City and six are in S&P City. Look for a small glint on the ground.</p>${s.pennies.map(n => `<h3>${esc(FACTS[n][0])}</h3><p>${esc(FACTS[n][1])}</p>`).join('')}<div class="row"><button class="go" data-do="close">Keep looking</button></div>`, { cls: 'card', color: '#c9743a' }); }
export const found = () => s.pennies.length;

const WISH = ['Plop. The fountain is now one coin richer than it was, which is how most savings start.', 'Plop. You wish for a million dollars. The fountain suggests starting with ten.', 'Plop. That coin was a cost. If the wish comes true, it was an investment.', 'Plop. You wish to buy low and sell high. So did everyone else who stood here.', 'Plop. A fish swims past and checks the date on your coin.', 'Plop. Somewhere, an accountant writes this down.'];
export function fountain(end) { s.coins++; save(); play('open'); const n = s.coins; say({ name: 'The wishing fountain', sub: `Coins you've tossed: ${n}`, color: '#3f9fb8', text: n % 10 === 0 ? `Plop. That is ${n} pretend coins. At a dollar each, you would have $${n} in a jar instead. Small amounts are easy to ignore until you count them.` : WISH[(n - 1) % WISH.length], options: [{ label: 'Toss another', act: () => fountain(end) }, { label: 'Walk on', act: end }] }); }
const QUACK = ['Quack.', 'Quack? Quack quack.', 'The duck looks at you as if you should already know this.', 'The duck explains that programmers solve problems by talking to a rubber duck. It would like you to know that it is not rubber.', 'The duck says it follows one fund, for personal reasons. It is called the Invesgo QQQuack.'];
let quacks = 0; export function duck(end) { play('quack'); const n = Math.min(quacks++, QUACK.length - 1); say({ name: 'A duck', color: '#ffc84a', text: QUACK[n], options: [...(n === QUACK.length - 1 ? [{ label: 'Look up the QQQuack fund', act: () => { end(); exchange.open('research', 'QQQAK'); } }] : [{ label: 'Ask the duck again', act: () => duck(end) }]), { label: 'Back away slowly', act: end }] }); }

// --- secret codes: the old arrow-key code rains coins, and typing "moon" sends up a rocket
const CODE = 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight KeyB KeyA'; let typed = [], rain = 0, rocket = 0;
export const coinRain = () => { rain = 7; play('right'); toast('It is raining pretend money. Sadly, you can\'t spend it'); };
export const launch = () => { closePanel(); rocket = 6; play('travel'); toast('To the moon! Real shares rarely go in a straight line'); };
addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; typed.push(e.code); typed = typed.slice(-10); if (typed.join(' ') === CODE) coinRain(); if (typed.slice(-4).join() === 'KeyM,KeyO,KeyO,KeyN') launch(); });
// Drawn over the finished picture, in screen pixels.
export function sky(p, W, H, dt, calm) {
  if (rain > 0) { rain -= dt; if (!calm) for (let i = 0; i < 60; i++) { const t = ((i * 37 % 100) / 100 + (7 - rain) * (.35 + (i % 5) * .06)) % 1, x = i * 97 % W, y = t * (H + 20) - 10 | 0, w = [5, 3, 1, 3][Math.floor(rain * 9 + i) % 4]; p(x - (w >> 1), y, w, 5, '#ffc84a'); p(x - (w >> 1), y + 4, w, 1, '#b0741c'); } }
  if (rocket > 0) { rocket -= dt; const t = 6 - rocket, y = H - (calm ? H * .6 : t * t * H / 22) | 0, x = W * .7 | 0; p(x - 4, y, 9, 18, '#f4eefc'); p(x - 2, y - 5, 5, 5, '#e2445c'); p(x - 1, y + 4, 3, 4, '#5b8df0'); p(x - 7, y + 12, 3, 7, '#e2445c'); p(x + 5, y + 12, 3, 7, '#e2445c'); const f = 5 + (t * 20 | 0) % 5; p(x - 2, y + 18, 5, f, '#ffc84a'); p(x - 1, y + 18, 3, f + 4, '#ff8a4c'); }
}
// Pennies glint now and then, so a careful eye can find them.
export function glints(p, w, time) { for (const q of w.spots) if (q.kind === 'penny') { const x = Math.round(q.x), y = Math.round(q.y) - 2; p(x - 2, y - 1, 4, 3, '#7a3f22'); p(x - 1, y - 1, 2, 2, '#d98a52'); const t = (time + q.n * .7) % 3; if (t < .35) { p(x, y - 5, 1, 7, '#fff6d8'); p(x - 3, y - 2, 7, 1, '#fff6d8'); } } }
