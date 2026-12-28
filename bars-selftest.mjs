/* bars selftest: stub THREE, build exteriors+interiors all eras */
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
eval(fs.readFileSync(new URL('./site/bars.js', import.meta.url),'utf8'));
let fail=0, ext=0, int=0;
for (const year of [1850,1880,1910,1925,1935,1955,1980,2026]) {
  for (const bar of PHTMBars.bars) {
    const e = PHTMBars.buildExterior(bar, year);
    if (e) { ext++; if (!(e.userData.tris>0)) {console.log('FAIL ext tris',bar.key,year);fail++;} }
    if (!bar.extOnly) {
      const g = PHTMBars.buildInterior(bar.key, year);
      const st = PHTMBars.eraState(bar, year);
      if (st && !g) { console.log('FAIL missing interior',bar.key,year); fail++; }
      if (g) { int++;
        if (!(g.userData.tris>0 && g.userData.tris<25000)) {console.log('FAIL int tris',bar.key,year,g.userData.tris);fail++;}
        if (!g.userData.label.includes(bar.name)) {console.log('FAIL label',bar.key);fail++;} }
    }
  }
}
/* era-state spot checks */
const chk=(k,y,sign)=>{const b=PHTMBars.bars.find(b=>b.key===k);
  const s=PHTMBars.eraState(b,y); if(!s||s[1]!==sign){console.log('FAIL state',k,y,s);fail++;}};
chk('roche',1900,'GAFFNEY SAMPLE ROOM'); chk('roche',1950,'ROCHE BAR');
chk('brassRailExt',1925,'HIBYE ICE CREAM'); chk('brassRailExt',1950,'BRASS RAIL BAR');
chk('riverport',1960,'ST. CLAIR HOTEL'); chk('riverport',2000,'RIVERPORT TAVERN');
chk('belchamber',1920,'BELCHAMBER'); chk('upsndowns',1960,'BEVERAGE ROOM');
chk('laundry',2000,'FURNITURE');
console.log(`bars selftest: ext=${ext} int=${int} inventory=${JSON.stringify(PHTMBars.inventory)} fail=${fail}`);
process.exit(fail?1:0);
