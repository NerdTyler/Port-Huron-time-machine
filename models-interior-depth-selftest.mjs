/* Interior-depth furniture sets self-test: vendor three, no DOM needed.
   Run: node models-interior-depth-selftest.mjs */
import fs from 'node:fs';
import * as THREE from './site/vendor/three.module.js';

globalThis.THREE = THREE;
const src = fs.readFileSync(new URL('./site/models-interior-depth.js', import.meta.url), 'utf8');
eval(src);
const ID = globalThis.PHTMInteriorDepth;

let fail = 0;
const check = (name, cond, extra = '') => {
  console.log((cond ? 'PASS' : 'FAIL'), name, extra); if (!cond) fail++;
};

/* API surface */
check('api present', !!ID && typeof ID.roomSet === 'function' && typeof ID.describe === 'function');
check('10 rooms', ID.ROOMS.length === 10, ID.ROOMS.join(','));
check('5 eras', ID.ERAS.join() === '1890,1920,1950,1970,2026');
const canonical = Object.keys(ID.sets).filter(k => !k.startsWith('living_'));
check('50 canonical sets room_era', canonical.length === 50, String(canonical.length));
check('living alias = parlor', ID.sets.living_1950 === ID.sets.parlor_1950);

/* every set x every style: builds, tri budget, floor y=0, sane bounds */
const BUDGET = 6000;
let worst = { key: '', tris: 0 }, totalTris = 0, builds = 0;
for (const room of ID.ROOMS) {
  const row = [];
  for (const era of ID.ERAS) {
    for (const style of ID.STYLES) {
      const g = ID.sets[`${room}_${era}`](style);
      const u = g.userData;
      builds++; totalTris += u.triCount;
      if (u.triCount > worst.tris) worst = { key: `${room}_${era}/${style}`, tris: u.triCount };
      check(`${room}_${era}/${style} group+meta`,
        g.isGroup && u.room === room && u.era === era && u.style === style && u.estimated);
      check(`${room}_${era}/${style} tri budget`, u.triCount > 200 && u.triCount < BUDGET,
        String(u.triCount));
      check(`${room}_${era}/${style} floor y=0`,
        u.bounds.y0 >= -0.02 && u.bounds.y0 < 0.05, u.bounds.y0.toFixed(3));
      check(`${room}_${era}/${style} bounds sane`,
        u.bounds.x1 - u.bounds.x0 < 8 && u.bounds.z1 - u.bounds.z0 < 7 && u.bounds.y1 < 3.6,
        `${(u.bounds.x1 - u.bounds.x0).toFixed(1)}x${(u.bounds.z1 - u.bounds.z0).toFixed(1)}x${u.bounds.y1.toFixed(1)}`);
      check(`${room}_${era}/${style} items labeled`, u.items.length >= 3 &&
        u.items.every(i => i.id && i.label), String(u.items.length));
      check(`${room}_${era}/${style} meshes merged`, g.children.length === u.materialCount &&
        g.children.length < 60, String(g.children.length));
      /* geometry really present + finite */
      let verts = 0, finite = true;
      for (const m of g.children) {
        const p = m.geometry.getAttribute('position');
        verts += p.count;
        for (let i = 0; i < p.count; i += 97)
          if (!isFinite(p.getX(i)) || !isFinite(p.getY(i)) || !isFinite(p.getZ(i))) finite = false;
      }
      check(`${room}_${era}/${style} geometry finite`, finite && verts > 300, String(verts));
      ID.disposeSet(g);
      if (style === 'updater') row.push(`${era}:${u.triCount}`);
    }
  }
  console.log(room.padEnd(9), row.join('  '));
}
console.log(`builds ${builds}, avg tris ${Math.round(totalTris / builds)}, worst ${worst.key} ${worst.tris}`);
check('worst set under budget', worst.tris < BUDGET, `${worst.key} ${worst.tris}`);

/* style persistence semantics */
const ids = (room, year, style) => ID.describe(room, year, style).items.map(i => i.id);
const labels = (room, year, style) => ID.describe(room, year, style).items.map(i => i.label).join(' | ');
const k1970 = ID.describe('parlor', 1970, 'keeper');
check('keeper 1970 form lags ~35y', k1970.formYear === 1935, String(k1970.formYear));
check('keeper systems lag less', k1970.systemsYear === 1958, String(k1970.systemsYear));
check('updater era-true', ID.describe('parlor', 1970, 'updater').formYear === 1968);
check('gradual mid lag', ID.describe('parlor', 1970, 'gradual').formYear === 1956);
check('keeper 1970 parlor has TV (systems ahead of style)',
  ids('parlor', 1970, 'keeper').includes('tv'));
check('keeper 2026 basement keeps rec room + canning',
  ids('basement', 2026, 'keeper').includes('rec-room') &&
  ids('basement', 2026, 'keeper').includes('canning'));
check('updater 2026 basement no canning', !ids('basement', 2026, 'updater').includes('canning'));

/* era systems: icebox->fridge, wood stove->range, outhouse->clawfoot->modern */
check('1890 kitchen icebox + wood range + pump',
  ids('kitchen', 1890).includes('icebox') &&
  /wood\/coal/.test(labels('kitchen', 1890)) && /pump/.test(labels('kitchen', 1890)));
check('1920 kitchen still icebox, gas range',
  ids('kitchen', 1920).includes('icebox') && /gas range/.test(labels('kitchen', 1920)));
check('1950 kitchen fridge, no icebox',
  ids('kitchen', 1950).includes('fridge') && !ids('kitchen', 1950).includes('icebox'));
check('keeper 1950 kitchen fridge + Hoosier (persistence exhibit)',
  ids('kitchen', 1950, 'keeper').includes('fridge') &&
  ids('kitchen', 1950, 'keeper').includes('hoosier'));
check('2026 kitchen stainless + island',
  /stainless/.test(labels('kitchen', 2026)) && ids('kitchen', 2026).includes('island'));
const bath1890 = ID.describe('bathroom', 1890);
check('1890 bathroom = washstand + privy note, no tub',
  ids('bathroom', 1890).includes('washstand') && !ids('bathroom', 1890).includes('tub') &&
  /privy\/outhouse/.test(bath1890.note || ''));
check('1920 bathroom clawfoot + high tank',
  /clawfoot/.test(labels('bathroom', 1920)) && /high-tank/.test(labels('bathroom', 1920)));
check('keeper 1920 bathroom still washstand (sys 1908)',
  ids('bathroom', 1920, 'keeper').includes('washstand'));
check('1970 bathroom vanity + colored suite note',
  ids('bathroom', 1970).includes('vanity') &&
  /[Cc]olored suite/.test(ID.describe('bathroom', 1970).note || ''));
check('2026 bathroom glass screen', /glass screen/.test(labels('bathroom', 2026)));

/* basement / institutional era tells */
check('1890 basement cistern + barrels, no furnace',
  ids('basement', 1890).includes('cistern') && !ids('basement', 1890).includes('furnace'));
check('1920 basement octopus + full coal bin',
  /octopus/.test(labels('basement', 1920)) && /full/.test(labels('basement', 1920)));
check('1950 basement empty coal remnant, freezer not yet (1952+ timeline)',
  /empty coal/.test(labels('basement', 1950)) && !ids('basement', 1950).includes('freezer'));
check('1970 basement chest freezer', ids('basement', 1970).includes('freezer'));
check('1970 basement rec room + washer/dryer',
  ids('basement', 1970).includes('rec-room') && /washer and dryer/.test(labels('basement', 1970)));
check('1890 office rolltop + safe', ids('office', 1890).includes('safe') &&
  /rolltop/.test(labels('office', 1890)));
check('2026 office monitors', ids('office', 2026).includes('monitors'));
check('1890 store counter + register, no checkout lane',
  ids('store', 1890).includes('counter') && !ids('store', 1890).includes('checkout'));
check('2026 store checkout + self-checkout',
  ids('store', 2026).includes('checkout') && ids('store', 2026).includes('self-checkout'));
check('1890 school double desks + stove',
  /double desks/.test(labels('school', 1890)) && ids('school', 1890).includes('stove'));
check('2026 school whiteboard + tables',
  /whiteboard/.test(labels('school', 2026)) && ids('school', 2026).includes('tables'));
check('1890 church pews + cross', ids('church', 1890).includes('pews') &&
  ids('church', 1890).includes('cross'));
check('2026 church chairs + screen', ids('church', 2026).includes('chairs') &&
  ids('church', 2026).includes('screen'));
check('1890 parlor piano + phonograph + settee',
  ids('parlor', 1890).includes('piano') && /phonograph/.test(labels('parlor', 1890)) &&
  /settee/.test(labels('parlor', 1890)));
check('1950 parlor B&W TV', /black-and-white/.test(labels('parlor', 1950)));

/* roomSet flexibility + determinism + backdrop opt-out */
check('era snap 1960->1950, 2010->2026',
  ID.eraForYear(1960) === 1950 && ID.eraForYear(2010) === 2026 && ID.eraForYear(1850) === 1890);
const a = ID.describe('kitchen', 1950, { type: 'keeper', seed: 1515 });
const b = ID.describe('kitchen', 1950, { type: 'keeper', seed: 1515 });
check('seeded describe deterministic',
  a.triCount === b.triCount && a.label === b.label && a.formYear === 1915);
check('numeric style year accepted', ID.describe('parlor', 2026, 1991).style === 'keeper');
check('object-arg roomSet', ID.roomSet({ room: 'living', year: 1920, style: 'gradual' })
  .userData.room === 'parlor');
const withBd = ID.describe('school', 1920);
const noBd = ID.describe('school', 1920, 'updater', { backdrop: false });
check('backdrop opt-out reduces tris', noBd.triCount < withBd.triCount,
  `${withBd.triCount} -> ${noBd.triCount}`);
check('unknown room falls back to parlor', ID.describe('sauna', 1950).room === 'parlor');
check('label carries estimated honesty',
  /estimated/.test(ID.describe('dining', 1890).label) &&
  /not a specific household/.test(ID.describe('dining', 1890).basis));

console.log(fail ? `SELFTEST FAIL ${fail}` : 'SELFTEST ALL PASS');
process.exit(fail ? 1 : 0);
