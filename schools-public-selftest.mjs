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
eval(fs.readFileSync(new URL('./site/schools-public-reference.js', import.meta.url), 'utf8'));
eval(fs.readFileSync(new URL('./site/building-interiors.js', import.meta.url), 'utf8'));

let pass=0,fail=0;const ok=(c,m)=>{c?pass++:(fail++,console.log('FAIL',m));};
const SP=PHTMSchoolsPublic.records;
ok(SP.length===26,'26 records '+SP.length);
ok(SP.filter(r=>r.kind==='school').length===14,'14 schools');
ok(SP.filter(r=>r.kind==='public').length===12,'12 public');
const glss=SP.find(r=>r.key==='glss');
ok(glss.trees.length===7,'GLSS Murphy mature row 7');
ok(PHTMSchoolsPublic.build(glss,2026).userData.closed===false,'GLSS open 2026');
ok(PHTMSchoolsPublic.build(SP.find(r=>r.key==='scits'),2026).userData.closed===true,'SCITS closed 2026');
ok(PHTMSchoolsPublic.build(SP.find(r=>r.key==='scits'),2000).userData.closed===false,'SCITS open 2000');
ok(PHTMSchoolsPublic.build(SP.find(r=>r.key==='alex-mackenzie'),2026).userData.closed===true,'Mackenzie closed 2026');
ok(PHTMSchoolsPublic.build(SP.find(r=>r.key==='alex-mackenzie'),2010).userData.closed===false,'Mackenzie open 2010');
ok(PHTMSchoolsPublic.build(SP[0],1900)===null,'era gate PHHS');
ok(PHTMSchoolsPublic.build(SP.find(r=>r.key==='fire3'),2026).userData.trees===0,'fire apron no trees');
ok(SP.find(r=>r.key==='library-main').x===2319,'library 210 McMorran not Carnegie');
ok(SP.find(r=>r.key==='carnegie').x===1924,'Carnegie museum separate');
let tris=0;for(const r of SP){const g=PHTMSchoolsPublic.build(r,2026);
 ok(!!g&&g.userData.tris>20,'builds '+r.key);tris+=g.userData.tris;}
console.log('exterior tris',tris,'census',PHTMSchoolsPublic.census(2026),PHTMSchoolsPublic.census(2000));
const BI=PHTMBuildingInteriors;
for(const k of ['phhs','glss','ncivs','lambtongym','arena','librarymain','firebay','cityhallph']){
 const g=BI.buildInterior('sp-'+k,2026);ok(!!g&&!!g.userData.label,'interior '+k);
 if(g)console.log(k,'-',g.userData.label);}
ok(BI.buildInterior('sp-phhs',2026).userData.label.includes('GAP'),'PHHS GAP labelled');
ok(BI.buildInterior('sp-ncivs',2026).userData.label.includes('orange/green'),'NCIVS library colours');
ok(BI.buildInterior('sp-arena',2012).userData.label.length>10,'arena 2012 RBC era interior');
ok(BI.nearestEntry(6895,3742,2026,16)?.key==='sp-glss','entry GLSS');
ok(BI.nearestEntry(402,-1154,2026,16)?.key==='sp-firebay','entry Fire3');
console.log(`schools-public-selftest ${pass} PASS ${fail} FAIL`);
process.exit(fail?1:0);
