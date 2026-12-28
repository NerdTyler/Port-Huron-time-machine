/* Port Huron Time Machine — all statues/landmarks completion.
 * the maintainer 2026-12-25 14:20 EST: "and all statues and landmarks" +
 * 14:21 "also extend the map to beardhills".
 * Research: ../research-statues-landmarks-ring.md (26 major new +
 * 2 era-only + 31 markers; ring towns Jeddo/Wadhams/Clyde/Ruby/
 * Kimball/Smiths Creek have NO confirmed permanent memorial —
 * negative finding, none invented) and ../research-landmark-poi-audit.md.
 * Beards Hills = Port Huron State Game Area (6,700+ acres, Clyde/
 * Grant/Kimball Twps, HQ 6181 Lapeer Rd): already inside the
 * v1.0.49 expanded bbox (north lot 43.126/-82.621, south lot
 * 42.977/-82.582); this module makes it present — overlook, DNR
 * headquarters sign, parking, trail markers, search + label.
 * Original procedural geometry from written notes; plain-text
 * inscriptions; confidence per record, never blended. */
(function(global){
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
 seg=seg||12;var b=this.bucket(c,e),m=rotMat(rx,ry,rz),cc=[x,y,z],i,a0,a1,am;
 for(i=0;i<seg;i++){a0=i/seg*6.2832;a1=(i+1)/seg*6.2832;am=(a0+a1)/2;
  this.quad(b,[[Math.cos(a0)*rB,-h/2,Math.sin(a0)*rB],
   [Math.cos(a1)*rB,-h/2,Math.sin(a1)*rB],
   [Math.cos(a1)*rT,h/2,Math.sin(a1)*rT],
   [Math.cos(a0)*rT,h/2,Math.sin(a0)*rT]],[Math.cos(am),0,Math.sin(am)],m,cc);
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
 if(t)this.signs.push({text:t,x:x,y:y,z:z,w:w,h:h,ry:ry||0,
  fg:fg||'#e8dcc0',bg:bg||'#3a3428'});};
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
  var fs=46;q.font='bold '+fs+'px Georgia, serif';
  while(q.measureText(s.text).width>480&&fs>13){fs-=3;
   q.font='bold '+fs+'px Georgia, serif';}
  q.fillText(s.text,256,50);
  var tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
  var mesh=new THREE.Mesh(new THREE.PlaneGeometry(s.w,s.h),
   new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));
  mesh.position.set(s.x,s.y,s.z);mesh.rotation.y=s.ry;g.add(mesh);tris+=2;});
 return tris;};

var GR=0x9aa0a6,GRD=0x6e747c,GRN=0x2e2f33,BZ=0x5d4a2f,ST=0xb5a98e,
 WD=0x6a5138,IRON=0x3a3f44;
function base(b,w){b.cyl(0xb9b3a6,0,0.07,0,w,w+0.3,0.14,18);}
function figure(b,x,z,c,hat,y0){ y0=y0||0;
 b.box(c,x-0.16,y0+0.55,z,0.22,1.1,0.26);b.box(c,x+0.16,y0+0.55,z,0.22,1.1,0.26);
 b.box(c,x,y0+1.45,z,0.62,0.75,0.36);
 b.box(c,x-0.42,y0+1.4,z,0.18,0.8,0.22,0,0,0.15);
 b.box(c,x+0.42,y0+1.4,z,0.18,0.8,0.22,0,0,-0.15);
 b.sph(0xc9a07a,x,y0+2.02,z,0.21,1.15);
 if(hat==='hard'){b.cyl(0xe8b13a,x,y0+2.18,z,0.26,0.3,0.16,12);}
 else if(hat==='helmet'){b.sph(0x4a5240,x,y0+2.12,z,0.27,0.62);}
 else b.cyl(c,x,y0+2.2,z,0.2,0.23,0.14,10);}
var FORMS={
 monument:function(b,s){base(b,2.2);b.box(GRD,0,0.35,0,2.4,0.5,1.2);
  b.box(GR,0,1.7,0,1.5,2.3,0.7);b.cyl(GRD,0,3.1,0,0.05,0.55,0.6,4);
  b.box(BZ,0,1.8,0.4,1.1,1.2,0.08);b.sign(s,0,1.8,0.46,1.5,0.3,0);
  b.cyl(IRON,2.6,3.4,-1,0.04,0.05,6.8,8);},
 vetsplaza:function(b,s){b.cyl(0x9a6a52,0,0.08,0,7,7.3,0.16,24);
  b.box(GRN,0,1.6,-2.5,3.4,3.2,0.8); /* black granite + eagle mass */
  b.box(0xd8b13c,0,3.45,-2.5,1.5,0.35,0.5);b.sph(0xd8b13c,0,3.75,-2.5,0.3,0.8);
  b.sign(s,0,2.2,-2.05,3.2,0.4,0,'#f4ecd8','#22242a');
  [-4.2,-2.8,2.8,4.2].forEach(function(x){b.box(GR,x,1.1,-2.5,1.1,2.2,0.5);});
  b.cyl(IRON,0,4.5,2.5,0.05,0.06,9,8);
  b.box(0x8a2f2c,0.85,8.2,2.5,1.7,0.95,0.05);b.box(0x2c3a6e,0.42,8.45,2.54,0.85,0.5,0.05);},
 watertower:function(b,s){b.cyl(GRD,0,11,0,1.1,1.5,22,14);
  b.sph(0xbfd4de,0,26,0,6.2,0.82);b.cyl(0x9fc0d0,0,21.6,0,4.6,2.2,2.4,16);
  b.sign(s,0,26.5,6.05,8.5,1.5,0,'#24313a','#bfd4de');},
 worker:function(b,s){base(b,2.6);b.box(GRD,0,0.85,0,1.5,1.5,1.5); /* 5ft granite */
  b.box(0x555b61,0,0.9,0.79,1.2,1.1,0.07);
  figure(b,0,0,BZ,'hard',1.6);
  b.sign(s,0,0.9,0.85,2.2,0.34,0);
},
 yank:function(b,s){base(b,2.4);b.box(GR,0,0.8,0,1.7,1.4,1.7);
  b.box(GRD,0,1.65,0,2.0,0.3,2.0);figure(b,0,0,0x6e5a33,'helmet',1.8);
  b.cyl(IRON,0.55,1.6,0.3,0.035,0.035,1.9,7); /* rifle */
  b.sign(s,0,0.85,0.9,2.0,0.32,0);},
 boulder:function(b,s){b.sph(0x8b8578,0,0.75,0,1.15,0.78);
  b.sph(0x9a9284,0.7,0.45,0.4,0.6,0.8);b.box(BZ,0,0.85,1.02,0.95,0.65,0.08,0,-0.25);
  b.sign(s,0,0.88,1.1,1.3,0.28,0);},
 petroglyph:function(b){b.sph(0x8b8578,0,1.0,0,1.6,0.85);
  b.box(0x5a5348,-0.5,1.25,1.32,0.7,0.5,0.1,0.4); /* carved eagle mass */
  b.box(0x5a5348,0.55,0.9,1.4,0.5,0.35,0.1,-0.3);},
 capstan:function(b){b.cyl(IRON,0,0.55,0,0.55,0.75,1.1,14);
  b.cyl(0x555b61,0,1.18,0,0.7,0.55,0.22,14);
  for(var i=0;i<6;i++){var a=i/6*6.283;
   b.box(IRON,Math.cos(a)*0.95,0.95,Math.sin(a)*0.95,0.85,0.09,0.09,-a);}},
 anchor:function(b,s){base(b,1.8);b.box(GRD,0,0.4,0,1.6,0.65,1.0);
  b.cyl(IRON,0,1.9,0,0.11,0.13,2.6,10); /* shank */
  b.cyl(IRON,0,3.0,0,0.07,0.07,1.7,8,0,0,Math.PI/2); /* stock */
  b.cyl(IRON,0,0.85,0,0.07,0.07,2.0,8,0,0,Math.PI/2); /* arms */
  [-1,1].forEach(function(d){b.box(IRON,d*1.05,1.05,0,0.55,0.7,0.12,0,0,d*0.6);});
  b.cyl(IRON,0,3.35,0,0.3,0.3,0.1,14,0,Math.PI/2); /* ring */
  b.sign(s,0,0.45,0.55,1.9,0.3,0);},
 tank:function(b,s){b.box(0x4a5240,0,1.15,0,7.6,1.5,3.1); /* hull */
  b.box(0x555f48,-0.4,2.15,0,3.4,0.75,2.5); /* turret deck */
  b.cyl(0x4a5240,-0.5,2.75,0,1.05,1.25,0.85,14); /* turret */
  b.cyl(0x3f4738,2.9,2.85,0,0.09,0.12,4.6,10,0,0,Math.PI/2-0.06); /* 76mm */
  [-1.75,1.75].forEach(function(z){b.box(0x33382c,0,0.62,z,8.0,1.15,0.65);
   for(var i=0;i<6;i++)b.cyl(0x424a3a,-3.2+i*1.3,0.62,z+(z>0?0.36:-0.36),
    0.42,0.42,0.1,12,0,Math.PI/2);});
  b.sign(s,0,1.2,1.6,2.4,0.45,0,'#f4ecd8','#33382c');},
 tablets:function(b,s){b.box(0x8a4a3a,0,1.9,-0.3,7,3.8,0.5); /* legion wall */
  for(var i=0;i<4;i++){b.box(BZ,-2.55+i*1.7,1.9,0.02,1.35,2.3,0.1);}
  b.sign(s,0,3.35,0.05,4.6,0.45,0);},
 plaque:function(b,s){base(b,1.4);b.box(GRD,0,0.9,0,0.8,1.7,0.5);
  b.box(BZ,0,1.25,0.3,1.15,0.85,0.09);b.sign(s,0,1.28,0.37,1.5,0.3,0);},
 chemvalley:function(b,s){base(b,4.5);
  /* steel outline figure framing fragmented family */
  b.box(0x6e747c,-2.2,3.4,0,0.22,6.8,0.22);b.box(0x6e747c,2.2,3.4,0,0.22,6.8,0.22);
  b.box(0x6e747c,0,6.85,0,4.6,0.22,0.22);
  b.sph(0x8a929c,0,5.6,0,0.55,1.1);
  figure(b,-0.7,0.5,0x7a828c);figure(b,0.55,0.7,0x9aa2ac);
  b.sph(0x8a929c,1.35,1.05,0.6,0.3,1.1);b.box(0x8a929c,1.35,0.5,0.6,0.4,0.8,0.25);
  b.sign(s,0,0.55,2.2,4.4,0.42,0);},
 footsteps:function(b,s){for(var i=0;i<10;i++){
  b.box([0xc9b8a8,0xb8c4c9,0xd8c9b8][i%3],-9+i*2,0.09,Math.sin(i*1.3)*1.2,
   1.5,0.18,1.0,i*0.2);}
  b.sign(s,-9,0.75,2.2,2.6,0.4,0.3);},
 steles:function(b,s){base(b,3);[-1.7,0,1.7].forEach(function(x,i){
  b.box(i===1?GRD:GR,x,(i===1?2.3:1.9),0,1.25,i===1?4.6:3.8,0.55);});
  b.box(GRD,0,0.35,0.8,5.4,0.7,1.2);b.sign(s,0,3.1,0.32,2.6,0.4,0);},
 legacy:function(b,s){b.box(0x8a5a3c,0,1.7,0,3.2,3.4,3.2,0.5);
  b.box(0x9a6a48,0,1.7,0,2.2,2.4,3.35,0.5);
  for(var i=0;i<7;i++)b.cyl(0xe8e2d4,-6+i*2,1.8,-3.5,0.09,0.13,3.6,7);
  b.sign(s,0,1.8,1.95,3.6,0.42,0.5,'#f4ecd8','#6e452c');},
 rangelight:function(b){b.cyl(0xf2efe6,0,4.75,0,0.85,1.25,9.5,16);
  b.cyl(0x3a3f44,0,9.8,0,0.95,0.95,0.7,14);
  b.cyl(0xc0392b,0,10.35,0,0.4,0.55,0.55,12,0,0,0,0x661111);
  b.box(0xd97a2e,0,6.8,1.05,1.5,2.2,0.12); /* orange daymark */
  b.box(0x22242a,0,6.8,1.13,1.5,0.35,0.06);},
 bell:function(b,s){base(b,2);[-1.1,1.1].forEach(function(x){
  b.box(GRD,x,1.7,0,0.45,3.4,0.6);});b.box(GRD,0,3.55,0,3.0,0.45,0.7);
  b.cyl(BZ,0,2.35,0,0.32,0.72,1.25,16);b.sph(BZ,0,3.05,0,0.36,0.8);
  b.sign(s,0,0.75,0.75,2.2,0.34,0);},
 cairn:function(b,s){base(b,2.6);
  for(var i=0;i<5;i++)b.cyl([0x8b8578,0x9a9284,0x7d7668][i%3],0,0.45+i*0.68,0,
   1.55-i*0.24,1.75-i*0.24,0.7,9);
  b.box(BZ,0,1.5,1.35,1.1,0.8,0.09);b.sign(s,0,1.52,1.42,1.7,0.32,0);
  b.cyl(IRON,3,3.4,-1,0.04,0.05,6.8,8);},
 boundary:function(b){b.box(GR,0,0.75,0,0.55,1.5,0.55);
  b.cyl(GRD,0,1.65,0,0.05,0.4,0.35,4);},
 homage:function(b){for(var i=0;i<7;i++){var a=i/7*6.283;
  b.box(0x8a5a3c,Math.cos(a)*4.2,2.6,Math.sin(a)*4.2,0.7,5.2,0.7,-a);}
  for(var j=0;j<3;j++){var a2=j/3*6.283+0.4;
  b.box(0x9a6a48,Math.cos(a2)*4.2,5.45,Math.sin(a2)*4.2,3.6,0.55,0.8,-a2+1.57);}},
 sign9:function(b){b.box(0x8a929c,0,2.6,0,0.35,5.2,1.6,0.4);
  b.box(0x6e747c,0.8,3.6,0,0.3,3.2,1.2,-0.3);
  b.cyl(0x9aa2ac,-0.7,1.2,0,0.5,0.5,2.4,12);},
 overlook:function(b,s){b.cyl(0xc9b489,0,0.1,0,5,5.4,0.2,18); /* gravel lot */
  b.box(WD,0,0.75,3.6,4.6,0.14,0.5); /* rail */
  [-2.1,0,2.1].forEach(function(x){b.box(WD,x,0.45,3.6,0.16,0.9,0.16);});
  b.box(WD,-3.6,1.15,-1,0.18,2.3,0.18);b.box(WD,-2.2,1.15,-1,0.18,2.3,0.18);
  b.box(0x2e4a34,-2.9,1.75,-1,1.9,1.0,0.12);
  b.sign(s,-2.9,1.78,-0.92,1.85,0.5,0,'#f4ecd8','#2e4a34');
  b.box(WD,2.8,0.55,1.5,1.9,0.14,0.55); /* bench */
  b.box(WD,2.8,0.95,1.78,1.9,0.5,0.1);},
 dnr:function(b,s){b.box(0xc9b489,0,0.1,2,16,0.2,9); /* parking */
  b.box(0x8a6a48,0,1.9,-3.5,11,3.8,5.5); /* field office mass */
  b.box(0x4a3a2c,0,4.15,-3.5,12,0.5,6.6);
  for(var i=0;i<5;i++)b.box(0x9fc4d4,-4+i*2,2.1,-0.7,1.2,1.3,0.1,0,0,0,0x223038);
  b.box(WD,-7.5,1.3,1.5,0.2,2.6,0.2);b.box(WD,-4.5,1.3,1.5,0.2,2.6,0.2);
  b.box(0x2e4a34,-6,1.9,1.5,3.6,1.3,0.14);
  b.sign(s,-6,1.93,1.6,3.55,0.62,0,'#f4ecd8','#2e4a34');},
 fdr1962:function(b,s){ /* SDS convention, FDR Camp, June 1962 only.
   Log bunkhouses + dining hall documented form; layout estimated. */
  var LOG=0x7a5c3e,LOGD=0x5f4630,ROOF=0x4a3a2c;
  function cabin(x,z,ry){var c=Math.cos(ry),sn=Math.sin(ry);
   function L(dx,dz){return[x+dx*c-dz*sn,z+dx*sn+dz*c];}
   var p=L(0,0);b.box(LOG,p[0],1.5,p[1],7,3,4.6,ry);
   for(var i=0;i<5;i++){var q=L(0,-2.3+i*0.02);
    b.box(LOGD,p[0],0.45+i*0.58,p[1],7.15,0.16,4.75,ry);}
   b.box(ROOF,p[0],3.45,p[1],7.8,0.28,3.1,ry,0.5);
   b.box(ROOF,p[0],3.45,p[1],7.8,0.28,3.1,ry,-0.5);
   var d=L(0,2.36);b.box(0x3c2c1e,d[0],1.15,d[1],1.0,2.3,0.12,ry);
   [-2.2,2.2].forEach(function(dx){var w=L(dx,2.36);
    b.box(0xd8e4e8,w[0],1.8,w[1],1.1,1.0,0.1,ry,0,0,0x2a3438);});}
  cabin(-14,-9,0.25);cabin(-5,-12,0.1);cabin(5,-12,-0.1);
  cabin(14,-9,-0.25);cabin(-16,3,1.35);cabin(16,3,-1.35);
  /* dining hall, centre */
  b.box(LOG,0,2.1,-1,15,4.2,8);
  b.box(ROOF,0,4.85,-1,16.2,0.3,5.2,0,0.42);
  b.box(ROOF,0,4.85,-1,16.2,0.3,5.2,0,-0.42);
  for(var wi=-3;wi<=3;wi++)b.box(0xe8e0c0,wi*2,2.5,3.06,1.3,1.5,0.1,0,0,0,0x4a4028);
  b.box(0x3c2c1e,0,1.3,3.06,1.6,2.6,0.12);
  b.box(WD,-4.5,1.5,10,0.22,3,0.22);b.box(WD,-0.5,1.5,10,0.22,3,0.22);
  b.box(0x2e4a34,-2.5,2.35,10,4.6,1.15,0.14);
  b.sign(s,-2.5,2.38,10.1,4.5,0.72,0,'#f4ecd8','#2e4a34');
  b.cyl(IRON,7,4.2,9,0.045,0.055,8.4,8); /* flagpole */
  b.box(0x8a2f2c,7.85,7.75,9,1.7,0.95,0.05);
  b.box(0x2c3a6e,7.42,8.0,9.04,0.85,0.5,0.05);
  /* picnic tables + delegate figures (representative of ~60) */
  [[-9,7],[9,7],[-11,12],[11,12]].forEach(function(t){
   b.box(WD,t[0],0.78,t[1],2.2,0.12,1.1);
   b.box(WD,t[0],0.45,t[1]-0.85,2.2,0.1,0.35);
   b.box(WD,t[0],0.45,t[1]+0.85,2.2,0.1,0.35);});
  var cols=[0x8a94a2,0xb8b0a0,0x6e7a8a,0xa08a6e,0x7a8a7a,0xc0b8a8,
   0x5a6a7a,0x9a7a6a];
  for(var fi=0;fi<28;fi++){var a=fi/28*6.283+((fi*37)%10)*0.05;
   var r=6.5+(fi%3)*2.6;
   figure(b,Math.cos(a)*r,5.5+Math.sin(a)*r*0.55,cols[fi%8],null,0);}},
 markerMI:function(b,s){marker(b,s,0x1e4a34,'#e8c85a');},
 markerON:function(b,s){marker(b,s,0x243a5e,'#f4ecd8');},
 marker:function(b,s){marker(b,s,0x3a3428,'#e8dcc0');}
};
function marker(b,s,bg,fg){
 b.cyl(IRON,0,0.75,0,0.05,0.06,1.5,8);
 b.box(bg,0,1.85,0,1.25,1.05,0.09);
 b.box(0xd8b13c,0,2.42,0,1.3,0.09,0.12);
 b.sign(s,0,1.9,0.07,1.22,0.62,0,fg,'#'+bg.toString(16).padStart(6,'0'));}
var PLACEMENT=[{"name": "Riverlawn Cemetery military monument, Marysville", "x": -2609, "z": 9110, "yearFrom": 1947, "yearTo": null, "form": "monument", "sign": "MARYSVILLE WAR DEAD", "confidence": "documented year, estimated position"}, {"name": "Marysville Veterans Memorial", "x": -1631, "z": 10554, "yearFrom": 1980, "yearTo": null, "form": "vetsplaza", "sign": "IN THIS PLACE OF HONOR", "confidence": "documented form, year estimated"}, {"name": "Marysville water tower", "x": -3262, "z": 9998, "yearFrom": 1960, "yearTo": null, "form": "watertower", "sign": "MARYSVILLE", "confidence": "documented form, year/coords estimated"}, {"name": "1971 Water Tunnel Explosion Memorial, Fort Gratiot County Park", "x": -1626, "z": -9130, "yearFrom": 2006, "yearTo": null, "form": "worker", "sign": "1971 WATER TUNNEL EXPLOSION", "confidence": "documented"}, {"name": "Spirit of the Fighting Yank, Lakeside Cemetery", "x": 1160, "z": -2697, "yearFrom": 1949, "yearTo": null, "form": "yank", "sign": "SPIRIT OF THE FIGHTING YANK", "confidence": "documented; 1991 bronze copy"}, {"name": "Civil War Memorial boulder, Water Street", "x": 1959, "z": 2746, "yearFrom": 1910, "yearTo": null, "form": "boulder", "sign": "CIVIL WAR MEMORIAL", "confidence": "bracketed pre-1965"}, {"name": "Hammond American Legion Post 8 Memorial", "x": 2001, "z": 3037, "yearFrom": 1980, "yearTo": null, "form": "marker", "sign": "AMERICAN LEGION POST 8", "confidence": "bracketed year"}, {"name": "Admiralty Anchor, Port Huron Yacht Club", "x": 2292, "z": 2735, "yearFrom": 2017, "yearTo": null, "form": "anchor", "sign": "PORT HURON YACHT CLUB", "confidence": "documented object, bracketed install"}, {"name": "River Walk petroglyph boulder", "x": 2039, "z": 1666, "yearFrom": 2014, "yearTo": null, "form": "petroglyph", "sign": "", "confidence": "bracketed"}, {"name": "River Walk capstan", "x": 2014, "z": 1633, "yearFrom": 2014, "yearTo": null, "form": "capstan", "sign": "", "confidence": "bracketed"}, {"name": "Calamity Sherman tank memorial, Legion Branch 62 Sarnia", "x": 3523, "z": 2691, "yearFrom": 1970, "yearTo": null, "form": "tank", "sign": "CALAMITY", "confidence": "documented"}, {"name": "Original Sarnia Cenotaph bronze tablets, Legion 62", "x": 3515, "z": 2681, "yearFrom": 1955, "yearTo": null, "form": "tablets", "sign": "LEST WE FORGET", "confidence": "documented"}, {"name": "Nixon anchor Navy memorial, Centennial Park Sarnia", "x": 3653, "z": 2168, "yearFrom": 1997, "yearTo": null, "form": "anchor", "sign": "NAVY AND MERCHANT NAVY", "confidence": "documented"}, {"name": "I.O.D.E. Memorial Plaque, Veterans Park Sarnia", "x": 3506, "z": 3333, "yearFrom": 1928, "yearTo": null, "form": "plaque", "sign": "I.O.D.E. MEMORIAL", "confidence": "documented"}, {"name": "Victims of Chemical Valley Memorial, Centennial Park", "x": 3425, "z": 2000, "yearFrom": 2000, "yearTo": null, "form": "chemvalley", "sign": "VICTIMS OF CHEMICAL VALLEY", "confidence": "documented"}, {"name": "The Children's Memorial, Centennial Park", "x": 3441, "z": 1977, "yearFrom": 2020, "yearTo": null, "form": "plaque", "sign": "THE CHILDREN'S MEMORIAL", "confidence": "bracketed"}, {"name": "Footsteps Tribute to Courage, Centennial Park", "x": 3262, "z": 1666, "yearFrom": 2012, "yearTo": null, "form": "footsteps", "sign": "FOOTSTEPS", "confidence": "bracketed year"}, {"name": "Aamjiwnaang First Nation Cenotaph", "x": 2707, "z": 7151, "yearFrom": 1950, "yearTo": null, "form": "steles", "sign": "OUR GLORIOUS VETERANS", "confidence": "documented form, year estimated"}, {"name": "Lambton College Legacy Project, Point Lands", "x": 3099, "z": 1777, "yearFrom": 2017, "yearTo": null, "form": "legacy", "sign": "STRENGTH DIVERSITY SUCCESS", "confidence": "documented"}, {"name": "Point Edward Range Front Light", "x": 2738, "z": -287, "yearFrom": 1959, "yearTo": null, "form": "rangelight", "sign": "", "confidence": "documented; range lights from 1903"}, {"name": "Memorial Bell, Point Edward", "x": 2993, "z": 425, "yearFrom": 1946, "yearTo": null, "form": "bell", "sign": "MEMORIAL BELL", "confidence": "bracketed year"}, {"name": "Robert Earl Campbell marker, Point Edward", "x": 2251, "z": 334, "yearFrom": 1973, "yearTo": null, "form": "marker", "sign": "ROBERT EARL CAMPBELL", "confidence": "documented"}, {"name": "Corunna Cenotaph", "x": 1005, "z": 12027, "yearFrom": 1948, "yearTo": null, "form": "cairn", "sign": "CORUNNA CENOTAPH", "confidence": "documented"}, {"name": "Guthrie Park plaque, St Clair Township", "x": -627, "z": 10908, "yearFrom": 1980, "yearTo": null, "form": "marker", "sign": "GUTHRIE PARK", "confidence": "documented existence, year estimated"}, {"name": "International Boundary Marker 1, Froomefield", "x": -609, "z": 10561, "yearFrom": 1925, "yearTo": null, "form": "boundary", "sign": "", "confidence": "documented existence, form/year estimated"}, {"name": "Homage sculpture, Lambton College (destroyed 2005)", "x": 10193, "z": 2444, "yearFrom": 1975, "yearTo": 2005, "form": "homage", "sign": "", "confidence": "documented"}, {"name": "Sign No. 9 sculpture, Lambton College (lost)", "x": 10152, "z": 2388, "yearFrom": 1972, "yearTo": 2025, "form": "sign9", "sign": "", "confidence": "documented, removal bracketed"}, {"name": "Beards Hills Overlook, Port Huron State Game Area", "x": -11628, "z": -5832, "yearFrom": 1940, "yearTo": null, "form": "overlook", "sign": "BEARDS HILLS", "confidence": "documented place; overlook position estimated"}, {"name": "Port Huron State Game Area headquarters, 6181 Lapeer Rd", "x": -11624, "z": -5595, "yearFrom": 1940, "yearTo": null, "form": "dnr", "sign": "PORT HURON STATE GAME AREA", "confidence": "documented address"}, {"name": "Michigan marker: Port Huron to Mackinac Race", "x": 2237, "z": 2726, "yearFrom": 2015, "yearTo": null, "form": "markerMI", "sign": "PORT HURON TO MACKINAC RACE", "confidence": "documented marker; year documented"}, {"name": "Michigan marker: Trinity Lutheran Church", "x": 1403, "z": 3623, "yearFrom": 1999, "yearTo": null, "form": "markerMI", "sign": "TRINITY LUTHERAN CHURCH", "confidence": "documented marker; year documented"}, {"name": "Michigan marker: First International Tunnel", "x": 617, "z": 4396, "yearFrom": 1962, "yearTo": null, "form": "markerMI", "sign": "FIRST INTERNATIONAL TUNNEL", "confidence": "documented marker; year documented"}, {"name": "Michigan marker: Davidson House", "x": 2042, "z": 3749, "yearFrom": 1973, "yearTo": null, "form": "markerMI", "sign": "DAVIDSON HOUSE", "confidence": "documented marker; year documented"}, {"name": "Michigan marker: Huron Lightship", "x": 1884, "z": 1172, "yearFrom": 1973, "yearTo": null, "form": "markerMI", "sign": "HURON LIGHTSHIP", "confidence": "documented marker; year documented"}, {"name": "Michigan marker: Harrington Hotel", "x": 2106, "z": 3086, "yearFrom": 2005, "yearTo": null, "form": "markerMI", "sign": "HARRINGTON HOTEL", "confidence": "documented marker; year documented"}, {"name": "Michigan marker: E. C. Williams House", "x": 1209, "z": -143, "yearFrom": 1994, "yearTo": null, "form": "markerMI", "sign": "E. C. WILLIAMS HOUSE", "confidence": "documented marker; year documented"}, {"name": "Michigan marker: Fort Gratiot Light", "x": 2149, "z": -634, "yearFrom": 1971, "yearTo": null, "form": "markerMI", "sign": "FORT GRATIOT LIGHT", "confidence": "documented marker; year documented"}, {"name": "Michigan marker: Port Huron High School", "x": 1835, "z": 2407, "yearFrom": 1990, "yearTo": null, "form": "markerMI", "sign": "PORT HURON HIGH SCHOOL", "confidence": "documented marker; year documented"}, {"name": "Michigan marker: St John's United Church of Christ", "x": 1823, "z": 2944, "yearFrom": 2024, "yearTo": null, "form": "markerMI", "sign": "ST JOHN'S UNITED CHURCH OF CHRIST", "confidence": "documented marker; year documented"}, {"name": "Michigan marker: Port Huron Public Library", "x": 1946, "z": 3083, "yearFrom": 2006, "yearTo": null, "form": "markerMI", "sign": "PORT HURON PUBLIC LIBRARY", "confidence": "documented marker; year documented"}, {"name": "Michigan marker: Tom Edison at Grand Trunk", "x": 1946, "z": 147, "yearFrom": 1967, "yearTo": null, "form": "markerMI", "sign": "TOM EDISON AT GRAND TRUNK", "confidence": "documented marker; year documented"}, {"name": "Michigan marker: Shiloh Baptist Church", "x": -545, "z": 5771, "yearFrom": 2006, "yearTo": null, "form": "markerMI", "sign": "SHILOH BAPTIST CHURCH", "confidence": "documented marker; year documented"}, {"name": "Michigan marker: Methodist Episcopal Church", "x": 1744, "z": -186, "yearFrom": 1995, "yearTo": null, "form": "markerMI", "sign": "METHODIST EPISCOPAL CHURCH", "confidence": "documented marker; year documented"}, {"name": "Michigan marker: Fort St Joseph", "x": 1990, "z": -58, "yearFrom": 1957, "yearTo": null, "form": "markerMI", "sign": "FORT ST JOSEPH", "confidence": "documented marker; year documented"}, {"name": "Michigan marker: Lake Huron Water Supply Tunnel", "x": -1632, "z": -9125, "yearFrom": 2011, "yearTo": null, "form": "markerMI", "sign": "LAKE HURON WATER SUPPLY TUNNEL", "confidence": "documented marker; year documented"}, {"name": "Michigan marker: C. H. Wills and Company, Marysville", "x": -1223, "z": 9998, "yearFrom": 1983, "yearTo": null, "form": "markerMI", "sign": "C. H. WILLS AND COMPANY, MARYSVILLE", "confidence": "documented marker; year documented"}, {"name": "Port Huron Statement convention, FDR Camp (SDS, June 1962)", "x": -4077, "z": -13331, "yearFrom": 1962, "yearTo": 1963, "form": "fdr1962", "sign": "FDR CAMP - UAW RETREAT", "confidence": "documented event/site; camp layout estimated"}, {"name": "Michigan marker: The Port Huron Statement, Lakeport", "x": -4077, "z": -13331, "yearFrom": 2025, "yearTo": null, "form": "markerMI", "sign": "THE PORT HURON STATEMENT, LAKEPORT", "confidence": "documented marker; year documented"}, {"name": "Ontario plaque: Founding of Point Edward", "x": 2986, "z": 192, "yearFrom": 1955, "yearTo": null, "form": "markerON", "sign": "FOUNDING OF POINT EDWARD", "confidence": "documented marker; year estimated"}, {"name": "Ontario plaque: Founding of Sarnia", "x": 3382, "z": 2753, "yearFrom": 1955, "yearTo": null, "form": "markerON", "sign": "FOUNDING OF SARNIA", "confidence": "documented marker; year estimated"}, {"name": "Ontario plaque: Mackenzie House and Family", "x": 3679, "z": 2542, "yearFrom": 1955, "yearTo": null, "form": "markerON", "sign": "MACKENZIE HOUSE AND FAMILY", "confidence": "documented marker; year estimated"}, {"name": "Ontario plaque: Ontario's Oil Refining Industry", "x": 2870, "z": 4997, "yearFrom": 1955, "yearTo": null, "form": "markerON", "sign": "ONTARIO'S OIL REFINING INDUSTRY", "confidence": "documented marker; year estimated"}, {"name": "Ontario plaque: Pauline McGibbon", "x": 3958, "z": 2936, "yearFrom": 2005, "yearTo": null, "form": "markerON", "sign": "PAULINE MCGIBBON", "confidence": "documented marker; year estimated"}, {"name": "Ontario plaque: St Clair Tunnel", "x": 3245, "z": 4710, "yearFrom": 1955, "yearTo": null, "form": "markerON", "sign": "ST CLAIR TUNNEL", "confidence": "documented marker; year estimated"}, {"name": "Ontario plaque: Voyage of the Griffon 1679", "x": 2297, "z": 186, "yearFrom": 1955, "yearTo": null, "form": "markerON", "sign": "VOYAGE OF THE GRIFFON 1679", "confidence": "documented marker; year estimated"}, {"name": "Ontario plaque: Froome and Field Talfourd", "x": -534, "z": 10006, "yearFrom": 1960, "yearTo": null, "form": "markerON", "sign": "FROOME AND FIELD TALFOURD", "confidence": "documented marker; year estimated"}, {"name": "Froomefield Pioneer Cemetery marker", "x": -523, "z": 10012, "yearFrom": 1980, "yearTo": null, "form": "markerON", "sign": "FROOMEFIELD PIONEER CEMETERY MARKER", "confidence": "documented marker; year estimated"}, {"name": "Marker: What Lies Beneath, Fort Gratiot County Park", "x": -1602, "z": -9117, "yearFrom": 2011, "yearTo": null, "form": "markerMI", "sign": "WHAT LIES BENEATH, FORT GRATIOT COUNTY PARK", "confidence": "documented marker; year documented"}, {"name": "Marker: Bina M. West, Road to the 19th Amendment", "x": 2074, "z": 3381, "yearFrom": 2020, "yearTo": null, "form": "markerMI", "sign": "BINA M. WEST, ROAD TO THE 19TH AMENDMENT", "confidence": "documented marker; year documented"}, {"name": "Marker: Woman's Benefit Association", "x": 2082, "z": 3358, "yearFrom": 1992, "yearTo": null, "form": "markerMI", "sign": "WOMAN'S BENEFIT ASSOCIATION", "confidence": "documented marker; year documented"}, {"name": "Marker: Woman's Life Insurance Society Centennial", "x": 2074, "z": 3345, "yearFrom": 1992, "yearTo": null, "form": "markerMI", "sign": "WOMAN'S LIFE INSURANCE SOCIETY CENTENNIAL", "confidence": "documented marker; year documented"}];
function build(rec,year){
 if(year<rec.yearFrom||(rec.yearTo&&year>=rec.yearTo))return null;
 var g=new THREE.Group();g.name='landmark-'+rec.form;
 var b=new Batch();(FORMS[rec.form]||FORMS.marker)(b,rec.sign);
 g.userData={name:rec.name,confidence:rec.confidence,tris:b.build(g)};
 return g;}
global.PHTMLandmarks={placement:PLACEMENT,build:build,forms:Object.keys(FORMS),
 inventory:{majorNew:26,eraOnly:2,markers:31,beardsHills:2,
  genericRemaining:'Rainbow Park three sculptures (forms unresolved, '+
   'kept generic-labelled); Tier-C interpretive panels/honour rolls '+
   'listed not modelled; Jeddo/Wadhams/Clyde/Ruby/Kimball/Smiths '+
   'Creek no confirmed permanent memorial (negative finding)'}};
})(typeof window!=='undefined'?window:globalThis);
