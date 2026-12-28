import fs from 'fs';
global.window = global;
global.document = { createElement: () => ({ width:0,height:0,
  getContext: () => ({ fillRect(){}, fillText(){},
    measureText: t => ({ width: t.length * 20 }) }) }) };
class G { constructor(){this.children=[];this.userData={};}
  add(o){this.children.push(o);} }
global.THREE = { Group: G, BufferGeometry: class { setAttribute(){} setIndex(){} },
  Float32BufferAttribute: class {}, Mesh: class { constructor(g,m){this.geometry=g;this.material=m;this.position={set(){}};this.rotation={};} },
  MeshLambertMaterial: class {}, MeshBasicMaterial: class {},
  PlaneGeometry: class {}, CanvasTexture: class {}, DoubleSide: 2,
  SRGBColorSpace: 'srgb' };
eval(fs.readFileSync(new URL('./site/churches-reference.js', import.meta.url), 'utf8'));
eval(fs.readFileSync(new URL('./site/building-interiors.js', import.meta.url), 'utf8'));
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : (fail++, console.log('FAIL', m)); };
const CH = PHTMChurchesRef.churches;
ok(CH.length === 18, '18 churches');
ok(CH.filter(r => r.tier === 1).length === 9, 'tier1 main streets 9');
ok(!CH.some(r => /Holy Trinity Parish/.test(r.name)), 'no PH Holy Trinity building');
const dem = CH.find(r => r.key === 'demetrios');
ok(dem.form === 'nodome', 'Demetrios no dome');
ok(dem.trees[0][2] === 'spruce' && dem.trees[0][0] === 0, 'blue spruce centre front');
ok(CH.find(r => r.key === 'standrews').trees.length === 1, 'St Andrew oak left only');
ok(CH.find(r => r.key === 'stjohnucc').trees.every(t => Math.abs(t[0]) > 10), 'St John UCC centre clear');
ok(CH.find(r => r.key === 'colonial').trees.length === 6, 'Colonial belt trees');
const ht = PHTMChurchesRef.build(CH.find(r => r.key === 'holytrinityukr'), 2026);
ok(ht.userData.closed === true, 'Holy Trinity Ukrainian closed 2026');
ok(PHTMChurchesRef.build(CH.find(r => r.key === 'holytrinityukr'), 2000).userData.closed === false, 'open 2000');
ok(PHTMChurchesRef.build(CH[0], 1900) === null, 'era gate Colonial');
let tris = 0;
for (const r of CH) { const g = PHTMChurchesRef.build(r, 2026);
  ok(!!g && g.userData.tris > 50, 'builds ' + r.key); tris += g.userData.tris; }
console.log('exterior tris', tris, 'census', PHTMChurchesRef.census(2026));
const BI = PHTMBuildingInteriors;
for (const k of ['colonial','olm','demetrios','dunlop','firstpres','rivercity','stjohnucc','stmary']) {
  const g = BI.buildInterior('church-' + k, 2026);
  ok(!!g && !!g.userData.label, 'interior ' + k);
  if (g) console.log(k, '-', g.userData.label);
}
ok(BI.buildInterior('church-stjohnucc', 2026).userData.label.includes('GAP'), 'GAP labelled');
ok(BI.nearestEntry(466, -1072, 2026, 16)?.key === 'church-colonial', 'entry Colonial');
ok(BI.nearestEntry(6833, -42, 2026, 16)?.key === 'church-demetrios', 'entry Demetrios');
console.log(`churches-reference-selftest ${pass} PASS ${fail} FAIL`);
process.exit(fail ? 1 : 0);
