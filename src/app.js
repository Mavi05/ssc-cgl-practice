const SEC = [['R', 'Reasoning'], ['G', 'General Awareness'], ['Q', 'Quantitative Aptitude'], ['E', 'English']], SHORT = ['Reasoning', 'GK', 'Maths', 'English'], MIN15 = 15 * 60e3, DAYMS = 864e5, GAP = [1, 3, 7, 21];
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), KEY = 'ssc-cgl-t1';
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const day = t => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
const pid = p => `${p[1]}|${p[2]}|${p[3]}|${p[0]}`;
// Saved data: finished mocks, the mistake log (by question reference), and any mock in progress.
const clean = d => {
  const s = { mocks: [], log: {}, seen: {}, live: null, cat: 'UR', top: {}, done: {} }; if (!d || typeof d !== 'object') return s;
  const paperOk = m => m && Array.isArray(m.refs) && m.refs.length === 100 && m.refs.every(valid) && [m.ans, m.time].every(a => Array.isArray(a) && a.length === 100 && a.every(Number.isFinite));
  s.mocks = (d.mocks || []).filter(m => paperOk(m) && Number.isFinite(m.at)).map(m => ({ refs: m.refs, ans: m.ans, time: m.time, at: m.at, st: Array.isArray(m.st) ? m.st.map(Number) : [] }));
  for (const [k, v] of Object.entries(d.log || {})) if (valid(k) && v) s.log[k] = { box: +v.box || 0, due: +v.due || 0, miss: +v.miss || 1, at: +v.at || Date.now(), why: String(v.why || ''), note: String(v.note || '') };
  for (const [k, v] of Object.entries(d.seen || {})) s.seen[k] = +v || 0;
  if (paperOk(d.live) && d.live.sec >= 0 && d.live.sec < 4 && Array.isArray(d.live.st)) s.live = { ...d.live, sec: +d.live.sec, cur: +d.live.cur || 0, end: +d.live.end || 0, at: +d.live.at || Date.now() };
  for (const [k, v] of Object.entries(d.top || {})) if (v && v.n > 0) s.top[k] = { n: +v.n, ok: +v.ok || 0 };
  for (const p of PAPERS) { const v = d.done?.[pid(p)]; if (v) s.done[pid(p)] = { at: +v.at || Date.now(), ok: Number.isFinite(v.ok) ? v.ok : null, bad: Number.isFinite(v.bad) ? v.bad : null }; }
  if (['UR', 'OBC', 'OTH'].includes(d.cat)) s.cat = d.cat; return s;
};
let S, stored = true, view = 'home', D = null, shown = 0, filt = 'wrong', logF = 'all', note = '', last = 0, sect = 'R', tier = 1, entry = '';
try { S = clean(JSON.parse(localStorage.getItem(KEY))); localStorage.setItem(KEY + '-t', 1); } catch { S = clean(null); try { localStorage.setItem(KEY + '-t', 1); } catch { stored = false; } }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { stored = false; } };
const memo = {}, qOf = ref => memo[ref] ??= make(ref);

const score = m => { const s = SEC.map(() => ({ ok: 0, bad: 0, skip: 0, time: 0 })); m.refs.forEach((r, i) => { const z = s[i / 25 | 0], a = m.ans[i]; z.time += m.time[i]; a < 0 ? z.skip++ : a === qOf(r).a ? z.ok++ : z.bad++; }); s.forEach(z => z.marks = z.ok * 2 - z.bad * .5); return { s, marks: s.reduce((t, z) => t + z.marks, 0), ok: s.reduce((t, z) => t + z.ok, 0), bad: s.reduce((t, z) => t + z.bad, 0), skip: s.reduce((t, z) => t + z.skip, 0) }; };
const miss = ref => { const e = S.log[ref]; S.log[ref] = e ? { ...e, box: 0, due: Date.now(), miss: e.miss + 1 } : { box: 0, due: Date.now(), miss: 1, at: Date.now(), why: '', note: '' }; };
const due = () => Object.keys(S.log).filter(k => S.log[k].box < 4 && S.log[k].due <= Date.now());

const omr = m => { let o = ''; for (let s = 0; s < 4; s++) { const X = s * 92; o += `<text x="${X + 46}" y="12" text-anchor="middle" font-weight="700" style="fill:#cf2561">${SHORT[s]}</text>`; for (let i = 0; i < 25; i++) { const y = 26 + i * 13.4, n = s * 25 + i, a = m ? m.ans[n] : -1, k = m ? qOf(m.refs[n]).a : -1; o += `<text x="${X + 20}" y="${y + 3.4}" text-anchor="end" style="font-size:9px;fill:#6a5a63">${n + 1}</text>`; for (let b = 0; b < 4; b++) o += `<circle cx="${X + 32 + b * 15}" cy="${y}" r="4.7" fill="${a === b ? (a === k ? '#1f3fb5' : '#1d1520') : 'none'}" stroke="${m && k === b && a !== k && a >= 0 ? '#14703f' : '#e36b96'}" stroke-width="${m && k === b && a !== k && a >= 0 ? 2.4 : 1}"/>`; } } return `<svg viewBox="0 0 368 358" role="img" aria-label="${m ? 'Answer sheet from the latest mock' : 'Blank answer sheet'}">${o}</svg>`; };
const optsHTML = (q, { pick = -1, show = false, act = 'pick' } = {}) => `<div class="opts">${q.o.map((o, i) => { const c = show ? i === q.a ? 'right' : i === pick ? 'wrong' : '' : i === pick ? 'sel' : ''; return `<button data-a="${act}" data-v="${i}" class="${c}" ${show ? 'disabled' : `aria-pressed="${i === pick}"`}><i>${LETTER[i]}</i><span>${o}</span>${show && i === q.a ? '<em>Correct</em>' : show && i === pick ? '<em>Your answer</em>' : ''}</button>`; }).join('')}</div>`;
const qHTML = q => `${q.passage ? `<div class="pass">${q.passage}</div>` : ''}${q.fig || ''}<div class="q">${q.q}</div>`;

const ICON = { home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', practice: '<path d="M4 20l1-5L16 4l4 4L9 19z M13 7l4 4"/>', papers: '<path d="M6 3h9l4 4v14H6z M14 3v5h5 M9 12h7 M9 16h7"/>', mock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2 M9 2h6"/>', progress: '<path d="M4 20V10 M10 20V4 M16 20v-7 M21 20H3"/>' };
const icon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
const NAV = [['home', 'Home'], ['practice', 'Practice'], ['papers', 'Previous papers', 'Papers'], ['mock', 'Mock test', 'Mock'], ['progress', 'Progress']];
const startBtn = (c = 'main lg') => S.live ? `<button class="${c}" data-a="resume">Resume mock (${SHORT[S.live.sec]})</button>` : `<button class="${c}" data-a="start">Start ${S.mocks.length ? 'a new' : 'your first'} mock</button>`;
const V = {};
V.home = () => {
  const m = S.mocks.at(-1), t = m && score(m), d = due().length, done = Object.keys(S.done).length;
  return `<section class="band tint"><div class="two"><div><h1>Get ready for SSC&nbsp;CGL</h1><p>Practise by topic, work through previous papers, and sit timed Tier 1 mocks that show you what to fix.</p>
<div class="row">${startBtn()}<a class="btn lg" href="#papers">See previous papers</a></div>${stored ? '' : '<p class="sm" style="margin-top:14px">This browser is blocking storage, so progress will be lost when you close the page.</p>'}</div>
<div class="paper crop">${omr(m)}<p>${m ? 'Your latest mock. Blue is right, black is wrong, and green rings show the correct answer.' : 'Your answer sheet. It fills in after your first mock.'}</p></div></div></section>
<section class="band"><div><h2>What do you want to do?</h2><div class="ways">
<a class="way" href="#practice">${icon('practice')}<h3>Practise a topic</h3><p>Ten untimed questions, each explained as soon as you answer.</p><b>Choose a topic</b></a>
<a class="way" href="#papers">${icon('papers')}<h3>Solve previous papers</h3><p>${PAPERS.length} papers from 2019 to 2025, with answers. Keep track of what you’ve done.</p><b>Browse papers</b></a>
<a class="way" href="#mock">${icon('mock')}<h3>Take a mock test</h3><p>100 questions in 60 minutes, with real section timers and negative marking.</p><b>Go to mocks</b></a></div></div></section>
${m || d || done ? `<section class="band tint"><div><h2>Where you stand</h2><dl class="facts"><div><dt>Latest mock, out of 200</dt><dd>${t ? t.marks : '–'}</dd></div><div><dt>Mistakes to retry</dt><dd>${d}</dd></div><div><dt>Papers done</dt><dd>${done}</dd></div></dl><div class="row" style="margin-top:22px">${d ? `<button data-a="retry">Retry mistakes</button>` : ''}<a class="btn" href="#progress">See your progress</a></div></div></section>` : ''}
<section class="band"><div><h2>The exam in brief</h2><div class="two top"><div><h3>Tier 1 decides who goes through</h3><p>One hour, 200 marks. A wrong answer loses 0.5.</p><table><tr><th>Section<th>Questions<th>Time</tr>${['Reasoning', 'General Awareness', 'Quantitative Aptitude', 'English'].map(x => `<tr><td>${x}<td>25<td>15 min</tr>`).join('')}</table></div>
<div><h3>Tier 2 decides your rank</h3><p>Paper I is for everyone. A wrong answer loses 1 mark.</p><table><tr><th>Section<th>Questions<th>Time</tr>${[['Maths', 30, 30], ['Reasoning', 30, 30], ['English', 45, 40], ['General Awareness', 25, 20], ['Computers (pass only)', 20, 15], ['Typing (pass only)', '1 task', 15]].map(x => `<tr><td>${x[0]}<td>${x[1]}<td>${x[2]} min</tr>`).join('')}</table></div></div><p class="sm" style="margin-top:16px">From the official 2026 notice. Check the 2027 notice when it comes out.</p></div></section>`;
};
const topics = s => [...new Set(s === 'Q' || s === 'R' ? Object.values(GEN[s]).map(g => g.topic) : BANK[s].map(b => b.t))];
const segs = (a, list, cur) => `<div class="seg">${list.map(([k, n]) => `<button data-a="${a}" data-v="${k}" aria-pressed="${String(k) === String(cur)}">${n}</button>`).join('')}</div>`;

V.practice = () => `<section class="band"><div><h1>Practise a topic</h1><p>Up to ten questions at a time, with no timer. Anything you miss goes into your mistake log.</p><div class="gap"></div>${segs('sect', SEC, sect)}
<div class="topics"><button data-a="topic" data-v="${sect}|*"><div>Mixed set<span>A bit of everything in this section</span></div><i aria-hidden="true">›</i></button>${topics(sect).map(x => { const z = S.top[sect + '|' + x]; return `<button data-a="topic" data-v="${sect}|${esc(x)}"><div>${esc(x)}<span>${z ? `${Math.round(z.ok * 100 / z.n)}% right over ${plural(z.n, 'question')}` : 'Not tried yet'}</span></div><i aria-hidden="true">›</i></button>`; }).join('')}</div>
<p class="sm" style="margin-top:24px">These are original questions, not past ones. ${sect === 'G' ? 'Current affairs are not covered.' : ''}</p></div></section>`;

V.papers = () => {
  const list = PAPERS.filter(p => p[1] === tier), years = [...new Set(list.map(p => p[0]))], n = list.filter(p => S.done[pid(p)]).length;
  return `<section class="band"><div><h1>Previous papers</h1><p>Papers open as PDFs on the coaching sites that host them. In the three we checked, the correct answer is marked beside each question, so cover it while you solve.</p><div class="gap"></div>
${segs('tier', [[1, 'Tier 1'], [2, 'Tier 2']], tier)}<p><b>${n} of ${list.length} done</b></p>
${years.map(y => `<h2 style="margin-top:34px">SSC CGL ${y}</h2>${y === 2025 && tier === 1 ? '<p class="sm">The host labels most of these “similar papers”, so they may be rebuilt from memory rather than official.</p>' : ''}<div class="list papers">${list.filter(p => p[0] === y).map(p => { const id = pid(p), e = S.done[id]; return `<div><div><b>${p[2]}</b>, ${p[3]}${e ? `<br><span class="tick">Done ${day(e.at)}${e.ok !== null ? `, ${e.ok * 2 - e.bad * .5} out of 200` : ''}</span>` : ''}</div><div class="row"><a class="btn" href="${esc(p[4])}" target="_blank" rel="noopener">Open paper</a><button data-a="done" data-v="${esc(id)}" aria-expanded="${entry === id}">${e ? 'Edit' : 'Mark as done'}</button></div>
${entry === id ? `<form class="row" data-f="${esc(id)}">${tier === 1 ? `<label>Right <input type="number" id="pr" min="0" max="100" inputmode="numeric" value="${e?.ok ?? ''}"></label><label>Wrong <input type="number" id="pw" min="0" max="100" inputmode="numeric" value="${e?.bad ?? ''}"></label>` : ''}<button class="main">Save</button>${e ? `<button type="button" data-a="undone" data-v="${esc(id)}">Mark as not done</button>` : ''}<span class="sm" id="perr" role="status">${tier === 1 ? 'Leave both blank to skip the score.' : 'Save this paper as done.'}</span></form>` : ''}</div>`; }).join('')}</div>`).join('')}
<h2 style="margin-top:40px">More shifts and 2026 papers</h2><p>These pages list more shifts, Hindi versions and newer papers.</p><div class="row"><a class="btn" href="https://testbook.com/ssc-cgl-exam/previous-year-papers" target="_blank" rel="noopener">Testbook</a><a class="btn" href="https://www.adda247.com/jobs/ssc-cgl-previous-year-question-paper/" target="_blank" rel="noopener">Adda247</a><a class="btn" href="https://www.careerpower.in/ssc-cgl-previous-year-question-paper.html" target="_blank" rel="noopener">Career Power</a></div></div></section>`;
};

V.mock = () => `<section class="band tint"><div class="two"><div><h1>Mock test</h1><p>A full Tier 1 paper under exam conditions. You get your score, explanations and advice as soon as you finish.</p>${startBtn()}</div>
<dl class="facts"><div><dt>Questions</dt><dd>100</dd></div><div><dt>Minutes</dt><dd>60</dd></div><div><dt>Marks</dt><dd>200</dd></div></dl></div></section>
<section class="band"><div class="two top"><div><h2>Your previous mocks</h2>${S.mocks.length ? `<div class="list">${S.mocks.map((m, i) => { const t = score(m); return `<div><div><b>Mock ${i + 1}: ${t.marks} marks</b><br><span class="sm">${day(m.at)}. ${t.ok} right, ${t.bad} wrong, ${t.skip} blank</span></div><div class="row"><a class="btn" href="#result-${i + 1}">Review</a><button data-a="retake" data-v="${i}" ${S.live ? 'disabled' : ''}>Retake</button></div></div>`; }).reverse().join('')}</div>` : '<p>Finished mocks will be listed here. You can reopen any of them to see the questions, your answers and the explanations, or take the same paper again.</p>'}</div>
<div><h2>How it works</h2><ul class="todo"><li>Each section closes after 15 minutes, and you can’t return to it.</li><li>Inside a section, you can move between questions and change answers.</li><li>A right answer earns 2 marks. A wrong one loses 0.5.</li><li>If you leave, the clock keeps running. You can resume from any page.</li><li>GK and English questions start repeating after three mocks.</li></ul></div></div></section>`;

V.progress = () => {
  const d = due().length, all = Object.keys(S.log).length, n = Object.keys(S.done).length, T = Object.entries(S.top).filter(([, z]) => z.n >= 5).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n).slice(0, 5);
  return `<section class="band"><div><h1>Your progress</h1><dl class="facts" style="margin-top:24px"><div><dt>Mocks taken</dt><dd>${S.mocks.length}</dd></div><div><dt>Best score, out of 200</dt><dd>${S.mocks.length ? Math.max(...S.mocks.map(m => score(m).marks)) : '–'}</dd></div><div><dt>Papers done</dt><dd>${n}</dd></div></dl></div></section>
<section class="band tint"><div class="two top"><div><h2>Mock scores</h2>${S.mocks.length ? `<div class="hist">${S.mocks.map((x, i) => [x, i]).slice(-8).map(([x, i]) => { const v = score(x).marks; return `<button data-a="result" data-v="${i}" aria-label="Mock ${i + 1}, ${v} marks">${v}<b style="height:${Math.max(0, v) / 200 * 72}%"></b>${day(x.at)}</button>`; }).join('')}</div><p class="sm" style="margin-top:10px">Choose a bar to open that mock.</p>` : `<p>Your scores will appear here after your first mock.</p>${startBtn('main')}`}</div>
<div><h2>Mistake log</h2><p>${all ? `${plural(all, 'question')} saved, ${d} due now. Get one right four times, at growing gaps, and it counts as learnt.` : 'Wrong answers from mocks and practice are saved here, ready to retry.'}</p><div class="row">${d ? `<button class="main" data-a="retry">Retry ${plural(Math.min(d, 20), 'mistake')}</button>` : ''}<a class="btn" href="#mistakes">Open the log</a></div></div></div></section>
<section class="band"><div class="two top"><div><h2>Weakest practice topics</h2>${T.length ? `<div class="list">${T.map(([k, z]) => { const x = k.split('|')[1]; return `<div><div><b>${esc(x)}</b><br><span class="sm">${z.ok} of ${z.n} right</span></div><button data-a="topic" data-v="${esc(k)}">Practise</button></div>`; }).join('')}</div>` : '<p>Practise at least five questions in a topic and it will be ranked here.</p>'}</div>
<div><h2>Back up or move devices</h2><p>Progress is saved only in this browser. Copy the backup, then paste it here on your other device.</p><div class="row" style="margin-bottom:12px"><button data-a="copy">Copy backup</button><button data-a="restore">Restore from text</button></div><textarea id="bk" rows="3" aria-label="Backup text" placeholder="Paste a backup here to restore it"></textarea><p class="sm" role="status" id="bks">${esc(note)}</p></div></div></section>`;
};

V.exam = () => {
  const L = S.live, n = L.sec * 25 + L.cur, q = qOf(L.refs[n]);
  return `<div class="exam"><div class="bar row sp"><div><b>${SEC[L.sec][1]}</b><div class="sm">Section ${L.sec + 1} of 4</div></div><div class="clock" id="clock" role="timer">${mmss(L.end - Date.now())}</div><button data-a="endsec">${L.sec < 3 ? 'End section' : 'Finish mock'}</button></div>
<div class="tabs">${SHORT.map((x, i) => `<span class="${i === L.sec ? 'on' : i < L.sec ? 'past' : ''}">${x}<br>${i < L.sec ? 'Closed' : i === L.sec ? 'Open' : 'Locked'}</span>`).join('')}</div>
<div class="sheet"><div><h3>Question ${L.cur + 1} of 25</h3>${qHTML(q)}${optsHTML(q, { pick: L.ans[n] })}
<div class="row acts"><button data-a="prev" ${L.cur ? '' : 'disabled'}>Previous</button><button class="main" data-a="next">${L.cur < 24 ? 'Save and next' : 'Back to first'}</button><button data-a="mark">${L.st[n] & 2 ? 'Remove mark' : 'Mark for review'}</button><button data-a="clear" ${L.ans[n] < 0 ? 'disabled' : ''}>Clear answer</button></div></div>
<aside><h3>Questions</h3><div class="pal">${Array.from({ length: 25 }, (_, i) => { const k = L.sec * 25 + i, a = L.ans[k] >= 0, s = L.st[k]; return `<button data-a="jump" data-v="${i}" class="${a ? 'done' : s & 1 ? 'seen' : ''} ${s & 2 ? 'mark' : ''} ${i === L.cur ? 'cur' : ''}" aria-label="Question ${i + 1}, ${a ? 'answered' : 'not answered'}${s & 2 ? ', marked for review' : ''}">${i + 1}</button>`; }).join('')}</div><p class="sm" style="margin-top:12px">Blue is answered, pink is seen but blank, and a yellow edge is marked for review. Marked answers still count.<span class="hide"> Keys: 1–4 to answer, arrows to move.</span></p></aside></div></div>`;
};

const advice = m => {
  const t = score(m), out = [], T = {}; let fast = 0, slow = 0;
  m.refs.forEach((r, i) => { const q = qOf(r), a = m.ans[i], k = q.sec + '|' + q.topic, z = T[k] ??= { n: 0, ok: 0, lost: 0 }; z.n++; if (a === q.a) z.ok++; else z.lost += a < 0 ? 2 : 2.5; if (a >= 0 && a !== q.a && m.time[i] < 12e3) fast++; if (m.time[i] > 75e3) slow++; });
  const weak = Object.entries(T).filter(([, z]) => z.ok < z.n).sort((a, b) => b[1].lost - a[1].lost || a[1].ok / a[1].n - b[1].ok / b[1].n).slice(0, 5), un = SEC.map((_, s) => m.refs.slice(s * 25, s * 25 + 25).filter((_, i) => m.st.length && !(m.st[s * 25 + i] & 1)).length), worst = un.indexOf(Math.max(...un));
  if (un[worst] >= 3) out.push(`<b>You never opened ${un[worst]} questions in ${SEC[worst][1]}.</b> Go through the whole section once for the easy ones before working on hard ones.`);
  if (slow >= 3) out.push(`<b>${slow} questions took over 75 seconds each.</b> You have 36 seconds per question on average, so mark these and move on.`);
  if (fast >= 3) out.push(`<b>${fast} wrong answers took under 12 seconds.</b> These look like guesses or misreadings. Read the question once more before answering.`);
  if (t.bad >= 5) out.push(`<b>Wrong answers cost you ${t.bad * .5} marks in penalties.</b> Your accuracy was ${Math.round(t.ok * 100 / (t.ok + t.bad))}% on the questions you tried.`);
  if (t.skip >= 10) out.push(`<b>You left ${t.skip} questions blank.</b> A guess after ruling out even one option gains marks on average, so try to eliminate before you skip.`);
  if (!out.length) out.push('<b>Your pacing and accuracy both look steady.</b> Work on the topics below to add marks.');
  return { t, out: out.slice(0, 3), weak };
};
V.result = () => {
  const m = S.mocks[shown]; if (!m) return V.mock();
  const { t, out, weak } = advice(m), min = { UR: 60, OBC: 50, OTH: 40 }[S.cat], prev = S.mocks[shown - 1], diff = prev ? t.marks - score(prev).marks : 0;
  const pickd = m.refs.map((r, i) => [qOf(r), i]).filter(([q, i]) => filt === 'all' || (filt === 'wrong' ? m.ans[i] >= 0 && m.ans[i] !== q.a : filt === 'skip' ? m.ans[i] < 0 : m.time[i] > 6e4));
  return `<section class="band tint"><div class="two"><div><h1>Mock ${shown + 1} result</h1><div class="big">${t.marks}</div><p>out of 200${prev ? `, ${diff === 0 ? 'the same as' : Math.abs(diff) + (diff > 0 ? ' more than' : ' less than')} the mock before` : ''}. ${t.ok} right, ${t.bad} wrong, ${t.skip} blank.</p>
<div class="row"><label for="cat">Category</label><select id="cat"><option value="UR">General</option><option value="OBC">OBC / EWS</option><option value="OTH">All others</option></select></div><p style="margin-top:10px">${t.marks >= min ? 'Above' : 'Below'} the official minimum of ${min}. The real cut-off is set by competition and can be much higher.</p><a class="btn" href="#mock">All mocks</a></div><div class="paper">${omr(m)}<p>Blue is right. Black is wrong, with the correct answer ringed in green.</p></div></div></section>
<section class="band"><div class="two top"><div><h2>What to fix first</h2><ol class="todo">${out.map(x => `<li>${x}</li>`).join('')}</ol></div><div><h2>Topics costing you most</h2>${weak.length ? weak.map(([k, z]) => { const [s, n] = k.split('|'); return `<div class="row sp" style="border-bottom:1px solid var(--line);padding:6px 0"><span><b>${n}</b><br><span class="sm">${z.ok} of ${z.n} right</span></span><button data-a="topic" data-v="${k}">Practise</button></div>`; }).join('') : '<p>None. You got everything right.</p>'}</div></div></section>
<section class="band tint"><div><h2>Section by section</h2><table><thead><tr><th>Section<th>Marks / 50<th>Right / wrong<th>Time</tr></thead>${t.s.map((z, i) => `<tr><td><b>${SHORT[i]}</b><div class="meter"><b style="width:${Math.max(0, z.marks) * 2}%"></b></div><td>${z.marks}<td>${z.ok} / ${z.bad}<td>${mmss(z.time)}</tr>`).join('')}</table></div></section>
<section class="band"><div><h2>Review the questions</h2><p>Wrong answers were added to your mistake log.</p>${segs('filt', [['wrong', 'Wrong'], ['skip', 'Blank'], ['slow', 'Over 1 minute'], ['all', 'All']], filt)}
${pickd.length ? pickd.map(([q, i]) => `<article class="item"><p class="sm">Question ${i + 1}, ${q.topic}, ${Math.round(m.time[i] / 1000)} seconds</p>${qHTML(q)}${optsHTML(q, { pick: m.ans[i], show: true })}<div class="why">${q.why}</div></article>`).join('') : '<p style="margin-top:16px">No questions here.</p>'}</div></section>`;
};

const REASON = ['', 'Didn’t know it', 'Silly mistake', 'Misread it', 'Guessed', 'Ran out of time'];
V.mistakes = () => {
  const all = Object.entries(S.log).map(([ref, e]) => ({ ref, e, q: qOf(ref) })).sort((a, b) => a.e.due - b.e.due), d = due().length, learnt = all.filter(x => x.e.box >= 4).length;
  const list = all.filter(x => logF === 'all' ? x.e.box < 4 : logF === 'learnt' ? x.e.box >= 4 : x.q.sec === logF && x.e.box < 4), cnt = {}; all.forEach(x => x.e.why && (cnt[x.e.why] = (cnt[x.e.why] || 0) + 1)); const top = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0];
  return `<section class="band tint"><div><h1>Mistake log</h1><p>${all.length ? `${plural(all.length - learnt, 'question')} to fix, ${learnt} learnt.${top ? ` Your most common reason is “${esc(top[0])}” (${top[1]}).` : ''}` : 'Wrong answers from mocks and practice will collect here.'}</p><div class="row">${d ? `<button class="main" data-a="retry">Retry ${plural(d, 'question')} due now</button>` : ''}<a class="btn" href="#progress">Back to progress</a></div></div></section>
<section class="band"><div>${segs('logf', [['all', 'All'], ...SEC.map(([k], i) => [k, SHORT[i]]), ['learnt', 'Learnt']], logF)}
${list.slice(0, 40).map(({ ref, e, q }) => `<article class="item"><p class="sm">${q.topic}. Missed ${plural(e.miss, 'time')}. ${e.box >= 4 ? 'Learnt' : e.due <= Date.now() ? 'Due now' : 'Next retry ' + day(e.due)}</p>${qHTML(q)}<details><summary>Show the answer</summary>${optsHTML(q, { show: true })}<div class="why">${q.why}</div></details>
<div class="two top" style="gap:12px 24px;margin-top:14px"><label>Why did you miss it?<br><select data-w="${ref}" id="w-${ref}">${REASON.map(x => `<option value="${x}" ${e.why === x ? 'selected' : ''}>${x || 'Choose a reason'}</option>`).join('')}</select></label><label>Your note<br><textarea rows="2" data-n="${ref}" id="n-${ref}">${esc(e.note)}</textarea></label></div><button class="link" data-a="forget" data-v="${ref}">Remove from log</button></article>`).join('') || '<p style="margin-top:18px">Nothing here yet.</p>'}${list.length > 40 ? `<p class="sm">Showing the first 40 of ${list.length}. Retry some to see the rest.</p>` : ''}</div></section>`;
};

V.drill = () => {
  const n = D.refs.length, ok = D.refs.filter((r, i) => D.picks[i] === qOf(r).a).length;
  if (D.i >= n) return `<section class="band tint"><div><h1>${ok} of ${n} right</h1><p>${D.retry ? 'Questions you got right will come back after a longer gap. The rest stay due.' : ok < n ? 'The ones you missed are in your mistake log.' : 'A clean set.'}</p><div class="row">${D.retry ? '' : `<button class="main" data-a="topic" data-v="${esc(D.key)}">Practise again</button>`}<button data-a="dprev">Look back at the questions</button><a class="btn" href="#${D.retry ? 'progress' : 'practice'}">${D.retry ? 'Back to progress' : 'Choose another topic'}</a></div></div></section>`;
  const q = qOf(D.refs[D.i]), pick = D.picks[D.i] ?? -1, show = pick >= 0;
  return `<div class="exam"><div class="bar row sp"><div><b>${esc(D.title)}</b><div class="sm">Question ${D.i + 1} of ${n}</div></div><button data-a="stop">Stop</button></div><div style="padding-top:24px">${D.retry || D.key?.endsWith('*') ? `<p class="sm">${q.topic}</p>` : ''}${qHTML(q)}${optsHTML(q, { pick, show, act: 'try' })}${show ? `<div class="why" role="status"><b>${pick === q.a ? 'Right.' : 'Not quite.'}</b> ${q.why}</div>` : ''}<div class="row acts"><button data-a="dprev" ${D.i ? '' : 'disabled'}>Previous</button><button class="main" data-a="dnext" ${show ? '' : 'disabled'}>${D.i + 1 < n ? 'Next question' : 'See your score'}</button></div></div></div>`;
};

const draw = top => {
  const f = document.activeElement?.dataset, a = f?.a, v = f?.v, busy = view === 'exam' || (view === 'drill' && D.i < D.refs.length), tab = { result: 'mock', mistakes: 'progress', drill: D?.retry ? 'progress' : 'practice' }[view] || view;
  document.body.classList.toggle('busy', busy);
  $('nav').innerHTML = NAV.map(([k, n, s]) => `<a href="#${k}" ${k === tab ? 'aria-current="page"' : ''} ${s ? `aria-label="${n}"` : ''}>${icon(k)}${s ? `<span class="lgn">${n}</span><span class="smn">${s}</span>` : n}</a>`).join('');
  $('app').innerHTML = V[view](); if ($('cat')) $('cat').value = S.cat;
  if (top) { scrollTo(0, 0); if (a || document.activeElement === document.body) $('app').focus({ preventScroll: true }); } else if (a) [...document.querySelectorAll('[data-a]')].find(b => b.dataset.a === a && b.dataset.v === v)?.focus({ preventScroll: true });
};
// Each page has its own #name, so the browser's back button works.
const route = () => {
  let h = location.hash.slice(1) || 'home'; const r = /^result-(\d+)$/.exec(h);
  if (r) { if (S.mocks[r[1] - 1]) { if (shown !== r[1] - 1) filt = 'wrong'; shown = r[1] - 1; h = 'result'; } else h = 'mock'; }
  else if (h === 'exam') { if (S.live) last = Date.now(); else h = 'mock'; } else if (h === 'drill' && !D) h = 'practice'; else if (!V[h] || h === 'result') h = 'home';
  if (view === 'exam' && h !== 'exam' && S.live) { spend(); last = 0; save(); }
  if (h !== 'papers') entry = '';
  view = h; draw(true);
};
const go = v => { const h = '#' + (v === 'result' ? 'result-' + (shown + 1) : v); if (location.hash === h) route(); else location.hash = h; };
addEventListener('hashchange', () => { if ($('dlg').open) $('dlg').close(); route(); });
const ask = (t, y, fn) => { $('dlgt').textContent = t; $('dlgy').textContent = y; $('dlgy').onclick = () => { $('dlg').close(); fn(); }; $('dlgn').onclick = () => $('dlg').close(); $('dlg').showModal(); };

// Timed mock
const spend = () => { const L = S.live, now = Math.min(Date.now(), L.end); if (last) L.time[L.sec * 25 + L.cur] += Math.max(0, now - last); last = Date.now(); };
const visit = i => { const L = S.live; spend(); L.cur = i; L.st[L.sec * 25 + i] |= 1; save(); draw(); };
const openSec = s => { const L = S.live; L.sec = s; L.cur = 0; L.end = Date.now() + MIN15; L.st[s * 25] |= 1; last = Date.now(); save(); go('exam'); };
const closeSec = () => { if ($('dlg').open) $('dlg').close(); spend(); if (S.live.sec < 3) openSec(S.live.sec + 1); else finish(); };
const finish = () => { const { refs, ans, time, st, at } = S.live; S.mocks.push({ refs, ans, time, st, at }); refs.forEach((r, i) => { if (/^[GE]/.test(r)) S.seen[r] = (S.seen[r] || 0) + 1; if (ans[i] >= 0 && ans[i] !== qOf(r).a) miss(r); }); S.live = null; last = 0; shown = S.mocks.length - 1; filt = 'wrong'; save(); location.replace('#result-' + (shown + 1)); };
setInterval(() => { if (view !== 'exam' || !S.live) return; const left = S.live.end - Date.now(); if (left <= 0) return closeSec(); const c = $('clock'); if (c) { c.textContent = mmss(left); c.classList.toggle('low', left < 12e4); } }, 250);
const startDrill = d => { D = { i: 0, picks: [], ...d }; go('drill'); };
const begin = refs => ask('The mock takes up to 60 minutes. Each section closes after 15 minutes and you can’t return to it. The clock keeps running if you leave.', 'Start now', () => { S.live = { refs, ans: Array(100).fill(-1), time: Array(100).fill(0), st: Array(100).fill(0), at: Date.now() }; openSec(0); });

const toTop = () => scrollTo(0, 0);
const A = {
  start: () => begin(paper(Math.floor(Math.random() * 2 ** 31), S.seen)), retake: v => begin(S.mocks[+v].refs.slice()), resume: () => go('exam'),
  pick: v => { const L = S.live; L.ans[L.sec * 25 + L.cur] = +v; save(); draw(); }, next: () => { visit((S.live.cur + 1) % 25); toTop(); }, prev: () => { if (S.live.cur) visit(S.live.cur - 1); toTop(); }, jump: v => { visit(+v); toTop(); },
  mark: () => { S.live.st[S.live.sec * 25 + S.live.cur] ^= 2; save(); draw(); }, clear: () => { S.live.ans[S.live.sec * 25 + S.live.cur] = -1; save(); draw(); },
  endsec: () => { const L = S.live, b = L.ans.slice(L.sec * 25, L.sec * 25 + 25).filter(a => a < 0).length; ask(`${b ? `${plural(b, 'question')} still blank. ` : ''}${L.sec < 3 ? 'You will lose the time left in this section and can’t come back to it.' : 'This will end the mock and mark it.'}`, L.sec < 3 ? 'End section' : 'Finish mock', closeSec); },
  result: v => { shown = +v; filt = 'wrong'; go('result'); }, filt: v => { filt = v; draw(); }, logf: v => { logF = v; draw(); }, sect: v => { sect = v; draw(); }, tier: v => { tier = +v; entry = ''; draw(); },
  done: v => { entry = entry === v ? '' : v; draw(); }, undone: v => { delete S.done[v]; entry = ''; save(); draw(); },
  topic: v => { const [s, t] = v.split('|'); let refs; if (GEN[s]) { const k = Object.keys(GEN[s]).filter(k => t === '*' || GEN[s][k].topic === t), o = rng(Date.now()).sh(k); refs = Array.from({ length: 10 }, (_, i) => `${s}.${o[i % o.length]}.${1 + Math.floor(Math.random() * 9999998)}`); } else { const r = rng(Date.now()); refs = r.sh(BANK[s].map((b, i) => t === '*' || b.t === t ? `${s}.${i}` : 0).filter(Boolean)).slice(0, 10); } startDrill({ refs, title: t === '*' ? `${SEC.find(x => x[0] === s)[1]}, mixed` : t, key: v }); },
  retry: () => startDrill({ refs: due().slice(0, 20), title: 'Mistakes due now', retry: true }),
  try: v => {
    if (D.picks[D.i] >= 0) return; const ref = D.refs[D.i], e = S.log[ref], q = qOf(ref), right = +v === q.a, z = S.top[q.sec + '|' + q.topic] ??= { n: 0, ok: 0 };
    D.picks[D.i] = +v; if (!D.retry) { z.n++; if (right) z.ok++; } else if (!z.n) delete S.top[q.sec + '|' + q.topic];
    if (!right) miss(ref); else if (D.retry && e) { e.due = Date.now() + GAP[Math.min(e.box, 3)] * DAYMS; e.box++; }
    save(); draw();
  },
  dnext: () => { if (D.picks[D.i] >= 0) { D.i++; draw(true); } }, dprev: () => { if (D.i) { D.i--; draw(true); } }, stop: () => go(D.retry ? 'progress' : 'practice'),
  forget: v => { delete S.log[v]; save(); draw(); },
  copy: () => { const t = JSON.stringify(S); $('bk').value = t; const st = m => { note = m; $('bks').textContent = m; }; navigator.clipboard?.writeText(t).then(() => st('Copied. Paste it somewhere safe.'), () => st('Copy the text in the box above.')) ?? st('Copy the text in the box above.'); },
  restore: () => { let d; try { d = JSON.parse($('bk').value); } catch { } if (!d || !Array.isArray(d.mocks)) { $('bks').textContent = 'That isn’t a complete backup. Paste the whole text and try again.'; return; } ask('This replaces the progress saved in this browser.', 'Replace it', () => { S = clean(d); save(); note = 'Backup restored.'; draw(); note = ''; }); },
};
addEventListener('click', e => { const b = e.target.closest?.('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset.v); });
addEventListener('change', e => { const t = e.target; if (t.id === 'cat') { S.cat = t.value; save(); draw(); } if (t.dataset.w) { S.log[t.dataset.w].why = t.value; save(); } });
addEventListener('submit', e => {
  e.preventDefault(); const id = e.target.dataset.f; if (!id) return; const val = k => { const x = $(k)?.value.trim(); return x ? +x : null; }; let ok = val('pr'), bad = val('pw');
  if (ok !== null || bad !== null) { ok ??= 0; bad ??= 0; if (![ok, bad].every(x => Number.isInteger(x) && x >= 0) || ok + bad > 100) { $('perr').textContent = 'Right and wrong must be whole numbers that add up to 100 or less.'; return; } }
  S.done[id] = { at: S.done[id]?.at || Date.now(), ok, bad }; entry = ''; save(); draw();
});
addEventListener('input', e => { const n = e.target.dataset?.n; if (n) { S.log[n].note = e.target.value; save(); } });
addEventListener('keydown', e => { if ($('dlg').open || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; const n = '1234'.indexOf(e.key); if (view === 'exam' && S.live) { if (n >= 0) A.pick(n); if (e.key === 'ArrowRight') A.next(); if (e.key === 'ArrowLeft') A.prev(); } if (view === 'drill' && D.i < D.refs.length) { if (n >= 0) A.try(n); if (e.key === 'ArrowRight') A.dnext(); if (e.key === 'ArrowLeft') A.dprev(); } });
$('skip').onclick = e => { e.preventDefault(); $('app').focus(); };
route();
