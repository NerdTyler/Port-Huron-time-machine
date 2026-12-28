// Selftest: gas stations + unique churches (the maintainer 2026-12-25)
import fs from 'fs';
global.window = global;
global.document = { createElement: () => ({ width:0,height:0,
  getContext: () => ({ fillRect(){}, fillText(){},
    measureText: t => ({ width: t.length*20 }) }) }) };
class G { constructor(){this.children=[];this.userData={};
  this.position={set(){}}; this.rotation={}; this.name='';}
  add(c){this.children.push(c);} }
global.THREE = { Group:G, BufferGeometry:class{setAttribute(){}setIndex(){}},
  Float32BufferAttribute:class{}, Mesh:class{constructor(g,m){this.geometry=g;this.material=m;this.position={set(){}};this.rotation={};}},
  MeshLambertMaterial:class{}, MeshBasicMaterial:class{},
  PlaneGeometry:class{}, CanvasTexture:class{}, DoubleSide:2,
  SRGBColorSpace:'srgb' };
eval(fs.readFileSync(new URL('./site/gas-churches.js', import.meta.url),'utf8'));
const M = window.PHTMGasChurches;
let pass=0, fail=0;
const ok=(c,m)=>{ if(c){pass++;} else {fail++; console.log('FAIL',m);} };
ok(M.fuel.length===35,'fuel inventory 35: '+M.fuel.length);
ok(M.churches.length===58,'church inventory 58: '+M.churches.length);
ok(M.buildGas(M.fuel[0],1900)===null,'no gas before 1905');
for (const y of [1910,1925,1940,1955,1965,1975,1990,2026]) {
  const g=M.buildGas(M.fuel[10],y);
  ok(g&&g.userData.tris>50,'gas builds '+y+' tris '+(g&&g.userData.tris));
}
ok(M.brandAt('Speedway',1965).label==='MARATHON','Speedway 1962-74 Marathon');
ok(M.brandAt('Speedway',2026).label==='SPEEDWAY','Speedway modern');
ok(M.brandAt('Petro-Canada',1970).generic,'no Petro-Canada 1970');
ok(M.brandAt('Petro-Canada',2026).label==='PETRO-CANADA','Petro-Canada modern');
ok(M.brandAt('Circle K',2000).generic,'Circle K Sarnia modern only');
ok(M.brandAt('Pioneer',1950).generic,'no Pioneer before 1956');
const hero=M.buildGas(M.heroGas[0],1925);
ok(hero&&hero.userData.tris>50,'Standard hero builds 1925');
// churches
ok(M.denom('Holy Trinity Ukrainian Orthodox Church')==='orthodox','orthodox classify');
ok(M.denom('The Church of Jesus Christ of Latter-day Saints')==='lds','lds classify');
ok(M.denom('Sacred Heart Roman Catholic Church')==='catholic','catholic classify');
ok(M.buildChurch(M.churches[4],2026)===null,'hero church skipped (Central United)');
let built=0, tris=0; const sigs=new Set();
for (const r of M.churches){ const g=M.buildChurch(r,2026);
  if(g){built++; tris+=g.userData.tris; sigs.add(g.userData.tris);} }
ok(built===55,'churches built 2026: '+built);
ok(sigs.size>25,'unique church geometry signatures: '+sigs.size);
const shiloh=M.churches.find(r=>r[0]==='Shiloh Church');
ok(M.buildChurch(shiloh,1900)===null,'Shiloh absent 1900');
ok(!!M.buildChurch(shiloh,1925),'Shiloh present 1925');
const c1850=M.census(1850), c1955=M.census(1955), c2026=M.census(2026);
ok(c1850.gas===0,'census gas 1850 = 0');
ok(c2026.gas===38&&c2026.churches===55,'census 2026 '+JSON.stringify(c2026));
let sb=0;for(const r of M.schools){if(M.buildSchool(r,2026))sb++;}
ok(sb===8,'schools built: '+sb);
ok(M.buildDistrict(M.districts[0],2026)&&!M.buildDistrict(M.districts[0],1950),'district markers modern');
console.log('census',JSON.stringify({c1850,c1955,c2026}),'church tris',tris);
console.log(fail?`FAILURES ${fail}`:'ALL PASS',`(${pass} checks)`);
process.exit(fail?1:0);
