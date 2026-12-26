// Shows a previous paper inside the site, with an answer sheet beside it.
const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
const drawable = p => /adda247\.com/.test(p[4]); // hosts that let other sites read their PDFs; the rest can only be framed
const loadPdfjs = () => loadPdfjs.p ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = PDFJS + 'pdf.min.js'; s.onload = () => { pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js'; ok(pdfjsLib); }; s.onerror = () => { loadPdfjs.p = null; no(Error('viewer')); }; document.head.append(s); });

// Paint over the printed answers on one drawn page.
const isGreen = (d, i) => d[i + 1] > d[i] + 28 && d[i + 1] > d[i + 2] + 16, isRed = (d, i) => d[i] > d[i + 1] + 70 && d[i] > d[i + 2] + 60;
const hideMarks = (ctx, W, H, how, texts) => {
  const u = W / 1200; ctx.fillStyle = '#fff';
  for (const t of texts) if ((how === 'a' && /^\s*Ans\b/i.test(t.s)) || /Chosen Option/i.test(t.s)) ctx.fillRect(t.x - 4 * u, t.y, Math.max(t.w, how === 'a' ? 130 * u : 0) + 34 * u, t.h);
  if (how === 'a') return;
  const im = ctx.getImageData(0, 0, W, H), d = im.data, X0 = Math.round(W * .03), X1 = Math.round(W * .3), top = Math.round(H * .056);
let n = 0; for (let i = 0; i < d.length; i += 64) if (isRed(d, i) || isGreen(d, i)) n++;
  if (n * 64 > d.length * .07) return; // a mostly coloured page is an advert, not questions
  const rows = new Uint8Array(H); for (let y = top; y < H; y++) { let n = 0; for (let x = X0; x < X1 && n < 2; x++) { const i = (y * W + x) * 4; if (isGreen(d, i) || isRed(d, i)) n++; } rows[y] = n > 1; }
  const bands = []; for (let y = top; y < H; y++) if (rows[y]) { let e = y; while (e < H && (rows[e] || rows[e + 1] || rows[e + 2])) e++; if (e - y >= 5 * u) { // first coloured shape from the left
    let a = -1, b = -1, gap = 0; for (let x = X0; x < X1; x++) { let c = 0; for (let v = y; v < e && !c; v++) { const i = (v * W + x) * 4; c = isGreen(d, i) || isRed(d, i); } if (c) { if (a < 0) a = x; b = x; gap = 0; } else if (a >= 0 && ++gap > 3 * u) break; }
    if (a >= 0) bands.push({ y, e, a, b }); } y = e; }
  const col = bands.map(b => b.a).sort((p, q) => p - q).find((x, i, l) => l.filter(z => Math.abs(z - x) < 9 * u).length > 1) ?? bands[0]?.a;
  for (const b of bands) { const icon = Math.abs(b.a - col) < 10 * u, end = Math.min(b.b, b.a + 32 * u) + 2 * u;
    for (let y = Math.max(0, Math.floor(b.y - 3 * u)); y < Math.min(H, b.e + 3 * u); y++) for (let x = Math.floor(b.a - 3 * u); x < W * .97; x++) { const i = (y * W + x) * 4; if (icon && x <= end) d[i] = d[i + 1] = d[i + 2] = 255; else { const hi = Math.max(d[i], d[i + 1], d[i + 2]), lo = Math.min(d[i], d[i + 1], d[i + 2]); if (hi - lo > 24 && !(d[i + 2] === hi)) d[i] = d[i + 1] = d[i + 2] = 255 - 215 * Math.min(1, (hi - lo) / 130); } } }
  ctx.putImageData(im, 0, 0);
};

let PV = null; // the open paper: { n, p, id, hide, doc, seen, io }
const sheetOf = p => p[1] === 1 ? [['Reasoning', 25], ['General Awareness', 25], ['Quantitative Aptitude', 25], ['English', 25]] : p[3] === 'Paper I' ? [['Maths', 30], ['Reasoning', 30], ['English', 45], ['General Awareness', 25], ['Computers', 20]] : p[3] === 'English' ? [['English', 200]] : p[3] === 'Finance & Economics' ? [['Finance and accounts', 40], ['Economics and governance', 60]] : [[p[3], 100]];
const rule = p => p[1] === 1 ? [2, .5] : p[3] === 'Paper I' ? [3, 1] : p[3] === 'English' ? [1, .25] : [2, .5];
const picksOf = p => { const n = sheetOf(p).reduce((t, x) => t + x[1], 0), s = S.pa[pid(p)]; return [...(s?.a || '').padEnd(n, '0')].slice(0, n).map(Number); };
const markPaper = (p, a) => { const [r, w] = rule(p), z = { ok: 0, bad: 0, skip: 0, none: 0, marks: 0, max: 0, pass: null }, main = p[3] === 'Paper I' ? 130 : 999; [...p[5]].forEach((k, i) => { k = +k; if (!k) return z.none++; const ok = a[i] === k; if (i >= main) { z.pass ??= 0; if (ok) z.pass++; return; } z.max += r; if (!a[i]) z.skip++; else if (ok) { z.ok++; z.marks += r; } else { z.bad++; z.marks -= w; } }); return z; };

const keyHTML = (p, a, show) => { let i = 0; const run = p[0] === 2025 && p[1] === 1; return sheetOf(p).map(([n, c]) => `<h3>${n}</h3><div class="omr">${Array.from({ length: c }, (_, j) => { const q = i++, k = +(p[5][q] || 0), no = run ? q + 1 : j + 1; return `<div role="group" aria-label="${n} question ${no}" class="${show ? k ? a[q] === k ? 'good' : a[q] ? 'miss' : '' : 'nokey' : ''}"><b>${no}</b>${[1, 2, 3, 4].map(o => `<button data-a="fill" data-v="${q}-${o}" aria-pressed="${a[q] === o}" aria-label="Option ${o}${show && k === o ? ', correct' : ''}" class="${show && k === o ? 'key' : ''}">${run ? 'abcd'[o - 1] : o}</button>`).join('')}${show && !k ? '<i>see paper</i>' : ''}</div>`; }).join('')}</div>`).join(''); };
const side = () => { const { p, id } = PV, a = picksOf(p), show = !!S.pa[id]?.show, n = a.filter(Boolean).length, z = show && p[5] ? markPaper(p, a) : null;
  if (!p[5]) return `<h2>Answers</h2><p>We couldn’t read a reliable answer key from this PDF. The correct answer is marked beside each question in the paper.${drawable(p) ? ' Use “Show answers” above to see it.' : ''}</p><button class="${S.done[id] ? '' : 'main'}" data-a="pdone">${S.done[id] ? 'Mark as not done' : 'Mark as done'}</button>`;
  return `<div class="row sp"><h2>${show ? 'Answer key' : 'Answer sheet'}</h2>${n ? '<button class="link" data-a="pclear">Clear</button>' : ''}</div>
${z && n ? `<div class="note" role="status"><p><b style="font-size:28px;line-height:1.2">${z.marks} <span class="sm">out of ${z.max}</span></b><br>${z.ok} right, ${z.bad} wrong, ${z.skip} blank.${z.pass !== null ? ` Computers, pass only: ${z.pass} of 20 right.` : ''}${z.none ? ` ${plural(z.none, 'question')} not marked, because the key couldn’t be read.` : ''}</p></div>` : `<p class="sm">${show ? 'Correct options are green.' : 'Fill in your answers as you go. Question numbers match the paper.'}</p>`}
<div class="row stick">${show ? '<button data-a="phide">Hide key and continue</button>' : `<button class="main" data-a="pcheck" ${n ? '' : 'disabled'}>Check my answers</button><button data-a="pkey">Show answer key</button>`}</div>${keyHTML(p, a, show)}`; };
const drawSide = () => { const b = $('pside'); if (!b) return; const y = b.scrollTop, v = document.activeElement?.dataset?.v; b.innerHTML = side(); b.scrollTop = y; if (v) b.querySelector(`[data-v="${v}"]`)?.focus({ preventScroll: true }); };

const paperHTML = () => { const { p } = PV; return `<div class="pv" id="pv"><div class="pbar"><a class="btn" href="#papers">All papers</a><div><b>${p[2]}, ${p[3]}</b><span class="sm">SSC CGL ${p[0]}, Tier ${p[1]}</span></div><div class="row">${drawable(p) ? `<button data-a="pmask" id="pmask" aria-pressed="${PV.hide}">${PV.hide ? 'Show' : 'Hide'} answers</button><button class="pzoom" data-a="pzoom" aria-pressed="false">Zoom</button>` : ''}<a class="btn" href="${esc(p[4])}" target="_blank" rel="noopener">New tab</a></div></div>
<div class="ptabs"><button data-a="ptab" data-v="doc" aria-pressed="true">Paper</button><button data-a="ptab" data-v="key" aria-pressed="false">Answers</button></div>
<div class="pdoc" id="pdoc" tabindex="0" aria-label="Question paper"><p class="pmsg" id="pmsg" role="status">Loading the paper…</p></div><aside class="pside" id="pside">${side()}</aside></div>`; };

const failPaper = () => { if ($('pdoc')) $('pdoc').innerHTML = `<div class="pmsg"><p>This paper couldn’t be shown here. The site hosting it may be down or blocking it.</p><a class="btn main" href="${esc(PV.p[4])}" target="_blank" rel="noopener">Open it in a new tab</a></div>`; };
const drawPage = async (me, box, n) => {
  if (box.dataset.s === '1' || PV !== me) return; box.dataset.s = '1'; const hide = me.hide;
  try {
    const pg = await me.doc.getPage(n), v1 = pg.getViewport({ scale: 1 }), W = Math.min(1800, Math.round(Math.max(1000, box.clientWidth * Math.min(2, devicePixelRatio || 1)))), vp = pg.getViewport({ scale: W / v1.width }), c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
    const ctx = c.getContext('2d', { willReadFrequently: true }); await pg.render({ canvasContext: ctx, viewport: vp }).promise;
    if (hide) { const tc = await pg.getTextContent(), k = vp.scale; hideMarks(ctx, c.width, c.height, me.p[6], tc.items.filter(t => t.str).map(t => { const m = pdfjsLib.Util.transform(vp.transform, t.transform), h = Math.hypot(m[2], m[3]); return { s: t.str, x: m[4], y: m[5] - h * .8, w: t.width * k, h: h * 1.1 }; })); }
    if (PV === me && me.hide === hide) { c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Page ${n} of ${me.doc.numPages}`); box.replaceChildren(c); } else box.dataset.s = '';
  } catch { box.dataset.s = ''; }
};
const redraw = () => { document.querySelectorAll('.pg').forEach(b => { b.dataset.s = ''; }); PV.io?.disconnect(); watchPages(PV); };
const watchPages = me => { me.io = new IntersectionObserver(l => l.forEach(e => { const b = e.target; if (e.isIntersecting) drawPage(me, b, +b.dataset.n); else if (b.dataset.s === '1' && b.firstChild) { b.style.aspectRatio = b.firstChild.width + '/' + b.firstChild.height; b.replaceChildren(); b.dataset.s = ''; } }), { root: $('pdoc'), rootMargin: '1200px 0px' }); document.querySelectorAll('.pg').forEach(b => me.io.observe(b)); };
const openPaper = async n => {
  closePaper(); const p = PAPERS[n], me = PV = { n, p, id: pid(p), hide: !S.pa[pid(p)]?.show && drawable(p) }; $('app').innerHTML = paperHTML();
  if (!drawable(p)) { // most phones can't show a framed PDF
    if (navigator.pdfViewerEnabled === false || matchMedia('(pointer:coarse)').matches) { $('pdoc').innerHTML = `<div class="pmsg"><p>This paper’s host doesn’t allow it to be shown here on a phone. Open it in a new tab, then come back to fill in the answer sheet.</p><a class="btn main" href="${esc(p[4])}" target="_blank" rel="noopener">Open the paper</a></div>`; return; }
    $('pdoc').innerHTML = `<iframe title="Question paper" src="${esc(p[4])}#view=FitH"></iframe><p class="under">Paper not showing? <a href="${esc(p[4])}" target="_blank" rel="noopener">Open it in a new tab</a>. Its answers can’t be hidden here.</p>`; return;
  }
  try {
    const lib = await loadPdfjs(); if (PV !== me) return; me.task = lib.getDocument({ url: p[4], disableRange: true, disableStream: true });
    me.task.onProgress = e => { if (PV === me && $('pmsg')) $('pmsg').textContent = `Loading the paper… ${(e.loaded / 1e6).toFixed(1)} MB${e.total ? ' of ' + (e.total / 1e6).toFixed(1) + ' MB' : ''}`; };
    me.doc = await me.task.promise; if (PV !== me) return; const v = (await me.doc.getPage(1)).getViewport({ scale: 1 }); if (PV !== me) return;
    $('pdoc').innerHTML = Array.from({ length: me.doc.numPages }, (_, i) => `<div class="pg" data-n="${i + 1}" style="aspect-ratio:${v.width}/${v.height}"></div>`).join(''); watchPages(me);
  } catch { if (PV === me) failPaper(); }
};
const closePaper = () => { if (!PV) return; const o = PV; PV = null; o.io?.disconnect(); o.task?.destroy?.(); };
const keep = (id, x) => { S.pa[id] = { ...S.pa[id], ...x }; save(); };
const PA = {
  fill: v => { const [q, o] = v.split('-').map(Number), a = picksOf(PV.p); a[q] = a[q] === o ? 0 : o; keep(PV.id, { a: a.join('') }); drawSide(); },
  pcheck: () => { const z = markPaper(PV.p, picksOf(PV.p)); S.done[PV.id] = { at: Date.now(), ok: z.ok, bad: z.bad, m: z.marks, max: z.max }; keep(PV.id, { show: 1 }); drawSide(); $('pside').scrollTop = 0; },
  pkey: () => { keep(PV.id, { show: 1 }); drawSide(); }, phide: () => { keep(PV.id, { show: 0 }); drawSide(); },
  pclear: () => ask('This clears every answer you filled in for this paper.', 'Clear answers', () => { delete S.pa[PV.id]; save(); drawSide(); }),
  pdone: () => { if (S.done[PV.id]) delete S.done[PV.id]; else S.done[PV.id] = { at: Date.now(), ok: null, bad: null }; save(); drawSide(); },
  pmask: () => { PV.hide = !PV.hide; $('pmask').textContent = (PV.hide ? 'Show' : 'Hide') + ' answers'; $('pmask').setAttribute('aria-pressed', PV.hide); if (PV.doc) redraw(); },
  pzoom: () => { const b = $('pdoc'), k = b.scrollTop / b.scrollHeight, on = b.classList.toggle('zoom'); document.querySelector('.pzoom').setAttribute('aria-pressed', on); b.scrollTop = k * b.scrollHeight; },
  ptab: v => { $('pv').classList.toggle('key', v === 'key'); document.querySelectorAll('.ptabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); },
};

let year = 2024;
V.papers = () => {
  const list = PAPERS.map((p, n) => [p, n]).filter(([p]) => p[1] === tier), years = [...new Set(list.map(([p]) => p[0]))]; if (!years.includes(year)) year = years.includes(2024) ? 2024 : years[0];
  const now = list.filter(([p]) => p[0] === year), days = [...new Set(now.map(([p]) => p[2]))], n = now.filter(([p]) => S.done[pid(p)]).length, keys = now.filter(([p]) => p[5]).length;
  const cell = ([p, i], open) => { const e = S.done[pid(p)], m = e && (e.m ?? (e.ok !== null && tier === 1 ? e.ok * 2 - e.bad * .5 : null)), w = !e && /[1-4]/.test(S.pa[pid(p)]?.a || ''); return [e ? 'isdone' : w ? 'going' : '', e ? m === null ? 'Done' : m : w ? 'Resume' : open, `#paper-${i + 1}`, e, m]; };
  const cols = [...new Set(now.map(([p]) => p[3]))].sort();
  const body = tier === 1 ? `<table class="shifts"><thead><tr><th>Date${cols.map(c => `<th>${c}`).join('')}</tr></thead><tbody>${days.map(d => `<tr><td>${d.replace(/ \d{4}$/, '')}${cols.map(c => { const x = now.find(([p]) => p[2] === d && p[3] === c); if (!x) return '<td class="none">'; const [k, t, h, e, m] = cell(x, 'Open'); return `<td><a class="${k}" href="${h}" aria-label="${d}, ${c}, ${e ? 'done' + (m === null ? '' : `, ${m} marks`) : t}"><span>${t}${m === null || !e ? "" : `<span class="hide"> mark${m === 1 ? "" : "s"}</span>`}</span><i aria-hidden="true">→</i></a>`; }).join('')}</tr>`).join('')}</tbody></table><p class="sm" style="margin-top:12px">Once you’ve checked a paper, its score replaces “Open”.</p>`
    : `<table class="tbl"><thead><tr><th>Date held<th>Paper<th class="r opt1">Questions<th class="r">Score<th></tr></thead><tbody>${now.map(x => { const [k, t, h, e, m] = cell(x, 'Open'), p = x[0]; return `<tr><td><b>${p[2]}</b><td>${p[3]}<td class="r opt1">${sheetOf(p).reduce((a, b) => a + b[1], 0)}<td class="r">${e ? m === null ? 'Done' : `${m}${e.max ? ' / ' + e.max : ''}` : '–'}<td class="r"><a class="btn" href="${h}">${k === 'going' ? 'Resume' : 'Open'}</a></tr>`; }).join('')}</tbody></table>`;
  return `${top_('mint', 'Previous papers', 'Read the paper here, fill in the answer sheet beside it, then check your answers against the key.', 'papers')}<section class="band"><div>
${segs('tier', [[1, 'Tier 1'], [2, 'Tier 2']], tier, 'box')}${segs('year', years.map(y => [y, y]), year)}
<div class="row sp"><h2>SSC CGL ${year}, Tier ${tier}</h2><p class="sm">${n} of ${now.length} done</p></div>
${year === 2025 && tier === 1 ? '<p class="note">The host labels these “similar papers”, so they may be rebuilt from memory rather than official.</p>' : ''}${body}
${keys < now.length ? `<p class="sm">${now.length - keys} of these ${now.length - keys === 1 ? 'has' : 'have'} no separate answer key, because it couldn’t be read reliably. The answers are still marked in the paper.</p>` : ''}
<h2 style="margin-top:40px">2026 papers</h2><p>The 2026 PDFs we found have blank questions, so they aren’t included yet. These sites list the newest files.</p><div class="row"><a class="btn" href="https://testbook.com/ssc-cgl-exam/previous-year-papers" target="_blank" rel="noopener">Testbook</a><a class="btn" href="https://www.adda247.com/jobs/ssc-cgl-previous-year-question-paper/" target="_blank" rel="noopener">Adda247</a></div>
<p class="sm" style="margin-top:24px">Papers load from the coaching sites that host them, mostly Adda247. The answer keys were read by software from the marks in each PDF, so if one looks wrong, check the paper itself.</p></div></section>`;
};
