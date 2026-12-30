// One interface, two real AI connections:
//   "server": this site's own /api/chat, which holds the provider key (see server.rb)
//   "claude": when the game is published as a Claude artifact, each visitor's own Claude account answers
// Questions on the buttons, and any question the live AI can't take, get an answer written in advance (see saved.js).
// Those are marked in the chat, never passed off as live.
import { mentorPrompt, safety } from './data.js';
import { loadSaved, exact, fallback } from './saved.js';

// Where the public site's AI answers from (see online/worker.js). The local game uses its own server instead.
const ONLINE = 'https://guides.capitalcity-game.workers.dev/';
const SERVER = location.hostname.endsWith('.github.io') && ONLINE ? ONLINE : '';

export const ai = { mode: 'off', label: '', ready: null, rest: 0 };
const written = new Set();
export const isSaved = t => written.has(t);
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
    if (d) Object.assign(ai, { mode: d.ai ? 'server' : 'off', label: d.provider ?? '', warm: d.warm });
  } catch { /* static hosting without the server */ }
}
// Asks the server to get this guide ready, so a local AI starts its first answer sooner.
export const warmUp = id => initAI().then(() => ai.warm && fetch(SERVER + 'api/warm', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ career: id }) })).catch(() => {});
export const initAI = () => (ai.ready ??= Promise.all([connect(), loadSaved()]));

const FRIENDLY = {
  not_granted: "You haven't allowed this page to use Claude, so the mentors can't answer. Send your question again to see the request.",
  rate_limited: 'Claude is getting a lot of questions from your account right now. Wait a minute, then try again.'
};
export class AiError extends Error { constructor(message, code) { super(message); this.code = code; } }

// Always comes back with an answer. Only a stopped question (null), and the two safety replies below, end any other way.
export async function ask(career, history, onText, signal) {
  await check(history.at(-1).content); await Promise.all([initAI(), loadSaved()]);
  const said = history.filter(m => m.role === 'assistant').map(m => m.content), ready = exact(career, history.at(-1).content.trim(), said);
  if (ready) return tell(ready, onText, signal);
  if (ai.mode === 'claude') return askOnce(career, history, onText, signal);
  if (ai.mode === 'off' && SERVER && Date.now() > ai.rest) { ai.rest = Date.now() + 60000; await connect(); if (ai.mode === 'server') ai.rest = 0; } // it may just have been a bad moment when the page opened
  if (ai.mode === 'server' && Date.now() > ai.rest) for (const wait of [8000, 12000]) {
    // An answer normally starts within a second or two. If nothing has arrived in time, ask once more.
    const one = new AbortController(), stop = () => one.abort(); let started = false; signal?.addEventListener('abort', stop); const timer = SERVER ? setTimeout(() => { if (!started) stop(); }, wait) : 0;
    try { const answer = await askOnce(career, history, t => { started = true; onText(t); }, one.signal); if (signal?.aborted) return null; if (answer) return answer; }
    catch (e) { if (['care', 'private'].includes(e.code)) throw e; if (e.code === 'limit_site' || e.code === 'spent') ai.rest = Date.now() + 15 * 60000; break; }
    finally { clearTimeout(timer); signal?.removeEventListener('abort', stop); }
  }
  return signal?.aborted ? null : tell(fallback(career, history), onText, signal);
}
// Shows a written answer a few words at a time, at reading pace rather than all at once.
async function tell(text, onText, signal) {
  written.add(text); const parts = text.split(/(?<=\s)/);
  for (let i = 6; i < parts.length; i += 6) { if (signal?.aborted) return null; onText(parts.slice(0, i).join('')); await new Promise(r => setTimeout(r, 25)); }
  return signal?.aborted ? null : text;
}
async function check(question) {
  const { crisis, crisisReply, personal, personalReply } = await safety();
  if (new RegExp(crisis, 'i').test(question)) throw new AiError(crisisReply, 'care');
  if (personal.some(p => new RegExp(p).test(question))) throw new AiError(personalReply, 'private');
}

// history: [{role, content}] ending with the student's message. onText receives the whole answer so far.
async function askOnce(career, history, onText, signal) {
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
  let r, text = '';
  try {
    r = await fetch(SERVER + 'api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ career: career.id, messages: list }), signal });
    if (!r.ok) { const d = await r.json().catch(() => ({})); throw new AiError(d.error ?? 'Something went wrong. Please try again.', d.code); }
    const reader = r.body.getReader(), dec = new TextDecoder(); let buf = '';
    for (;;) {
      const { done, value } = await reader.read(); if (done) break;
      buf += dec.decode(value, { stream: true }); let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const e = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1);
        if (e.t) onText(text += e.t);
        if (e.error) throw new AiError(e.error, /used up/.test(e.error) ? 'spent' : 'provider');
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
  : ai.mode === 'server' ? 'Ask as many questions as you like' : 'Answers here were written in advance';
