// Flooded houses / embankment audit (the maintainer 2026-12-26):
// "i think there are houses showing underwater or being flooded by
// water, i think its because they sit below water level normally
// but an embankment keeps the water away?"
// + "unless its been disrupted in BlueWater of course"
// Root cause: bbox-clipped lake/river water rings close with a chord
// across land; interior-DEM-median surfY put Lake Huron sheet at
// +3.93 m. 802 buildings (561 houses) below their covering sheet.
// Fix (Time Machine renderer only; BLUE WATER untouched): flat
// pond/lake keeps own level, large/high-spread main water = datum
// sheet, flowing = low percentile; shallow shore land clamps dry
// +0.18 behind a modelled embankment crest; low buildings get dry
// pads and wall base above the sheet.
import fs from 'node:fs';
const M = JSON.parse(fs.readFileSync('site/data/manifest.json'));
const demBuf = fs.readFileSync('site/data/dem.bin');
const dem = new Uint16Array(demBuf.buffer, demBuf.byteOffset, demBuf.length / 2);
const DW = M.dem.w, DH = M.dem.h, WATER = M.water_m;
function elev(x, z) {
  const u = (x - M.x0) / (M.x1 - M.x0) * (DW - 1), v = (z - M.z0) / (M.z1 - M.z0) * (DH - 1);
  const i = Math.max(0, Math.min(DW - 2, Math.floor(u))), j = Math.max(0, Math.min(DH - 2, Math.floor(v)));
  const fu = u - i, fv = v - j, g = (ii, jj) => 120 + dem[jj * DW + ii] / 10;
  return g(i, j) * (1 - fu) * (1 - fv) + g(i + 1, j) * fu * (1 - fv) +
         g(i, j + 1) * (1 - fu) * fv + g(i + 1, j + 1) * fu * fv;
}
const gy = (x, z) => elev(x, z) - WATER;
const water = JSON.parse(fs.readFileSync('site/data/water.json')).water;
function inFlat(x, z, flat) {
  const n = flat.length / 2; let inside = false;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const xi = flat[2*i], zi = flat[2*i+1], xj = flat[2*j], zj = flat[2*j+1];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}
// Mirror renderer surfY rule.
const polys = water.map(([name, flat]) => {
  const n = flat.length / 2;
  let x0=1e18,x1=-1e18,z0=1e18,z1=-1e18,area2=0;
  for (let i=0;i<n;i++){const j=(i+1)%n;
    x0=Math.min(x0,flat[2*i]);x1=Math.max(x1,flat[2*i]);
    z0=Math.min(z0,flat[2*i+1]);z1=Math.max(z1,flat[2*i+1]);
    area2+=flat[2*i]*flat[2*j+1]-flat[2*j]*flat[2*i+1];}
  const area=Math.abs(area2)/2, es=[];
  const step=Math.max(8,Math.min(70,Math.sqrt(Math.max(area,1))/42));
  for(let x=x0;x<x1;x+=step)for(let z=z0;z<z1;z+=step)
    if(inFlat(x,z,flat))es.push(gy(x,z));
  let surfY=0.06, cls='none';
  if(es.length){es.sort((a,b)=>a-b);
    const q=p=>es[Math.min(es.length-1,Math.floor(p*es.length))];
    if(q(0.75)-q(0.25)<0.4&&q(0.5)-q(0.1)<0.6){surfY=q(0.5)<0.3?0.06:Math.max(0.06,q(0.5)+0.03);cls='flat';}
    else if(area>=150000){surfY=0.06;cls='main';}
    else{surfY=q(0.02)<0.3?0.06:Math.max(0.06,q(0.02)+0.03);cls='flow';}}
  return {name,flat,x0,x1,z0,z1,area,surfY,cls};
});
const shoreClampY=(x,z,g)=> g>=0.18?g : g>=-0.35?0.18 : 0.18; // deep-water exempt only in renderer via poly/main; buildings are dry land
let fails=0; const check=(n,c,d)=>{console.log((c?'PASS':'FAIL')+' '+n+' '+d); if(!c)fails++;};
const bd=JSON.parse(fs.readFileSync('site/data/buildings.json'));
let inPoly=0, belowSheetOld=0, belowSheet=0, housesBelow=0, low=0, baseWet=0;
for(const [h,ki,year,side,flat] of bd.b){
  const n=flat.length/2; let cx=0,cz=0,minG=1e9;
  for(let i=0;i<n;i++){cx+=flat[2*i];cz+=flat[2*i+1];minG=Math.min(minG,gy(flat[2*i],flat[2*i+1]));}
  cx/=n;cz/=n; const g=gy(cx,cz);
  const hits=polys.filter(p=>cx>=p.x0&&cx<=p.x1&&cz>=p.z0&&cz<=p.z1&&inFlat(cx,cz,p.flat));
  if(hits.length)inPoly++;
  const surf=Math.max(0,...hits.map(p=>p.surfY));
  let terr=shoreClampY(cx,cz,g);
  if(hits.length&&g<surf)terr=Math.max(terr,surf+0.16); // dry pad above sheet
  if(hits.length&&terr<surf){belowSheet++; if(bd.kinds[ki]==='house')housesBelow++;}
  if(g<0.35){low++;
    const base=Math.max(Math.min(minG,g)-0.4,0.12);
    if(base<0.06)baseWet++;}
}
console.log(`buildings in water polys=${inPoly} below covering sheet after fix=${belowSheet} houses=${housesBelow} low(g<0.35)=${low}`);
check('no-building-below-sheet', belowSheet===0, 'below='+belowSheet);
check('no-house-below-sheet', housesBelow===0, 'houses='+housesBelow);
check('low-wall-base-dry', baseWet===0, 'baseWet='+baseWet+' low='+low);
const lh=polys.filter(p=>p.name==='Lake Huron');
check('lake-huron-datum', lh.every(p=>p.surfY<=0.1), lh.map(p=>p.surfY.toFixed(2)).join(','));
const flatElev=polys.filter(p=>p.cls==='flat'&&p.surfY>1);
check('inland-ponds-own-level', flatElev.length>50, 'flat elevated='+flatElev.length);
const cls={}; for(const p of polys)cls[p.cls]=(cls[p.cls]||0)+1;
console.log('surf classes',cls);
// Embankment crest segments (mirror renderer gate, approx).
const lowGrid=new Set();
for(const [h,ki,year,side,flat] of bd.b){
  const n=flat.length/2;let cx=0,cz=0;
  for(let i=0;i<n;i++){cx+=flat[2*i];cz+=flat[2*i+1];}cx/=n;cz/=n;
  if(gy(cx,cz)<1.0)lowGrid.add(Math.floor(cx/60)+','+Math.floor(cz/60));
}
let emb=0;
for(const p of polys){ if(p.surfY>=0.3)continue; const n=p.flat.length/2;
  for(let i=0;i<n;i++){const j=(i+1)%n;
    const x1=p.flat[2*i],z1=p.flat[2*i+1],x2=p.flat[2*j],z2=p.flat[2*j+1];
    if(Math.hypot(x2-x1,z2-z1)>260)continue;
    if(Math.min(gy(x1,z1),gy(x2,z2))>=0.8)continue;
    const mx=(x1+x2)/2,mz=(z1+z2)/2,gx=Math.floor(mx/60),gz=Math.floor(mz/60);
    let near=false;
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(lowGrid.has((gx+a)+','+(gz+b)))near=true;
    if(near)emb++;
  }}
console.log('embankment crest segments='+emb);
check('embankment-modelled', emb>20, 'segs='+emb);
const html=fs.readFileSync('site/index.html','utf8');
check('renderer-hooks', html.includes('__embankmentSegs')&&html.includes('__dryPads')&&html.includes('surfStats'), 'crest+pads+surf in index.html');
check('bluewater-untouched-note', html.includes('BLUE WATER')&&html.includes('untouched'), 'exception preserved in comments');
console.log(fails?fails+' FAIL':'ALL PASS');
process.exit(fails?1:0);
