import fs from 'fs';
global.window={};
global.document={createElement:()=>({width:0,height:0,getContext:()=>({fillRect(){},measureText:()=>({width:100}),fillText(){},set fillStyle(v){},set font(v){},set textAlign(v){},set textBaseline(v){}})})};
class V{constructor(){this.x=0;this.y=0;this.z=0}set(x,y,z){this.x=x;this.y=y;this.z=z}}
class G{constructor(){this.children=[];this.userData={};this.position=new V();this.rotation={x:0,y:0,z:0};this.scale={set(){}}}
 add(m){this.children.push(m)} traverse(f){f(this);this.children.forEach(c=>c.traverse?c.traverse(f):f(c))}}
class Geo{setAttribute(){}setIndex(){}computeVertexNormals(){}}
global.THREE={Group:G,BufferGeometry:Geo,BoxGeometry:Geo,CylinderGeometry:Geo,ConeGeometry:Geo,SphereGeometry:Geo,TorusGeometry:Geo,PlaneGeometry:Geo,
 MeshStandardMaterial:class{constructor(o){Object.assign(this,o)}},
 MeshLambertMaterial:class{constructor(o){Object.assign(this,o)}dispose(){}},
 MeshBasicMaterial:class{constructor(o){Object.assign(this,o)}dispose(){}},
 Float32BufferAttribute:class{constructor(a,n){this.array=a}},DoubleSide:2,
 Mesh:class{constructor(g,m){this.geometry=g;this.material=m;this.children=[];this.position=new V();this.rotation={x:0,y:0,z:0};this.scale={set(){}}}add(m){this.children.push(m)}traverse(f){f(this);this.children.forEach(c=>c.traverse?c.traverse(f):f(c))}},
 CanvasTexture:class{},BufferAttribute:class{constructor(a,n){this.array=a}},SRGBColorSpace:'srgb'};
const base=process.env.HOME+'/workspace/port-huron-diorama/site/';
eval(fs.readFileSync(base+'heroes-models.js','utf8'));
eval(fs.readFileSync(base+'building-interiors.js','utf8'));
let fail=0; const ok=(c,m)=>{console.log(c?'PASS':'FAIL',m);if(!c)fail++};
const H=window.PHTMHeroes.builders.harrington;
const count=g=>{let n=0;g.traverse(()=>n++);return n};
const eras={1896:'heyday',1919:'heyday',1940:'heyday',1965:'decline',2000:'assisted-living',2026:'shuttered'};
for(const [y,e] of Object.entries(eras)){const g=H({year:+y});
 ok(g.userData.harringtonEra===e,`exterior ${y} era=${g.userData.harringtonEra} nodes=${count(g)}`);}
ok(H({year:1895}).userData.absent===true,'absent before 1896');
ok(count(H({year:1919}))>count(H({year:2026})),'heyday busier than shuttered');
const I=window.PHTMBuildingInteriors;
for(const y of [1896,1919,1940,1965,2000,2026]){const g=I.buildInterior('harrington',y);
 ok(g.userData.triCount>100&&g.userData.triCount<45000,`interior ${y} tris=${g.userData.triCount} ${g.userData.label.slice(0,80)}`);}
ok(/Truman/.test(I.buildInterior('harrington',1919).userData.label),'1919 label Truman');
ok(/shuttered/.test(I.buildInterior('harrington',2026).userData.label),'2026 label shuttered');
console.log(fail?'FAILURES '+fail:'ALL PASS');process.exit(fail?1:0);
