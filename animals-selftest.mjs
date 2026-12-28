/* Animals self-test: vendor three, ground/pivots/proportions/era/exclusion.
   Run: node animals-selftest.mjs */
import fs from 'node:fs';
import * as THREE from './site/vendor/three.module.js';
globalThis.THREE = THREE;
eval(fs.readFileSync(new URL('./site/models-animals.js', import.meta.url), 'utf8'));
const A = globalThis.PHTMAnimals;
let fail = 0;
const check = (n, c, x = '') => { console.log(c ? 'PASS' : 'FAIL', n, x); if (!c) fail++; };

const keys = Object.keys(A.builders);
console.log('builders', keys.length, keys.join(','));
check('>=20 builders', keys.length >= 20);
for (const need of ['dogMedium','dogLarge','dogSmall','dogHound','dogShepherd',
  'dogTerrier','cat','horseDraft','horseRiding','cow','pig','chicken','rooster',
  'deer','raccoon','squirrel','canadaGoose','duck','gull','heron','eagle',
  'songbird','fishSchool','beaver'])
  check('has ' + need, !!A.builders[need]);
check('NO golden retriever builder', !keys.some(k => /golden/i.test(k)));

const bbox = g => { g.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(g); };
const H = { dogMedium:[.55,.85], dogLarge:[.65,.98], dogSmall:[.28,.55], dogHound:[.58,.95], dogShepherd:[.6,1.0], dogTerrier:[.3,.60],
  cat:[.24,.62], horseDraft:[1.6,2.3], horseRiding:[1.55,2.25], cow:[1.35,1.85],
  pig:[.8,1.15], chicken:[.32,.55], rooster:[.4,.80], deer:[1.0,1.9],
  raccoon:[.3,.68], squirrel:[.18,.45], canadaGoose:[.7,1.05], duck:[.3,.55],
  gull:[.32,.55], heron:[1.0,1.45], eagle:[.65,1.05], songbird:[.14,.3],
  beaver:[.35,.65] };
for (const k of keys) {
  const g = A.builders[k]({ seed: k + '1', year: 1900 });
  check(k + ' is Group', g.isGroup);
  let meshes = 0; const names = new Set();
  g.traverse(o => { if (o.isMesh) meshes++; if (o.name) names.add(o.name); });
  check(k + ' meshes 8..90', meshes >= 8 && meshes <= 90, String(meshes));
  check(k + ' idle metadata', !!g.userData.idle && g.userData.idle.pivots.length >= 2);
  for (const p of g.userData.idle.pivots)
    check(k + ' pivot ' + p, names.has(p));
  const b = bbox(g), h = b.max.y - Math.min(0, b.min.y);
  if (k === 'fishSchool') {
    check('fish below surface origin', b.max.y <= 0.02 && b.min.y < -0.3,
      b.min.y.toFixed(2) + '..' + b.max.y.toFixed(2));
  } else {
    check(k + ' ground y~0', b.min.y > -0.06 && b.min.y < 0.09, b.min.y.toFixed(3));
    check(k + ' height realistic', b.max.y >= H[k][0] && b.max.y <= H[k][1],
      b.max.y.toFixed(2) + 'm');
  }
  /* animateIdle moves head/tail, stays finite */
  const head = g.getObjectByName('head');
  if (head) { const r0 = head.rotation.x; A.animateIdle(g, 0.37, 1.3);
    check(k + ' animateIdle finite', Number.isFinite(head.rotation.x) &&
      Number.isFinite(head.rotation.y)); }
}
/* poses */
for (const [k, pose] of [['canadaGoose','fly'],['duck','swim'],['gull','fly'],
    ['eagle','fly'],['heron','fly'],['songbird','fly']]) {
  const g = A.builders[k]({ pose, seed: 'p' });
  const b = bbox(g);
  check(k + ' ' + pose + ' pose', g.userData.pose === pose);
  if (pose === 'fly') check(k + ' fly wingspan wide', (b.max.x - b.min.x) > 0.3,
    (b.max.x - b.min.x).toFixed(2));
  A.animateIdle(g, 0.2, 0);
  check(k + ' fly flap finite', Number.isFinite(g.getObjectByName('wingL').rotation.z));
}
check('eagle span ~2m', (() => { const b = bbox(A.builders.eagle({pose:'fly'}));
  return (b.max.x - b.min.x) > 1.7 && (b.max.x - b.min.x) < 2.4; })());
/* variants */
check('deer buck antlers taller', bbox(A.builders.deer({antlers:true})).max.y >
  bbox(A.builders.deer({antlers:false})).max.y + 0.15);
check('draft harness 1900', A.builders.horseDraft({year:1900}).userData.harness === true);
check('draft no harness default 2026', A.builders.horseDraft({year:2026}).userData.harness === false);
check('riding saddle', A.builders.horseRiding({}).userData.saddle === true);
check('songbird variants', ['robin','cardinal','bluejay','sparrow'].every(v =>
  A.builders.songbird({variant:v}).userData.variant === v));
check('deterministic coat', (() => {
  const c = g => { let s=''; g.traverse(o=>{ if(o.isMesh) s+=o.material.color.getHexString(); }); return s; };
  return c(A.builders.dogMedium({seed:'x'})) === c(A.builders.dogMedium({seed:'x'})); })());

/* era presence */
const P = A.eraPresence;
check('horse common street 1900', P(1900,'street').horseDraft > 0.8, String(P(1900,'street').horseDraft));
check('horse rare street 2026', (P(2026,'street').horseDraft || 0) < 0.05);
check('horse rural 2026 > street', (P(2026,'rural').horseRiding||0) > (P(2026,'street').horseRiding||0));
check('deer scarce 1900 woods', P(1900,'woods').deer < 0.15, String(P(1900,'woods').deer));
check('deer modern suburbs high', P(2026,'suburban').deer > 0.6, String(P(2026,'suburban').deer));
check('deer 1900 suburb ~0', (P(1900,'suburban').deer||0) < 0.05);
check('cow farm 1880 high, downtown 2026 ~0',
  P(1880,'farm').cow > 0.8 && (P(2026,'downtown').cow||0) < 0.02);
check('chicken backyard revival', P(2026,'residential').chicken > P(1970,'residential').chicken);
check('beaver 1850 river high, 1900 low, 2026 back',
  P(1850,'river').beaver > 0.7 && P(1900,'river').beaver < 0.1 && P(2026,'river').beaver > 0.4);
check('eagle trough 1965, recovery 2026',
  P(1965,'waterfront').eagle < 0.1 && P(2026,'waterfront').eagle > 0.45);
check('goose park modern >> 1950', P(2026,'park').canadaGoose > 3 * P(1950,'park').canadaGoose);
check('gull waterfront all eras', [1850,1950,2026].every(y => P(y,'waterfront').gull > 0.7));
check('fish river not street', P(2026,'river').fishSchool > 0.7 && !P(2026,'street').fishSchool);
check('squirrel park modern', P(2026,'park').squirrel > 0.85);
check('weights in 0..1', [1850,1900,1950,2026].every(y =>
  A.habitats.every(h => Object.values(P(y,h)).every(w => w > 0 && w <= 1))));
check('habitat alias yard=lake', P(2026,'yard').dogMedium === P(2026,'residential').dogMedium &&
  P(2026,'lake').gull === P(2026,'waterfront').gull);
console.log('sample 1900 street', JSON.stringify(P(1900,'street')));
console.log('sample 2026 suburban', JSON.stringify(P(2026,'suburban')));
console.log('sample 1850 river', JSON.stringify(P(1850,'river')));

/* ABSOLUTE exclusion */
check('exclusion documented', A.exclusions.length === 1 &&
  /1515 Griswold/.test(A.exclusions[0].address) &&
  /golden retriever/i.test(A.exclusions[0].species));
for (const d of ['dogMedium','dogLarge','dogSmall','dogHound','dogShepherd','dogTerrier'])
  check('no ' + d + ' at 1515 Griswold', A.placementAllowed('1515 Griswold St', d) === false);
check('cat allowed at 1515 (rule is dogs)', A.placementAllowed('1515 Griswold St','cat') === true);
check('dog allowed elsewhere', A.placementAllowed('1517 Griswold St','dogLarge') === true);

console.log(fail ? `SELFTEST FAIL ${fail}` : 'SELFTEST ALL PASS');
process.exit(fail ? 1 : 0);
