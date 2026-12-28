// Trees selftest: counts, tiers, species, coordinate precision.
import { readFileSync } from 'fs';
const t = JSON.parse(readFileSync(new URL('./site/data/trees.json', import.meta.url)));
const m = JSON.parse(readFileSync(new URL('./site/data/manifest.json', import.meta.url)));
let fail = 0;
const ok = (c, msg) => { if (!c) { console.error('FAIL', msg); fail++; } };
ok(t.t.length === m.counts.trees, 'count matches manifest');
ok(t.t.length > 60000, 'count > 60k after infill');
const tierSum = Object.values(t.tiers).reduce((a, b) => a + b, 0);
ok(tierSum === t.t.length, `tiers sum ${tierSum} == total`);
const sp = {};
for (const x of t.t) {
  sp[x[3]] = (sp[x[3]] || 0) + 1;
  if (!(x[4] >= 1.5 && x[4] <= 15)) { ok(false, 'crown range'); break; }
}
ok(Object.keys(sp).length === 6, 'six species present');
const frac = t.t.filter(x => x[0] % 1 !== 0).length;
ok(frac > t.t.length * 0.25, '0.1m coordinate precision retained where sourced');
const east = t.t.filter(x => x[0] >= 3000).length;
ok(east > 20000, `east trees ${east} (yards/rows modelled)`);
console.log(fail ? 'FAIL' : 'ALL PASS', t.t.length, 'trees, east', east, t.tiers);
process.exit(fail ? 1 : 0);
