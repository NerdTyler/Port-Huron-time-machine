/* Port Huron Time Machine — residential pools, evidence only.
 * the maintainer 2026-12-24 10:19 EST: "add pools, above and in-ground if
 * you can tell" + 10:20 "only if the records support it or the
 * arial view shows it". Data: data/pools.json built by
 * ../detect_pools.py — OSM leisure=swimming_pool geometry east,
 * USDA NAIP 2022 aerial detection west. No seeded pools. Type
 * inferred from shape/surround (derived/estimated); eraFrom is a
 * labelled bracket, not an install date. Public pools render via
 * the parks layer and are deduped out of this data.
 * Research: ../research-pools.md */
(function(global){
'use strict';
var DATA=null;
async function load(){
 if(DATA)return DATA;
 try{DATA=await (await fetch('data/pools.json')).json();}
 catch(e){DATA={pools:[],meta:{}};}
 return DATA;}
function C3(THREE,hex){var c=new THREE.Color(hex);
 return [c.r,c.g,c.b];}
function tri(P,C,a,b,c,col){P.push(a[0],a[1],a[2],b[0],b[1],b[2],
 c[0],c[1],c[2]);for(var i=0;i<3;i++)C.push(col[0],col[1],col[2]);}
function quad(P,C,a,b,c,d,col){tri(P,C,a,b,c,col);tri(P,C,a,c,d,col);}
function box(P,C,cx,cy,cz,sx,sy,sz,col){
 var hx=sx/2,hy=sy/2,hz=sz/2;
 var A=[cx-hx,cy-hy,cz-hz],B=[cx+hx,cy-hy,cz-hz],
     Cc=[cx+hx,cy-hy,cz+hz],D=[cx-hx,cy-hy,cz+hz],
     E=[cx-hx,cy+hy,cz-hz],F=[cx+hx,cy+hy,cz-hz],
     G=[cx+hx,cy+hy,cz+hz],H=[cx-hx,cy+hy,cz+hz];
 quad(P,C,E,F,G,H,col);quad(P,C,B,A,D,Cc,col);
 quad(P,C,A,B,F,E,col);quad(P,C,B,Cc,G,F,col);
 quad(P,C,Cc,D,H,G,col);quad(P,C,D,A,E,H,col);}
/* outline points (local, major axis = x) for a pool record */
function outline(p,scale){
 var pts=[],i,n=22;
 if(p.pts&&p.pts.length>=8){
  var cy=Math.cos(p.yaw||0),sy=Math.sin(p.yaw||0);
  for(i=0;i<p.pts.length;i+=2){
   var dx=(p.pts[i]-p.x)*scale,dz=(p.pts[i+1]-p.z)*scale;
   pts.push([dx*cy+dz*sy,-dx*sy+dz*cy]);}
  return pts;}
 var a=(p.l||7)/2*scale,b=(p.w||4.5)/2*scale;
 /* rectangular-ish in-ground, oval above/unknown */
 var rect=p.type==='in'&&p.l/p.w>1.25;
 for(i=0;i<n;i++){var t=i/n*Math.PI*2;
  if(rect){var c=Math.cos(t),s=Math.sin(t);
   var k=1/Math.max(Math.abs(c)/a,Math.abs(s)/b);
   pts.push([c*k*0.92,s*k*0.92]);}
  else pts.push([Math.cos(t)*a,Math.sin(t)*b]);}
 return pts;}
function fan(P,C,pts,y,col){
 var cx=0,cz=0;pts.forEach(function(q){cx+=q[0];cz+=q[1];});
 cx/=pts.length;cz/=pts.length;
 for(var i=0;i<pts.length;i++){var a=pts[i],
  b=pts[(i+1)%pts.length];
  tri(P,C,[cx,y,cz],[a[0],y,a[1]],[b[0],y,b[1]],col);}}
function ring(P,C,inner,outer,y,col){
 for(var i=0;i<inner.length;i++){var j=(i+1)%inner.length;
  quad(P,C,[inner[i][0],y,inner[i][1]],[outer[i][0],y,outer[i][1]],
   [outer[j][0],y,outer[j][1]],[inner[j][0],y,inner[j][1]],col);}}
function wall(P,C,pts,y0,y1,col){
 for(var i=0;i<pts.length;i++){var j=(i+1)%pts.length;
  quad(P,C,[pts[i][0],y0,pts[i][1]],[pts[j][0],y0,pts[j][1]],
   [pts[j][0],y1,pts[j][1]],[pts[i][0],y1,pts[i][1]],col);}}
function buildPool(THREE,p,year){
 var P=[],C=[];
 var water=C3(THREE,0x2fa8c8),coping=C3(THREE,0xdcd6c8),
     deck=C3(THREE,0xc9c0ac),wallC=C3(THREE,0x6f93ad),
     rim=C3(THREE,0xe9edee),steel=C3(THREE,0xb9c2c7),
     fence=C3(THREE,0x8f979c);
 var pts=outline(p,1);
 if(p.type==='above'){
  wall(P,C,pts,0,1.22,wallC);
  fan(P,C,outline(p,0.97),1.14,water);
  ring(P,C,outline(p,0.94),outline(p,1.04),1.24,rim);
  /* A-frame ladder at +x end */
  var lx=(p.l||7)/2;
  box(P,C,lx+0.45,0.65,0,0.08,1.5,0.55,steel);
  box(P,C,lx-0.15,0.65,0,0.08,1.5,0.55,steel);
  box(P,C,lx+0.15,1.32,0,0.75,0.08,0.6,rim);
 }else{
  /* in-ground / unknown: deck apron, coping, flush water */
  fan(P,C,outline(p,1.32),0.09,deck);
  ring(P,C,pts,outline(p,1.1),0.15,coping);
  fan(P,C,pts,0.13,water);
  /* entry ladder rails */
  var ex=(p.l||7)/2-0.3;
  box(P,C,ex,0.35,-0.28,0.06,0.7,0.06,steel);
  box(P,C,ex,0.35,0.28,0.06,0.7,0.06,steel);
  box(P,C,ex,0.68,0,0.06,0.06,0.62,steel);
  /* safety fence, code era dressing (estimated) */
  if(p.type==='in'&&year>=1985){
   var fx=(p.l||7)/2+1.7,fz=(p.w||4.5)/2+1.7;
   var corners=[[-fx,-fz],[fx,-fz],[fx,fz],[-fx,fz]];
   for(var i=0;i<4;i++){var a=corners[i],b=corners[(i+1)%4];
    var len=Math.hypot(b[0]-a[0],b[1]-a[1]),
        n=Math.max(2,Math.round(len/2.2));
    for(var k=0;k<=n;k++)
     box(P,C,a[0]+(b[0]-a[0])*k/n,0.6,a[1]+(b[1]-a[1])*k/n,
      0.07,1.2,0.07,fence);
    box(P,C,(a[0]+b[0])/2,1.16,(a[1]+b[1])/2,
     Math.abs(b[0]-a[0])||0.05,0.06,Math.abs(b[1]-a[1])||0.05,fence);
    box(P,C,(a[0]+b[0])/2,0.55,(a[1]+b[1])/2,
     Math.abs(b[0]-a[0])||0.05,0.04,Math.abs(b[1]-a[1])||0.05,fence);}
  }
 }
 var geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
 geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
 geo.computeVertexNormals();
 var mesh=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({
  vertexColors:true,side:THREE.DoubleSide}));
 mesh.position.set(p.x,0,p.z);
 mesh.rotation.y=-(p.yaw||0);
 return mesh;}
async function build(year,groundY){
 var THREE=global.THREE,data=await load();
 var root=new THREE.Group();root.name='pools';
 var counts={total:0,byType:{},bySide:{}};
 (data.pools||[]).forEach(function(p){
  if(year<(p.eraFrom||2026))return;
  var m=buildPool(THREE,p,year);
  m.position.y=Math.max(groundY(p.x,p.z),0)+0.05;
  root.add(m);counts.total++;
  counts.byType[p.type]=(counts.byType[p.type]||0)+1;
  counts.bySide[p.side]=(counts.bySide[p.side]||0)+1;});
 root.userData.counts=counts;
 return root;}
global.PHTMPools={build:build,load:load,buildPool:buildPool,
 outline:outline};
})(typeof window!=='undefined'?window:globalThis);
