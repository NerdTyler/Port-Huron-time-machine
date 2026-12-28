import fs from 'fs';global.window={};global.THREE={Group:class{constructor(){this.children=[];this.userData={}}add(o){this.children.push(o)}},
BoxGeometry:class{rotateX(){}rotateY(){}translate(){}},Mesh:class{constructor(g,m){this.geometry=g;this.material=m}},MeshLambertMaterial:class{constructor(o){Object.assign(this,o)}}};
eval(fs.readFileSync(new URL('./site/plaza-demolished.js',import.meta.url),'utf8'));
const P=window.PHTMPlazaDemolished;let n=0;const ok=(c,m)=>{if(!c)throw Error(m);n++;console.log('PASS',m)};
ok(P.records.length===160,'160 records');ok(P.census(2004).homes===129,'129 homes 2004');
ok(P.census(2004).businesses===30,'30 businesses');ok(P.census(2004).church===1,'church');
ok(P.census(2008).standing<160&&P.census(2008).standing>0,'thinning 2008');
ok(P.census(2026).standing===0,'vacant 2026');ok(P.build(2004,()=>0).children.length>500,'geometry');
ok(P.build(1850,()=>0)===null,'absent 1850');console.log(n,'PASS');
