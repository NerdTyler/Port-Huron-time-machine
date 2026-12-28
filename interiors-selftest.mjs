/* Node stub test for site/interiors.js — no browser, fake THREE.
 * Run: node interiors-selftest.mjs   (from port-huron-diorama/)
 * Prints room/item lists (basement included) for a Foursquare built 1913
 * viewed in 1913 / 1950 / 2026, a style-persistence (keeper) home, and an
 * aggregate-neighborhood-weighted variant. Asserts tri budget + helpers. */
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);

globalThis.THREE = {
  Group: class { constructor() { this.children = []; this.userData = {}; }
    add(m) { this.children.push(m); m.parent = this; }
    remove(m) { this.children = this.children.filter(c => c !== m); } },
  Mesh: class { constructor(g, m) { this.geometry = g; this.material = m; } },
  BufferGeometry: class { setAttribute() {} setIndex(i) { this.idx = i; }
    dispose() { this.disposed = true; } },
  Float32BufferAttribute: class {},
  MeshLambertMaterial: class { constructor(o) { Object.assign(this, o); }
    dispose() { this.disposed = true; } },
  DoubleSide: 2
};
const I = require('./site/interiors.js');
let failures = 0;
function check(name, cond) {
  console.log((cond ? 'PASS' : 'FAIL') + ' ' + name);
  if (!cond) failures++;
}
function show(title, opts) {
  const g = I.buildInterior(opts), u = g.userData;
  console.log('\n=== ' + title + ' ===');
  console.log(u.label);
  console.log(u.basis);
  console.log('styleYear=' + u.styleYear + ' systemsYear=' + u.systemsYear +
    ' profile=' + u.profile.type + '/' + u.profile.remodelIntervalYears + 'yr' +
    ' tris=' + u.triCount + ' materials=' + u.materialCount +
    ' meshes=' + g.children.length);
  for (const r of u.rooms)
    console.log(' [' + (r.level < 0 ? 'basement' : r.level > 0 ? 'upper' : 'main') +
      '] ' + r.label + ': ' + (r.items.join('; ') || '(empty)'));
  check(title + ' under 8000 tris', u.triCount < 8000);
  check(title + ' has basement room', u.rooms.some(r => r.level < 0));
  check(title + ' basis labels estimated', /Confidence: estimated/.test(u.basis));
  return g;
}

const four = { archetype: 'foursquare', yearBuilt: 1913, seed: 1515,
  footprint: { w: 10.0, d: 12.4 }, stories: 2 };
show('Foursquare 1913 @ 1913', { ...four, eraYear: 1913 });
show('Foursquare 1913 @ 1950', { ...four, eraYear: 1950 });
const g2026 = show('Foursquare 1913 @ 2026', { ...four, eraYear: 2026 });

/* Style persistence: keeper household, same house type, viewed 1960 —
 * decor still c.1913 while systems (fridge/TV era) have moved on. */
let keeperSeed = null;
for (let s = 1; s < 500 && keeperSeed === null; s++)
  if (I.householdProfile(s).type === 'keeper') keeperSeed = s;
const keeper = show('Persistence example: keeper home @ 1960 (seed ' + keeperSeed + ')',
  { ...four, seed: keeperSeed, eraYear: 1960 });
check('keeper style lags era by >=30yr in 1960',
  1960 - keeper.userData.styleYear >= 30);
check('effectiveStyleYear exported + monotonic',
  I.effectiveStyleYear(keeperSeed, 2026, 1913) >=
  I.effectiveStyleYear(keeperSeed, 1960, 1913));

/* Aggregate neighborhood weighting + guardrail: non-whitelist fields
 * (voter/name) must be ignored by construction. */
const agg = show('Aggregate-weighted variant @ 1950 (lower-income, renter, larger, older)',
  { ...four, eraYear: 1950, neighborhoodProfile: {
      incomeTier: 'low', tenure: 'renter', householdSize: 5.6,
      ageStructure: 'older', occupationMix: { manual: 0.7 },
      voterParty: 'MUST-NOT-APPEAR', name: 'MUST-NOT-APPEAR' } });
check('guardrail: voter/name fields never reach basis/label',
  !/MUST-NOT-APPEAR/.test(agg.userData.basis + agg.userData.label));
check('aggregate basis names aggregate inputs',
  /neighborhood aggregate/.test(agg.userData.basis));

/* Enter/exit + collision helpers */
const state = I.createEnterState();
const entered = I.enterInterior(state, { id: 'test-house' }, g2026,
  { x: 1, y: 2, z: 3 });
check('enterInterior teleports to spawn', entered.action === 'teleport' &&
  entered.toLocal.z > 0 && state.inside === true);
const clamped = I.clampToInterior(g2026, { x: 999, y: 0, z: 999 });
check('clampToInterior clamps to bounds',
  clamped.x <= g2026.userData.bounds.x1 && clamped.z <= g2026.userData.bounds.z1);
const baseY = I.floorYAt(g2026, 0, 6, -2.1);
check('floorYAt finds basement floor', baseY < -1.5);
const exited = I.exitInterior(state);
check('exitInterior returns returnPose', exited.to.x === 1 && state.inside === false);
check('doorAnchor prompt', I.doorAnchor(g2026).key === 'E');

/* Tri budget sweep across archetypes/eras */
let worst = 0, worstKey = '';
for (const arch of I.ARCHETYPES)
  for (const era of [1900, 1935, 1950, 1970, 2026])
    for (const seed of [1, 1515, 777]) {
      const built = arch === 'ranch' ? 1955 : arch === 'cape' ? 1940 :
        arch === 'modern' ? 1995 : arch === 'bungalow' ? 1920 :
        arch === 'split' ? 1965 : 1913;
      const d = I.describeInterior({ archetype: arch, yearBuilt: built,
        eraYear: Math.max(era, built), seed });
      if (d.triCount > worst) { worst = d.triCount; worstKey = arch + '@' + Math.max(era, built); }
    }
console.log('\nWorst tri count in sweep: ' + worst + ' (' + worstKey + ')');
check('sweep under 8000 tris', worst < 8000);

console.log(failures ? '\n' + failures + ' FAILURES' : '\nALL PASS');
process.exit(failures ? 1 : 0);
