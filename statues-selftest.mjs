// Statues selftest: era gates + tri sanity with stub THREE.
global.THREE={Group:class{constructor(){this.children=[];this.userData={};}add(o){this.children.push(o);}},
 BufferGeometry:class{setAttribute(){}setIndex(){}},Float32BufferAttribute:class{},
 Mesh:class{constructor(g,m){this.geometry=g;this.material=m;this.position={set(){}};this.rotation={};}},
 MeshLambertMaterial:class{},MeshBasicMaterial:class{},PlaneGeometry:class{},
 CanvasTexture:class{},SRGBColorSpace:1,DoubleSide:2};
global.document={createElement:()=>({getContext:()=>({fillRect(){},measureText:()=>({width:10}),fillText(){}})})};
await import('./site/statues.js');
const S=globalThis.PHTMStatues;let fail=0;
for(const p of S.placement){const b=S.builders[p.builder];
 const before=b({year:p.yearFrom-1}),at=b({year:p.yearFrom}),now=b({year:2026});
 const ok=before.userData.absent&&!at.userData.absent&&now.children.length>0;
 console.log(p.builder,p.yearFrom,ok?'OK':'FAIL','meshes',now.children.length);
 if(!ok)fail++;}
console.log('inventory',S.inventory.length,'placement',S.placement.length,'fail',fail);
process.exit(fail?1:0);
