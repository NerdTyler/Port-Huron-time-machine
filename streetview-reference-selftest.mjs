import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
let pass=0,fail=0;
const ok=(n,c)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+n)};
const hm=read('./site/heroes-models.js'),h2=read('./site/heroes-batch2.js'),
 rest=read('./site/restaurants.js'),bars=read('./site/bars.js'),gas=read('./site/gas-churches.js'),
 notes=read('./research-streetview-reference.md');
ok('sperry ribbed+mint+poster',/vertically-ribbed/.test(hm)&&/mint canopy/.test(hm)&&/poster cases/.test(hm));
ok('sperry modern no moviehouse marquee',!hm.includes("SPERRY'S MOVIEHOUSE"));
ok('mcmorran auditorium band',hm.includes("'AUDITORIUM'")&&hm.includes('blank red-brown'));
ok('imperial mint+red+roof',/mint vitrolite/.test(h2)&&/huge roof letters/.test(h2)&&/black marquee/.test(h2));
ok('grace rubble+red awning',/rubble stone front/.test(h2)&&/red awning/.test(h2));
ok('ph tower spheroid no lettering',/pale spheroid/.test(h2)&&h2.includes("'portHuronWaterTower', 1965, null"));
ok('sarnia tower no invented lettering',h2.includes("'sarniaWaterTower', 1975, null"));
ok('raven facade+interior',/stained transom/.test(rest)&&/mezzanine deck/.test(rest)&&/book walls/.test(rest));
ok('vintage glass block+terrace',/glass block/.test(rest)&&/rooftop terrace/.test(rest));
ok('cheap log lodge+pylon',/log lodge/.test(rest)&&/river-rock chimney/.test(rest)&&/green pylon/.test(rest));
ok('teds mansard+diamonds',/blue mansard/.test(rest)&&/red diamonds/.test(rest));
ok('caseys stucco hip awnings',/taupe stucco/.test(bars)&&/standing-seam hip/.test(bars));
ok('wrigley panels balconies',/Wrigley Center: 4-storey/.test(bars)&&/balcony slab/.test(bars));
ok('marathon brick piers',/brick piers/.test(gas)&&/white\/blue canopy/.test(gas));
ok('notes priority+gaps',notes.includes('Raven Cafe 3514')&&notes.includes('Canatara Park 3325')&&notes.includes('Lochiel'));
console.log(`streetview-reference-selftest: ${pass} PASS, ${fail} FAIL`);
process.exit(fail?1:0);
