// Answers written in advance, so the guides can always say something useful, however many people are playing.
// exact(): the questions on the buttons. fallback(): any question at all, when the live AI is resting or can't be reached.
// Everything about a career comes from its own notes in data/careers. Nothing here pretends to be a live reply: the chat marks it.
import { careers } from './data.js';

let bank = null, loading = null;
export const loadSaved = () => loading ??= fetch('data/saved.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(j => bank = j).catch(() => { loading = null; });

const low = s => s ? /^([A-Z]{2,}|[A-Z][a-z]*[A-Z&]|Python|Excel|Value at|Bloomberg|Series|C\+\+)/.test(s) ? s : s[0].toLowerCase() + s.slice(1) : '';
const and = l => { const busy = l.some(s => /[,;:]/.test(s)), t = l.map(s => s.replace(/; /g, ', ')); return t.length < 2 ? t.join('') : busy ? t.slice(0, -1).join('; ') + '; and ' + t.at(-1) : t.slice(0, -1).join(', ') + ' and ' + t.at(-1); };
const title = s => s.split(' ').map(w => /[A-Z].*[A-Z&]/.test(w) ? w : w.toLowerCase()).join(' ');
// Some notes carry instructions meant for the live AI. Players shouldn't see those.
const clean = s => s.split(/(?<=[.!?])\s+/).filter(x => !/don't quote|^Be clear/.test(x)).join(' ').replace(/ (is|are) loaded/g, ' $1 available');
const stop = s => /[.!?]$/.test(s) ? s : s + '.';
const money = k => k >= 1000 ? `$${(k / 1000).toFixed(k % 1000 ? 1 : 0)}M` : `$${k}K`, span = b => b.lo === b.hi ? `about ${money(b.lo)}` : `${money(b.lo)} to ${money(b.hi)}`;
const BASIS = { base: 'base pay only', total: 'total pay', mixed: 'a mix of base and total pay' }, NEAR = 'These are US estimates, and pay varies by firm, city and year.';
const band = (c, i) => { const b = c.pay.bands[i]; return `${b.who}: ${span(b)} (${BASIS[b.basis]})`; };

// What each kind of question gets. Every entry gives a few versions, so asking again adds something new.
const SAY = {
  day: c => [bank.starters[c.id][c.starters[0]], `Here's how the hours of a realistic Tuesday go, early in this career:\n\n${c.tuesday.join('\n\n')}`],
  years: c => { const at = y => c.ladder.findLast(l => y >= parseInt(l.years)) ?? c.ladder[0]; return [`Here's roughly where people are, if things go well.\n\nAfter 5 years, many are at the ${title(at(5).title)} stage. After 10, ${title(at(10).title)}. After 20, a few reach ${title(c.ladder.at(-1).title)}, but there are far fewer of those jobs, and plenty of people choose something else.\n\nOn pay, the best figures I have are:\n\n${[0, 1, 2].map(i => band(c, i)).join('\n\n')}\n\n${NEAR} ${clean(c.pay.unknown)}`]; },
  pay: c => [`${band(c, 0)}.\n\nLater on, ${low(band(c, 1))}. At the senior end, ${low(band(c, 2))}.\n\n${c.pay.structure.slice(0, 2).join(' ')}\n\n${NEAR}`, `${c.pay.facts.slice(0, 3).join('\n\n')}\n\n${clean(c.pay.unknown)}`, SAY.years(c)[0]],
  hours: c => [`About ${c.hours.low} to ${c.hours.high} hours a week is typical. ${c.hours.note}\n\nFor comparison, a standard full-time job is 40 hours. The number alone doesn't tell you how it feels: the hardest part people describe is this. ${c.hardest}`, SAY.day(c)[1]],
  hiring: c => [`How competitive is it? ${stop(c.scoreNote.competition)}\n\n${c.recruiting.slice(0, 3).join('\n\n')}\n\nThe usual first jobs are ${and(c.entry.map(title))}.`, `What employers tend to look for:\n\n${c.qualifications.map(stop).join('\n\n')}`],
  study: c => [`Useful majors include ${and(c.majors.map(low))}. The subject matters less than people think. Strong grades and proof you can do the work count for more.\n\nWhat employers tend to look for:\n\n${c.qualifications.slice(0, 4).map(stop).join('\n\n')}\n\nIn high school, maths, economics or business if it's offered, and clear writing all help.`, SAY.hiring(c)[0]],
  degree: c => [`Usually, yes. Most employers here expect a bachelor's degree for a first job, and there are only a few exceptions.\n\nWhat they tend to look for:\n\n${c.qualifications.slice(0, 4).map(stop).join('\n\n')}\n\nThe college's name matters less at some firms than others. If cost is a worry, community college first and then a transfer is a route plenty of people take.`, SAY.study(c)[0]],
  grades: c => [`There's no official cut-off, and it depends on the firm. The most competitive ones often look for around 3.5 or higher in college, while many others care more about what you can do.\n\nHow competitive is it here? ${stop(c.scoreNote.competition)}\n\nIf a grade is low, an upward trend, a relevant internship and a good explanation all help.`, SAY.study(c)[0]],
  maths: c => [c.id === 'risk-quant' ? `Yes, more than in any other career here. Quant jobs lean on probability, statistics and programming every day. Risk jobs need less, but you should enjoy numbers.\n\nIt's a skill you can build. If maths is hard now but interesting, keep going. If you dread it, one of the other six careers will probably suit you better.` : `You need to be comfortable with numbers, but not a maths genius. Most of the work is percentages, basic algebra and careful checking, and a spreadsheet does the sums.\n\nWhat matters more is spotting when a number looks wrong and explaining what it means.\n\nIf you love advanced maths, look at risk and quant. That's where it gets used every day.`, SAY.skills(c)[0]],
  skills: c => [`On the technical side: ${and(c.technical.map(low))}.\n\nWith people: ${and(c.interpersonal.map(low))}.\n\nMost of the technical part can be taught on the job or in college. The people part is worth practising now, in clubs, teams or a weekend job.`, `One thing people wish they'd known sooner. ${c.wish}`],
  hard: c => [`${c.hardest}\n\nThe other downsides people name: ${and(c.cons.map(low))}.\n\nAnd one thing many wish they'd known at the start. ${c.wish}`],
  good: c => [`The upsides people name most: ${and(c.pros.map(low))}.\n\nTo be fair about it, the downsides are real too: ${and(c.cons.slice(0, 3).map(low))}.\n\nWhich of those would matter most to you?`, SAY.hard(c)[0]],
  fit: c => [`Someone who'd be miserable with the downsides should think twice: ${and(c.cons.slice(0, 3).map(low))}.\n\nIt tends to suit people who are good at ${and(c.interpersonal.slice(0, 3).map(low))}, or who'd enjoy learning to be.\n\nThe hardest part is worth sitting with before you decide. ${c.hardest}`, SAY.good(c)[0]],
  path: c => [`The ladder usually looks like this:\n\n${c.ladder.map(l => `${l.title} (${l.years.replace('yrs', 'years')}): ${l.does}`).join('\n\n')}\n\nNot everyone climbs every step, and that's fine. People also move on to ${and(c.exits.slice(0, 4).map(low))}.`],
  leave: c => [`People often move on to ${and(c.exits.map(low))}.\n\nThat's one of the useful questions to ask about any first job: what does it let you do next? The skills that travel best from here are ${and(c.technical.slice(0, 2).map(low))}.`],
  firms: c => [`Quite a lot, and the choice of firm can matter as much as the choice of career.\n\n${c.firms.join('\n\n')}`],
  ai: c => [`${clean(c.ai)}\n\nThe safest bet is to get good at the parts a machine does badly: asking the right question, spotting an answer that looks wrong, and being someone people trust.`],
  craft: c => [`${c.focus}\n\nHere's an example. ${c.scenarios[0]}`, `Another example of the work. ${c.scenarios[1]}`, SAY.day(c)[0]]
};
const ASKS = [
  ['grades', /\bgpa\b|\bgrades?\b|test scores?|\bsat\b/i],
  ['degree', /(need|without|have to|must|skip|no).{0,16}(degree|college|university)|degree (needed|required|necessary)/i],
  ['maths', /\bmaths?\b(?!.*(major|class|course))|good (at|with) numbers/i],
  ['years', /\b(after|in) (\d+|five|ten|twenty)\b.*\byears?|\d+ years? (in|from now|later)|10 years/i],
  ['fit', /who (should|shouldn|would)|\b(right|good|fit|suit(ed|able)?) (for|to)? ?(me|you|someone|people)|should i (be|do|become|go|choose|pick)|am i|shy|introvert|personality|be (any )?good at (this|it)/i],
  ['ai', /\ba\.?i\.?\b|artificial|robot|automat|replace|chatgpt|future of/i],
  ['pay', /\bpa(y|id|ys|ying)\b|salar|\bearn|how much.*\b(make|money|you|they|get)\b|make (a lot|good|much)|bonus|wage|income|compensation|\brich\b/i],
  ['hours', /\bhours?\b|work.?life|balance|overtime|weekends?|vacation|holidays?|free time|stress|busy|tired|sleep/i],
  ['study', /\bmajor|college|universit|degree|\bgpa\b|grades|school|class(es)?\b|course|study|\bmba\b|\bcfa\b|\bcfp\b|\bcpa\b|licen[cs]e|certificat|high.?school|exam/i],
  ['hiring', /\bget (in\b|into|a job|hired|started)|\bbreak in|become|intern|interview|hire|hiring|recruit|resume|\bcv\b|first job|compet|start(ing)? out|qualif|network|apply/i],
  ['skills', /skill|good at|math|excel|coding|\bcode\b|program|python|talent|need to know|learn/i],
  ['hard', /hard(est)?|worst|difficult|downside|\bcons?\b|hate|dislike|regret|bad (part|thing|side)|challeng|wish/i],
  ['good', /best (part|thing)|\bpros?\b|upside|enjoy|like (about|most)|favou?rite (part|thing)|\bfun\b|boring|worth it|good job|rewarding/i],
  ['leave', /\bquit|\bleave|after this|exit|next job|switch|change (jobs|careers)/i],
  ['path', /path|ladder|promot|move up|career (go|look)|senior|\bboss|job titles?|levels?|partner|director|\bceo\b|\bcfo\b/i],
  ['firms', /\bfirms?\b|companies|employers?|where (do|can|would) (you|i|people)|(kinds?|types?) of (firm|bank|compan|job|fund)|different (firm|bank|place|compan)/i],
  ['day', /\bday\b|tuesday|\bweek\b|routine|typical|schedule|morning/i],
  ['craft', /what (do|does) (you|your (company|job|team)|this job|people|they|someone|an? [\w -]{3,30}?) (actually |really |even )?do\b|your (job|work|company)|this (job|career|work)|walk me through|an example|scenario|tell me about (it|this|what you)/i]
];
const NAMES = { 'corporate-finance': /corporate finance|fp&?a/i, 'investment-banking': /investment bank/i, 'commercial-banking': /commercial bank/i, 'asset-management': /asset manage|fund manager/i, 'private-equity-vc': /private equity|venture capital|\bpe\b|\bvc\b/i, 'wealth-management': /wealth manage|financial advis/i, 'risk-quant': /\bquants?\b|risk (manage|analyst)/i };

// Sums a student might ask for: "15% of 80", "12 x 7", "5 + 3 * 2".
function sum(q) {
  const n = s => +s.replace(/,/g, ''), show = v => (Math.round(v * 1e6) / 1e6).toLocaleString('en-US', { maximumFractionDigits: 6 });
  const of = q.match(/(-?\d[\d,.]*)\s*(?:%|percent)\s+of\s+\$?(\d[\d,]*(?:\.\d+)?)/i);
  if (of) { const a = n(of[1]), b = n(of[2]); return `${show(a * b / 100)}. To get it, turn ${show(a)}% into ${show(a / 100)} and multiply by ${show(b)}.`; }
  const s = q.toLowerCase().replace(/^(what('?s| is| does)?|whats|calculate|how much is|solve|work out)\s+/, '').replace(/[?=$]|equal(s)?$/g, '').replace(/(\d),(?=\d{3})/g, '$1').replace(/\b(times|multiplied by)\b|[x×]/g, '*').replace(/\bplus\b/g, '+').replace(/\bminus\b|−/g, '-').replace(/\b(divided by|over)\b|÷/g, '/').replace(/\s+/g, '');
  if (!/^-?\d+(\.\d+)?([-+*\/]-?\d+(\.\d+)?)+$/.test(s)) return null;
  const t = s.match(/(?<![\d.])-?\d+(\.\d+)?|[-+*\/]/g), out = [+t[0]], pretty = t.map(x => ({ '*': '×', '/': '÷', '-': '−' })[x] ?? x).join(' ');
  for (let i = 1; i < t.length; i += 2) { const v = +t[i + 1]; if (t[i] === '*') out.push(out.pop() * v); else if (t[i] === '/') { if (!v) return "Nothing can be divided by zero. There's no number you could multiply by 0 to get back to where you started."; out.push(out.pop() / v); } else out.push(t[i] === '-' ? -v : v); }
  return `${pretty} = ${show(out.reduce((a, b) => a + b))}.${/[-+]/.test(t.join('').slice(1)) && /[*\/]/.test(s) ? ' Multiplying and dividing come before adding and taking away.' : ''}`;
}
const stock = ([, name, earns, best, risk]) => `${name} ${earns}.\n\nThe best case: ${best}.\n\nThe risks: ${risk}.\n\nBefore deciding anything, a professional would check how fast it's growing, how much of that the price already expects, and what would prove them wrong. ${/fund/.test(name) ? "They'd also compare the fees." : 'And they would keep any single one a small part of the whole.'} You can look up today's price and the latest report, since this answer doesn't have live news.\n\nWhether to buy is a decision for you and a parent, not for me.`;
const versus = (a, b) => `Side by side:\n\n${[a, b].map(c => `${c.name}: ${low(c.focus)} Typical hours are ${c.hours.low} to ${c.hours.high} a week. Starting pay, ${low(band(c, 0))}.`).join('\n\n')}\n\nThe best thing people say about the first: ${low(a.pros[0])}. About the second: ${low(b.pros[0])}.\n\nThe biggest catch with the first: ${low(a.cons[0])}. With the second: ${low(b.cons[0])}.\n\nThe Careers Hall can chart all seven next to each other.`;
const term = (c, q) => { for (const [k, v] of [c, ...careers].flatMap(x => Object.entries(x.terms ?? {}))) for (const w of k.split('/')) if (w.length > 1 && new RegExp(`\\b${w.trim().replace(/[^\w ]/g, '\\$&').replace(/s$/, '')}s?\\b`, 'i').test(q)) return `${k} means ${stop(low(v))}`; };

export const exact = (c, q, said = []) => { const a = bank && (bank.starters[c.id]?.[q] ?? BUTTONS[q]?.(c)); return a && !said.includes(a) ? a : null; };
const BUTTONS = {
  'What does pay look like after 5, 10 and 20 years?': c => SAY.years(c)[0], 'What does pay look like after 10 years?': c => SAY.years(c)[0], 'How competitive is it to get in?': c => SAY.hiring(c)[0], 'How will AI change this job?': c => SAY.ai(c)[0], 'How will AI change your job?': c => SAY.ai(c)[0], "What's the hardest part?": c => SAY.hard(c)[0],
  'What should I major in?': c => SAY.study(c)[0], "What's the work-life balance really like?": c => SAY.hours(c)[0], 'What does the career path look like?': c => SAY.path(c)[0], 'How does it differ between firms?': c => SAY.firms(c)[0], 'What does your Tuesday look like?': c => SAY.day(c)[0], 'Who should not choose your career?': c => SAY.fit(c)[0]
};

// Works through the most specific kinds of answer first. said: what this guide has already answered in this chat.
export function fallback(c, history) {
  const q = history.at(-1).content.trim(), said = history.filter(m => m.role === 'assistant').map(m => m.content), fresh = a => a && !said.includes(a), hit = l => l?.find(([w]) => new RegExp(w, 'i').test(q)), name = s => s.replace('{{NAME}}', c.rep.name).replace('{{CAREER}}', c.name.toLowerCase());
  if (!bank) return `${c.focus}\n\n${c.scenarios[0]}`;
  const ready = exact(c, q, said); if (ready) return ready;
  const n = sum(q); if (n) return n;
  const chat = hit(bank.talk); if (chat) return name(chat[1]);
  const about = /what('?s| is| are| does|'re)|explain|define|meaning|\bmean\b|how do(es)?\b.*\bwork|difference|tell me about/i.test(q);
  const life = hit(bank.life); if (life && fresh(life[1])) return life[1];
  const co = hit(bank.companies); if (co && !/work (at|for)|job at/i.test(q)) return stock(co);
  if (/should i (buy|sell|invest)|good (stock|investment)|(what|which) stocks?.*\b(buy|good|best|pick)|\b(buy|sell)\b.*\bstock/i.test(q)) return bank.starters['asset-management']['How do you decide if a stock is worth buying?'] + "\n\nWhich one to buy, if any, is a decision for you and a parent.";
  const others = Object.entries(NAMES).filter(([id, r]) => id !== c.id && r.test(q)).map(([id]) => careers.find(x => x.id === id)).filter(Boolean); if (others.length) { const self = !others[1] || NAMES[c.id].test(q); return self ? versus(c, others[0]) : versus(others[0], others[1]); }
  if (about) { const t = hit(bank.general)?.[1] ?? term(c, q); if (fresh(t)) return t; }
  // "Tell me more" and "why?" carry on from the question before.
  const more = /^(why|how come|how so|really|and|more|go on|continue|tell me more|say more|what else|explain|like what|for example|example)\b.{0,24}$/i.test(q), past = history.filter(m => m.role === 'user').slice(0, -1).map(m => m.content).reverse();
  for (const s of more ? past : [q]) for (const [k, r] of ASKS) if (r.test(s)) { const a = SAY[k](c).find(fresh); if (a) return a; }
  const t = hit(bank.general)?.[1] ?? term(c, q); if (fresh(t)) return t;
  if (more) { const a = Object.keys(SAY).flatMap(k => SAY[k](c)).find(fresh); if (a) return a; }
  const left = [...c.starters, 'How competitive is it to get in?', "What's the hardest part?", 'What should I major in?'].filter(s => !said.includes(exact(c, s))).slice(0, 3);
  return `That one needs the live AI, and it isn't available right now, so I won't guess. Please ask me again a bit later.\n\nMeanwhile, these have full answers ready:\n\n${left.map(s => '- ' + s).join('\n')}\n\nPay, hours, studying, getting hired, money words and quick sums all work too.`;
}
