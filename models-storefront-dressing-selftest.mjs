/* Storefront dressing self-test: real vendor three, stub canvas/document.
   Run: node models-storefront-dressing-selftest.mjs */
import fs from 'node:fs';
import * as THREE from './site/vendor/three.module.js';

globalThis.document = { createElement: () => ({
  width: 0, height: 0,
  getContext: () => ({ clearRect(){}, fillText(){}, fillRect(){},
    measureText: t => ({ width: t.length * 18 }),
    set fillStyle(v){}, set font(v){}, set textAlign(v){},
    set textBaseline(v){} })
})};
globalThis.THREE = THREE;
const src = fs.readFileSync(
  new URL('./site/models-storefront-dressing.js', import.meta.url), 'utf8');
eval(src);
const D = globalThis.PHTMDressing;

let fail = 0;
const check = (name, cond, extra='') => {
  console.log((cond ? 'PASS' : 'FAIL'), name, extra); if (!cond) fail++; };

function stats(g) {
  let meshes = 0, nan = false;
  const box = new THREE.Box3();
  g.updateMatrixWorld(true);
  g.traverse(m => {
    if (!m.isMesh) return;
    meshes++;
    const pos = m.geometry.getAttribute('position');
    if (pos) for (let i = 0; i < pos.array.length; i++)
      if (!Number.isFinite(pos.array[i])) nan = true;
    box.expandByObject(m);
  });
  return { meshes, nan, box,
    size: box.isEmpty() ? null : box.getSize(new THREE.Vector3()) };
}
function posHash(g) {
  let h = 0;
  g.traverse(m => {
    if (!m.isMesh) return;
    const pos = m.geometry.getAttribute('position');
    if (pos) for (let i = 0; i < pos.array.length; i += 7)
      h = (Math.imul(h ^ (pos.array[i] * 1000 | 0), 2654435761)) >>> 0;
  });
  return h;
}

const ERAS = [1880, 1911, 1938, 1955, 1975, 1995, 2026];
const names = Object.keys(D.builders);
check('16 builders', names.length === 16, names.join(','));
for (const name of names) {
  for (const year of ERAS) {
    const g = D.builders[name]({ year, seed: 'selftest-' + name });
    const st = stats(g), u = g.userData;
    const absentOk = u.absent === true && u.triCount === 0;
    if (!absentOk && (u.triCount < 40 || u.triCount > 8000 || st.nan ||
        !st.size || st.size.y < 0.2 || st.size.y > 4.2 ||
        st.size.x > 6 || st.size.z > 6)) {
      check(`${name} ${year}`, false,
        `tris=${u.triCount} meshes=${st.meshes} nan=${st.nan} size=` +
        (st.size && st.size.toArray().map(v => v.toFixed(2)).join('x')));
    }
  }
  const g = D.builders[name]({ year: 1955, seed: 'report' });
  console.log(name.padEnd(18), '1955 tris', String(g.userData.triCount).padStart(5),
    'meshes', stats(g).meshes, 'size',
    stats(g).size.toArray().map(v => v.toFixed(2)).join(' x '));
}
const failAfterBuilders = fail;
check('all builders x eras sane', fail === 0);

/* determinism + seeded variation */
const a = D.builders.windowClothing({ year: 1938, seed: 'bay-7' });
const b = D.builders.windowClothing({ year: 1938, seed: 'bay-7' });
const c = D.builders.windowClothing({ year: 1938, seed: 'bay-8' });
check('seeded deterministic', posHash(a) === posHash(b));
check('seed varies dressing', posHash(a) !== posHash(c));
const r1 = D.rng('x'), seq1 = [r1(), r1(), r1.int(1, 9), r1.pick(['a','b'])];
const r2 = D.rng('x'), seq2 = [r2(), r2(), r2.int(1, 9), r2.pick(['a','b'])];
check('rng helper deterministic', JSON.stringify(seq1) === JSON.stringify(seq2));

/* era gates / variants */
check('neon absent 1911', D.builders.neonSign({ year: 1911 }).userData.absent === true);
check('neon present 1938', D.builders.neonSign({ year: 1938, text: 'DRUGS' })
  .userData.triCount > 200);
check('neon blade builds', D.builders.neonSign(
  { year: 1955, text: 'CAFE', blade: true }).userData.triCount > 200);
check('neon long text fits width', (() => {
  const g = D.builders.neonSign({ year: 1955, text: 'DEPARTMENT STORE', width: 3 });
  return stats(g).size.x < 3.6; })());
for (const v of ['scallop', 'pointed', 'striped', 'slat', 'straight']) {
  const g = D.builders.awningValance({ year: 2026, variant: v, text: 'SALE' });
  check('valance ' + v, g.userData.variant === v && g.userData.triCount > 20);
}
for (const v of ['barrel', 'box', 'pot', 'concrete'])
  check('planter ' + v,
    D.builders.planter({ year: 2026, variant: v }).userData.triCount > 40);
for (const v of ['wood', 'coin', 'free'])
  check('newsrack ' + v,
    D.builders.newspaperRack({ year: 2026, variant: v }).userData.variant === v);
check('newsrack era auto wood 1911',
  D.builders.newspaperRack({ year: 1911 }).userData.variant === 'wood');
check('newsrack era auto coin 1975',
  D.builders.newspaperRack({ year: 1975 }).userData.variant === 'coin');
for (const v of ['full', 'wreath', 'garland'])
  check('holiday ' + v, D.builders.holidayDressing(
    { year: 1955, variant: v }).userData.triCount > 100);
check('holiday pre-electric builds',
  D.builders.holidayDressing({ year: 1885 }).userData.triCount > 100);
check('behindGlass shifts set back', (() => {
  const front = stats(D.builders.windowGrocery({ year: 1955, seed: 'g' })).box;
  const back = stats(D.builders.windowGrocery(
    { year: 1955, seed: 'g', behindGlass: true })).box;
  return back.max.z < front.max.z - 0.8; })());

/* forTrade: every storefronts.js trade string resolves */
const TRADES = ['DRY GOODS','GROCER','DRUGS','HARDWARE','CAFE','BAKERY',
  'CLOTHING','FURNITURE','JEWELER','BARBER','BOOKS','SHOES','MEATS',
  'TOBACCO','HATS','MILLINERY','CONFECTIONERY','RESTAURANT','HOTEL',
  'BANK','OFFICES','THEATRE','GARAGE','DEPARTMENT STORE','FIVE AND DIME'];
for (const t of TRADES) {
  const g = D.forTrade(t, 1955, { seed: 'bay-' + t });
  if (!(g.userData.triCount > 100 && g.userData.set))
    check('forTrade ' + t, false, JSON.stringify(g.userData));
}
check('forTrade all 25 storefront trades', fail === failAfterBuilders);
check('forTrade unknown -> general',
  D.forTrade('WIDGETS', 2026).userData.set === 'windowGeneral');
check('forTrade lowercase key',
  D.forTrade('pharmacy', 1938).userData.set === 'windowPharmacy');
const full = D.forTrade('CAFE', 1955, { seed: 'cafe-1', full: true, holiday: true });
console.log('full CAFE 1955 pieces', full.userData.pieces,
  'tris', full.userData.triCount);
check('forTrade full composite', full.userData.pieces.length >= 3 &&
  full.userData.triCount > 500 && !stats(full).nan);
const full2 = D.forTrade('CAFE', 1955, { seed: 'cafe-1', full: true, holiday: true });
check('forTrade full deterministic', posHash(full) === posHash(full2));
check('eraBand aligns storefront waves',
  D.eraBand(1880) === 'wood' && D.eraBand(1911) === 'plate' &&
  D.eraBand(1938) === 'vitrolite' && D.eraBand(1955) === 'aluminum' &&
  D.eraBand(1975) === 'mansard' && D.eraBand(2026) === 'modern');
D.dispose(full);
console.log(fail ? `SELFTEST FAIL ${fail}` : 'SELFTEST ALL PASS');
process.exit(fail ? 1 : 0);
