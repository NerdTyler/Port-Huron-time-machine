// Aerial era ground selftest (the maintainer 2026-12-27 satellite by era)
import fs from 'node:fs';
import vm from 'node:vm';
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : (fail++, console.log('FAIL', m)); };

const sandbox = {
  window: {}, location: { search: '' },
  localStorage: { getItem: () => null, setItem: () => {} },
  document: { readyState: 'complete', getElementById: () => null },
  navigator: {}, setInterval: () => 0, URLSearchParams, console,
};
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync('site/aerial-era.js', 'utf8'), sandbox);
const A = sandbox.PHTMAerialEra;
ok(!!A && A.on === true, 'module loads, era ground default on');

const d = y => A.describe(y, true);
ok(d(2026).west.dir === 'aerial' && d(2026).west.alpha === 1, '2026 west NAIP 2022 full');
ok(d(2026).east.dir === 'aerial' && d(2026).east.alpha === 1, '2026 east SWOOP 2025 full');
ok(d(2014).west.dir === 'aerial-2014' && d(2014).west.alpha === 1, '2014 west NAIP 2014');
ok(d(2015).east.dir === 'aerial-2014' && d(2015).east.alpha === 1, '2015 east SWOOP 2015');
ok(d(2005).west.dir === 'aerial-2005' && d(2005).west.alpha === 1, '2005 west NAIP 2005');
ok(d(2010).east.dir === 'aerial-2010' && d(2010).east.alpha === 1, '2010 east SWOOP 2010');
ok(d(2006).east.dir === 'aerial-2006' && d(2006).east.alpha === 1, '2006 east SWOOP 2006');
ok(d(2005).east.dir === 'aerial-2006' && d(2005).east.alpha === 1,
   '2005 east SWOOP 2006 full (was modeled pre-2026-12-27)');
ok(d(2008).east.year === 2006, '2008 east tie prefers older 2006');
ok(d(2012).east.year === 2010 && d(2013).east.year === 2015,
   '2012 east 2010 / 2013 east 2015 nearest wins');
ok(d(2000).east.alpha > 0 && d(2000).east.alpha < 1, '2000 east fading to modeled');
ok(d(1997).east.alpha === 0, '1997 east modeled (9 yr before 2006 flight)');
ok(d(1998).west.dir === 'aerial-1998' && d(1998).west.alpha === 1, '1998 west NAPP');
ok(d(1990).west.alpha > 0 && d(1990).west.alpha < 1, '1990 west fading');
ok(d(1986).west.alpha === 0 && d(1850).west.alpha === 0 && d(1850).east.alpha === 0,
   'deep past satellite gone both sides');
ok(d(1953).west.alpha === 0, '1953 modeled ground, no modern satellite');
ok(A.describe(1850, false).west.alpha === 1, 'option off keeps satellite always');

const html = fs.readFileSync('site/index.html', 'utf8');
for (const needle of ['aerial-era.js', 'applyAerialEra', 'terrainMaterial',
    'uAerial', 'eraGround', 'epochDir', 'groundSentence',
    'Satellite ground by era', "aerial:PHTMAerialEra.on?'era':'always'"])
  ok(html.includes(needle), `index.html has ${needle}`);

// shipped epoch chunks cover exactly the current aerial footprint
const cur = fs.readdirSync('site/data/aerial').filter(f => f.endsWith('.jpg'));
const west = cur.filter(f => parseInt(f) < 3);
const east = cur.filter(f => parseInt(f) >= 3);
for (const [dir, want] of [['aerial-2014', cur], ['aerial-2005', west],
                           ['aerial-1998', west], ['aerial-2010', east],
                           ['aerial-2006', east]]) {
  const got = fs.readdirSync(`site/data/${dir}`).filter(f => f.endsWith('.jpg'));
  ok(got.length === want.length, `${dir} ${got.length} == ${want.length} chunks`);
  ok(want.every(f => fs.existsSync(`site/data/${dir}/${f}`)),
     `${dir} covers every expected chunk`);
  console.log(dir, got.length, 'chunks');
}
console.log(`aerial-era-selftest: ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
