const SEC = [['R', 'Reasoning'], ['G', 'General Awareness'], ['Q', 'Quantitative Aptitude'], ['E', 'English']], SHORT = ['Reasoning', 'GK', 'Maths', 'English'], MIN15 = 15 * 60e3, DAYMS = 864e5, GAP = [1, 3, 7, 21];
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), KEY = 'ssc-cgl-t1';
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const day = t => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
const pid = p => `${p[1]}|${p[2]}|${p[3]}|${p[0]}`;
// Saved data: finished mocks, the mistake log (by question reference), and any mock in progress.
const clean = d => {
  const s = { mocks: [], log: {}, seen: {}, live: null, cat: 'UR', top: {}, done: {}, pa: {}, days: {}, since: 0, every: 45, night: '' }; if (!d || typeof d !== 'object') return s;
  const paperOk = m => m && Array.isArray(m.refs) && m.refs.length === 100 && m.refs.every(valid) && [m.ans, m.time].every(a => Array.isArray(a) && a.length === 100 && a.every(Number.isFinite));
  s.mocks = (d.mocks || []).filter(m => paperOk(m) && Number.isFinite(m.at)).map(m => ({ refs: m.refs, ans: m.ans, time: m.time, at: m.at, st: Array.isArray(m.st) ? m.st.map(Number) : [] }));
  for (const [k, v] of Object.entries(d.log || {})) if (valid(k) && v) s.log[k] = { box: +v.box || 0, due: +v.due || 0, miss: +v.miss || 1, at: +v.at || Date.now(), why: String(v.why || ''), note: String(v.note || '') };
  for (const [k, v] of Object.entries(d.seen || {})) s.seen[k] = +v || 0;
  if (paperOk(d.live) && d.live.sec >= 0 && d.live.sec < 4 && Array.isArray(d.live.st)) s.live = { ...d.live, sec: +d.live.sec, cur: +d.live.cur || 0, end: +d.live.end || 0, at: +d.live.at || Date.now() };
  for (const [k, v] of Object.entries(d.top || {})) if (v && v.n > 0) s.top[k] = { n: +v.n, ok: +v.ok || 0 };
  for (const p of PAPERS) { const v = d.done?.[pid(p)]; if (v) s.done[pid(p)] = { at: +v.at || Date.now(), ok: Number.isFinite(v.ok) ? v.ok : null, bad: Number.isFinite(v.bad) ? v.bad : null, ...(Number.isFinite(v.m) ? { m: v.m, max: +v.max || 0 } : {}) }; const a = d.pa?.[pid(p)]; if (a) s.pa[pid(p)] = { a: /^[0-4]{0,200}$/.test(a.a) ? a.a : '', show: a.show ? 1 : 0 }; }
  for (const [k, v] of Object.entries(d.days || {})) if (/^\d{4}-\d\d-\d\d$/.test(k) && v) s.days[k] = { ms: +v.ms || 0, br: +v.br || 0, h: ['move', 'water', 'out', 'sleep'].filter(x => Array.isArray(v.h) && v.h.includes(x)), ...(v.big ? { big: 1 } : {}) };
  s.since = +d.since || 0; if ([0, 25, 45, 60].includes(d.every)) s.every = d.every; s.night = /^[\d-]{0,10}$/.test(d.night) ? d.night : '';
  if (['UR', 'OBC', 'OTH'].includes(d.cat)) s.cat = d.cat; return s;
};
let S, stored = true, view = 'home', D = null, shown = 0, filt = 'wrong', logF = 'all', note = '', last = 0, sect = 'R', tier = 1;
try { S = clean(JSON.parse(localStorage.getItem(KEY))); localStorage.setItem(KEY + '-t', 1); } catch { S = clean(null); try { localStorage.setItem(KEY + '-t', 1); } catch { stored = false; } }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { stored = false; } };
const memo = {}, qOf = ref => memo[ref] ??= make(ref);

const score = m => { const s = SEC.map(() => ({ ok: 0, bad: 0, skip: 0, time: 0 })); m.refs.forEach((r, i) => { const z = s[i / 25 | 0], a = m.ans[i]; z.time += m.time[i]; a < 0 ? z.skip++ : a === qOf(r).a ? z.ok++ : z.bad++; }); s.forEach(z => z.marks = z.ok * 2 - z.bad * .5); return { s, marks: s.reduce((t, z) => t + z.marks, 0), ok: s.reduce((t, z) => t + z.ok, 0), bad: s.reduce((t, z) => t + z.bad, 0), skip: s.reduce((t, z) => t + z.skip, 0) }; };
const miss = ref => { const e = S.log[ref]; S.log[ref] = e ? { ...e, box: 0, due: Date.now(), miss: e.miss + 1 } : { box: 0, due: Date.now(), miss: 1, at: Date.now(), why: '', note: '' }; };
const due = () => Object.keys(S.log).filter(k => S.log[k].box < 4 && S.log[k].due <= Date.now());

const omr = m => { // the answer sheet: one column per section, one square per option
  let o = ''; for (let s = 0; s < 4; s++) { const X = s * 92; o += `<text x="${X + 24}" y="11" font-weight="600" style="fill:#111314">${SHORT[s]}</text>`; for (let i = 0; i < 25; i++) { const y = 19 + i * 13.4, n = s * 25 + i, a = m ? m.ans[n] : -1, k = m ? qOf(m.refs[n]).a : -1; o += `<text x="${X + 18}" y="${y + 8}" text-anchor="end" style="font-size:9px;fill:#575d61">${n + 1}</text>`;
    for (let b = 0; b < 4; b++) { const f = a === b ? a === k ? '#1b45d7' : '#111314' : 'none', miss = m && k === b && a !== k && a >= 0; o += `<rect x="${X + 24 + b * 15}" y="${y}" width="11" height="9" fill="${f}" stroke="${miss ? '#0f6b3a' : a === b ? f : '#a9afb3'}" stroke-width="${miss ? 2.2 : 1}"/>`; } } }
  return `<svg viewBox="0 0 358 352" role="img" aria-label="${m ? 'Answer sheet from the latest mock' : 'Blank answer sheet'}">${o}</svg>`;
};
const optsHTML = (q, { pick = -1, show = false, act = 'pick' } = {}) => `<div class="opts">${q.o.map((o, i) => { const c = show ? i === q.a ? 'right' : i === pick ? 'wrong' : '' : i === pick ? 'sel' : ''; return `<button data-a="${act}" data-v="${i}" class="${c}" ${show ? 'disabled' : `aria-pressed="${i === pick}"`}><i>${LETTER[i]}</i><span>${o}</span>${show && i === q.a ? '<em>Correct</em>' : show && i === pick ? '<em>Your answer</em>' : ''}</button>`; }).join('')}</div>`;
const qHTML = q => `${q.passage ? `<div class="pass">${q.passage}</div>` : ''}${q.fig || ''}<div class="q">${q.q}</div>`;

const ICON = { home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', practice: '<path d="M4 20l1-5L16 4l4 4L9 19z M13 7l4 4"/>', papers: '<path d="M6 3h9l4 4v14H6z M14 3v5h5 M9 12h7 M9 16h7"/>', mock: '<path d="M12 5a8 8 0 1 0 0 16a8 8 0 0 0 0-16z M12 9v4h4 M9 2h6"/>', progress: '<path d="M5 20V11 M12 20V4 M19 20v-6 M3 20h18"/>' };
const icon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="miter" aria-hidden="true">${ICON[k]}</svg>`;
const NAV = [['home', 'Home'], ['practice', 'Practice'], ['papers', 'Previous papers', 'Papers'], ['mock', 'Mock test', 'Mock'], ['progress', 'Progress']];
const startBtn = (c = 'main lg') => S.live ? `<button class="${c}" data-a="resume">Resume mock (${SHORT[S.live.sec]})</button>` : `<button class="${c}" data-a="start">Start ${S.mocks.length ? 'a new' : 'your first'} mock</button>`;
const COL = { R: '#6a4cdb', G: '#17a673', Q: '#ff6b4a', E: '#2b7fff' }; // one colour per subject
const top_ = (c, t, p, art, extra = '', crumb = '') => `<section class="band head ${c}"><div class="two"><div>${crumb}<h1>${t}</h1><p class="lead">${p}</p>${extra}</div>${ART[art]()}</div></section>`;
/*HABITS*/
const V = {};
V.home = () => {
  const m = S.mocks.at(-1), t = m && score(m), d = due().length, done = Object.keys(S.done).length;
  const H = new Date().getHours(), hi = H < 4 ? 'Still up?' : H < 12 ? 'Good morning.' : H < 17 ? 'Good afternoon.' : 'Good evening.';
  return `<section class="band sky"><div class="two"><div><h1>${hi} Let’s get you ready for SSC&nbsp;CGL.</h1><p class="lead">A little practice, a previous paper, a timed mock. Then go outside and get some air.</p>
<div class="row" style="margin-top:28px">${startBtn()}<a class="btn lg" href="#papers">See previous papers</a></div>${stored ? '' : '<p class="note" style="margin-top:20px">This browser is blocking storage, so progress will be lost when you close the page.</p>'}</div>${scene()}</div></section>
<section class="band"><div><h2>Choose how to study</h2><div class="ways">${[['practice', 'Practise a topic', 'Ten untimed questions, each explained as soon as you answer.', 'Choose a topic'], ['papers', 'Solve previous papers', `${PAPERS.length} papers from 2018 to 2025. Fill in an answer sheet and check it against the key.`, 'Browse papers'], ['mock', 'Take a mock test', '100 questions in 60 minutes, with real section timers and negative marking.', 'Go to mocks']].map(([k, h, p, b]) => `<a class="way w-${k}" href="#${k}"><div class="pic">${ART[k]()}</div><h3>${h}</h3><p>${p}</p><b>${b}<span aria-hidden="true">→</span></b></a>`).join('')}</div></div></section>
${habitsHTML()}
${m || d || done ? `<section class="band stand"><div class="${m ? 'two top' : ''}"><div><h2>Where you stand</h2><dl class="facts"><div><dt>Latest mock, out of 200</dt><dd>${t ? t.marks : '–'}</dd></div><div><dt>Mistakes to retry</dt><dd>${d}</dd></div><div><dt>Papers done</dt><dd>${done}</dd></div></dl><div class="row" style="margin-top:16px">${d ? `<button data-a="retry">Retry ${plural(Math.min(d, 20), 'mistake')}</button>` : ''}<a class="btn" href="#progress">See all progress</a></div></div>${m ? `<div class="paper crop">${omr(m)}<p>Your latest mock. Blue is right, black is wrong, and a green outline shows the correct answer.</p></div>` : ''}</div></section>` : ''}
<section class="band"><div><h2>How the exam works</h2><div class="two top">${[['Tier 1 decides who goes through', 'One hour, 200 marks. A wrong answer loses 0.5.', [['Reasoning', 25, 15], ['General Awareness', 25, 15], ['Quantitative Aptitude', 25, 15], ['English', 25, 15]]], ['Tier 2 decides your rank', 'Paper I is for everyone. A wrong answer loses 1 mark.', [['Maths', 30, 30], ['Reasoning', 30, 30], ['English', 45, 40], ['General Awareness', 25, 20], ['Computers (pass only)', 20, 15], ['Typing (pass only)', '1 task', 15]]]].map(([h, p, l]) => `<div><h3>${h}</h3><p class="sm">${p}</p><table><tr><th>Section<th class="r">Questions<th class="r">Minutes</tr>${l.map(x => `<tr><td>${x[0]}<td class="r">${x[1]}<td class="r">${x[2]}</tr>`).join('')}</table></div>`).join('')}</div><p class="sm" style="margin:20px 0 0">From the official 2026 notice. Check the 2027 notice when it comes out.</p></div></section>`;
};
const topics = s => [...new Set(s === 'Q' || s === 'R' ? Object.values(GEN[s]).map(g => g.topic) : BANK[s].map(b => b.t))];
const segs = (a, list, cur, c = 'seg') => `<div class="${c}">${list.map(([k, n]) => `<button data-a="${a}" data-v="${k}" aria-pressed="${String(k) === String(cur)}">${n}</button>`).join('')}</div>`;

V.practice = () => { const rowOf = (k, name, z, sub) => `<tr><td class="dot"><b>${name}</b>${sub ? `<br><span class="sm">${sub}</span>` : ''}<td class="opt1" style="width:34%">${z ? `<div class="meter" style="margin:0"><b style="width:${z.ok * 100 / z.n}%"></b></div>` : ''}<td class="r" style="width:96px">${z ? `${Math.round(z.ok * 100 / z.n)}%<br><span class="sm">of ${z.n}</span>` : '<span class="sm">Not tried</span>'}<td class="r" style="width:110px"><button data-a="topic" data-v="${esc(k)}" aria-label="Practise ${name}">Practise</button></tr>`;
  return `${top_('sun', 'Practise a topic', 'Up to ten questions at a time, with no timer. Anything you miss goes into your mistake log.', 'practice')}<section class="band" style="--c:${COL[sect]}"><div>${segs('sect', SEC, sect)}
<table class="tbl"><thead><tr><th>Topic<th class="opt1"><th class="r">Right<th></tr></thead><tbody>${rowOf(sect + '|*', 'Mixed set', null, 'A bit of everything in this section').replace('<span class="sm">Not tried</span>', '')}${topics(sect).map(x => rowOf(sect + '|' + x, esc(x), S.top[sect + '|' + x])).join('')}</tbody></table>
<p class="sm" style="margin-top:24px">These are original questions, not past ones.${sect === 'G' ? ' Current affairs are not covered.' : ''}</p></div></section>`; };

/*VIEWER*/
V.mock = () => `${top_('coral', 'Mock test', '100 questions, 60 minutes, 200 marks. You get your score, explanations and advice as soon as you finish.', 'mock', `<div class="row" style="margin-top:24px">${startBtn()}</div><p class="sm" style="margin-top:14px">Get some water and sit comfortably before you begin.</p>`)}
<section class="band"><div><h2>Your previous mocks</h2>${S.mocks.length ? `<table class="tbl"><thead><tr><th>Mock<th class="r">Marks<th class="r opt1">Right<th class="r opt1">Wrong<th class="r opt1">Blank<th></tr></thead><tbody>${S.mocks.map((m, i) => { const t = score(m); return `<tr><td><b>Mock ${i + 1}</b><br><span class="sm">${day(m.at)}</span><td class="r"><b>${t.marks}</b><td class="r opt1">${t.ok}<td class="r opt1">${t.bad}<td class="r opt1">${t.skip}<td class="r"><div class="row" style="justify-content:flex-end"><a class="btn" href="#result-${i + 1}">Review</a><button data-a="retake" data-v="${i}" ${S.live ? 'disabled' : ''}>Retake</button></div></tr>`; }).reverse().join('')}</tbody></table>` : '<p class="note">Finished mocks are listed here. You can reopen any of them to see the questions, your answers and the explanations, or take the same paper again.</p>'}</div></section>
<section class="band"><div><h2>Rules</h2><ul class="todo">${[['Sections lock', 'Each one closes after 15 minutes, and you can’t return to it. Inside a section, you can move around and change answers.'], ['Marking', 'A right answer earns 2 marks. A wrong one loses 0.5.'], ['Leaving', 'The clock keeps running if you leave. You can resume from Home or this page.'], ['Repeats', 'GK and English questions start repeating after three mocks.']].map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('')}</ul></div></section>`;

V.progress = () => {
  const d = due().length, all = Object.keys(S.log).length, n = Object.keys(S.done).length, T = Object.entries(S.top).filter(([, z]) => z.n >= 5).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n).slice(0, 5);
  return `${top_('lilac', 'Your progress', 'Every question you try moves you up a step.', 'progress')}<section class="band"><div><dl class="facts"><div><dt>Mocks taken</dt><dd>${S.mocks.length}</dd></div><div><dt>Best score, out of 200</dt><dd>${S.mocks.length ? Math.max(...S.mocks.map(m => score(m).marks)) : '–'}</dd></div><div><dt>Papers done</dt><dd>${n}</dd></div></dl></div></section>
<section class="band"><div class="two top"><div><h2>Mock scores</h2>${S.mocks.length ? `<div class="hist">${S.mocks.map((x, i) => [x, i]).slice(-8).map(([x, i]) => { const v = score(x).marks; return `<button data-a="result" data-v="${i}" aria-label="Mock ${i + 1}, ${v} marks">${v}<b style="height:${Math.max(0, v) / 200 * 72}%"></b><span>${day(x.at)}</span></button>`; }).join('')}</div><p class="sm" style="margin-top:10px">Choose a bar to open that mock.</p>` : `<p>Your scores will appear here after your first mock.</p>${startBtn('main')}`}</div>
<div><h2>Mistake log</h2><p>${all ? `${plural(all, 'question')} saved, ${d} due now. Get one right four times, at growing gaps, and it counts as learnt.` : 'Wrong answers from mocks and practice are saved here, ready to retry.'}</p><div class="row">${d ? `<button class="main" data-a="retry">Retry ${plural(Math.min(d, 20), 'mistake')}</button>` : ''}<a class="btn" href="#mistakes">Open the log</a></div></div></div></section>
<section class="band"><div class="two top"><div><h2>Weakest practice topics</h2>${T.length ? `<table>${T.map(([k, z]) => `<tr><td><b>${esc(k.split('|')[1])}</b><br><span class="sm">${z.ok} of ${z.n} right</span><td class="r"><button data-a="topic" data-v="${esc(k)}">Practise</button></tr>`).join('')}</table>` : '<p>Practise at least five questions in a topic and it will be ranked here.</p>'}</div>
<div><h2>Back up or move devices</h2><p>Progress is saved only in this browser. Copy the backup, then paste it here on your other device.</p><div class="row" style="margin-bottom:12px"><button data-a="copy">Copy backup</button><button data-a="restore">Restore from text</button></div><textarea id="bk" rows="3" aria-label="Backup text" placeholder="Paste a backup here to restore it"></textarea><p class="sm" role="status" id="bks">${esc(note)}</p></div></div></section>`;
};

V.exam = () => {
  const L = S.live, n = L.sec * 25 + L.cur, q = qOf(L.refs[n]);
  const left = L.end - Date.now();
  return `<div class="exam" style="--c:${COL[SEC[L.sec][0]]}"><div class="bar row sp"><div><b>${SEC[L.sec][1]}</b><div class="sm">Section ${L.sec + 1} of 4</div></div><div class="clock ${left < 12e4 ? 'low' : ''}" id="clock" role="timer">${mmss(left)}</div><button data-a="endsec">${L.sec < 3 ? 'End section' : 'Finish mock'}</button></div>
<div class="time ${left < 12e4 ? 'low' : ''}" id="time"><b style="width:${Math.max(0, left / MIN15 * 100)}%"></b></div>
<div class="tabs">${SHORT.map((x, i) => `<span class="${i === L.sec ? 'on' : ''}">${x}<small>${i < L.sec ? 'Closed' : i === L.sec ? 'Open' : 'Locked'}</small></span>`).join('')}</div>
<div class="sheet"><div><div class="qhead"><h2>Question ${L.cur + 1} of 25</h2><span class="sm">+2 right, −0.5 wrong</span></div>${qHTML(q)}${optsHTML(q, { pick: L.ans[n] })}
<div class="row acts"><button data-a="prev" ${L.cur ? '' : 'disabled'}>Previous</button><button data-a="mark">${L.st[n] & 2 ? 'Remove mark' : 'Mark for review'}</button><button data-a="clear" ${L.ans[n] < 0 ? 'disabled' : ''}>Clear answer</button><button class="main push" data-a="next">${L.cur < 24 ? 'Save and next' : 'Back to first'}</button></div></div>
<aside><h3>${L.ans.slice(L.sec * 25, L.sec * 25 + 25).filter(a => a >= 0).length} of 25 answered</h3><div class="pal">${Array.from({ length: 25 }, (_, i) => { const k = L.sec * 25 + i, a = L.ans[k] >= 0, s = L.st[k]; return `<button data-a="jump" data-v="${i}" class="${a ? 'done' : s & 1 ? 'seen' : ''} ${s & 2 ? 'mark' : ''} ${i === L.cur ? 'cur' : ''}" aria-label="Question ${i + 1}, ${a ? 'answered' : 'not answered'}${s & 2 ? ', marked for review' : ''}">${i + 1}</button>`; }).join('')}</div><ul class="key"><li><i style="background:var(--penb);border-color:var(--penb)"></i>Answered</li><li><i style="box-shadow:inset 0 -4px 0 var(--edge)"></i>Seen, blank</li><li><i style="box-shadow:inset 0 -5px 0 var(--flag)"></i>For review</li><li><i></i>Not seen</li></ul><p class="sm" style="margin-top:14px">Answers marked for review still count.<span class="hide"> Keys: 1–4 to answer, arrows to move.</span></p></aside></div></div>`;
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
  const count = k => m.refs.filter((r, i) => k === 'all' || (k === 'wrong' ? m.ans[i] >= 0 && m.ans[i] !== qOf(r).a : k === 'skip' ? m.ans[i] < 0 : m.time[i] > 6e4)).length;
  return `<section class="band head coral"><div class="two"><div><p class="sm"><a href="#mock">All mocks</a></p><h1>Mock ${shown + 1} result</h1><div class="big">${t.marks}<small>out of 200</small></div>
<div class="split" role="img" aria-label="${t.ok} right, ${t.bad} wrong, ${t.skip} blank"><i style="width:${t.ok}%;background:var(--penb)"></i><i style="width:${t.bad}%;background:var(--ink)"></i></div><p>${t.ok} right, ${t.bad} wrong, ${t.skip} blank.${prev ? ` That is ${diff === 0 ? 'the same score as' : Math.abs(diff) + (diff > 0 ? ' marks more than' : ' marks less than')} the mock before.` : ''}</p>
<div class="note"><div class="row sp"><label for="cat">Category</label><select id="cat"><option value="UR">General</option><option value="OBC">OBC / EWS</option><option value="OTH">All others</option></select></div><p style="margin-top:12px">${t.marks >= min ? 'Above' : 'Below'} the official minimum of ${min}. The real cut-off is set by competition and can be much higher.</p></div></div><div class="paper">${omr(m)}<p>Blue is right. Black is wrong, with the correct answer outlined in green.</p></div></div></section>
<section class="band"><div class="two top"><div><h2>What to fix first</h2><ol class="todo">${out.map(x => `<li>${x}</li>`).join('')}</ol></div><div><h2>Topics costing you most</h2>${weak.length ? `<table>${weak.map(([k, z]) => `<tr><td><b>${k.split('|')[1]}</b><br><span class="sm">${z.ok} of ${z.n} right</span><td class="r"><button data-a="topic" data-v="${k}">Practise</button></tr>`).join('')}</table>` : '<p>None. You got everything right.</p>'}</div></div></section>
<section class="band"><div><h2>Section by section</h2><table><thead><tr><th>Section<th class="r">Marks / 50<th class="r">Right / wrong<th class="r">Time</tr></thead>${t.s.map((z, i) => `<tr style="--c:${COL[SEC[i][0]]}"><td style="width:46%"><b>${SHORT[i]}</b><div class="meter"><b style="width:${Math.max(0, z.marks) * 2}%"></b></div><td class="r">${z.marks}<td class="r">${z.ok} / ${z.bad}<td class="r">${mmss(z.time)}</tr>`).join('')}</table></div></section>
<section class="band"><div><h2>Review the questions</h2><p>Wrong answers were added to your mistake log. Open a question to see the explanation.</p>${segs('filt', [['wrong', 'Wrong'], ['skip', 'Blank'], ['slow', 'Over 1 minute'], ['all', 'All']].map(([k, n]) => [k, `${n} (${count(k)})`]), filt)}
<div class="items">${pickd.length ? pickd.map(([q, i], j) => { const a = m.ans[i], k = a < 0 ? ['nil', 'Blank'] : a === q.a ? ['ok', 'Right'] : ['no', 'Wrong']; return `<details class="item" ${j ? '' : 'open'}><summary><span>${i + 1}</span><span>${q.topic}</span><span class="sm t">${Math.round(m.time[i] / 1000)} s</span><span class="tag ${k[0]}">${k[1]}</span></summary><div class="body">${qHTML(q)}${optsHTML(q, { pick: a, show: true })}<div class="why">${q.why}</div></div></details>`; }).join('') : '<p style="padding:20px 12px">No questions here.</p>'}</div></div></section>`;
};

const REASON = ['', 'Didn’t know it', 'Silly mistake', 'Misread it', 'Guessed', 'Ran out of time'];
V.mistakes = () => {
  const all = Object.entries(S.log).map(([ref, e]) => ({ ref, e, q: qOf(ref) })).sort((a, b) => a.e.due - b.e.due), d = due().length, learnt = all.filter(x => x.e.box >= 4).length;
  const list = all.filter(x => logF === 'all' ? x.e.box < 4 : logF === 'learnt' ? x.e.box >= 4 : x.q.sec === logF && x.e.box < 4), cnt = {}; all.forEach(x => x.e.why && (cnt[x.e.why] = (cnt[x.e.why] || 0) + 1)); const top = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0];
  return `<section class="band head lilac"><div><p class="sm"><a href="#progress">Your progress</a></p><h1>Mistake log</h1><p class="lead">${all.length ? `${plural(all.length - learnt, 'question')} to fix, ${learnt} learnt.${top ? ` Your most common reason is “${esc(top[0])}” (${top[1]}).` : ''}` : 'Wrong answers from mocks and practice will collect here.'}</p><div class="row">${d ? `<button class="main" data-a="retry">Retry ${plural(d, 'question')} due now</button>` : ''}</div></div></section>
<section class="band"><div>${segs('logf', [['all', 'All'], ...SEC.map(([k], i) => [k, SHORT[i]]), ['learnt', 'Learnt']], logF)}
<div class="items">${list.slice(0, 40).map(({ ref, e, q }) => `<details class="item"><summary><span class="x" aria-hidden="true"></span><span>${q.topic}${e.note ? `<br><span class="sm">${esc(e.note)}</span>` : ''}</span><span class="sm t">Missed ${plural(e.miss, 'time')}</span><span class="tag ${e.box >= 4 ? 'ok' : e.due <= Date.now() ? 'no' : 'nil'}">${e.box >= 4 ? 'Learnt' : e.due <= Date.now() ? 'Due now' : 'Due ' + day(e.due)}</span></summary><div class="body">${qHTML(q)}${optsHTML(q, { show: true })}<div class="why">${q.why}</div>
<div class="two top" style="gap:12px 24px"><label>Why did you miss it?<br><select data-w="${ref}" id="w-${ref}">${REASON.map(x => `<option value="${x}" ${e.why === x ? 'selected' : ''}>${x || 'Choose a reason'}</option>`).join('')}</select></label><label>Your note<br><textarea rows="2" data-n="${ref}" id="n-${ref}">${esc(e.note)}</textarea></label></div><button class="link" data-a="forget" data-v="${ref}">Remove from log</button></div></details>`).join('') || '<p style="padding:20px 12px">Nothing here yet.</p>'}</div>${list.length > 40 ? `<p class="sm">Showing the first 40 of ${list.length}. Retry some to see the rest.</p>` : ''}</div></section>`;
};

V.drill = () => {
  const n = D.refs.length, ok = D.refs.filter((r, i) => D.picks[i] === qOf(r).a).length;
  if (D.i >= n) return `<section class="band head sun"><div class="two"><div><div class="big">${ok}<small>of ${n} right</small></div><p class="lead">${D.retry ? 'Questions you got right will come back after a longer gap. The rest stay due.' : ok < n ? 'The ones you missed are in your mistake log.' : 'A clean set.'}</p><div class="row">${D.retry ? '' : `<button class="main" data-a="topic" data-v="${esc(D.key)}">Practise again</button>`}<button data-a="dprev">Look back at the questions</button><a class="btn" href="#${D.retry ? 'progress' : 'practice'}">${D.retry ? 'Back to progress' : 'Choose another topic'}</a></div></div>${ART[ok >= n * .7 ? 'progress' : 'practice']()}</div></section>`;
  const q = qOf(D.refs[D.i]), pick = D.picks[D.i] ?? -1, show = pick >= 0;
  return `<div class="exam" style="--c:${COL[q.sec]}"><div class="bar row sp"><div><b>${esc(D.title)}</b><div class="sm">No timer</div></div><button data-a="stop">Stop</button></div><div class="time"><b style="width:${(D.i + (show ? 1 : 0)) * 100 / n}%"></b></div><div style="padding-top:28px;max-width:680px"><div class="qhead"><h2>Question ${D.i + 1} of ${n}</h2>${D.retry || D.key?.endsWith('*') ? `<span class="sm">${q.topic}</span>` : ''}</div>${qHTML(q)}${optsHTML(q, { pick, show, act: 'try' })}${show ? `<div class="why" role="status"><b>${pick === q.a ? 'Right.' : 'Not quite.'}</b> ${q.why}</div>` : ''}<div class="row acts"><button data-a="dprev" ${D.i ? '' : 'disabled'}>Previous</button><button class="main push" data-a="dnext" ${show ? '' : 'disabled'}>${D.i + 1 < n ? 'Next question' : 'See your score'}</button></div></div></div>`;
};

const draw = top => {
  const f = document.activeElement?.dataset, a = f?.a, v = f?.v, busy = view === 'exam' || (view === 'drill' && D.i < D.refs.length), tab = { result: 'mock', mistakes: 'progress', drill: D?.retry ? 'progress' : 'practice' }[view] || view;
  document.body.classList.toggle('busy', busy);
  $('nav').innerHTML = NAV.map(([k, n, s]) => `<a href="#${k}" ${k === tab ? 'aria-current="page"' : ''} ${s ? `aria-label="${n}"` : ''}>${icon(k)}${s ? `<span class="lgn">${n}</span><span class="smn">${s}</span>` : n}</a>`).join('');
  $('app').innerHTML = V[view](); if ($('cat')) $('cat').value = S.cat; if ($('every')) $('every').value = S.every;
  if (top) { scrollTo(0, 0); if (a || document.activeElement === document.body) $('app').focus({ preventScroll: true }); } else if (a) [...document.querySelectorAll('[data-a]')].find(b => b.dataset.a === a && b.dataset.v === v)?.focus({ preventScroll: true });
};
// Each page has its own #name, so the browser's back button works.
const route = () => {
  let h = location.hash.slice(1) || 'home'; const r = /^result-(\d+)$/.exec(h);
  const pn = /^paper-(\d+)$/.exec(h); if (pn && !PAPERS[pn[1] - 1]) h = 'papers';
  if (pn && PAPERS[pn[1] - 1]) { if (view === 'exam' && S.live) { spend(); last = 0; save(); } view = 'paper'; tier = PAPERS[pn[1] - 1][1]; year = PAPERS[pn[1] - 1][0]; document.body.classList.add('busy'); scrollTo(0, 0); openPaper(pn[1] - 1); $('app').focus({ preventScroll: true }); return; }
  closePaper();
  if (r) { if (S.mocks[r[1] - 1]) { if (shown !== r[1] - 1) filt = 'wrong'; shown = r[1] - 1; h = 'result'; } else h = 'mock'; }
  else if (h === 'exam') { if (S.live) last = Date.now(); else h = 'mock'; } else if (h === 'drill' && !D) h = 'practice'; else if (!V[h] || h === 'result') h = 'home';
  if (view === 'exam' && h !== 'exam' && S.live) { spend(); last = 0; save(); }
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
const finish = () => { const { refs, ans, time, st, at } = S.live; S.mocks.push({ refs, ans, time, st, at }); refs.forEach((r, i) => { if (/^[GE]/.test(r)) S.seen[r] = (S.seen[r] || 0) + 1; if (ans[i] >= 0 && ans[i] !== qOf(r).a) miss(r); }); S.live = null; last = 0; shown = S.mocks.length - 1; filt = 'wrong'; save(); location.replace('#result-' + (shown + 1)); const n = score(S.mocks[shown]).marks; if (n >= 100 || (shown && n > Math.max(...S.mocks.slice(0, -1).map(m => score(m).marks)))) setTimeout(party, 400); };
setInterval(() => { if (view !== 'exam' || !S.live) return; const left = S.live.end - Date.now(); if (left <= 0) return closeSec(); const c = $('clock'); if (c) { c.textContent = mmss(left); c.classList.toggle('low', left < 12e4); $('time').classList.toggle('low', left < 12e4); $('time').firstChild.style.width = left / MIN15 * 100 + '%'; } }, 250);
const startDrill = d => { D = { i: 0, picks: [], ...d }; go('drill'); };
const begin = refs => ask('The mock takes up to 60 minutes. Each section closes after 15 minutes and you can’t return to it. The clock keeps running if you leave.', 'Start now', () => { S.live = { refs, ans: Array(100).fill(-1), time: Array(100).fill(0), st: Array(100).fill(0), at: Date.now() }; openSec(0); });

const toTop = () => scrollTo(0, 0);
const A = {
  start: () => begin(paper(Math.floor(Math.random() * 2 ** 31), S.seen)), retake: v => begin(S.mocks[+v].refs.slice()), resume: () => go('exam'),
  pick: v => { const L = S.live; L.ans[L.sec * 25 + L.cur] = +v; save(); draw(); }, next: () => { visit((S.live.cur + 1) % 25); toTop(); }, prev: () => { if (S.live.cur) visit(S.live.cur - 1); toTop(); }, jump: v => { visit(+v); toTop(); },
  mark: () => { S.live.st[S.live.sec * 25 + S.live.cur] ^= 2; save(); draw(); }, clear: () => { S.live.ans[S.live.sec * 25 + S.live.cur] = -1; save(); draw(); },
  endsec: () => { const L = S.live, b = L.ans.slice(L.sec * 25, L.sec * 25 + 25).filter(a => a < 0).length; ask(`${b ? `${plural(b, 'question')} still blank. ` : ''}${L.sec < 3 ? 'You will lose the time left in this section and can’t come back to it.' : 'This will end the mock and mark it.'}`, L.sec < 3 ? 'End section' : 'Finish mock', closeSec); },
  result: v => { shown = +v; filt = 'wrong'; go('result'); }, filt: v => { filt = v; draw(); }, logf: v => { logF = v; draw(); }, sect: v => { sect = v; draw(); }, tier: v => { tier = +v; draw(); },
  year: v => { year = +v; draw(); }, ...PA, ...HA,
  topic: v => { const [s, t] = v.split('|'); let refs; if (GEN[s]) { const k = Object.keys(GEN[s]).filter(k => t === '*' || GEN[s][k].topic === t), o = rng(Date.now()).sh(k); refs = Array.from({ length: 10 }, (_, i) => `${s}.${o[i % o.length]}.${1 + Math.floor(Math.random() * 9999998)}`); } else { const r = rng(Date.now()); refs = r.sh(BANK[s].map((b, i) => t === '*' || b.t === t ? `${s}.${i}` : 0).filter(Boolean)).slice(0, 10); } startDrill({ refs, title: t === '*' ? `${SEC.find(x => x[0] === s)[1]}, mixed` : t, key: v }); },
  retry: () => startDrill({ refs: due().slice(0, 20), title: 'Mistakes due now', retry: true }),
  try: v => {
    if (D.picks[D.i] >= 0) return; const ref = D.refs[D.i], e = S.log[ref], q = qOf(ref), right = +v === q.a, z = S.top[q.sec + '|' + q.topic] ??= { n: 0, ok: 0 };
    D.picks[D.i] = +v; if (!D.retry) { z.n++; if (right) z.ok++; } else if (!z.n) delete S.top[q.sec + '|' + q.topic];
    if (!right) miss(ref); else if (D.retry && e) { e.due = Date.now() + GAP[Math.min(e.box, 3)] * DAYMS; e.box++; }
    save(); draw(); document.querySelector('.why')?.scrollIntoView({ block: 'nearest' });
  },
  dnext: () => { if (D.picks[D.i] >= 0) { D.i++; draw(true); if (D.i === D.refs.length && D.refs.filter((r, i) => D.picks[i] === qOf(r).a).length >= D.i * .8) party(); } }, dprev: () => { if (D.i) { D.i--; draw(true); } }, stop: () => go(D.retry ? 'progress' : 'practice'),
  forget: v => { delete S.log[v]; save(); draw(); },
  copy: () => { const t = JSON.stringify(S); $('bk').value = t; const st = m => { note = m; $('bks').textContent = m; }; navigator.clipboard?.writeText(t).then(() => st('Copied. Paste it somewhere safe.'), () => st('Copy the text in the box above.')) ?? st('Copy the text in the box above.'); },
  restore: () => { let d; try { d = JSON.parse($('bk').value); } catch { } if (!d || !Array.isArray(d.mocks)) { $('bks').textContent = 'That isn’t a complete backup. Paste the whole text and try again.'; return; } ask('This replaces the progress saved in this browser.', 'Replace it', () => { S = clean(d); save(); note = 'Backup restored.'; draw(); note = ''; }); },
};
addEventListener('click', e => { const b = e.target.closest?.('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset.v); });
addEventListener('change', e => { const t = e.target; if (t.id === 'every') { S.every = +t.value; save(); } if (t.id === 'cat') { S.cat = t.value; save(); draw(); } if (t.dataset.w) { S.log[t.dataset.w].why = t.value; save(); } });
addEventListener('input', e => { const n = e.target.dataset?.n; if (n) { S.log[n].note = e.target.value; save(); } });
addEventListener('keydown', e => { if ($('dlg').open || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; const n = '1234'.indexOf(e.key); if (view === 'exam' && S.live) { if (n >= 0) A.pick(n); if (e.key === 'ArrowRight') A.next(); if (e.key === 'ArrowLeft') A.prev(); } if (view === 'drill' && D.i < D.refs.length) { if (n >= 0) A.try(n); if (e.key === 'ArrowRight') A.dnext(); if (e.key === 'ArrowLeft') A.dprev(); } });
$('skip').onclick = e => { e.preventDefault(); $('app').focus(); };
route();
