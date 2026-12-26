// Healthy habits: counts focused study time, suggests breaks, and keeps a small daily list. Never shows anything during a mock.
const dkey = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const HABITS = [['move', 'Moved my body', '#ff6b4a'], ['water', 'Drank enough water', '#2b7fff'], ['out', 'Went outside', '#17a673'], ['sleep', 'Slept 7 hours or more', '#6a4cdb']];
const today = () => S.days[dkey()] ??= { ms: 0, h: [], br: 0 };
const mins = ms => { const m = Math.floor(ms / 6e4); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`; };
let act = Date.now(), tickAt = Date.now(), rest = null, savedAt = 0; // rest: the reminder or break on screen
for (const e of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchmove']) addEventListener(e, () => { act = Date.now(); }, { passive: true });

const nudge = () => {
  const H = new Date().getHours(), t = today(), night = H >= 23 || H < 4;
  if (night && S.night !== dkey(Date.now() - 4 * 36e5)) return { k: 'night', h: 'It’s getting late', p: 'Sleep is when your brain files away what you studied. Finish this question and call it a day.' };
  if (!S.every || S.since < S.every * 6e4) return null;
  if (t.ms >= 2 * 36e5 && !t.big) return { k: 'big', h: 'Time for a proper workout', p: `You’ve studied for ${mins(t.ms)} today. Go for a 20 to 30 minute walk, run or workout. What you learnt will still be here.` };
  return { k: 'break', h: 'You’ve been studying for too long', p: `That’s ${mins(S.since)} without a break. Get up and move for five minutes, and come back fresh.` };
};
const showNudge = n => { rest = { mode: 'ask', ...n, m: Math.floor(Math.random() * MOVES.length) }; drawRest(); };
const drawRest = () => {
  const el = $('rest'); el.hidden = !rest; el.className = rest?.mode === 'go' ? 'full' : rest?.k === 'night' ? 'night' : ''; if (!rest) { el.innerHTML = ''; return; }
  if (rest.mode === 'ask') el.innerHTML = `<div class="pic">${rest.k === 'night' ? moon() : MOVES[rest.k === 'big' ? 3 : rest.m][2]()}</div><div class="say" role="status"><h2>${rest.h}</h2><p>${rest.p}</p><div class="row">${rest.k === 'break' ? '<button class="main" data-a="restgo">Take a 5-minute break</button>' : `<button class="main" data-a="restok">${rest.k === 'night' ? 'Good night' : 'I’m going'}</button>`}<button data-a="restlater">${rest.k === 'night' ? 'A little longer' : 'In 10 minutes'}</button></div></div>`;
  else { const [n, p, a] = MOVES[rest.m], left = rest.end - Date.now(), done = left <= 0; el.innerHTML = `<div class="air">${svg(1200, 200, cloud(80, 30, 1.1) + cloud(520, 10, .9, "drift slow") + cloud(1000, 60, 1.2) + kite(860, 80, .8, "#ff6b4a", "#ffcf3f") + kite(330, 96, .5, "#6a4cdb", "#ff8fb8", false, "bob late"))}</div><div class="go"><div class="pic">${a()}</div><div class="card"><p class="clock" id="rclock">${done ? 'Well done' : mmss(left)}</p><h2>${n}</h2><p>${p}</p><p class="sm">Skip anything that hurts, and choose what suits your body.</p><div class="row"><button class="main" data-a="restdone">I’m back</button><button data-a="restnext">Try something else</button></div></div></div>`; }
};
const calm = () => { S.since = 0; save(); };
const HA = {
  restgo: () => { rest = { mode: 'go', m: rest?.m ?? Math.floor(Math.random() * MOVES.length), end: Date.now() + 3e5, at: Date.now() }; drawRest(); $('rest').querySelector('button').focus(); },
  restnext: () => { rest.m = (rest.m + 1) % MOVES.length; drawRest(); },
  restdone: () => { const t = today(), real = Date.now() - rest.at > 6e4; if (real) { t.br++; if (rest.m !== 4 && !t.h.includes('move')) t.h.push('move'); } rest = null; calm(); drawRest(); if (!['exam', 'paper', 'drill'].includes(view)) draw(); },
  restok: () => { if (rest.k === 'night') S.night = dkey(Date.now() - 4 * 36e5); else today().big = 1; rest = null; calm(); drawRest(); },
  restlater: () => { if (rest.k === 'night') S.night = dkey(Date.now() - 4 * 36e5); else S.since = Math.max(0, S.every - 10) * 6e4; rest = null; save(); drawRest(); },
  habit: v => { const h = today().h, i = h.indexOf(v); if (i < 0) h.push(v); else h.splice(i, 1); save(); draw(); if (i < 0 && h.length === HABITS.length) party(); },
};
setInterval(() => {
  const now = Date.now(), gap = Math.min(now - tickAt, 5e3), away = now - tickAt > 9e5 || now - act > 9e5; tickAt = now;
  if (rest?.mode === 'go') { const c = $('rclock'), l = rest.end - now; if (c) c.textContent = l > 0 ? mmss(l) : 'Well done'; return; }
  if (away && S.since) S.since = 0; // fifteen quiet minutes count as a break
  const on = ['exam', 'drill', 'paper', 'result', 'mistakes'].includes(view) && document.visibilityState === 'visible' && now - act < 3e5;
  if (on) { S.since += gap; today().ms += gap; if (now - savedAt > 15e3) { savedAt = now; save(); } }
  if (view === 'exam') { if (rest) { rest = null; drawRest(); } return; }
  if (!rest && !$('dlg').open && (on || view === 'home')) { const n = nudge(); if (n && (on || n.k === 'night' || S.since)) showNudge(n); }
}, 1000);
// A short shower of paper squares for good results.
const party = () => { if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; const b = document.createElement('div'); b.className = 'party'; b.setAttribute('aria-hidden', 'true'); b.innerHTML = Array.from({ length: 46 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${['#ff6b4a', '#ffcf3f', '#17a673', '#2b7fff', '#6a4cdb', '#ff8fb8'][i % 6]};animation-delay:${Math.random() * .7}s;--x:${Math.random() * 160 - 80}px"></i>`).join(''); document.body.append(b); setTimeout(() => b.remove(), 3600); };
const habitsHTML = () => { const t = today(), week = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d; });
  return `<section class="band care"><div class="two top"><div><h2>Look after yourself today</h2><p>A rested student remembers more. Tick what you’ve done.</p><div class="habits">${HABITS.map(([k, n, c]) => `<button data-a="habit" data-v="${k}" aria-pressed="${t.h.includes(k)}" style="--c:${c}"><i aria-hidden="true"></i>${n}</button>`).join('')}</div></div>
<div><h3>Your last seven days</h3><div class="week">${week.map(d => { const x = S.days[dkey(+d)]; return `<div role="img" aria-label="${d.toLocaleDateString('en-IN', { weekday: 'long' })}: ${x?.h.length || 0} of 4 habits">${HABITS.map(([k, , c]) => `<i style="${x?.h.includes(k) ? `background:${c}` : ''}"></i>`).join('')}<span>${d.toLocaleDateString('en-IN', { weekday: 'short' }).slice(0, 2)}</span></div>`; }).join('')}</div>
<p class="sm">${t.ms >= 6e4 ? `Studied ${mins(t.ms)} today` : 'No study time yet today'}${t.br ? `, with ${plural(t.br, 'break')}` : ''}.</p><div class="row"><button data-a="restgo">Take a break now</button><label class="inl">Remind me <select id="every"><option value="25">after 25 minutes</option><option value="45">after 45 minutes</option><option value="60">after 60 minutes</option><option value="0">never</option></select></label></div></div></div></section>`; };
