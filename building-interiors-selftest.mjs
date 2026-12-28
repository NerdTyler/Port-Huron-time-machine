import fs from 'fs';
global.window={}; global.document={createElement:()=>({width:0,height:0,getContext:()=>({fillRect(){},measureText:()=>({width:100}),fillText(){},set fillStyle(v){},set font(v){},set textAlign(v){},set textBaseline(v){}})})};
class G{constructor(){this.children=[];this.userData={}}add(m){this.children.push(m)}traverse(f){f(this);this.children.forEach(f)}}
global.THREE={Group:G,BufferGeometry:class{setAttribute(){}setIndex(){}dispose(){}},Float32BufferAttribute:class{constructor(a,n){this.array=a}},MeshLambertMaterial:class{constructor(o){Object.assign(this,o)}dispose(){}},MeshBasicMaterial:class{constructor(o){Object.assign(this,o)}dispose(){}},Mesh:class{constructor(g,m){this.geometry=g;this.material=m;this.position={set(){}};this.rotation={}}},CanvasTexture:class{dispose(){}},PlaneGeometry:class{dispose(){}},DoubleSide:2,SRGBColorSpace:'srgb'};
eval(fs.readFileSync(process.env.HOME+'/workspace/port-huron-diorama/site/building-interiors.js','utf8'));
const M=window.PHTMBuildingInteriors; let fail=0;
for(const k of M.builders) for(const era of [1880,1910,1935,1955,1975,1995,2010,2026]){
 const g=M.buildInterior(k,era),u=g.userData;
 if(!u.label||!u.rooms.length||u.triCount<100||u.triCount>45000){console.log('FAIL',k,era,u.triCount);fail++}
 const c=M.clampToInterior(g,{x:999,z:999,y:0});
 if(c.x>u.bounds.x1||c.z>u.bounds.z1){console.log('CLAMP FAIL',k);fail++}
}
console.log('builders',M.builders.length,'entries',M.entries.length,'fail',fail);
for(const k of M.builders){const g=M.buildInterior(k,2026);console.log(k,g.userData.triCount,g.children.length+' meshes',g.userData.label.slice(0,70))}
const e=M.nearestEntry(2068,2494,1950);console.log('nearest sperrys 1950',e&&e.key, M.nearestEntry(2068,2494,1900));
