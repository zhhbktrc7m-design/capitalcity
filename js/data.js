// Loads careers. To add one: drop a JSON file in data/careers and list its id in index.json.
const get = async (p, how = 'json') => { const r = await fetch(p); if (!r.ok) throw new Error(`${p}: ${r.status}`); return r[how](); };
export const careers = [];
export async function loadCareers() {
  const ids = await get('data/careers/index.json');
  careers.push(...await Promise.all(ids.map(id => get(`data/careers/${id}.json`))));
}
export const career = id => careers.find(c => c.id === id);
const GAME_ONLY = ['id', 'short', 'color', 'env', 'place', 'intro', 'rep', 'quiz', 'notes', 'starters', 'scores', 'scoreNote', 'perspectives', 'sources', 'src'];
const keep = v => Object.entries(v).filter(([k]) => !GAME_ONLY.includes(k));
const plain = v => Array.isArray(v) ? v.map(plain).join('; ') : v && typeof v === 'object' ? keep(v).map(([k, x]) => `${k} ${plain(x)}`).join(', ') : String(v);
let rules, checks;
export const safety = async () => checks ??= await get('data/safety.json');
export async function mentorPrompt(c) {
  rules ??= await get('data/mentor-rules.txt', 'text');
  const file = keep(c).map(([k, v]) => `${k}: ${plain(v)}`).join('\n');
  const v = { NAME: c.rep.name, TITLE: c.rep.title, PERSONALITY: c.rep.personality, STYLE: c.rep.style, FILE: file };
  return `${rules.replace(/\{\{([A-Z]+)\}\}/g, (_, k) => v[k])}\n\nToday's date: ${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}.`;
}
