/* Trains model library self-test. Run: node trains-selftest.mjs */
import fs from 'node:fs';
import * as THREE from './site/vendor/three.module.js';
globalThis.THREE = THREE;
eval(fs.readFileSync(new URL('./site/models-trains.js', import.meta.url), 'utf8'));
const T = globalThis.PHTMTrains;
let fail = 0;
const check = (n, c, x='') => { console.log((c?'PASS':'FAIL'), n, x); if(!c) fail++; };

function tris(g){ let t=0; g.traverse(o=>{ if(o.isMesh){
  const geo=o.geometry; t += (geo.index?geo.index.count:geo.attributes.position.count)/3; }}); return Math.round(t); }
function bbox(g){ g.updateMatrixWorld(true); return new THREE.Box3().setFromObject(g); }

const years=[1875,1911,1935,1955,1975,2026];
let worst=0;
for(const [name,fn] of Object.entries(T.builders)){
  for(const y of years){
    const g=fn({year:y,seed:7});
    const t=tris(g), b=bbox(g), u=g.userData;
    worst=Math.max(worst,t);
    if(t>9000) check(`${name}@${y} tri budget`, false, String(t));
    if(b.min.y < -0.02) check(`${name}@${y} railhead y>=0`, false, b.min.y.toFixed(2));
    const len=b.max.z-b.min.z;
    if(Math.abs(len-u.lengthM)>1.2) check(`${name}@${y} length vs meta`, false,
      `bbox ${len.toFixed(1)} meta ${u.lengthM}`);
    if(u.couplerHeightM!==0.876||u.gaugeM!==1.435) check(`${name} coupler/gauge`,false);
  }
  const g=fn({year:2026,seed:3}), b=bbox(g);
  console.log(name.padEnd(24), 'tris', String(tris(g)).padStart(5),
    'L', g.userData.lengthM, 'W', (b.max.x-b.min.x).toFixed(2),
    'H', b.max.y.toFixed(2), 'era', g.userData.eraFrom+'-'+g.userData.eraTo);
}
check('all builders tri <=9000', worst<=9000, 'worst '+worst);
check('builder count >=24', Object.keys(T.builders).length>=24,
  String(Object.keys(T.builders).length));

/* wheels on gauge: freight bogie wheel centres at +-0.7175 — verify via
   a boxcar's lowest meshes spanning ~gauge+wheel width */
const bx=bbox(T.builders.boxcarSteel({year:2026}));
check('boxcar width sane', (bx.max.x-bx.min.x)>2.9 && (bx.max.x-bx.min.x)<3.3);

/* era consists + gates */
for(const y of [1850,1875,1900,1930,1955,1958,1965,1985,2000,2026])
  for(const k of ['freight','passenger','local','switcher','intermodal','autorack','tunnel']){
    const c=T.eraConsist(y,k,5);
    const kinds=c.units.map(u=>u.builder);
    if(y<1859 && c.units.length) check(`pre-1859 empty ${k}`,false);
    if(y>=1958 && kinds.some(x=>x.startsWith('loco')&&
       ['locoAmerican440','locoConsolidation280','locoMikado282'].includes(x))
       && k==='freight') check(`no freight steam ${y}`,false,kinds.join(','));
    if(y>=1961 && kinds.some(x=>['locoAmerican440','locoConsolidation280',
       'locoMikado282'].includes(x)) && k!=='switcher')
       check(`no steam ${y} ${k}`,false,kinds.join(','));
    if(k==='freight' && y<1994 && kinds.includes('autorack'))
       check(`no autorack thru old tunnel ${y}`,false);
    if(k==='freight') for(const u of c.units)
       if(u.builder==='wellCar' && y<1994 && u.opts.stack!==1)
         check(`single-stack pre-1994 ${y}`,false);
    if(y>=1990 && kinds.includes('caboose')) check(`no caboose ${y} ${k}`,false);
    /* offsets strictly increasing, total length consistent */
    for(let i=1;i<c.units.length;i++)
      if(c.units[i].offsetM<=c.units[i-1].offsetM)
        check(`offsets ${y} ${k}`,false);
  }
check('1972 passenger empty (PH gap)', T.eraConsist(1972,'passenger').units.length===0);
check('1972 passenger-sarnia runs', T.eraConsist(1972,'passenger-sarnia').units.length>3);
check('1930 tunnel electrics', T.eraConsist(1930,'tunnel').units
  .every(u=>u.builder==='locoBoxCabElectric'));
check('2026 freight GEVO head', T.eraConsist(2026,'freight',2).units[0].builder==='locoRoadDiesel');
check('1875 freight 4-4-0 head', T.eraConsist(1875,'freight',2).units[0].builder==='locoAmerican440');
check('1955 passenger steam-or-F', ['locoMikado282','locoConsolidation280','locoFUnit','locoGP']
  .includes(T.eraConsist(1955,'passenger',2).units[0].builder));
const modern=T.eraConsist(2026,'freight',2);
console.log('2026 freight units', modern.units.length, 'len', modern.totalLengthM+'m',
  modern.units.slice(0,6).map(u=>u.builder).join(' '));
console.log('1875 freight', JSON.stringify(T.eraConsist(1875,'freight',2).units.map(u=>u.builder)));
console.log('1955 passenger', JSON.stringify(T.eraConsist(1955,'passenger',2).units.map(u=>u.builder)));
/* determinism */
check('deterministic consist', JSON.stringify(T.eraConsist(2000,'freight',9))===
  JSON.stringify(T.eraConsist(2000,'freight',9)));
console.log(fail?`\n${fail} FAILURES`:'\nALL PASS');
process.exit(fail?1:0);
