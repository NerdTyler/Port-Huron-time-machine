// Port Huron Time Machine — living traffic: era vehicles, pedestrians,
// rail, boats, lifecycle events, player driving/boating.
// the maintainer orders 2026-12-23: era-appropriate cars, railroad, collision,
// pedestrians with era clothing who cars let walk, people getting in/out
// of cars, player may steal/drive a car, boats likewise, marina mooring.
// Fleet weights/density: research-traffic-fleet.md (estimated, labeled).
// Original low-poly silhouettes, no brand badges/logos anywhere.
// Shared design: BLUE WATER can reuse graph/models with its own state
// model (sporadic/disrepair) as consumer-side behavior.

import {buildVehicle,pickVariant,pickRole,roleColor,variantDims,VEHICLE_VARIANTS} from './vehicles-models.js?v=1.0.78';

export const FLEET_CLASSES = ['wagon','carriage','streetcar','brass','modelt',
 'sedan30','sedan50','car60','car70','car80','car90','modern','suv',
 'pickup','truck','bus'];
// [year, weights...] % of moving vehicles, interpolated (research table)
const FLEET = [
 [1850,70,30,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
 [1870,62,33,5,0,0,0,0,0,0,0,0,0,0,0,0,0],
 [1890,52,30,18,0,0,0,0,0,0,0,0,0,0,0,0,0],
 [1900,52,26,21,1,0,0,0,0,0,0,0,0,0,0,0,0],
 [1910,42,18,20,10,8,0,0,0,0,0,0,0,0,0,2,0],
 [1915,30,10,16,12,26,0,0,0,0,0,0,0,0,0,4,0],
 [1920,18,5,12,8,45,0,0,0,0,0,0,0,0,4,6,2],
 [1925,8,2,8,5,58,0,0,0,0,0,0,0,0,6,9,4],
 [1930,3,0,4,0,35,30,0,0,0,0,0,0,0,9,14,5],
 [1935,1,0,0,0,15,55,0,0,0,0,0,0,0,9,14,6],
 [1945,0,0,0,0,2,60,0,0,0,0,0,0,0,11,19,8],
 [1955,0,0,0,0,0,12,62,0,0,0,0,0,0,8,11,7],
 [1965,0,0,0,0,0,0,22,58,0,0,0,0,0,7,8,5],
 [1975,0,0,0,0,0,0,0,28,51,0,0,0,0,9,10,2],
 [1985,0,0,0,0,0,0,0,3,28,45,0,0,3,11,7,3],
 [1995,0,0,0,0,0,0,0,0,3,30,32,0,14,13,5,3],
 [2005,0,0,0,0,0,0,0,0,0,4,22,28,26,14,4,2],
 [2015,0,0,0,0,0,0,0,0,0,0,4,32,42,16,4,2],
 [2026,0,0,0,0,0,0,0,0,0,0,0,24,52,17,5,2]];
const DENSITY = [[1850,.04],[1870,.07],[1890,.12],[1900,.16],[1910,.22],
 [1920,.34],[1930,.48],[1940,.52],[1950,.66],[1960,.78],[1970,.88],
 [1980,.92],[1990,.97],[2000,1],[2026,1]];
const CLASS_DIM = { // length, width, height, speed cap m/s
 wagon:[7,1.9,2.2,3.2], carriage:[5.6,1.7,2.1,4.2], streetcar:[11,2.6,3.4,9],
 brass:[4.2,1.7,1.9,13], modelt:[3.6,1.7,1.9,16], sedan30:[4.7,1.8,1.75,20],
 sedan50:[5.1,2,1.5,24], car60:[5.3,2,1.4,26], car70:[5.4,2,1.4,25],
 car80:[4.7,1.8,1.4,26], car90:[4.8,1.85,1.45,28], modern:[4.8,1.9,1.5,30],
 suv:[4.9,2,1.8,29], pickup:[5.4,2.05,1.95,28], truck:[9,2.5,3.4,24],
 bus:[11,2.55,3.1,20]};
const PALETTES = [ // [untilYear, [[hex,weight]...]]
 [1905,[[0x5a4632,3],[0x3a3a3a,2],[0x6a2a22,1],[0x2a4034,1]]],
 [1913,[[0x141414,5],[0x1e2e22,2],[0x1c2438,2],[0x3a1e1e,1]]],
 [1929,[[0x101010,17],[0x1c2438,1],[0x24382a,1],[0x3a2020,1]]],
 [1949,[[0x181818,8],[0x24304a,3],[0x2a4034,3],[0x4a2222,2],[0x5a5044,2],[0x6a6e72,2]]],
 [1962,[[0x7ac4c8,3],[0xf2e8d8,3],[0xd86a5a,2],[0xa8d8b0,2],[0xf0d060,2],[0x88b8e0,3],[0xb03030,2],[0x181818,2]]],
 [1969,[[0xb03030,3],[0x2850a0,3],[0x30a0a8,2],[0xd8a838,2],[0x387048,2],[0xf0f0f0,2],[0x181818,2]]],
 [1979,[[0x7a5230,3],[0xc8b088,3],[0xd8a838,2],[0x6a7a3a,2],[0xd07030,2],[0x6a2430,2],[0xf0ead8,2]]],
 [1989,[[0xb8bcc0,4],[0x6a2438,3],[0x24304e,3],[0xf0f0f0,3],[0x181818,2],[0x8a9098,2]]],
 [1999,[[0x2a5a3a,3],[0xc0c4c8,4],[0xf0f0f0,3],[0x181818,3],[0xb03030,2],[0x2850a0,2]]],
 [2009,[[0xc8ccd0,6],[0xf2f2f2,4],[0x181818,4],[0x7a8088,3],[0x2850a0,2]]],
 [2100,[[0xf2f2f2,8],[0x161616,6],[0x5a5e64,6],[0xb8bcc0,4],[0x2850a0,3],[0xa02828,2]]]];
// clothing by era: [until, coat palette, hatProb, longCoat, skirtProb]
const CLOTHING = [
 [1899,[0x2a2622,0x3a322a,0x22283a,0x4a2e2e,0x5a4a38],.92,1,.5],
 [1919,[0x222222,0x2e2a26,0x26304a,0x3e2c2c],.9,1,.48],
 [1939,[0x2c2c30,0x3a3630,0x2a3450,0x5a4a3a,0x6a5a6a],.85,.7,.45],
 [1959,[0x4a5a6e,0x7a6a52,0x8a4a4a,0x3e5a4a,0xd8cfc0,0x2c2c34],.62,.45,.46],
 [1979,[0xb06a30,0x7a8a3a,0xa03a4a,0x3a6a8a,0xd8c8a0,0x5a4a7a],.18,.25,.34],
 [1999,[0x3a6a9a,0x8a2a3a,0x2a7a5a,0xd8d8d8,0x222831,0x7a5aa0],.22,.15,.3],
 [2100,[0x222831,0x3a5a7a,0x8a8f96,0xb03a3a,0x2a7a6a,0xe8e8e8,0x1c2c4a],.3,.1,.28]];
const lerp=(a,b,t)=>a+(b-a)*t;
function interpTable(table,year){
 if(year<=table[0][0])return table[0].slice(1);
 for(let i=1;i<table.length;i++)if(year<=table[i][0]){
  const t=(year-table[i-1][0])/(table[i][0]-table[i-1][0]);
  return table[i-1].slice(1).map((v,j)=>lerp(v,table[i][j+1],t));}
 return table[table.length-1].slice(1);
}
const densityAt=y=>interpTable(DENSITY.map(d=>[d[0],d[1]]),y)[0];
function paletteAt(y){for(const [until,p] of PALETTES)if(y<=until)return p;return PALETTES.at(-1)[1]}
function clothingAt(y){for(const c of CLOTHING)if(y<=c[0])return c;return CLOTHING.at(-1)}
let seed=1234567;
const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};
const pickW=pairs=>{let s=0;for(const p of pairs)s+=p[1];let r=rnd()*s;
 for(const p of pairs){r-=p[1];if(r<=0)return p[0]}return pairs[0][0]};

export function initTraffic(ctx){
const {THREE,scene,groundY,data,furn,player,keys,COARSE,params}=ctx;
const classes=data.classes, speeds=data.speeds, nodes=data.nodes, edges=data.edges;
// directed adjacency
const adj=new Map(), radj=new Map();
const edgeGeom=[];
for(let i=0;i<edges.length;i++){
 const e=edges[i],flat=e[9],pts=[],cum=[0],elev=e[11]||[];
 for(let j=0;j<flat.length;j+=2)pts.push([flat[j],flat[j+1]]);
 for(let j=1;j<pts.length;j++)cum.push(cum[j-1]+Math.hypot(
  pts[j][0]-pts[j-1][0],pts[j][1]-pts[j-1][1]));
 edgeGeom.push({pts,cum,len:cum.at(-1),elev});
 const add=(m,a,b)=>{if(!m.has(a))m.set(a,[]);m.get(a).push([b,i])};
 add(adj,e[0],e[1]); add(radj,e[1],e[0]);
 if(!e[4]){add(adj,e[1],e[0]);add(radj,e[0],e[1])}
}
function edgePoint(ei,dir,s){ // s metres from start in travel direction
 const g=edgeGeom[ei],L=g.len;
 let d=dir>0?s:L-s; d=Math.max(0,Math.min(L,d));
 let i=1;while(i<g.cum.length-1&&g.cum[i]<d)i++;
 const seg=g.cum[i]-g.cum[i-1]||1,t=(d-g.cum[i-1])/seg;
 const a=g.pts[i-1],b=g.pts[i];
 let tx=(b[0]-a[0])/seg,tz=(b[1]-a[1])/seg;
 if(dir<0){tx=-tx;tz=-tz}
 const ea=g.elev[i-1],eb=g.elev[i];
 return {x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,tx,tz,
  y:(ea!=null&&eb!=null)?ea+(eb-ea)*t:null};
}
const classW={motorway:26,motorway_link:14,trunk:16,primary:20,primary_link:8,
 secondary:14,secondary_link:6,tertiary:9,tertiary_link:4,unclassified:4,
 residential:3.2,service:.35,busway:2};
// spatial index of edges for spawning near player
const eGrid=new Map();
// Expansion 2026-12-25: index edges by points sampled every ~200 m along
// their length (rural mile-road edges exceed 1 km; midpoint-only indexing
// made them invisible to spawn/ped/parked beside the player).
for(let i=0;i<edges.length;i++){
 const g=edgeGeom[i],seen=new Set();
 for(let s=0;s<=g.len;s+=200){
  const p=edgePoint(i,1,Math.min(s,g.len));
  const k=Math.floor(p.x/400)+','+Math.floor(p.z/400);
  if(seen.has(k))continue;seen.add(k);
  if(!eGrid.has(k))eGrid.set(k,[]);eGrid.get(k).push(i);
 }
}
function edgesNear(x,z,r){
 const out=[],c=Math.ceil(r/400);
 for(let i=-c;i<=c;i++)for(let j=-c;j<=c;j++){
  const l=eGrid.get((Math.floor(x/400)+i)+','+(Math.floor(z/400)+j));
  if(l)out.push(...l);}
 return out;
}
// Deck surface height (the maintainer QA "Cars under the water"): bridge deck
// segments baked by build_traffic.py; free-drive/peds/trains ride decks,
// never terrain/water. Edge-following agents use per-edge elev profiles.
const deckGrid=new Map();
for(const seg of (data.bridges_elev||[])){
 const k=Math.floor(((seg[0]+seg[2])/2)/200)+','+Math.floor(((seg[1]+seg[3])/2)/200);
 if(!deckGrid.has(k))deckGrid.set(k,[]);deckGrid.get(k).push(seg);
}
function surfaceY(x,z){
 let y=Math.max(groundY(x,z),0);
 const cx=Math.floor(x/200),cz=Math.floor(z/200);
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
  for(const seg of (deckGrid.get((cx+i)+','+(cz+j))||[])){
   const dx=seg[2]-seg[0],dz=seg[3]-seg[1],L2=dx*dx+dz*dz||1;
   let t=((x-seg[0])*dx+(z-seg[1])*dz)/L2;t=Math.max(0,Math.min(1,t));
   const px=seg[0]+dx*t,pz=seg[1]+dz*t;
   if(Math.hypot(x-px,z-pz)<=seg[6])y=Math.max(y,seg[4]+(seg[5]-seg[4])*t);
  }
 return y;
}
window.__surfaceY=surfaceY;
// signals: replicate furniture phase (24s cycle, hash offset, cross +12)
const sigGroups=(furn&&furn.signals)||[];
for(const s of sigGroups){let h=0;for(const c of String(s.id))h=(h*31+c.charCodeAt(0))%997;
 s._off=h%24;const axes=(s.approaches||[]).map(a=>(a.facing_deg||0)%180);
 s._axisA=axes.length?axes[0]:0}
const sigGrid=new Map();
for(const s of sigGroups){const k=Math.floor(s.x/80)+','+Math.floor(s.z/80);
 if(!sigGrid.has(k))sigGrid.set(k,[]);sigGrid.get(k).push(s)}
function signalStateAt(x,z,headingDeg,t,era){
 if(era<1930)return null;
 const l=sigGrid.get(Math.floor(x/80)+','+Math.floor(z/80))||[];
 for(const s of l){
  const d=Math.hypot(s.x-x,s.z-z);if(d>34||d<4)continue;
  // vehicle must be heading toward the junction
  const toC=Math.atan2(s.x-x,-(s.z-z))*180/Math.PI;
  let dh=Math.abs(((headingDeg-toC)%360+540)%360-180);if(dh>55)continue;
  let dAxis=Math.abs((headingDeg%180)-s._axisA);dAxis=Math.min(dAxis,180-dAxis);
  const off=s._off+(dAxis>35?12:0),ph=((t+off)%24+24)%24;
  return {state:ph<9?'green':ph<11?'yellow':'red',dist:d};
 }
 return null;
}
const stopGrid=new Map();
for(const s of (furn&&furn.stop_signs)||[]){
 const k=Math.floor(s.x/60)+','+Math.floor(s.z/60);
 if(!stopGrid.has(k))stopGrid.set(k,[]);stopGrid.get(k).push(s)}

// ---------- original low-poly silhouettes (body paintable + trim fixed) --
function boxParts(parts){ // [cx,cy,cz,sx,sy,sz,hex?]
 const P=[],C=[];
 for(const [cx,cy,cz,sx,sy,sz,hex] of parts){
  const hx=sx/2,hy=sy/2,hz=sz/2;
  const v=[[-hx,-hy,-hz],[hx,-hy,-hz],[hx,-hy,hz],[-hx,-hy,hz],
           [-hx,hy,-hz],[hx,hy,-hz],[hx,hy,hz],[-hx,hy,hz]]
    .map(([x,y,z])=>[cx+x,cy+y,cz+z]);
  const quads=[[4,5,6,7],[1,0,3,2],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
  const col=new THREE.Color(hex??0xffffff);
  for(const q of quads)for(const idx of [q[0],q[1],q[2],q[0],q[2],q[3]]){
   P.push(...v[idx]);C.push(Math.round(col.r*255),Math.round(col.g*255),Math.round(col.b*255));}
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
 g.setAttribute('color',new THREE.Uint8BufferAttribute(C,3,true));
 g.computeVertexNormals();return g;
}
const WHEEL=0x1a1a1c,GLASS=0x2a3844,CHROME=0xc8ccd0,WOOD=0x6a5138,IRON=0x2c2c30;
const bodyMat=new THREE.MeshLambertMaterial({vertexColors:true});
const trimMat=new THREE.MeshLambertMaterial({vertexColors:true});
const MAXV=COARSE?150:340, MAXP=COARSE?60:130, MAXPARK=COARSE?130:280;
const vehMeshes={}; // keyed variant+role, built lazily (era spread)
function vehMesh(key,role=''){
 const k=key+'|'+role;
 if(!vehMeshes[k]){
  const {body,trim}=buildVehicle(THREE,key,role);
  const bm=new THREE.InstancedMesh(body,bodyMat,MAXV);
  const tm=new THREE.InstancedMesh(trim,trimMat,MAXV);
  bm.frustumCulled=tm.frustumCulled=false;
  bm.count=tm.count=0;scene.add(bm,tm);
  vehMeshes[k]={bm,tm};
 }
 return vehMeshes[k];
}
// headlights / taillights (instanced, opacity by darkness)
const lightGeo=boxParts([[0,0,0,0.12,0.16,0.34,0xffffff]]);
const headMat=new THREE.MeshBasicMaterial({color:0xffe6b0,transparent:true,opacity:0});
const tailMat=new THREE.MeshBasicMaterial({color:0xff2a22,transparent:true,opacity:0});
const headMesh=new THREE.InstancedMesh(lightGeo,headMat,MAXV*2);
const tailMesh=new THREE.InstancedMesh(lightGeo,tailMat,MAXV*2);
headMesh.frustumCulled=tailMesh.frustumCulled=false;scene.add(headMesh,tailMesh);
const dummy=new THREE.Object3D(), tmpColor=new THREE.Color();

// ---------- state ----------
let era=2026,tod=10,dark=0,enabled=true,densityScale=1,simT=0;
const audit={checks:0,overlaps:0,maxPen:0,playerStops:0,pedYields:0,
 signalStops:0,crossingStops:0,drawStops:0};
const todCurve=h=>{ // relative traffic by hour (estimated)
 const pts=[[0,.12],[4,.08],[6,.35],[7.5,.85],[8.5,1],[10,.72],[12,.8],
  [15,.85],[17,1],[18.5,.8],[20,.55],[22,.32],[24,.12]];
 for(let i=1;i<pts.length;i++)if(h<=pts[i][0])
  return lerp(pts[i-1][1],pts[i][1],(h-pts[i-1][0])/(pts[i][0]-pts[i-1][0]));
 return .12};
function fleetWeights(year,x,clsName,z){
 const w=interpTable(FLEET,year);
 const east=(typeof window!=='undefined'&&window.__eastOfShore&&z!=null)?window.__eastOfShore(x,z):x>2900;
 // bank asymmetry: streetcar/bus windows (research-traffic-fleet.md)
 if(east){ if(year<1875||year>1931)w[2]=0; if(year<1932)w[15]=0; }
 else { if(year<1866||year>1930)w[2]=0;
        if(year<1927||(year>1968&&year<1976))w[15]=0; }
 if(clsName==='motorway'||clsName==='motorway_link'||clsName==='trunk'){
  w[0]=w[1]=w[2]=0;w[14]*=3.2;w[15]*=0.5;}
 if(clsName==='residential'||clsName==='service'){w[14]*=.3;w[2]=0;w[15]*=.15}
 if(clsName==='primary'||clsName==='secondary')w[14]*=1.7;
 return w;
}
function pickClass(year,x,clsName,streetcarEdge,z){
 const w=fleetWeights(year,x,clsName,z);
 if(streetcarEdge&&w[2]>0&&rnd()<0.16)return 'streetcar';
 w[2]=0; // streetcars only on their lines
 let s=0;for(const v of w)s+=v;let r=rnd()*s;
 for(let i=0;i<w.length;i++){r-=w[i];if(r<=0)return FLEET_CLASSES[i]}
 return 'modern';
}
const vehicles=[];
function spawnVehicle(nearX,nearZ,forceCls){
 const cand=edgesNear(nearX,nearZ,1050);
 if(!cand.length)return null;
 for(let tries=0;tries<24;tries++){
  // weighted pick: arterials carry the visible traffic
  let ei=cand[Math.floor(rnd()*cand.length)],bestW=-1;
  for(let k=0;k<7;k++){
   const ci=cand[Math.floor(rnd()*cand.length)];
   const w=(classW[classes[edges[ci][2]]]||1)*(0.4+rnd());
   if(w>bestW){bestW=w;ei=ci}}
  const e=edges[ei],g=edgeGeom[ei];
  if(g.len<25)continue;
  if(e[6]&&era<e[6]-15)continue;               // street not born yet
  const clsName=classes[e[2]];
  const wgt=(classW[clsName]||1)*Math.min(g.len,300);
  if(rnd()>wgt/900)continue;
  const dir=e[4]?1:(rnd()<0.5?1:-1);
  const s=10+rnd()*(g.len-20);
  const p=edgePoint(ei,dir,s);
  if(Math.hypot(p.x-nearX,p.z-nearZ)>1150)continue;
  if(vehicles.some(v=>Math.hypot(v.x-p.x,v.z-p.z)<14))continue;
  const scEdge=e[7]&&era>=e[7]&&era<=e[8];
  const cls=forceCls||pickClass(era,p.x,clsName,scEdge,p.z);
  const variant=pickVariant(cls,era,rnd);
  const role=pickRole(cls,variant,era,rnd);
  const dim=CLASS_DIM[cls],vd=variantDims(variant);
  const laneOff=cls==='streetcar'?0:
    (e[4]?Math.min(e[5]/2-1.6,1.8):Math.min(e[5]/4,2.6));
  const v={cls,variant,role,ei,dir,s,speed:0,cruise:0,x:p.x,z:p.z,y:p.y,tx:p.tx,tz:p.tz,
   len:vd[0],wid:vd[1],laneOff,lane:rnd()<0.78?0:1,
   color:roleColor(role,era)??pickW(paletteAt(era)),stopTimer:0,lastStop:-1,brake:0,
   wait:0,dead:false};
  v.cruise=Math.min(speeds[e[2]],dim[3])*(0.82+rnd()*0.3);
  vehicles.push(v);return v;
 }
 return null;
}
function targetCount(){
 if(!enabled)return 0;
 const base=COARSE?95:210;
 return Math.round(base*densityAt(era)*todCurve(tod)*densityScale)+
        (era<1900?6:0);
}
// pedestrians
const peds=[];
const pedParts={
 torso:boxParts([[0,1.12,0,0.42,0.72,0.26,0xffffff]]),
 skirt:boxParts([[0,0.62,0,0.52,0.85,0.4,0xffffff]]),
 head:new THREE.SphereGeometry(0.14,10,8),
 hat:boxParts([[0,0,0,0.4,0.05,0.4,0xffffff],[0,0.1,0,0.24,0.16,0.24,0xffffff]]),
 leg:boxParts([[0,-0.42,0,0.15,0.85,0.17,0xffffff]]),
 arm:boxParts([[0,-0.34,0,0.11,0.68,0.13,0xffffff]])};
const pedMeshes={};
for(const [k,g] of Object.entries(pedParts)){
 const m=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({vertexColors:true}),MAXP*2);
 m.frustumCulled=false;m.count=0;scene.add(m);pedMeshes[k]=m;
}
function spawnPed(nearX,nearZ){
 const cand=edgesNear(nearX,nearZ,900);
 if(!cand.length)return null;
 for(let t=0;t<20;t++){
  const ei=cand[Math.floor(rnd()*cand.length)],e=edges[ei],g=edgeGeom[ei];
  const clsName=classes[e[2]];
  if(clsName.startsWith('motorway')||clsName==='trunk')continue;
  if(g.len<30)continue;
  const TOWN_CENTRES_T=[[2050,2680,1400],[3900,2400,1200],[-1875,-4333,1100],
   [-10845,-16886,800],[-7260,1444,800],[-3262,-12776,900],[-2446,9998,1100],
   [-9214,5777,700],[-12558,9554,700],[-12883,-4666,700],[-5952,3999,700]];
  const downtown=TOWN_CENTRES_T.some(([tx,tz,r])=>Math.hypot(tx-nearX,tz-nearZ)<r);
  if(!downtown&&rnd()<0.55)continue;
  const dir=rnd()<0.5?1:-1,s=8+rnd()*(g.len-16);
  const p=edgePoint(ei,dir,s);
  if(Math.hypot(p.x-nearX,p.z-nearZ)>1000)continue;
  const cloth=clothingAt(era);
  const resident=window.__censusPeople?window.__censusPeople.sample(p.x,p.z,era,rnd):null;
  const ped={ei,dir,s,x:p.x,z:p.z,y:p.y,tx:p.tx,tz:p.tz,
   skin:resident?resident.skin:0xd8a888,group:resident?resident.group:null,
   district:resident?resident.district:null,
   side:rnd()<0.5?-1:1,speed:1.05+rnd()*0.55,phase:rnd()*6.28,
   coat:cloth[1][Math.floor(rnd()*cloth[1].length)],
   hat:rnd()<cloth[2],skirt:rnd()<cloth[4],longCoat:cloth[3],
   crossState:0,crossT:0,wait:0,dead:false,scale:0.92+rnd()*0.16};
  peds.push(ped);return ped;
 }
 return null;
}
function pedTarget(){
 if(!enabled)return 0;
 const base=COARSE?42:88;
 const eraF=era<1900?1.25:era<1940?1:era<1980?.8:.9;
 return Math.round(base*eraF*Math.max(.14,todCurve(tod))*densityScale);
}
// parked cars (curb + lots), collision-checked placement
const parked=[];
function spawnParked(nearX,nearZ){
 const useLot=rnd()<0.42&&data.lots.length;
 let x,z,yaw,tier;
 if(useLot){
  const lots=data.lots.filter(l=>Math.hypot(l[0]-nearX,l[1]-nearZ)<1100&&l[5]>8);
  if(!lots.length)return null;
  const l=lots[Math.floor(rnd()*lots.length)];
  const u=(rnd()-0.5)*Math.max(4,l[3]-8),v=(rnd()-0.5)*Math.max(4,l[4]-8);
  const ca=Math.cos(l[2]),sa=Math.sin(l[2]);
  x=l[0]+u*ca-v*sa;z=l[1]+u*sa+v*ca;yaw=-l[2]+(rnd()<0.5?0:Math.PI);
  tier=l[6]?'measured-lot':'derived-lot';
 }else{
  const cand=edgesNear(nearX,nearZ,900);if(!cand.length)return null;
  const ei=cand[Math.floor(rnd()*cand.length)],e=edges[ei],g=edgeGeom[ei];
  const clsName=classes[e[2]];
  if(clsName.startsWith('motorway')||clsName==='trunk'||clsName==='service'||e[12])return null;
  if(g.len<45)return null;
  const dir=rnd()<0.5?1:-1,s=16+rnd()*(g.len-32);
  const p=edgePoint(ei,dir,s);
  const off=Math.max(2.4,e[5]/2-1.15);
  x=p.x-p.tz*off;z=p.z+p.tx*off;         // right curb in travel direction
  yaw=Math.atan2(-p.tz,p.tx);tier='derived-curb';
  if(Math.hypot(x-nearX,z-nearZ)>1000)return null;
 }
 if(parked.some(q=>Math.hypot(q.x-x,q.z-z)<5.6))return null;
 if(vehicles.some(v=>Math.hypot(v.x-x,v.z-z)<7))return null;
 const cls=pickClass(Math.max(1850,era-5),x,'residential',false);
 if(cls==='streetcar'||cls==='bus')return null;
 const variant=pickVariant(cls,era,rnd);
 const role=rnd()<0.3?pickRole(cls,variant,era,rnd):'';
 const vd=variantDims(variant);
 const rec={cls,variant,role,x,z,y:surfaceY(x,z),yaw,len:vd[0],wid:vd[1],
  color:roleColor(role,era)??pickW(paletteAt(era)),tier,dead:false};
 parked.push(rec);return rec;
}
function parkedTarget(){
 if(!enabled||era<1880)return era<1880?Math.round(10*densityScale):0;
 return Math.round((COARSE?85:190)*Math.min(1,densityAt(era)+.18)*
   (0.45+0.55*todCurve(tod))*densityScale);
}

// ---------- rail ----------
const railRoutes=(data.rail||[]).map(r=>{
 const pts=[],cum=[0];
 for(let i=0;i<r.pts.length;i+=2)pts.push([r.pts[i],r.pts[i+1]]);
 for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(
  pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
 return {...r,pts,cum,len:cum.at(-1)};
});
function routePoint(route,s){
 const L=route.len;let d=Math.max(0,Math.min(L,s));
 let i=1;while(i<route.cum.length-1&&route.cum[i]<d)i++;
 const seg=route.cum[i]-route.cum[i-1]||1,t=(d-route.cum[i-1])/seg;
 const a=route.pts[i-1],b=route.pts[i];
 return {x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,
  tx:(b[0]-a[0])/seg,tz:(b[1]-a[1])/seg};
}
// St. Clair Tunnel (the maintainer 2026-12-26): trains dive the approach
// cuts and vanish between portals (US x~1385, Sarnia x~3245,
// z~4400-4650); never ride the river surface. Pre-1994 trains
// offset ~27 m south into the 1891 bore.
function tunnelDip(x,z){
 if(z<4150||z>4900)return 0;
 if(x<1385)return -13*Math.max(0,1-(1385-x)/650);
 if(x>3245)return -13*Math.max(0,1-(x-3245)/650);
 return -16;}
function inTunnel(x,z){return z>4150&&z<4900&&x>=1395&&x<=3235;}
window.__tunnelDip=tunnelDip;window.__inTunnel=inTunnel;
// track rendering: ballast + rails instanced segments near routes
{
 const segList=[];
 for(const r of railRoutes)for(let s=0;s<r.len;s+=14){
  const p=routePoint(r,s+7);
  if(r.kind==='tunnel'&&inTunnel(p.x,p.z))continue;
  p.dip=r.kind==='tunnel'?tunnelDip(p.x,p.z):0;segList.push(p);}
 const ballast=new THREE.InstancedMesh(
  boxParts([[0,0.09,0,14.2,0.18,4.4,0x55504a]]),trimMat,segList.length);
 const rails=new THREE.InstancedMesh(
  boxParts([[0,0.24,-0.72,14.2,0.12,0.14,0x9aa0a4],[0,0.24,0.72,14.2,0.12,0.14,0x9aa0a4]]),
  trimMat,segList.length);
 segList.forEach((p,i)=>{
  dummy.position.set(p.x,surfaceY(p.x,p.z)+(p.dip||0),p.z);
  dummy.rotation.set(0,Math.atan2(-p.tz,p.tx),0);dummy.scale.set(1,1,1);
  dummy.updateMatrix();ballast.setMatrixAt(i,dummy.matrix);rails.setMatrixAt(i,dummy.matrix);});
 ballast.frustumCulled=rails.frustumCulled=false;scene.add(ballast,rails);
}
const trains=[];
function trainEraKind(){
 if(era<1950)return 'steam';if(era<1962)return rnd()<0.45?'steam':'diesel';
 return 'diesel';
}
function spawnTrain(routeIdx,forceKind){
 const route=railRoutes[routeIdx];if(!route||era<route.era_from)return null;
 const dir=rnd()<0.5?1:-1;
 const kind=forceKind||trainEraKind();
 const freight=route.kind!=='spur'&&rnd()<0.82;
 const nCars=freight?(era<1950?14+Math.floor(rnd()*16):22+Math.floor(rnd()*30))
                     :5+Math.floor(rnd()*4);
 const tr={route:routeIdx,dir,s:dir>0?-nCars*15:route.len+nCars*15,
  speed:0,cruise:(route.kind==='tunnel'?15:11)*(era<1920?0.62:era<1950?0.8:1),
  kind,freight,nCars,carLen:freight?15.5:25,dead:false,horned:new Set()};
 trains.push(tr);return tr;
}
const locoGeo={
 steam:{body:boxParts([[1.5,2.2,0,9,2.2,2.9],[ -3.8,2.5,0,3.4,3.2,3.1],
   [5.6,3.6,0,0.7,1.6,0.7]]),
  trim:boxParts([[0,0.75,0,12.5,0.7,3,0x1c1c1e],[3.4,3.45,0,1.1,0.8,1.1,0x8a6a3a],
   [-8.6,2.1,0,5.5,2.8,3,0x242428]])},
 diesel:{body:boxParts([[0.5,2.45,0,13,2.9,3.05],[6.2,1.7,0,2.6,1.6,2.9]]),
  trim:boxParts([[0,0.7,0,15.5,0.7,3.1,0x22262a],[4.6,3.3,-1.54,2.4,0.9,0.05,0x2a3844],
   [4.6,3.3,1.54,2.4,0.9,0.05,0x2a3844]])}};
const carGeos={
 box:{body:boxParts([[0,2.2,0,15,3.4,3.05]]),
      trim:boxParts([[0,0.55,0,15.4,0.6,2.9,0x22262a]])},
 tank:{body:boxParts([[0,2.1,0,13.5,2.5,2.7]]),
      trim:boxParts([[0,0.55,0,14.5,0.6,2.8,0x22262a],[0,3.55,0,1.2,0.5,1.2,0x33383c]])},
 intermodal:{body:boxParts([[0,1.9,0,14.5,2.6,2.6],[0,4.15,0,14.5,1.9,2.6]]),
      trim:boxParts([[0,0.5,0,15.4,0.55,2.9,0x22262a]])},
 autorack:{body:boxParts([[0,2.9,0,15,4.6,3.05]]),
      trim:boxParts([[0,0.5,0,15.4,0.55,2.9,0x22262a]])},
 passenger:{body:boxParts([[0,2.15,0,24,3.1,3.05]]),
      trim:boxParts([[0,0.55,0,24.4,0.6,2.9,0x22262a],
       [0,2.75,-1.54,22,0.85,0.05,0x2a3844],[0,2.75,1.54,22,0.85,0.05,0x2a3844]])}};
const trainMeshes={};
for(const [k,g] of Object.entries({...locoGeo,...carGeos})){
 const bm=new THREE.InstancedMesh(g.body,bodyMat,90);
 const tm=new THREE.InstancedMesh(g.trim,trimMat,90);
 bm.frustumCulled=tm.frustumCulled=false;bm.count=tm.count=0;
 scene.add(bm,tm);trainMeshes[k]={bm,tm};
}
const CAR_COLORS=[0x7a3a2a,0x4a5a6e,0x5a6e4a,0x8a8f96,0x3a3f46,0xa05a30,0x2e4a5e,0xc8c8c8];
// grade crossing gates/lights at computed crossings
const crossings=data.crossings||[];
const gateMesh=new THREE.InstancedMesh(boxParts([
 [0,1.7,0,0.22,3.4,0.22,0x8a9096],[0,3.55,0,1.1,0.32,0.32,0x22262a]]),
 trimMat,Math.max(1,crossings.length*2));
const gateArmMesh=new THREE.InstancedMesh(boxParts([
 [2.6,0,0,5.4,0.16,0.16,0xd84a3a],[1.3,0,0,1.1,0.2,0.2,0xf2f2f2],
 [3.9,0,0,1.1,0.2,0.2,0xf2f2f2]]),trimMat,Math.max(1,crossings.length*2));
const gateLightMat=new THREE.MeshBasicMaterial({color:0x551111});
const gateLightMesh=new THREE.InstancedMesh(
 new THREE.SphereGeometry(0.19,8,6),gateLightMat,Math.max(1,crossings.length*4));
for(const m of[gateMesh,gateArmMesh,gateLightMesh]){
 m.frustumCulled=false;scene.add(m)}
function crossingActive(c){
 for(const tr of trains){
  if(tr.route!==c[2])continue;
  const head=tr.s, tail=tr.s-tr.dir*(tr.nCars*tr.carLen+18);
  const lo=Math.min(head,tail)-260,hi=Math.max(head,tail)+260;
  if(c[3]>lo&&c[3]<hi)return true;
 }
 return false;
}

// ---------- boats ----------
// the maintainer QA 2026-12-24 bridge clearance: old channel crossed the Blue Water
// EAST APPROACH at s~1000 where deckY=15m, freighter air draft 26.5m clipped
// through it (and sailed over Sarnia land). Channel now runs under the MAIN
// span (x~2150, deck 48.5m, underside ~46m documented clearance).
const riverChannel=[[2600,-2600],[2350,-1500],[2220,-500],[2150,300],
 [2120,1100],[2150,1900],[2250,2700],[2300,3600],[2200,4500],[2000,5400],
 [1750,6500],[1400,7600]]; // St Clair River approx channel (estimated)
const blackRiver=[[2620,3020],[2300,2830],[2092,2708],[1950,2650],[1844,2616],
 [1600,2400],[1346,2123],[1000,1900],[614,1698],[150,1520],[-500,1380]];
function pathPoint(path,s){
 let acc=0;
 for(let i=1;i<path.length;i++){
  const L=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);
  if(s<=acc+L){const t=(s-acc)/L;
   return {x:path[i-1][0]+(path[i][0]-path[i-1][0])*t,
    z:path[i-1][1]+(path[i][1]-path[i-1][1])*t,
    tx:(path[i][0]-path[i-1][0])/L,tz:(path[i][1]-path[i-1][1])/L};}
  acc+=L;}
 const a=path.at(-2),b=path.at(-1),L=Math.hypot(b[0]-a[0],b[1]-a[1]);
 return {x:b[0],z:b[1],tx:(b[0]-a[0])/L,tz:(b[1]-a[1])/L};
}
function pathLen(path){let a=0;for(let i=1;i<path.length;i++)
 a+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);return a}
function boatMesh(kind){
 const g=new THREE.Group();
 const mat=c=>new THREE.MeshLambertMaterial({color:c});
 const add=(geo,c,x,y,z)=>{const m=new THREE.Mesh(geo,mat(c));
  m.position.set(x,y,z);g.add(m);return m};
 if(kind==='freighter'||kind==='steamer'){
  const L=kind==='steamer'?150:230;
  add(new THREE.BoxGeometry(L,9,21),kind==='steamer'?0x2c3438:0x6e3a30,0,3.2,0);
  const bow=add(new THREE.ConeGeometry(10.5,26,4),kind==='steamer'?0x2c3438:0x6e3a30,L/2+11,3.2,0);
  bow.rotation.z=-Math.PI/2;bow.rotation.y=Math.PI/4;bow.scale.z=0.45;
  add(new THREE.BoxGeometry(L*0.62,3.2,17),0x8a4a3a,-4,8.6,0); // cargo/hatches
  add(new THREE.BoxGeometry(15,13,17),0xe8e4da,-L/2+13,12,0);   // stern castle
  add(new THREE.CylinderGeometry(2.6,3,11,10),0x22262a,-L/2+7,21,0);
  if(kind==='steamer'){add(new THREE.CylinderGeometry(1.6,2,13,8),0x1c1c1e,L/4,15,0);
   add(new THREE.BoxGeometry(18,8,16),0xe8e4da,L/2-18,10.5,0);}
 }else if(kind==='ferry'){
  add(new THREE.BoxGeometry(34,3.4,13),0x2e4a5e,0,1.4,0);
  add(new THREE.BoxGeometry(24,4.6,10.5),0xe8e4da,0,5.2,0);
  add(new THREE.CylinderGeometry(1.1,1.3,7,8),0x22262a,-8,10.5,0);
 }else if(kind==='sail'){
  add(new THREE.BoxGeometry(9.5,1.5,3),0xe8e8e8,0,0.55,0);
  add(new THREE.BoxGeometry(3.6,1.1,2.4),0xd8d4c8,-0.6,1.55,0);
  add(new THREE.CylinderGeometry(0.07,0.09,10.5,6),0x8a9096,0.8,6.4,0);
  const sail=add(new THREE.BufferGeometry(),0xf4f2ea,0,0,0);
  sail.geometry.setAttribute('position',new THREE.Float32BufferAttribute(
   [0.8,1.6,0, 0.8,11.4,0, -3.4,1.7,0],3));
  sail.geometry.computeVertexNormals();
  sail.material=new THREE.MeshLambertMaterial({color:0xf4f2ea,side:THREE.DoubleSide});
 }else{ // pleasure / fishing / coastguard
  const hull=kind==='coastguard'?0xe8ecee:kind==='fishing'?0x3e5a6e:0xdfe6ea;
  add(new THREE.BoxGeometry(9,1.6,3.2),hull,0,0.6,0);
  const bow=add(new THREE.ConeGeometry(1.6,3.4,4),hull,6,0.6,0);
  bow.rotation.z=-Math.PI/2;bow.rotation.y=Math.PI/4;
  add(new THREE.BoxGeometry(3.8,1.7,2.6),kind==='coastguard'?0x2a4a7a:0xf2f0e8,-0.4,2,0);
  if(kind==='coastguard')add(new THREE.BoxGeometry(9.1,0.5,3.25),0xc03a30,0,1.15,0);
 }
 // wake
 const wake=new THREE.Mesh(new THREE.PlaneGeometry(16,4.6),
  new THREE.MeshBasicMaterial({color:0xdff2f8,transparent:true,opacity:0.28,
   depthWrite:false}));
 wake.rotation.x=-Math.PI/2;wake.position.set(-11,0.12,0);g.add(wake);
 g.userData.wake=wake;
 // nav lights
 const nl=new THREE.Group();
 const mk=(c,x,z)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(0.22,8,6),
  new THREE.MeshBasicMaterial({color:c}));m.position.set(x,2.6,z);nl.add(m)};
 mk(0xff2a22,2,-1.7);mk(0x22dd55,2,1.7);mk(0xfff2cc,0,0);
 nl.visible=false;g.add(nl);g.userData.nav=nl;
 scene.add(g);return g;
}
const boats=[];
function spawnBoat(kind,path,dir,s,speed){
 const g=boatMesh(kind);
 const b={kind,path,dir,s:s??(dir>0?0:pathLen(path)),speed:speed??5,g,dead:false,
  len:kind==='freighter'?250:kind==='steamer'?165:kind==='ferry'?36:11,
  airDraft:kind==='freighter'?26.5:kind==='steamer'?21.5:kind==='ferry'?14:
   kind==='sail'?11.7:3.0}; // measured from boatMesh geometry tops
 boats.push(b);return b;
}
// moored boats at marinas (OSM polygons; slips derived in polygon, labeled)
const moored=[];
for(const m of data.marinas||[]){
 const pts=[];for(let i=0;i<m.pts.length;i+=2)pts.push([m.pts[i],m.pts[i+1]]);
 // dock fingers: rows across polygon bbox, boats in slips between
 const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]);
 const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
 const dockMat=new THREE.MeshLambertMaterial({color:0x8a7a62});
 for(let z=z0+16;z<z1-8;z+=34){
  const dock=new THREE.Mesh(new THREE.BoxGeometry(Math.min(190,x1-x0-16),0.5,2.2),dockMat);
  dock.position.set((x0+x1)/2,0.45,z);scene.add(dock);
  for(let x=x0+18;x<x1-14;x+=19){
   if(rnd()<0.45||moored.length>=240)continue;
   const kind=rnd()<0.45?'sail':'pleasure';
   const g=boatMesh(kind);
   g.position.set(x,0.05,z+7.5);g.rotation.y=rnd()<0.5?0:Math.PI;
   moored.push({g,x,z:z+7.5,kind,marina:m.name,phase:rnd()*6.28,tier:'derived-slip'});
  }
 }
}

// ---------- lifecycle events: people get in/out of cars, marina ----------
const events=[]; // {stage,t,car(group),door,person{...},path...}
function heroCar(cls,color,variant,role=''){
 const {body,trim}=buildVehicle(THREE,variant||pickVariant(cls,era,rnd),role);
 const g=new THREE.Group();
 const bm=new THREE.Mesh(body,bodyMat.clone());
 bm.material.vertexColors=true;
 // tint body via material color multiply (body geo is white-based)
 bm.material.color.set(color);
 g.add(bm,new THREE.Mesh(trim,trimMat));
 const door=new THREE.Group();
 const dim=CLASS_DIM[cls];
 door.position.set(dim[0]*0.12,0.95,-dim[1]/2);
 const dm=new THREE.Mesh(new THREE.BoxGeometry(1.05,0.95,0.06),
  new THREE.MeshLambertMaterial({color}));
 dm.position.set(-0.5,0,0);door.add(dm);g.add(door);
 scene.add(g);return {g,door};
}
function heroPerson(x,z){
 const cloth=clothingAt(era);
 const resident=(window.__censusPeople&&x!=null)?
  window.__censusPeople.sample(x,z,era,rnd):null;
 const g=new THREE.Group();
 const coat=cloth[1][Math.floor(rnd()*cloth[1].length)];
 const mat=c=>new THREE.MeshLambertMaterial({color:c});
 const torso=new THREE.Mesh(pedParts.torso,mat(coat));g.add(torso);
 const head=new THREE.Mesh(pedParts.head,mat(resident?resident.skin:0xd8a888));head.position.y=1.68;g.add(head);
 let hat=null;
 if(rnd()<cloth[2]){hat=new THREE.Mesh(pedParts.hat,mat(0x2a2622));
  hat.position.y=1.8;g.add(hat)}
 const skirt=rnd()<cloth[4];
 if(skirt)g.add(new THREE.Mesh(pedParts.skirt,mat(coat)));
 const legs=[];
 for(const z of[-0.11,0.11]){const hip=new THREE.Group();hip.position.set(0,0.86,z);
  const leg=new THREE.Mesh(pedParts.leg,mat(0x33363c));hip.add(leg);g.add(hip);legs.push(hip)}
 const arms=[];
 for(const z of[-0.28,0.28]){const sh=new THREE.Group();sh.position.set(0,1.42,z);
  const arm=new THREE.Mesh(pedParts.arm,mat(coat));sh.add(arm);g.add(sh);arms.push(sh)}
 scene.add(g);
 return {g,legs,arms,phase:rnd()*6.28};
}
function walkPerson(p,x,z,tx,tz,dt,speed=1.35){
 const dx=tx-x,dz=tz-z,d=Math.hypot(dx,dz);
 if(d<0.25)return true;
 const step=Math.min(d,speed*dt);
 p.x=x+dx/d*step;p.z=z+dz/d*step;p.yaw=Math.atan2(-dz,dx);
 p.phase+=dt*7;
 return d-step<0.25;
}
function placePerson(p){
 p.g.position.set(p.x,Math.max(groundY(p.x,p.z),0),p.z);
 p.g.rotation.y=p.yaw||0;
 const sw=Math.sin(p.phase)*0.55;
 p.legs[0].rotation.z=sw;p.legs[1].rotation.z=-sw;
 p.arms[0].rotation.z=-sw*0.7;p.arms[1].rotation.z=sw*0.7;
}
function startCarEvent(){
 if(events.length>=3)return;
 // find a parked car near player to animate, or create hero at curb
 let rec=parked.find(q=>Math.hypot(q.x-player.x,q.z-player.z)<420);
 let cls,color,x,z,yaw,variant,role='';
 if(rec){cls=rec.cls;color=rec.color;x=rec.x;z=rec.z;yaw=rec.yaw;variant=rec.variant;role=rec.role||'';rec.dead=true}
 else{
  const v=spawnParked(player.x,player.z);if(!v)return;
  cls=v.cls;color=v.color;x=v.x;z=v.z;yaw=v.yaw;variant=v.variant;role=v.role||'';v.dead=true;
 }
 const {g,door}=heroCar(cls,color,variant,role);
 g.position.set(x,Math.max(groundY(x,z),0),z);g.rotation.y=yaw;
 const person=heroPerson(x,z);
 const fx=Math.cos(yaw),fz=-Math.sin(yaw);       // forward
 const rx=-fz,rz=fx;                              // right (door side -z local -> )
 const doorX=x+fx*CLASS_DIM[cls][0]*0.1-rx*CLASS_DIM[cls][1]*0.85;
 const doorZ=z+fz*CLASS_DIM[cls][0]*0.1-rz*CLASS_DIM[cls][1]*0.85;
 const out=rnd()<0.5; // out: building->car->drive; in: arrive->exit->building
 person.x=out?doorX-rx*9:doorX;person.z=out?doorZ-rz*9:doorZ;
 const ev={kind:'car',stage:out?'walkToCar':'doorOpen',t:0,g,door,person,
  cls,color,variant,role,x,z,yaw,doorX,doorZ,fx,fz,rx,rz,speed:0,dead:false};
 events.push(ev);
}
function startMarinaEvent(){
 if(events.length>=4||!moored.length)return;
 const near=moored.filter(m=>Math.hypot(m.x-player.x,m.z-player.z)<1600);
 if(!near.length)return;
 const m=near[Math.floor(rnd()*near.length)];
 const person=heroPerson(m.x,m.z);
 person.x=m.x-26;person.z=m.z-7.5;
 events.push({kind:'marina',stage:'walkDock',t:0,person,boat:m,
  x:m.x,z:m.z,dead:false,speed:0});
}

// ---------- player driving / boating ----------
const drive={active:false,kind:null,g:null,door:null,cls:null,x:0,z:0,yaw:0,
 speed:0,steer:0,boat:null};
const promptEl=document.createElement('button');
promptEl.id='driveprompt';
promptEl.style.cssText='position:fixed;left:50%;bottom:calc(286px + env(safe-area-inset-bottom));transform:translateX(-50%);'+
 'background:rgba(8,20,30,.92);border:1px solid rgba(140,190,220,.55);border-radius:12px;color:#eef4f8;'+
 'padding:14px 20px;z-index:41;font-size:16px;display:none;min-height:52px;max-width:92vw;white-space:normal;cursor:pointer';
promptEl.addEventListener('click',()=>{
 if(drive.active)exitVehicle();else enterVehicle(nearestEnterable())});
document.body.appendChild(promptEl);
const driveBtns=document.createElement('div');
driveBtns.style.cssText='position:fixed;right:14px;bottom:170px;z-index:9;display:none;'+
 'flex-direction:column;gap:8px;right:calc(14px + env(safe-area-inset-right));bottom:calc(150px + env(safe-area-inset-bottom))';
driveBtns.innerHTML=['gas','brake','left','right','exit'].map(a=>
 `<button data-drive="${a}" style="width:58px;height:52px;border-radius:12px">${a}</button>`).join('');
document.body.appendChild(driveBtns);
const touchDrive={};
driveBtns.querySelectorAll('button').forEach(b=>{
 const a=b.dataset.drive;
 b.addEventListener('pointerdown',e=>{e.preventDefault();touchDrive[a]=true;
  if(a==='exit')exitVehicle()});
 b.addEventListener('pointerup',()=>touchDrive[a]=false);
 b.addEventListener('pointerleave',()=>touchDrive[a]=false);
});
function nearestEnterable(){
 let best=null,bd=7;
 for(const q of parked){const d=Math.hypot(q.x-player.x,q.z-player.z);
  if(d<bd){bd=d;best={type:'car',rec:q}}}
 for(const v of vehicles){if(v.speed>2.5)continue;
  const d=Math.hypot(v.x-player.x,v.z-player.z);
  if(d<bd){bd=d;best={type:'car',rec:v,moving:true}}}
 for(const m of moored){const d=Math.hypot(m.x-player.x,m.z-player.z);
  if(d<11&&d<bd+5){bd=d;best={type:'boat',rec:m}}}
 return best;
}
function enterVehicle(target){
 if(!target)return;
 if(target.type==='car'){
  const rec=target.rec;rec.dead=true;
  const {g,door}=heroCar(rec.cls,rec.color,rec.variant,rec.role||'');
  drive.g=g;drive.door=door;drive.cls=rec.cls;drive.variant=rec.variant;drive.role=rec.role||'';drive.color=rec.color;drive.kind='car';
  drive.x=rec.x;drive.z=rec.z;
  drive.yaw=rec.yaw??Math.atan2(-rec.tz,rec.tx);
  // owner reaction: nearby pedestrian steps back / gestures (no violence)
  for(const p of peds)if(Math.hypot(p.x-drive.x,p.z-drive.z)<16){
   p.wait=2.2;p.side*=-1;}
 }else{
  drive.kind='boat';drive.boat=target.rec;drive.g=target.rec.g;
  drive.x=target.rec.x;drive.z=target.rec.z;
  drive.yaw=target.rec.g.rotation.y;drive.cls=target.rec.kind;
 }
 drive.active=true;drive.speed=0;
 window.__driving=true;document.body.classList.add('driving');
 driveBtns.style.display=COARSE?'flex':'none';
}
function exitVehicle(){
 if(!drive.active)return;
 if(drive.kind==='car'){
  parked.push({cls:drive.cls,variant:drive.variant,role:drive.role||'',
   x:drive.x,z:drive.z,yaw:drive.yaw,
   len:variantDims(drive.variant)[0],wid:variantDims(drive.variant)[1],
   color:drive.color??0x8a8f96,tier:'player',dead:false});
  scene.remove(drive.g);
  player.x=drive.x-Math.sin(drive.yaw)*2.4;
  player.z=drive.z-Math.cos(drive.yaw)*2.4;
 }else{
  drive.boat.x=drive.x;drive.boat.z=drive.z;
  player.x=drive.x+4;player.z=drive.z;
 }
 drive.active=false;drive.g=null;window.__driving=false;document.body.classList.remove('driving');
 driveBtns.style.display='none';
}
addEventListener('keydown',e=>{
 if(e.code==='KeyE'){
  if(drive.active)exitVehicle();
  else enterVehicle(nearestEnterable());
 }
});

// ---------- simulation ----------
function headingDeg(v){return Math.atan2(v.tx,-v.tz)*180/Math.PI}
function buildHash(items,cell=16){
 const h=new Map();
 for(const it of items){
  const k=Math.floor(it.x/cell)+','+Math.floor(it.z/cell);
  if(!h.has(k))h.set(k,[]);h.get(k).push(it);}
 return h;
}
function hashNear(h,x,z,cell=16){
 const out=[];
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
  const l=h.get((Math.floor(x/cell)+i)+','+(Math.floor(z/cell)+j));
  if(l)out.push(...l);}
 return out;
}
let spawnTimer=0,eventTimer=6,trainTimer=4,boatTimer=2;
function tick(dt,t,skipRender){
 simT=t;
 if(!enabled){if(!skipRender)render();return}
 spawnTimer-=dt;
 if(spawnTimer<=0){
  spawnTimer=0.4;
  const tc=targetCount();
  for(let i=0;i<14&&vehicles.length<tc;i++)spawnVehicle(player.x,player.z);
  const tp=pedTarget();
  for(let i=0;i<8&&peds.length<tp;i++)spawnPed(player.x,player.z);
  const tk=parkedTarget();
  for(let i=0;i<10&&parked.length<tk;i++)spawnParked(player.x,player.z);
  // cull far
  for(const arr of[vehicles,peds,parked])
   for(const a of arr)if(Math.hypot(a.x-player.x,a.z-player.z)>1500)a.dead=true;
 }
 eventTimer-=dt;
 if(eventTimer<=0){eventTimer=9+rnd()*14;
  if(rnd()<0.72)startCarEvent();else startMarinaEvent();}
 trainTimer-=dt;
 if(trainTimer<=0){
  trainTimer=26+rnd()*40;
  const idx=Math.floor(rnd()*railRoutes.length);
  if(trains.length<3)spawnTrain(idx);
 }
 boatTimer-=dt;
 if(boatTimer<=0){
  boatTimer=18+rnd()*26;
  const r=rnd();
  if(boats.filter(b=>b.kind==='freighter'||b.kind==='steamer').length<2&&r<0.4)
   spawnBoat(era<1955?'steamer':'freighter',riverChannel,rnd()<0.5?1:-1,
     undefined,era<1920?4.2:6.2);
  else if(era<1938&&r<0.55)
   spawnBoat('ferry',[[2520,2680],[3380,2520]],rnd()<0.5?1:-1,undefined,3.4);
  else if(boats.length<16)
   spawnBoat(rnd()<0.4?'sail':era>=1970&&rnd()<0.16?'coastguard':
     rnd()<0.3?'fishing':'pleasure',
     rnd()<0.55?riverChannel:blackRiver,rnd()<0.5?1:-1,undefined,4+rnd()*3.5);
 }
 // --- vehicles ---
 const vHash=buildHash(vehicles),pHash=buildHash(peds),kHash=buildHash(parked);
 for(const v of vehicles){
  const e=edges[v.ei],g=edgeGeom[v.ei];
  let desired=v.cruise;
  // era speed cap on surface streets
  if(era<1910)desired=Math.min(desired,5.5);
  else if(era<1930)desired=Math.min(desired,11);
  // following / collision: leader in same lane ahead
  let obstacle=1e9;
  for(const o of hashNear(vHash,v.x,v.z)){
   if(o===v)continue;
   const dx=o.x-v.x,dz=o.z-v.z;
   const fwd=dx*v.tx+dz*v.tz, lat=Math.abs(dx*v.tz-dz*v.tx);
   if(fwd>0&&fwd<34&&lat<2.1)
    obstacle=Math.min(obstacle,fwd-(v.len+o.len)/2);
  }
  for(const o of hashNear(kHash,v.x,v.z)){
   const dx=o.x-v.x,dz=o.z-v.z;
   const fwd=dx*v.tx+dz*v.tz, lat=Math.abs(dx*v.tz-dz*v.tx);
   if(fwd>0&&fwd<22&&lat<1.7)obstacle=Math.min(obstacle,fwd-v.len/2-2.4);
  }
  // player in road: brake to stop, never run the maintainer over
  if(!drive.active){
   const dx=player.x-v.x,dz=player.z-v.z;
   const fwd=dx*v.tx+dz*v.tz,lat=Math.abs(dx*v.tz-dz*v.tx);
   if(fwd>0&&fwd<30&&lat<2.3){
    if(!v.playerCounted&&fwd<19){audit.playerStops++;v.playerCounted=true;}
    obstacle=Math.min(obstacle,fwd-v.len/2-2.6);}
   else if(fwd>34)v.playerCounted=false;
  }
  // pedestrians crossing ahead: yield
  for(const p of hashNear(pHash,v.x,v.z)){
   const dx=p.x-v.x,dz=p.z-v.z;
   const fwd=dx*v.tx+dz*v.tz,lat=Math.abs(dx*v.tz-dz*v.tx);
   if(fwd>0&&fwd<26&&lat<2.4){
    if(obstacle>fwd-v.len/2-2.8&&v.speed>1)audit.pedYields++;
    obstacle=Math.min(obstacle,fwd-v.len/2-2.8);}
  }
  // signals
  const sig=signalStateAt(v.x,v.z,headingDeg(v),t,era);
  if(!sig||sig.state==='green')v.sigCounted=false;
  if(sig&&sig.state!=='green'){
   const stopAt=sig.dist-11;
   if(stopAt>0&&stopAt<40){
    if(obstacle>stopAt&&v.speed>1&&sig.state==='red'&&!v.sigCounted){audit.signalStops++;v.sigCounted=true;}
    obstacle=Math.min(obstacle,stopAt);}
  }
  // grade crossings: train has absolute priority
  for(const c of crossings){
   const dx=c[0]-v.x,dz=c[1]-v.z,d=Math.hypot(dx,dz);
   if(d>42)continue;
   const fwd=dx*v.tx+dz*v.tz;
   if(fwd>2&&crossingActive(c)){
    if(obstacle>fwd-v.len/2-4&&v.speed>1)audit.crossingStops++;
    obstacle=Math.min(obstacle,fwd-v.len/2-4);}
  }
  // drawbridges open: queue (state exposed by index movable loop)
  for(const rec of (window.__movable||[])){
   if(rec.hero.id.includes('rail')||rec.hero.id.includes('marquette'))continue;
   if(rec.angle<0.12)continue;
   const dx=rec.cx-v.x,dz=rec.cz-v.z,d=Math.hypot(dx,dz);
   if(d>95)continue;
   const fwd=dx*v.tx+dz*v.tz;
   if(fwd>18){if(obstacle>fwd-26&&v.speed>1)audit.drawStops++;
    obstacle=Math.min(obstacle,fwd-26);}
  }
  // stop signs: full stop once
  if(era>=1925&&v.stopTimer<=0){
   const l=stopGrid.get(Math.floor(v.x/60)+','+Math.floor(v.z/60))||[];
   for(const s of l){
    const dx=s.x-v.x,dz=s.z-v.z,fwd=dx*v.tx+dz*v.tz;
    const lat=Math.abs(dx*v.tz-dz*v.tx);
    const key=s.x+'_'+s.z;
    if(fwd>3&&fwd<20&&lat<7&&v.lastStop!==key){
     obstacle=Math.min(obstacle,fwd-3.2);
     if(v.speed<0.25&&fwd<8){v.stopTimer=0.9;v.lastStop=key}
    }
   }
  }
  if(v.stopTimer>0){v.stopTimer-=dt;desired=0}
  const distNode=g.len-v.s;
  if(distNode<20&&distNode>5){
   const node=v.dir>0?e[1]:e[0],np=nodes[node];
   for(const o of hashNear(vHash,np[0],np[1])){
    if(o===v||o.ei===v.ei)continue;
    if(Math.hypot(o.x-np[0],o.z-np[1])<Math.min(13,distNode+4)){
     obstacle=Math.min(obstacle,distNode-6.5);break;}
   }
  }
  if(obstacle<26)
   desired=Math.min(desired,Math.max(0,(obstacle-1.8)*0.5));
  if(obstacle<2.4)desired=0;
  const accel=desired>v.speed?2.1:6.5;
  v.speed+=Math.max(-accel*dt,Math.min(accel*dt,desired-v.speed));
  if(v.speed<0.02&&desired<0.02)v.speed=0;
  v.brake=desired<v.speed-0.4?1:0;
  if(obstacle<1.2)v.speed=Math.min(v.speed,Math.max(0,obstacle)*0.6);
  v.s+=v.speed*dt;
  if(v.s>=g.len-2){ // choose next edge at node
   const node=v.dir>0?e[1]:e[0];
   // grade separation: OSM snaps deck ways and ground ways to shared
   // nodes (e.g. service road under Blue Water approach); never route
   // across a >4 m elevation jump — cars stay on the deck they are on.
   const endY=v.dir>0?e[11].at(-1):e[11][0];
   let outs=(adj.get(node)||[]).filter(([n,ei])=>ei!==v.ei&&
     Math.abs((edges[ei][0]===node?edges[ei][11][0]:edges[ei][11].at(-1))-endY)<=4);
   if(!outs.length)outs=(adj.get(node)||[]).filter(([n,ei])=>ei!==v.ei&&
     Math.abs((edges[ei][0]===node?edges[ei][11][0]:edges[ei][11].at(-1))-endY)<=7);
   if(!outs.length){ // dead end: turn around if legal
    if(e[4]){v.dead=true;continue}
    v.dir*=-1;v.s=2;
   }else{
    let best=null,bw=-1;
    for(const [n,ei] of outs){
     const ne=edges[ei],ndir=ne[0]===node?1:-1;
     const np=edgePoint(ei,ndir,6);
     const straight=np.tx*v.tx+np.tz*v.tz;
     const w=(classW[classes[ne[2]]]||1)*(0.45+0.55*Math.max(0,straight))*
       (0.5+rnd());
     if(w>bw){bw=w;best=[ei,ndir,ne]}
    }
    // merge gate: do not enter an edge whose entry is occupied
    const occupied=vehicles.some(o=>o!==v&&o.ei===best[0]&&o.dir===best[1]&&o.s<19);
    if(occupied){v.s=g.len-3.2;v.speed=0;
     const pp=edgePoint(v.ei,v.dir,v.s);
     v.x=pp.x-pp.tz*v.laneOff;v.z=pp.z+pp.tx*v.laneOff;v.y=pp.y;v.tx=pp.tx;v.tz=pp.tz;
     continue;}
    v.ei=best[0];v.dir=best[1];v.s=2;
    const ne=best[2];
    v.cruise=Math.min(speeds[ne[2]],CLASS_DIM[v.cls][3])*(0.82+rnd()*0.3);
    v.laneOff=v.cls==='streetcar'?0:
      (ne[4]?Math.min(ne[5]/2-1.6,1.8):Math.min(ne[5]/4,2.6));
   }
  }
  const p=edgePoint(v.ei,v.dir,v.s);
  const off=v.laneOff+(v.lane&&edges[v.ei][3]>=4?3.4:0);
  v.x=p.x-p.tz*off;v.z=p.z+p.tx*off;v.y=p.y;v.tx=p.tx;v.tz=p.tz;
 }
 // overlap audit + separation (0 interpenetration goal)
 for(const v of vehicles){
  for(const o of hashNear(vHash,v.x,v.z)){
   if(o===v)continue;
   const dx=o.x-v.x,dz=o.z-v.z,d=Math.hypot(dx,dz);
   const minD=(v.len+o.len)/2*0.82;
   audit.checks++;
   if(d<minD&&Math.abs(dx*v.tz-dz*v.tx)<2){
    audit.overlaps++;audit.maxPen=Math.max(audit.maxPen,minD-d);
    if(v.speed>o.speed)v.speed=Math.max(0,o.speed-0.5);
   }
  }
 }
 // --- pedestrians ---
 for(const p of peds){
  if(p.wait>0){p.wait-=dt;continue}
  const e=edges[p.ei],g=edgeGeom[p.ei];
  // step aside for player
  const pd=Math.hypot(player.x-p.x,player.z-p.z);
  if(pd<1.1){p.x+=(p.x-player.x)/(pd||1)*dt*1.6;
             p.z+=(p.z-player.z)/(pd||1)*dt*1.6;}
  // crossing at intersections: when near node, sometimes cross
  const nearEnd=p.s>g.len-9||p.s<9;
  if(p.crossState===0&&nearEnd&&rnd()<dt*0.14&&era>=1900){
   p.crossState=1;p.crossT=0;
   const pt=edgePoint(p.ei,p.dir,p.s);
   p.cx0=pt.x+pt.tz*p.side*(e[5]/2+1.4);p.cz0=pt.z-pt.tx*p.side*(e[5]/2+1.4);
   p.cx1=pt.x-pt.tz*p.side*(e[5]/2+1.4);p.cz1=pt.z+pt.tx*p.side*(e[5]/2+1.4);
   p.side*=-1;
  }
  if(p.crossState===1){
   p.crossT+=dt*p.speed/Math.max(4,e[5]+2.8);
   const tt=Math.min(1,p.crossT);
   p.x=lerp(p.cx0,p.cx1,tt);p.z=lerp(p.cz0,p.cz1,tt);p.y=surfaceY(p.x,p.z);
   p.tx=(p.cx1-p.cx0);p.tz=(p.cz1-p.cz0);
   const L=Math.hypot(p.tx,p.tz)||1;p.tx/=L;p.tz/=L;
   p.phase+=dt*7;
   if(tt>=1)p.crossState=0;
   continue;
  }
  p.s+=p.speed*dt;p.phase+=dt*7.2;
  if(p.s>=g.len-4){ // turn onto another street or reverse
   const node=p.dir>0?e[1]:e[0];
   const pEndY=p.dir>0?e[11].at(-1):e[11][0];
   const outs=(adj.get(node)||[]).filter(([n,ei])=>
     !classes[edges[ei][2]].startsWith('motorway')&&
     Math.abs((edges[ei][0]===node?edges[ei][11][0]:edges[ei][11].at(-1))-pEndY)<=4);
   if(outs.length&&rnd()<0.8){
    const [n,ei]=outs[Math.floor(rnd()*outs.length)];
    p.ei=ei;p.dir=edges[ei][0]===node?1:-1;p.s=4;
   }else{p.dir*=-1;p.s=g.len-5}
  }
  const pt=edgePoint(p.ei,p.dir,p.s);
  const off=p.side*(edges[p.ei][5]/2+1.5);
  p.x=pt.x-pt.tz*off;p.z=pt.z+pt.tx*off;p.y=pt.y;p.tx=pt.tx;p.tz=pt.tz;
 }
 // --- trains ---
 let railBridgeClose=false,drawRequest=false;
 for(const tr of trains){
  const route=railRoutes[tr.route];
  tr.speed=Math.min(tr.cruise,tr.speed+dt*0.55);
  tr.s+=tr.dir*tr.speed*dt;
  const head=routePoint(route,tr.s);
  tr.x=head.x;tr.z=head.z;
  // GTW Scherzer span lowers for train near Black River hero (2092,2708 rail
  // bridge approx from heroes data via movable list)
  for(const rec of (window.__movable||[])){
   if(rec.hero.id==='gtw_cn_rail'&&
      Math.hypot(head.x-rec.cx,head.z-rec.cz)<700)railBridgeClose=true;
  }
  if((tr.dir>0&&tr.s-tr.nCars*tr.carLen>route.len+60)||
     (tr.dir<0&&tr.s+tr.nCars*tr.carLen<-60))tr.dead=true;
 }
 window.__railBridgeClose=railBridgeClose;
 // --- boats ---
 const drawRequests=[];
 for(const b of boats){
  const L=pathLen(b.path);
  // Bridge clearance (the maintainer 2026-12-24): boats taller than a draw's closed
  // clearance request an opening and HOLD before the span until the leaf is
  // up -- never clip a closed/part-open leaf. Index movable loop consumes
  // window.__drawRequests; rec.angle is leaf angle (1.12 = fully open).
  if(b.path===blackRiver){
   for(const rec of (window.__movable||[])){
    if(!rec.group.visible)continue;
    const clr=rec.hero.clearance_v_m;if(clr==null||b.airDraft<=clr)continue;
    if(rec._riverS==null){let best=1e18,bs=0;
     for(let q=0;q<=pathLen(blackRiver);q+=8){const pp=pathPoint(blackRiver,q);
      const d=Math.hypot(pp.x-rec.cx,pp.z-rec.cz);if(d<best){best=d;bs=q}}
     rec._riverS=bs;}
    const rel=(rec._riverS-b.s)*b.dir; // >0 approaching
    if(rel>-140&&rel<420)drawRequests.push(rec.hero.id);
    const holdAt=rec._riverS-b.dir*(b.len/2+42);
    if(rel>0&&rec.angle<0.95&&(b.s-holdAt)*b.dir>0)b.s=holdAt;
   }
  }
  b.s+=b.dir*b.speed*dt;
  if(b.s>L+80||b.s<-80){b.dead=true;scene.remove(b.g);continue}
  const p=pathPoint(b.path,Math.max(0,Math.min(L,b.s)));
  // collision: slow/deflect near other boats + piers (bridge centre piers approx)
  for(const o of boats){if(o===b)continue;
   const d=Math.hypot(o.g.position.x-p.x,o.g.position.z-p.z);
   if(d<(b.len+o.len)/2+16&&d>1){
    p.x+=(p.x-o.g.position.x)/d*dt*3;p.z+=(p.z-o.g.position.z)/d*dt*3;}}
  b.g.position.set(p.x,0.05+Math.sin(t*0.9+b.s*0.02)*0.07,p.z);
  b.g.rotation.y=Math.atan2(-p.tz,p.tx)+(b.dir>0?0:Math.PI);
  b.g.rotation.z=Math.sin(t*0.7+b.s*0.015)*0.012;
  if(b.g.userData.wake)b.g.userData.wake.material.opacity=
    Math.min(0.34,b.speed*0.05);
  if(b.g.userData.nav)b.g.userData.nav.visible=dark>0.25;
  if(b.path===blackRiver)drawRequest=true;
 }
 window.__drawRequest=drawRequest;
 window.__drawRequests=drawRequests;
 for(const m of moored){
  if(drive.active&&drive.boat===m)continue;
  m.g.position.y=0.05+Math.sin(t*1.1+m.phase)*0.06;
  m.g.rotation.z=Math.sin(t*0.8+m.phase)*0.015;
 }
 // --- lifecycle events ---
 for(const ev of events){
  ev.t+=dt;
  if(ev.kind==='car'){
   const p=ev.person;
   if(ev.stage==='walkToCar'){
    if(walkPerson(p,p.x,p.z,ev.doorX,ev.doorZ,dt)){ev.stage='doorOpen';ev.t=0}
    placePerson(p);
   }else if(ev.stage==='doorOpen'){
    ev.door.rotation.y=Math.min(1.05,ev.t*2.4);
    placePerson(p);
    if(ev.t>0.9){ev.stage='getIn';ev.t=0}
   }else if(ev.stage==='getIn'){
    p.g.visible=ev.t<0.35;
    if(ev.t>0.75){ev.stage='doorClose';ev.t=0}
   }else if(ev.stage==='doorClose'){
    ev.door.rotation.y=Math.max(0,1.05-ev.t*2.8);
    if(ev.t>0.7){ev.stage='pullOut';ev.t=0}
   }else if(ev.stage==='pullOut'){
    // yield: wait if traffic close behind
    const near=vehicles.some(v=>Math.hypot(v.x-ev.x,v.z-ev.z)<17&&v.speed>2);
    if(!near||ev.t>7){
     ev.speed=Math.min(6.5,ev.speed+dt*2.4);
     ev.x+=ev.fx*ev.speed*dt-ev.rx*ev.speed*dt*0.34;
     ev.z+=ev.fz*ev.speed*dt-ev.rz*ev.speed*dt*0.34;
     ev.g.position.set(ev.x,Math.max(groundY(ev.x,ev.z),0),ev.z);
     if(ev.t>4.5){ // merge into ambient traffic pool
      const v=spawnVehicle(ev.x,ev.z,ev.cls);
      if(v){v.x=ev.x;v.z=ev.z;v.speed=ev.speed;v.color=ev.color;v.variant=ev.variant;v.role=ev.role;v.len=variantDims(ev.variant)[0]}
      scene.remove(ev.g);scene.remove(p.g);ev.dead=true;
     }
    }
   }
  }else if(ev.kind==='marina'){
   const p=ev.person,m=ev.boat;
   if(ev.stage==='walkDock'){
    if(walkPerson(p,p.x,p.z,m.x,m.z-4.5,dt)){ev.stage='unmoor';ev.t=0}
    p.g.position.set(p.x,0.75,p.z);p.g.rotation.y=p.yaw||0;
    const sw=Math.sin(p.phase)*0.55;
    p.legs[0].rotation.z=sw;p.legs[1].rotation.z=-sw;
   }else if(ev.stage==='unmoor'){
    if(ev.t>1.6){ev.stage='depart';ev.t=0;p.g.visible=false;
     ev.bx=m.x;ev.bz=m.z;ev.byaw=m.g.rotation.y}
   }else if(ev.stage==='depart'){
    ev.speed=Math.min(4.2,(ev.speed||0)+dt*1.1);
    ev.bz-=ev.speed*dt; // out of slip toward channel (north)
    m.g.position.set(ev.bx,0.05,ev.bz);
    m.g.rotation.y=lerp(ev.byaw,Math.PI/2,Math.min(1,ev.t/5));
    if(ev.t>11){ev.stage='return';ev.t=0}
   }else if(ev.stage==='return'){
    ev.speed=Math.max(0.7,4.2-ev.t*0.5);
    ev.bz+=ev.speed*dt;
    if(ev.bz>=m.z-0.2){ev.bz=m.z;ev.stage='moor';ev.t=0}
    m.g.position.set(ev.bx,0.05+Math.sin(t+m.phase)*0.05,ev.bz);
    m.g.rotation.y=lerp(Math.PI/2,ev.byaw,Math.min(1,ev.t/4));
   }else if(ev.stage==='moor'){
    if(ev.t>1.4){p.g.visible=true;p.x=m.x;p.z=m.z-4.5;ev.stage='walkBack';ev.t=0}
   }else if(ev.stage==='walkBack'){
    if(walkPerson(p,p.x,p.z,m.x-30,m.z-7.5,dt)){
     scene.remove(p.g);ev.dead=true}
    p.g.position.set(p.x,0.75,p.z);p.g.rotation.y=p.yaw||0;
   }
  }
 }
 // --- player driving ---
 if(drive.active)tickDrive(dt);
 else{
  const target=nearestEnterable();
  if(target){promptEl.style.display='block';
   promptEl.textContent=target.type==='boat'?
    'Tap / E / A to board boat':'Tap / E / A to take car';}
  else promptEl.style.display='none';
  // player cannot walk through stopped cars / peds gentle
  for(const arr of[vehicles,parked])for(const o of arr){
   const dx=player.x-o.x,dz=player.z-o.z,d=Math.hypot(dx,dz);
   const minD=(o.len||4.8)/2+0.55;
   if(d<minD&&d>0.01&&Math.abs(dx*(o.tz||0)-dz*(o.tx||1))<2.2){
    player.x=o.x+dx/d*minD;player.z=o.z+dz/d*minD;}
  }
 }
 // cleanup
 for(const arr of[vehicles,peds,parked,trains,boats,events])
  for(let i=arr.length-1;i>=0;i--)if(arr[i].dead)arr.splice(i,1);
 if(!skipRender)render();
}
function tickDrive(dt){
 const eraCap=drive.kind==='boat'?11:
  drive.cls==='wagon'?3.4:drive.cls==='carriage'?4.6:
  drive.cls==='modelt'?17:drive.cls==='brass'?14:31;
 const gas=keys.KeyW||touchDrive.gas,brake=keys.KeyS||touchDrive.brake;
 const left=keys.KeyA||touchDrive.left,right=keys.KeyD||touchDrive.right;
 if(gas)drive.speed+=dt*(drive.kind==='boat'?2.2:5.2);
 else if(brake)drive.speed-=dt*(drive.speed>0.5?9:3.2);
 else drive.speed-=drive.speed*dt*(drive.kind==='boat'?0.24:0.55);
 drive.speed=Math.max(-4,Math.min(eraCap,drive.speed));
 const steerIn=(left?1:0)-(right?1:0);
 drive.steer=lerp(drive.steer,steerIn,Math.min(1,dt*7));
 const turnRate=drive.kind==='boat'?0.32:
  0.85*Math.min(1,Math.abs(drive.speed)/7)*(drive.speed<0?-1:1);
 drive.yaw+=drive.steer*turnRate*dt;
 const fx=Math.cos(drive.yaw),fz=-Math.sin(drive.yaw);
 let nx=drive.x+fx*drive.speed*dt,nz=drive.z+fz*drive.speed*dt;
 // collision: vehicles, parked, peds (brake, never run over), buildings via
 // ground/water + shore for boats, poles approx via parked/sign hash skip
 let blocked=false;
 for(const arr of[vehicles,parked])for(const o of arr){
  const d=Math.hypot(o.x-nx,o.z-nz);
  if(d<((o.len||4.8)+4.8)/2*0.86){blocked=true}
 }
 for(const p of peds){
  const d=Math.hypot(p.x-nx,p.z-nz);
  if(d<4.6){p.wait=Math.max(p.wait,0.7);
   const pd=Math.hypot(p.x-drive.x,p.z-drive.z)||1;
   p.x+=(p.x-drive.x)/pd*dt*2.4;p.z+=(p.z-drive.z)/pd*dt*2.4;
   if(d<3.4)blocked=true;}
 }
 if(drive.kind==='boat'){
  if(Math.max(groundY(nx,nz),-99)>0.4)blocked=true; // shore/dock
  for(const m of moored){if(m===drive.boat)continue;
   if(Math.hypot(m.x-nx,m.z-nz)<9)blocked=true}
  for(const b of boats)if(Math.hypot(b.g.position.x-nx,b.g.position.z-nz)<
    (b.len+11)/2)blocked=true;
 }else{
  if(groundY(nx,nz)<-1.2&&surfaceY(nx,nz)<0.4)blocked=true; // water, unless on a deck
 }
 if(blocked){drive.speed*=0.32}
 else{drive.x=nx;drive.z=nz}
 drive.g.position.set(drive.x,
  drive.kind==='boat'?0.05:surfaceY(drive.x,drive.z),drive.z);
 drive.g.rotation.y=drive.yaw;
 if(drive.kind==='boat')drive.g.rotation.z=-drive.steer*0.05;
 player.x=drive.x;player.z=drive.z;
 player.y=(drive.kind==='boat'?2.6:surfaceY(drive.x,drive.z)+2.1);
 promptEl.style.display='block';
 promptEl.textContent=(drive.kind==='boat'?'Boating':'Driving '+(drive.cls||''))+
  ` · ${Math.abs(Math.round(drive.speed*3.6))} km/h · tap / E / B to exit`;
}

// ---------- render instanced agents ----------
function render(){
 const counts={};
 let hi=0;
 const lampScale=era<1915?0.75:era<1935?0.9:1;
 const place=(rec,x,z,yaw,color,len,y)=>{
  const variant=rec.variant||pickVariant(rec.cls,era,()=>0.5);
  rec.variant=variant;
  const k=variant+'|'+(rec.role||'');
  const i=counts[k]=(counts[k]||0)+1;if(i>MAXV)return;
  const m=vehMesh(variant,rec.role||'');
  const gy=(y!=null?y:surfaceY(x,z));
  dummy.position.set(x,gy,z);
  dummy.rotation.set(0,yaw,0);
  dummy.scale.set(1,1,1);dummy.updateMatrix();
  m.bm.setMatrixAt(i-1,dummy.matrix);m.tm.setMatrixAt(i-1,dummy.matrix);
  m.bm.setColorAt(i-1,tmpColor.set(color));
  // lights (era-sized: brass/model-t lamps smaller, modern LED bars)
  const fx=Math.cos(yaw),fz=-Math.sin(yaw),rx=-fz,rz=fx;
  const dim=variantDims(variant);
  for(const s of[-1,1]){
   if(hi<MAXV*2){
    dummy.position.set(x+fx*dim[0]/2+rx*s*dim[1]*0.36,
     gy+0.82,z+fz*dim[0]/2+rz*s*dim[1]*0.36);
    dummy.rotation.set(0,yaw,0);dummy.scale.set(lampScale,lampScale,lampScale);dummy.updateMatrix();
    headMesh.setMatrixAt(hi,dummy.matrix);
    dummy.position.set(x-fx*dim[0]/2+rx*s*dim[1]*0.36,
     gy+0.82,z-fz*dim[0]/2+rz*s*dim[1]*0.36);
    dummy.updateMatrix();tailMesh.setMatrixAt(hi,dummy.matrix);hi++;
   }
  }
 };
 for(const v of vehicles)
  place(v,v.x,v.z,Math.atan2(-v.tz,v.tx),v.color,v.len,v.y);
 for(const q of parked)place(q,q.x,q.z,q.yaw,q.color,q.len,q.y);
 for(const k of Object.keys(vehMeshes)){
  const m=vehMeshes[k];m.bm.count=m.tm.count=Math.min(counts[k]||0,MAXV);
  m.bm.instanceMatrix.needsUpdate=m.tm.instanceMatrix.needsUpdate=true;
  if(m.bm.instanceColor)m.bm.instanceColor.needsUpdate=true;
 }
 headMesh.count=tailMesh.count=hi;
 headMesh.instanceMatrix.needsUpdate=tailMesh.instanceMatrix.needsUpdate=true;
 headMat.opacity=dark*0.95;tailMat.opacity=dark*0.9;
 // pedestrians instanced parts
 const pc={torso:0,skirt:0,head:0,hat:0,leg:0,arm:0};
 const setPart=(k,x,y,z,yaw,color,rx=0,sc=1)=>{
  const i=pc[k]++;if(i>=MAXP*2)return;
  dummy.position.set(x,y,z);dummy.rotation.set(0,yaw,rx);
  dummy.scale.set(sc,sc,sc);dummy.updateMatrix();
  pedMeshes[k].setMatrixAt(i,dummy.matrix);
  pedMeshes[k].setColorAt(i,tmpColor.set(color));
 };
 for(const p of peds){
  const gy=(p.y!=null?p.y:surfaceY(p.x,p.z)),yaw=Math.atan2(-p.tz,p.tx);
  const fx=Math.cos(yaw),fz=-Math.sin(yaw),rx=-fz,rz=fx;
  const sw=Math.sin(p.phase)*0.5,sc=p.scale;
  setPart('torso',p.x,gy,p.z,yaw,p.coat,0,sc);
  if(p.skirt)setPart('skirt',p.x,gy,p.z,yaw,p.coat,0,sc);
  setPart('head',p.x,gy+1.68*sc,p.z,yaw,p.skin||0xd8a888,0,sc);
  if(p.hat)setPart('hat',p.x,gy+1.8*sc,p.z,yaw,0x2a2622,0,sc);
  for(const s of[-1,1]){
   setPart('leg',p.x+rx*s*0.11,gy+0.86*sc,p.z+rz*s*0.11,yaw,
    p.skirt?p.coat:0x33363c,s*sw,sc);
   setPart('arm',p.x+rx*s*0.28,gy+1.42*sc,p.z+rz*s*0.28,yaw,p.coat,-s*sw*0.7,sc);
  }
 }
 for(const k of Object.keys(pedMeshes)){
  pedMeshes[k].count=Math.min(pc[k],MAXP*2);
  pedMeshes[k].instanceMatrix.needsUpdate=true;
  if(pedMeshes[k].instanceColor)pedMeshes[k].instanceColor.needsUpdate=true;
 }
 // trains
 const tc={};for(const k of Object.keys(trainMeshes))tc[k]=0;
 const placeTrain=(kind,x,z,yaw,color,yOff)=>{
  const i=tc[kind]++;if(i>=90)return;
  dummy.position.set(x,surfaceY(x,z)+(yOff||0),z);
  dummy.rotation.set(0,yaw,0);dummy.scale.set(1,1,1);dummy.updateMatrix();
  trainMeshes[kind].bm.setMatrixAt(i,dummy.matrix);
  trainMeshes[kind].tm.setMatrixAt(i,dummy.matrix);
  trainMeshes[kind].bm.setColorAt(i,tmpColor.set(color));
 };
 for(const tr of trains){
  const route=railRoutes[tr.route];
  const locoKind=tr.kind;
  const units=[{kind:locoKind,off:0,
    color:tr.kind==='steam'?0x242428:0x2e4a6e}];
  if(tr.kind==='diesel'&&tr.freight)units.push({kind:'diesel',off:17,color:0x3a5a7a});
  for(let i=0;i<tr.nCars;i++){
   let kind;
   if(!tr.freight)kind='passenger';
   else if(era>=1980)kind=['intermodal','autorack','tank','box'][i%4];
   else if(era>=1950)kind=['box','tank','box','intermodal'][i%4];
   else kind=i%5===4?'tank':'box';
   units.push({kind,off:22+i*tr.carLen,
    color:kind==='passenger'?(era<1971?0x3e5a4a:0xb8bcc0):
     CAR_COLORS[(i*7+tr.route)%CAR_COLORS.length]});
  }
  for(const u of units){
   const s=tr.s-tr.dir*u.off;
   if(s<-30||s>route.len+30)continue;
   const p=routePoint(route,s);
   const yaw=Math.atan2(-p.tz,p.tx)+(tr.dir>0?0:Math.PI);
   if(route.kind==='tunnel'){
    if(inTunnel(p.x,p.z))continue; /* inside bore: hidden */
    const blend=Math.max(0,Math.min(1,(p.x-500)/500))*
     Math.max(0,Math.min(1,(4200-p.x)/500));
    const zOff=era<1994?27*blend:0; /* 1891 bore south of new */
    placeTrain(u.kind,p.x,p.z+zOff,yaw,u.color,tunnelDip(p.x,p.z));
   }else placeTrain(u.kind,p.x,p.z,yaw,u.color);
  }
 }
 for(const k of Object.keys(trainMeshes)){
  trainMeshes[k].bm.count=trainMeshes[k].tm.count=Math.min(tc[k],90);
  trainMeshes[k].bm.instanceMatrix.needsUpdate=true;
  trainMeshes[k].tm.instanceMatrix.needsUpdate=true;
  if(trainMeshes[k].bm.instanceColor)trainMeshes[k].bm.instanceColor.needsUpdate=true;
 }
 // grade crossing gates
 let gi=0,li=0;
 const blink=Math.floor(simT*2.2)%2===0;
 for(const c of crossings){
  const active=era>=1920&&crossingActive(c);
  for(const s of[-1,1]){
   if(gi>=crossings.length*2)break;
   const x=c[0]+s*7.5,z=c[1]+s*3;
   dummy.position.set(x,Math.max(groundY(x,z),0),z);
   dummy.rotation.set(0,s>0?0:Math.PI,0);dummy.scale.set(1,1,1);
   dummy.updateMatrix();gateMesh.setMatrixAt(gi,dummy.matrix);
   dummy.position.y+=3.1;
   dummy.rotation.set(0,s>0?0:Math.PI,active?0:1.25);
   dummy.updateMatrix();gateArmMesh.setMatrixAt(gi,dummy.matrix);gi++;
   for(const o of[-0.32,0.32]){
    if(li>=crossings.length*4)break;
    dummy.position.set(x+o,Math.max(groundY(x,z),0)+3.55,z);
    dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();
    gateLightMesh.setMatrixAt(li++,dummy.matrix);
   }
  }
 }
 gateMesh.count=gateArmMesh.count=gi;gateLightMesh.count=li;
 gateMesh.instanceMatrix.needsUpdate=true;
 gateArmMesh.instanceMatrix.needsUpdate=true;
 gateLightMesh.instanceMatrix.needsUpdate=true;
 gateLightMat.color.set(blink?0xff2a1a:0x661111);
}
function setEra(y){
 era=y;
 // re-fleet: clear agents, respawn era-appropriate
 vehicles.length=0;peds.length=0;parked.length=0;
 for(const tr of trains)tr.dead=true;
 for(const b of boats){b.dead=true;scene.remove(b.g)}
 boats.length=0;
 // seed immediately around player + signature traffic
 for(let i=0;i<targetCount();i++)spawnVehicle(player.x,player.z);
 for(let i=0;i<pedTarget();i++)spawnPed(player.x,player.z);
 for(let i=0;i<parkedTarget();i++)spawnParked(player.x,player.z);
 if(era>=1866&&era<=1931){
  const scEdges=edges.map((e,i)=>[e,i]).filter(([e])=>e[7]&&era>=e[7]&&era<=e[8]);
  for(let k=0;k<Math.min(7,scEdges.length);k++){
   const [e,ei]=scEdges[Math.floor(rnd()*scEdges.length)];
   const g=edgeGeom[ei];if(g.len<30)continue;
   const dir=rnd()<0.5?1:-1,ss=10+rnd()*(g.len-20);
   const pp=edgePoint(ei,dir,ss);
   if(Math.hypot(pp.x-player.x,pp.z-player.z)>2600)continue;
   vehicles.push({cls:'streetcar',variant:(pp.x>2900?era<1901:era<1886)?'streetcar-horse':'streetcar-electric',role:'',ei,dir,s:ss,speed:4,cruise:8,
    x:pp.x,z:pp.z,tx:pp.tx,tz:pp.tz,len:11,wid:2.6,laneOff:0,lane:0,
    color:era<1900?0x7a4a2e:0x8a6a2a,stopTimer:0,lastStop:-1,brake:0,wait:0,dead:false});
  }
 }
 const moorF=era<1880?0.06:era<1920?0.22:era<1960?0.5:1;
 moored.forEach((m,i)=>{m.g.visible=i<moored.length*moorF});
 const _tr=spawnTrain(0);if(_tr)_tr.s=railRoutes[0].len*0.34; // tunnel route mid-run
 spawnBoat(era<1955?'steamer':'freighter',riverChannel,1,3250,
   era<1920?4.2:6.2);
 if(era<1938)spawnBoat('ferry',[[2520,2680],[3380,2520]],1,430,3.4);
 render();
}
function setTOD(h){
 tod=h;
 const el=Math.sin((h-6)/12*Math.PI);
 dark=Math.max(0,Math.min(1,(0.28-el)/0.35));
}
function stats(){
 const byClass={},byVariant={};for(const v of vehicles){byClass[v.cls]=(byClass[v.cls]||0)+1;byVariant[v.variant]=(byVariant[v.variant]||0)+1}
 const pedGroups={};for(const p of peds)if(p.group)pedGroups[p.group]=(pedGroups[p.group]||0)+1;
 return {era,vehicles:vehicles.length,byClass,byVariant,peds:peds.length,pedGroups,
  parked:parked.length,trains:trains.length,boats:boats.length,
  moored:moored.length,events:events.length,audit:{...audit},
  driving:drive.active?drive.kind:null};
}
window.__traffic={stats,vehicles,peds,parked,trains,boats,spawnTrain,spawnBoat,startCarEvent,startMarinaEvent,
 enterVehicle:()=>enterVehicle(nearestEnterable()),exitVehicle,
 setDensity:v=>{densityScale=v},audit};
return {tick,setEra,setTOD,stats,
 setEnabled:v=>{enabled=v;if(!v)render()},
 setDensity:v=>{densityScale=v},
 audit,drive};
}
