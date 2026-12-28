// the maintainer 2026-12-26: "It still feels like a lot of trees are missing"
import fs from 'fs';
const html=fs.readFileSync('site/index.html','utf8');
const trees=JSON.parse(fs.readFileSync('site/data/trees.json')).t;
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log(c?'PASS':'FAIL',m)};
ok(html.includes('Anchor to present'),'era growth anchored to 2026 observed crown');
ok(html.includes('fill-calibrated'),'crown fill calibration present');
ok(html.includes('list.length*0.70'),'mobile LOD 70% (was 55%)');
ok(html.includes('DECKLIKE?3400:4200'),'tree cull radius deck 3400 / desktop 4200');
ok(trees.length===601375,'tree count 601375');
// simulate seeded age curve: raw 2026 area factor vs anchored
const MATURE={0:35,1:60,2:45,3:30,4:25,5:30},LIFE={0:100,1:150,2:90,3:60,4:50,5:70};
const grow=(t,y)=>{const h=((Math.sin(t[0]*12.9898+t[1]*78.233)*43758.5453)%1+1)%1;
 const life=LIFE[t[3]],mat=MATURE[t[3]];
 let born=h<0.05?1780+h*1600:1860+Math.pow((h-0.05)/0.95,1.35)*160,age=y-born;
 if(age>life){born+=life*0.85;age=y-born} if(age<0)return 0;
 let v=0.12+0.88/(1+Math.exp(-(age-mat*0.45)/(mat*0.22)));
 if(age>life*0.85)v*=Math.max(0.35,1-(age-life*0.85)/(life*0.3)); return v};
let raw=0,anch=0,past=0;
for(const t of trees){const g=grow(t,2026);raw+=g*g;anch+=1;
 const gn=g>0.01?Math.min(1,grow(t,1950)/g):grow(t,1950);past+=gn*gn}
console.log('raw 2026 area factor',(raw/trees.length).toFixed(3),
 'anchored',(anch/trees.length).toFixed(3),'1950 anchored area',(past/trees.length).toFixed(3));
ok(raw/trees.length<0.75,'raw curve indeed shrank present canopy (bug proven)');
ok(past/trees.length<0.85,'1950 still smaller than present (era preserved)');
console.log(pass+' PASS, '+fail+' FAIL');process.exit(fail?1:0);
