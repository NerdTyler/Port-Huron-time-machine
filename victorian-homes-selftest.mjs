import fs from 'fs';
global.window=global;
global.document={createElement:()=>({width:0,height:0,getContext:()=>({fillRect(){},fillText(){},measureText:()=>({width:10})})})};
class G{constructor(){this.children=[];this.position={set(){}};this.rotation={};this.userData={};}
 add(o){this.children.push(o)} traverse(f){f(this);this.children.forEach(c=>c.traverse&&c.traverse(f))}}
global.THREE={Group:G,BufferGeometry:class{setAttribute(){}setIndex(){}},Float32BufferAttribute:class{},
 Mesh:class extends G{constructor(g,m){super();this.geometry=g;this.material=m;this.isMesh=true}},
 MeshLambertMaterial:class{},MeshBasicMaterial:class{},PlaneGeometry:class{},
 CanvasTexture:class{},DoubleSide:2,SRGBColorSpace:'srgb'};
eval(fs.readFileSync(new URL('./site/victorian-homes.js',import.meta.url),'utf8'));
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:(fail++,console.log('FAIL',m))};
const V=PHTMVictorian,H=V.houses,by=k=>H.find(r=>r.key===k);
ok(H.length===13,'13 records');
ok(H.filter(r=>r.hero).length===5,'5 heroes');
ok(by('castle').addr==='1719 Military St'&&by('castle').form==='stone-turret','castle stone turret');
ok(!by('castle').porch,'castle NO wraparound porch');
ok(by('castle').lawn===1,'castle elevated lawn');
ok(by('jenkinson').wall===0x1f4d46&&by('jenkinson').porch==='wrap','jenkinson teal wraparound');
ok(by('davidson').form==='eastlake'&&by('davidson').from===1890,'davidson eastlake 1890');
ok(by('davidson').wall!==by('castle').wall,'davidson NOT stone');
ok(by('court-turret').template&&by('court-turret').posEst,'court turret template estimated');
ok(!H.some(r=>/816 Court/.test(r.addr)),'816 Court not assigned');
ok(by('lawrence').accentOnly&&by('lawrence').interior==='public-generic','lawrence accent public');
ok(H.filter(r=>r.key.startsWith('qa-')).length===7,'7 variants');
ok(by('qa-1229-7th').from===1896&&by('qa-1229-7th').porch==='wrap','1229 7th 1896 wrap');
ok(!H.some(r=>/Secory|James Davidson/.test(r.name)),'identity GAP unlabelled');
ok(by('pinegrove-stone').template&&by('pinegrove-stone').posEst,'pine grove template');
ok(H.every(r=>r.interior==='public-generic'||!r.interior),'private interiors GAP');
ok(V.build(by('castle'),1880)===null,'castle absent 1880');
ok(V.build(by('davidson'),1889)===null,'davidson absent 1889');
for(const yr of [1900,1950,2026]){
  let tris=0,n=0;
  for(const r of H){const g=V.build(r,yr);if(g){n++;tris+=g.userData.tris;
    ok(g.userData.tris>200,r.key+' tris '+yr);}}
  console.log(yr,'standing',n,'tris',tris,V.census(yr));
  ok(n===V.census(yr).standing,'census '+yr);
}
ok(V.census(2026).standing===13,'all standing 2026');
ok(V.census(2026).templates===2,'2 templates');
for(const s of V.segments){
  ok(V.buildSegment(s,1880)===null,s.key+' absent 1880');
  const g=V.buildSegment(s,2026);ok(g&&g.userData.tris>500,s.key+' built');
}
const idx=fs.readFileSync(new URL('./site/index.html',import.meta.url),'utf8');
ok(idx.includes('victorian-homes.js'),'index loads module');
const mp=fs.readFileSync(new URL('./site/models-program.js',import.meta.url),'utf8');
ok(mp.includes('PHTMVictorian'),'integrator wired');
console.log(pass+' PASS '+fail+' FAIL');process.exit(fail?1:0);
