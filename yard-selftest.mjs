/* Yard-life models self-test: vendor three, stub canvas/document.
   Run: node yard-selftest.mjs */
import fs from 'node:fs';
import * as THREE from './site/vendor/three.module.js';

const ctxStub = new Proxy({}, { get: (t, k) => {
  if (k === 'measureText') return s => ({ width: s.length * 18 });
  return typeof k === 'string' ? (() => {}) : undefined;
}, set: () => true });
globalThis.document = { createElement: () => ({
  width: 0, height: 0, getContext: () => ctxStub }) };
globalThis.THREE = THREE;
eval(fs.readFileSync(new URL('./site/models-yard.js', import.meta.url), 'utf8'));
const Y = globalThis.PHTMYard;

let fail = 0;
const check = (name, cond, extra = '') => {
  console.log((cond ? 'PASS' : 'FAIL'), name, extra); if (!cond) fail++; };
const bbox = g => new THREE.Box3().setFromObject(g);
const tris = g => { let t = 0; g.traverse(o => {
  if (o.isMesh) { const p = o.geometry.attributes.position;
    t += (o.geometry.index ? o.geometry.index.count : p.count) / 3; } });
  return Math.round(t); };

/* every builder: Group, ground y=0, sane size, geometry present */
const cases = [
  ['hedge', () => Y.builders.hedge(6, { year: 1911, seed: 'a' })],
  ['flowerBed', () => Y.builders.flowerBed({ year: 1930, seed: 'a' })],
  ['vegetableGarden victory', () => Y.builders.vegetableGarden({ year: 1943, seed: 'a' })],
  ['vegetableGarden raised', () => Y.builders.vegetableGarden({ year: 2015, seed: 'b' })],
  ['clothesline t-post', () => Y.builders.clothesline({ year: 1925, seed: 'a' })],
  ['clothesline umbrella', () => Y.builders.clothesline({ year: 1960, seed: 'a' })],
  ['clothesline retractable', () => Y.builders.clothesline({ year: 2010, seed: 'a' })],
  ['shed wood', () => Y.builders.shed({ year: 1930, seed: 'a' })],
  ['shed metal', () => Y.builders.shed({ year: 1975, seed: 'a' })],
  ['shed resin', () => Y.builders.shed({ year: 2015, seed: 'a' })],
  ['garage carriage', () => Y.builders.garage({ year: 1905, seed: 'a', kind: 'carriage-house' })],
  ['garage detached', () => Y.builders.garage({ year: 1955, seed: 'a', kind: 'detached' })],
  ['garage attached-hint', () => Y.builders.garage({ year: 1965, seed: 'a', kind: 'attached-hint' })],
  ['playset steel', () => Y.builders.playset({ year: 1965, seed: 'a' })],
  ['playset wood fort', () => Y.builders.playset({ year: 2005, seed: 'a' })],
  ['trampoline net', () => Y.builders.trampoline({ year: 2015, seed: 'a' })],
  ['pool steel', () => Y.builders.aboveGroundPool({ year: 1975, seed: 'a' })],
  ['pool wading pre-1947', () => Y.builders.aboveGroundPool({ year: 1930, seed: 'a' })],
  ['patio concrete', () => Y.builders.patioDeck({ year: 1958, seed: 'a' })],
  ['deck wood', () => Y.builders.patioDeck({ year: 1995, seed: 'a' })],
  ['grill brazier', () => Y.builders.grill({ year: 1930, seed: 'a' })],
  ['grill kettle', () => Y.builders.grill({ year: 1960, seed: 'a' })],
  ['grill gas', () => Y.builders.grill({ year: 1990, seed: 'a' })],
  ['grill pellet', () => Y.builders.grill({ year: 2018, seed: 'a' })],
  ['doghouse (empty)', () => Y.builders.doghouse({ year: 1960, seed: 'a' })],
  ['birdbath', () => Y.builders.birdbath({ year: 1930, seed: 'a' })],
  ['flagpole US 48-star', () => Y.builders.flagpole({ year: 1950, seed: 'a' })],
  ['flagpole Canada', () => Y.builders.flagpole({ year: 2020, seed: 'a', side: 1 })],
  ['basketballHoop', () => Y.builders.basketballHoop({ year: 1975, seed: 'a' })],
  ['picnicTable', () => Y.builders.picnicTable({ year: 1960, seed: 'a' })],
  ['woodpile', () => Y.builders.woodpile({ year: 1911, seed: 'a' })],
  ['outhouse', () => Y.builders.outhouse({ year: 1900, seed: 'a' })],
  ['cisternPump', () => Y.builders.cisternPump({ year: 1900, seed: 'a' })],
  ['rv trailer', () => Y.builders.rv({ year: 1985, seed: 'a', variant: 'travel-trailer' })],
  ['rv motorhome', () => Y.builders.rv({ year: 2015, seed: 'b', variant: 'motorhome' })],
  ['boatTrailer', () => Y.builders.boatTrailer({ year: 2005, seed: 'a' })],
];
for (const [name, fn] of cases) {
  const g = fn(), bb = bbox(g), size = bb.getSize(new THREE.Vector3());
  check(name, g.isGroup && tris(g) > 20 && bb.min.y > -0.06 &&
    size.y > 0.3 && size.y < 9 && size.x < 14,
    `tris=${tris(g)} size=${size.x.toFixed(1)}x${size.y.toFixed(1)}x${size.z.toFixed(1)} minY=${bb.min.y.toFixed(2)}`);
}
/* fence run-length builder: all types, width honoured, gate works */
for (const t of ['picket', 'vinyl-picket', 'iron', 'chain-link',
                 'privacy-wood', 'vinyl-privacy', 'split-rail']) {
  const g = Y.fenceRun(t, 12, { year: 2020, seed: 'f', gate: 1.1 });
  const bb = bbox(g), size = bb.getSize(new THREE.Vector3());
  check('fence ' + t, Math.abs(size.x - 12) < 0.35 && bb.min.y > -0.06,
    `w=${size.x.toFixed(2)} h=${size.y.toFixed(2)} tris=${tris(g)}`);
}
/* hard era gates inside builders */
check('kettle never pre-1952',
  Y.builders.grill({ year: 1940, seed: 'x', variant: 'kettle' }).userData.variant !== 'kettle');
check('trampoline gated pre-1955',
  Y.builders.trampoline({ year: 1940, seed: 'x' }).userData.eraGate === 'not-yet');
check('flag stars 48 in 1950 / 50 in 2020',
  Y.builders.flagpole({ year: 1950 }).userData.stars === 48 &&
  Y.builders.flagpole({ year: 2020 }).userData.stars === 50);
check('attached garage is a hint stub',
  Y.builders.garage({ year: 1965, kind: 'attached-hint' }).userData.hint === true);
check('no animal builders',
  !Object.keys(Y.builders).some(k => /dog(?!house)|cat|retriever|horse|animal/i.test(k)),
  Object.keys(Y.builders).join(','));

/* plan distributions across seeds per era */
const archs = Object.keys(Y.ARCH);
function survey(year, n = 60) {
  const counts = {};
  for (let i = 0; i < n; i++) {
    const p = Y.plan(archs[i % archs.length], year, 'lot-' + i);
    for (const it of p.items) {
      const k = it.kind + (it.variant ? ':' + it.variant : '');
      counts[k] = (counts[k] || 0) + 1;
    }
  }
  return counts;
}
for (const year of [1885, 1911, 1943, 1958, 1978, 2026]) {
  const c = survey(year);
  console.log('era', year, JSON.stringify(c));
}
const c1885 = survey(1885), c1943 = survey(1943),
      c1958 = survey(1958), c2026 = survey(2026);
check('1885: outhouse+cistern common',
  (c1885.outhouse || 0) > 25 && (c1885.cisternPump || 0) > 20);
check('1885: no pool/trampoline/chain-link/privacy/rv/hoop',
  !c1885.aboveGroundPool && !c1885.trampoline && !c1885['fence:chain-link'] &&
  !c1885['fence:privacy-wood'] && !c1885.rv && !c1885.basketballHoop);
check('1943: victory gardens dominant', (c1943.vegetableGarden || 0) > 35,
  String(c1943.vegetableGarden));
check('1958: chain-link + steel swings arrive, no wood forts',
  (c1958['fence:chain-link'] || 0) > 8 &&
  (c1958['playset:steel-swing'] || 0) > 10 && !c1958['playset:wood-fort']);
check('2026: no outhouse, privacy/vinyl + modern kit present',
  !c2026.outhouse &&
  ((c2026['fence:privacy-wood'] || 0) + (c2026['fence:vinyl-privacy'] || 0)) > 8 &&
  (c2026.trampoline || 0) > 5 && ((c2026.rv || 0) + (c2026.boatTrailer || 0)) > 3);

/* yardSet: determinism, manifest, ground, tri budget */
const y1 = Y.yardSet('ranch', 1962, 'lot-7');
const y2 = Y.yardSet('ranch', 1962, 'lot-7');
check('yardSet deterministic manifest',
  JSON.stringify(y1.userData.manifest) === JSON.stringify(y2.userData.manifest));
check('yardSet manifest matches children',
  y1.children.length === y1.userData.manifest.length &&
  y1.userData.manifest.length > 5, String(y1.userData.manifest.length));
for (const [arch, year] of [['queen-anne', 1895], ['bungalow', 1925],
    ['cape', 1943], ['ranch', 1962], ['modern', 2026]]) {
  const t0 = Date.now(), g = Y.yardSet(arch, year, 'demo-' + arch);
  const bb = bbox(g);
  console.log('yardSet', arch, year,
    g.userData.manifest.map(i => i.kind + (i.variant ? ':' + i.variant : '')).join(' '),
    `tris=${tris(g)} ${Date.now() - t0}ms`);
  check(`yardSet ${arch} ${year}`, bb.min.y > -0.06 && tris(g) < 60000,
    `minY=${bb.min.y.toFixed(2)} tris=${tris(g)}`);
}
console.log(fail ? `SELFTEST FAIL ${fail}` : 'SELFTEST ALL PASS');
process.exit(fail ? 1 : 0);
