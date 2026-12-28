/* Storefronts self-test: real data + vendor three, stub canvas/document.
   Run: node storefronts-selftest.mjs */
import fs from 'node:fs';
import * as THREE from './site/vendor/three.module.js';

globalThis.document = { createElement: () => ({
  width: 0, height: 0,
  getContext: () => ({ clearRect(){}, fillText(){}, fillRect(){},
    measureText: t => ({ width: t.length * 18 }),
    set fillStyle(v){}, set font(v){}, set textAlign(v){}, set textBaseline(v){} })
})};
globalThis.THREE = THREE;
const src = fs.readFileSync(new URL('./site/storefronts.js', import.meta.url), 'utf8');
eval(src);
const SF = globalThis.PHTMStorefronts;
const load = n => JSON.parse(fs.readFileSync(
  new URL('./site/data/' + n, import.meta.url), 'utf8'));
const buildings = load('buildings.json'), index = load('index.json'),
      streets = load('streets.json');
const scene = new THREE.Scene();
const cullTiles = [];
const api = SF.buildStorefronts({ THREE, scene, buildings, index, streets,
  groundY: () => 2, COARSE: false, cullTiles,
  exclusions: [[2068,2494,30],[1932,2345,34],[1896,3101,26],[2118,3019,28],
    [2341,2334,30],[1970,2746,26],[3499,3048,26],[3498,2779,28],
    [3396,3356,24],[3499,2866,24],[-192,-3990,60],[1832,2434,30]] });

let fail = 0;
const check = (name, cond, extra='') => {
  console.log((cond ? 'PASS' : 'FAIL'), name, extra); if (!cond) fail++; };
check('records selected > 800', api.records.length > 800, String(api.records.length));
const byDistrict = {}, byKind = {};
for (const r of api.records) {
  byDistrict[r.district] = (byDistrict[r.district] || 0) + 1;
  byKind[r.kind] = (byKind[r.kind] || 0) + 1;
}
console.log('districts', byDistrict); console.log('kinds', byKind);
check('downtown-ph present', byDistrict['downtown-ph'] > 40);
check('downtown-sarnia present', byDistrict['downtown-sarnia'] > 40);
check('corridors both sides',
  (byDistrict['corridor-ph']||0) > 50 && (byDistrict['corridor-sarnia']||0) > 50);
check('named signs assigned', api.records.filter(r => r.name).length > 80,
  String(api.records.filter(r => r.name).length));

for (const era of [1880, 1911, 1938, 1955, 1975, 2026]) {
  const t0 = Date.now(); const c = api.rebuild(era);
  console.log('era', era, JSON.stringify(c), (Date.now()-t0) + 'ms');
  check('era ' + era + ' visible>0', c.visible > 0);
  check('era ' + era + ' tris sane', c.tris > 10000 && c.tris < 2500000,
    String(Math.round(c.tris)));
}
const c1880 = api.rebuild(1880);
check('1880 mostly wood', (c1880.byStyle.wood||0) >= (c1880.byStyle.plate||0));
const c2026 = api.rebuild(2026);
check('2026 modern+restored plurality',
  (c2026.byStyle.modern||0) > c2026.visible * 0.3);
check('2026 named signs on', c2026.named > 80);
const c1911 = api.rebuild(1911);
check('1911 no real-name signs (generic trades)', c1911.named === 0);
check('1911 plate glass present', (c1911.byStyle.plate||0) > 50);
/* style determinism + life history monotonic waves */
const rec = api.records.find(r => r.district === 'downtown-ph' && r.year && r.year < 1900)
  || api.records[0];
const seq = [1880,1900,1920,1940,1960,1980,2026].map(y => SF.styleFor(rec, y));
console.log('sample life history', rec.street, rec.year, seq.join(' -> '));
check('style deterministic', SF.styleFor(rec, 1955) === SF.styleFor(rec, 1955));
/* doors */
api.rebuild(2026);
const withDoors = api.records.filter(r => r.door).length;
check('doors placed', withDoors > 800, String(withDoors));
const near = api.nearestDoor(2078, 2620, 60);
console.log('nearest door to downtown-store entry',
  near && [near.street, near.name, near.door.x.toFixed(1), near.door.z.toFixed(1)]);
check('downtown store door found', !!near);
/* downtown facade profiles (the maintainer 2026-12-25) */
const downtown = api.records.filter(r =>
  r.district === 'downtown-ph' || r.district === 'downtown-sarnia');
const profiled2026 = downtown.map(r => SF.facadeProfile(r, 2026)).filter(Boolean);
check('all downtown records profiled', profiled2026.length === downtown.length,
  `${profiled2026.length}/${downtown.length}`);
check('both downtowns refined',
  (c2026.downtownProfiles['ph-huron-military'] || 0) > 10 &&
  (c2026.downtownProfiles['sarnia-christina-front'] || 0) > 10,
  JSON.stringify(c2026.downtownProfiles));
check('downtown refined count exported', c2026.downtownRefined >= 300,
  String(c2026.downtownRefined));
check('murals modern minority', c2026.murals > 0 && c2026.murals < 80,
  String(c2026.murals));
check('no murals in 1955', api.rebuild(1955).murals === 0);
check('no painted brick before 1990',
  downtown.every(r => !SF.facadeProfile(r, 1955).painted));
check('profile deterministic',
  JSON.stringify(SF.facadeProfile(downtown[0], 2026)) ===
  JSON.stringify(SF.facadeProfile(downtown[0], 2026)));
console.log(fail ? `SELFTEST FAIL ${fail}` : 'SELFTEST ALL PASS');
process.exit(fail ? 1 : 0);
