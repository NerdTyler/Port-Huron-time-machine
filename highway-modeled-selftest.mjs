// the maintainer QA 2026-12-26: highway only on aerial, not modeled road.
import fs from 'fs';
const s=JSON.parse(fs.readFileSync('site/data/streets.json'));
const t=JSON.parse(fs.readFileSync('site/data/traffic.json'));
const html=fs.readFileSync('site/index.html','utf8');
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log(c?'PASS':'FAIL',m)};
const m=new Map();
for(const e of t.edges)m.set(e[9].reduce((a,v,i)=>a+(i%2?',':(i?';':''))+v,''),e);
let bridge=0,skipped=0,near=0,nearKm=0;
for(const seg of s.segments){
 const e=m.get(seg.pts.map(p=>p.join(',')).join(';'));
 if(e&&e[12]){bridge++;if(seg.name==='Blue Water Bridge')skipped++;
  if(seg.class.startsWith('motorway')&&seg.pts.some(([x,z])=>x>0&&x<2200&&z>-600&&z<1400)){near++;nearKm+=seg.len_m/1000}}
}
ok(bridge>100,`bridge-flagged segments ${bridge}`);
ok(skipped>0&&skipped<20,`only BW hero skipped ${skipped}`);
ok(near>=40,`plaza motorway bridge segs now modeled ${near} (${nearKm.toFixed(1)} km)`);
ok(html.includes("seg.name==='Blue Water Bridge'"),'skip narrowed to BW hero');
ok(html.includes('if(isBridgeSeg&&te)yProf=te[11]'),'ribbon on elevation profile');
ok(html.includes('2-lane oneway freeway divider'),'freeway lane divider markings');
ok(html.includes('oneway left yellow'),'edge line colors');
ok(html.includes('weathered concrete, darker than aerial'),'concrete reads modeled');
console.log(`${pass} PASS ${fail} FAIL`);process.exit(fail?1:0);
