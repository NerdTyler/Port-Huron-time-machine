import fs from 'fs';
global.window=global;
global.document={createElement:()=>({width:0,height:0,getContext:()=>({fillRect(){},fillText(){},measureText:()=>({width:10})})})};
class G{constructor(){this.children=[];this.position={set(){}};this.rotation={};this.userData={};this.name='';}
 add(o){this.children.push(o)} traverse(f){f(this);this.children.forEach(c=>c.traverse&&c.traverse(f))}}
global.THREE={Group:G,BufferGeometry:class{setAttribute(){}setIndex(){}},Float32BufferAttribute:class{},
 Mesh:class extends G{constructor(g,m){super();this.geometry=g;this.material=m;this.isMesh=true}},
 MeshLambertMaterial:class{},MeshBasicMaterial:class{},PlaneGeometry:class{},
 CanvasTexture:class{},DoubleSide:2,SRGBColorSpace:'srgb'};
let vegReg=0;global.PHTMVegetation={register:()=>vegReg++};
eval(fs.readFileSync(new URL('./site/city-hall.js',import.meta.url),'utf8'));
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:(fail++,console.log('FAIL',m))};
const M=PHTMCityHall;
ok(M.sites.length===4,'4 sites');
ok(M.sites[1].addr.startsWith('100 McMorran'),'MOC addr');
ok(M.census(1872).phOld===0&&M.census(1873).phOld===1,'old PH 1873');
ok(M.census(1948).phOld===1&&M.census(1949).phOldRuin===1,'fire 1949 ruin');
ok(M.census(1955).phOldVacant===1&&M.census(1960).phOldVacant===0,'vacant to McMorran');
ok(M.census(1960).phCityOfficesJoint===1,'joint courthouse bracketed');
ok(M.census(1977).mocConstruction===1&&M.census(1977).moc===0,'MOC construction');
ok(M.census(1978).moc===1&&M.census(2026).moc===1,'MOC 1978+');
ok(M.census(1876).sarniaOld===1&&M.census(1954).sarniaOld===0,'Sarnia town hall era');
ok(M.census(1964).sarniaConstruction===1&&M.census(1965).sarnia===1,'Sarnia 1965');
ok(M.buildOldPH(1871)===null&&!!M.buildOldPH(1910),'old builds 1910');
ok(M.buildOldPH(1960)===null,'old absent McMorran era');
ok(M.buildMOC(1974)===null&&!!M.buildMOC(2026),'MOC builds');
ok(M.buildMOC(2026).userData.counts.storeys===7,'MOC 7 storeys');
ok(M.buildSarnia(1963)===null&&!!M.buildSarnia(2026),'Sarnia builds');
const g=M.build(2026,()=>0);ok(!!g&&g.userData.counts.sites===2,'2026 two standing seats');
ok(g.userData.tris>500,'tris '+g.userData.tris);
ok(vegReg>=2,'veg registered '+vegReg);
const src=fs.readFileSync(new URL('./site/city-hall.js',import.meta.url),'utf8');
ok(/MUNICIPAL OFFICE CENTER/.test(src)&&/POLICE/.test(src),'MOC signs');
ok(/SARNIA CITY HALL/.test(src)&&/NELSON/.test(src),'Sarnia signs');
ok(/CITY HALL · COUNTY COURT HOUSE/.test(src),'old hall sign');
const mp=fs.readFileSync(new URL('./site/models-program.js',import.meta.url),'utf8');
ok(/PHTMCityHall/.test(mp),'wired models-program');
const idx=fs.readFileSync(new URL('./site/index.html',import.meta.url),'utf8');
ok(/city-hall\.js/.test(idx),'script tag index');
const bl=fs.readFileSync(new URL('./site/building-lookup.js',import.meta.url),'utf8');
ok(/PHTMCityHall/.test(bl),'lookup harvest');
const pb=fs.readFileSync(new URL('./site/public-buildings.js',import.meta.url),'utf8');
ok(/bespoke city-hall/.test(pb),'generic moc suppressed');
const labels=JSON.parse(fs.readFileSync(new URL('./site/data/labels.json',import.meta.url),'utf8'));
ok(labels.labels.some(l=>l.id==='city-hall'),'exhibit label');
console.log(pass+' PASS, '+fail+' FAIL');
process.exit(fail?1:0);
