import fs from 'node:fs';
const src = fs.readFileSync('site/landmarks.js','utf8');
globalThis.THREE = { Group: class { constructor(){this.children=[];} add(m){this.children.push(m);} },
  BufferGeometry: class { setAttribute(){} setIndex(){} },
  Float32BufferAttribute: class {}, Mesh: class { constructor(){this.position={set(){}};this.rotation={};} },
  MeshLambertMaterial: class {}, MeshBasicMaterial: class {},
  CanvasTexture: class {}, PlaneGeometry: class {}, DoubleSide: 2, SRGBColorSpace: 'srgb' };
globalThis.document = { createElement: () => ({ width:0, height:0,
  getContext: () => ({ fillRect(){}, fillText(){}, measureText: () => ({width:10}) }) }) };
eval(src);
const L = globalThis.PHTMLandmarks;
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : (fail++, console.log('FAIL', m)); };
const scene = L.placement.find(p => p.form === 'fdr1962');
const marker = L.placement.find(p => p.sign.includes('PORT HURON STATEMENT'));
ok(!!scene, '1962 scene placement exists');
ok(!!marker && marker.form === 'markerMI' && marker.yearFrom === 2025, '2025 MI marker placement');
ok(scene.x === marker.x && scene.z === marker.z, 'scene and marker same site');
ok(L.build(scene, 1961) === null, 'absent 1961');
const g = L.build(scene, 1962);
ok(!!g && g.userData.tris > 500, 'scene builds 1962, tris=' + (g && g.userData.tris));
ok(L.build(scene, 1963) === null, 'absent 1963');
ok(L.build(marker, 2024) === null, 'marker absent 2024');
ok(!!L.build(marker, 2026), 'marker present 2026');
const labels = JSON.parse(fs.readFileSync('site/data/labels.json','utf8'));
const lab = labels.labels.find(x => x.id === 'port-huron-statement');
ok(!!lab && lab.year === 1962 && lab.confidence === 'documented', 'label 51 documented 1962');
ok(!/spit|disagree/i.test(lab.text), 'label neutral, no personal reaction');
const tours = JSON.parse(fs.readFileSync('site/data/tours.json','utf8'));
const stop = tours.tours.flatMap(t => t.stops).find(s => s.name.includes('Port Huron Statement'));
ok(!!stop && stop.year === 1962, 'tour stop 1962');
console.log(`port-huron-statement-selftest: ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
