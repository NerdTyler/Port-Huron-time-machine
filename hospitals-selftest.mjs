/* hospitals selftest: stub THREE, build exteriors+interiors all eras,
   assert phase growth (never whole modern complex in early era) */
import fs from 'fs';
global.window = global;
global.document = { createElement: () => ({ width:0,height:0,
  getContext: () => ({ fillRect(){}, fillText(){},
    measureText: t => ({ width: t.length*20 }), set fillStyle(v){},
    set font(v){}, set textAlign(v){}, set textBaseline(v){} }) }) };
class G { constructor(){this.children=[];this.userData={};
  this.position={set(){}};this.rotation={};this.name='';}
  add(o){this.children.push(o);} traverse(f){f(this);this.children.forEach(f);} }
global.THREE = { Group:G, BufferGeometry:class{setAttribute(){}setIndex(){}},
 Float32BufferAttribute:class{}, MeshLambertMaterial:class{},
 MeshBasicMaterial:class{}, Mesh:class{constructor(){this.position={set(){}};this.rotation={};}},
 PlaneGeometry:class{}, CanvasTexture:class{}, DoubleSide:2, SRGBColorSpace:'srgb' };
eval(fs.readFileSync(new URL('./site/hospitals.js', import.meta.url),'utf8'));
let fail=0, ext=0, int=0;
const years=[1850,1885,1900,1910,1925,1940,1955,1965,1980,1990,2005,2015,2020,2026];
for (const year of years) {
  for (const c of PHTMHospitals.campuses) {
    const e = PHTMHospitals.buildExterior(c, year);
    const should = year>=c.from && (!c.to || year<c.to || c.key==='sarniaGeneral');
    if (should && !e) { console.log('FAIL missing ext',c.key,year); fail++; }
    if (!should && e) { console.log('FAIL ext too early/late',c.key,year); fail++; }
    if (e) { ext++; if (!(e.userData.tris>0 && e.userData.tris<60000))
      {console.log('FAIL ext tris',c.key,year,e.userData.tris);fail++;} }
    const g = PHTMHospitals.buildInterior(c.key, year);
    const intShould = year>=c.from && (!c.to || year<c.to);
    if (intShould && !g) { console.log('FAIL missing int',c.key,year); fail++; }
    if (!intShould && g) { console.log('FAIL int gate',c.key,year); fail++; }
    if (g) { int++;
      if (!(g.userData.tris>0 && g.userData.tris<25000))
        {console.log('FAIL int tris',c.key,year,g.userData.tris);fail++;}
      if (!g.userData.label.includes('estimated'))
        {console.log('FAIL label honesty',c.key);fail++;} }
  }
}
/* phase-growth spot checks: counts strictly grow, names change */
const mc=PHTMHospitals.campuses.find(c=>c.key==='mclaren');
const ph=y=>PHTMHospitals.buildExterior(mc,y).userData.phases;
const chk=(cond,msg)=>{if(!cond){console.log('FAIL',msg);fail++;}};
chk(ph(1910).length===1,'mclaren 1910 single phase '+ph(1910));
chk(ph(1940).some(p=>p.includes('1937')),'mclaren 1940 main');
chk(!ph(1940).some(p=>p.includes('1972')),'mclaren 1940 no east wing yet');
chk(ph(1980).length>ph(1955).length,'mclaren grows 1955->1980');
chk(ph(2026).some(p=>p.includes('2018 South')),'mclaren 2026 south tower');
chk(!ph(2026).some(p=>p.includes('Jenks')),'jenks demolished by 2026');
chk(ph(2005).some(p=>p.includes('Jenks')),'jenks standing 2005');
chk(PHTMHospitals.nameAt(mc,1900)==='PORT HURON HOSPITAL AND HOME','name 1900');
chk(PHTMHospitals.nameAt(mc,2000)==='PORT HURON HOSPITAL','name 2000');
chk(PHTMHospitals.nameAt(mc,2026)==='McLAREN PORT HURON','name 2026');
const sg=PHTMHospitals.campuses.find(c=>c.key==='sarniaGeneral');
chk(PHTMHospitals.buildExterior(sg,1900).userData.phases.length===1,'sg 1900');
chk(PHTMHospitals.buildExterior(sg,2026).userData.phases.length===0,'sg ghost 2026');
const bw=PHTMHospitals.campuses.find(c=>c.key==='bluewater');
chk(PHTMHospitals.nameAt(bw,1960)==="ST. JOSEPH'S HOSPITAL",'bw 1960 name');
chk(PHTMHospitals.nameAt(bw,2026)==='BLUEWATER HEALTH','bw 2026 name');
chk(!PHTMHospitals.buildExterior(bw,1940),'bw absent 1940');
const lh=PHTMHospitals.campuses.find(c=>c.key==='lakehuron');
chk(!PHTMHospitals.buildExterior(lh,1950),'lh absent 1950');
chk(PHTMHospitals.nameAt(lh,2026)==='LAKE HURON MEDICAL CENTER','lh name');
console.log(`hospitals selftest: ext=${ext} int=${int} campuses=${PHTMHospitals.campuses.length} fail=${fail}`);
process.exit(fail?1:0);
