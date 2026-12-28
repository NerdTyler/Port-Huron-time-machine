// Hero batch 2 selftest: builders x eras, triangle budgets, placement keys.
// Run: node heroes-batch2-selftest.mjs   (from port-huron-diorama/)
import fs from 'fs';
global.window = {};
global.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ({
  fillRect() {}, measureText: () => ({ width: 100 }), fillText() {},
  set fillStyle(v) {}, set font(v) {}, set textAlign(v) {}, set textBaseline(v) {} }) }) };
class G { constructor() { this.children = []; this.userData = {}; this.name = '';
    this.position = { set() {} }; this.rotation = {}; this.scale = { set() {} }; }
  add(m) { this.children.push(m); } }
function geo(tris) { return class { constructor() { this._tris = tris; }
  setAttribute() {} setIndex(idx) { this._tris = idx.length / 3; } computeVertexNormals() {} }; }
global.THREE = {
  Group: G, BufferGeometry: geo(0),
  BufferAttribute: class { constructor(a, n) { this.array = a; } },
  BoxGeometry: class extends geo(12) {},
  PlaneGeometry: class extends geo(2) {},
  CylinderGeometry: class { constructor(rt, rb, h, seg) { this._tris = (seg || 12) * 4; } },
  ConeGeometry: class { constructor(r, h, seg) { this._tris = (seg || 12) * 2 + (seg || 12); } },
  SphereGeometry: class { constructor(r, w, h) { this._tris = (w || 14) * (h || 10) * 2; } },
  TorusGeometry: class { constructor(r, t, rs, ts) { this._tris = (rs || 8) * (ts || 20) * 2; } },
  MeshStandardMaterial: class { constructor(o) { Object.assign(this, o); } },
  Mesh: class { constructor(g, m) { this.geometry = g; this.material = m; this.children = [];
      this.position = { set() {} }; this.rotation = {}; this.scale = { set() {} }; }
    add(m) { this.children.push(m); } },
  CanvasTexture: class {}, SRGBColorSpace: 'srgb'
};
eval(fs.readFileSync(new URL('./site/heroes-batch2.js', import.meta.url), 'utf8'));
const H = window.PHTMHeroes2;
const placement = JSON.parse(fs.readFileSync(new URL('./site/data/heroes2-placement.json', import.meta.url), 'utf8'));
function tris(g) { let n = 0; const walk = (o) => { if (o.geometry) n += o.geometry._tris || 0;
  (o.children || []).forEach(walk); }; walk(g); return n; }
function meshes(g) { let n = 0; const walk = (o) => { if (o.geometry) n++;
  (o.children || []).forEach(walk); }; walk(g); return n; }
let fail = 0;
const eras = [1850, 1880, 1900, 1925, 1950, 1975, 2000, 2010, 2026];
const keys = Object.keys(H.builders);
console.log('builders', keys.length);
for (const k of keys) {
  if (!H.meta[k]) { console.log('FAIL no meta', k); fail++; }
  const row = [];
  for (const yr of eras) {
    const g = H.builders[k]({ year: yr });
    const t = tris(g), absent = !!g.userData.absent;
    if (absent && t !== 0) { console.log('FAIL absent with geometry', k, yr, t); fail++; }
    if (!absent && (t < 100 || t > 16000)) { console.log('FAIL tri budget', k, yr, t); fail++; }
    row.push(yr + ':' + (absent ? 'absent' : t));
  }
  const g26 = H.builders[k]({ year: 2026 });
  console.log(k, '2026 tris', tris(g26), 'meshes', meshes(g26), '|', row.join(' '));
}
// era-gate spot checks (documented dates)
const checks = [
  ['imperialTheatre', 1935, true], ['imperialTheatre', 1936, false],
  ['sarniaCityHall', 1964, true], ['sarniaCityHall', 1965, false],
  ['lawrenceHouse', 1891, true], ['lawrenceHouse', 1892, false],
  ['stonesNBones', 1916, true], ['stonesNBones', 1917, false],
  ['federalBuilding', 1876, true], ['federalBuilding', 1877, false],
  ['birchwoodMall', 1989, true], ['birchwoodMall', 1990, false],
  ['sc4Campus', 1956, true], ['sc4Campus', 1957, false],
  ['sc4Fieldhouse', 2015, true], ['sc4Fieldhouse', 2016, false],
  ['graceEpiscopal', 1890, true], ['graceEpiscopal', 1891, false],
  ['stJosephPortHuron', 1922, true], ['stJosephPortHuron', 1923, false],
  ['centralUnitedSarnia', 1882, true], ['centralUnitedSarnia', 1883, false]
];
for (const [k, yr, wantAbsent] of checks) {
  const got = !!H.builders[k]({ year: yr }).userData.absent;
  if (got !== wantAbsent) { console.log('FAIL era gate', k, yr, 'absent=' + got); fail++; }
}
// placement coverage + suppression ids present
const pkeys = placement.heroes.map(h => h.key);
for (const k of keys) if (!pkeys.includes(k)) { console.log('FAIL no placement', k); fail++; }
for (const h of placement.heroes) {
  if (!keys.includes(h.key)) { console.log('FAIL placement without builder', h.key); fail++; }
  if (typeof h.x !== 'number' || typeof h.rotationYDeg !== 'number' || !h.confidence) {
    console.log('FAIL placement fields', h.key); fail++; }
}
console.log('placement heroes', placement.heroes.length, 'fail', fail);
process.exit(fail ? 1 : 0);
