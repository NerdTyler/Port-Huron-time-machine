import fs from 'fs';
global.window=global;
eval(fs.readFileSync(new URL('./site/construction.js',import.meta.url),'utf8'));
const C=global.PHTMConstruction;let fail=0;
const ok=(n,c)=>{console.log((c?'PASS':'FAIL')+' '+n);if(!c)fail++};
// house duration months, landmark years
const house={year:1913,kind:'house',h:7,area:124,cx:695,cz:3653};
ok('house duration <1.2y',C.durationYears(house)<1.2);
ok('house absent 1910',C.stateAt(house,1910).state==='absent');
ok('house built 1914',C.stateAt(house,1914).state==='built');
const hosp={year:1946,kind:'hospital',h:21,area:4000,cx:4878,cz:2535};
ok('hospital duration >1.5y',C.durationYears(hosp)>1.5);
ok('unknown year null',C.stateAt({year:0},1950)===null);
// stages monotonic height
let prev=-1,mono=true;
for(let y=1942;y<=1947;y++){const s=C.stateAt(hosp,y);
 if(s.heightFrac<prev)mono=false;prev=s.heightFrac}
ok('height monotonic',mono);
// documented list
ok('documented >=16',C.DOCUMENTED.length>=16);
ok('McMorran documented 1958.6',C.DOCUMENTED.some(d=>d.name.includes('McMorran')&&d.start===1958.65));
// lots: no asphalt before building, field before birth
const lt=C.lotTimeline({year:1960,tier:'measured'},2003);
ok('lot birth ties building 2003',lt.birth===2003);
ok('lot prior grass',lt.timeline[0][1]==='grass'&&lt.timeline[0][0]===1850);
ok('lot dirt then gravel then asphalt',
 lt.timeline[1][1]==='dirt'&&lt.timeline[2][1]==='gravel'&&lt.timeline[3][1]==='asphalt');
ok('paint after pave',lt.paintYear>=lt.pave);
const lt2=C.lotTimeline({year:1960,tier:'measured'},1930);
ok('1930 building lot gravel long before asphalt',lt2.birth===1930&&lt2.pave===1945);
const lt3=C.lotTimeline({year:1960,tier:'derived'},null);
ok('no building -> estimated 1962',lt3.birth===1962&&lt3.confidence==='estimated');
// demolition reverse
ok('teardown frac partial',C.demolitionFrac({demolished:2011},2011)<1&&C.demolitionFrac({demolished:2011},2010)===1);
// census over real data
const B=JSON.parse(fs.readFileSync(new URL('./site/data/buildings.json',import.meta.url)));
for(const yr of [1900,1925,1955,1980,2010]){
 let cons=0,abs=0,built=0;
 for(const [h,ki,year,side,flat] of B.b){if(!year)continue;
  let cx=0,cz=0;const n=flat.length/2;
  for(let i=0;i<n;i++){cx+=flat[2*i];cz+=flat[2*i+1]}
  const s=C.stateAt({year,kind:B.kinds[ki],h,area:150,cx:cx/n,cz:cz/n},yr);
  if(s.state==='construction')cons++;else if(s.state==='absent')abs++;else built++}
 console.log(`year ${yr}: construction ${cons} absent ${abs} built ${built}`);
 ok(`some construction ${yr}`,cons>0);
}
console.log(fail?'FAILURES '+fail:'ALL PASS');process.exit(fail?1:0);
