// Run: node test_papers.js - checks the paper list and answer keys are complete and well formed.
const P = Function(require('fs').readFileSync(__dirname + '/src/papers.js', 'utf8') + ';return PAPERS')(), ids = new Set(), urls = new Set(); let bad = 0;
for (const p of P) { const n = p[1] === 1 || !/Paper I|English/.test(p[3]) ? 100 : p[3] === 'English' ? 200 : 150, id = p.slice(0, 4).join('|'); if (p.length !== 7 || !/^https:/.test(p[4]) || (p[5] && (p[5].length !== n || !/^[0-4]+$/.test(p[5]))) || ids.has(id) || urls.has(p[4]) || !'at'.includes(p[6])) { bad++; console.log('bad row', id, p[5].length); } ids.add(id); urls.add(p[4]); }
console.log(P.length, 'papers,', P.filter(p => p[5]).length, 'with keys,', bad, 'problems'); process.exit(bad ? 1 : 0);
