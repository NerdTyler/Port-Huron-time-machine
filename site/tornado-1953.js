/* Port Huron Time Machine — 1953 F4 tornado damage (the maintainer
 * 2026-12-26). Documented: Thu 21 May 1953, F4, Smiths Creek ->
 * south Port Huron -> St. Clair River -> downtown Sarnia -> NE.
 * 7 killed, 117 injured, ~400 US homes damaged/destroyed, ~100
 * Sarnia commercial buildings + 150 homes. Era scene only:
 * 1953 damage, 1954-55 recovery, 1956+ healed/absent. Placement
 * inside the documented swath is estimated dressing; no deaths
 * depicted. Research: ../research-tornado-1953.md */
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
   [Math.cos(a0)*rT,h/2,Math.sin(a0)*rT]],[Math.cos(am),0,Math.sin(am)],m,cc);}};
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
  fg:fg||'#fff6e0',bg:bg||'#7a3b1e'});};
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
  var cv=document.createElement('canvas');cv.width=512;cv.height=96;
  var q=cv.getContext('2d');q.fillStyle=s.bg;q.fillRect(0,0,512,96);
  q.fillStyle=s.fg;q.textAlign='center';q.textBaseline='middle';
  var fs=54;q.font='bold '+fs+'px Georgia, serif';
  while(q.measureText(s.text).width>480&&fs>14){fs-=3;
   q.font='bold '+fs+'px Georgia, serif';}
  q.fillText(s.text,256,50);
  var tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
  var mesh=new THREE.Mesh(new THREE.PlaneGeometry(s.w,s.h),
   new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));
  mesh.position.set(s.x,s.y,s.z);mesh.rotation.y=s.ry;g.add(mesh);tris+=2;});
 return tris;};

var EVENT={date:'1953-05-21',rating:'F4',deaths:7,injuries:117,
 usDeaths:2,usInjuries:68,caDeaths:5,caInjuries:48,
 usHomes:'~400 damaged or destroyed',sarniaCommercial:'~100',
 sarniaHomes:'150+',damage1953USD:'$17.6M (summaries; local figures conflict)',
 ghcn:{station:'USC00206680 PORT HURON',tmaxC:23.3,tminC:13.3,
  precipMm:14.5,wt11:1}};
/* documented path corridor, corridor metres (origin 43.0/-82.45):
 * Smiths Creek -> Tappan -> south Port Huron -> river south of
 * Sarnia Harbour -> downtown Sarnia -> Oxford/Exmouth exit NE.
 * SPC US segment 42.92,-82.60 -> 42.98,-82.42. Width = swath m. */
var PATH=[
 {x:-12195,z:8906,w:500,name:'Smiths Creek touchdown 4:21 p.m.'},
 {x:-8000,z:7400,w:900,name:'Tappan'},
 {x:-3500,z:6000,w:1400,name:'approaching Port Huron'},
 {x:400,z:5000,w:1600,name:'southern Port Huron F3/F4'},
 {x:1600,z:4300,w:1600,name:'south Port Huron / riverfront'},
 {x:2700,z:3600,w:1600,name:'crossing south of Sarnia Harbour'},
 {x:3500,z:2950,w:1200,name:'downtown Sarnia Christina/Front'},
 {x:4300,z:2200,w:800,name:'Oxford St south of Exmouth'},
 {x:5600,z:1200,w:500,name:'exiting NE, narrowing'}];
function rng(seed){var s=seed>>>0||1;return function(){
 s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
function stateFor(year){
 if(year===1953)return 'damage';
 if(year===1954||year===1955)return 'recovery';
 return 'absent';}
/* 909 Bancroft St: roof lost in the storm, roof landed across
 * the street and down a house; family oral history from the maintainer's
 * mother via the maintainer 2026-12-26. Footprint/1918 from buildings.json
 * (centroid 1547,4043, ~8.3x10.7m, h5.8); generic stock excluded
 * in index.html, this module builds the house every era 1918+.
 * Displaced-roof landing spot: across Bancroft (north side) and
 * one house down, direction estimated. */
var BANCROFT909={address:'909 Bancroft St',x:1547,z:4043,w:8.3,d:10.7,
 h:5.8,built:1918,roofLost:1953,
 roofLanded:{x:1567,z:4067,note:'across the street and down a house (direction estimated)'},
 source:"the maintainer's mother, family oral history via the maintainer 2026-12-26"};
function census(year){
 var st=stateFor(year);
 return {state:st,standing:st==='absent'?0:1,
  rooflessHomes:st==='damage'?48:(st==='recovery'?9:0),
  backyardTents:st==='damage'?36:(st==='recovery'?18:0),
  displacedRoofs:st==='damage'?17:0,
  bancroft909:year===1953?'roofless':(year===1954?'tarped':(year===1955?'re-roofing':(year>=1918?'intact':'absent'))),
  damagedHomes:st==='damage'?132:(st==='recovery'?44:0),
  debris:st==='damage'?260:(st==='recovery'?70:0),
  fallenTrees:st==='damage'?120:(st==='recovery'?24:0),
  snappedPoles:st==='damage'?64:(st==='recovery'?12:0),
  commercial:st==='damage'?36:(st==='recovery'?14:0),
  documented:1,placementEstimated:1};}
function build(year,groundY){
 var st=stateFor(year);
 if(st==='absent'&&year<BANCROFT909.built)return null;
 groundY=groundY||function(){return 0;};
 var B=new Batch(),g=new THREE.Group(),r=rng(19530521);
 var dmg=st==='damage',sev=dmg?1:0.38;
 function gy(x,z){try{return Math.max(groundY(x,z),0);}catch(e){return 0;}}
 /* backyard tent: displaced families lived in tents behind their
  * damaged houses (the maintainer 2026-12-26, general oral-history pattern;
  * placement at estimated damaged houses, respectful, no figures) */
 function tent(x,z,ry){
  var y=gy(x,z),c=Math.cos(ry||0),sn=Math.sin(ry||0);
  function L(a,b){return[x+a*c-b*sn,z+a*sn+b*c];}
  var p;
  p=L(0,-1.15);B.box(0xb8a888,p[0],y+1.05,p[1],3.6,0.12,2.5,ry,0.72);
  p=L(0,1.15);B.box(0xa89a7c,p[0],y+1.05,p[1],3.6,0.12,2.5,ry,-0.72);
  p=L(-1.8,0);B.box(0xc4b498,p[0],y+0.85,p[1],0.12,1.7,2.2,ry);
  p=L(1.8,0);B.box(0x8a7a62,p[0],y+0.8,p[1],0.12,1.6,0.9,ry); /* flap */
  B.cyl(0x6e5638,x,y+2.05,z,0.05,0.05,3.9,5,ry,0,1.5708);
  p=L(2.6,1.6);B.box(0x7a6a52,p[0],y+0.3,p[1],0.9,0.6,0.7,ry); /* crate */
  p=L(-2.7,-1.4);B.cyl(0x5c4630,p[0],y+0.18,p[1],0.42,0.42,0.36,8);} /* fire ring stones-ish */
 /* displaced roof section landed in a yard/street (estimated
  * elsewhere; documented pattern at 909 Bancroft) */
 function displacedRoof(x,z,ry,scale){
  var y=gy(x,z),w=8.6*(scale||1),d=4.6*(scale||1);
  B.box(0x4a3a32,x,y+1.15,z-d*0.42,w,0.22,d,ry,0.58,0.06);
  B.box(0x5a4638,x,y+1.0,z+d*0.45,w,0.22,d,ry,-0.5,-0.05);
  for(var i=-3;i<=3;i++)
   B.box(0x8a6f4d,x+i*w/7,y+0.55,z,0.18,0.18,d*1.7,ry,0,0.1);
  B.box(0x6e5a44,x+w*0.3,y+0.3,z+d*0.9,2.6,0.5,1.6,ry+0.5);}
 /* 909 Bancroft itself, every era from 1918 */
 function bancroft909(){
  var H=BANCROFT909,x=H.x,z=H.z,y=gy(x,z),wall=0xcbbfa4,trim=0xf0ead8;
  /* four walls, open top so roofless years read roofless */
  B.box(wall,x,y+2.5,z-H.d/2+0.15,H.w,5.0,0.3,0);
  B.box(wall,x,y+2.5,z+H.d/2-0.15,H.w,5.0,0.3,0);
  B.box(wall,x-H.w/2+0.15,y+2.5,z,0.3,5.0,H.d,0);
  B.box(wall,x+H.w/2-0.15,y+2.5,z,0.3,5.0,H.d,0);
  B.box(0x8a7a62,x,y+0.25,z,H.w,0.5,H.d,0); /* foundation/floor */
  /* windows + door, street (north) face */
  [-2.4,2.4].forEach(function(o){
   B.box(0x2e3a42,x+o,y+3.4,z+H.d/2+0.03,1.1,1.7,0.1,0);
   B.box(trim,x+o,y+4.35,z+H.d/2+0.04,1.3,0.16,0.1,0);
   B.box(0x2e3a42,x+o,y+1.5,z+H.d/2+0.03,1.1,1.5,0.1,0);});
  B.box(0x5a4030,x,y+1.35,z+H.d/2+0.05,1.05,2.3,0.12,0);
  B.box(trim,x,y+5.05,z+H.d/2-0.15,H.w+0.3,0.22,0.45,0); /* eave plate */
  B.box(trim,x,y+5.05,z-H.d/2+0.15,H.w+0.3,0.22,0.45,0);
  if(year===1953){
   /* ROOFLESS: broken rafter stubs, debris inside, no roof */
   for(var i=-3;i<=3;i++){
    B.box(0x8a6f4d,x+i*1.15,y+5.45,z+H.d/2-0.7,0.16,0.16,1.7,0,0.5);
    B.box(0x7a6248,x+i*1.15,y+5.35,z-H.d/2+0.7,0.16,0.16,1.4,0,-0.42);}
   B.box(0x6e5a44,x-1.4,y+0.85,z,5.2,0.7,6.4,0.25);
   B.box(0x9a8a76,x+2.2,y+0.65,z-2.4,3.4,0.5,3.0,-0.4);
   B.box(0x4a3a32,x+5.6,y+0.35,z+3.4,3.8,0.4,2.4,0.7); /* shingle debris */
   /* the roof itself: across the street and down a house */
   displacedRoof(H.roofLanded.x,H.roofLanded.z,0.35,1);
   B.sign('909 BANCROFT',x,y+1.0,z+H.d/2+1.6,3.6,0.62,0,'#2e3236','#e8e2d2');
   tent(x-1.5,z-H.d/2-5.5,0.15); /* backyard tent, south yard */
  }else if(year===1954){
   /* tarp over the open top + scaffold; roof debris cleared */
   B.box(0x3f6e8a,x,y+5.85,z-2.2,H.w+0.7,0.14,5.6,0,0.42);
   B.box(0x4a7a94,x,y+5.85,z+2.2,H.w+0.7,0.14,5.6,0,-0.42);
   B.cyl(0x9a8a70,x-H.w/2-1,y+2.8,z+H.d/2+1,0.09,0.09,5.6,5);
   B.cyl(0x9a8a70,x+H.w/2+1,y+2.8,z+H.d/2+1,0.09,0.09,5.6,5);
   B.box(0xc8b088,x,y+5.2,z+H.d/2+1,H.w+2.4,0.18,0.9,0);
   tent(x-1.5,z-H.d/2-5.5,0.15);
  }else if(year===1955){
   /* re-roofing: one slope shingled, other still rafters */
   B.box(0x4a3a32,x,y+6.05,z-2.3,H.w+0.8,0.2,5.8,0,0.46);
   for(var j=-3;j<=3;j++)
    B.box(0xa8845c,x+j*1.2,y+5.95,z+2.3,0.16,0.16,5.6,0,-0.46);
   B.box(0x8a6f4d,x,y+7.15,z,H.w+0.6,0.22,0.3,0); /* ridge beam */
  }else{
   /* intact house, all other years 1918+ */
   B.box(0x4a3a32,x,y+6.05,z-2.3,H.w+0.8,0.22,5.8,0,0.46);
   B.box(0x44362e,x,y+6.05,z+2.3,H.w+0.8,0.22,5.8,0,-0.46);
   B.box(wall,x-H.w/2+0.15,y+5.9,z,0.3,1.9,4.6,0);
   B.box(wall,x+H.w/2-0.15,y+5.9,z,0.3,1.9,4.6,0);
   B.box(0x8a4a3a,x+2.6,y+7.0,z-1.8,0.85,2.2,0.85,0); /* chimney */
  }}
 bancroft909();
 if(st==='absent'){var t0=B.build(g);g.userData.tris=t0;
  g.userData.counts=census(year);g.userData.event=EVENT;
  g.userData.bancroft909=BANCROFT909;return g;}
 /* damaged houses + debris + fallen trees/poles along swath */
 for(var i=0;i<PATH.length-1;i++){
  var a=PATH[i],b=PATH[i+1],segLen=Math.hypot(b.x-a.x,b.z-a.z);
  var n=Math.max(6,Math.round(segLen/420));
  for(var k=0;k<n;k++){
   var t=(k+r())/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;
   var w=(a.w+(b.w-a.w)*t)/2,off=(r()*2-1)*w*0.82;
   var px=-(b.z-a.z)/segLen,pz=(b.x-a.x)/segLen;
   x+=px*off;z+=pz*off;
   if(x>2300&&x<3100)continue; /* river gap */
   var y=gy(x,z),core=1-Math.abs(off)/w,ry=r()*3.14;
   var wall=[0xb8a888,0xa89880,0xc4b498,0x9a8a76][Math.floor(r()*4)];
   if(dmg&&core>0.55&&r()<0.6){
    /* heavily damaged: partial walls, no roof, debris inside */
    B.box(wall,x,y+1.1,z,9,2.2,7,ry);
    B.box(wall,x+3.4,y+2.6,z-2,2.2,5.2,6.4,ry);
    B.box(0x6e5a44,x-2,y+0.5,z+2,7,1.0,5,ry+0.4);
    B.box(0x8a7a62,x+1,y+0.35,z-3,6,0.7,3.4,ry-0.3);
   }else{
    /* house standing, roof damaged/tarped in recovery */
    B.box(wall,x,y+2.2,z,9,4.4,7,ry);
    var roofC=dmg?0x5a4a3a:(r()<0.5?0x3f6e8a:0x7a4a3a);
    B.box(roofC,x,y+5.1,z-1.8,9.6,0.28,4.4,ry,dmg?0.62:0.55);
    if(!dmg||r()<0.45)
     B.box(roofC,x,y+5.1,z+1.8,9.6,0.28,4.4,ry,dmg?-0.35:-0.55);
    if(!dmg){ /* scaffold + ladder, recovery */
     B.cyl(0x9a8a70,x-5,y+2.6,z+3,0.09,0.09,5.2,5);
     B.cyl(0x9a8a70,x+5,y+2.6,z+3,0.09,0.09,5.2,5);
     B.box(0xc8b088,x,y+4.6,z+3,10.4,0.18,0.9,ry);}
   }
   /* backyard tent + displaced roof at some damaged houses
    * (estimated placement; pattern per the maintainer's mother/the maintainer) */
   if(dmg&&core>0.4&&r()<0.4)tent(x-Math.sin(ry)*11,z-Math.cos(ry)*11,ry+0.2);
   else if(!dmg&&r()<0.22)tent(x-Math.sin(ry)*11,z-Math.cos(ry)*11,ry+0.2);
   if(dmg&&core>0.55&&r()<0.3)
    displacedRoof(x+13,z+9,ry+0.6,0.85);
   /* debris pile + scattered boards */
   var dn=dmg?3:1;
   for(var q=0;q<dn;q++)
    B.box([0x8a7a62,0x6e5a44,0xa89880][q%3],
     x+(r()*2-1)*9,y+0.3,z+(r()*2-1)*9,
     2.4+r()*3.4,0.55,1.4+r()*2,r()*3.14);
   /* fallen tree */
   if(r()<0.75*sev+0.1){
    var tx=x+(r()*2-1)*14,tz=z+(r()*2-1)*14,ty=gy(tx,tz);
    B.cyl(0x5c4630,tx,ty+0.45,tz,0.22,0.34,9,7,r()*3.14,0,1.45);
    B.sph(0x3e5c34,tx+4.2,ty+1.1,tz,2.6,0.62);
    B.cyl(0x6e5638,tx-4.4,ty+0.7,tz,0.9,0.25,1.1,8,0,0,1.2);}
   /* snapped / leaning pole */
   if(r()<0.55*sev+0.08){
    var ox=x+(r()*2-1)*18,oz=z+(r()*2-1)*18,oy=gy(ox,oz);
    B.cyl(0x6b5138,ox,oy+3.4,oz,0.16,0.22,dmg?6.8:9.5,7,0,0,dmg?0.34:0.05);
    B.box(0x6b5138,ox,oy+(dmg?6.4:9.1),oz,2.6,0.16,0.16,r()*3.14);}
  }}
 /* downtown Sarnia commercial damage (documented landmarks) */
 function commercial(x,z,w,d,h,label){
  var y=gy(x,z);
  B.box(0xa08a72,x,y+h/2,z,w,h,d,0);
  if(dmg){ /* upper floors lost / roofless */
   B.box(0x8a7660,x-w*0.22,y+h+1.4,z,w*0.5,2.8,d*0.92,0);
   B.box(0x6e5a44,x+w*0.18,y+h+0.4,z, w*0.55,0.8,d*0.8,0.2);
   for(var q=0;q<6;q++)
    B.box(0x9a8a76,x+(r()*2-1)*w*0.7,y+0.4,z+d*0.75+r()*4,
     2.6,0.8,1.8,r()*3.14);
  }else{
   B.box(0x5a4a3a,x,y+h+0.7,z,w*1.02,0.35,d*1.02,0,0.08);
   B.cyl(0x9a8a70,x-w/2-1,y+h/2,z+d/2+1,0.1,0.1,h,5);
   B.cyl(0x9a8a70,x+w/2+1,y+h/2,z+d/2+1,0.1,0.1,h,5);}
  if(label)B.sign(label,x,y+h*0.62,z+d/2+0.3,Math.min(w*0.8,16),1.6,0,
   '#f4ecd8','#5a4632');}
 commercial(3580,2830,34,22,13,'OLD IMPERIAL THEATRE'); /* collapsed auditorium, N of present */
 commercial(3380,3120,30,20,15,'VENDOME HOTEL');
 commercial(3620,3020,24,18,12,"TAYLOR'S FURNITURE");
 commercial(3520,3220,22,16,11,'IMPERIAL BANK');
 for(var c=0;c<(dmg?26:10);c++){
  var cx=3350+r()*520,cz=2680+r()*620;
  commercial(cx,cz,14+r()*16,12+r()*10,7+r()*8,null);}
 /* quiet memorial plaque, downtown Sarnia (no spectacle) */
 var mx=3500,mz=3000,my=gy(mx,mz);
 B.box(0x8a8d90,mx,my+0.65,mz,2.6,1.3,0.35,0.6);
 B.sign('21 MAY 1953',mx,my+0.72,mz+0.22,2.3,0.55,0.6,'#2e3236','#c9ccd0');
 var tris=B.build(g);
 g.userData.tris=tris;g.userData.counts=census(year);
 g.userData.event=EVENT;
 return g;}
window.PHTMTornado1953={event:EVENT,path:PATH,build:build,
 census:census,stateFor:stateFor,bancroft909:BANCROFT909};
})();
