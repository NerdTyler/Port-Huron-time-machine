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
eval(fs.readFileSync(new URL('./site/memorial-stadium.js',import.meta.url),'utf8'));
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:(fail++,console.log('FAIL',m))};
const M=PHTMMemorialStadium;
ok(M.site.addr==='860 24th St, Port Huron','addr');
ok(M.site.from===1946,'from 1946');
ok(M.site.x===-179&&M.site.z===2840,'coords');
ok(M.build(1944)===null,'absent 1944');
ok(M.census(1945).construction===1&&M.census(1945).standing===0,'1945 construction');
ok(!!M.build(1945),'builds 1945 construction');
ok(M.census(1946).standing===1,'standing 1946');
ok(M.census(1946).seats===5000,'5000 seats 1946 documented');
ok(M.census(2026).seats===5500,'5500 later labelled');
ok(/labelled/.test(M.census(2026).seatsConflict),'seat conflict labelled');
ok(M.census(1946).diamonds===2&&M.census(2026).diamonds===8,'diamond phasing est');
ok(M.census(1946).pool===0&&M.census(2026).pool===1,'pool not 1946, later');
ok(M.census(2026).poolGateEst===1,'pool gate estimated');
const g=M.build(2026);ok(!!g,'builds 2026');
ok(g.userData.counts.standing===1,'userData standing');
ok(g.userData.tris>1000,'tris '+g.userData.tris);
ok(vegReg>=2,'veg registered '+vegReg);
const src=fs.readFileSync(new URL('./site/memorial-stadium.js',import.meta.url),'utf8');
ok(/MEMORIAL STADIUM/.test(src),'sign text');
ok(/IN MEMORY OF THOSE WHO SERVED/.test(src),'memorial wall sign');
ok(/no names invented/.test(src),'names honesty');
const mp=fs.readFileSync(new URL('./site/models-program.js',import.meta.url),'utf8');
ok(/PHTMMemorialStadium/.test(mp),'wired models-program');
const idx=fs.readFileSync(new URL('./site/index.html',import.meta.url),'utf8');
ok(/memorial-stadium\.js/.test(idx),'script tag index');
const bl=fs.readFileSync(new URL('./site/building-lookup.js',import.meta.url),'utf8');
ok(/Memorial Recreation Park/.test(bl),'lookup alias');
const labels=JSON.parse(fs.readFileSync(new URL('./site/data/labels.json',import.meta.url),'utf8'));
ok(labels.labels.some(l=>l.id==='memorial-stadium'),'exhibit label');
console.log(pass+' PASS, '+fail+' FAIL');
process.exit(fail?1:0);
