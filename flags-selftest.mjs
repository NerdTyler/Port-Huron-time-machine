// Flags selftest: era kinds, star counts, site builds per era.
import fs from 'fs';
global.document={createElement:()=>({width:0,height:0,getContext:()=>new Proxy({},{get:(t,p)=>{
 if(p==='measureText')return()=>({width:10});
 if(p==='createLinearGradient')return()=>({addColorStop(){}});
 return typeof p==='string'?(()=>{}):undefined;},
 set:()=>true})})};
class V{constructor(){this.userData={};this.children=[];this.position={set(){}};this.rotation={};}
 add(c){this.children.push(c)} traverse(f){f(this);this.children.forEach(c=>c.traverse&&c.traverse(f))}}
global.THREE={Group:V,Mesh:class extends V{constructor(g,m){super();this.geometry=g;this.material=m;this.isMesh=true}},
 CylinderGeometry:class{},SphereGeometry:class{},PlaneGeometry:class{},
 MeshLambertMaterial:class{constructor(o){Object.assign(this,o)}},
 CanvasTexture:class{},SRGBColorSpace:'srgb',DoubleSide:2};
eval(fs.readFileSync(new URL('./site/flags.js',import.meta.url),'utf8'));
const F=globalThis.PHTMFlags;let fail=0;
const eq=(a,b,m)=>{if(a!==b){console.log('FAIL',m,a,'!=',b);fail++}};
eq(F.usStars(1850),31,'1850 stars');eq(F.usStars(1863),35,'1863');
eq(F.usStars(1911),46,'1911');eq(F.usStars(1912),48,'1912');
eq(F.usStars(1959),49,'1959');eq(F.usStars(1960),50,'1960');
eq(F.flagKind('canada',1860),'unionjack','ca1860');
eq(F.flagKind('canada',1900),'redensign1868','ca1900');
eq(F.flagKind('canada',1930),'redensign1921','ca1930');
eq(F.flagKind('canada',1960),'redensign1957','ca1960');
eq(F.flagKind('canada',1965),'canada1965','ca1965');
eq(F.flagKind('canadaGov',1930),'unionjack','gov1930');
eq(F.flagKind('ontario',1964),null,'on1964');
eq(F.flagKind('michigan',1860),'michigan1837','mi1860');
eq(F.flagKind('powmia',1971),null,'pow1971');
for(const y of [1850,1880,1911,1938,1955,1965,1993,2026]){
 const g=F.build(y,()=>0),c=g.userData.counts;
 console.log(y,JSON.stringify(c));
 if(y===2026&&(c.sites<45||c.poles<55)){console.log('FAIL counts 2026');fail++}
 if(y===1850&&c.sites>3){console.log('FAIL 1850 too many');fail++}
 // cloth meshes flagged noMerge
 let cloth=0;g.traverse(o=>{if(o.userData&&o.userData.noMerge)cloth++});
 eq(cloth,c.poles,'cloth==poles '+y);
}
console.log(fail?'FAIL '+fail:'ALL PASS');process.exit(fail?1:0);
