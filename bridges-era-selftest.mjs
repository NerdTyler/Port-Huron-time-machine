// Bridges era audit selftest: correct bridge, correct era (the maintainer 2026-12-26)
import {readFileSync} from 'fs';
const idx=readFileSync(new URL('./site/index.html',import.meta.url),'utf8');
const labels=JSON.parse(readFileSync(new URL('./site/data/labels.json',import.meta.url),'utf8'));
const bridges=JSON.parse(readFileSync(new URL('./site/data/bridges.json',import.meta.url),'utf8'));
let pass=0,fail=0;
const ok=(c,m)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m)}};
// hero predecessors with era gates
for(const [frag,m] of [
 ["buildMilitaryWindlass(mil)","Military windlass predecessor built"],
 ["from:1850,until:1855","windlass 1850-54 (1833 bridge destroyed 1854)"],
 ["truss:'bowstring'","Military timber bowstring swing"],
 ["from:1855,until:1885","bowstring bracket est."],
 ["truss:'pratt'","Pratt through-truss swings present"],
 ["from:1885,until:1914","Military Pratt bracket est."],
 ["variant:'strauss1914'","1914 Strauss variant"],
 ["from:1914,until:1991","Strauss until 1991 current"],
 ["ornate arch-lattice railing","Strauss ornate railing"],
 ["wooden walkways","Strauss wooden walkways"],
 ["from:1898,until:1958","10th pin-connected swing to 1958"],
 ["from:1859,until:1929","GTW 1859 iron swing to 1929 Scherzer"],
 ["from:1898,until:1931","PM 1898 swing to 1931 Abt"],
 ["eraYear>=1975","PM locked raised only 1975+"],
 ["rec.swing.from&&year<rec.swing.until","7th swing era gate kept"],
 ["bw38.visible=year>=1938;bw97.visible=year>=1997","Blue Water 1938/1997 gates"],
 ["q.group.visible=year>=q.from&&year<q.until","predecessor visibility in setEra"],
 ["q.pivot.rotation.y=rec.angle*1.4","swing predecessors rotate sideways"],
 ["bridgeBornYear","generic born-year buckets"],
 ["bm.mesh.visible=year>=bm.born","generic decks era-gated"],
 ["return 1950;","I-94 Black River 1950 documented bucket"],
 ["Christina Street North')return 1951","Christina 1951 documented"],
 ["cx<6500?1953:1982","Hwy 402 1953/1982 sections"],
 ["Wadhams Road')return 2010","Wadhams current 2010"],
 ["mkEra(1850,1900","Wadhams wooden era"],
 ["mkEra(1900,1939","Wadhams Pratt era"],
 ["mkEra(1939,2010","Wadhams 1939 girder era"],
 ["bridgeEraGroups","Wadhams era groups wired"],
])ok(idx.includes(frag),m);
// hero table sanity
const hero=id=>bridges.heroes.find(h=>h.id===id);
ok(hero('military_st').year===1991,'Military current 1991');
ok(hero('seventh_st').year===1932,'7th bascule 1932');
ok(hero('tenth_st').year===1958,'10th bascule 1958 (1957 NBI labelled)');
ok(hero('gtw_cn_rail').year===1929,'GTW Scherzer 1929');
ok(hero('pere_marquette_csx').demolished_year===2023,'PM demolished 2023 absent present');
ok(bridges.bridges.length===521,'521 generic bridge ways censused');
// label
const lab=labels.labels.find(l=>l.id==='bridges-correct-era');
ok(!!lab,'exhibit label bridges-correct-era');
ok(lab&&/1975 \(one source says 1980/.test(lab.text),'PM lock conflict labelled in exhibit');
ok(lab&&/labelled class estimate/.test(lab.text),'generic estimates labelled in exhibit');
console.log(`\n${pass} PASS, ${fail} FAIL`);
process.exit(fail?1:0);
