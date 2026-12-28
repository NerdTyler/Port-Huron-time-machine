/* Address teleport selftest: sample battery across districts + edge cases.
   Run: node address-search-selftest.mjs */
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
const AS = require('./site/address-search.js');
const base = new URL('./site/data/', import.meta.url);
const index = JSON.parse(fs.readFileSync(new URL('index.json', base)));
const manifest = JSON.parse(fs.readFileSync(new URL('manifest.json', base)));
const buildings = JSON.parse(fs.readFileSync(new URL('buildings.json', base)));
const streets = JSON.parse(fs.readFileSync(new URL('streets.json', base)));
const LANDMARKS = [['Downtown · Huron Ave',2050,2560],['1515 Griswold St',695,3678],
  ['Court St oak (oral history)',1872,3126]];
const S = AS.createSearch(index, LANDMARKS, manifest);
const A = AS.createArrival(buildings, streets);
let pass = 0, fail = 0; const fails = [];
const check = (name, cond, extra='') => { if (cond) pass++; else { fail++; fails.push(name+' '+extra); } };
const top = q => S.search(q, 14)[0];
const near = (h, x, z, r=60) => h && Math.hypot(h.x-x, h.z-z) < r;

// --- known addresses, format variants ---
const gris = index.addr.find(a => a[0].startsWith('1515 Griswold'));
check('1515 Griswold St exact', near(top('1515 Griswold St'), gris[1], gris[2]), JSON.stringify(top('1515 Griswold St')));
check('1515 Griswold Street, Port Huron MI 48060', near(top('1515 Griswold Street, Port Huron, MI 48060'), gris[1], gris[2]));
check('reversed Griswold St 1515', near(top('Griswold St 1515'), gris[1], gris[2]));
check('typo Griswald', near(top('1515 Griswald St'), gris[1], gris[2], 120), JSON.stringify(top('1515 Griswald St')));
// unit/lot (dedupe-gap class)
const lot = index.addr.find(a => /Lot \d+/.test(a[0]));
if (lot) check('lot address '+lot[0], near(top(lot[0]), lot[1], lot[2], 30), JSON.stringify(top(lot[0])));
const unit = index.addr.find(a => /Unit \d+/.test(a[0]));
if (unit) check('unit address '+unit[0], near(top(unit[0]), unit[1], unit[2], 30), JSON.stringify(top(unit[0])));
check('apt suffix tolerated', !!top('1515 Griswold St Apt 4'));
// Sarnia + postal
const sar = index.addr.find(a => a[0].endsWith(', Sarnia') && /Christina/.test(a[0])) ||
            index.addr.find(a => a[0].endsWith(', Sarnia'));
check('sarnia exact '+sar[0], near(top(sar[0]), sar[1], sar[2], 30));
check('sarnia postal stripped', near(top(sar[0] + ' ON N7T 1A1'), sar[1], sar[2], 30));
// intersection
const inter = top('7th and Court');
check('7th and Court intersection', inter && inter.kind === 'intersection' &&
  /Court/.test(inter.label), JSON.stringify(inter));
check('Court at Seventh', (top('Court at Seventh')||{}).kind === 'intersection');
check('Huron & Military', /Huron/.test((top('Huron & Military')||{}).label||''));
// coordinates
const co = top('42.9762, -82.4246');
check('coords paste', co && co.kind === 'coordinates' && Math.abs(co.x-2070)<250, JSON.stringify(co));
// interpolation: pick a street, query a missing number between knowns
{
  const byStreet = new Map();
  for (const [label,x,z] of index.addr) {
    const p = AS.parseQuery(label); if (!p.number || !p.street) continue;
    const k = AS.streetKey(p.street).key;
    if (!byStreet.has(k)) byStreet.set(k, []);
    byStreet.get(k).push({n:p.number,x,z,label});
  }
  let tested = false;
  for (const [k,list] of byStreet) {
    list.sort((a,b)=>a.n-b.n);
    for (let i=0;i+1<list.length && !tested;i++) {
      const a=list[i], b=list[i+1];
      if (b.n-a.n>=4 && b.n-a.n<=60 && Math.hypot(a.x-b.x,a.z-b.z)<400) {
        const mid = a.n + Math.floor((b.n-a.n)/2);
        if (list.some(e=>e.n===mid)) continue;
        const streetName = a.label.replace(/^\d+[A-Za-z]?\s+/,'').replace(/,.*$/,'');
        const h = top(`${mid} ${streetName}`);
        check(`interpolation ${mid} ${streetName} labelled estimated`,
          h && h.tier==='estimated' && Math.hypot(h.x-(a.x+b.x)/2,h.z-(a.z+b.z)/2)<300,
          JSON.stringify(h));
        tested = true;
      }
    }
    if (tested) break;
  }
  check('interpolation case found', tested);
}
// --- sample battery: every Nth address across the whole index ---
let sampled=0, exactOk=0, arrivalOk=0, insideCount=0;
const step = Math.max(1, Math.floor(index.addr.length/600));
for (let i=0;i<index.addr.length;i+=step) {
  const [label,x,z] = index.addr[i]; sampled++;
  const hits = S.search(label, 14);
  if (hits.some(h=>Math.hypot(h.x-x,h.z-z)<45)) exactOk++;
  const ar = A.arrival(x,z);
  if (ar.insideBuilding) insideCount++;
  if (!ar.insideBuilding && Math.hypot(ar.focusX-ar.x,ar.focusZ-ar.z)>3) arrivalOk++;
}
check(`sample battery exact ${exactOk}/${sampled}`, exactOk/sampled > 0.97);
check(`arrival outside building ${arrivalOk}/${sampled} inside=${insideCount}`, insideCount/sampled < 0.02);
// districts: east/west sample presence
const east = index.addr.filter(a=>a[1]>2900).length, west = index.addr.length-east;
check('both sides indexed', east>20000 && west>10000, `E=${east} W=${west}`);
// named place + street-only
check('named place search', S.search('McMorran',5).length>0 || S.search('Sperry',5).length>0);
check('street-only search', S.search('Griswold',5).length>0);
check('garbage no crash', Array.isArray(S.search('zzzqqq 99999 nowhere',5)));
console.log(`counts`, S.counts, A.counts, `index addr=${index.addr.length} E=${east} W=${west}`);
console.log(`sample battery: ${exactOk}/${sampled} exact, arrival ok ${arrivalOk}, inside ${insideCount}`);
console.log(fail===0 ? `ALL PASS (${pass})` : `FAIL ${fail}/${pass+fail}:\n`+fails.join('\n'));
process.exit(fail?1:0);
