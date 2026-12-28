import fs from 'fs';
global.window=global;
global.document={createElement:()=>({width:0,height:0,getContext:()=>({fillRect(){},fillText(){},measureText:()=>({width:10})})})};
class G{constructor(){this.children=[];this.position={set(){}};this.rotation={};this.userData={};}
 add(o){this.children.push(o)} traverse(f){f(this);this.children.forEach(c=>c.traverse&&c.traverse(f))}}
global.THREE={Group:G,BufferGeometry:class{setAttribute(){}setIndex(){}},Float32BufferAttribute:class{},
 Mesh:class extends G{constructor(g,m){super();this.geometry=g;this.material=m;this.isMesh=true}},
 MeshLambertMaterial:class{},MeshBasicMaterial:class{},PlaneGeometry:class{},
 CanvasTexture:class{},DoubleSide:2,SRGBColorSpace:'srgb'};
eval(fs.readFileSync(new URL('./site/tunnels.js',import.meta.url),'utf8'));
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:(fail++,console.log('FAIL',m))};
const T=PHTMTunnels, gy=()=>2;
ok(T.car.x===1123&&T.car.z===233,'car tunnel at Pine Grove under plaza');
ok(T.eraState(1900).car==='none','no car tunnel pre-bridge');
ok(T.eraState(1950).car==='girder-overpass','1950 girder overpass');
ok(T.eraState(2026).car==='embankment-tunnel','2026 embankment tunnel');
ok(T.eraState(1880).rail==='none','no rail tunnel 1880');
ok(T.eraState(1890).rail==='construction','1890 construction');
ok(T.eraState(1930).rail==='old-bore','1930 old bore');
ok(T.eraState(2026).rail==='new-bore-old-sealed','2026 new bore old sealed');
ok(T.eraState(2026).railName==='Paul M. Tellier Tunnel','Tellier name 2004+');
ok(T.eraState(1990).railName==='St. Clair Tunnel','St Clair name pre-2004');
ok(T.rail.oldLen===1836&&T.rail.oldDia===6.05,'old bore documented size');
ok(T.rail.newLen===1868&&T.rail.newDia===8.4,'new bore documented size');
ok(T.build(1850,gy)===null,'nothing 1850');
for(const y of [1890,1930,1950,1993,2026]){
 const g=T.build(y,gy);ok(!!g&&g.children.length>3,'builds '+y);
 ok(g.userData.tris>500,'tris '+y+' '+g.userData.tris);}
ok(T.build(2026,gy).userData.counts.carTunnel===1,'car tunnel count');
ok(T.build(2026,gy).userData.counts.railBores===2,'two bores 2026');
ok(T.build(2026,gy).userData.counts.railSealed===1,'old sealed');
ok(T.build(1930,gy).userData.counts.railBores===1,'one bore 1930');
ok(T.census(2026).bores===2,'census bores');
// traffic tunnel hide/dip logic present
const tr=fs.readFileSync(new URL('./site/traffic.js',import.meta.url),'utf8');
ok(/inTunnel\(p\.x,p\.z\)\)continue/.test(tr),'trains hidden in bore');
ok(/tunnelDip/.test(tr),'approach dip');
ok(/era<1994\?27\*blend/.test(tr),'pre-1994 old bore offset');
// wiring
const idx=fs.readFileSync(new URL('./site/index.html',import.meta.url),'utf8');
ok(/tunnels\.js\?v=/.test(idx),'index loads tunnels');
const mp=fs.readFileSync(new URL('./site/models-program.js',import.meta.url),'utf8');
ok(/PHTMTunnels\.build/.test(mp),'models-program builds tunnels');
const bl=fs.readFileSync(new URL('./site/building-lookup.js',import.meta.url),'utf8');
ok(/Blue Water Bridge tunnel/.test(bl)&&/Tellier/.test(bl),'lookup aliases');
const labels=JSON.parse(fs.readFileSync(new URL('./site/data/labels.json',import.meta.url),'utf8'));
ok(labels.labels.some(l=>l.id==='pine-grove-car-tunnel'),'car label');
ok(labels.labels.some(l=>l.id==='st-clair-rail-tunnel'),'rail label');
console.log(pass+' PASS, '+fail+' FAIL');
process.exit(fail?1:0);
