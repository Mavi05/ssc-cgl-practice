// Question generators. Saved mocks store only a reference such as "Q.train.48213" and
// rebuild the question from it, so NEVER change an existing generator's random calls:
// add a new key instead, or old results will show different questions.

const rng = seed => {
  let s = seed >>> 0;
  const n = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const r = {
    n, i: (a, b) => a + Math.floor(n() * (b - a + 1)), p: a => a[Math.floor(n() * a.length)],
    sh: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(n() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    // draw until the condition holds
    until: (make, ok) => { for (let k = 0; k < 5000; k++) { const v = make(); if (ok(v)) return v; } throw Error('no draw'); }
  };
  return r;
};
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
const lcm = (a, b) => a * b / gcd(a, b);
const int = x => Math.abs(x - Math.round(x)) < 1e-9;
const rs = v => '₹' + (+v.toFixed(2)).toLocaleString('en-IN');
const frac = (a, b) => { const g = gcd(a, b); a /= g; b /= g; if (b < 0) { a = -a; b = -b; } return b === 1 ? '' + a : a + '/' + b; };
const rat = (a, b) => { const g = gcd(a, b); return a / g + ' : ' + b / g; };
const tidy = v => +v.toFixed(2);

// Four options from a numeric answer and likely wrong turns.
const num = (r, ans, wrong, f = v => '' + v, neg = false) => {
  ans = tidy(ans);
  const seen = new Set([f(ans)]), out = [];
  const add = v => { v = tidy(v); if (!isFinite(v) || (!neg && v <= 0) || (int(ans) && !int(v))) return; const t = f(v); if (!seen.has(t)) { seen.add(t); out.push(t); } };
  r.sh(wrong).forEach(v => out.length < 3 && add(v));
  const step = Math.max(1, Math.round(Math.abs(ans) / 10));
  for (let k = 1; out.length < 3; k++) { add(ans + step * k); if (out.length < 3) add(ans - step * k); }
  return mix(r, f(ans), out);
};
const mix = (r, right, wrong) => {
  const w = [...new Set(wrong.map(String))].filter(x => x !== String(right)).slice(0, 3);
  const o = r.sh([String(right), ...w]);
  return { o, a: o.indexOf(String(right)) };
};

const GEN = { Q: {}, R: {} };
const Q = (key, topic, fn) => GEN.Q[key] = { topic, fn };
const R = (key, topic, fn) => GEN.R[key] = { topic, fn };

/* ---------- Quantitative aptitude ---------- */
Q('pct', 'Percentage', r => {
  const [x, y] = r.until(() => [r.p([10, 15, 20, 25, 30, 40, 50]), r.p([10, 20, 25, 30, 40])], ([x, y]) => x !== y && x - y - x * y / 100 !== 0 && int(x - y - x * y / 100));
  const v = x - y - x * y / 100, f = v => v === 0 ? 'No change' : Math.abs(v) + '% ' + (v > 0 ? 'increase' : 'decrease');
  return { q: `The price of an article is first increased by ${x}% and then decreased by ${y}%. What is the net change in its price?`, ...num(r, v, [x - y, -v, x + y, y - x], f, true),
    why: `Net change = x − y − xy/100 = ${x} − ${y} − ${x * y / 100} = ${v}%, so ${f(v)}.`, ok: Math.abs(100 * (1 + x / 100) * (1 - y / 100) - 100 - v) < 1e-9 };
});
Q('vote', 'Percentage', r => {
  const p = r.i(52, 68), k = r.i(20, 95), T = 100 * k, m = (2 * p - 100) * k;
  return { q: `In an election between two candidates, the winner got ${p}% of the valid votes and won by ${m.toLocaleString('en-IN')} votes. How many valid votes were cast?`, ...num(r, T, [T + 500, T - 400, T + 1000, m * 10], v => v.toLocaleString('en-IN')),
    why: `The loser got ${100 - p}%, so the margin is ${p} − ${100 - p} = ${2 * p - 100}% of the votes. Total = ${m} × 100 ÷ ${2 * p - 100} = ${T}.`, ok: Math.abs(T * p / 100 - T * (100 - p) / 100 - m) < 1e-6 };
});
Q('profit', 'Profit, loss & discount', r => {
  const loss = r.n() < .5, a = r.p([4, 5, 6, 8, 10, 12]), b = loss ? r.p([5, 8, 10, 15]) : a + r.p([4, 5, 6, 8, 10]), k = r.i(3, 30), C = 100 * k, gap = loss ? a + b : b - a, d = gap * k;
  return { q: `An article is sold at a ${loss ? 'loss' : 'profit'} of ${a}%. Had it been sold for ${rs(d)} more, there would have been a profit of ${b}%. Find the cost price of the article.`, ...num(r, C, [C + 100, C - 100, C + 200, loss && b !== a ? Math.round(d * 100 / Math.abs(b - a)) : d * 20], rs),
    why: `The two selling prices differ by ${loss ? `${a} + ${b}` : `${b} − ${a}`} = ${gap}% of cost. So ${gap}% of CP = ${rs(d)}, and CP = ${rs(C)}.`, ok: Math.abs(C * (1 + (loss ? -a : a) / 100) + d - C * (1 + b / 100)) < 1e-6 };
});
Q('disc', 'Profit, loss & discount', r => {
  const [m, d] = r.until(() => [r.p([20, 25, 30, 40, 50, 60]), r.p([5, 10, 15, 20, 25])], ([m, d]) => m - d - m * d / 100 > 0), v = m - d - m * d / 100;
  return { q: `A shopkeeper marks his goods ${m}% above the cost price and then allows a discount of ${d}%. What is his profit percentage?`, ...num(r, v, [m - d, v + 2, v + 5, m - d / 2], v => v + '%'),
    why: `Let CP = 100. Marked price = ${100 + m}. Selling price = ${100 + m} × ${100 - d}/100 = ${tidy(100 + v)}. Profit = ${v}%.`, ok: Math.abs((100 + m) * (100 - d) / 100 - 100 - v) < 1e-9 };
});
Q('si', 'Interest', r => {
  const P = 100 * r.i(10, 80), R = r.p([4, 5, 6, 8, 10, 12]), t = r.i(2, 3), u = t + r.i(1, 3), A = P + P * R * t / 100, B = P + P * R * u / 100;
  return { q: `A sum of money at simple interest amounts to ${rs(A)} in ${t} years and to ${rs(B)} in ${u} years. Find the sum.`, ...num(r, P, [P + 200, P - 100, P + 100, A - (B - A)], rs),
    why: `Interest for ${u - t} year${u - t > 1 ? 's' : ''} = ${rs(B - A)}, so one year's interest = ${rs((B - A) / (u - t))}. Sum = ${rs(A)} − ${t} × ${rs((B - A) / (u - t))} = ${rs(P)}.`, ok: Math.abs(A - t * (B - A) / (u - t) - P) < 1e-6 };
});
Q('ci', 'Interest', r => {
  const R = r.p([5, 10, 15, 20]), P = 2000 * r.i(1, 12), d = P * R * R / 10000;
  return { q: `The difference between the compound interest (compounded yearly) and the simple interest on a sum for 2 years at ${R}% per annum is ${rs(d)}. Find the sum.`, ...num(r, P, [P + 1000, P - 500, P + 2000, P * 2], rs),
    why: `For 2 years, CI − SI = P(R/100)². So P = ${tidy(d)} × (100/${R})² = ${rs(P)}.`, ok: Math.abs(P * ((1 + R / 100) ** 2 - 1) - P * 2 * R / 100 - d) < 1e-6 };
});
Q('ratio', 'Ratio & partnership', r => {
  const [a, b, c, d] = r.until(() => [r.i(2, 7), r.i(2, 7), r.i(2, 7), r.i(2, 7)], ([a, b, c, d]) => a !== b && c !== d && b !== c && gcd(a, b) === 1 && gcd(c, d) === 1);
  let A = a * c, B = b * c, C = b * d; const g = gcd(gcd(A, B), C); A /= g; B /= g; C /= g;
  const k = 10 * r.i(3, 20), who = r.i(0, 2), s = [A, B, C];
  return { q: `${rs((A + B + C) * k)} is divided among A, B and C such that A : B = ${a} : ${b} and B : C = ${c} : ${d}. What is ${'ABC'[who]}'s share?`, ...num(r, s[who] * k, s.map(x => x * k), rs),
    why: `Make B common: A : B : C = ${A} : ${B} : ${C}, a total of ${A + B + C} parts. One part = ${rs(k)}, so ${'ABC'[who]} gets ${s[who]} × ${k} = ${rs(s[who] * k)}.`, ok: A * b === B * a && B * d === C * c };
});
Q('partner', 'Ratio & partnership', r => {
  const x = 1000 * r.i(4, 15), y = 1000 * r.i(4, 15), m = r.i(2, 8); let a = 12 * x, b = (12 - m) * y; const g = gcd(a, b); a /= g; b /= g;
  const k = Math.max(10, Math.round(9000 / (a + b) / 10) * 10), T = (a + b) * k;
  return { q: `A starts a business with ${rs(x)}. After ${m} months B joins with ${rs(y)}. If the profit at the end of the year is ${rs(T)}, what is B's share?`, ...num(r, b * k, [a * k, Math.round(T * y / (x + y)), b * k + 100, b * k - 100], rs),
    why: `Profit is shared as capital × time: ${x} × 12 : ${y} × ${12 - m} = ${a} : ${b}. B's share = ${b}/${a + b} × ${rs(T)} = ${rs(b * k)}.`, ok: Math.abs(T * y * (12 - m) / (12 * x + y * (12 - m)) - b * k) < 1e-6 };
});
Q('avgrep', 'Average', r => {
  const n = r.i(6, 15), w = r.i(45, 65), d = r.p([1, 1.5, 2, 2.5, 3]), v = w + n * d;
  return { q: `The average weight of ${n} persons increases by ${d} kg when a person weighing ${w} kg is replaced by a new person. What is the weight of the new person?`, ...num(r, v, [w + d, w + (n + 1) * d, w + (n - 1) * d, v + 5], v => v + ' kg'),
    why: `The total rises by ${n} × ${d} = ${n * d} kg, so the new person weighs ${w} + ${n * d} = ${v} kg.`, ok: (v - w) / n === d || Math.abs((v - w) / n - d) < 1e-9 };
});
Q('avgout', 'Average', r => {
  const n = r.i(5, 12), a = r.i(25, 60), b = a - r.i(1, 4), v = n * a - (n - 1) * b;
  return { q: `The average of ${n} numbers is ${a}. When one number is removed, the average of the remaining numbers becomes ${b}. Which number was removed?`, ...num(r, v, [a + (a - b), v + (a - b), v - (a - b), a + b], undefined),
    why: `Old total = ${n} × ${a} = ${n * a}. New total = ${n - 1} × ${b} = ${(n - 1) * b}. Removed number = ${n * a} − ${(n - 1) * b} = ${v}.`, ok: (n * a - v) / (n - 1) === b };
});
Q('allig', 'Mixture & alligation', r => {
  const [c, d, m] = r.until(() => { const c = r.i(20, 60), d = c + r.i(8, 30); return [c, d, r.i(c + 2, d - 2)]; }, ([c, d, m]) => d - m !== m - c && (d - m) / gcd(d - m, m - c) < 12 && (m - c) / gcd(d - m, m - c) < 12);
  const x = d - m, y = m - c, right = rat(x, y);
  return { q: `In what ratio must rice at ₹${c} per kg be mixed with rice at ₹${d} per kg so that the mixture costs ₹${m} per kg?`, ...mix(r, right, [rat(y, x), rat(x + 1, y), rat(x, y + 1), rat(x + 2, y + 1), rat(x + 3, y)]),
    why: `By alligation, cheaper : dearer = (${d} − ${m}) : (${m} − ${c}) = ${x} : ${y}${gcd(x, y) > 1 ? ' = ' + right : ''}.`, ok: Math.abs((c * x + d * y) / (x + y) - m) < 1e-9 };
});
Q('work', 'Time & work', r => {
  const [a, b, x] = r.until(() => [r.p([10, 12, 15, 20, 24, 30, 36, 40]), r.p([12, 15, 18, 20, 24, 30, 40, 45]), r.i(2, 8)], ([a, b, x]) => a !== b && int(b - x * (a + b) / a) && b - x * (a + b) / a > 1);
  const v = b - x * (a + b) / a;
  return { q: `A can finish a piece of work in ${a} days and B in ${b} days. They work together for ${x} days, after which A leaves. In how many more days will B finish the remaining work?`, ...num(r, v, [v + x, b - x, v + 1, v + 2], v => v + ' days'),
    why: `In ${x} days they finish ${x}(1/${a} + 1/${b}) = ${frac(x * (a + b), a * b)} of the work. B does the remaining ${frac(a * b - x * (a + b), a * b)} in ${frac(a * b - x * (a + b), a * b)} × ${b} = ${v} days.`, ok: Math.abs(x / a + x / b + v / b - 1) < 1e-9 };
});
Q('pipes', 'Time & work', r => {
  const L = [6, 8, 10, 12, 15, 18, 20, 24, 30, 36, 40, 60], T = ([a, b, c]) => 1 / (1 / a + 1 / b - 1 / c);
  const p = r.until(() => [r.p(L), r.p(L), r.p(L)], p => p[0] < p[1] && p[2] !== p[0] && p[2] !== p[1] && T(p) > 2 && T(p) < 80 && int(T(p))), [a, b, c] = p, v = Math.round(T(p)), l = lcm(lcm(a, b), c);
  return { q: `Pipes A and B can fill a tank in ${a} hours and ${b} hours respectively, while pipe C can empty the full tank in ${c} hours. If all three are opened together, in how many hours will the tank be filled?`, ...num(r, v, [v + 2, v + 4, v - 1, Math.round(a * b / (a + b))], v => v + ' hours'),
    why: `Take the tank as ${l} units. Net filling per hour = ${l / a} + ${l / b} − ${l / c} = ${l / a + l / b - l / c} units. Time = ${l} ÷ ${l / a + l / b - l / c} = ${v} hours.`, ok: Math.abs(v / a + v / b - v / c - 1) < 1e-9 };
});
Q('train', 'Speed, time & distance', r => {
  const j = r.i(2, 6), t = r.i(12, 36), D = 5 * j * t, L = 10 * r.i(8, Math.max(8, Math.floor(D * .6 / 10))), P = D - L;
  return { q: `A train ${L} m long, running at ${18 * j} km/h, crosses a platform in ${t} seconds. What is the length of the platform?`, ...num(r, P, [D, P + 20, P - 10, P + 50, L], v => v + ' m'),
    why: `${18 * j} km/h = ${18 * j} × 5/18 = ${5 * j} m/s. In ${t} s it covers ${D} m = train + platform. Platform = ${D} − ${L} = ${P} m.`, ok: P > 0 && Math.abs((L + P) / (18 * j / 3.6) - t) < 1e-9 };
});
Q('boat', 'Speed, time & distance', r => {
  const [b, s] = r.until(() => [r.i(6, 20), r.i(2, 6)], ([b, s]) => b > s + 2 && lcm(b + s, b - s) <= 150), D = lcm(b + s, b - s), t = D / (b + s), u = D / (b - s);
  return { q: `A boat covers ${D} km downstream in ${t} hour${t > 1 ? 's' : ''} and returns the same distance upstream in ${u} hours. What is the speed of the stream?`, ...num(r, s, [b, s + 1, 2 * s, s + 2, s - 1], v => v + ' km/h'),
    why: `Downstream speed = ${D}/${t} = ${b + s} km/h, upstream = ${D}/${u} = ${b - s} km/h. Stream = (${b + s} − ${b - s})/2 = ${s} km/h.`, ok: D / t - b === s && b - D / u === s };
});
Q('avgspd', 'Speed, time & distance', r => {
  const [x, y] = r.until(() => [5 * r.i(4, 16), 5 * r.i(4, 16)], ([x, y]) => x !== y && int(2 * x * y / (x + y)) && (x + y) / 2 !== 2 * x * y / (x + y)), v = Math.round(2 * x * y / (x + y));
  return { q: `A man travels from P to Q at ${x} km/h and returns by the same route at ${y} km/h. What is his average speed for the whole journey?`, ...num(r, v, [(x + y) / 2, v + 2, v - 3, v + 4], v => v + ' km/h'),
    why: `For equal distances, average speed = 2xy/(x + y) = 2 × ${x} × ${y} ÷ ${x + y} = ${v} km/h, not the simple average.`, ok: Math.abs(2 / (1 / x + 1 / y) - v) < 1e-9 };
});
Q('recip', 'Algebra', r => {
  const k = r.i(3, 9), c = r.n() < .5, v = c ? k ** 3 - 3 * k : k * k - 2, e = c ? '³' : '²';
  return { q: `If x + 1/x = ${k}, what is the value of x${e} + 1/x${e}?`, ...num(r, v, c ? [k ** 3, k ** 3 + 3 * k, k ** 3 - k, v + k] : [k * k, k * k + 2, k * k - 4, v + 1]),
    why: c ? `x³ + 1/x³ = k³ − 3k = ${k ** 3} − ${3 * k} = ${v}.` : `Square both sides: x² + 1/x² + 2 = ${k * k}, so the value is ${v}.`, ok: (() => { const x = (k + Math.sqrt(k * k - 4)) / 2, n = c ? 3 : 2; return Math.abs(x ** n + x ** -n - v) < 1e-6; })() };
});
Q('sumprod', 'Algebra', r => {
  const a = r.i(3, 12), b = r.until(() => r.i(2, 11), b => b !== a), s = a + b, p = a * b, c = r.n() < .5, v = c ? a ** 3 + b ** 3 : a * a + b * b;
  return { q: `If a + b = ${s} and ab = ${p}, find the value of ${c ? 'a³ + b³' : 'a² + b²'}.`, ...num(r, v, c ? [s ** 3, s ** 3 - p * s, v + s, v - p] : [s * s, s * s - p, s * s + 2 * p, v + 2]),
    why: c ? `a³ + b³ = (a + b)³ − 3ab(a + b) = ${s ** 3} − ${3 * p * s} = ${v}.` : `a² + b² = (a + b)² − 2ab = ${s * s} − ${2 * p} = ${v}.`, ok: (c ? s ** 3 - 3 * p * s : s * s - 2 * p) === v };
});
Q('surd', 'Algebra', r => {
  const a = r.i(1, 5), b = a + r.i(3, 8), v = b - a, A = a * a, B = b * b;
  return { q: `Find the value of 1/(√${A} + √${A + 1}) + 1/(√${A + 1} + √${A + 2}) + … + 1/(√${B - 1} + √${B}).`, ...num(r, v, [b, a + b, v + 1, v - 1, B - A]),
    why: `Rationalise each term: 1/(√n + √(n+1)) = √(n+1) − √n. The sum telescopes to √${B} − √${A} = ${b} − ${a} = ${v}.`, ok: (() => { let s = 0; for (let n = A; n < B; n++) s += 1 / (Math.sqrt(n) + Math.sqrt(n + 1)); return Math.abs(s - v) < 1e-6; })() };
});
Q('hcf', 'Number system', r => {
  const h = r.i(12, 48), [a, b, c] = r.until(() => { const a = r.i(2, 8), b = a + r.i(1, 7); return [a, b, b + r.i(1, 7)]; }, ([a, b, c]) => gcd(b - a, c - b) === 1), m = r.i(2, 9), n = [a, b, c].map(x => x * h + m);
  return { q: `What is the greatest number that divides ${n[0]}, ${n[1]} and ${n[2]} leaving the same remainder in each case?`, ...num(r, h, [h - m, h + m, h * 2, h - 2, h + 4]),
    why: `Equal remainders cancel in the differences: ${n[1] - n[0]}, ${n[2] - n[1]}, ${n[2] - n[0]}. Their HCF is ${h}.`, ok: gcd(n[1] - n[0], n[2] - n[1]) === h && n.every(x => x % h === n[0] % h) };
});
Q('digit', 'Number system', r => {
  const m = r.p([9, 11]);
  const { d, i, s } = r.until(() => { const d = Array.from({ length: 6 }, (_, k) => r.i(k ? 0 : 1, 9)), i = r.i(1, 4), s = []; for (let x = 0; x < 10; x++) { const e = d.slice(); e[i] = x; if (+e.join('') % m === 0) s.push(x); } return { d, i, s }; }, z => z.s.length === 1 && z.s[0] > 0);
  const e = d.slice(); e[i] = '*'; const v = s[0], f = d.slice(); f[i] = v;
  const odd = f.filter((_, k) => k % 2 === 0).reduce((a, b) => a + b), even = f.filter((_, k) => k % 2).reduce((a, b) => a + b);
  return { q: `If the six-digit number ${e.join('')} is divisible by ${m}, what digit must replace *?`, ...mix(r, v, r.sh([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(x => x !== v))),
    why: m === 9 ? `For 9, the digit sum must be a multiple of 9. The known digits add to ${odd + even - v}, so * = ${v} (sum ${odd + even}).` : `For 11, the alternate digit sums must differ by a multiple of 11. With * = ${v}, the sums are ${odd} and ${even}, a difference of ${Math.abs(odd - even)}.`, ok: +f.join('') % m === 0 };
});
Q('bells', 'Number system', r => {
  const L = [6, 8, 9, 10, 12, 15, 16, 18, 20, 24, 30, 36, 40, 45], t = r.until(() => r.sh(L).slice(0, 3).sort((a, b) => a - b), t => { const l = t.reduce(lcm); return l % 60 === 0 && l >= 120 && l <= 900; }), l = t.reduce(lcm), v = l / 60;
  return { q: `Three bells ring at intervals of ${t[0]}, ${t[1]} and ${t[2]} seconds. If they ring together now, after how many minutes will they next ring together?`, ...num(r, v, [v + 1, v * 2, v + 2, v - 1], v => v + (v === 1 ? ' minute' : ' minutes')),
    why: `LCM of ${t.join(', ')} = ${l} seconds = ${v} minutes.`, ok: t.every(x => l % x === 0) && !Array.from({ length: l - 1 }, (_, k) => k + 1).some(k => t.every(x => k % x === 0)) };
});
Q('power', 'Number system', r => {
  const [a, m] = r.until(() => [r.p([2, 3, 4, 5, 7, 8]), r.p([5, 7, 9, 11, 13])], ([a, m]) => gcd(a, m) === 1 && a % m !== 1), n = r.i(25, 99);
  let c = 1, x = a % m; while (x !== 1) { x = x * a % m; c++; }
  let v = 1; for (let k = 0; k < n; k++) v = v * a % m;
  const e = String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  return { q: `What is the remainder when ${a}${e} is divided by ${m}?`, ...mix(r, v, r.sh(Array.from({ length: m - 1 }, (_, k) => k + 1).filter(k => k !== v))),
    why: `Powers of ${a} leave remainder 1 on division by ${m} every ${c} steps. ${n} = ${c} × ${Math.floor(n / c)} + ${n % c}, so the remainder equals that of ${a}^${n % c}, which is ${v}.`, ok: BigInt(a) ** BigInt(n) % BigInt(m) === BigInt(v) };
});
Q('centre', 'Geometry', r => {
  const A = 2 * r.i(20, 42), k = r.i(0, 2), v = [90 + A / 2, 2 * A, 180 - A][k], nm = ['incentre', 'circumcentre', 'orthocentre'][k], L = 'IOH'[k];
  return { q: `${L} is the ${nm} of an acute-angled triangle ABC. If ∠A = ${A}°, what is ∠B${L}C?`, ...num(r, v, [90 + A / 2, 2 * A, 180 - A, 90 - A / 2, 180 - 2 * A], v => v + '°'),
    why: [`For the incentre, ∠BIC = 90° + A/2 = 90° + ${A / 2}° = ${v}°.`, `The angle at the centre is twice the angle at the circumference: 2 × ${A}° = ${v}°.`, `For the orthocentre, ∠BHC = 180° − A = ${v}°.`][k], ok: true };
});
const TRI = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]];
Q('tangent', 'Geometry', r => {
  const [a, b, h] = r.p(TRI), k = r.i(1, 3), s = r.n() < .5, x = (s ? a : b) * k, v = (s ? b : a) * k;
  return { q: `From a point ${h * k} cm away from the centre of a circle of radius ${x} cm, a tangent is drawn to the circle. What is the length of the tangent?`, ...num(r, v, [h * k - x, v + k, v + 2, v - 1, h * k], v => v + ' cm'),
    why: `The radius meets the tangent at 90°, so length = √(${h * k}² − ${x}²) = √${(h * k) ** 2 - x * x} = ${v} cm.`, ok: x * x + v * v === (h * k) ** 2 };
});
Q('chord', 'Geometry', r => {
  const [a, b, h] = r.p(TRI), k = r.i(1, 2), s = r.n() < .5, d = (s ? a : b) * k, c = (s ? b : a) * k;
  return { q: `In a circle of radius ${h * k} cm, a chord is at a distance of ${d} cm from the centre. What is the length of the chord?`, ...num(r, 2 * c, [c, 2 * d, 2 * c + 2, 2 * c - 2], v => v + ' cm'),
    why: `The perpendicular from the centre bisects the chord. Half-chord = √(${h * k}² − ${d}²) = ${c} cm, so the chord is ${2 * c} cm.`, ok: d * d + c * c === (h * k) ** 2 };
});
Q('poly', 'Geometry', r => {
  const n = r.p([5, 6, 8, 9, 10, 12, 15, 18, 20, 24]), e = 360 / n;
  return { q: `Each interior angle of a regular polygon is ${180 - e}°. How many sides does the polygon have?`, ...num(r, n, [n + 1, n - 1, n + 2, n * 2]),
    why: `Exterior angle = 180° − ${180 - e}° = ${e}°. Number of sides = 360 ÷ ${e} = ${n}.`, ok: Math.abs((n - 2) * 180 / n - (180 - e)) < 1e-9 };
});
Q('cyl', 'Mensuration', r => {
  const R = 7 * r.i(1, 3), h = r.i(5, 20), c = r.n() < .5, v = c ? 44 / 7 * R * h : 22 / 7 * R * R * h, u = c ? ' cm²' : ' cm³';
  return { q: `The radius of a right circular cylinder is ${R} cm and its height is ${h} cm. Find its ${c ? 'curved surface area' : 'volume'}. (Take π = 22/7)`, ...num(r, Math.round(v), [v / 2, v * 2, c ? 44 / 7 * R * (R + h) : v / 3, v + 44].map(Math.round), v => v.toLocaleString('en-IN') + u),
    why: c ? `Curved surface = 2πrh = 2 × 22/7 × ${R} × ${h} = ${Math.round(v)} cm².` : `Volume = πr²h = 22/7 × ${R}² × ${h} = ${Math.round(v)} cm³.`, ok: int(v) };
});
Q('recast', 'Mensuration', r => {
  const s = r.i(1, 4), k = r.i(3, 8), v = k ** 3;
  return { q: `A solid metal sphere of radius ${s * k} cm is melted and recast into small solid spheres of radius ${s} cm each. How many small spheres are formed?`, ...num(r, v, [k * k, 3 * k, v + k, v - k * k]),
    why: `Volumes scale with the cube of the radius: (${s * k}/${s})³ = ${k}³ = ${v}.`, ok: (s * k) ** 3 / s ** 3 === v };
});
Q('cone', 'Mensuration', r => {
  const [R, h, l] = r.p([[7, 24, 25], [21, 20, 29], [21, 28, 35], [14, 48, 50], [35, 12, 37], [28, 21, 35]]), v = 22 / 7 * R * l;
  return { q: `The base radius of a right circular cone is ${R} cm and its height is ${h} cm. Find its curved surface area. (Take π = 22/7)`, ...num(r, Math.round(v), [22 / 7 * R * h, 22 / 7 * R * (l + R), v * 2, v / 2].map(Math.round), v => v.toLocaleString('en-IN') + ' cm²'),
    why: `Slant height = √(${R}² + ${h}²) = ${l} cm. Curved surface = πrl = 22/7 × ${R} × ${l} = ${Math.round(v)} cm².`, ok: R * R + h * h === l * l && int(v) };
});
Q('trigval', 'Trigonometry', r => {
  const [a, b, h] = r.p(TRI), s = r.n() < .5, p = s ? a : b, c = s ? b : a;
  return { q: `If tan θ = ${p}/${c} and θ is acute, what is the value of sin θ + cos θ?`, ...mix(r, frac(p + c, h), [frac(Math.abs(p - c), h), frac(h, p + c), frac(p + c, p), frac(p + h, c), frac(p * c, h)]),
    why: `Hypotenuse = √(${p}² + ${c}²) = ${h}. So sin θ + cos θ = ${p}/${h} + ${c}/${h} = ${frac(p + c, h)}.`, ok: Math.abs(Math.sin(Math.atan(p / c)) + Math.cos(Math.atan(p / c)) - (p + c) / h) < 1e-9 };
});
Q('trigid', 'Trigonometry', r => {
  const a = r.i(11, 43), b = r.i(12, 42), k = r.i(4, 9), m = r.i(1, 3), v = k - m, S = x => Math.sin(x * Math.PI / 180), T = x => Math.tan(x * Math.PI / 180);
  return { q: `Find the value of ${k}(sin² ${a}° + sin² ${90 - a}°) − ${m > 1 ? m + ' ' : ''}tan ${b}° tan ${90 - b}°.`, ...num(r, v, [k + m, k, m, v + 1, v - 1]),
    why: `sin(90° − x) = cos x, so the bracket is 1. tan x · tan(90° − x) = 1. The value is ${k} − ${m} = ${v}.`, ok: Math.abs(k * (S(a) ** 2 + S(90 - a) ** 2) - m * T(b) * T(90 - b) - v) < 1e-9 };
});
Q('height', 'Trigonometry', r => {
  const d = 4 * r.i(5, 30), v = d / 2;
  return { q: `From two points on the ground ${d} m apart, on the same side of a tower and in line with its foot, the angles of elevation of its top are 30° and 60°. What is the height of the tower?`, ...num(r, v, [d, d / 4, v + 5, v - 2], v => v + '√3 m'),
    why: `If the height is h, the distances are h√3 and h/√3. Their difference is 2h/√3 = ${d}, so h = ${v}√3 m.`, ok: Math.abs(v * Math.sqrt(3) * (Math.sqrt(3) - 1 / Math.sqrt(3)) - d) < 1e-9 };
});
const diData = r => r.until(() => ({ y: 2018 + r.i(0, 2), v: Array.from({ length: 5 }, () => 10 * r.i(12, 48)), what: r.p(['bicycles sold by a dealer', 'students admitted to a college', 'books issued by a library', 'units produced by a factory']) }),
  z => new Set(z.v).size === 5 && z.v.reduce((a, b) => a + b) % 5 === 0 && z.v.some((x, i) => i && x > z.v[i - 1] && int((x - z.v[i - 1]) * 100 / z.v[i - 1])));
const diFig = z => { const M = 500; let s = '<svg viewBox="0 0 360 210" class="fig wide" role="img" aria-label="Bar chart: ' + z.v.map((v, i) => `${z.y + i}: ${v}`).join(', ') + '">'; for (let g = 0; g <= 500; g += 100) { const y = 180 - g / M * 160; s += `<path d="M36 ${y}H352" stroke="currentColor" opacity=".18"/><text x="30" y="${y + 4}" text-anchor="end">${g}</text>`; } z.v.forEach((v, i) => { const h = v / M * 160, x = 50 + i * 61; s += `<rect x="${x}" y="${180 - h}" width="38" height="${h}" fill="var(--pen)"/><text x="${x + 19}" y="${174 - h}" text-anchor="middle">${v}</text><text x="${x + 19}" y="198" text-anchor="middle">${z.y + i}</text>`; }); return s + '</svg>'; };
const DI = 'Data interpretation', diQ = z => `The bar chart shows the number of ${z.what} over five years. `;
Q('di0', DI, r => { const z = diData(r), t = z.v.reduce((a, b) => a + b), v = t / 5; return { fig: diFig(z), q: diQ(z) + 'What is the average number per year?', ...num(r, v, [v + 10, v - 8, v + 4, t / 4]), why: `Total = ${z.v.join(' + ')} = ${t}. Average = ${t} ÷ 5 = ${v}.`, ok: int(v) }; });
Q('di1', DI, r => { const z = diData(r), i = z.v.findIndex((x, i) => i && x > z.v[i - 1] && int((x - z.v[i - 1]) * 100 / z.v[i - 1])), a = z.v[i - 1], b = z.v[i], v = (b - a) * 100 / a; return { fig: diFig(z), q: diQ(z) + `What was the percentage increase from ${z.y + i - 1} to ${z.y + i}?`, ...num(r, v, [Math.round((b - a) * 100 / b), v + 5, v + 10, v - 2], v => v + '%'), why: `Increase = ${b} − ${a} = ${b - a}. As a percentage of ${a}: ${b - a} × 100 ÷ ${a} = ${tidy(v)}%.`, ok: Math.abs(a * (1 + v / 100) - b) < 1e-6 }; });
Q('di2', DI, r => { const z = diData(r), [i, j, k, l] = r.sh([0, 1, 2, 3, 4]), a = z.v[i] + z.v[j], b = z.v[k] + z.v[l], y = n => z.y + n; return { fig: diFig(z), q: diQ(z) + `What is the ratio of the total for ${y(i)} and ${y(j)} to the total for ${y(k)} and ${y(l)}?`, ...mix(r, rat(a, b), [rat(b, a), rat(a + 10, b), rat(a, b + 10), rat(a + 20, b), rat(a, b + 30)]), why: `(${z.v[i]} + ${z.v[j]}) : (${z.v[k]} + ${z.v[l]}) = ${a} : ${b} = ${rat(a, b)}.`, ok: true }; });

/* ---------- Reasoning ---------- */
const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', ch = n => AZ[((n % 26) + 26) % 26], sg = n => (n < 0 ? '−' : '+') + Math.abs(n);
R('series', 'Number series', r => {
  const k = r.i(0, 3), a = r.i(3, 15); let s = [a], why;
  if (k === 0) { const d = r.i(3, 8), e = r.i(2, 5); for (let i = 0; i < 5; i++) s.push(s[i] + d + e * i); why = `The differences are ${s.slice(1).map((x, i) => x - s[i]).join(', ')}, rising by ${e} each time.`; }
  if (k === 1) { const c = r.i(1, 5); for (let i = 0; i < 5; i++) s.push(s[i] * 2 + c); why = `Each term is the previous one × 2 + ${c}.`; }
  if (k === 2) { const b = r.i(2, 8), c = r.i(1, 6); s = [0, 1, 2, 3, 4, 5].map(i => (b + i) ** 2 + c); why = `The terms are ${b}², ${b + 1}², ${b + 2}²…, each plus ${c}.`; }
  if (k === 3) { const b = r.i(1, 3); s = [0, 1, 2, 3, 4, 5].map(i => (b + i) ** 3 - (b + i)); why = `The terms are n³ − n for n = ${b}, ${b + 1}, ${b + 2}…`; }
  const v = s[5], d = v - s[4];
  return { q: `Which number comes next in the series?<br><b>${s.slice(0, 5).join(', ')}, ?</b>`, ...num(r, v, [v + 2, v - 3, s[4] + (s[4] - s[3]), v + 5, v - 1]), why: why + ` Next term: ${s[4]} + ${d} = ${v}.`, ok: new Set(s).size === 6 };
});
R('letters', 'Letter series', r => {
  const st = [r.i(0, 25), r.i(0, 25), r.i(0, 25)], d = r.until(() => [r.i(-4, 5), r.i(-4, 5), r.i(-4, 5)], d => d.every(x => x) && new Set(d).size > 1), g = i => st.map((s, k) => ch(s + d[k] * i)).join(''), v = g(4);
  const w = r.sh([[1, 0, 0], [0, 1, 0], [0, 0, 1], [-1, 0, 0], [0, -1, 0], [0, 0, -1], [1, -1, 0]]).map(e => st.map((s, k) => ch(s + d[k] * 4 + e[k])).join(''));
  return { q: `Which letter group comes next?<br><b>${[0, 1, 2, 3].map(g).join(', ')}, ?</b>`, ...mix(r, v, w), why: `The first letters move ${sg(d[0])}, the second ${sg(d[1])} and the third ${sg(d[2])} places each time, giving ${v}.`, ok: true };
});
R('numana', 'Number analogy', r => {
  const F = [[n => n * n + 1, 'n² + 1'], [n => n * n - 1, 'n² − 1'], [n => n * n + n, 'n² + n'], [n => n ** 3 + 1, 'n³ + 1'], [n => n ** 3 - n, 'n³ − n'], [n => n * n - n, 'n² − n']], [f, t] = r.p(F), [a, b, c] = r.sh([4, 5, 6, 7, 8, 9, 11, 12]);
  return { q: `Select the number that completes the third pair in the same way as the first two.<br><b>${a} : ${f(a)} :: ${b} : ${f(b)} :: ${c} : ?</b>`, ...num(r, f(c), [f(c) + 1, f(c) - 1, f(c) + c, f(c) - 2, f(c) + 2]), why: `The rule is n → ${t}. For ${c} it gives ${f(c)}.`, ok: true };
});
const WORDS = ['PLANET', 'BRIDGE', 'MARKET', 'GARDEN', 'SILVER', 'TEMPLE', 'WINDOW', 'POCKET', 'CANDLE', 'FOREST', 'BUCKET', 'JUNGLE', 'MIRROR', 'ORANGE', 'DOCTOR', 'SCHOOL', 'NUMBER', 'FATHER', 'PENCIL', 'TRAVEL'];
R('code', 'Coding-decoding', r => {
  const [a, b] = r.sh(WORDS), k = r.i(0, 2), d = r.p([1, 2, 3, 4, -1, -2, -3]);
  const F = [s => [...s].map(c => ch(AZ.indexOf(c) + d)).join(''), s => [...s].map((c, i) => ch(AZ.indexOf(c) + (i % 2 ? -d : d))).join(''), s => [...s].reverse().map(c => ch(AZ.indexOf(c) + d)).join('')], f = F[k];
  const v = f(b), al = (i, x) => v.slice(0, i) + ch(AZ.indexOf(v[i]) + x) + v.slice(i + 1);
  return { q: `In a certain code, <b>${a}</b> is written as <b>${f(a)}</b>. How will <b>${b}</b> be written in that code?`, ...mix(r, v, r.sh([al(1, 1), al(3, -1), al(4, 2), al(2, 1), al(5, -1)])), why: [`Each letter moves ${sg(d)} places.`, `Letters move ${sg(d)} and ${sg(-d)} places alternately.`, `The word is reversed, then each letter moves ${sg(d)} places.`][k] + ` So ${b} becomes ${v}.`, ok: true };
});
R('codesum', 'Coding-decoding', r => {
  const [a, b] = r.sh(['CAT', 'DOG', 'SUN', 'PEN', 'BOX', 'MAP', 'TREE', 'LION', 'RAIN', 'GOLD', 'MILK', 'FISH', 'BIRD', 'LAMP']), k = r.i(0, 2), S = s => [...s].reduce((t, c) => t + AZ.indexOf(c) + 1, 0), f = [S, s => S(s) + s.length, s => S(s) * 2][k];
  const v = f(b);
  return { q: `If <b>${a}</b> is coded as <b>${f(a)}</b>, how will <b>${b}</b> be coded in the same way? (Use positions in the alphabet: A = 1, B = 2 … Z = 26)`, ...num(r, v, [v + 1, v - 1, v + 3, v - 2, v + 4]), why: `The positions in ${b} add to ${S(b)}${['.', `, plus the number of letters (${b.length}).`, ', doubled.'][k]} The code is ${v}. Check: ${a} gives ${S(a)}${['', ' + ' + a.length, ' × 2'][k]} = ${f(a)}.`, ok: true };
});
const BLOOD = [ // [statement, answer, why]
  ['Pointing to a photograph of a man, X (a woman) says, "He is the only son of my mother\'s father." How is the man related to X?', 'Maternal uncle', "Mother's father's only son is the mother's brother."],
  ['A is the brother of B. B is the daughter of C. C is the wife of D. How is A related to D?', 'Son', 'A and B are siblings, and D is the husband of their mother C, so A is D\'s son.'],
  ['P is the father of Q. Q is the sister of R. R is the father of S. How is P related to S?', 'Paternal grandfather', "R is P's son (R is a father), and S is R's child."],
  ['Pointing to a woman, X (a man) says, "Her son is the brother of my wife." How is the woman related to X?', 'Mother-in-law', "The woman's son is his wife's brother, so she is his wife's mother."],
  ['M is the mother of N. N is the husband of O. O is the mother of P. How is M related to P?', 'Paternal grandmother', 'N is the father of P, and M is the mother of N.'],
  ['K is the sister of L. L is the father of M. How is K related to M?', 'Paternal aunt', "K is the sister of M's father."],
  ['A is the son of B. C is the sister of A. D is the husband of C. How is D related to B?', 'Son-in-law', "C is B's daughter and D is her husband."],
  ['R is the son of S. S is the brother of T. How is R related to T?', 'Nephew', "R is the son of T's brother."],
  ['X is the daughter of Y. Y is the only son of Z. How is X related to Z?', 'Granddaughter', "X is the daughter of Z's son."],
  ['P is married to Q. R is the brother of Q. P is a woman. How is R related to P?', 'Brother-in-law', "R is her husband's brother."],
  ['Pointing to a girl, X (a man) says, "She is the daughter of the only child of my father." How is the girl related to X?', 'Daughter', "The only child of X's father is X himself."],
  ['E is the daughter of F. G is the mother of F. H is the husband of G. How is H related to E?', 'Grandfather', "G is E's grandmother, and H is her husband."]];
const REL = ['Maternal uncle', 'Son', 'Paternal grandfather', 'Mother-in-law', 'Paternal grandmother', 'Paternal aunt', 'Son-in-law', 'Nephew', 'Granddaughter', 'Brother-in-law', 'Daughter', 'Grandfather', 'Father', 'Brother', 'Sister'];
R('blood', 'Blood relations', r => { const [q, a, why] = r.p(BLOOD), kin = { Grandfather: ['Paternal grandfather'], 'Paternal grandfather': ['Grandfather'] }[a] || []; return { q, ...mix(r, a, r.sh(REL.filter(x => x !== a && !kin.includes(x)))), why, ok: true }; });
const DIR = ['North', 'East', 'South', 'West'];
R('walk', 'Direction & distance', r => {
  const [a, b, h] = r.p(TRI.slice(0, 4)), k = r.i(1, 2), f = r.i(0, 3), t = r.p([1, -1]), x = r.i(2, 9), y = b * k;
  const g = (f + t + 4) % 4, back = (f + 2) % 4, turn = t > 0 ? 'right' : 'left', L = a * k + x;
  const corner = [DIR[f], DIR[g]].sort((p, q) => 'NSEW'.indexOf(p[0]) - 'NSEW'.indexOf(q[0])), way = corner[0] + '-' + corner[1].toLowerCase();
  const ask = r.n() < .5, q = `Ravi walks ${L} m towards the ${DIR[f].toLowerCase()}, turns ${turn} and walks ${y} m, then turns ${turn} again and walks ${x} m. `;
  const why = `Along ${DIR[f].toLowerCase()} he ends ${L} − ${x} = ${a * k} m ahead, and he is ${y} m to the ${DIR[g].toLowerCase()}. Distance = √(${a * k}² + ${y}²) = ${h * k} m, to the ${way.toLowerCase()}.`;
  // independent check by walking it
  const V = [[0, 1], [1, 0], [0, -1], [-1, 0]]; let P = [0, 0]; for (const [w, m] of [[f, L], [g, y], [back, x]]) P = [P[0] + V[w][0] * m, P[1] + V[w][1] * m];
  const real = (P[1] > 0 ? 'North' : 'South') + '-' + (P[0] > 0 ? 'east' : 'west');
  return { q: q + (ask ? 'How far is he now from the starting point?' : 'In which direction is he now from the starting point?'), ...(ask ? num(r, h * k, [a * k + y, L + y + x, h * k + 2, y, h * k - 1], v => v + ' m') : mix(r, way, ['North-east', 'North-west', 'South-east', 'South-west'])), why, ok: Math.hypot(...P) === h * k && real === way };
});
R('rank', 'Ranking & order', r => {
  const a = r.i(8, 25), b = r.i(8, 25), k = r.n() < .5, T = a + b - 1;
  if (k) return { q: `In a row of students, Meena is ${a}th from the left end and ${b}th from the right end. How many students are there in the row?`.replace(/(\d+)th/g, (_, n) => ord(+n)), ...num(r, T, [a + b, a + b + 1, T - 1, T + 3]), why: `Total = ${a} + ${b} − 1 = ${T}, because Meena is counted twice.`, ok: true };
  return { q: `In a class of ${T} students, Arjun ranks ${ord(a)} from the top. What is his rank from the bottom?`, ...num(r, b, [b + 1, b - 1, b + 2, T - a - 1], ord), why: `Rank from the bottom = ${T} − ${a} + 1 = ${b}.`, ok: T - a + 1 === b };
});
const ord = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
R('order', 'Ranking & order', r => {
  const p = r.sh(['Asha', 'Bimal', 'Chitra', 'Dev', 'Esha', 'Farhan', 'Gita']).slice(0, 5), k = r.p([1, 2, 3]);
  const c = r.sh([0, 1, 2, 3].map(i => r.n() < .5 ? `${p[i]} is taller than ${p[i + 1]}` : `${p[i + 1]} is shorter than ${p[i]}`));
  return { q: `Five friends have different heights. ${c.join('. ')}. Who is ${['', 'the second tallest', 'exactly in the middle', 'the second shortest'][k]}?`, ...mix(r, p[k], r.sh(p.filter((_, i) => i !== k))), why: `Joining the clues gives ${p.join(' > ')}.`, ok: true };
});
// Syllogisms are checked against every possible Venn arrangement of three non-empty sets.
const REG = [1, 2, 3, 4, 5, 6, 7], holds = (t, x, y, m) => { const has = f => REG.some((g, i) => m >> i & 1 && f(g)); return t === 'All' ? !has(g => g >> x & 1 && !(g >> y & 1)) : t === 'No' ? !has(g => g >> x & 1 && g >> y & 1) : has(g => g >> x & 1 && g >> y & 1); };
const models = pre => { const out = []; for (let m = 1; m < 128; m++) if ([0, 1, 2].every(x => REG.some((g, i) => m >> i & 1 && g >> x & 1)) && pre.every(p => holds(...p, m))) out.push(m); return out; };
const syl = r => {
  const n = r.sh(['pens', 'books', 'chairs', 'tables', 'rivers', 'lakes', 'birds', 'trees', 'cups', 'plates', 'roses', 'stones', 'doors', 'keys']).slice(0, 3), T = ['All', 'Some', 'No'], say = ([t, x, y]) => `${t} ${n[x]} are ${n[y]}.`;
  const [A, B, C, D] = r.until(() => [[r.p(T), 0, 1], r.n() < .7 ? [r.p(T), 1, 2] : [r.p(T), 2, 1], r.n() < .5 ? [r.p(T), 0, 2] : [r.p(T), 2, 0], r.p([[r.p(T), 1, 0], [r.p(T), 2, 1], [r.p(T), 0, 2], [r.p(T), 2, 0]])],
    ([A, B, C, D]) => { if (A[0] === 'No' && B[0] === 'No') return false; const s = v => [...v.slice(1)].sort().join(); if (s(C) === s(D) && (C[0] === D[0] || C[0] === 'No' || D[0] === 'No')) return false; return ![A, B].some(p => [C, D].some(c => p.join() === c.join())); });
  const M = models([A, B]), c1 = M.every(m => holds(...C, m)), c2 = M.every(m => holds(...D, m)), O = ['Only conclusion I follows', 'Only conclusion II follows', 'Both conclusions follow', 'Neither conclusion follows'], a = c1 ? c2 ? 2 : 0 : c2 ? 1 : 3;
  const say1 = (c, ok) => ok ? `“${say(c)}” holds in every possible diagram.` : `“${say(c)}” can be false: a diagram can satisfy both statements without it.`;
  return { q: `Statements:<br>${say(A)}<br>${say(B)}<br><br>Conclusions:<br>I. ${say(C)}<br>II. ${say(D)}<br><br>Which conclusion logically follows?`, o: O, a, why: `I: ${say1(C, c1)} II: ${say1(D, c2)}`, ok: M.length > 0 };
};
R('syl', 'Syllogism', syl); R('syl2', 'Syllogism', syl);
R('venn', 'Venn diagrams', r => {
  const [A, B, C] = r.p([['Hindi', 'English', 'Tamil'], ['cricket', 'hockey', 'football'], ['tea', 'coffee', 'milk'], ['physics', 'chemistry', 'maths']]), v = r.until(() => Array.from({ length: 7 }, () => r.i(3, 29)), v => new Set(v).size === 7), [a, b, c, ab, bc, ac, abc] = v, k = r.i(0, 3);
  const Qs = [[`both ${A} and ${B} but not ${C}`, ab, `Look at the overlap of ${A} and ${B} outside ${C}: ${ab}.`], [`exactly one of the three`, a + b + c, `Add the three regions with no overlap: ${a} + ${b} + ${c} = ${a + b + c}.`], [`at least two of the three`, ab + bc + ac + abc, `Add all overlaps: ${ab} + ${bc} + ${ac} + ${abc} = ${ab + bc + ac + abc}.`], [`${C} but not ${A}`, c + bc, `In the ${C} circle, leave out what falls inside ${A}: ${c} + ${bc} = ${c + bc}.`]][k];
  const t = (x, y, s, e = '') => `<text x="${x}" y="${y}" text-anchor="middle" ${e}>${s}</text>`, cap = s => s[0].toUpperCase() + s.slice(1);
  const fig = `<svg viewBox="0 0 260 232" class="fig" role="img" aria-label="Venn diagram of ${A}, ${B} and ${C}"><g fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="98" cy="88" r="62"/><circle cx="162" cy="88" r="62"/><circle cx="130" cy="144" r="62"/></g>${t(70, 78, a)}${t(190, 78, b)}${t(130, 184, c)}${t(130, 66, ab)}${t(172, 130, bc)}${t(88, 130, ac)}${t(130, 110, abc)}${t(44, 20, cap(A), 'font-weight="700"')}${t(216, 20, cap(B), 'font-weight="700"')}${t(130, 224, cap(C), 'font-weight="700"')}</svg>`;
  return { fig, q: `The diagram shows how many people chose each option. How many chose ${Qs[0]}?`, ...num(r, Qs[1], [ab + abc, a + b, abc, c + bc + abc, ab + bc + ac, Qs[1] + 3]), why: Qs[2], ok: true };
});
const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
R('cal', 'Calendar', r => {
  const y = r.i(1995, 2030), a = new Date(Date.UTC(y, r.i(0, 11), r.i(1, 28))), n = r.i(60, 420), b = new Date(+a + n * 864e5), s = d => `${d.getUTCDate()} ${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}`, v = DAY[b.getUTCDay()];
  return { q: `If ${s(a)} was a ${DAY[a.getUTCDay()]}, what day of the week was ${s(b)}?`.replace(/was/g, 'is'), ...mix(r, v, r.sh(DAY.filter(x => x !== v))), why: `There are ${n} days between the dates. ${n} = 7 × ${Math.floor(n / 7)} + ${n % 7}, so move ${n % 7} day${n % 7 === 1 ? '' : 's'} on from ${DAY[a.getUTCDay()]} to ${v}.`, ok: DAY[(a.getUTCDay() + n) % 7] === v };
});
const calc = t => { t = t.slice(); for (const ops of ['×÷', '+−']) for (let i = 1; i < t.length;) ops.includes(t[i]) ? t.splice(i - 1, 3, { '×': t[i - 1] * t[i + 1], '÷': t[i - 1] / t[i + 1], '+': t[i - 1] + t[i + 1], '−': t[i - 1] - t[i + 1] }[t[i]]) : i += 2; return t[0]; };
R('opswap', 'Mathematical operations', r => {
  const z = r.until(() => { const o = r.sh(['+', '−', '×', '÷']), [x, y] = r.sh(o), d = r.i(2, 9), n = [r.i(5, 40), r.i(2, 12), d * r.i(2, 12), d, r.i(2, 20)], ord = r.p([['+', '÷', '×', '−'], ['−', '÷', '×', '+'], ['×', '+', '÷', '−']]); const t = ord[0] === '×' ? [n[0], '×', n[1], '+', n[2], '÷', n[3], '−', n[4]] : [n[0], ord[0], n[2], '÷', n[3], '×', n[1], ord[3], n[4]]; const sw = c => c === x ? y : c === y ? x : c; return { x, y, t, s: t.map(sw), v: calc(t) }; }, z => int(z.v) && z.v > 0 && z.v < 900);
  const alt = calc(z.s);
  return { q: `If the signs <b>${z.x}</b> and <b>${z.y}</b> are interchanged, what is the value of the following?<br><b>${z.s.join(' ')}</b>`, ...num(r, z.v, [alt, z.v + 4, z.v - 3, z.v + 10]), why: `After swapping, the expression is ${z.t.join(' ')}. Doing ÷ and × first gives ${z.v}.`, ok: Function('return ' + z.t.join('').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-'))() === z.v };
});
R('oddlet', 'Odd one out', r => {
  const [d, e] = r.until(() => [r.i(1, 5), r.i(-5, 5)], ([d, e]) => e && e !== d), S = r.sh([...Array(16).keys()]).slice(0, 4).map(x => x + 5), g = (s, x) => ch(s) + ch(s + d) + ch(s + d + e + x), o = S.map((s, i) => g(s, i ? 0 : r.p([1, -1])));
  return { q: 'Three of the four letter groups follow the same pattern. Which one does not?', ...mix(r, o[0], o.slice(1)), why: `In the other three, the letters move ${sg(d)} and then ${sg(e)} places. ${o[0]} breaks the second step.`, ok: true };
});
const DICT = [['Abide', 'Ability', 'Abject', 'Able', 'Abode'], ['Machine', 'Magic', 'Magnet', 'Mail', 'Maintain'], ['Preach', 'Precede', 'Precise', 'Predict', 'Prefer'], ['Station', 'Statue', 'Status', 'Steady', 'Steam'], ['Garage', 'Garden', 'Garland', 'Garment', 'Garnish'], ['Compact', 'Company', 'Compare', 'Compass', 'Compel'], ['Interest', 'Interior', 'Internal', 'Interval', 'Intimate'], ['Transact', 'Transfer', 'Transit', 'Translate', 'Transmit']];
R('dict', 'Word order', r => {
  const w = r.sh(r.p(DICT)), s = w.slice().sort(), c = s.map(x => w.indexOf(x) + 1), sw = (i, j) => { const t = c.slice(); [t[i], t[j]] = [t[j], t[i]]; return t.join(', '); };
  return { q: `Arrange these words in the order in which they appear in an English dictionary.<br>${w.map((x, i) => `${i + 1}. ${x}`).join('&emsp;')}`, ...mix(r, c.join(', '), r.sh([sw(0, 1), sw(1, 2), sw(2, 3), sw(3, 4)])), why: `The order is ${s.join(', ')}.`, ok: true };
});
const sheet = h => `<svg viewBox="0 0 84 84" class="opt"><rect x="2" y="2" width="80" height="80" fill="none" stroke="currentColor" stroke-width="1.5"/>${h.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="currentColor"/>`).join('')}</svg>`;
R('punch', 'Paper folding', r => {
  const x = r.p([14, 22, 30]), y = r.p([14, 22, 30]), two = r.n() < .6, m = v => 84 - v, all = (two ? [[x, y], [m(x), y], [x, m(y)], [m(x), m(y)]] : [[x, y], [m(x), y]]);
  const box = (a, b, w, h, e = '') => `<rect x="${a}" y="${b}" width="${w}" height="${h}" fill="none" stroke="currentColor" stroke-width="1.5" ${e}/>`, dash = 'stroke-dasharray="4 4" opacity=".5"', ar = (d) => `<path d="${d}" fill="none" stroke="var(--pen)" stroke-width="2"/>`;
  let f = `<g>${box(2, 2, 80, 80)}<path d="M42 2V82" stroke="currentColor" stroke-dasharray="4 4"/>${ar('M66 42H22M29 36L22 42L29 48')}</g>`, g = 96;
  if (two) { f += `<g transform="translate(${g} 0)">${box(2, 2, 80, 80, dash)}${box(2, 2, 40, 80)}<path d="M2 42H42" stroke="currentColor" stroke-dasharray="4 4"/>${ar('M22 66V22M16 29L22 22L28 29')}</g>`; g += 96; }
  f += `<g transform="translate(${g} 0)">${box(2, 2, 80, 80, dash)}${box(2, 2, 40, two ? 40 : 80)}<circle cx="${x}" cy="${y}" r="5" fill="currentColor"/></g>`;
  const s = all.map(p => p.join()), W = [[[x, y]], two ? [[x, y], [m(x), y]] : [[x, y], [m(x), y], [x, m(y)], [m(x), m(y)]], [[x, y], [x, m(y)]], [[x, y], [m(x), m(y)]], two ? [[x, y], [m(x), y], [x, m(y)]] : [[x, y], [m(x), y], [42, y]]];
  return { fig: `<svg viewBox="0 0 ${g + 84} 84" class="fig wide" role="img" aria-label="A square sheet is folded right over left${two ? ', then bottom over top' : ''}, and punched once">${f}</svg>`, q: `A square sheet is folded as shown and a hole is punched. How will the sheet look when it is opened out?`, ...mix(r, sheet(all), W.map(sheet)), why: `Each fold doubles the holes, mirrored across the fold line. ${two ? 'Two folds give 4 holes' : 'One fold gives 2 holes'}, placed symmetrically.`, ok: s.length === (two ? 4 : 2) };
});
R('mirror', 'Mirror image', r => {
  const s = r.sh([...'BCDEFGJKLPQR']).slice(0, 3).join('') + r.sh([...'234579']).slice(0, 2).join(''), im = t => `<svg viewBox="0 0 130 40" class="opt txt"><text x="65" y="29" text-anchor="middle" font-size="26" font-family="Arial,sans-serif" transform="${t}">${s}</text></svg>`;
  const M = 'translate(130 0) scale(-1 1)', W = 'translate(0 40) scale(1 -1)', U = 'translate(130 40) scale(-1 -1)', water = r.n() < .35;
  return { q: `Select the correct ${water ? 'water image (reflection in a horizontal surface below)' : 'mirror image, when the mirror is held vertically to the right,'} of: <b>${s}</b>`, ...mix(r, im(water ? W : M), [im(water ? M : W), im(U), im('')]), why: water ? 'A water image turns the text upside down but keeps the left-to-right order.' : 'A vertical mirror reverses left and right: the last character comes first, and each one is flipped sideways, not upside down.', ok: true };
});
R('tri', 'Figure counting', r => {
  const c = r.i(1, 3), h = r.i(1, 2), v = (c + 1) * (c + 2) / 2 * (h + 1); let f = '<path d="M120 8L20 168H220Z"/>';
  for (let i = 1; i <= c; i++) f += `<path d="M120 8L${20 + 200 * i / (c + 1)} 168"/>`;
  for (let i = 1; i <= h; i++) { const t = i / (h + 1), y = 8 + 160 * t; f += `<path d="M${120 - 100 * t} ${y}H${120 + 100 * t}"/>`; }
  return { fig: `<svg viewBox="0 0 240 176" class="fig" role="img" aria-label="Triangle with ${c} lines from the top corner and ${h} lines parallel to the base"><g fill="none" stroke="currentColor" stroke-width="1.6">${f}</g></svg>`, q: 'How many triangles are there in the figure?', ...num(r, v, [v + 1, v - 1, v + 2, v - 2, v + 3]), why: `Every triangle has the top corner as a vertex. The base is cut into ${c + 1} parts, giving ${(c + 1) * (c + 2) / 2} triangles on each of the ${h + 1} horizontal lines: ${(c + 1) * (c + 2) / 2} × ${h + 1} = ${v}.`, ok: true };
});
R('dice', 'Dice', r => {
  const [f, a, b, c, d, e] = r.sh([1, 2, 3, 4, 5, 6]);
  return { q: `Two views of the same dice are given. In the first, the visible faces show ${r.sh([f, a, b]).join(', ')}. In the second, they show ${r.sh([f, c, d]).join(', ')}. Which number is opposite ${f}?`, ...mix(r, e, r.sh([a, b, c, d])), why: `The numbers ${[a, b, c, d].sort().join(', ')} all appear beside ${f}, so none can be opposite it. The only one left is ${e}.`, ok: true };
});
const ANA = [['instrument and what it measures', [['Thermometer', 'Temperature'], ['Barometer', 'Atmospheric pressure'], ['Ammeter', 'Electric current'], ['Hygrometer', 'Humidity'], ['Odometer', 'Distance travelled'], ['Seismograph', 'Earthquakes'], ['Anemometer', 'Wind speed']]],
  ['animal and its young', [['Dog', 'Puppy'], ['Cow', 'Calf'], ['Horse', 'Foal'], ['Sheep', 'Lamb'], ['Goat', 'Kid'], ['Lion', 'Cub'], ['Duck', 'Duckling']]],
  ['country and its currency', [['Japan', 'Yen'], ['Bangladesh', 'Taka'], ['Thailand', 'Baht'], ['Russia', 'Rouble'], ['South Korea', 'Won'], ['China', 'Yuan'], ['Malaysia', 'Ringgit']]],
  ['worker and workplace', [['Teacher', 'School'], ['Chef', 'Kitchen'], ['Judge', 'Court'], ['Pilot', 'Cockpit'], ['Farmer', 'Field'], ['Actor', 'Stage'], ['Astronomer', 'Observatory']]],
  ['field of study and its subject', [['Ornithology', 'Birds'], ['Entomology', 'Insects'], ['Botany', 'Plants'], ['Geology', 'Rocks'], ['Cardiology', 'Heart'], ['Haematology', 'Blood'], ['Mycology', 'Fungi']]],
  ['animal and its home', [['Lion', 'Den'], ['Horse', 'Stable'], ['Bee', 'Hive'], ['Spider', 'Web'], ['Bird', 'Nest'], ['Dog', 'Kennel'], ['Pig', 'Sty']]]];
const ana = r => { const [rel, l] = r.p(ANA), s = r.sh(l); return { q: `Select the word that completes the analogy.<br><b>${s[0][0]} : ${s[0][1]} :: ${s[1][0]} : ?</b>`, ...mix(r, s[1][1], s.slice(2).map(x => x[1])), why: `The relation is ${rel}: ${s[1][0]} goes with ${s[1][1]}.`, ok: true }; };
R('ana', 'Word analogy', ana); R('ana2', 'Word analogy', ana);
const CAT = [['metals', ['Iron', 'Copper', 'Zinc', 'Silver', 'Tin']], ['planets', ['Mars', 'Venus', 'Saturn', 'Jupiter', 'Uranus']], ['rivers', ['Ganga', 'Godavari', 'Krishna', 'Narmada', 'Kaveri']], ['musical instruments', ['Sitar', 'Tabla', 'Flute', 'Veena', 'Violin']], ['birds', ['Sparrow', 'Pigeon', 'Parrot', 'Crow', 'Eagle']], ['Indian state capitals', ['Jaipur', 'Lucknow', 'Bhopal', 'Patna', 'Chennai']], ['vegetables that grow underground', ['Carrot', 'Radish', 'Potato', 'Turnip', 'Beetroot']], ['furniture', ['Chair', 'Table', 'Sofa', 'Cupboard', 'Stool']]];
R('oddword', 'Odd one out', r => { const [a, b] = r.sh(CAT), x = r.p(b[1]); return { q: 'Three of these four words belong together. Which one does not?', ...mix(r, x, r.sh(a[1]).slice(0, 3)), why: `The other three are ${a[0]}. ${x} is not.`, ok: true }; });
R('grid', 'Missing number', r => {
  const F = [[(a, b) => a * b + a, 'first × second + first'], [(a, b) => (a + b) * 2, '(first + second) × 2'], [(a, b) => a * a + b, 'first² + second'], [(a, b) => a * b - b, 'first × second − second'], [(a, b) => a * a + b * b, 'first² + second²']], [f, t] = r.p(F), g = r.sh([2, 3, 4, 5, 6, 7, 8, 9]), rows = [[g[0], g[1]], [g[2], g[3]], [g[4], g[5]]], v = f(g[4], g[5]);
  return { q: `Each row follows the same rule. Find the missing number.<table class="grid">${rows.map((p, i) => `<tr><td>${p[0]}<td>${p[1]}<td>${i < 2 ? f(...p) : '?'}`).join('')}</table>`, ...num(r, v, [v + 2, v - 2, v + 5, g[4] * g[5], v + 1]), why: `The third number = ${t}. In the last row this gives ${v}.`, ok: true };
});
const arrow = (a, n, cls) => `<svg viewBox="-30 -30 60 60" class="${cls}"><circle r="28" fill="none" stroke="currentColor" stroke-width="1.5"/><g transform="rotate(${a})"><path d="M0 18V-18M-7 -10L0 -19L7 -10" fill="none" stroke="currentColor" stroke-width="2.5"/></g>${Array.from({ length: n }, (_, i) => { const t = (a + 90 + i * 28 - (n - 1) * 14) * Math.PI / 180; return `<circle cx="${(18 * Math.sin(t)).toFixed(1)}" cy="${(-18 * Math.cos(t)).toFixed(1)}" r="3" fill="currentColor"/>`; }).join('')}</svg>`;
R('figser', 'Figure series', r => {
  const s = r.i(0, 7) * 45, d = r.p([45, 90, 135, -45, -90]), a = k => (s + d * k + 1080) % 360, q = k => k + 1, v = arrow(a(4), 5, 'opt');
  return { q: `Which figure comes next in the series?<div class="row">${[0, 1, 2, 3].map(k => arrow(a(k), q(k), 'opt')).join('')}<span class="qm">?</span></div>`, ...mix(r, v, [arrow(a(4), 4, 'opt'), arrow(a(4 + 1), 5, 'opt'), arrow((a(4) + 180) % 360, 5, 'opt'), arrow((a(4) + 45) % 360, 5, 'opt')]), why: `The arrow turns ${Math.abs(d)}° ${d > 0 ? 'clockwise' : 'anticlockwise'} each time, and one dot is added at each step.`, ok: true };
});

/* ---------- Building a paper ---------- */
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const LETTER = 'ABCD';
// Rebuild a question from its reference: "Q.train.48213", "R.syl.99", "E.12" or "G.7".
const make = ref => {
  const [s, k, seed] = ref.split('.');
  if (seed !== undefined) { const g = GEN[s][k]; return { ref, sec: s, topic: g.topic, ...g.fn(rng(+seed)) }; }
  const b = BANK[s][+k], q = { ref, sec: s, topic: b.t, q: b.q, why: b.why, passage: b.passage };
  return b.fixed ? { ...q, o: b.o, a: b.a } : { ...q, ...mix(rng(hash(ref)), b.o[0], b.o.slice(1)) };
};
const valid = ref => { try { return typeof ref === 'string' && !!make(ref).o; } catch { return false; } };
const PLAN_Q = [[['pct', 'vote', 'profit', 'disc', 'si', 'ci', 'ratio', 'partner', 'avgrep', 'avgout', 'allig', 'work', 'pipes', 'train', 'boat', 'avgspd'], 11], [['hcf', 'digit', 'bells', 'power'], 2], [['recip', 'sumprod', 'surd'], 2], [['centre', 'tangent', 'chord', 'poly'], 3], [['cyl', 'recast', 'cone'], 2], [['trigval', 'trigid', 'height'], 2]];
const QUOTA = { G: { History: 5, Polity: 5, Geography: 4, Economy: 3, Science: 5, Culture: 3 }, E: { 'Spot the error': 3, 'Sentence improvement': 2, 'Fill in the blank': 2, Synonyms: 2, Antonyms: 2, Idioms: 2, 'One-word substitution': 2, Spelling: 2, 'Active & passive voice': 1, 'Direct & indirect speech': 1, 'Sentence order': 1 } };
// seen: how often each bank question has been used, so the least-used ones come first.
const paper = (seed, seen = {}) => {
  const r = rng(seed), s = () => r.i(1, 9999999);
  const fresh = l => r.sh(l).sort((a, b) => (seen[a] || 0) - (seen[b] || 0));
  const bank = S => Object.entries(QUOTA[S]).flatMap(([t, n]) => fresh(BANK[S].map((b, i) => b.t === t ? S + '.' + i : 0).filter(Boolean)).slice(0, n));
  const q = PLAN_Q.flatMap(([k, n]) => r.sh(k).slice(0, n)).map(k => `Q.${k}.${s()}`), d = s(), z = fresh(CLOZE.map(c => 'E.' + c))[0], c = +z.split('.')[1];
  return [...r.sh(Object.keys(GEN.R)).map(k => `R.${k}.${s()}`), ...r.sh(bank('G')), ...r.sh(q), `Q.di0.${d}`, `Q.di1.${d}`, `Q.di2.${d}`, ...r.sh(bank('E')), ...[0, 1, 2, 3, 4].map(i => 'E.' + (c + i))];
};
