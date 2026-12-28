/* Landmarks + restaurants selftest: era gates, counts, interiors. */
import fs from 'node:fs';
globalThis.THREE = {
  BufferGeometry: class { setAttribute(){} setIndex(){} },
  Float32BufferAttribute: class { constructor(a){this.a=a;} },
  Mesh: class { constructor(g,m){this.geometry=g;this.material=m;
    this.position={set(){}}; this.rotation={};} },
  MeshLambertMaterial: class { constructor(o){Object.assign(this,o);} },
  MeshBasicMaterial: class { constructor(o){Object.assign(this,o);} },
  PlaneGeometry: class {},
  CanvasTexture: class {},
  DoubleSide: 2, SRGBColorSpace: 'srgb',
  Group: class { constructor(){this.children=[];this.userData={};}
    add(o){this.children.push(o);} },
};
globalThis.document = { createElement: () => ({
  width:0, height:0,
  getContext: () => ({ fillRect(){}, fillText(){},
    measureText: t => ({ width: t.length * 20 }),
    set fillStyle(v){}, set textAlign(v){}, set textBaseline(v){},
    set font(v){} }),
})};
globalThis.window = globalThis;
const root = new URL('.', import.meta.url).pathname;
eval(fs.readFileSync(root + 'site/landmarks.js', 'utf8'));
eval(fs.readFileSync(root + 'site/restaurants.js', 'utf8'));
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const LM = globalThis.PHTMLandmarks, R = globalThis.PHTMRestaurants;
ok(LM.placement.length === 61, 'landmarks 61 got ' + LM.placement.length);
ok(R.restaurants.length === 34, 'restaurants 34 got ' + R.restaurants.length);
const beard = LM.placement.filter(p => /Beards Hills|State Game/.test(p.name));
ok(beard.length === 2, 'beards hills 2');
ok(beard.every(p => p.x > -16300 && p.x < 12200 && p.z > -18900 && p.z < 12200),
  'beards inside bbox');
const tank = LM.placement.find(p => /Calamity/.test(p.name));
ok(!LM.build(tank, 1969) && LM.build(tank, 1970), 'tank era gate');
const homage = LM.placement.find(p => /Homage/.test(p.name));
ok(LM.build(homage, 2004) && !LM.build(homage, 2005), 'homage destroyed gate');
let built = 0;
for (const p of LM.placement) { const g = LM.build(p, 2026); if (g) built++; }
ok(built >= 55, 'landmarks built 2026 ' + built);
const cheap = R.restaurants.filter(r => /Cheap Charlie/.test(r.name));
ok(cheap.length === 2, 'cheap charlies 2 sites');
const orig = cheap.find(r => /original/.test(r.name));
const cur = cheap.find(r => !/original/.test(r.name));
ok(R.buildExterior(orig, 1990) && !R.buildExterior(orig, 2010), 'cheap orig era');
ok(R.eraState(cur, 2000)[1] === "CHI-CHI'S", 'chichi predecessor');
ok(R.eraState(cur, 2026)[1] === "CHEAP CHARLIE'S", 'cheap current sign');
ok(!R.eraState(orig, 2002), 'cheap gap 2000-05 absent at orig');
const coneys = R.restaurants.filter(r => /Coney/.test(r.name));
ok(coneys.length === 6, 'coneys 6 got ' + coneys.length);
const mama = R.restaurants.find(r => r.key === 'mamaVicki');
ok(R.eraState(mama, 1930)[1] === 'CONEY ISLAND LUNCH', 'mama 1923 name');
ok(R.buildInterior('mamaVicki', 2026), 'mama interior');
ok(R.buildInterior('cheapCurrent', 2026), 'cheap interior');
ok(R.buildInterior('palmsKrystal', 1950), 'palms interior 1950');
ok(!R.buildInterior('tedsNorth', 2026), 'teds north closed interior absent');
let ext = 0;
for (const r of R.restaurants) if (R.buildExterior(r, 2026)) ext++;
ok(ext >= 30, 'restaurant exteriors 2026 ' + ext);
const labels = JSON.parse(fs.readFileSync(root + 'site/data/labels.json', 'utf8'));
ok(labels.labels.length === 63, 'labels 63 got ' + labels.labels.length);
ok(labels.labels.some(l => l.id === 'beards-hills'), 'beards label');
console.log(fail ? `FAIL ${fail} pass ${pass}` : `ALL PASS (${pass})`);
process.exit(fail ? 1 : 0);
