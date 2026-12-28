import fs from 'fs';
global.window=global;
global.document={createElement:()=>({width:0,height:0,getContext:()=>({fillRect(){},fillText(){},measureText:()=>({width:10})})})};
class G{constructor(){this.children=[];this.position={set(){}};this.rotation={};this.userData={};}
 add(o){this.children.push(o)} traverse(f){f(this);this.children.forEach(c=>c.traverse&&c.traverse(f))}}
global.THREE={Group:G,BufferGeometry:class{setAttribute(){}setIndex(){}},Float32BufferAttribute:class{},
 Mesh:class extends G{constructor(g,m){super();this.geometry=g;this.material=m;this.isMesh=true}},
 MeshLambertMaterial:class{},MeshBasicMaterial:class{},PlaneGeometry:class{},
 CanvasTexture:class{},DoubleSide:2,SRGBColorSpace:'srgb'};
eval(fs.readFileSync(new URL('./site/koa-cabins.js',import.meta.url),'utf8'));
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:(fail++,console.log('FAIL',m))};
const K=PHTMKoa;
ok(K.site.addr==='5111 Lapeer Rd, Kimball','addr');
ok(K.site.reviews===1946,'reviews 1946');
ok(K.cabins.length===146,'146 measured footprints '+K.cabins.length);
ok(K.census(2026).rustic===134,'134 rustic');
ok(K.census(2026).deluxe===12,'12 deluxe');
ok(K.census(2026).standing===146,'standing 2026');
ok(K.build(1990)===null,'absent 1990 modern gate');
ok(K.census(1950).standing===0,'none 1950');
const g=K.build(2026);ok(!!g,'builds 2026');
ok(g.userData.cabins===146,'userData cabins');
ok(g.children.length>146,'cabins + layout meshes '+g.children.length);
ok(K.cabins.every(c=>c.x>-6800&&c.x<-5900&&c.z>1500&&c.z<2350),'all in resort box');
ok(K.cabins.filter(c=>c.fam==='deluxe').every(c=>c.w>=10.2),'deluxe longer');
ok(/no bath/.test(K.interiors.rustic),'rustic interior no bath');
ok(/estimated/.test(K.interiors.deluxe),'deluxe interior labelled');
console.log(pass+' PASS, '+fail+' FAIL');
process.exit(fail?1:0);
