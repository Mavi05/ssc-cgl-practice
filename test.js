// Run: node test.js  - checks every generator, every bank question and many full papers.
const fs = require('fs'), src = ['gen', 'bank'].map(f => fs.readFileSync(__dirname + '/src/' + f + '.js', 'utf8')).join('\n');
const { GEN, BANK, make, paper } = Function(src + ';return {GEN,BANK,make,paper}')();
let bad = 0, n = 0; const fail = (...a) => { if (bad++ < 25) console.log(...a); };
const check = ref => { let q; n++; try { q = make(ref); } catch (e) { return fail(ref, e.message); }
  if (q.o.length !== 4 || new Set(q.o).size !== 4) fail(ref, 'options', q.o);
  if (!(q.a >= 0 && q.a < 4)) fail(ref, 'answer index'); if (q.ok === false) fail(ref, 'WRONG ANSWER', q.q, q.o[q.a]);
  if (/undefined|NaN|Infinity/.test(JSON.stringify(q))) fail(ref, 'bad text', q.q, q.why); if (!q.why) fail(ref, 'no why');
  if (/\d\.\d{3,}/.test(q.q.replace(/<svg.*<\/svg>/gs, '') + q.why)) fail(ref, 'long decimal', q.q, q.why); };
for (const s in GEN) for (const k in GEN[s]) for (let i = 1; i <= 2000; i++) check(`${s}.${k}.${i * 7919}`);
for (const s in BANK) BANK[s].forEach((_, i) => check(`${s}.${i}`));
const seen = {}; for (let i = 1; i <= 200; i++) { const p = paper(i * 104729, seen); if (p.length !== 100) fail('paper', i, p.length); if (new Set(p).size !== 100) fail('dupes', i); if (p.some((x, j) => x[0] !== 'RGQE'[j / 25 | 0])) fail('order', i); if (i <= 3 && p.some(x => seen[x])) fail('repeat in first three papers', i); p.forEach(x => /^[GE]/.test(x) && (seen[x] = (seen[x] || 0) + 1)); }
const pos = [0, 0, 0, 0]; for (let i = 1; i < 60; i++) paper(i).forEach(x => pos[make(x).a]++);
console.log(n, 'questions checked,', bad, 'problems. Bank:', BANK.G.length, 'GK,', BANK.E.length, 'English. Answer positions', pos.join('/')); process.exit(bad ? 1 : 0);
