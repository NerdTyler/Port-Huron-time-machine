/* Port Huron Time Machine — bus stops + stations (the maintainer 2026-12-26).
 Measured GTFS stops BWAT + Sarnia Transit, shelters where named,
 terminals bespoke, era states incl. PH 1968-75 hiatus absence.
 Notes: ../research-transit-stops.md Original geometry. */
(function(){
'use strict';
function rotMat(rx,ry,rz){var cx=Math.cos(rx||0),sx=Math.sin(rx||0),
 cy=Math.cos(ry||0),sy=Math.sin(ry||0),cz=Math.cos(rz||0),sz=Math.sin(rz||0);
 return [cy*cz,-cy*sz,sy,cx*sz+sx*sy*cz,cx*cz-sx*sy*sz,-sx*cy,
 sx*sz-cx*sy*cz,sx*cz+cx*sy*cz,cx*cy];}
function Batch(){this.mats={};this.signs=[];}
Batch.prototype.bucket=function(c,e){var k=c+'|'+(e||0);
 if(!this.mats[k])this.mats[k]={color:c,emissive:e||0,pos:[],norm:[],idx:[]};
 return this.mats[k];};
Batch.prototype.quad=function(b,p,n,m,c){var base=b.pos.length/3,i,q;
 for(i=0;i<4;i++){q=p[i];
  b.pos.push(c[0]+m[0]*q[0]+m[1]*q[1]+m[2]*q[2],
   c[1]+m[3]*q[0]+m[4]*q[1]+m[5]*q[2],
   c[2]+m[6]*q[0]+m[7]*q[1]+m[8]*q[2]);
  b.norm.push(m[0]*n[0]+m[1]*n[1]+m[2]*n[2],
   m[3]*n[0]+m[4]*n[1]+m[5]*n[2],m[6]*n[0]+m[7]*n[1]+m[8]*n[2]);}
 b.idx.push(base,base+1,base+2,base,base+2,base+3);};
Batch.prototype.box=function(c,x,y,z,w,h,d,ry,rx,rz,e){
 var b=this.bucket(c,e),m=rotMat(rx,ry,rz),cc=[x,y,z],X=w/2,Y=h/2,Z=d/2;
 this.quad(b,[[-X,-Y,Z],[X,-Y,Z],[X,Y,Z],[-X,Y,Z]],[0,0,1],m,cc);
 this.quad(b,[[X,-Y,-Z],[-X,-Y,-Z],[-X,Y,-Z],[X,Y,-Z]],[0,0,-1],m,cc);
 this.quad(b,[[X,-Y,Z],[X,-Y,-Z],[X,Y,-Z],[X,Y,Z]],[1,0,0],m,cc);
 this.quad(b,[[-X,-Y,-Z],[-X,-Y,Z],[-X,Y,Z],[-X,Y,-Z]],[-1,0,0],m,cc);
 this.quad(b,[[-X,Y,Z],[X,Y,Z],[X,Y,-Z],[-X,Y,-Z]],[0,1,0],m,cc);
 this.quad(b,[[-X,-Y,-Z],[X,-Y,-Z],[X,-Y,Z],[-X,-Y,Z]],[0,-1,0],m,cc);};
Batch.prototype.cyl=function(c,x,y,z,rT,rB,h,seg,ry,rx,rz,e){
 seg=seg||10;var b=this.bucket(c,e),m=rotMat(rx,ry,rz),cc=[x,y,z],i,a0,a1,am;
 for(i=0;i<seg;i++){a0=i/seg*Math.PI*2;a1=(i+1)/seg*Math.PI*2;am=(a0+a1)/2;
  this.quad(b,[[Math.cos(a0)*rB,-h/2,Math.sin(a0)*rB],
   [Math.cos(a1)*rB,-h/2,Math.sin(a1)*rB],
   [Math.cos(a1)*rT,h/2,Math.sin(a1)*rT],
   [Math.cos(a0)*rT,h/2,Math.sin(a0)*rT]],[Math.cos(am),0,Math.sin(am)],m,cc);}
 for(i=0;i<seg;i++){a0=i/seg*Math.PI*2;a1=(i+1)/seg*Math.PI*2;
  this.quad(b,[[0,h/2,0],[Math.cos(a0)*rT,h/2,Math.sin(a0)*rT],
   [Math.cos(a1)*rT,h/2,Math.sin(a1)*rT],[0,h/2,0]],[0,1,0],m,cc);}};
Batch.prototype.sph=function(c,x,y,z,r,sy){
 var i,j;for(i=0;i<8;i++)for(j=0;j<5;j++){
  var a0=i/8*6.2832,a1=(i+1)/8*6.2832,p0=-1.57+j/5*3.1416,p1=-1.57+(j+1)/5*3.1416;
  function P(a,p){return[x+Math.cos(a)*Math.cos(p)*r,
   y+Math.sin(p)*r*(sy||1),z+Math.sin(a)*Math.cos(p)*r];}
  var b=this.bucket(c),base=b.pos.length/3,pts=[P(a0,p0),P(a1,p0),P(a1,p1),P(a0,p1)];
  pts.forEach(function(q){b.pos.push(q[0],q[1],q[2]);
   b.norm.push((q[0]-x)/r,(q[1]-y)/r,(q[2]-z)/r);});
  b.idx.push(base,base+1,base+2,base,base+2,base+3);}};
Batch.prototype.sign=function(t,x,y,z,w,h,ry,fg,bg){
 this.signs.push({text:t,x:x,y:y,z:z,w:w,h:h,ry:ry||0,
  fg:fg||'#f4ecd8',bg:bg||'#24313a'});};
Batch.prototype.build=function(g){var tris=0,k;
 for(k in this.mats){var b=this.mats[k];if(!b.idx.length)continue;
  var geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));
  geo.setAttribute('normal',new THREE.Float32BufferAttribute(b.norm,3));
  geo.setIndex(b.idx);
  g.add(new THREE.Mesh(geo,new THREE.MeshLambertMaterial(
   {color:b.color,emissive:b.emissive||0,side:THREE.DoubleSide})));
  tris+=b.idx.length/3;}
 this.signs.forEach(function(s){
  var ck=s.text+'|'+s.fg+'|'+s.bg;window.__signTex=window.__signTex||{};
  if(window.__signTex[ck]){var m0=new THREE.Mesh(new THREE.PlaneGeometry(s.w,s.h),new THREE.MeshBasicMaterial({map:window.__signTex[ck],side:THREE.DoubleSide}));m0.position.set(s.x,s.y,s.z);m0.rotation.y=s.ry;g.add(m0);tris+=2;return;}
  var cv=document.createElement('canvas');cv.width=512;cv.height=96;
  var q=cv.getContext('2d');q.fillStyle=s.bg;q.fillRect(0,0,512,96);
  q.fillStyle=s.fg;q.textAlign='center';q.textBaseline='middle';
  var fs=54;q.font='bold '+fs+'px Georgia, serif';
  while(q.measureText(s.text).width>480&&fs>14){fs-=3;
   q.font='bold '+fs+'px Georgia, serif';}
  q.fillText(s.text,256,50);
  var tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;window.__signTex[ck]=tex;
  var mesh=new THREE.Mesh(new THREE.PlaneGeometry(s.w,s.h),
   new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));
  mesh.position.set(s.x,s.y,s.z);mesh.rotation.y=s.ry;g.add(mesh);tris+=2;});
 return tris;};



/* era state per agency, documented:
   BWAT: horse/electric streetcar 1866-1930, bus 1927-1967,
   NO transit 1968-1975, BWAT bus 1976+.
   Sarnia: street railway 1875-1931 (electric 1901), bus 1932+. */
function eraState(agency,year){
 if(agency==='BWAT'){
  if(year<1866)return null;
  if(year<=1930)return 'streetcar';
  if(year<=1967)return 'bus-early';
  if(year<=1975)return null; /* hiatus, honest absence */
  return 'bus-modern';}
 if(year<1875)return null;
 if(year<=1931)return 'streetcar';
 if(year<1974)return 'bus-early';
 return 'bus-modern';}
function hash(s){var h=0;for(var i=0;i<s.length;i++)h=(Math.imul(h,31)+s.charCodeAt(i))>>>0;return h;}
var cache=null;
async function load(){if(cache)return cache;
 cache=await (await fetch('data/transit.json')).json();return cache;}
/* one stop: pole sign always; bench at route-rich stops; glass shelter
   where GTFS name says Shelter (measured) or terminal; streetcar era
   wooden waiting sign + bench, subset only (derived positions). */
function stopGeo(B,s,state){
 var modern=state==='bus-modern',ca=s.agency!=='BWAT';
 var pole=state==='streetcar'?0x6e5236:0x5a6068;
 B.cyl(pole,0,1.5,0,0.05,0.06,3.0,6);
 var signCol=state==='streetcar'?'#3a2c1c':(ca?'#7a1f1f':'#1c4a6e');
 B.sign(state==='streetcar'?'STREETCAR STOP':'BUS STOP',0,2.62,0.04,1.15,0.34,0,'#f4ecd8',signCol);
 if(s.routes&&s.routes.length&&modern)
  B.sign(s.routes.slice(0,4).join('  '),0,2.22,0.04,1.0,0.26,0,'#24313a','#e8e2d2');
 var shelter=(s.shelter||s.terminal)&&modern;
 if(shelter){
  /* glass shelter 3.6x1.5 h2.45, bench inside, route map panel */
  B.box(0x3c4650,0,2.5,-0.75,3.8,0.12,1.7);
  [-1.75,1.75].forEach(function(x){B.cyl(0x3c4650,x,1.22,0.7,0.05,0.05,2.44,6);
   B.box(0x9fc4d4,x,1.25,-0.05,0.05,2.1,1.4);});
  B.box(0x9fc4d4,0,1.25,-0.72,3.5,2.1,0.05);
  B.box(0x7a5c3e,0,0.55,-0.35,3.0,0.09,0.45);
  B.box(0xe8e4da,1.45,1.35,-0.66,0.62,1.1,0.04);
 }else if((s.routes||[]).length>=2||s.terminal){
  B.box(0x7a5c3e,0.9,0.48,-0.5,1.9,0.09,0.45);
  B.box(0x7a5c3e,0.9,0.78,-0.72,1.9,0.5,0.07);
  [-0.05,1.85].forEach(function(x){B.box(0x4a4a4a,x,0.24,-0.5,0.08,0.48,0.4);});
 }
 /* concrete pad */
 B.box(0x9a968c,0,0.05,-0.3,shelter?4.4:2.6,0.1,2.0);
}
/* bespoke terminals */
function terminalGeo(B,s,year){
 var name=s.name;
 if(name.indexOf('Downtown Transfer')>=0){ /* BWAT 720 McMorran, opened Dec 2015 */
  if(year<2015){ /* Quay St outdoor transfer point predecessor, estimated */
   B.box(0x8f8c84,0,0.07,0,46,0.14,18);
   for(var i=0;i<5;i++){B.cyl(0x5a6068,-18+i*9,1.5,6,0.05,0.06,3,6);
    B.sign('BUS STOP',-18+i*9,2.62,6.04,1.15,0.34,0,'#f4ecd8','#1c4a6e');}
   B.sign('QUAY ST TRANSFER POINT',0,3.6,-6,20,1.2,0,'#f4ecd8','#1c4a6e');
   return;}
  /* two buildings 7,400 sq ft total, sheltered island, two bus lanes */
  B.box(0x8f8c84,0,0.07,0,74,0.14,30); /* bus apron */
  B.box(0xcac2b2,-22,3.4,-8,30,6.8,12); /* waiting building */
  B.box(0x9fc4d4,-22,3.2,-1.8,28,4.6,0.3);
  B.box(0x4a5560,-22,7.1,-8,32,0.6,14);
  B.box(0xb8b0a0,20,2.9,-8,22,5.8,11);
  B.box(0x9fc4d4,20,2.7,-2.3,20,3.8,0.3);
  B.box(0x4a5560,20,6.1,-8,24,0.6,13);
  B.box(0xd8d2c2,0,0.35,7,58,0.7,5); /* sheltered island */
  for(var j=0;j<7;j++)B.cyl(0x3c4650,-27+j*9,2.2,7,0.07,0.07,4.4,6);
  B.box(0x2e6e8e,0,4.55,7,60,0.28,7.5); /* island canopy */
  B.sign('DOWNTOWN TRANSFER CENTER',-22,8.2,-8,30,1.7,0,'#f4ecd8','#1c4a6e');
  B.sign('BLUE WATER AREA TRANSIT',20,7.2,-8,22,1.4,0,'#f4ecd8','#1c4a6e');
  return;}
 if(name.indexOf('Clearwater')>=0){ /* opened 27 May 2024, 8 bus bays */
  if(year<2024){B.sign('MURPHY ROAD TERMINAL (PRE-2024 SITE ELSEWHERE)',0,3,0,30,1.4,0,'#f4ecd8','#5c4a3a');return;}
  B.box(0x8f8c84,0,0.07,0,70,0.14,28);
  B.box(0xd8d2c2,0,0.35,6,54,0.7,5);
  for(var k=0;k<8;k++){B.cyl(0x3c4650,-28+k*8,2.2,6,0.07,0.07,4.4,6);
   B.box(0xe8e2d2,-28+k*8,0.16,13,0.35,0.06,9);}
  B.box(0x7a1f1f,0,4.55,6,58,0.28,7.5);
  B.box(0xcac2b2,0,3.0,-9,26,6.0,11);B.box(0x9fc4d4,0,2.8,-3.3,24,4.0,0.3);
  B.sign('CLEARWATER TERMINAL',0,7.0,-9,26,1.6,0,'#f4ecd8','#7a1f1f');
  return;}
 /* Downtown Sarnia (George/Vidal) + Northgate (Exmouth/East): plaza terminals */
 B.box(0x8f8c84,0,0.07,0,52,0.14,22);
 B.box(0xd8d2c2,0,0.35,5,40,0.7,4.5);
 for(var m=0;m<5;m++)B.cyl(0x3c4650,-18+m*9,2.2,5,0.07,0.07,4.4,6);
 B.box(0x7a1f1f,0,4.55,5,42,0.28,7);
 B.box(0xb8b0a0,-14,2.6,-7,18,5.2,9);B.box(0x9fc4d4,-14,2.4,-2.3,16,3.4,0.3);
 B.sign(name.toUpperCase(),0,6.4,-7,26,1.5,0,'#f4ecd8','#7a1f1f');
}
async function build(year,ctx){
 var data=await load(),root=new THREE.Group();root.name='transit-stops';
 var counts={stops:0,shelters:0,benches:0,terminals:0,streetcar:0,routeLines:0};
 var B=new Batch();
 data.stops.forEach(function(s){
  var state=eraState(s.agency,year);if(!state)return;
  /* streetcar era: only main-corridor subset, positions derived */
  if(state==='streetcar'&&hash(s.id)%3!==0)return;
  var y=Math.max(ctx.groundY(s.x,s.z),0);
  var sub=new Batch();
  if(s.terminal&&(state==='bus-modern'||s.name.indexOf('Transfer')>=0)){
   terminalGeo(sub,s,year);counts.terminals++;}
  else{stopGeo(sub,s,state);
   if((s.shelter||s.terminal)&&state==='bus-modern')counts.shelters++;
   else if((s.routes||[]).length>=2)counts.benches++;}
  if(state==='streetcar')counts.streetcar++;
  counts.stops++;
  /* merge sub-batch into main at world offset via sign/box translate:
     rebuild geometry in a group positioned at stop (signs local) */
  var g=new THREE.Group();sub.build(g);
  g.position.set(s.x,y,s.z);
  g.rotation.y=(hash(s.id+'r')%8)*Math.PI/4;
  g.name='transit-'+s.id;g.userData={name:s.name,agency:s.agency,
   routes:s.routes,shelter:!!s.shelter,terminal:!!s.terminal,state:state};
  root.add(g);});
 /* route lines: modern era only, subtle ribbons at 0.35 m */
 if(year>=1976){
  data.routes.forEach(function(r){
   if(r.agency==='BWAT'&&year<1976)return;
   var pts=r.pts.filter(function(p,i){return i%2===0||i===r.pts.length-1;});
   for(var i=0;i<pts.length-1;i++){
    var a=pts[i],b=pts[i+1],dx=b[0]-a[0],dz=b[1]-a[1];
    var len=Math.hypot(dx,dz);if(len<5||len>900)continue;
    B.box(r.agency==='BWAT'?0x2e6e8e:0x8e2e2e,(a[0]+b[0])/2,0.35,(a[1]+b[1])/2,
     len,0.06,0.55,-Math.atan2(dz,dx));}
   counts.routeLines++;});
  var lg=new THREE.Group();B.build(lg);lg.name='transit-route-lines';root.add(lg);}
 root.userData={counts:counts,meta:data.meta};
 return root;}
function census(data,year){var n=0;data.stops.forEach(function(s){
 var st=eraState(s.agency,year);if(!st)return;
 if(st==='streetcar'&&hash(s.id)%3!==0)return;n++;});return n;}
window.PHTMTransit={build:build,load:load,eraState:eraState,census:census};
})();
