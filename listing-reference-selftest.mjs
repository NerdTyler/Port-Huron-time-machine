/* Listing-reference modern homes selftest.
   Aggregate patterns only; asserts distributions moved listing-ward,
   basis labels cite the sample, no address-level data anywhere. */
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
globalThis.THREE = {
  Group: class { constructor(){this.children=[];this.userData={};} add(m){this.children.push(m);m.parent=this;} remove(m){this.children=this.children.filter(c=>c!==m);} },
  Mesh: class { constructor(g,m){this.geometry=g;this.material=m;} },
  BufferGeometry: class { setAttribute(){} setIndex(i){this.idx=i;} dispose(){} },
  Float32BufferAttribute: class {},
  MeshLambertMaterial: class { constructor(o){Object.assign(this,o);} dispose(){} },
  DoubleSide: 2
};
const H = require('./site/homes-era.js');
const I = require('./site/interiors.js');
let fail = 0;
const check = (n,c)=>{ console.log((c?'PASS ':'FAIL ')+n); if(!c) fail++; };

check('listing metadata exported', H.LISTING_REFERENCE.listingsReviewed === 42 &&
  /aggregate/.test(H.LISTING_REFERENCE.basis));

// Exterior distribution, 2000 seeds, 1955 ranch in 2026
const walls = {}, siding = {};
for (let i=0;i<2000;i++){
  const p = H.paletteFor(1955,2026,'lr'+i,{archetype:'ranch',side:i%2});
  walls[p.wallHex]=(walls[p.wallHex]||0)+1;
  siding[p.siding]=(siding[p.siding]||0)+1;
}
const light = Object.entries(walls).filter(([h])=>{
  const n=parseInt(h.slice(1),16);
  return ((n>>16)&255)+((n>>8)&255)+(n&255) > 560;
}).reduce((a,[,c])=>a+c,0);
console.log('ranch 2026 siding', siding, 'light walls', light+'/2000');
check('vinyl+brick dominate modern ranch', (siding.vinyl||0)+(siding.brick||0) > 1500);
check('light walls majority', light > 1100);

// Interior modern basis + rec room rate + kitchen label
let rec=0, basisOk=0, cabOk=0;
for (let i=0;i<400;i++){
  const d = I.describeInterior({archetype:i%2?'ranch':'bungalow',
    yearBuilt:1955, eraYear:2026, seed:'lr'+i});
  if (d.rooms.some(r=>r.id==='recroom')) rec++;
  if (/aggregate listing-reference/.test(d.basis) &&
      /no address-level replication/.test(d.basis)) basisOk++;
  const k = d.rooms.find(r=>r.id==='kitchen');
  if (k && k.items.some(x=>/listing-typical/.test(x))) cabOk++;
}
console.log('rec rooms', rec+'/400 basis', basisOk, 'kitchen labels', cabOk);
check('finished basement common but not universal', rec>200 && rec<360);
check('basis cites aggregate listing sample', basisOk===400);
check('modern kitchen listing-typical', cabOk>300);

// Pre-2000 interiors must NOT claim listing basis
const old = I.describeInterior({archetype:'foursquare',yearBuilt:1913,eraYear:1950,seed:7});
check('1950 basis has no listing claim', !/listing-reference/.test(old.basis));

console.log(fail? fail+' FAIL' : 'ALL PASS');
process.exit(fail?1:0);
