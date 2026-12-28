/* Pools layer selftest: evidence-only data + era gating + geometry.
   Run: node pools-selftest.mjs */
import fs from 'fs';
const data = JSON.parse(fs.readFileSync(
  new URL('./site/data/pools.json', import.meta.url)));
let fail = 0;
const ok = (c, m) => { if (!c) { console.log('FAIL', m); fail++; } };
ok(data.pools.length > 300, 'pool count ' + data.pools.length);
for (const p of data.pools) {
  ok(['in', 'above', 'unknown'].includes(p.type), 'type ' + p.type);
  ok(['osm', 'osm-node', 'naip2022'].includes(p.src),
     'evidence src ' + p.src);
  ok(p.eraFrom >= 1955 && p.eraFrom <= 2022, 'era bracket ' + p.eraFrom);
  ok(p.eraConf === 'bracketed', 'era labelled bracketed');
  if (p.type === 'above') ok(p.eraFrom >= 1975, 'above floor');
  if (p.src === 'naip2022') ok(p.side === 'W' && p.x < 2450,
     'naip west only, not river');
  ok(!('owner' in p) && !('address' in p), 'no owner/address data');
}
/* module geometry with a minimal THREE stub */
globalThis.THREE = {
  Color: class { constructor(h) {
    this.r = ((h >> 16) & 255) / 255;
    this.g = ((h >> 8) & 255) / 255;
    this.b = (h & 255) / 255; } },
  BufferGeometry: class { setAttribute() {} computeVertexNormals() {} },
  Float32BufferAttribute: class { constructor(a) { this.a = a; } },
  MeshLambertMaterial: class { constructor(o) { Object.assign(this, o); } },
  Mesh: class { constructor(g, m) { this.geometry = g; this.material = m;
    this.position = { set() {} }; this.rotation = {}; } },
  Group: class { constructor() { this.children = []; this.userData = {}; }
    add(c) { this.children.push(c); } },
  DoubleSide: 2,
};
globalThis.fetch = async () => ({ json: async () => data });
await import('./site/pools.js');
const P = globalThis.PHTMPools;
ok(P, 'module loads');
for (const year of [1850, 1955, 1980, 2026]) {
  const root = await P.build(year, () => 3);
  const want = data.pools.filter(p => year >= p.eraFrom).length;
  ok(root.userData.counts.total === want,
     `era ${year} count ${root.userData.counts.total} != ${want}`);
  console.log(year, root.userData.counts);
}
const root1850 = await P.build(1850, () => 3);
ok(root1850.userData.counts.total === 0, 'no pools in 1850');
console.log(fail ? `FAIL ${fail}` : 'ALL PASS');
process.exit(fail ? 1 : 0);
