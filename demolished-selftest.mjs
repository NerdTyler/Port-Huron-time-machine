// stub THREE + document enough for demolished.js geometry/signs
class V{constructor(x,y,z){this.x=x;this.y=y;this.z=z}}
global.THREE={
 BufferGeometry:class{setAttribute(){}},Float32BufferAttribute:class{},
 MeshLambertMaterial:class{},MeshBasicMaterial:class{},CanvasTexture:class{},
 PlaneGeometry:class{},DoubleSide:2,SRGBColorSpace:'srgb',
 Group:class{constructor(){this.children=[];this.userData={};this.scale={};this.position={set(){}}}add(o){this.children.push(o)}},
 Mesh:class{constructor(g,m){this.geometry=g;this.material=m;this.position={set(){}};this.rotation={};this.userData={}}}};
global.document={createElement:()=>({width:0,height:0,getContext:()=>({fillRect(){},fillText(){}})})};
global.window=global;
await import('./site/demolished.js');
const D=global.PHTMDemolished, gy=()=>1;
let fail=0;const chk=(c,m)=>{console.log(c?'PASS':'FAIL',m);if(!c)fail++};
chk(D.RECORDS.length===46,'records 46 = '+D.RECORDS.length);
for(const y of [1850,1900,1939,1955,1959,1980,2003,2010,2012,2021,2024,2026]){
 const g=D.build(y,{groundY:gy});console.log(y,g.userData.counts,
  g.children.map(c=>c.name).filter(n=>n&&n.includes('post-office')||n&&n.includes('powers')).join(' '));}
const at=y=>D.build(y,{groundY:gy}).children.map(c=>c.name);
chk(!at(1955).some(n=>n.includes('old-post-office')),'PO absent 1955');
chk(at(1980).some(n=>n==='demolished:old-post-office-1300-military'),'PO solid 1980');
chk(at(2026).some(n=>n==='ghost:old-post-office-1300-military'),'PO ghost 2026');
chk(at(1980).some(n=>n.includes('powers-original')),'Powers original 1980');
chk(!at(2026).some(n=>n.includes('powers-original')),'Powers original gone 2026');
chk(at(2026).some(n=>n.includes('powers-chrome')),'Powers chrome sign 2026 (Nicky D)');
chk(at(2010).some(n=>n.includes('old-ymca')),'old YMCA 2010');
chk(!at(2015).some(n=>n==='demolished:old-ymca-700-fort'),'YMCA gap 2015');
chk(!at(1948).some(n=>n.includes('ph-city-hall')),'City Hall delegated to city-hall.js (render:false)');
chk(!at(1949).some(n=>n.includes('ph-city-hall')),'City Hall ruin delegated to city-hall.js');
chk(!at(1950).some(n=>n.includes('ph-city-hall')),'City Hall gone 1950');
chk(at(1903).some(n=>n==='ruin:st-clair-hotel-huron-house'),'St Clair ruin 1903');
chk(at(1866).some(n=>n==='ruin:sarnia-front-block-1866'),'Sarnia 1866 ruin');
chk(at(1919).some(n=>n.includes('windermere')),'Windermere solid 1919');
chk(at(1920).some(n=>n==='ruin:windermere-hotel'),'Windermere ruin 1920');
chk(D.RECORDS.filter(r=>r.cause==='fire').length>=15,'fire records >=15');

// bespoke torn-down landmarks (the maintainer 2026-12-27)
chk(D.bespokeIds.length===20,'bespoke builders 20 = '+D.bespokeIds.length);
const solid=(y,id)=>at(y).includes('demolished:'+id);
for(const [id,inside,before,after] of [
 ['old-ymca-700-fort',1960,1950,2026],['majestic-theatre',1930,1900,2026],
 ['gt-passenger-station-1907',1930,1900,2026],['peerless-cement',1950,1920,2026],
 ['ph-high-school-1874',1900,1872,1950],['ph-high-school-1870',1871,1860,1900],
 ['huron-hotel-briggs',1930,1880,2026],['windermere-hotel',1910,1880,1950],
 ['vendome-hotel',1930,1880,2026],['sarnia-city-market',1930,1850,2026],
['george-st-school',1900,1870,1950],
 ['sarnia-armoury',1930,1890,2026],['st-clair-hotel-huron-house',1890,1850,1950],
 ['city-opera-house',1900,1880,1950],['botsford-elevator',1880,1870,1900],
 ['point-edward-elevator-1879',1890,1870,1950],
 ['sarnia-front-block-1866',1860,1840,1900],
 ['sarnia-christina-block-1867',1860,1840,1900]]){
 chk(solid(inside,id),id+' solid '+inside);
 chk(!solid(before,id),id+' absent '+before);
 chk(!solid(after,id),id+' gone '+after);}
chk(at(2026).includes('ghost:majestic-theatre'),'Majestic ghost lot 2026');
chk(at(2026).includes('ghost:vendome-hotel'),'Vendome ghost lot 2026');
chk(at(1955).includes('demolished:majestic-theatre'),'Majestic closed-but-standing 1955');
chk(D.RECORDS.filter(r=>r.render&&!r.bespoke&&!D.bespokeIds.includes(r.id)).length===0,
 'zero generic massing left (city halls in city-hall.js)');
console.log(fail?'FAILURES '+fail:'ALL PASS');process.exit(fail?1:0);
