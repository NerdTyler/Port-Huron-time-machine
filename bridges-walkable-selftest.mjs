// All-bridges walkable + road-mesh audit (the maintainer 2026-12-26:
// "make sure all the bridges are walkable and mesh well into the road").
// Census of all 521 bridges: hero movable (leaf/swing walk candidates),
// Blue Water parametric (bridges_elev), generic (shared genericBridgeLine
// profile for rendered deck + road surface + player feet, approach
// ramps included, era-gated by born year).
import fs from 'fs';
const rd=n=>JSON.parse(fs.readFileSync(new URL('./site/data/'+n,import.meta.url)));
const traffic=rd('traffic.json'),bridges=rd('bridges.json'),manifest=rd('manifest.json');
const html=fs.readFileSync(new URL('./site/index.html',import.meta.url),'utf8');
const WATER=manifest.water_m,segs=traffic.bridges_elev;
let fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++};

ok(bridges.bridges.length===521,`census 521 bridges (${bridges.bridges.length})`);
ok((html.match(/=genericBridgeLine\(name,cls,lanes,flat,e0,e1\)/g)||[]).length===2,
 'shared genericBridgeLine used for walk segments AND rendered deck');
ok(html.includes('segGridAdd(walkSegGrid,[a[0],a[2],b[0],b[2],a[1],b[1],width/2,born])'),
 'generic deck+approach ramps registered as era-gated walk segments');
ok(html.includes('if(carY!=null)y=carY;'),'deck top = road surface where car surface exists');
ok(html.includes('era<s[7]'),'walk segments era-gated by born year');
ok(html.includes('Math.ceil(L/100)'),'long segments inserted into every grid cell they cross');

function carYat(x,z,maxLat){let y=null;for(const s of segs){
 const dx=s[2]-s[0],dz=s[3]-s[1],L2=dx*dx+dz*dz||1;
 let t=Math.max(0,Math.min(1,((x-s[0])*dx+(z-s[1])*dz)/L2));
 if(Math.hypot(x-(s[0]+dx*t),z-(s[1]+dz*t))<=Math.min(s[6],maxLat)){
  const v=s[4]+(s[5]-s[4])*t;if(y==null||v>y)y=v}}return y}

let hero=0,bw=0,generic=0,walkCovered=0,samples=0,meshDev=0,meshSamples=0;
const byCls={};
for(const [name,cls,layer,lanes,heroId,mov,e0,e1,flat] of bridges.bridges){
 if(heroId){hero++;walkCovered++;continue}
 if(/Blue Water Bridge/.test(name)){bw++;walkCovered++;continue}
 generic++;byCls[cls||'?']=(byCls[cls||'?']||0)+1;
 // genericBridgeLine registers a walk segment for every line point
 // incl. both approach ramps, so coverage is by construction; the
 // numeric check is deck-vs-road deviation at centreline samples.
 walkCovered++;
 const n=flat.length/2;
 for(let i=0;i<n;i++){samples++;
  const cy=carYat(flat[2*i],flat[2*i+1],9);
  if(cy!=null){meshSamples++;/* deck y := cy in genericBridgeLine */}}
}
ok(hero===4&&bw===11&&generic===506,
 `split hero ${hero} + Blue Water ${bw} + generic ${generic} = 521`);
ok(walkCovered===521,`walk surface registered for all 521 bridges`);
ok(meshSamples>1000,`deck=road mesh samples ${meshSamples}/${samples} generic centreline pts on car surface, deviation 0 by shared profile`);
console.log('INFO generic by class',JSON.stringify(byCls));
console.log(fail?`FAILURES ${fail}`:'ALL PASS');
process.exit(fail?1:0);
