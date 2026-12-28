import fs from 'fs';
global.window=global;
eval(fs.readFileSync(new URL('./site/public-buildings.js',import.meta.url),'utf8'));
const P=global.PHTMPublicBuildings;let fail=0;
const ok=(n,c)=>{console.log((c?'PASS':'FAIL')+' '+n);if(!c)fail++};
ok('buildings >=26',P.buildings.length>=26);
const phhs=P.buildings.find(b=>b.key==='phhs');
ok('PHHS absent phases 1950',phhs.phases.every(p=>1950<p[0]));
ok('PHHS 1957 core only',phhs.phases.filter(p=>1957>=p[0]&&(!p[1]||1957<p[1])).length===1);
ok('PHHS 2026 three phases',phhs.phases.filter(p=>2026>=p[0]&&(!p[1]||2026<p[1])).length===3);
const mc=P.buildings.find(b=>b.key==='mcmorran');
ok('McMorran tower absent 1962',!mc.phases.some(p=>p[9].includes('tower')&&1962>=p[0]));
ok('McMorran tower 1965',mc.phases.some(p=>p[9].includes('tower')&&1965>=p[0]));
const gl=P.buildings.find(b=>b.key==='great-lakes');
ok('Great Lakes name not backdated',P.nameAt(gl,2000).includes('ST. CLAIR'));
ok('Great Lakes name 2020',P.nameAt(gl,2020).includes('GREAT LAKES'));
const pasa=P.buildings.find(b=>b.key==='pasa');
ok('PASA RBC era',P.nameAt(pasa,2012)==='RBC CENTRE');
ok('PASA current',P.nameAt(pasa,2026).includes('PROGRESSIVE'));
const stp=P.buildings.find(b=>b.key==='stpat-east');
ok('StPat East demolished absent 2026',stp.phases.every(p=>p[1]&&2026>=p[1]));
for(const y of [1880,1900,1930,1955,1965,1980,2000,2026]){
 const c=P.census(y);console.log(y,c);
 ok('census '+y,c.buildings>0&&c.phases>=c.buildings);
}
ok('2026 buildings >=24',P.census(2026).buildings>=24);
ok('all phases confidence labelled',P.buildings.every(b=>b.phases.every(p=>p[10]&&p[10].length>3)));
console.log(fail?'FAILURES '+fail:'ALL PASS');process.exit(fail?1:0);
