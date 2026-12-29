// What this browser remembers: the explorer's look, sound, lettering, and chats with the mentors.
const KEY = 'compound-kingdom-1';
const fresh = () => ({ hero: null, welcomed: false, chats: {}, sound: true, plain: false });
const s = fresh();
try { const old = JSON.parse(localStorage.getItem(KEY) || '{}'); for (const k in s) if (k in old) s[k] = old[k]; } catch { /* private mode: play without saving */ }
export const state = s;
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* full or blocked */ } };
save(); // also clears anything an older version stored

export const TOPICS = {
  day: ['A day in the job', /\b(day|tuesday|monday|week(?!end)|morning|routine|typical|actually do|schedule)\b/i],
  pay: ['Pay', /\b(pay|paid|salar|money|earn|bonus|compens|make a year|commission|carry|carried|equity|rich|wage)/i],
  balance: ['Work-life balance', /\b(hours|balance|weekend|stress|burnout|vacation|holiday|family|sleep|lifestyle)\b/i],
  study: ['Majors and study', /\b(major|college|university|degree|study|school|class|gpa|cfa|cfp|frm|cpa|mba|phd|course|licen)/i],
  skills: ['Skills', /\b(skill|excel|python|good at|math|maths|strength|personality|introvert)/i],
  hiring: ['Getting hired', /\b(hire|hiring|interview|intern|competitive|get in|break in|recruit|resume|network|apply|job offer|target)/i],
  path: ['Career path', /\b(progress|promot|path|years|senior|ladder|exit|become|cfo|partner|long term)\b/i],
  hard: ['The hard parts', /\b(hard|difficult|worst|dislike|downside|challeng|wish|regret|mistake|cons|boring)/i],
  ai: ['AI and the future', /\b(ai|automat|robot|chatgpt|future|replace)/i],
  firms: ['Different employers', /\b(firm|compan(y|ies)|boutique|startup|big bank|small|employer|fund|industry)/i],
  craft: ['How the work works', /\b(how (do|does|is|are)|what (is|are|happens)|why|explain|mean|difference|example)\b/i]
};
export const topicOf = q => Object.keys(TOPICS).find(k => TOPICS[k][1].test(q)) ?? 'craft';
