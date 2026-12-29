// Three small money games. Everything runs in the player's browser: no server, no account, no real money.
import { panel, esc } from './ui.js';
import { play } from './sound.js';

const $ = s => document.querySelector(s), usd = v => (v < 0 ? '-$' : '$') + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), whole = v => '$' + Math.round(v).toLocaleString('en-US');
const open = (name, color, body) => { panel(`<h2>${name}</h2><div id="gm" class="gm">${body}</div>`, { cls: 'card game', color }); return $('#gm'); };
const cell = (n, v, note = '') => `<div><dt>${n}</dt><dd>${v}${note && `<small>${note}</small>`}</dd></div>`;

export function gamesMenu() {
  panel(`<h2>Money games</h2><div class="rows">${[['lemonade', 'Lemonade stand', 'Set a price, make a profit'], ['savings', 'Savings machine', 'See money grow over time'], ['scam', 'Scam or safe?', 'Spot the trick']].map(([k, n, t]) => `<button data-game="${k}"><i class="chip"></i><span>${n}</span><small>${t}</small></button>`).join('')}</div>`, { cls: 'list', color: '#e8695a' });
}
export const start = id => ({ lemonade, savings, scam })[id]();

// --- lemonade stand: price, demand, cost, waste and profit over five days
const SKY = [['Hot', 74], ['Sunny', 54], ['Cloudy', 34], ['Rainy', 14]], CUP = .5, DAYS = 5, CASH = 30;
export const demand = (base, price) => base * Math.max(0, 1 - (price - .25) / 3) ** 1.5;
function lemonade() {
  const g = { day: 1, cash: CASH, price: 1.25, cups: 25, log: [] }; const roll = () => { const f = Math.floor(Math.random() * 4); g.forecast = f; g.sky = Math.random() < .75 ? f : Math.min(3, Math.max(0, f + (Math.random() < .5 ? -1 : 1))); }; roll();
  const box = open('Lemonade stand', '#e8695a', ''), max = () => Math.min(80, Math.floor(g.cash / CUP + 1e-9));
  const plan = () => {
    g.cups = Math.min(g.cups, max()); box.innerHTML = `<p class="lead">Day ${g.day} of ${DAYS}. Forecast: <b>${SKY[g.forecast][0]}</b>. Forecasts are right about three times in four.</p><p>Each cup costs ${usd(CUP)} to make. You pay before you sell, and leftovers go down the drain. You have <b>${usd(g.cash)}</b>.</p>
    <label class="field">Price for one cup: <b id="lp"></b><input type="range" id="price" min="0.5" max="3" step="0.25" value="${g.price}"></label><label class="field">Cups to make: <b id="lc"></b><input type="range" id="cups" min="0" max="${max()}" step="1" value="${g.cups}"></label><p class="note" id="ln"></p><div class="row"><button class="go" id="sell">Open the stand</button></div>`;
    const sync = () => { g.price = +$('#price').value; g.cups = +$('#cups').value; $('#lp').textContent = usd(g.price); $('#lc').textContent = g.cups; const need = Math.ceil(g.cups * CUP / g.price - 1e-9); $('#ln').textContent = g.cups ? `You spend ${usd(g.cups * CUP)}. You need to sell ${need} ${need === 1 ? 'cup' : 'cups'} to get that back.` : 'No cups means no risk, and no sales.'; }; box.oninput = sync; sync();
    $('#sell').onclick = () => { play('tap'); const want = Math.round(demand(SKY[g.sky][1], g.price) * (.88 + Math.random() * .24)), sold = Math.min(want, g.cups), made = sold * g.price, spent = g.cups * CUP; g.cash = Math.round((g.cash - spent + made) * 100) / 100; const d = { day: g.day, sky: SKY[g.sky][0], price: g.price, cups: g.cups, want, sold, made, spent, profit: made - spent }; g.log.push(d); result(d); };
  };
  const result = d => { play(d.profit >= 0 ? 'right' : 'wrong');
    const why = !d.cups ? 'You stayed closed, so nothing was won or lost.' : d.want > d.sold ? `${d.want - d.sold} more ${d.want - d.sold === 1 ? 'person' : 'people'} wanted a cup. You ran out, so next time make more or charge more.` : d.cups - d.sold > d.cups * .25 ? `You poured away ${d.cups - d.sold} cups that cost ${usd((d.cups - d.sold) * CUP)} to make. Fewer cups or a lower price would have helped.` : 'You made close to the right number of cups.';
    box.innerHTML = `<p class="lead">Day ${d.day} was <b>${d.sky.toLowerCase()}</b>. You sold ${d.sold} of ${d.cups} cups at ${usd(d.price)}.</p><dl class="figures">${cell('Revenue', usd(d.made), 'Money from customers')}${cell('Cost', usd(d.spent), 'Making the cups')}${cell(d.profit >= 0 ? 'Profit' : 'Loss', `<b class="${d.profit >= 0 ? 'up' : 'down'}">${usd(Math.abs(d.profit))}</b>`, 'Revenue minus cost')}</dl><p>${why}</p><div class="row"><button class="go" id="next">${g.day < DAYS && g.cash >= CUP ? 'Next day' : 'See how you did'}</button></div>`; $('#next').focus({ preventScroll: true });
    $('#next').onclick = () => { play('tap'); if (g.day < DAYS && g.cash >= CUP) { g.day++; roll(); plan(); } else end(); }; };
  const end = () => { const gain = g.cash - CASH, made = g.log.reduce((n, d) => n + d.made, 0), spent = g.log.reduce((n, d) => n + d.spent, 0), waste = g.log.reduce((n, d) => n + d.cups - d.sold, 0);
    box.innerHTML = `<p class="lead">You started with ${usd(CASH)} and finished with <b>${usd(g.cash)}</b>.</p><dl class="figures">${cell('Total revenue', usd(made))}${cell('Total cost', usd(spent))}${cell(gain >= 0 ? 'Profit' : 'Loss', `<b class="${gain >= 0 ? 'up' : 'down'}">${usd(Math.abs(gain))}</b>`)}${cell('Cups wasted', waste)}</dl><h3>What a real business would notice</h3><p>${made && gain < 0 ? `You spent ${usd(spent / made)} for every dollar that came in, so the stand lost money. A business can only do that for so long before its cash runs out.` : made ? `You kept ${(gain / made * 100).toFixed(0)} cents of every dollar that came in. That share is called the <b>profit margin</b>.` : 'You never sold a cup, so there is no profit margin to work out.'} A high price earns more on each cup but scares buyers off. A low price sells more cups but earns little on each. Companies in SandP City face the same choice, along with rent, wages and tax.</p><div class="row"><button class="go" id="again">Play again</button><button class="alt" data-do="close">Done</button></div>`; $('#again').onclick = lemonade; };
  plan();
}

// --- savings machine: what regular saving can add up to
export function grow(first, monthly, rate, years) { let v = first, paid = first; const out = [[v, paid]]; for (let y = 1; y <= years; y++) { for (let m = 0; m < 12; m++) { v = v * (1 + rate / 1200) + monthly; paid += monthly; } out.push([v, paid]); } return out; }
function savings() {
  const s = { first: 100, monthly: 25, rate: 5, years: 30 }, F = [['first', 'Money you start with', 0, 5000, 50, whole], ['monthly', 'Saved every month', 0, 500, 5, whole], ['rate', 'Growth each year', 0, 10, .5, v => v + '%'], ['years', 'Years', 5, 50, 1, v => v]];
  const box = open('Savings machine', '#3f9fb8', `<p class="lead">Move the sliders. Gold is money you put in. Green is growth on top.</p><div class="fields">${F.map(([k, n, a, b, st]) => `<label class="field">${n}: <b id="v-${k}"></b><input type="range" data-k="${k}" min="${a}" max="${b}" step="${st}" value="${s[k]}"></label>`).join('')}</div><div id="sv"></div><p class="note">You choose the growth rate here. Real savings accounts change their rates. Shares can fall as well as rise, and nobody can promise you a number. Prices also rise over the years, so the same dollars will buy less later on.</p>`);
  const draw = () => {
    for (const [k, , , , , f] of F) $('#v-' + k).textContent = f(s[k]); const l = grow(s.first, s.monthly, s.rate, s.years), [v, paid] = l.at(-1), top = Math.max(v, 1), n = l.length - 1, bw = 600 / n;
    const late = s.years > 10 ? grow(s.first, s.monthly, s.rate, s.years - 10).at(-1)[0] : 0;
    const lesson = !(v > 0) ? '<p>Nothing saved yet. Move the first two sliders to begin.</p>' : !s.rate ? '<p>With no growth, you end up with exactly what you put in. Raise the growth slider to see the difference.</p>' : '';
    $('#sv').innerHTML = `<dl class="figures">${cell('You end up with', whole(v))}${cell('You put in', whole(paid))}${cell('Growth', whole(v - paid))}</dl><svg class="bars" viewBox="0 0 600 154" preserveAspectRatio="none" role="img" aria-label="Savings for each year, ending at ${whole(v)}">${l.slice(1).map(([a, b], i) => { const h = a / top * 150, q = b / top * 150, x = i * bw; return `<rect x="${x + bw * .1}" y="${152 - h}" width="${bw * .8}" height="${Math.max(0, h - q)}" fill="#5fd08a"/><rect x="${x + bw * .1}" y="${152 - q}" width="${bw * .8}" height="${q}" fill="#ffc84a"/>`; }).join('')}</svg><p class="ends"><span>Year 1</span><span>Year ${n}</span></p>${lesson ? lesson : late ? `<p>Start 10 years later with the same plan and you would have <b>${whole(late)}</b> on the same date. Growth earns its own growth, so the early years matter most. This is called <b>compound growth</b>.</p>` : '<p>Try 30 years or more to see growth start earning its own growth.</p>'}`;
  };
  box.oninput = e => { const k = e.target.dataset.k; if (k) { s[k] = +e.target.value; draw(); } }; draw();
}

// --- scam or safe: short messages with a lesson after each
export const CASES = [
  ['A message from someone you follow', '"I turned $50 into $2,000 in a week. Send me $50 and I will trade it for you. Guaranteed!"', 1, 'Nobody can guarantee a profit. Quick guaranteed gains, plus sending money to a stranger, is one of the most common tricks there is.'],
  ['Your bank app', 'You open the app yourself. It shows a notice: "Your monthly statement is ready."', 0, 'You opened the app yourself and it asks for nothing. That is an ordinary notice.'],
  ['A text message', '"BANK ALERT: your account is locked. Tap this link and enter your password in the next 10 minutes."', 1, 'Rushing you is the trick. Banks do not text links that ask for your password. Open the app yourself or call the number on the card.'],
  ['A job offer', '"Easy work from home. We will post you a cheque. Cash it, keep $100, and send the rest to our supplier."', 1, 'The cheque is fake. It bounces days later, and the money you sent on was yours.'],
  ['A shop you know', 'You bought trainers from a shop yesterday. An email shows the right order number and a delivery date, and asks for nothing.', 0, 'The details match something you did, and nobody wants money or a password. To be extra careful, check the order on the shop\'s own site.'],
  ['A phone call', '"This is the tax office. You owe $600. Pay with gift cards today or the police will come."', 1, 'No real tax office takes gift cards. Anyone who asks to be paid that way is a scammer.'],
  ['A new coin', 'A famous face in a video says a new crypto coin "can only go up" and to buy in the next hour.', 1, 'Videos can be faked, and nothing can only go up. The people selling often own lots of it and cash out when others buy.'],
  ['A savings account', 'A bank\'s own website offers a rate that "may change", with a page listing the fees and limits.', 0, 'It admits the rate can change and shows its fees. Being open about the downsides is a good sign. You would still compare a few banks.'],
  ['A friend\'s account', 'Your friend messages: "I lost my phone, new number! Can you send me a code you are about to get?"', 1, 'That code unlocks your own account. The friend\'s account may be stolen, so call them on the old number first.'],
  ['A prize', '"You won a game console! Just pay $4.99 postage with a card to claim it."', 1, 'You cannot win a draw you never entered. The small fee is a way to get your card number.'],
  ['A fund\'s web page', 'A fund\'s page says: "The value can go down as well as up. You may get back less than you put in."', 0, 'Honest investments come with warnings like this. It does not make the fund a good choice, but it is telling you the truth about risk.']
];
function scam() {
  const deck = [...CASES].sort(() => Math.random() - .5).slice(0, 8); if (deck.every(c => c[2])) deck[0] = CASES[1]; let i = 0, right = 0; const box = open('Scam or safe?', '#8a5be8', '');
  const ask = () => { const [t, m] = deck[i]; box.innerHTML = `<p class="quiet">${i + 1} of ${deck.length}</p><h3>${esc(t)}</h3><p class="lead note">${esc(m)}</p><div class="row"><button class="go" data-a="1">Scam</button><button class="go" data-a="0">Looks safe</button></div>`; box.querySelector('[data-a]').focus({ preventScroll: true }); };
  const done = () => { box.innerHTML = `<p class="lead">You got <b>${right} of ${deck.length}</b>.</p><h3>Four warning signs</h3><ul><li>It rushes you.</li><li>It promises money with no risk.</li><li>It wants a password, a code or gift cards.</li><li>It tells you to keep it secret.</li></ul><p>If you spot one, stop and talk to an adult you trust. If you have already sent money, tell someone and call the bank straight away. Scams fool careful people too.</p><div class="row"><button class="go" data-r="1">Play again</button><button class="alt" data-do="close">Done</button></div>`; };
  box.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a) { const ok = +b.dataset.a === deck[i][2]; right += ok; play(ok ? 'right' : 'wrong'); box.innerHTML = `<h3>${ok ? 'Right.' : 'Not quite.'} ${deck[i][2] ? 'It is a scam.' : 'This one looks safe.'}</h3><p>${esc(deck[i][3])}</p><div class="row"><button class="go" data-n="1">${i + 1 < deck.length ? 'Next' : 'See your result'}</button></div>`; box.querySelector('button').focus({ preventScroll: true }); } else if (b.dataset.n) { play('tap'); ++i < deck.length ? ask() : done(); } else if (b.dataset.r) scam(); }; ask();
}
