// Career Reviews: what people who have done one of the seven jobs say about it.
// Real reviews come from the database behind /api/reviews. Simulated perspectives come from the career
// files, are labelled on every card, carry no ratings and are never counted.
import { careers, career } from './data.js';
import { esc, panel, toast, ICON } from './ui.js';
import { play } from './sound.js';

const $ = s => document.querySelector(s);
const STAGES = { intern: 'Intern or placement student', entry: 'Entry-level analyst', associate: 'Associate or mid-level', experienced: 'Experienced professional', executive: 'Senior executive' };
const JOB = {
  star: 'satisfaction',
  scores: [['satisfaction', 'Overall job satisfaction', 'Unhappy', 'Very happy'], ['compensation', 'Pay and bonuses', 'Poor', 'Excellent'], ['balance', 'Work-life balance', 'Poor', 'Excellent'], ['advancement', 'Career advancement', 'Few chances', 'Many chances'], ['culture', 'Workplace culture', 'Poor', 'Excellent'], ['responsibilities', 'Job responsibilities', 'Unrewarding', 'Rewarding'], ['stress', 'Stress level', 'Calm', 'Very stressful'], ['difficulty', 'Difficulty of getting in', 'Easy', 'Very hard']],
  texts: [['review', 'Your review', 'What is the job really like? Leave out names of people and employers.', 1500, 5, true], ['pros', 'Biggest advantages', '', 500, 2, true], ['cons', 'Biggest disadvantages', '', 500, 2, true]]
};
const INTENSITY = ['stress', 'difficulty']; // here a high number isn't praise, so no stars

const stars = v => `<span class="stars" role="img" aria-label="${v} out of 5 stars" style="--v:${v * 20}%"></span>`;
const fixed = v => (+v).toFixed(1);
const plural = n => `${n} review${n === 1 ? '' : 's'}`;
const day = iso => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
const para = t => esc(t).replace(/\n+/g, '<br>');

async function api(path, body) {
  let r;
  try { r = await fetch('api/reviews/' + path, body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); } catch { throw new Error("Can't reach the reviews right now. Check your connection and try again."); }
  const d = r.headers.get('content-type')?.includes('json') ? await r.json() : null;
  if (!d) throw new Error("Reviews aren't available on this copy of the game. They need the game's own server.");
  if (!r.ok) throw Object.assign(new Error(d.error ?? 'Something went wrong. Please try again.'), { field: d.field });
  return d;
}

// --- shared pieces ----------------------------------------------------------
function totals(cfg, s, career) {
  const a = s.average, most = Math.max(1, ...s.spread);
  return `<div class="totals"><div class="big"><b>${fixed(a[cfg.star])}</b>${stars(a[cfg.star])}<p>${career ? 'job satisfaction, from' : 'from'} ${plural(s.count)}</p>
  <div class="spread">${[5, 4, 3, 2, 1].map(n => `<div><span>${n} star</span><i><u style="width:${s.spread[n - 1] / most * 100}%"></u></i><span>${s.spread[n - 1]}</span></div>`).join('')}</div></div>
  <div class="dims">${cfg.scores.slice(1).map(([k, name, lo, hi]) => `<div><span>${name}</span><i><u style="width:${a[k] * 20}%"></u></i><b>${fixed(a[k])}</b>${INTENSITY.includes(k) ? `<small>1 is ${lo.toLowerCase()}, 5 is ${hi.toLowerCase()}</small>` : ''}</div>`).join('')}
  ${career ? `<div class="facts2"><p><b>${Math.round(a.hours)}</b> hours in a typical week</p><p><b>${Math.round(a.recommend * 100)}%</b> would recommend it</p></div>` : ''}</div></div>`;
}
function card(r, cfg, job) {
  const extra = [['Biggest advantages', r.pros], ['Biggest disadvantages', r.cons]];
  return `<article class="rev"><header>${stars(r[cfg.star])}<time datetime="${esc(r.created_at)}">${day(r.created_at)}${r.edited ? ', edited' : ''}</time></header>
  ${job ? `<p class="who"><b>${STAGES[r.stage] ?? ''}</b> Self-reported, not verified</p>` : ''}<p>${para(r.review)}</p>
  ${extra.filter(x => x[1]).map(([t, x]) => `<p><b>${t}</b><br>${para(x)}</p>`).join('')}
  <ul class="mini-scores">${cfg.scores.slice(1).map(([k, n]) => `<li>${n} <b>${r[k]}/5</b></li>`).join('')}${job ? `<li>Hours <b>${r.hours} a week</b></li><li>Recommends it <b>${r.recommend ? 'Yes' : 'No'}</b></li>` : ''}</ul>
  <footer>${r.own ? '<b class="yours">Your review</b><button class="link" data-edit>Edit</button>' : `<button class="link" data-report="${r.id}">Report</button>`}</footer></article>`;
}
const rate = ([k, name, lo, hi], v) => `<fieldset class="rate${INTENSITY.includes(k) ? ' dots5' : ''}" data-f="${k}"><legend>${name}</legend><div>${[1, 2, 3, 4, 5].map(n => `<label title="${n} of 5"><input type="radio" name="${k}" value="${n}" ${v === n ? 'checked' : ''} aria-label="${n} of 5${n === 1 ? ', ' + lo : n === 5 ? ', ' + hi : ''}"><span></span></label>`).join('')}</div><small>${lo} to ${hi.toLowerCase()}</small></fieldset>`;
const text = ([k, name, hint, max, rows, need], v = '') => `<label class="field" data-f="${k}">${name}${need ? '' : ' <small>(optional)</small>'}<textarea name="${k}" rows="${rows}" maxlength="${max}" placeholder="${hint === 'Optional' ? '' : hint}">${esc(v)}</textarea></label>`;
function form(cfg, m, job) {
  return `<form class="review-form" novalidate>
  ${m?.hidden ? '<p class="warn">Your review is hidden while the site owner checks it.</p>' : ''}
  ${job ? `<label class="field" data-f="stage">Career stage you reached<select name="stage"><option value="">Choose one</option>${Object.entries(STAGES).map(([k, n]) => `<option value="${k}" ${m?.stage === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>` : ''}
  <div class="rates">${cfg.scores.map(s => rate(s, m?.[s[0]])).join('')}</div>
  ${job ? `<div class="two"><label class="field" data-f="hours">Typical hours in a week<input name="hours" type="number" inputmode="numeric" min="5" max="120" value="${m?.hours ?? ''}"></label>
  <fieldset class="yesno" data-f="recommend"><legend>Would you recommend this career?</legend><label><input type="radio" name="recommend" value="yes" ${m?.recommend === true ? 'checked' : ''}><span>Yes</span></label><label><input type="radio" name="recommend" value="no" ${m?.recommend === false ? 'checked' : ''}><span>No</span></label></fieldset></div>` : ''}
  ${cfg.texts.map(t => text(t, m?.[t[0]])).join('')}
  ${job ? `<label class="check" data-f="worked"><input type="checkbox" name="worked" ${m ? 'checked' : ''}> I have worked or interned in this field</label>` : ''}
  <label class="trap" aria-hidden="true">Leave this empty<input name="homepage" tabindex="-1" autocomplete="off"></label>
  <p class="src">Reviews are public and anonymous. Leave out names, contact details and links. One review per browser, which you can edit or delete later.</p>
  <p class="error" role="alert" hidden></p>
  <div class="row"><button class="go">${m ? 'Save changes' : 'Post review'}</button>${m ? '<button type="button" class="alt" id="rev-del">Delete my review</button>' : ''}</div></form>`;
}

// Runs one career's review page inside the open panel.
function run({ path, cfg, job, extraTab = '', extraBody = '', empty, start = 'read' }) {
  const root = $('.sheet .body'); let data, list = [], stage = '';
  root.innerHTML = `<nav class="tabs"><button data-v="read">${job ? 'User reviews' : 'Reviews'}</button>${extraTab}<button data-v="write">Write a review</button></nav><section data-s="read"><p class="quiet">Loading reviews</p></section>${extraBody}<section data-s="write" hidden></section>`;
  const live = () => root.isConnected, part = n => root.querySelector(`[data-s="${n}"]`);
  const show = v => { root.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); root.querySelectorAll('[data-s]').forEach(s => s.hidden = s.dataset.s !== v); };
  const drawRead = () => {
    const s = data.summary;
    part('read').innerHTML = !s.count ? `<div class="empty"><span class="stars" style="--v:0%" aria-hidden="true"></span><h3>${empty[0]}</h3><p>${empty[1]}</p><button class="go" data-v="write">${data.mine ? 'Edit your review' : 'Write the first review'}</button></div>`
      : `${totals(cfg, s, job)}${job ? `<label class="field filter">Show reviews from<select id="rev-stage"><option value="">Every career stage</option>${Object.entries(STAGES).map(([k, n]) => `<option value="${k}" ${stage === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>` : ''}
      <div class="revs">${list.map(r => card(r, cfg, job)).join('') || '<p class="quiet">No reviews from this career stage yet.</p>'}</div>${data.more ? '<button class="alt" id="rev-more">Show more reviews</button>' : ''}`;
  };
  const drawWrite = () => { part('write').innerHTML = form(cfg, data.mine, job); root.querySelector('[data-v="write"]').textContent = data.mine ? 'Your review' : 'Write a review'; };
  const query = (offset = 0) => `${path}?offset=${offset}${stage ? '&stage=' + stage : ''}`;
  const load = async (write = true) => {
    try { const d = await api(query()); if (!live()) return; data = d; list = d.reviews; drawRead(); if (write) drawWrite(); }
    catch (e) { if (live()) { part('read').innerHTML = `<div class="empty"><h3>Reviews didn't load</h3><p>${esc(e.message)}</p></div>`; part('write').innerHTML = `<p>${esc(e.message)}</p>`; } }
  };
  const fail = e => {
    const box = root.querySelector('.error'); box.textContent = e.message; box.hidden = false;
    root.querySelectorAll('.bad').forEach(x => x.classList.remove('bad'));
    const f = e.field && root.querySelector(`.review-form [data-f="${e.field}"]`); if (f) { f.classList.add('bad'); f.closest('.rates,.two') ? f.append(box) : f.after(box); box.scrollIntoView({ block: 'center' }); (f.matches('input') ? f : f.querySelector('input,textarea,select'))?.focus({ preventScroll: true }); } else { root.querySelector('.review-form .row').before(box); box.scrollIntoView({ block: 'center' }); }
  };
  root.onsubmit = async e => {
    e.preventDefault(); const f = new FormData(e.target), num = k => f.get(k) ? +f.get(k) : null, b = e.target.querySelector('.go');
    const body = { action: 'save', homepage: f.get('homepage') }; cfg.scores.forEach(([k]) => body[k] = num(k)); cfg.texts.forEach(([k]) => body[k] = f.get(k));
    if (job) Object.assign(body, { stage: f.get('stage'), hours: num('hours'), worked: f.get('worked') === 'on', recommend: f.get('recommend') ? f.get('recommend') === 'yes' : null });
    b.disabled = true;
    try { const d = await api(path, body); if (!live()) return; stage = ''; data = d; list = d.reviews; drawRead(); drawWrite(); show('read'); $('.sheet').scrollTop = 0; play('right'); toast(d.done === 'created' ? 'Thanks, your review is posted' : 'Your review is updated'); }
    catch (err) { if (live()) { b.disabled = false; fail(err); } }
  };
  root.onchange = e => { if (e.target.id === 'rev-stage') { stage = e.target.value; load(false); } };
  root.onclick = async e => {
    const b = e.target.closest('button'); if (!b || b.type === 'submit' && b.form) return;
    try {
      if (b.dataset.v) { play('tap'); show(b.dataset.v); $('.sheet').scrollTop = 0; }
      else if ('edit' in b.dataset) { show('write'); $('.sheet').scrollTop = 0; }
      else if (b.id === 'rev-more') { b.disabled = true; const d = await api(query(list.length)); if (!live()) return; list = [...list, ...d.reviews.filter(r => !list.some(x => x.id === r.id))]; data.more = d.more; drawRead(); }
      else if (b.dataset.report) { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Press again to report'; return; } b.disabled = true; await api(path, { action: 'report', id: +b.dataset.report }); b.textContent = 'Reported, thank you'; }
      else if (b.id === 'rev-del') { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Press again to delete'; return; } const d = await api(path, { action: 'delete' }); if (!live()) return; data = d; list = d.reviews; drawRead(); drawWrite(); show('read'); toast('Your review is deleted'); }
    } catch (err) { toast(esc(err.message)); b.disabled = false; }
  };
  show(start); load();
}

// --- Career Reviews -----------------------------------------------------------
export async function careerReviews() {
  panel(`<div class="banner"><small>About the professions</small><h2>Career Reviews</h2></div><p class="lead">What people who have done these jobs say about them. Pick a profession to read its reviews or add your own.</p><div class="job-grid">${careers.map(c => `<button data-career-reviews="${c.id}" style="--c:${c.color}"><b>${esc(c.name)}</b><span data-sum="${c.id}">&nbsp;</span></button>`).join('')}</div><p class="src">Averages use submitted reviews only. Simulated perspectives are kept apart and never counted.</p>`, { cls: 'wide reviews-page', color: '#6a4bd0' });
  let all = null; try { all = await api('careers'); } catch { /* cards say so below */ }
  careers.forEach(c => { const el = document.querySelector(`[data-sum="${c.id}"]`), s = all?.[c.id]; if (el) el.innerHTML = !all ? 'Ratings unavailable' : s?.count ? `${stars(s.average.satisfaction)} ${fixed(s.average.satisfaction)} from ${plural(s.count)}` : 'No reviews yet'; });
}
export function careerReview(id) {
  const c = career(id);
  panel(`<div class="banner"><small>Career Reviews</small><h2>${esc(c.name)}</h2></div><div class="row top"><button class="alt" data-all-reviews>All careers</button><button class="alt" data-profile="${id}">Career profile</button></div><div class="body"></div>`, { cls: 'wide reviews-page', color: c.color });
  run({
    path: `career/${id}`, cfg: JOB, job: true,
    empty: ['No career reviews yet', `If you have worked or interned in ${esc(c.short === c.short.toUpperCase() ? c.short : c.short.toLowerCase().replace('& vc', '& VC'))}, your review would be the first.`],
    extraTab: '<button data-v="sim">Simulated perspectives</button>',
    extraBody: `<section data-s="sim" hidden><div class="sim-note"><b>These are not real reviews.</b> They were written with AI from this site's career research, to show how the job tends to change with seniority. No real person wrote them, they carry no ratings, and they are not counted in any average.</div><div class="revs">${(c.perspectives ?? []).map(p => `<article class="rev sim"><header><b class="simtag">Simulated perspective</b></header><p class="who"><b>${esc(STAGES[p.stage])}</b> ${esc(p.role)}</p><p>${esc(p.text)}</p><p><b>Advantage</b><br>${esc(p.up)}</p><p><b>Disadvantage</b><br>${esc(p.down)}</p></article>`).join('')}</div></section>`
  });
}
