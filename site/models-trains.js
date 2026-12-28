/* Port Huron Time Machine — train models, category 4/10 (the maintainer ranked
   2026-12-24). Original procedural geometry, generic paint, NO logos,
   badges, reporting marks, or road numbers. Research:
   research-models-trains.md + research-rail.md (routes/dates).
   Convention: THREE.Group, origin = vehicle centre at RAILHEAD (y=0 =
   top of rail), +Z forward, metres, standard gauge 1.435 m. Coupler
   centres at z=+-length/2, height 0.876 m (34.5 in AAR). userData on
   every group: {kind,lengthM,widthM,heightM,couplerHeightM,bogiesZ,
   eraFrom,eraTo}. Integrator (traffic.js is X-forward): place at
   surfaceY+~0.30 (railhead over ballast), rotation.y=atan2(tx,tz)
   (+PI when running reversed); pitch units by (lenA+lenB)/2+0.3.
   opts per builder: {year,color,seed,load,stack,cupola,...} — year
   picks era variants (stack style, car length, rack panels...).
   API: window.PHTMTrains={builders,eraConsist,meta,GAUGE_M,
   COUPLER_HEIGHT_M}. Classic script; needs window.THREE (set by
   index module before use, same pattern as heroes-models.js). */
(function (global) {
'use strict';
var GAUGE = 1.435, COUPLER_H = 0.876, HALF_G = GAUGE / 2;

/* ---------- deterministic seeding ---------- */
function hash32(s){var h=0x811c9dc5;for(var i=0;i<s.length;i++){
  h^=s.charCodeAt(i);h=Math.imul(h,0x01000193);}return h>>>0;}
function rng(seed){var a=hash32(String(seed));return function(){
  a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);
  t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function pick(r,arr){return arr[Math.floor(r()*arr.length)%arr.length];}

/* ---------- materials / primitives ---------- */
var MAT={};
function mat(c,rough,metal){var k=c+'|'+(rough||0.85)+'|'+(metal||0);
  if(!MAT[k])MAT[k]=new THREE.MeshStandardMaterial({color:c,
    roughness:rough||0.85,metalness:metal||0});return MAT[k];}
var GLASS=null;
function glass(){if(!GLASS)GLASS=new THREE.MeshStandardMaterial(
  {color:0x22333e,roughness:0.25,metalness:0.2});return GLASS;}
function add(g,geo,m,x,y,z,rx,ry,rz){var ms=new THREE.Mesh(geo,m);
  ms.position.set(x||0,y||0,z||0);
  if(rx)ms.rotation.x=rx;if(ry)ms.rotation.y=ry;if(rz)ms.rotation.z=rz;
  ms.castShadow=true;g.add(ms);return ms;}
function box(g,w,h,d,x,y,z,c,rx,ry,rz){
  return add(g,new THREE.BoxGeometry(w,h,d),mat(c),x,y,z,rx,ry,rz);}
function cylY(g,r,h,x,y,z,c,seg,r2){return add(g,
  new THREE.CylinderGeometry(r2==null?r:r2,r,h,seg||14),mat(c),x,y,z);}
function cylZ(g,r,len,x,y,z,c,seg,r2){return add(g,
  new THREE.CylinderGeometry(r2==null?r:r2,r,len,seg||16),mat(c),
  x,y,z,Math.PI/2);}                       /* axis along Z (boiler/tank) */
function cylX(g,r,len,x,y,z,c,seg){return add(g,
  new THREE.CylinderGeometry(r,r,len,seg||12),mat(c),x,y,z,0,0,Math.PI/2);}
/* convex prism: pts [[z,y],...] extruded across width w (x), centred x=0 */
function prism(g,pts,w,c,x,y,z){
  var n=pts.length,v=[],hw=w/2;
  function tri(a,b,cc){v.push.apply(v,a);v.push.apply(v,b);v.push.apply(v,cc);}
  function P(i,sx){return [sx,pts[i][1],pts[i][0]];}
  for(var i=1;i<n-1;i++){tri(P(0,-hw),P(i+1,-hw),P(i,-hw));
                         tri(P(0,hw),P(i,hw),P(i+1,hw));}
  for(i=0;i<n;i++){var j=(i+1)%n;
    tri(P(i,-hw),P(j,-hw),P(j,hw));tri(P(i,-hw),P(j,hw),P(i,hw));}
  var geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(
    new Float32Array(v),3));geo.computeVertexNormals();
  return add(g,geo,mat(c),x||0,y||0,z||0);}

/* ---------- running gear ---------- */
var DARK=0x1d1f22, FRAME=0x26282c, STEEL=0x6a7076;
function wheel(g,x,z,r,w,c){return cylX(g,r,w||0.14,x,r,z,c||DARK,16);}
function driver(g,x,z,r,c){               /* spoked steam driving wheel */
  var t=add(g,new THREE.TorusGeometry(r-0.06,0.075,6,20),mat(c||DARK),
    x,r,z,0,Math.PI/2);
  for(var i=0;i<3;i++)box(g,0.07,2*(r-0.08),0.09,x,r,z,c||DARK,i*Math.PI/3);
  cylX(g,0.13,0.2,x,r,z,STEEL,10);return t;}
function bogie(g,z,axles,wheelR,spacing,c){
  spacing=spacing||1.8;var span=(axles-1)*spacing;
  for(var i=0;i<axles;i++){var wz=z-span/2+i*spacing;
    wheel(g,-HALF_G,wz,wheelR);wheel(g,HALF_G,wz,wheelR);
    cylX(g,0.07,GAUGE,0,wheelR,wz,FRAME,8);}
  for(var s=-1;s<=1;s+=2)
    box(g,0.14,wheelR*1.15,span+wheelR*1.7,s*0.98,wheelR+0.08,z,c||FRAME);
  box(g,1.9,0.22,0.5,0,wheelR*2+0.12,z,FRAME);      /* bolster */
  return z;}
function couplers(g,len){for(var s=-1;s<=1;s+=2){
  box(g,0.16,0.18,0.55,0,COUPLER_H,s*(len/2-0.2),FRAME);
  box(g,0.34,0.36,0.3,0,COUPLER_H,s*(len/2-0.05),DARK);}}
function underframe(g,len,w,y){box(g,w||2.7,0.3,len-0.6,0,y||0.82,0,FRAME);
  cylZ(g,0.22,1.1,0.7,0.55,0,FRAME,10);}            /* brake cylinder */
function ladder(g,x,z,y0,y1,c){var h=y1-y0;
  box(g,0.05,h,0.05,x,y0+h/2,z-0.19,c||STEEL);
  box(g,0.05,h,0.05,x,y0+h/2,z+0.19,c||STEEL);
  for(var y=y0+0.25;y<y1;y+=0.32)box(g,0.04,0.04,0.42,x,y,z,c||STEEL);}
function handrail(g,len,x,y,z0){var n=Math.max(3,Math.round(len/1.6));
  for(var i=0;i<=n;i++)box(g,0.04,0.95,0.04,x,y+0.47,
    z0-len/2+len*i/n,STEEL);
  box(g,0.04,0.04,len,x,y+0.95,z0,STEEL);}
function windowRow(g,len,y,x,n,ww,wh,gap){
  n=n||Math.floor(len/(gap||1.55));
  for(var s=-1;s<=1;s+=2)for(var i=0;i<n;i++){
    var z=-len/2+(i+0.5)*(len/n);
    add(g,new THREE.BoxGeometry(0.06,wh||0.85,ww||0.8),glass(),s*x,y,z);}}
function ribs(g,len,y,h,x,step,c){var n=Math.floor(len/(step||0.85));
  for(var s=-1;s<=1;s+=2)for(var i=0;i<=n;i++)
    box(g,0.07,h,0.1,s*x,y,-len/2+len*i/n,c);}

function finish(g,kind,len,wid,hgt,bogies,eraFrom,eraTo){
  g.name=kind;g.userData={kind:kind,lengthM:len,widthM:wid,heightM:hgt,
    couplerHeightM:COUPLER_H,gaugeM:GAUGE,bogiesZ:bogies,
    eraFrom:eraFrom,eraTo:eraTo};return g;}
function grp(){return new THREE.Group();}
function yr(opts,def){return opts&&typeof opts.year==='number'?opts.year:def;}

/* ================= steam =================
   cfg: drivers, driverR, lead axles, trail axles, boiler len/r,
   total length incl tender. Tender is part of the group (rear, -Z). */
function steamLoco(cfg,opts){
  var year=yr(opts,cfg.defYear),g=grp(),L=cfg.len;
  var tenderL=cfg.tenderL,engL=L-tenderL-0.5;
  var zF=L/2, zEngC=zF-engL/2, zTenC=-L/2+tenderL/2;
  var body=(opts&&opts.color)||0x232527, trim=cfg.trim||0x3a3d40;
  var early=year<1885;
  /* frame + running board */
  box(g,2.6,0.35,engL,0,1.05,zEngC,FRAME);
  box(g,2.95,0.09,engL,0,cfg.boardY,zEngC,trim);
  /* boiler: front (+Z) smokebox, then barrel to cab */
  var boilL=engL-cfg.cabL-0.8, boilC=zF-0.7-boilL/2;
  cylZ(g,cfg.boilR,boilL,0,cfg.boilY,boilC,body,18);
  cylZ(g,cfg.boilR*1.02,0.5,0,cfg.boilY,zF-0.85,0x17181a,18);
  cylZ(g,cfg.boilR*0.55,0.18,0,cfg.boilY,zF-0.55,STEEL,14); /* door */
  for(var i=0;i<4;i++)add(g,new THREE.TorusGeometry(cfg.boilR+0.015,
    0.025,5,20),mat(STEEL),0,cfg.boilY,boilC-boilL/2+boilL*(i+0.5)/4);
  /* stack: diamond/balloon early, straight later */
  var stackZ=zF-1.5, topY=cfg.boilY+cfg.boilR;
  if(early&&cfg.diamond){cylY(g,0.17,0.75,0,topY+0.3,stackZ,body,12);
    cylY(g,0.2,0.85,0,topY+1.05,stackZ,body,12,0.52);
    cylY(g,0.54,0.14,0,topY+1.52,stackZ,0x17181a,12);}
  else{cylY(g,0.19,0.95,0,topY+0.42,stackZ,body,12,0.24);
    cylY(g,0.27,0.16,0,topY+0.95,stackZ,0x17181a,12);}
  /* domes + bell + whistle */
  cylY(g,0.42,0.55,0,topY+0.18,boilC+boilL*0.12,trim,14,0.3);
  cylY(g,0.36,0.45,0,topY+0.12,boilC-boilL*0.22,trim,14,0.26);
  add(g,new THREE.SphereGeometry(0.19,10,8),mat(0x9a7b34),
    0,topY+0.32,boilC+boilL*0.34);
  cylY(g,0.05,0.55,0.35,topY+0.25,boilC-boilL*0.42,STEEL,8);
  /* headlamp + number-plate-less bracket */
  box(g,0.42,0.5,0.42,0,cfg.boilY+cfg.boilR*0.55,zF-0.45,0x17181a);
  add(g,new THREE.CylinderGeometry(0.15,0.15,0.06,12),
    new THREE.MeshStandardMaterial({color:0xf2e3b0,emissive:0x554411}),
    0,cfg.boilY+cfg.boilR*0.55,zF-0.2,Math.PI/2);
  /* cab */
  var cabC=zF-engL+cfg.cabL/2+0.3;
  box(g,2.9,cfg.cabH,0.12,0,cfg.boardY+cfg.cabH/2,cabC+cfg.cabL/2,body);
  for(var s=-1;s<=1;s+=2){
    box(g,0.1,cfg.cabH,cfg.cabL,s*1.42,cfg.boardY+cfg.cabH/2,cabC,body);
    add(g,new THREE.BoxGeometry(0.06,0.75,0.85),glass(),
      s*1.48,cfg.boardY+cfg.cabH-0.65,cabC+0.25);}
  box(g,3.15,0.12,cfg.cabL+0.5,0,cfg.boardY+cfg.cabH+0.06,cabC,0x17181a);
  /* cylinders + motion bracket hint */
  for(s=-1;s<=1;s+=2)cylZ(g,0.34,1.1,s*1.18,0.62,zF-1.7,FRAME,12);
  /* pilot: cowcatcher early / footboard later */
  if(cfg.cowcatcher)for(i=-4;i<=4;i++)
    box(g,0.09,1.5,0.09,i*0.3,0.62,zF-0.15,trim,-0.72,0,i*0.1);
  else box(g,2.7,0.14,0.7,0,0.55,zF-0.35,FRAME);
  /* wheels: lead truck, drivers, trailing truck */
  var bog=[];
  if(cfg.lead) bog.push(bogie(g,zF-1.9,cfg.lead,0.42,1.5));
  var dSpan=(cfg.drivers-1)*cfg.driverGap,
      dC=cabC+cfg.cabL/2+0.4+dSpan/2;
  for(i=0;i<cfg.drivers;i++){var dz=dC-dSpan/2+i*cfg.driverGap;
    driver(g,-HALF_G,dz,cfg.driverR,body);driver(g,HALF_G,dz,cfg.driverR,body);
    cylX(g,0.09,GAUGE,0,cfg.driverR,dz,FRAME,8);}
  for(s=-1;s<=1;s+=2)box(g,0.09,0.2,dSpan+0.7,s*0.92,cfg.driverR+0.12,dC,STEEL);
  if(cfg.trail) bog.push(bogie(g,cabC-0.3,cfg.trail,0.46,1.6));
  /* tender: flared sides, coal (or wood early), 2 bogies */
  box(g,2.85,1.55,tenderL-0.4,0,1.95,zTenC,body);
  box(g,3.0,0.16,tenderL-0.2,0,2.78,zTenC,trim);
  if(early&&cfg.diamond){for(i=0;i<7;i++)
    cylZ(g,0.17,tenderL-1.1,-0.85+(i%3)*0.85,2.95+Math.floor(i/3)*0.3,
      zTenC,0x6a4a2c,8);}
  else{var coal=add(g,new THREE.SphereGeometry(1,12,8),mat(0x101112),
    0,2.55,zTenC);coal.scale.set(1.25,0.55,tenderL/2-0.5);}
  bog.push(bogie(g,zTenC+tenderL/2-1.5,2,0.42,1.6));
  bog.push(bogie(g,zTenC-tenderL/2+1.5,2,0.42,1.6));
  couplers(g,L);
  return finish(g,cfg.kind,L,3.05,cfg.height,bog,cfg.eraFrom,cfg.eraTo);
}
function locoAmerican440(opts){return steamLoco({kind:'locoAmerican440',
  len:16.5,tenderL:5.6,cabL:1.9,cabH:2.2,boardY:1.55,boilR:0.78,
  boilY:2.05,drivers:2,driverR:0.8,driverGap:2.0,lead:2,trail:0,
  diamond:true,cowcatcher:true,height:4.35,defYear:1875,
  eraFrom:1859,eraTo:1905},opts);}
function locoConsolidation280(opts){return steamLoco(
  {kind:'locoConsolidation280',len:19.0,tenderL:6.4,cabL:2.1,cabH:2.3,
  boardY:1.5,boilR:0.92,boilY:2.25,drivers:4,driverR:0.72,driverGap:1.62,
  lead:1,trail:0,height:4.25,defYear:1915,eraFrom:1890,eraTo:1957},opts);}
function locoMikado282(opts){return steamLoco({kind:'locoMikado282',
  len:21.5,tenderL:7.6,cabL:2.3,cabH:2.4,boardY:1.55,boilR:1.02,
  boilY:2.4,drivers:4,driverR:0.8,driverGap:1.78,lead:1,trail:1,
  height:4.5,defYear:1935,eraFrom:1912,eraTo:1960},opts);}

/* tunnel box-cab electric 1908-58 (research-rail §2): centre cab,
   pantograph, 2-axle bogies; ran in 1-4 unit sets through the bore */
function locoBoxCabElectric(opts){
  var g=grp(),L=11.0,body=(opts&&opts.color)||0x2e3438;
  underframe(g,L,2.8,0.95);
  box(g,2.9,2.5,8.6,0,2.45,0,body);
  box(g,3.0,0.18,9.0,0,3.8,0,0x1d1f22);
  windowRow(g,7.6,3.05,1.47,6,0.75,0.8);
  for(var s=-1;s<=1;s+=2){ladder(g,s*1.35,s*4.6,0.5,3.6);
    box(g,2.4,0.1,0.9,0,1.15,s*4.85,FRAME);}
  /* pantograph (diamond frame, raised) */
  for(s=-1;s<=1;s+=2){box(g,0.05,1.15,0.05,s*0.55,4.35,-0.45,STEEL,0.5);
    box(g,0.05,1.15,0.05,s*0.55,4.35,0.45,STEEL,-0.5);}
  box(g,1.7,0.06,0.35,0,4.95,0,STEEL);
  var bog=[bogie(g,3.4,2,0.5,2.2),bogie(g,-3.4,2,0.5,2.2)];
  couplers(g,L);
  return finish(g,'locoBoxCabElectric',L,3.0,5.0,bog,1908,1958);}

/* ================= diesels ================= */
function dieselBase(g,L,body,bogieAxles,wheelR){
  box(g,3.0,0.32,L-0.5,0,1.28,0,FRAME);                 /* deck */
  box(g,1.9,0.85,L*0.34,0,0.72,0,0x1d1f22);             /* fuel tank */
  var bog=[bogie(g,L/2-2.6,bogieAxles,wheelR||0.51,bogieAxles>2?2.0:2.3),
           bogie(g,-L/2+2.6,bogieAxles,wheelR||0.51,bogieAxles>2?2.0:2.3)];
  couplers(g,L);return bog;}
function roofFans(g,zs,y,r){for(var i=0;i<zs.length;i++){
  cylY(g,r||0.55,0.16,0,y,zs[i],0x2a2d30,16);
  cylY(g,(r||0.55)*0.55,0.2,0,y,zs[i],STEEL,10);}}
function grille(g,x,y,z,len,h){box(g,0.06,h||1.1,len,x,y,z,0x1d1f22);}
function cabUnit(g,z,w,topY,body,noseZ){
  box(g,w,topY-1.44,2.2,0,(topY+1.44)/2,z,body);
  for(var s=-1;s<=1;s+=2){
    add(g,new THREE.BoxGeometry(0.06,0.8,1.5),glass(),s*(w/2+0.01),
      topY-0.75,z);
    add(g,new THREE.BoxGeometry(0.95,0.8,0.06),glass(),s*w*0.26,
      topY-0.75,z+1.11);}
  box(g,w+0.15,0.14,2.5,0,topY+0.05,z,0x24262a);
  cylY(g,0.16,0.22,0,topY+0.14,z+0.7,0x17181a,10);}       /* horn base */

function locoSwitcher(opts){                            /* end-cab, 1945+ */
  var g=grp(),L=13.5,body=(opts&&opts.color)||0x35424e;
  var bog=dieselBase(g,L,body,2,0.5);
  box(g,2.2,1.9,7.6,0,2.4,1.6,body);                    /* hood */
  grille(g,-1.12,2.6,3.6,2.6);grille(g,1.12,2.6,3.6,2.6);
  roofFans(g,[3.4],3.42,0.5);
  cylY(g,0.14,0.5,0,3.55,0.4,0x17181a,10);
  cabUnit(g,-3.4,2.95,4.25,body);
  box(g,2.6,0.5,1.6,0,1.7,-5.6,body);                   /* rear deck box */
  for(var s=-1;s<=1;s+=2){handrail(g,7.6,s*1.45,1.44,1.6);
    ladder(g,s*1.35,5.9,0.4,1.5);}
  return finish(g,'locoSwitcher',L,3.0,4.5,bog,1945,2100);}
function locoGP(opts){                                  /* road-switcher */
  var g=grp(),L=17.1,body=(opts&&opts.color)||0x2e4a5e;
  var bog=dieselBase(g,L,body,2,0.51);
  box(g,2.25,2.15,9.4,0,2.52,-2.6,body);                /* long hood */
  box(g,2.25,1.25,3.4,0,2.07,5.6,body);                 /* short nose */
  cabUnit(g,2.9,2.95,4.55,body);
  grille(g,-1.15,3.0,-5.6,3.2,1.2);grille(g,1.15,3.0,-5.6,3.2,1.2);
  grille(g,-1.15,2.7,-1.2,2.2,0.9);grille(g,1.15,2.7,-1.2,2.2,0.9);
  roofFans(g,[-6.2,-4.6,-1.4],3.68,0.52);
  cylY(g,0.15,0.45,0,3.8,0.2,0x17181a,10);
  box(g,2.7,0.75,0.35,0,0.62,L/2-0.25,FRAME,0.5);       /* plow */
  for(var s=-1;s<=1;s+=2){handrail(g,15.6,s*1.46,1.44,0);
    ladder(g,s*1.35,7.6,0.4,1.5);ladder(g,s*1.35,-7.6,0.4,1.5);}
  return finish(g,'locoGP',L,3.0,4.8,bog,1954,2100);}
function locoFUnit(opts){                               /* cab unit 1948+ */
  var g=grp(),L=15.2,body=(opts&&opts.color)||0x3e5a4a,
      stripe=(opts&&opts.stripe)||0xd8d2c2;
  var bog=dieselBase(g,L,body,2,0.51);
  box(g,2.95,2.9,11.4,0,2.9,-1.5,body);                 /* carbody */
  prism(g,[[4.2,1.45],[7.35,1.45],[7.35,2.6],[5.6,4.35],[4.2,4.35]],
    2.8,body);                                          /* sloped nose */
  box(g,3.0,0.16,12.6,0,4.42,-0.9,0x8a8f94);            /* roof */
  for(var s=-1;s<=1;s+=2){
    box(g,0.06,0.55,12.8,s*1.52,2.15,-0.7,stripe);       /* side stripe */
    for(var i=0;i<4;i++)cylX(g,0.3,0.07,s*1.5,3.55,-4.6+i*2.3,0x1d1f22,14);
    add(g,new THREE.BoxGeometry(0.06,0.75,1.3),glass(),s*1.5,3.8,3.4);
    add(g,new THREE.BoxGeometry(0.85,0.75,0.06),glass(),s*0.62,3.85,5.15,
      -0.42);}
  roofFans(g,[-5.2,-3.2,0.6],4.55,0.5);
  add(g,new THREE.CylinderGeometry(0.17,0.17,0.08,12),
    new THREE.MeshStandardMaterial({color:0xf2e3b0,emissive:0x554411}),
    0,3.3,6.55,Math.PI/2-0.42);
  return finish(g,'locoFUnit',L,3.05,4.65,bog,1948,1980);}
function locoRoadDiesel(opts){          /* GEVO-style generic, 2005+ */
  var g=grp(),L=22.3,body=(opts&&opts.color)||0x33383e,
      accent=(opts&&opts.stripe)||0xb03a2a;
  var bog=dieselBase(g,L,body,3,0.53);
  box(g,2.3,2.5,12.6,0,2.72,-3.2,body);                 /* long hood */
  box(g,2.5,1.35,2.9,0,2.12,8.9,body);                  /* nose */
  cabUnit(g,6.2,3.1,4.72,body);                         /* wide cab */
  /* flared radiator wings at rear — the GEVO silhouette */
  for(var s=-1;s<=1;s+=2){
    prism(g,[[-10.6,3.0],[-6.4,3.0],[-6.4,4.55],[-10.6,4.15]],
      0.5,body,s*1.32,0,0);
    grille(g,s*1.6,3.85,-8.5,3.6,1.15);
    box(g,0.06,0.5,15.5,s*1.2,1.95,-1.2,accent);       /* accent stripe */
    handrail(g,19.5,s*1.48,1.44,-0.6);
    ladder(g,s*1.35,10.2,0.4,1.5);ladder(g,s*1.35,-10.2,0.4,1.5);}
  roofFans(g,[-8.6,-4.2,-0.6],4.06,0.62);
  cylY(g,0.2,0.4,0,4.1,2.2,0x17181a,10);
  box(g,2.8,0.85,0.4,0,0.66,L/2-0.3,FRAME,0.5);
  return finish(g,'locoRoadDiesel',L,3.12,4.98,bog,2005,2100);}

/* ================= passenger cars ================= */
function coachBase(g,L,bogieZ){underframe(g,L,2.75,0.95);
  var bog=[bogie(g,bogieZ,2,0.46,2.5),bogie(g,-bogieZ,2,0.46,2.5)];
  couplers(g,L);return bog;}
function coachWood(opts){               /* clerestory wood coach */
  var g=grp(),L=18.3,body=(opts&&opts.color)||0x5e3b26;
  var bog=coachBase(g,L,6.4);
  box(g,2.9,2.35,L-2.6,0,2.32,0,body);
  ribs(g,L-2.8,2.32,2.3,1.46,0.62,0x4c2f1e);            /* board siding */
  windowRow(g,L-3.4,2.75,1.47,11,0.72,0.95);
  box(g,3.05,0.32,L-2.2,0,3.62,0,0x3c3a38);             /* lower roof */
  box(g,1.7,0.55,L-4.2,0,4.0,0,body);                   /* clerestory */
  windowRow(g,L-5.0,4.02,0.87,12,0.55,0.34);
  box(g,1.9,0.14,L-3.9,0,4.34,0,0x3c3a38);
  for(var s=-1;s<=1;s+=2){box(g,2.6,0.12,1.3,0,1.18,s*(L/2-0.75),FRAME);
    ladder(g,s*1.2,L/2-0.4,0.35,1.2);}
  /* truss rods */
  for(s=-1;s<=1;s+=2)box(g,0.05,0.05,L-4,s*1.05,0.62,0,STEEL);
  return finish(g,'coachWood',L,3.05,4.42,bog,1859,1918);}
function coachHeavyweight(opts){        /* steel heavyweight */
  var g=grp(),L=25.9,body=(opts&&opts.color)||0x2f4438;
  var bog=coachBase(g,L,9.3);
  box(g,3.0,2.55,L-0.8,0,2.42,0,body);
  windowRow(g,L-3.2,2.9,1.52,14,0.85,1.0);
  var roof=cylZ(g,1.62,L-0.9,0,3.55,0,0x3c3f42,18);roof.scale.z=0.42;
  box(g,1.5,0.4,L-6,0,4.18,0,0x33363a);                 /* clerestory hint */
  for(var s=-1;s<=1;s+=2){box(g,2.2,2.5,0.35,0,2.35,s*(L/2-0.25),0x24262a);
    ladder(g,s*1.25,L/2-0.5,0.35,1.15);}
  return finish(g,'coachHeavyweight',L,3.05,4.4,bog,1910,1968);}
function coachStreamlined(opts){        /* 1930s-71 smooth/fluted */
  var g=grp(),L=25.9,body=(opts&&opts.color)||0x9aa0a4,
      stripe=(opts&&opts.stripe)||0x2e4a5e;
  var bog=coachBase(g,L,9.3);
  box(g,3.0,2.6,L-0.8,0,2.45,0,body);
  ribs(g,L-1.2,1.75,1.15,1.51,0.42,0x84898e);           /* fluting */
  box(g,3.04,0.4,L-0.9,0,3.32,0,stripe);
  windowRow(g,L-3.0,2.95,1.53,13,1.05,0.72);
  var roof=cylZ(g,1.6,L-0.9,0,3.68,0,0xb4b8bc,18);roof.scale.z=0.4;
  for(var s=-1;s<=1;s+=2)box(g,2.2,2.55,0.35,0,2.4,s*(L/2-0.25),0x6a7076);
  return finish(g,'coachStreamlined',L,3.05,4.35,bog,1934,1974);}
function coachAmtrak(opts){             /* generic stainless, no logo */
  var g=grp(),L=25.9,body=(opts&&opts.color)||0xb8bcc0,
      stripe=(opts&&opts.stripe)||0x24507e;
  var bog=coachBase(g,L,9.3);
  box(g,3.0,2.65,L-0.8,0,2.48,0,body);
  ribs(g,L-1.2,1.7,1.2,1.51,0.38,0xa2a6aa);
  box(g,3.04,0.34,L-0.9,0,3.18,0,stripe);
  box(g,3.04,0.14,L-0.9,0,2.9,0,0xb03a2a);
  windowRow(g,L-3.4,3.0,1.53,12,1.15,0.62);
  var roof=cylZ(g,1.6,L-0.9,0,3.72,0,0xc4c8cc,18);roof.scale.z=0.38;
  for(var s=-1;s<=1;s+=2){box(g,2.2,2.6,0.35,0,2.42,s*(L/2-0.25),0x7a7f84);
    box(g,0.06,1.9,0.95,s*1.52,2.2,L/2-1.6,0x9aa0a4);}  /* end door */
  return finish(g,'coachAmtrak',L,3.05,4.35,bog,1974,2100);}
function coach(opts){var y=yr(opts,1950);
  return y<1912?coachWood(opts):y<1938?coachHeavyweight(opts)
    :y<1974?coachStreamlined(opts):coachAmtrak(opts);}

/* ================= freight cars ================= */
function freightBase(g,L,bogieZ,wheelR){underframe(g,L,2.7,0.85);
  var bog=[bogie(g,bogieZ||L/2-1.9,2,wheelR||0.42,1.78),
           bogie(g,-(bogieZ||L/2-1.9),2,wheelR||0.42,1.78)];
  couplers(g,L);return bog;}
var CAR_PALETTE=[0x7a3a2a,0x4a5a6e,0x5a6e4a,0x6e5638,0x3a3f46,
  0x8a5a30,0x2e4a5e,0x74584a];
function carColor(opts,def){if(opts&&opts.color)return opts.color;
  if(opts&&opts.seed!=null)return pick(rng('car'+opts.seed),CAR_PALETTE);
  return def;}

function boxcarWood(opts){
  var g=grp(),L=12.2,body=carColor(opts,0x6e4a30);
  var bog=freightBase(g,L);
  box(g,2.9,2.7,L-0.5,0,2.5,0,body);
  ribs(g,L-0.7,2.5,2.65,1.46,0.6,0x5a3c26);
  var roof=prism(g,[[-L/2+0.2,3.85],[L/2-0.2,3.85],[L/2-0.9,4.2],
    [-L/2+0.9,4.2]],3.05,0x3c3a38);
  for(var s=-1;s<=1;s+=2){box(g,0.08,2.1,2.2,s*1.48,2.35,0,0x54382a);
    box(g,0.05,0.05,L-4,s*1.05,0.6,0,STEEL);}           /* truss rods */
  ladder(g,1.35,L/2-0.45,0.4,3.9);
  return finish(g,'boxcarWood',L,3.05,4.22,bog,1859,1948);}
function boxcarSteel(opts){
  var year=yr(opts,1955),hi=opts&&opts.hicube,
      L=hi?18.3:(year>=1962?15.2:12.2),
      bodyH=hi?3.9:2.85,body=carColor(opts,0x7a3a2a);
  var g=grp(),bog=freightBase(g,L,L/2-2.1);
  box(g,3.0,bodyH,L-0.5,0,1.15+bodyH/2,0,body);
  ribs(g,L-0.7,1.15+bodyH/2,bodyH-0.1,1.51,0.8,
    new THREE.Color(body).multiplyScalar(0.82).getHex());
  box(g,3.08,0.16,L-0.35,0,1.23+bodyH,0,0x4a4d50);      /* roof */
  for(var s=-1;s<=1;s+=2){box(g,0.09,bodyH-0.5,hi?3.4:2.6,s*1.53,
      1.15+bodyH/2,0,0x5e4a3a);                          /* plug/sliding door */
    ladder(g,s*1.35,L/2-0.45,0.4,1.2+bodyH);}
  return finish(g,'boxcarSteel',L,3.08,1.35+bodyH,bog,1924,2100);}
function boxcar(opts){var y=yr(opts,1955);
  if(y<1924)return boxcarWood(opts);
  if(y<1948&&opts&&opts.seed!=null&&rng('bx'+opts.seed)()<0.45)
    return boxcarWood(opts);
  return boxcarSteel(opts);}
function tankCar(opts){
  var year=yr(opts,1960),L=year>=1970?16.5:12.8,
      body=carColor(opts,0x2c2e30),g=grp();
  var bog=freightBase(g,L,L/2-2.0);
  var r=year>=1970?1.5:1.32;
  cylZ(g,r,L-1.6,0,1.15+r,0,body,20);
  for(var s=-1;s<=1;s+=2){var cap=add(g,
      new THREE.SphereGeometry(r,16,10),mat(body),0,1.15+r,s*(L/2-0.8));
    cap.scale.z=0.45;
    box(g,2.2,0.5,1.2,0,1.05,s*(L/2-2.0),FRAME);}       /* saddles */
  cylY(g,0.42,0.55,0,1.15+2*r+0.15,0,body,14);           /* dome */
  box(g,0.85,0.07,L-2.4,0,1.15+2*r+0.02,0,STEEL);        /* top walkway */
  ladder(g,1.3,0.8,0.4,1.15+2*r);
  return finish(g,'tankCar',L,3.05,1.55+2*r,bog,1900,2100);}
function hopperOpen(opts){
  var g=grp(),L=12.8,body=carColor(opts,0x33363a);
  var bog=freightBase(g,L);
  for(var s=-1;s<=1;s+=2){box(g,0.1,1.9,L-0.5,s*1.45,2.85,0,body);
    box(g,3.0,1.9,0.12,0,2.85,s*(L/2-0.3),body);}
  ribs(g,L-0.7,2.85,1.85,1.51,1.05,0x26282c);
  box(g,2.95,0.14,L-0.4,0,3.85,0,0x26282c);              /* top chord */
  for(var i=-1;i<=1;i++)prism(g,[[i*3.6-1.5,1.95],[i*3.6+1.5,1.95],
    [i*3.6+0.55,0.75],[i*3.6-0.55,0.75]],2.5,body);     /* discharge bays */
  if(!opts||opts.load!=='empty'){var load=add(g,
    new THREE.SphereGeometry(1,12,8),mat(0x141516),0,3.45,0);
    load.scale.set(1.3,0.5,L/2-0.7);}                   /* coal load */
  ladder(g,1.35,L/2-0.45,0.4,3.8);
  return finish(g,'hopperOpen',L,3.05,3.95,bog,1900,2100);}
function hopperCovered(opts){
  var g=grp(),L=15.2,body=carColor(opts,0x8a8f94);
  var bog=freightBase(g,L,L/2-2.1);
  box(g,3.0,2.5,L-0.5,0,2.75,0,body);
  ribs(g,L-0.7,2.75,2.45,1.51,0.95,0x74797e);
  var roof=cylZ(g,1.58,L-0.6,0,3.85,0,body,16);roof.scale.z=0.35;
  for(var i=-1;i<=1;i++)box(g,1.1,0.22,2.2,0,4.42,i*4.2,0x6a7076);
  for(i=-1;i<=1;i++)prism(g,[[i*4.2-1.4,1.6],[i*4.2+1.4,1.6],
    [i*4.2+0.5,0.7],[i*4.2-0.5,0.7]],2.4,0x5a5e62);
  ladder(g,1.35,L/2-0.45,0.4,4.2);
  return finish(g,'hopperCovered',L,3.05,4.55,bog,1940,2100);}
function gondola(opts){
  var year=yr(opts,1950),L=15.9,body=carColor(opts,0x4a3a30),g=grp();
  var bog=freightBase(g,L,L/2-2.2),wallH=year<1920?1.15:1.75,
      wallY=1.15+wallH/2;
  for(var s=-1;s<=1;s+=2){box(g,0.1,wallH,L-0.5,s*1.45,wallY,0,body);
    box(g,3.0,wallH,0.12,0,wallY,s*(L/2-0.3),body);}
  ribs(g,L-0.7,wallY,wallH-0.05,1.51,1.15,
    new THREE.Color(body).multiplyScalar(0.8).getHex());
  box(g,2.8,0.1,L-0.7,0,1.18,0,0x26282c);                /* floor */
  if(!opts||opts.load!=='empty'){var r=rng('gon'+(opts&&opts.seed||0));
    for(var i=0;i<9;i++)box(g,0.8+r()*0.9,0.5+r()*0.5,1.2+r()*2.0,
      (r()-0.5)*0.8,1.15+wallH-0.25,-L/2+2+i*(L-4)/8,
      pick(r,[0x3a3d40,0x5a4632,0x6e5638]),0,r()*0.35);}   /* scrap load */
  return finish(g,'gondola',L,3.05,1.25+wallH,bog,1900,2100);}
function flatcar(opts){
  var year=yr(opts,1950),L=year>=1970?18.3:15.2,g=grp();
  var bog=freightBase(g,L,L/2-2.1);
  box(g,3.0,0.28,L-0.4,0,1.22,0,0x4c4238);               /* deck */
  for(var s=-1;s<=1;s+=2)for(var i=0;i<7;i++)
    box(g,0.12,0.85,0.12,s*1.45,1.75,-L/2+1.2+i*(L-2.4)/6,STEEL);
  var load=opts&&opts.load;
  if(load==='lumber'||(!load&&opts&&opts.seed!=null&&
      rng('fl'+opts.seed)()<0.6)){
    for(var lv=0;lv<3;lv++)box(g,2.5,0.55,L*0.72,0,1.65+lv*0.58,0,
      lv%2?0x9a7b52:0x8a6c46);}
  else if(load==='machinery'){box(g,2.2,1.7,4.6,0,2.2,-2,0x3e5a4a);
    cylZ(g,0.8,3.4,0,2.0,3.4,0x6a7076,14);}
  return finish(g,'flatcar',L,3.05,3.4,bog,1859,2100);}
function reefer(opts){
  var year=yr(opts,1940),mech=year>=1962,L=mech?15.2:12.2,
      body=carColor(opts,0xcac2b2),g=grp();
  var bog=freightBase(g,L,L/2-2.0);
  box(g,3.0,2.85,L-0.5,0,2.58,0,body);
  ribs(g,L-0.7,2.58,2.8,1.51,0.72,0xb2aa9a);
  box(g,3.08,0.16,L-0.35,0,4.08,0,0x8a8578);
  for(var s=-1;s<=1;s+=2)box(g,0.09,2.3,2.4,s*1.53,2.45,0,0xa89f8e);
  if(mech){box(g,2.4,1.9,0.25,0,2.6,L/2-0.35,0x3a3d40);  /* fridge unit */
    grille(g,0,2.6,L/2-0.18,0.1,1.5);}
  else for(var i=-1;i<=1;i+=2)box(g,0.95,0.22,0.95,
    i*0.85,4.24,L/2-1.4,0x6a6558);                       /* ice hatches */
  ladder(g,1.35,L/2-0.45,0.4,4.0);
  return finish(g,'reefer',L,3.05,4.35,bog,1900,2100);}
function caboose(opts){
  var year=yr(opts,1950),bay=opts&&opts.bay||year>=1965,
      L=9.1,body=carColor(opts,0x8a3428),g=grp();
  var bog=freightBase(g,L,2.9);
  box(g,2.9,2.35,7.0,0,2.32,0,body);
  windowRow(g,6.2,2.85,1.47,4,0.65,0.7);
  box(g,3.05,0.16,7.5,0,3.56,0,0x33363a);
  if(bay){for(var s=-1;s<=1;s+=2){box(g,0.28,1.5,1.9,s*1.52,2.35,0,body);
    add(g,new THREE.BoxGeometry(0.06,0.8,1.4),glass(),s*1.67,2.7,0);}}
  else{box(g,2.1,0.95,2.4,0,4.05,0,body);                /* cupola */
    windowRow(g,2.0,4.15,1.07,2,0.6,0.55);
    box(g,2.35,0.14,2.7,0,4.6,0,0x33363a);}
  for(s=-1;s<=1;s+=2){box(g,2.5,0.12,1.0,0,1.18,s*(L/2-0.6),FRAME);
    ladder(g,s*1.1,s*(L/2-0.35),0.35,3.5);
    handrail(g,0.9,s*1.2,1.24,s*(L/2-0.6));}
  cylY(g,0.09,0.7,0.7,3.95,-2.6,0x1d1f22,8);             /* stove pipe */
  return finish(g,'caboose',L,3.05,bay?3.7:4.68,bog,1870,1992);}
function autorack(opts){
  var year=yr(opts,2000),enclosed=year>=1972,L=27.1,g=grp(),
      body=carColor(opts,0x9aa0a4);
  var bog=freightBase(g,L,11.6,0.42);
  box(g,3.0,0.35,L-0.6,0,0.95,0,FRAME);
  var topY=enclosed?5.85:5.1;
  for(var s=-1;s<=1;s+=2){
    if(enclosed){box(g,0.09,topY-1.15,L-1.2,s*1.48,(topY+1.15)/2,0,body);
      for(var i=0;i<5;i++)box(g,0.05,0.16,L-1.6,s*1.54,
        1.7+i*(topY-2.0)/4,0,0x6a7076);}                 /* vent slots */
    else{for(i=0;i<=10;i++)box(g,0.12,topY-1.15,0.12,s*1.45,
        (topY+1.15)/2,-L/2+0.8+i*(L-1.6)/10,STEEL);
      for(i=0;i<3;i++)box(g,0.08,0.14,L-1.2,s*1.45,1.5+i*1.75,0,STEEL);}}
  box(g,3.05,0.16,L-0.9,0,topY+0.06,0,0x7a7f84);
  for(s=-1;s<=1;s+=2)box(g,2.9,topY-1.1,0.14,0,(topY+1.1)/2,
    s*(L/2-0.55),enclosed?body:FRAME);
  if(!enclosed){var r=rng('auto'+(opts&&opts.seed||0));  /* visible cars */
    for(var lv=0;lv<3;lv++)for(i=0;i<5;i++)
      box(g,1.75,0.62,4.3,0,1.55+lv*1.72,-L/2+3.2+i*5.1,
        pick(r,CAR_PALETTE));}
  return finish(g,'autorack',L,3.08,topY+0.15,bog,1960,2100);}
var BOX_PALETTE=[0x7a4a3a,0x2e5a6e,0x3e6e4a,0x8a6c30,0x5a5e66,
  0x6e3a4e,0x34506e,0x9a9a92];
function containerBox(g,y,z,len,c){
  box(g,2.44,2.59,len,0,y,z,c);
  ribs(g,len-0.3,y,2.5,1.24,0.55,
    new THREE.Color(c).multiplyScalar(0.85).getHex());
  /* ribs() runs along z centred 0 — shift last-added group trick:
     instead draw end posts only (corrugation reads at distance) */
  for(var s=-1;s<=1;s+=2)box(g,2.5,2.62,0.14,0,y,z+s*(len/2-0.07),
    new THREE.Color(c).multiplyScalar(0.78).getHex());}
function wellCar(opts){
  var year=yr(opts,2005),stack=opts&&opts.stack!=null?opts.stack
      :(year>=1994?2:1),L=16.2,g=grp(),r=rng('well'+(opts&&opts.seed||0));
  var bog=freightBase(g,L,6.6,0.42);
  box(g,2.9,0.3,3.2,0,1.05,L/2-1.8,FRAME);               /* end platforms */
  box(g,2.9,0.3,3.2,0,1.05,-L/2+1.8,FRAME);
  for(var s=-1;s<=1;s+=2)box(g,0.16,0.85,L-3.4,s*1.32,0.78,0,
    0x6e3a2a);                                           /* well sides */
  box(g,2.6,0.14,L-3.6,0,0.42,0,FRAME);                  /* well floor */
  var clen=12.2;                                         /* 40-ft boxes */
  containerBox(g,0.5+1.3,0,clen,pick(r,BOX_PALETTE));
  if(stack>=2)containerBox(g,0.5+2.59+1.3,0,clen,pick(r,BOX_PALETTE));
  return finish(g,'wellCar',L,2.95,stack>=2?5.75:3.15,bog,1984,2100);}

/* ================= registry + era consists ================= */
var builders={
  locoAmerican440:locoAmerican440,locoConsolidation280:locoConsolidation280,
  locoMikado282:locoMikado282,locoBoxCabElectric:locoBoxCabElectric,
  locoSwitcher:locoSwitcher,locoGP:locoGP,locoFUnit:locoFUnit,
  locoRoadDiesel:locoRoadDiesel,
  coachWood:coachWood,coachHeavyweight:coachHeavyweight,
  coachStreamlined:coachStreamlined,coachAmtrak:coachAmtrak,coach:coach,
  caboose:caboose,boxcarWood:boxcarWood,boxcarSteel:boxcarSteel,
  boxcar:boxcar,tankCar:tankCar,hopperOpen:hopperOpen,
  hopperCovered:hopperCovered,gondola:gondola,flatcar:flatcar,
  reefer:reefer,autorack:autorack,wellCar:wellCar,
  intermodal:wellCar};
/* nominal lengths for consist pitching (year variants noted) */
function lengthFor(kind,opts){var y=yr(opts,2000);
  switch(kind){
    case 'locoAmerican440':return 16.5;case 'locoConsolidation280':return 19.0;
    case 'locoMikado282':return 21.5;case 'locoBoxCabElectric':return 11.0;
    case 'locoSwitcher':return 13.5;case 'locoGP':return 17.1;
    case 'locoFUnit':return 15.2;case 'locoRoadDiesel':return 22.3;
    case 'coachWood':return 18.3;
    case 'coachHeavyweight':case 'coachStreamlined':
    case 'coachAmtrak':return 25.9;
    case 'coach':return y<1912?18.3:25.9;
    case 'caboose':return 9.1;case 'boxcarWood':return 12.2;
    case 'boxcarSteel':return opts&&opts.hicube?18.3:(y>=1962?15.2:12.2);
    case 'boxcar':return y<1962?12.2:15.2;
    case 'tankCar':return y>=1970?16.5:12.8;
    case 'hopperOpen':return 12.8;case 'hopperCovered':return 15.2;
    case 'gondola':return 15.9;
    case 'flatcar':return y>=1970?18.3:15.2;
    case 'reefer':return y>=1962?15.2:12.2;
    case 'autorack':return 27.1;case 'wellCar':case 'intermodal':return 16.2;
    default:return 15;}}

/* Era gates (research-models-trains.md §2-4):
   pre-1859 no railroad in bbox · GTW main line dieselized Apr 1957
   (1957.33) · last steam passenger Mar 1960 · tunnel electrics
   1908-58 · no PH passenger 1971-74 · autorack/hi-cube/double-stack
   through tunnel only from 1994 bore (ferry/barge before). */
function steamPower(year,kind,r){
  if(year<1948)return true;
  if(kind==='passenger'||kind==='passenger-sarnia'||kind==='local')
    return year<1960.25&&(year<1954||r()<0.45);
  return year<1957.33&&(year<1952||r()<0.55);}
function roadPower(year,kind,r,units){
  if(steamPower(year,kind,r)){
    var s=year<1900?'locoAmerican440':year<1914
      ?(r()<0.6?'locoConsolidation280':'locoAmerican440')
      :(r()<0.72?'locoMikado282':'locoConsolidation280');
    units.push({builder:s,role:'loco'});return;}
  if(year>=2005){units.push({builder:'locoRoadDiesel',role:'loco'});
    if(kind==='freight'||kind==='intermodal'||kind==='autorack')
      units.push({builder:'locoRoadDiesel',role:'loco'});return;}
  if(year>=1954&&(kind!=='passenger'||r()<0.6)){
    units.push({builder:'locoGP',role:'loco'});
    if(kind==='freight'&&year>=1962)units.push({builder:'locoGP',role:'loco'});
    return;}
  units.push({builder:'locoFUnit',role:'loco'});
  if(kind==='freight')units.push({builder:'locoFUnit',role:'loco'});}
function freightCar(year,r,throughTunnel){
  var pool=[];
  function add(k,w){if(w>0)pool.push([k,w]);}
  add('boxcar',year<1960?42:year<1990?20:9);
  add('tankCar',year<1885?0:year<1920?6:year<1970?16:26);       /* Chemical Valley */
  add('hopperOpen',year<1905?4:12);
  add('hopperCovered',year<1942?0:year<1970?8:20);
  add('gondola',year<1905?8:11);
  add('flatcar',7);
  add('reefer',year<1905?2:year<1970?11:3);
  if(year>=1962&&(!throughTunnel||year>=1994))add('autorack',year<1990?5:13);
  if(year>=1984)add('wellCar',year<1994?4:16);
  var t=0,i;for(i=0;i<pool.length;i++)t+=pool[i][1];
  var x=r()*t;for(i=0;i<pool.length;i++){x-=pool[i][1];
    if(x<0)return pool[i][0];}
  return 'boxcar';}

function eraConsist(year,kind,seed){
  kind=kind||'freight';
  var r=rng('consist|'+year+'|'+kind+'|'+(seed==null?1:seed));
  var units=[],notes=[];
  if(year<1859)return{year:year,kind:kind,units:[],totalLengthM:0,
    notes:['No railroad in the Port Huron/Sarnia bbox before 1859.']};
  var i,n;
  if(kind==='passenger'&&year>=1971&&year<1974)
    return{year:year,kind:kind,units:[],totalLengthM:0,notes:[
      'No passenger trains at Port Huron 1971-74 (Amtrak Day gap).',
      'Sarnia-Toronto service continued: use passenger-sarnia.']};
  if(kind==='tunnel'){
    if(year>=1908&&year<1958.75){
      n=2+Math.floor(r()*3);
      for(i=0;i<n;i++)units.push({builder:'locoBoxCabElectric',
        role:'tunnel-electric'});
      notes.push('1908-58: box-cab electrics haul through the bore; '+
        'road power swapped at portals. Couple the road consist behind.');
    }else{roadPower(year,'freight',r,units);
      notes.push(year<1908?'Pre-1908: steam worked the tunnel directly.'
        :'Post-1958: diesel road power runs through.');}
  }else if(kind==='switcher'){
    units.push({builder:year<1945?'locoConsolidation280':'locoSwitcher',
      role:'loco'});
    n=3+Math.floor(r()*5);
    for(i=0;i<n;i++)units.push({builder:freightCar(year,r,false),
      role:'car'});
  }else if(kind==='local'){
    if(year>=1945&&!steamPower(year,kind,r))
      units.push({builder:r()<0.55?'locoSwitcher':'locoGP',role:'loco'});
    else roadPower(year,kind,r,units);
    n=year<1891?5+Math.floor(r()*6):4+Math.floor(r()*8);
    for(i=0;i<n;i++){var c=freightCar(year,r,false);
      if(year>=1950&&r()<0.4)c=r()<0.6?'tankCar':'boxcar'; /* paper/chem */
      units.push({builder:c,role:'car'});}
    if(year<1990)units.push({builder:'caboose',role:'caboose'});
  }else if(kind==='passenger'||kind==='passenger-sarnia'){
    roadPower(year,kind,r,units);
    if(year>=1948&&year<1971&&r()<0.4)
      units[0]={builder:'locoFUnit',role:'loco'};
    n=year<1900?3+Math.floor(r()*3):year<1971?6+Math.floor(r()*5)
      :4+Math.floor(r()*3);
    var coachKind=year<1912?'coachWood':year<1938?'coachHeavyweight'
      :year<1974?'coachStreamlined':'coachAmtrak';
    if(year>=1938&&year<1971&&r()<0.35)coachKind='coachHeavyweight';
    for(i=0;i<n;i++)units.push({builder:coachKind,role:'coach'});
    if(year<1891)notes.push('Ferry era: passengers crossed separately, '+
      'never in coaches; this is one bank\'s train only.');
    if(year>=1982&&year<2004)notes.push('International era: through '+
      'the tunnel to Toronto.'); 
    if(year>=2004)notes.push('Amtrak terminates Port Huron / VIA '+
      'terminates Sarnia; no tunnel passenger working.');
  }else if(kind==='intermodal'||kind==='autorack'){
    roadPower(Math.max(year,1962),kind,r,units);
    n=10+Math.floor(r()*10);
    for(i=0;i<n;i++)units.push({builder:kind==='intermodal'
      ?'wellCar':'autorack',role:'car',
      opts:kind==='intermodal'?{stack:year>=1994?2:1}:null});
    if(year<1994)notes.push('Pre-1994: oversize crossed by ferry/barge, '+
      'not the old tunnel bore.');
  }else{ /* freight, through main/tunnel */
    roadPower(year,kind,r,units);
    n=year<1891?8+Math.floor(r()*10):year<1920?14+Math.floor(r()*14)
      :year<1957?22+Math.floor(r()*20):year<1994?28+Math.floor(r()*24)
      :34+Math.floor(r()*30);
    for(i=0;i<n;i++)units.push({builder:freightCar(year,r,true),
      role:'car'});
    if(year>=2005&&n>44){units.splice(Math.floor(units.length/2),0,
      {builder:'locoRoadDiesel',role:'dp-loco'});
      notes.push('Mid-train distributed power (modern tunnel practice).');}
    if(year<1990)units.push({builder:'caboose',role:'caboose'});
    if(year<1891)notes.push('Ferry era cut: cars crossed by rail ferry.');
    if(year>=1908&&year<1958.75)notes.push('Tunnel leg hauled by '+
      'box-cab electrics (see kind tunnel); road power waits at portal.');
  }
  /* pitch units behind the head coupler, front unit first */
  var cursor=0;
  units.forEach(function(u,idx){
    u.opts=Object.assign({year:year,seed:(seed==null?1:seed)*1000+idx},
      u.opts||{});
    if(u.builder==='wellCar'&&u.opts.stack==null)
      u.opts.stack=year>=1994?2:1;
    u.lengthM=lengthFor(u.builder,u.opts);
    u.offsetM=cursor+u.lengthM/2;      /* centre, metres behind head */
    cursor+=u.lengthM+0.3;});
  return{year:year,kind:kind,units:units,
    totalLengthM:Math.round((cursor-0.3)*10)/10,notes:notes};
}

var api={builders:builders,eraConsist:eraConsist,lengthFor:lengthFor,
  GAUGE_M:GAUGE,COUPLER_HEIGHT_M:COUPLER_H,
  meta:{convention:'origin centre at railhead y=0, +Z forward, metres',
    kinds:Object.keys(builders)}};
global.PHTMTrains=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
