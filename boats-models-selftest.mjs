/* Node test for site/models-boats.js with the vendored three.module.js.
   Run: node boats-models-selftest.mjs   (from port-huron-diorama/)
   Asserts tri budgets, +Z-bow/waterline convention, nav/wake metadata,
   eraFleet normalization + hard gates. Prints the build table. */
import * as THREE from './site/vendor/three.module.js';
import { readFileSync } from 'node:fs';

globalThis.THREE = THREE;
globalThis.window = globalThis;
eval(readFileSync(new URL('./site/models-boats.js', import.meta.url), 'utf8'));

const B = globalThis.PHTMBoats;
if (!B || !B.builders || !B.eraFleet) { console.error('FAIL PHTMBoats API missing'); process.exit(1); }

const res = B.selftest();
console.log('kind                      year   L(m)  beam  bboxZ bboxX  tris meshes eraValid');
for (const r of res.rows) {
  console.log(
    r.kind.padEnd(26) + String(r.year).padEnd(7) + String(r.lengthM).padEnd(6) +
    String(r.beamM).padEnd(6) + String(r.bboxZ).padEnd(6) + String(r.bboxX).padEnd(6) +
    String(r.tris).padEnd(6) + String(r.meshes).padEnd(7) + r.eraValid);
}
for (const y of [1850, 1900, 1930, 1952, 1980, 2026]) {
  const w = B.eraFleet(y);
  const top = Object.entries(w).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1])
    .map(([k, v]) => `${k}=${v}`).join(' ');
  console.log(`eraFleet(${y}): ${top}`);
}
// spot checks beyond the embedded selftest
const big = B.builders.freighterSelfUnloader({ year: 2026, lengthM: 305 });
console.log(`1000-footer option: L=${big.userData.lengthM} beam=${big.userData.beamM} tris=${big.userData.triCount}`);
const f1910 = B.builders.ferry({ year: 1910 }), f1930 = B.builders.ferry({ year: 1930 });
console.log(`ferry meshes pre-auto=${f1910.userData.meshCount} car-era=${f1930.userData.meshCount} (cars add meshes)`);
if (f1930.userData.meshCount <= f1910.userData.meshCount) res.fails.push('car-era ferry has no extra car meshes');

if (res.fails.length) { console.error('\nFAILURES:\n' + res.fails.join('\n')); process.exit(1); }
console.log('\nALL PASS (' + res.rows.length + ' builds)');
