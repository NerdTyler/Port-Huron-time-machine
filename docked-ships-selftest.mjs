/* Node test for site/docked-ships.js. Run: node docked-ships-selftest.mjs */
import * as THREE from './site/vendor/three.module.js';
import { readFileSync } from 'node:fs';
globalThis.THREE = THREE;
globalThis.window = globalThis;
eval(readFileSync(new URL('./site/models-boats.js', import.meta.url), 'utf8'));
eval(readFileSync(new URL('./site/docked-ships.js', import.meta.url), 'utf8'));
const D = globalThis.PHTMDockedShips;
if (!D || !D.build || !D.selftest) { console.error('FAIL API missing'); process.exit(1); }
const res = D.selftest();
for (const r of res.rows) console.log(r.year + ' tris=' + r.tris + ' placed=' + r.placed);
if (res.fails.length) { console.error('FAILURES:\n' + res.fails.join('\n')); process.exit(1); }
console.log('ALL PASS');
