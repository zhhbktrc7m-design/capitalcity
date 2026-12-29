// One interface, two real AI connections:
//   "server": this site's own /api/chat, which holds the provider key (see server.rb)
//   "claude": when the game is published as a Claude artifact, each visitor's own Claude account answers
// With neither, mode is "off" and the game says so instead of pretending.
import { mentorPrompt, safety } from './data.js';

// Where the public site's AI answers from (see online/worker.js). The local game uses its own server instead.
const ONLINE = 'https://guides.capitalcity-game.workers.dev/';
const SERVER = location.hostname.endsWith('.github.io') && ONLINE ? ONLINE : '';

export const ai = { mode: 'off', label: '', left: null, limit: null, ready: null };
let sample = null;

async function connect() {
  if (globalThis.claude?.use) {
    ai.mode = 'claude'; ai.label = 'Claude';
    sample = await claude.use('sample');
    if (!sample) { ai.mode = 'off'; ai.label = ''; }
    return;
  }
  try {
    const r = await fetch(SERVER + 'api/status', { signal: AbortSignal.timeout(6000) }), d = r.ok ? await r.json() : null;
    if (d) Object.assign(ai, { mode: d.ai ? 'server' : 'off', label: d.provider ?? '', left: d.left, limit: d.limit, warm: d.warm });
  } catch { /* static hosting without the server */ }
}
// Asks the server to get this guide ready, so a local AI starts its first answer sooner.
export const warmUp = id => initAI().then(() => ai.warm && fetch(SERVER + 'api/warm', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ career: id }) })).catch(() => {});
export const initAI = () => (ai.ready ??= connect());

const FRIENDLY = {
  not_granted: "You haven't allowed this page to use Claude, so the mentors can't answer. Send your question again to see the request.",
  rate_limited: 'Claude is getting a lot of questions from your account right now. Wait a minute, then try again.'
};
export class AiError extends Error { constructor(message, code) { super(message); this.code = code; } }

// Online, an answer normally starts within a second or two. If nothing has arrived after 8 seconds, ask once more.
export async function ask(career, history, onText, signal) {
  if (!SERVER) return askOnce(career, history, onText, signal);
  const first = new AbortController(), stop = () => first.abort();
  let started = false, late = false;
  signal?.addEventListener('abort', stop);
  const timer = setTimeout(() => { if (!started) { late = true; stop(); } }, 8000);
  try {
    const answer = await askOnce(career, history, t => { started = true; onText(t); }, first.signal);
    if (!late || signal?.aborted) return answer;
  } finally { clearTimeout(timer); signal?.removeEventListener('abort', stop); }
  return askOnce(career, history, onText, signal);
}

// history: [{role, content}] ending with the student's message. onText receives the whole answer so far.
async function askOnce(career, history, onText, signal) {
  const { crisis, crisisReply, personal, personalReply } = await safety(), question = history.at(-1).content;
  if (new RegExp(crisis, 'i').test(question)) throw new AiError(crisisReply, 'care');
  if (personal.some(p => new RegExp(p).test(question))) throw new AiError(personalReply, 'private');
  await initAI();
  let list = history.slice(-16).map(({ role, content }) => ({ role, content }));
  while (list[0]?.role !== 'user') list = list.slice(1);
  if (ai.mode === 'claude') {
    const [first, ...rest] = list;
    const input = [{ role: 'user', content: `${await mentorPrompt(career)}\n\nThe conversation starts now. Reply only as ${career.rep.name}, with no preamble. The student says:\n\n${first.content}` }, ...rest];
    try {
      const r = await sample(input, { onText: ({ text }) => onText(text), signal, cache: false, modelTier: 'default' });
      return r.text;
    } catch (e) {
      if (signal?.aborted) return null;
      throw new AiError(FRIENDLY[e?.code] ?? 'The answer got interrupted. Please try again.', e?.code);
    }
  }
  if (ai.mode === 'off') throw new AiError('No AI is connected to this copy of the game.', 'no_ai');
  let r, text = '';
  try {
    r = await fetch(SERVER + 'api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ career: career.id, messages: list }), signal });
    if (!r.ok) { const d = await r.json().catch(() => ({})); if (d.left != null) ai.left = d.left; throw new AiError(d.error ?? 'Something went wrong. Please try again.', d.code); }
    const reader = r.body.getReader(), dec = new TextDecoder(); let buf = '';
    for (;;) {
      const { done, value } = await reader.read(); if (done) break;
      buf += dec.decode(value, { stream: true }); let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const e = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1);
        if (e.left != null) ai.left = e.left;
        if (e.t) onText(text += e.t);
        if (e.error) throw new AiError(e.error, 'provider');
      }
    }
  } catch (e) {
    if (signal?.aborted) return null;
    throw e instanceof AiError ? e : new AiError("Can't reach the guides right now. Check your connection, then try again.", 'network');
  }
  if (!text) throw new AiError('The answer came back empty. Please try again.', 'empty');
  return text;
}
export const allowance = () => ai.mode === 'claude' ? "For players 18 and over. Answers use your own Claude plan's allowance"
  : ai.mode === 'server' ? `${ai.left ?? ai.limit} of ${ai.limit} free questions left today` : 'AI not connected';
