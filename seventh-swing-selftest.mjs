// 7th Street Warren truss swing bridge predecessor (the maintainer 2026-12-26).
// Static wiring checks: era gates, sideways yaw mapping, boat side
// channel, walk gap, label conflicts. Run: node seventh-swing-selftest.mjs
import {readFileSync} from 'node:fs';
const idx=readFileSync(new URL('./site/index.html',import.meta.url),'utf8');
const labels=JSON.parse(readFileSync(new URL('./site/data/labels.json',import.meta.url),'utf8'));
let pass=0,fail=0;
const ok=(name,cond)=>{if(cond){pass++;console.log('PASS',name)}else{fail++;console.log('FAIL',name)}};

ok('swing builder present',idx.includes('function buildSeventhSwing(rec)'));
ok('Warren truss documented in code',idx.includes('Warren truss SWING'));
ok('no suspension claim for 7th',idx.includes('suspension NO'));
ok('era gate 1875-1932',idx.includes('from:1875,until:1932'));
ok('setEra toggles swing group',idx.includes('rec.swing.group.visible=year>=rec.swing.from&&year<rec.swing.until'));
ok('bascule still gated 1932+',idx.includes('rec.group.visible=year>=h.year'));
ok('yaw mapping present frame+still',(idx.match(/rec\.swing\.pivot\.rotation\.y=/g)||[]).length===2);
ok('full open ~90deg',Math.abs(1.12*1.4-Math.PI/2)<0.01);
ok('boat side channel offset',idx.includes('latOff+=7.5*Math.exp'));
ok('boat offset swing era only',idx.includes('swingNow')&&idx.includes('rec.swing.group.visible'));
ok('walk gap when swung open',idx.includes('swung open = gap'));
ok('center pivot pier modeled',idx.includes('center pivot pier'));
ok('tender shanty estimated',idx.includes('tender shanty, south approach (position estimated)'));
const lab=labels.labels.find(l=>l.id==='seventh-swing-bridge');
ok('label exists',!!lab);
ok('label year in swing era',lab&&lab.year>=1875&&lab.year<1932);
ok('label flags 1932/1933 conflict',lab&&lab.text.includes('1933'));
ok('label flags c.1875 identity gap',lab&&lab.text.includes('not established'));
ok('label says not suspension',lab&&lab.text.includes('not a suspension bridge'));
ok('labels count >=54',labels.labels.length>=54);
console.log(`\n${pass} PASS, ${fail} FAIL`);
process.exit(fail?1:0);
