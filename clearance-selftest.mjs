// Bridge clearance audit (the maintainer 2026-12-24 "bridges have space under for boats")
// Documented clearances: research-bridges.md / research-bluewater-bridge.md
import fs from 'fs';
const traffic=fs.readFileSync(new URL('./site/traffic.js',import.meta.url),'utf8');
const index=fs.readFileSync(new URL('./site/index.html',import.meta.url),'utf8');
let fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++};
// air drafts from boatMesh geometry tops
const air={freighter:26.5,steamer:21.5,ferry:14,sail:11.7,pleasure:3.0,indexBoat:7.1};
// Blue Water main span underside ~46m documented (152ft 1938 / 155ft 1997)
ok(air.freighter<46&&air.steamer<46,'freighter/steamer air draft < Blue Water 46m clearance');
// channel crosses under main span, not east approach (deckY floor 15m)
ok(traffic.includes('[2150,300]')&&!traffic.includes('[3050,300]'),
 'river channel rerouted under main span x~2150');
// draws: closed clearances documented; tall boats must request+hold
const draws={military_st:4.0,seventh_st:3.7,tenth_st:5.5,gtw_cn_rail:4.3};
for(const[id,clr]of Object.entries(draws))
 ok(air.sail>clr&&air.indexBoat>clr,`${id} sail/index mast > closed ${clr}m -> opening required`);
ok(air.pleasure<Math.min(...Object.values(draws)),
 'pleasure 3.0m fits under all closed draws');
ok(traffic.includes('__drawRequests')&&traffic.includes('holdAt'),
 'traffic boats request opening + hold before span');
ok(index.includes('__drawRequests')&&index.includes('rec.angle<0.95'),
 'index opens on request + own boats hold until leaf up');
// generic decks over water: deck>=4.6, drop 0.85 -> underside 3.75 > 3.0
ok(index.includes('y=Math.max(y,4.6)'),'generic water decks raised, underside 3.75m');
ok(index.includes('clearance_v_m!=null'),'hero-duplicate footway decks suppressed');
// simulated draw transit: boat 5m/s, leaf 0.16rad/s to 1.12, request at 420m,
// hold 42m+len/2 before centre -> leaf full long before arrival, 0 clip
for(const speed of[4,7.5,16]){
 let s=-420,angle=0,clip=0;
 for(let t=0;t<300;t+=0.05){
  const target=(s>-420&&s<140)?1.12:0;
  angle+=Math.max(-0.16*0.05,Math.min(0.16*0.05,target-angle));
  if(s<0&&angle<0.95&&s>-47.5)s=-47.5; // hold (len 11)
  s+=speed*0.05;
  if(Math.abs(s)<14&&angle<0.95)clip++;
  if(s>200)break;
 }
 ok(clip===0,`sim transit ${speed}m/s: 0 leaf clips`);
}
console.log(fail?`${fail} FAIL`:'ALL PASS');process.exit(fail?1:0);
