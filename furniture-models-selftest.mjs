// Node gate for site/models-street-furniture.js (category 2/10).
// Every builder x era x side builds finite geometry within tri budget;
// merged/parts geometry separates solid/lens/glow/glass/text for
// instancing; eraFor boundaries match research-models-furniture.md.
import { readFileSync } from 'fs';
import vm from 'vm';
import * as THREE from './site/vendor/three.module.js';

vm.runInThisContext(readFileSync(new URL('./site/models-street-furniture.js', import.meta.url), 'utf8'));
const F = globalThis.PHTMFurniture;
let fail = 0;
const ok = (cond, msg) => { if (!cond) { fail++; console.log('FAIL', msg); } };

const names = Object.keys(F.builders);
console.log('builders:', names.length, names.join(', '));
ok(names.length >= 24, 'builder count');

// every builder, several eras, both sides: finite bbox, tri budget
for (const name of names) {
  for (const year of [1875, 1910, 1935, 1965, 1995, 2026]) {
    for (const side of ['US', 'CA']) {
      const g = F.builders[name](THREE, { year, side, names: ['HURON AVE', 'PINE ST'] });
      ok(g && g.isGroup, `${name} ${year} ${side} group`);
      const s = F.stats(THREE, name, { year, side, names: ['HURON AVE', 'PINE ST'] });
      if (!s.absent) {
        ok(s.tris > 0 && s.tris < 2600, `${name} ${year} ${side} tris ${s.tris}`);
        ok(s.size.every(v => isFinite(v) && v >= 0), `${name} ${year} ${side} size ${s.size}`);
        ok(s.size[1] > 0.3, `${name} ${year} ${side} height ${s.size[1]}`);
      }
    }
  }
}

// eraFor boundaries (documented dates)
const eraCases = [
  ['streetLamp', 1850, null], ['streetLamp', 1880, 'gasLamp'],
  ['streetLamp', 1900, 'arcLamp'], ['streetLamp', 1930, 'acornLamp'],
  ['streetLamp', 1980, 'cobraHeadLamp'], ['streetLamp', 2026, 'ledLamp'],
  ['signalHead', 1900, null], ['signalHead', 1915, 'semaphoreSignal'],
  ['signalHead', 1930, 'fourWaySignal'], ['signalHead', 2026, 'modernSignal'],
  ['stopSign', 1910, null], ['stopSign', 1930, 'yellow-octagon'],
  ['stopSign', 1953, 'yellow-octagon'], ['stopSign', 1954, 'red-octagon'],
  ['yieldSign', 1949, null], ['yieldSign', 1960, 'yellow-triangle'],
  ['yieldSign', 1971, 'red-white-triangle'],
  ['pedSignal', 1940, null], ['pedSignal', 1955, 'word-wait'],
  ['pedSignal', 1970, 'word-dont-walk'], ['pedSignal', 1995, 'symbol'],
  ['pedSignal', 2026, 'symbol-countdown'],
  ['parkingMeter', 1934, null], ['parkingMeter', 1935, 'manual-dial'],
  ['mailbox', 1930, 'olive-drab'], ['mailbox', 1960, 'red-white-blue'],
  ['mailbox', 2026, 'usps-blue'],
  ['fireCallBox', 1920, 'fire-alarm-box'], ['fireCallBox', 2026, null],
  ['policeCallBox', 1920, 'police-telephone-box'], ['policeCallBox', 2026, null],
  ['bikeRack', 1940, null], ['newspaperBox', 1940, null],
  ['busStop', 1910, 'streetcar-stop'], ['busStop', 2026, 'shelter-era'],
];
for (const [n, y, want] of eraCases)
  ok(F.eraFor(n, y) === want, `eraFor ${n} ${y} = ${F.eraFor(n, y)} want ${want}`);
ok(F.eraFor('mailbox', 1930, 'CA') === 'canada-red', 'CA mailbox red 1930');
ok(F.eraFor('mailbox', 2026, 'east') === 'canada-post-red', 'CA mailbox red 2026');

// dispatch absence is an empty flagged group, not a crash
for (const [n, y] of [['streetLamp', 1850], ['signalHead', 1900]]) {
  const g = F.builders[n](THREE, { year: y });
  ok(g.userData.absent === true && g.children.length === 0, `${n} ${y} absent`);
}

// side differences: mailbox variant, CA speed metric, CA signal housing
ok(F.builders.mailbox(THREE, { year: 2026, side: 'CA' }).userData.variant === 'canada-post-red', 'mailbox CA variant');
ok(F.builders.speedSign(THREE, { year: 1976, side: 'CA' }).userData.unit === 'mph', 'CA speed mph 1976');
ok(F.builders.speedSign(THREE, { year: 1978, side: 'CA' }).userData.unit === 'km/h', 'CA speed km/h 1978');
ok(F.builders.speedSign(THREE, { year: 2026, side: 'US' }).userData.unit === 'mph', 'US speed mph');

// parts separation for instancing
const sig = F.partsGeometry(THREE, 'modernSignal', { year: 2026, side: 'US', mast: true });
for (const k of ['solid', 'lens-red', 'lens-amber', 'lens-green'])
  ok(sig[k] && sig[k].attributes.position.count > 0, `modernSignal part ${k}`);
ok(sig.solid.attributes.color.count === sig.solid.attributes.position.count, 'solid vertex colours');
const lamp = F.partsGeometry(THREE, 'cobraHeadLamp', { year: 1980, lod: 0 });
ok(lamp.solid && lamp.glow, 'cobra solid+glow parts');
ok(lamp.tris < 400, `cobra lod0 tris ${lamp.tris} (9000-lamp budget)`);
const blade = F.partsGeometry(THREE, 'bladeSign', { year: 2026, side: 'CA', names: ['CHRISTINA ST', 'EXMOUTH ST'] });
ok(blade.textPlanes.length === 4, `blade textPlanes ${blade.textPlanes.length} (2 blades x 2 faces)`);
ok(blade.textPlanes[0].text === 'CHRISTINA ST', 'blade text record');
const merged = F.mergedGeometry(THREE, 'stopSign', { year: 2026 });
ok(merged && merged.attributes.position.count % 3 === 0, 'merged stop geometry');
const mergedMulti = F.mergedGeometry(THREE, 'modernSignal', { year: 2026, include: ['solid', 'lens-red'] });
const sigPole = F.partsGeometry(THREE, 'modernSignal', { year: 2026 });
ok(mergedMulti.attributes.position.count ===
   sigPole.solid.attributes.position.count + sigPole['lens-red'].attributes.position.count,
   'merged include parts');
// merged from a built group also works
const grpMerged = F.mergedGeometry(THREE, F.builders.hydrant(THREE, { year: 2026 }));
ok(grpMerged && grpMerged.attributes.position.count > 0, 'merged from group');

// determinism
const a = F.stats(THREE, 'fourWaySignal', { year: 1930 });
const b = F.stats(THREE, 'fourWaySignal', { year: 1930 });
ok(a.tris === b.tris && a.meshes === b.meshes, 'deterministic build');

// report table: modern US + era exemplars, standard and lod0
console.log('\nname year side variant meshes tris solidTris text size(m)');
for (const name of names) {
  const s = F.stats(THREE, name, { year: 2026, side: 'US', names: ['HURON AVE', 'PINE ST'] });
  console.log(name, 2026, 'US', s.variant, s.meshes, s.tris,
    s.partTris.solid || 0, s.textPlanes, s.size.join('x'));
}
console.log('\nera exemplars / lod0 mass types:');
for (const [name, opts] of [
  ['gasLamp', { year: 1880 }], ['arcLamp', { year: 1900 }],
  ['acornLamp', { year: 1930 }], ['cobraHeadLamp', { year: 1980, lod: 0 }],
  ['ledLamp', { year: 2026, lod: 0 }], ['semaphoreSignal', { year: 1915 }],
  ['fourWaySignal', { year: 1930 }], ['modernSignal', { year: 2026, mast: true }],
  ['stopSign', { year: 1930, lod: 0 }], ['bladeSign', { year: 2026, lod: 0, names: ['HURON AVE', 'PINE ST'] }],
  ['mailbox', { year: 1930 }], ['mailbox', { year: 2026, side: 'CA' }],
  ['fireCallBox', { year: 1920 }], ['parkingMeter', { year: 1940 }],
  ['busStop', { year: 2026, shelter: true }],
]) {
  const s = F.stats(THREE, name, opts);
  console.log(name, JSON.stringify(opts), s.variant, 'meshes', s.meshes,
    'tris', s.tris, 'parts', JSON.stringify(s.partTris), 'text', s.textPlanes, 'size', s.size.join('x'));
}

console.log(fail ? `\nSELFTEST FAIL (${fail})` : '\nSELFTEST PASS');
process.exit(fail ? 1 : 0);
