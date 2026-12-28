// Street View surroundings selftest (2026-12-26)
import fs from 'fs';
let pass=0, fail=0;
const ok=(c,m)=>{ if(c){pass++;console.log('PASS',m);} else {fail++;console.log('FAIL',m);} };
// THREE + document stubs
class Geo{ setAttribute(){} setIndex(){} }
globalThis.THREE={
  BufferGeometry:Geo,
  Float32BufferAttribute:class{constructor(a){this.array=a;}},
  MeshLambertMaterial:class{constructor(o){Object.assign(this,o);}},
  MeshBasicMaterial:class{constructor(o){Object.assign(this,o);}},
  CanvasTexture:class{},
  PlaneGeometry:class{},
  Mesh:class{constructor(g,m){this.geometry=g;this.material=m;this.position={set(){}};this.rotation={};}},
  Group:class{constructor(){this.children=[];} add(o){this.children.push(o);}},
  DoubleSide:2, SRGBColorSpace:'srgb'
};
globalThis.window=globalThis;
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>({
  fillRect(){},fillText(){},measureText:()=>({width:100}),
  set fillStyle(v){},set font(v){},set textAlign(v){},set textBaseline(v){}})})};
for(const f of ['site/streetview-surroundings.js','site/restaurants.js','site/bars.js','site/landmarks.js'])
  eval(fs.readFileSync(new URL('./'+f,import.meta.url),'utf8'));
const SV=window.PHTMStreetViewSurroundings;
ok(SV.places.length===21,'21 priority places: '+SV.places.length);
ok(SV.segments.length===14,'14 street segments: '+SV.segments.length);
let built=0,tris=0;
for(const p of SV.places){const g=SV.buildPlace(p,2026); if(g){built++;tris+=g.userData.tris;}}
ok(built===21,'all places build 2026: '+built);
ok(tris>4000,'surroundings tris '+tris);
let seg=0,stris=0;
for(const s of SV.segments){const g=SV.buildSegment(s,2026); if(g){seg++;stris+=g.userData.tris;}}
ok(seg===14,'all segments build 2026: '+seg);
ok(stris>6000,'street character tris '+stris);
// era gates
const mar=SV.places.find(p=>p.key==='maritime');
ok(SV.buildPlace(mar,2005)===null,'maritime absent 2005');
ok(!!SV.buildPlace(mar,2015)&&!!SV.buildPlace(mar,2024)&&!!SV.buildPlace(mar,2026),
   'maritime open/closed/vacant eras build');
ok(SV.buildPlace(SV.places.find(p=>p.key==='cheap'),2004)===null,'cheap context absent pre-2005');
ok(SV.buildSegment(SV.segments.find(s=>s.key==='ave24'),1960)===null,'24th strip absent 1960');
// wiring fix: landmarks + restaurants actually load
ok(window.PHTMLandmarks.placement.length>=60,'landmarks placements '+window.PHTMLandmarks.placement.length);
ok(window.PHTMRestaurants.restaurants.length===34,'restaurants 34');
const idx=fs.readFileSync(new URL('./site/index.html',import.meta.url),'utf8');
ok(idx.includes('landmarks.js?v=')&&idx.includes('restaurants.js?v=')&&
   idx.includes('streetview-surroundings.js?v='),'index script tags wired');
// interiors build
for(const k of ['raven','cheapCurrent','tedsSouth','vintage','mamaVicki']){
  const g=window.PHTMRestaurants.buildInterior(k,2026);
  ok(!!g&&g.userData.tris>200,k+' interior tris '+(g&&g.userData.tris));}
for(const k of ['caseys','lynchs']){
  const g=window.PHTMBars.buildInterior(k,2026);
  ok(!!g&&g.userData.tris>200,k+' interior tris '+(g&&g.userData.tris));}
// era labels
const el=fs.readFileSync(new URL('./site/era-labels.js',import.meta.url),'utf8');
ok(el.includes("SC4 Cinema at Sperry's")&&el.includes('demolished Feb 2025'),'era labels SC4 + Maritime');
console.log(fail?`FAILURES ${fail}`:'ALL PASS',`(${pass} pass)`);
process.exit(fail?1:0);
