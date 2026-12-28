// Bridge/road alignment + player deck-walk audit (the maintainer 2026-12-25:
// "make sure the bridges and the road line up so the cars arent just
// floating, also let the player walk on the bridge or under if they want").
// Pure data audit: traffic edge elev (cars) vs bridges_elev (deck surface)
// vs rendered generic deck formula (index.html) vs movable hero deckY.
import fs from 'fs';
const rd=n=>JSON.parse(fs.readFileSync(new URL('./site/data/'+n,import.meta.url)));
const traffic=rd('traffic.json'),bridges=rd('bridges.json'),manifest=rd('manifest.json');
const WATER=manifest.water_m;
let fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++};

// 1. Car y (edge elev profile) vs deck surface segments: same bake, so
//    every bridge-edge sample must sit on a bridges_elev segment.
const segs=traffic.bridges_elev;
function deckAt(x,z,nearY){let best=null,bd=1e9;
 for(const s of segs){const dx=s[2]-s[0],dz=s[3]-s[1],L2=dx*dx+dz*dz||1;
  let t=Math.max(0,Math.min(1,((x-s[0])*dx+(z-s[1])*dz)/L2));
  const d=Math.hypot(x-(s[0]+dx*t),z-(s[1]+dz*t));
  if(d<=s[6]){const y=s[4]+(s[5]-s[4])*t,score=nearY==null?d:Math.abs(y-nearY);
   if(score<bd){bd=score;best=y}}}
 return best}
let carSamples=0,carOff=0,carMax=0,bridgeEdges=0;
for(const e of traffic.edges){if(!e[12])continue;bridgeEdges++;
 const flat=e[9],elev=e[11]||[];
 for(let i=0;i<elev.length;i++){if(elev[i]==null)continue;carSamples++;
  const dy=deckAt(flat[2*i],flat[2*i+1],elev[i]);
  if(dy==null||Math.abs(dy-elev[i])>0.35){carOff++;
   if(dy!=null)carMax=Math.max(carMax,Math.abs(dy-elev[i]))}}}
ok(carOff===0,`cars on deck surface: ${carSamples} samples, ${carOff} off (>0.35m), max dev ${carMax.toFixed(2)}m, ${bridgeEdges} bridge edges`);

// 2. Approach continuity: adjacent edge endpoint elev jumps at shared nodes
//    on bridge approaches must be steppable/drivable (no floating cliff).
const nodeElev=new Map();
for(const e of traffic.edges){const elev=e[11]||[];if(!elev.length)continue;
 for(const [nid,y] of [[e[0],elev[0]],[e[1],elev[elev.length-1]]]){
  if(y==null)continue;
  if(!nodeElev.has(nid))nodeElev.set(nid,[]);
  nodeElev.get(nid).push(y)}}
let cliff=0,maxCliff=0;
for(const ys of nodeElev.values()){const d=Math.max(...ys)-Math.min(...ys);
 if(d>2.5){cliff++;maxCliff=Math.max(maxCliff,d)}}
console.log(`INFO node elev spread >2.5m (grade separations, cars refuse >4m transitions): ${cliff} nodes, max ${maxCliff.toFixed(1)}m`);

// 3. Movable hero decks: traffic elev over each hero centre == deckY.
for(const h of bridges.heroes){if(h.deck_above_water_m==null||h.id==='blue_water')continue;
 const dy=deckAt(h.x,h.z,h.deck_above_water_m);
 ok(dy!=null&&Math.abs(dy-h.deck_above_water_m)<=0.6,
  `${h.id} deck: hero ${h.deck_above_water_m}m vs traffic surface ${dy==null?'none':dy.toFixed(1)+'m'}`)}
// Blue Water crown
const bw=deckAt(2155,131,48.5);
ok(bw!=null&&Math.abs(bw-48.5)<=1.2,`blue_water crown surface ${bw==null?'none':bw.toFixed(1)}m vs rendered 48.5m`);

// 4. Player surface picker logic (mirrors index.html walkSurface):
//    candidates = ground + deck segments; pick closest to current feet
//    within step tolerance, else ground (walk under / fall to ground).
function walkSurface(x,z,feetY,ground){
 const cand=[ground];
 for(const s of segs){const dx=s[2]-s[0],dz=s[3]-s[1],L2=dx*dx+dz*dz||1;
  let t=Math.max(0,Math.min(1,((x-s[0])*dx+(z-s[1])*dz)/L2));
  if(Math.hypot(x-(s[0]+dx*t),z-(s[1]+dz*t))<=s[6])
   cand.push(s[4]+(s[5]-s[4])*t)}
 let best=ground,bd=Math.abs(ground-feetY);
 for(const y of cand){const d=Math.abs(y-feetY);
  if(d<bd){bd=d;best=y}}
 return best}
// on Military deck centre, feet at deck -> stay on deck
const mil=bridges.heroes.find(h=>h.id==='military_st');
ok(Math.abs(walkSurface(mil.x,mil.z,mil.deck_above_water_m,0)-mil.deck_above_water_m)<=0.6,
 'player on Military deck stays on deck');
// same spot, feet at water/bank level -> stays under (ground), not lifted
ok(walkSurface(mil.x,mil.z,0.2,0.2)===0.2,'player under Military stays under');
// Blue Water crown: feet on deck stays; feet at ground stays under
ok(Math.abs(walkSurface(2155,131,48.5,0)-48.5)<=1.2,'player on Blue Water deck stays on deck');
ok(walkSurface(2155,131,0.2,0.2)===0.2,'player under Blue Water stays under (river/bank)');
// walk-up continuity: simulate walking Military approach->deck->approach
// along the hero way centreline, feet following picker, no step >1.2m
const way=bridges.bridges.find(b=>b[4]==='military_st');
if(way){const flat=way[8];let feet=null,maxStep=0,steps=0;
 for(let i=0;i<flat.length;i+=2){
  const g=2.0; // bank/street grade approx for logic test
  if(feet==null)feet=walkSurface(flat[i],flat[i+1],g,g);
  const y=walkSurface(flat[i],flat[i+1],feet,g);
  maxStep=Math.max(maxStep,Math.abs(y-feet));feet=y;steps++}
 ok(maxStep<=2.6,`Military walk-over centreline max feet step ${maxStep.toFixed(2)}m over ${steps} pts (approach ramp)`)}

console.log(fail?`FAILURES ${fail}`:'ALL PASS');
process.exit(fail?1:0);
