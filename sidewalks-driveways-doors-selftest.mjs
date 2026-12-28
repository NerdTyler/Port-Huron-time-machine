// Audit assertions for the maintainer 2026-12-27 sidewalk/driveway/door slice.
import fs from 'node:fs';
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:(fail++,console.log('FAIL',m))};
const idx=fs.readFileSync('site/index.html','utf8');
const bld=JSON.parse(fs.readFileSync('site/data/buildings.json','utf8'));
const streets=JSON.parse(fs.readFileSync('site/data/streets.json','utf8'));
const tiers={0:0,1:0,2:0,3:0};let doorBad=0;
for(const r of bld.b){const d=r[6];tiers[d?d[4]:0]++;
 if(d&&(Math.abs(Math.hypot(d[2],d[3])-1)>0.02))doorBad++;}
ok(tiers[1]===4&&tiers[2]===103455&&tiers[3]===6355,'door tiers '+JSON.stringify(tiers));
ok(doorBad===0,'door normals unit');
ok(idx.includes('doorFront(cx,cz,doorRec)'),'renderer uses baked door facing');
ok(idx.includes("seg.service==='driveway'"),'driveway double-draw skip');
ok(idx.includes('frontageCount'),'sidewalk frontage presence');
ok(idx.includes('SURF.sidewalk')&&idx.includes('SURF.driveway'),'slab surfaces');
ok(idx.includes('drivewayStats')&&idx.includes('sidewalkStats'),'stats exported');
const drvSegs=streets.segments.filter(s=>s.class==='service'&&s.service==='driveway').length;
ok(drvSegs===12660,'service driveway segments '+drvSegs);
ok(streets.driveways.length===12291,'mapped driveways');
ok(streets.footways.filter(f=>f.subtype==='sidewalk').length===3171,'mapped sidewalks');
console.log(`sidewalks-driveways-doors selftest ${pass} PASS ${fail} FAIL`);
process.exit(fail?1:0);
