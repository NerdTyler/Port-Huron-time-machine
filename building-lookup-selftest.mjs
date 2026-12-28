/* Building lookup by name selftest (the maintainer 2026-12-25:
   "alow building look ups by name, like st mary church or
   port huron northern"). Run: node building-lookup-selftest.mjs */
import fs from 'node:fs';
import vm from 'node:vm';

const ctx = {console};
ctx.window = ctx; ctx.globalThis = ctx;
vm.createContext(ctx);
for (const f of ['gas-churches', 'public-buildings', 'hospitals', 'bars',
                 'demolished', 'statues', 'models-bespoke', 'flags',
                 'docked-ships', 'landmarks', 'restaurants', 'era-labels', 'highrise-textures', 'victorian-homes', 'koa-cabins', 'building-lookup',
                 'address-search'])
  vm.runInContext(fs.readFileSync(new URL(`./site/${f}.js`, import.meta.url), 'utf8'),
    ctx, {filename: f});

const readJ = n => JSON.parse(fs.readFileSync(
  new URL(`./site/data/${n}`, import.meta.url), 'utf8'));
const index = readJ('index.json'), parks = readJ('parks.json'),
  manifest = readJ('manifest.json'), buildings = readJ('buildings.json'),
  streets = readJ('streets.json');
const heroPlacements = [...readJ('heroes-placement.json').heroes,
  ...readJ('heroes2-placement.json').heroes];
const LANDMARKS = [['Downtown · Huron Ave', 2050, 2560], ['McMorran', 2330, 2380],
  ['Blue Water Bridge', 1950, 420], ['Fort Gratiot Light', 2180, -640],
  ['Birchwood Mall', -288, -3850], ['Jeddo', -10845, -16886],
  ['Wadhams', -7260, 1444], ['Marysville', -2446, 9998]];

const look = ctx.PHTMBuildingLookup.collect(ctx,
  {index, parksData: parks, landmarks: LANDMARKS, heroPlacements});
const marks = [...look.records];
for (const [alias, modern] of ctx.PHTMEraLabels.aliases) {
  const known = marks.some(r => r.label === alias ||
    (r.aliases || []).some(a => a.toLowerCase() === alias.toLowerCase()));
  if (known) continue;
  const hit = marks.find(a => a.label === modern) ||
    index.named.find(a => a[0] === modern);
  if (hit) marks.push(Array.isArray(hit) ? [alias, hit[1], hit[2]]
    : {...hit, label: alias});
}
const S = ctx.PHTMAddressSearch.createSearch(index, marks, manifest);
const A = ctx.PHTMAddressSearch.createArrival(buildings, streets);

let pass = 0, fail = 0; const fails = [];
const check = (name, cond, extra = '') => {
  if (cond) pass++; else { fail++; fails.push(name + ' ' + extra); }
};
const top = q => S.search(q, 14)[0];
const near = (h, x, z, r = 80) => h && Math.hypot(h.x - x, h.z - z) < r;

console.log('lookup counts', JSON.stringify(look.counts));
check('index >850 named buildings/places', look.counts.total > 850,
  String(look.counts.total));
for (const cat of ['church', 'school', 'hospital', 'bar', 'gas station',
                   'demolished landmark', 'park', 'landmark'])
  check('category indexed: ' + cat, (look.counts.byCategory[cat] || 0) >= 5,
    String(look.counts.byCategory[cat]));

// the maintainer's two examples, variants
check('st mary church', near(top('st mary church'), 979, -978),
  JSON.stringify(top('st mary church')));
check('Saint Mary Catholic', near(top('Saint Mary Catholic'), 979, -978));
check('st marys', near(top('st marys'), 979, -978));
check('port huron northern', near(top('port huron northern'), 421, -2706),
  JSON.stringify(top('port huron northern')));
check('Port Huron Northern High School',
  near(top('Port Huron Northern High School'), 421, -2706));
check('PHN alias', near(top('PHN'), 421, -2706));
check('Northern tops a building, not a street',
  top('Northern') && top('Northern').kind === 'building',
  JSON.stringify(top('Northern')));
check('Northern Collegiate Sarnia distinct',
  near(top('Northern Collegiate'), 5382, 222));

// churches / schools / public / downtown / gas / demolished / heroes
check('First Presbyterian', near(top('First Presbyterian'), 1652, 3054));
check('Trinity Lutheran', near(top('Trinity Lutheran'), 1386, 3613));
check('Grace Episcopal', !!top('Grace Episcopal'));
check('McLaren', near(top('McLaren'), 1652, 1470, 120));
check('historical name Port Huron Hospital',
  near(top('Port Huron Hospital'), 1652, 1470, 120));
check('St Joseph Mercy historical',
  near(top('St Joseph Mercy'), 1344, 4886, 120));
check('Capitol Theatre historical alias',
  near(top('Capitol Theatre'), 3546, 3051, 120),
  JSON.stringify(top('Capitol Theatre')));
check('Imperial Theatre', near(top('Imperial Theatre'), 3546, 3051, 120));
check('Sperrys', near(top('Sperrys'), 2051, 2494, 120));
check('SC4', near(top('SC4'), 1794, 2426, 200));
check('Birchwood Mall', near(top('Birchwood Mall'), -289, -3998, 120));
check('Roche Bar + address', top('Roche Bar') &&
  top('Roche Bar').address === '405 Quay St');
check('Hibye historical bar name', near(top('Hibye'), 2098, 2337, 120));
check('old YMCA demolished', near(top('old YMCA'), 2301, 2036, 120) &&
  top('old YMCA').to === 2011);
check('old post office demolished', !!top('old post office'));
check('Pine Grove Park', near(top('Pine Grove Park'), 1984, 1389, 200));
check('Huron Lady docked ship', !!top('Huron Lady'));
check('Jeddo community', near(top('Jeddo'), -10845, -16886, 50),
  JSON.stringify(top('Jeddo')));
check('Wadhams community', near(top('Wadhams'), -7260, 1444, 50));
// branches stay separate; generic category lists
const speedways = S.search('Speedway', 14)
  .filter(h => h.label === 'Speedway');
check('Speedway branches separate (>=3)', speedways.length >= 3,
  String(speedways.length));
check('generic church lists churches',
  S.search('church', 14).every(h => h.category === 'church' ||
    /church/i.test(h.label)));
check('generic gas station lists fuel',
  S.search('gas station', 14).slice(0, 5)
    .every(h => h.category === 'gas station'));
// era metadata rides along for annotation
const northern = top('port huron northern');
check('Northern era metadata', northern.from === 1965 &&
  northern.names.some(n => /NORTHERN/.test(n[1])),
  JSON.stringify(northern));
const mary = top('st mary church');
check('St Mary era metadata', mary.from === 1956, JSON.stringify(mary));
// arrival: street-side, facing entrance, not inside
for (const [name, h] of [['St Mary', mary], ['Northern', northern]]) {
  const ar = A.arrival(h.x, h.z);
  check(name + ' arrival outside building', !ar.insideBuilding,
    JSON.stringify(ar));
  check(name + ' arrival faces building',
    Math.hypot(ar.focusX - ar.x, ar.focusZ - ar.z) > 3);
}
// address/intersection regression
check('address still exact', near(top('1515 Griswold St'), 694, 3661, 60));
check('intersection still works',
  (top('7th and Court') || {}).kind === 'intersection');
check('garbage no crash', Array.isArray(S.search('zzzqqq nowhere', 5)));

console.log(fail === 0 ? `ALL PASS (${pass})`
  : `FAIL ${fail}/${pass + fail}:\n` + fails.join('\n'));
process.exit(fail ? 1 : 0);
