// Self-test: census-weighted fictional residents.
// Loads site/census-people.js in a vm with a window stub; audits weights
// sum, district/era shares vs documented anchors, sampled distribution,
// skin range, and boundary rules (no individual data fields).
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const src = readFileSync(new URL('./site/census-people.js', import.meta.url), 'utf8');
const window = {};
vm.runInNewContext(src, { window, console });
const C = window.__censusPeople;
let fail = 0;
const ok = (cond, msg) => { if (!cond) { fail++; console.log('FAIL', msg); } };

// deterministic rng
let seed = 987654321;
const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };

// world coords: downtown PH (2050,2680), South Park/Lincoln Park (-400,4200),
// north end (1800,600), Fort Gratiot (1500,-1600), Sarnia central (4800,2400),
// Point Edward (4400,-900), Aamjiwnaang (4800,6000)
const spots = {
  downtown: [2050, 2680], southPark: [-400, 4200], north: [1800, 600],
  fortGratiot: [1500, -1600], sarnia: [4800, 2400],
  pointEdward: [4400, -900], aamjiwnaang: [4800, 6000]
};
for (const [name, [x, z]] of Object.entries(spots)) {
  for (const era of [1850, 1900, 1925, 1955, 1980, 2000, 2020, 2026]) {
    const info = C.weightsAt(x, z, era);
    const sum = info.weights.reduce((a, b) => a + b, 0);
    ok(Math.abs(sum - 1) < 1e-9, `${name} ${era} weights sum ${sum}`);
    ok(info.weights.every(w => w >= 0 && w <= 1), `${name} ${era} weight range`);
    ok(['documented', 'bracketed', 'estimated'].includes(info.confidence),
       `${name} ${era} confidence ${info.confidence}`);
  }
}
const pct = (x, z, era) => C.weightsAt(x, z, era).weights.map(w => +(w * 100).toFixed(1));
// Documented anchors (white, black, hispanic, asian, indigenous, multi)
const sp2020 = pct(...spots.southPark, 2020);
ok(Math.abs(sp2020[0] - 49.8) < 0.6 && Math.abs(sp2020[1] - 18.7) < 0.6 &&
   Math.abs(sp2020[2] - 15.3) < 0.6, `South Park 2020 ${sp2020}`);
const aam2021 = pct(...spots.aamjiwnaang, 2021);
ok(Math.abs(aam2021[4] - 93.1) < 0.6, `Aamjiwnaang 2021 indigenous ${aam2021}`);
const sar2021 = pct(...spots.sarnia, 2021);
ok(sar2021[0] > 84 && sar2021[0] < 88 && sar2021[4] > 4.5 && sar2021[4] < 6.5,
   `Sarnia central 2021 ${sar2021}`);
// District ordering: south side Black+Hispanic share >> north end, modern + 1955
for (const era of [1955, 2020]) {
  const sp = pct(...spots.southPark, era), n = pct(...spots.north, era);
  ok(sp[1] + sp[2] > (n[1] + n[2]) * 2.5, `district gap ${era} SP ${sp} N ${n}`);
}
// Era direction: PH Black share rises 1900 -> 1950 -> 2000; multi only modern
const dt = e => pct(...spots.downtown, e);
ok(dt(1900)[1] < dt(1950)[1] && dt(1950)[1] < dt(2000)[1], 'Black share era rise');
ok(dt(1900)[5] < 1 && dt(2020)[5] > 5, 'multi category era');
// Sampled distribution matches weights (South Park 2020, n=20000)
{
  const counts = {}; const skins = new Set();
  for (let i = 0; i < 20000; i++) {
    const s = C.sample(spots.southPark[0], spots.southPark[1], 2020, rnd);
    counts[s.group] = (counts[s.group] || 0) + 1; skins.add(s.skin);
    ok(!('name' in s) && !('address' in s), 'no individual fields');
  }
  const w = C.weightsAt(...spots.southPark, 2020).weights;
  C.GROUPS.forEach((g, i) => {
    const got = (counts[g] || 0) / 20000;
    ok(Math.abs(got - w[i]) < 0.015, `sample ${g} got ${got} want ${w[i]}`);
  });
  ok(skins.size > 200, `skin variety ${skins.size}`);
  console.log('South Park 2020 sampled %:',
    C.GROUPS.map(g => `${g} ${((counts[g] || 0) / 200).toFixed(1)}`).join(' · '));
}
for (const [name, [x, z]] of Object.entries(spots)) {
  console.log(name, '1850', pct(x, z, 1850).join('/'),
    '| 1955', pct(x, z, 1955).join('/'), '| 2020', pct(x, z, 2020).join('/'),
    C.weightsAt(x, z, 2020).district, C.weightsAt(x, z, 2020).confidence);
}
console.log(fail ? `FAILURES: ${fail}` : 'ALL PASS');
process.exit(fail ? 1 : 0);
