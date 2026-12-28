// House interiors + floor-count audit (the maintainer 2026-12-26)
import fs from 'fs';
const I=(await import('./site/interiors.js')).default||globalThis.PHTMInteriors;
const D=(await import('./site/models-interior-depth.js')).default||globalThis.PHTMInteriorDepth;
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log(c?'PASS':'FAIL',m)};
const b=JSON.parse(fs.readFileSync('site/data/buildings.json'));
ok(b.b.every(x=>x.length===6&&x[5]>=1),'all 148666 buildings ship stories field: '+b.b.length);
const houses=b.b.filter(x=>['house','detached','terrace'].includes(b.kinds[x[1]]));
ok(houses.length===75015,'houses '+houses.length);
const elig=houses.filter(x=>x[0]>=2.5&&x[0]<=12);
console.log('enterable-height houses',elig.length);
for(const st of [1,1.25,1.5,1.75,2,2.5,3]){
 const d=I.describeInterior({archetype:'foursquare',yearBuilt:1913,eraYear:2026,seed:7,stories:st,depthRooms:['living','kitchen']});
 const levels=[...new Set(d.rooms.map(r=>r.level))].sort();
 console.log('stories',st,'levels',levels,'rooms',d.rooms.length,'items',d.items.length,'label',d.label);
 ok(d.rooms.some(r=>r.level===-1),'basement stories '+st);
 if(st>=1.25)ok(levels.includes(1),'upper level stories '+st);
 if(st>=2.5)ok(levels.includes(2),'third level stories '+st);
 if(st===1)ok(!levels.includes(1),'no upper 1 storey');
}
for(const arch of I.ARCHETYPES)for(const era of [1900,1950,2026]){
 const d=I.describeInterior({archetype:arch,yearBuilt:Math.min(era,1910),eraYear:era,seed:3,stories:arch==='cape'?1.5:2});
 ok(d.rooms.length>=5&&d.items.length>=8,arch+' '+era+' rooms/items '+d.rooms.length+'/'+d.items.length);
}
ok(D.ROOMS.length===10&&D.ERAS.length===5,'depth sets 50: '+D.ROOMS.length+'x'+D.ERAS.length);
const idx=fs.readFileSync('site/index.html','utf8');
ok(idx.includes('stories:r.stories||1'),'enterHome uses source stories');
ok(idx.includes('PHTMInteriorDepth.roomSet'),'depth sets wired in enterHome');
ok(idx.includes('if(inside&&inside.rec)'),'setEra building-interior crash fixed');
ok(idx.includes('eraYear<r.year)continue'),'not-yet-built homes not enterable');
console.log(pass+' PASS',fail+' FAIL');process.exit(fail?1:0);
