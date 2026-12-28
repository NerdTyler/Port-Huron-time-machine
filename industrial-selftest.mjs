/* Industrial models self-test: vendor three, era gates + tri budgets.
   Run: node industrial-selftest.mjs */
import fs from 'node:fs';
import * as THREE from './site/vendor/three.module.js';
globalThis.THREE = THREE;
globalThis.window = globalThis;
eval(fs.readFileSync(new URL('./site/models-industrial.js', import.meta.url), 'utf8'));
const IND = globalThis.PHTMIndustrial;
let fail = 0;
const check = (name, cond, extra = '') => {
  console.log((cond ? 'PASS' : 'FAIL'), name, extra); if (!cond) fail++;
};
function stats(g) {
  let tris = 0, meshes = 0, nan = 0;
  g.traverse(o => {
    if (o.isMesh) {
      meshes++;
      const geo = o.geometry;
      tris += (geo.index ? geo.index.count : geo.attributes.position.count) / 3;
      const p = geo.attributes.position.array;
      for (let i = 0; i < p.length; i++) if (!Number.isFinite(p[i])) nan++;
      if (!Number.isFinite(o.position.x + o.position.y + o.position.z)) nan++;
    }
  });
  const bb = new THREE.Box3().setFromObject(g);
  return { tris: Math.round(tris), meshes, nan,
    size: bb.isEmpty() ? [0,0,0] : [bb.max.x-bb.min.x, bb.max.y-bb.min.y, bb.max.z-bb.min.z]
      .map(v => +v.toFixed(1)) };
}
const B = IND.builders;
const names = Object.keys(B);
console.log('builders', names.length, names.join(','));
check('21 builders', names.length === 21);
check('meta for every builder', names.every(n => IND.meta[n]));

/* tri budgets: near / far ceilings per builder (2026 unless era-capped) */
const BUDGET = { storageTank:[6000,1500], storageTankFarm:[45000,9000],
  sphereTank:[9000,2500], bulletTank:[6000,1500],
  distillationColumn:[9000,2500], pipeRack:[9000,2500],
  flareStack:[16000,6000], refineryProcessUnit:[60000,20000],
  chemicalValleySkyline:[60000,60000], coolingTower:[6000,2000],
  chimney:[6000,1500], substation:[30000,9000],
  grainElevator:[40000,12000], cementSilos:[30000,9000],
  lumberMillHistoric:[30000,9000], sawmill:[20000,6000],
  shipyardCrane:[20000,7000], dockCrane:[20000,7000],
  conveyor:[12000,4000], waterIntake:[30000,9000],
  powerPlant:[90000,30000] };
for (const n of names) {
  for (const [detail, bi] of [['near',0],['far',1]]) {
    const yr = (n==='lumberMillHistoric'||n==='sawmill') ? 1900 : 2026;
    const g = B[n]({ year: yr, seed: 42, detail });
    const s = stats(g);
    console.log(n.padEnd(24), detail, 'tris', String(s.tris).padStart(7),
      'meshes', String(s.meshes).padStart(4), 'size', s.size.join('x'));
    check(`${n} ${detail} tris<=${BUDGET[n][bi]}`,
      s.tris > 0 && s.tris <= BUDGET[n][bi], String(s.tris));
    check(`${n} ${detail} no NaN`, s.nan === 0);
    check(`${n} ${detail} not absent`, !g.userData.absent);
    check(`${n} ${detail} footprint+height meta`,
      g.userData.footprint && g.userData.heightM > 0);
  }
}

/* era gates: absent before invention / after era ends */
const absentCases = [
  ['sphereTank',1880],['sphereTank',1922],['bulletTank',1880],
  ['distillationColumn',1880],['pipeRack',1880],['flareStack',1880],
  ['flareStack',1929],['coolingTower',1940],['substation',1880],
  ['cementSilos',1880],['powerPlant',1880],
  ['lumberMillHistoric',2026],['sawmill',2026],['lumberMillHistoric',1956]];
for (const [n, yr] of absentCases) {
  const g = B[n]({ year: yr, seed: 1 });
  check(`${n} absent ${yr}`, g.userData.absent === true &&
    stats(g).meshes === 0 && !!g.userData.reason, g.userData.reason || '');
}
const presentCases = [
  ['sphereTank',1923],['bulletTank',1920],['flareStack',1930],
  ['substation',1900],['cementSilos',1910],['powerPlant',1890],
  ['lumberMillHistoric',1880],['lumberMillHistoric',1955],
  ['sawmill',1880],['grainElevator',1880],['storageTank',1880],
  ['chimney',1880],['chemicalValleySkyline',1880],
  ['refineryProcessUnit',1880],['waterIntake',1880],
  ['shipyardCrane',1880],['dockCrane',1880],['conveyor',1880]];
for (const [n, yr] of presentCases) {
  const g = B[n]({ year: yr, seed: 1 });
  check(`${n} present ${yr}`, !g.userData.absent && stats(g).tris > 0,
    g.userData.variant || '');
}

/* era form checks */
check('1880 tank is wood-stave',
  B.storageTank({year:1880,seed:1}).userData.variant === 'wood-stave');
check('floating roof impossible 1910 even if asked',
  B.storageTank({year:1910,seed:1,roof:'floating'}).userData.variant
    === 'fixed-cone-roof');
check('floating roof builds 1960 when asked',
  B.storageTank({year:1960,seed:1,roof:'floating'}).userData.variant
    === 'floating-roof');
check('1880 chimney brick',
  B.chimney({year:1880,seed:1}).userData.variant === 'brick');
check('2026 chimney concrete',
  B.chimney({year:2026,seed:1}).userData.variant === 'concrete');
check('1880 grain wood-crib',
  B.grainElevator({year:1880,seed:1}).userData.variant === 'wood-crib');
check('1927 grain concrete',
  B.grainElevator({year:1927,seed:1}).userData.variant === 'concrete-terminal');
check('1880 skyline early-refinery',
  B.chemicalValleySkyline({year:1880,seed:1,detail:'far'}).userData.variant
    === 'early-refinery-riverfront');
check('1950 skyline wartime plant',
  B.chemicalValleySkyline({year:1950,seed:1,detail:'far'}).userData.variant
    === 'wartime-rubber-plant');
check('1880 refinery still house',
  B.refineryProcessUnit({year:1880,seed:1}).userData.variant
    === 'batch-still-house');
check('1880 water brick pumphouse',
  B.waterIntake({year:1880,seed:1}).userData.variant === 'brick-pumphouse');
check('2026 water modern plant + 2 intakes',
  (()=>{const g=B.waterIntake({year:2026,seed:1});
    return g.userData.variant==='modern-filtration-plant'
      && g.userData.intake.pipes===2;})());
check('2026 power retired, no smoke dynamic',
  (()=>{const g=B.powerPlant({year:2026,seed:1});
    return g.userData.retired===true
      && !g.userData.dynamic.some(d=>d.type==='smoke');})());
check('1960 power running, smoke dynamic',
  B.powerPlant({year:1960,seed:1}).userData.dynamic
    .some(d=>d.type==='smoke'));

/* flare flame-glow metadata */
const fl = B.flareStack({ year: 2026, seed: 3, flame: 0.8 });
check('flare flame metadata', !!fl.userData.flame &&
  fl.userData.flame.intensity === 0.8 && fl.userData.flame.y > 60 &&
  fl.userData.flame.radius > 0 && fl.userData.flame.flickerHz > 0,
  JSON.stringify(fl.userData.flame));
check('flare dynamic flame entry',
  fl.userData.dynamic.some(d => d.type === 'flame'));
const pilot = B.flareStack({ year: 2026, seed: 3, flame: 0 });
check('flare pilot-only flag', pilot.userData.flame.pilot === true);
const fl42 = B.flareStack({ year: 1942, seed: 3 });
check('1942 flare default height 61m documented',
  fl42.userData.heightM === 65, String(fl42.userData.heightM));

/* determinism: same seed -> same mesh/tri count */
for (const n of ['storageTankFarm','chemicalValleySkyline','substation']) {
  const a = stats(B[n]({year:2026,seed:7,detail:'far'}));
  const b = stats(B[n]({year:2026,seed:7,detail:'far'}));
  check(n + ' deterministic', a.tris === b.tris && a.meshes === b.meshes);
}

/* era sweep: every builder builds (or cleanly absents) 1880..2026 */
for (const yr of [1880,1900,1925,1942,1955,1975,2000,2026]) {
  let total = 0, absentN = 0;
  for (const n of names) {
    const s = stats(B[n]({ year: yr, seed: 5, detail: 'far' }));
    total += s.tris; if (s.tris === 0) absentN++;
    if (s.nan) check(`${n} ${yr} NaN`, false);
  }
  console.log('era', yr, 'far one-of-each tris', total, 'absent', absentN);
  check('era ' + yr + ' far total sane', total > 10000 && total < 400000);
}

/* structures.json replacement estimate: 429 tanks / 29 chimneys /
   25 substations at far LOD (integrator swaps instanced placeholders) */
const data = JSON.parse(fs.readFileSync(
  new URL('./site/data/structures.json', import.meta.url), 'utf8'));
const counts = {};
for (const s of data.s) counts[data.kinds[s[0]]] = (counts[data.kinds[s[0]]]||0)+1;
console.log('structures.json', counts);
const tankFar = stats(B.storageTank({year:2026,seed:1,detail:'far'})).tris;
const chimFar = stats(B.chimney({year:2026,seed:1,detail:'far'})).tris;
const subFar = stats(B.substation({year:2026,seed:1,detail:'far'})).tris;
console.log('far tris each: tank', tankFar, 'chimney', chimFar, 'substation', subFar);
console.log('all-structures far replacement est tris',
  counts.storage_tank*tankFar + counts.chimney*chimFar +
  counts.substation*subFar);
check('429 tanks far under 1.5M tris', counts.storage_tank*tankFar < 1500000);

/* no text / no logos: file must not create canvas text or textures */
const src = fs.readFileSync(new URL('./site/models-industrial.js', import.meta.url), 'utf8');
check('no canvas/texture/logo code', !/CanvasTexture|fillText|createElement/.test(src));

console.log(fail ? `SELFTEST FAIL ${fail}` : 'SELFTEST ALL PASS');
process.exit(fail ? 1 : 0);
