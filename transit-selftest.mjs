import fs from 'fs';
global.window=global;
global.document={createElement:()=>({width:0,height:0,getContext:()=>({fillRect(){},fillText(){},measureText:()=>({width:10})})})};
class G{constructor(){this.children=[];this.position={set(){}};this.rotation={};this.userData={};}
 add(o){this.children.push(o)} traverse(f){f(this);this.children.forEach(c=>c.traverse&&c.traverse(f))}}
global.THREE={Group:G,BufferGeometry:class{setAttribute(){}setIndex(){}},Float32BufferAttribute:class{},
 Mesh:class extends G{constructor(g,m){super();this.geometry=g;this.material=m;this.isMesh=true}},
 MeshLambertMaterial:class{},MeshBasicMaterial:class{},PlaneGeometry:class{},
 CanvasTexture:class{},DoubleSide:2,SRGBColorSpace:'srgb'};
const data=JSON.parse(fs.readFileSync(new URL('./site/data/transit.json',import.meta.url)));
global.fetch=async()=>({json:async()=>data});
eval(fs.readFileSync(new URL('./site/transit-stops.js',import.meta.url),'utf8'));
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:(fail++,console.log('FAIL',m))};
ok(data.meta.counts.stops===662,'662 stops');
ok(data.meta.counts.bwat===296&&data.meta.counts.sarnia===366,'agency split');
ok(data.meta.counts.shelters_named===19,'19 named shelters');
ok(data.meta.counts.terminals===4,'4 terminals');
ok(PHTMTransit.eraState('BWAT',1900)==='streetcar','PH streetcar');
ok(PHTMTransit.eraState('BWAT',1970)===null,'PH hiatus absent');
ok(PHTMTransit.eraState('BWAT',2026)==='bus-modern','BWAT modern');
ok(PHTMTransit.eraState('Sarnia Transit',1900)==='streetcar','Sarnia streetcar');
ok(PHTMTransit.eraState('Sarnia Transit',1950)==='bus-early','Sarnia bus early');
ok(PHTMTransit.eraState('BWAT',1850)===null,'pre-transit absent');
for(const yr of [1900,1950,1970,2026]){
 const g=await PHTMTransit.build(yr,{groundY:()=>0});
 console.log(yr,g.userData.counts);
 ok(g.userData.counts.stops===PHTMTransit.census(data,yr),'census '+yr);
 if(yr===2026){ok(g.userData.counts.stops===662,'all stops 2026');
  ok(g.userData.counts.terminals===4,'terminals built');
  ok(g.userData.counts.routeLines>=25,'route lines');}
 if(yr===1970)ok(g.userData.counts.stops===366,'1970 Sarnia only, PH hiatus');
}
console.log(pass+' PASS '+fail+' FAIL');process.exit(fail?1:0);
