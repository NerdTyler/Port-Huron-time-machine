// CSX / Pere Marquette Railroad Bridge bespoke model (the maintainer 2026-12-27)
import {readFileSync} from 'fs';
const idx=readFileSync(new URL('./site/index.html',import.meta.url),'utf8');
const era=readFileSync(new URL('./site/era-labels.js',import.meta.url),'utf8');
const dem=readFileSync(new URL('./site/demolished.js',import.meta.url),'utf8');
const labels=JSON.parse(readFileSync(new URL('./site/data/labels.json',import.meta.url),'utf8'));
const bridges=JSON.parse(readFileSync(new URL('./site/data/bridges.json',import.meta.url),'utf8'));
let pass=0,fail=0;
const ok=(c,m)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m)}};
for(const [frag,m] of [
 ["function buildCSXBridge(hero)","bespoke builder present"],
 ["len=52.7,width=5.49","documented 173ft span / 18ft width"],
 ["panels=8","8-panel Warren through truss"],
 ["v-lacing / lattice","documented v-lacing modelled"],
 ["dir:-0.55","counterweight basket rotates opposite leaf (Abt)"],
 ["motor carriage","Abt motor carriage modelled"],
 ["south through plate-girder approach","documented south approach span"],
 ["builder's plaque","approach plaque modelled"],
 ["operator / interlocking tower","operator tower modelled"],
 ["track stubs meshing into both banks","rail alignment stubs both banks"],
 ["ang=2.11","alignment across channel bend, not arbitrary 0.6"],
 ["cx=2428,cz=2907","published-coordinate position"],
 ["id==='pere_marquette_csx'?buildCSXBridge:buildBascule","bespoke builder wired, generic retired for PM"],
 ["demolished 2023: no span to hold for","boats held only while span stands"],
 ["window.__drawRequests||[]).includes(h.id))target=1.12;}","traffic draw requests consumed (PM branch)"],
 ["locked raised, snap","1975+ locked pose snaps on era change"],
 ["['CSX Railroad Bridge',2428,2907]","landmark chip present"],
 ["from:1898,until:1931","1898 swing predecessor kept"],
])ok(idx.includes(frag),m);
const hero=bridges.heroes.find(h=>h.id==='pere_marquette_csx');
ok(hero.main_span_m===52.7&&hero.structure_length_m===71.3,'hero data documented dimensions');
ok(hero.clearance_v_m===4.6,'clearance set so traffic boats request/hold');
ok(hero.demolished_year===2023&&hero.year===1931,'era 1931-2023 in data');
ok(Math.abs(hero.lat-42.973761)<1e-6,'published lat in data');
const lab=labels.labels.find(l=>l.id==='csx-railroad-bridge');
ok(!!lab,'exhibit label csx-railroad-bridge');
ok(lab&&/1975 \(one source says 1980/.test(lab.text),'lock-year conflict labelled');
ok(era.includes("'csx railroad bridge'"),'era-label timeline present');
ok(dem.includes("name:'CSX Railroad Bridge',x:2428,z:2907"),'demolished record name/coords fixed');
console.log(`\n${pass} PASS, ${fail} FAIL`);
process.exit(fail?1:0);
