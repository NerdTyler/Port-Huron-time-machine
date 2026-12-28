/* Port Huron Time Machine — historic Victorian homes (the maintainer
 * 2026-12-26: unique custom Victorian homes modeled from pictures /
 * Street View). Browser look-notes, exterior street-visible only:
 * private homes, interiors GAP (never invented) except Lawrence
 * House public gallery generic (existing building-interiors).
 * Notes: ../research-victorian-homes.md. Original geometry. */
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
 seg=seg||12;var b=this.bucket(c,e),m=rotMat(rx,ry,rz),cc=[x,y,z],i,a0,a1,am;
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
 if(this.veg){var vg=new THREE.Group();vg.name='vegetation';
  tris+=this.veg.build(vg);g.add(vg);
  if(window.PHTMVegetation)PHTMVegetation.register(vg);}
 return tris;};

function tree(B,x,z,type,s){s=s||1;
 B=B.veg||(B.veg=new Batch()); /* vegetation toggle */
 B.cyl(0x5c4430,x,1.9*s,z,0.18*s,0.26*s,3.8*s,7);
 if(type==='evergreen'){B.cyl(0x2e5a3c,x,3.8*s,z,0.25*s,1.8*s,3.8*s,9);
  B.cyl(0x356646,x,5.8*s,z,0.08*s,1.2*s,3.2*s,9);}
 else{var c1=type==='maple'?0x9e4a34:type==='oak'?0x4a6e3c:0x557a44;
  B.sph(c1,x,5.4*s,z,(type==='oak'?2.6:2.1)*s,1.05);
  B.sph(type==='maple'?0xb85a3a:0x5d8448,x+1.1*s,4.5*s,z+0.4*s,1.4*s,1);}}
/* iron fence run along local X at z, with gate gap at gx */
function fence(B,x0,x1,z,gx){var i;
 B.box(0x22242a,(x0+x1)/2,1.05,z,x1-x0,0.07,0.07);
 B.box(0x22242a,(x0+x1)/2,0.45,z,x1-x0,0.05,0.05);
 for(i=x0;i<=x1;i+=0.55){if(gx!==undefined&&Math.abs(i-gx)<0.8)continue;
  B.box(0x22242a,i,0.6,z,0.05,1.2,0.05);
  B.cyl(0x22242a,i,1.28,z,0.01,0.06,0.18,5);}}
function fenceZ(B,x,z0,z1){var i;
 B.box(0x22242a,x,1.05,(z0+z1)/2,0.07,0.07,z1-z0);
 for(i=z0;i<=z1;i+=0.55){B.box(0x22242a,x,0.6,i,0.05,1.2,0.05);
  B.cyl(0x22242a,x,1.28,i,0.01,0.06,0.18,5);}}
function win(B,x,y,z,w,h,trim,glass,ry){
 B.box(trim,x,y,z,w+0.28,h+0.28,0.14,ry||0);
 B.box(glass||0x9fc4d4,x,y,z+((ry||0)?0:0.06),w,h,0.16,ry||0,0,0,0x1c2830);
 B.box(trim,x,y,z+((ry||0)?0:0.1),0.09,h,0.1,ry||0);
 B.box(trim,x,y+0.1,z+((ry||0)?0:0.1),w,0.09,0.1,ry||0);}
/* spindle porch: deck, turned posts, spindle frieze, hip roof */
function porch(B,r,x,z,w,d,wrap){
 var trim=r.trim,acc=r.accent;
 B.box(0x8a7a68,x,0.35,z,w,0.7,d);
 B.box(r.roof,x,3.55,z,w+0.5,0.24,d+0.5,0,0.10);
 var px=[x-w/2+0.35,x+w/2-0.35],i;
 if(w>7)px.push(x);
 px.forEach(function(p){
  B.cyl(trim,p,2.0,z+d/2-0.35,0.11,0.14,3.3,8);
  B.sph(acc,p,2.5,z+d/2-0.35,0.19,1);});
 for(i=x-w/2+0.5;i<x+w/2-0.4;i+=0.42)
  B.cyl(acc,i,3.18,z+d/2-0.35,0.035,0.035,0.5,5); /* spindle frieze */
 B.box(trim,x,1.05,z+d/2-0.35,w-0.6,0.09,0.09);
 for(i=x-w/2+0.5;i<x+w/2-0.4;i+=0.5)
  B.cyl(trim,i,0.72,z+d/2-0.35,0.04,0.04,0.62,5);
 if(wrap){ /* return along +X side */
  B.box(0x8a7a68,x+w/2+1.1,0.35,z-d/2+1.1,2.2,0.7,d+2.2);
  B.box(r.roof,x+w/2+1.1,3.55,z-d/2+1.1,2.7,0.24,d+2.7,0,0,-0.10);
  [z-d+0.4,z-0.2].forEach(function(pz){
   B.cyl(trim,x+w/2+2.0,2.0,pz,0.11,0.14,3.3,8);});}}
function turret(B,r,x,z,rad,h,cap){
 B.cyl(r.wall,x,h/2,z,rad,rad*1.06,h,14);
 B.cyl(r.trim,x,h+0.15,z,rad*1.12,rad*1.12,0.3,14);
 B.cyl(cap||r.roof,x,h+rad*1.15,z,0.14,rad*1.28,rad*2.3,14);
 B.sph(r.accent,x,h+rad*2.35,z,0.22,1);
 B.cyl(r.accent,x,h+rad*2.8,z,0.02,0.05,0.9,6);
 [2.6,5.4,8.0].forEach(function(y){if(y<h-0.6)
  win(B,x,y,z+rad*0.98,0.85,1.7,r.trim,0xb85a3a);});}
function gable(B,r,x,y,z,w,h,ry){
 B.box(r.wall,x,y,z,w,h,0.4,ry||0);
 B.box(r.trim,x,y+h/2-0.3,z+((ry||0)?0:0.24),w*0.7,0.22,0.14,ry||0);
 /* sunburst / Eastlake gable ornament */
 for(var i=-2;i<=2;i++)
  B.box(r.accent,x+i*w*0.13,y+0.1,z+((ry||0)?0:0.26),0.12,h*0.62,0.1,ry||0,0,i*0.32);}

/* Records: coords from address index (front points); rot faces street.
 * from = built year where known, else estimated bracket labelled.
 * interior GAP private except lawrence (public gallery generic). */
var H=[
 {key:'castle',name:'Castle / Thomson House',addr:'1719 Military St',x:2028,z:3782,rot:90,hero:1,
  from:1890,fromEst:1,form:'stone-turret',wall:0x9a8d7a,trim:0xd8cdb4,accent:0x6e3a2e,roof:0x3f4448,
  w:13,d:15,h:9.5,lawn:1,trees:[[-9,10,'oak',1.2],[9,11,'maple',1.05],[-10,-4,'oak',1.1]]},
 {key:'jenkinson',name:'Jenkinson House',addr:'1820 Military St',x:2081,z:3902,rot:-90,hero:1,
  from:1895,fromEst:1,form:'painted-turret',wall:0x1f4d46,trim:0xf0e6cc,accent:0x6e2434,roof:0x3a3f44,
  w:12,d:14,h:9,porch:'wrap',trees:[[10,10,'oak',1.15],[-10,9,'maple',1]]},
 {key:'davidson',name:'Wilbur F. Davidson House',addr:'1707 Military St',x:2033,z:3757,rot:90,hero:1,
  from:1890,form:'eastlake',wall:0xf2efe4,trim:0xe8dcc0,accent:0x9e2f2c,accent2:0x2e4a7a,roof:0x4c4a46,
  w:12,d:14,h:9,porch:'front',trees:[[-9,10,'oak',1.1],[9,9,'generic',1]]},
 {key:'court-turret',name:'Court Street brick turret house (district template, estimated)',
  addr:'Court St, Olde Town (exact address GAP)',x:1620,z:3182,rot:180,hero:1,template:1,posEst:1,
  from:1892,fromEst:1,form:'brick-turret',wall:0x8a4a3a,trim:0xf0e6cc,accent:0x2e4a3c,roof:0x3f4448,
  w:11,d:13,h:9,porch:'front',fence:1,trees:[[8,9,'maple',1]]},
 {key:'lawrence',name:'Lawrence House',addr:'127 Christina St S, Sarnia',x:3379,z:3349,rot:90,hero:1,accentOnly:1,
  from:1892,form:'lawrence',wall:0x9a4a3c,trim:0xf0e6cc,accent:0x2e4a3c,roof:0x3f4448,
  w:15,d:20,h:10,porch:'veranda',interior:'public-generic',
  trees:[[-11,12,'oak',1.15],[11,11,'maple',1]]},
 {key:'qa-1229-7th',name:'Queen Anne house, 1229 7th St',addr:'1229 7th St',x:1824,z:3256,rot:90,
  from:1896,form:'queenanne',wall:0xc8b088,trim:0xf0e6cc,accent:0x7a4a2e,roof:0x5c4a3a,
  w:11,d:13,h:8.5,porch:'wrap',fence:1,trees:[[9,9,'oak',1.05]]},
 {key:'qa-1215-8th',name:'Victorian house, 1215 8th St',addr:'1215 8th St',x:1678,z:3214,rot:90,
  from:1894,fromEst:1,form:'queenanne',wall:0xb8c4c0,trim:0xf4ecd8,accent:0x9e2f2c,roof:0x4c4a46,
  w:10,d:12,h:8.5,porch:'front',fence:1,trees:[[-8,9,'maple',1]]},
 {key:'qa-1623-military',name:'Victorian house, 1623 Military St',addr:'1623 Military St',x:2034,z:3702,rot:90,
  from:1893,fromEst:1,form:'queenanne',wall:0xd8c49a,trim:0x2e4a3c,accent:0xb85a3a,roof:0x3f4448,
  w:11,d:13,h:9,porch:'wrap',trees:[[10,10,'oak',1.1],[-10,8,'generic',0.95]]},
 {key:'qa-1905-military',name:'Victorian house, 1905 Military St',addr:'1905 Military St',x:2029,z:3959,rot:90,
  from:1898,fromEst:1,form:'queenanne',wall:0xe0d4b8,trim:0x6e2434,accent:0x2e6e5a,roof:0x4c4a46,
  w:11,d:13,h:9,porch:'front',trees:[[-9,10,'oak',1.15]]},
 {key:'qa-1906-military',name:'Victorian house, 1906 Military St',addr:'1906 Military St',x:2081,z:3945,rot:-90,
  from:1898,fromEst:1,form:'queenanne',wall:0xc4a878,trim:0xf0e6cc,accent:0x2e4a7a,roof:0x3a3f44,
  w:11,d:13,h:9,porch:'wrap',trees:[[9,10,'maple',1.05]]},
 {key:'qa-831-court',name:'Victorian house, 831 Court St',addr:'831 Court St',x:1593,z:3142,rot:0,
  from:1891,fromEst:1,form:'queenanne',wall:0xd8b8a0,trim:0xf4ecd8,accent:0x2e6e5a,roof:0x5c4a3a,
  w:10,d:12,h:8.5,porch:'front',fence:1,trees:[[8,8,'generic',0.95]]},
 {key:'qa-819-court',name:'Victorian house, 819 Court St',addr:'819 Court St',x:1624,z:3143,rot:0,
  from:1891,fromEst:1,form:'queenanne',wall:0xa8b8a4,trim:0xf0e6cc,accent:0x9e2f2c,roof:0x4c4a46,
  w:10,d:12,h:8.5,porch:'front',fence:1,trees:[[-8,8,'oak',1]]},
 {key:'pinegrove-stone',name:'Pine Grove stone turret house (district template, estimated)',
  addr:'Pine Grove Ave (exact address GAP)',x:1481,z:919,rot:115,template:1,posEst:1,
  from:1894,fromEst:1,form:'stone-turret',wall:0xa89a82,trim:0xe8dcc0,accent:0x6e3a2e,roof:0x3f4448,
  w:12,d:14,h:9.5,lawn:1,trees:[[-10,10,'oak',1.2],[10,9,'evergreen',1]]}
];
/* James Davidson / Secory identity GAP — deliberately unlabelled,
 * no record placed under those names. */

function build(r,year){
 if(year<r.from)return null;
 var B=new Batch(),w=r.w,d=r.d,h=r.h;
 /* era paint: mid-century whitewash on painted stock, restoration
  * colours return late; stone/brick never painted (estimated). */
 var wall=r.wall,trim=r.trim,acc=r.accent;
 var painted=(r.form==='painted-turret'||r.form==='queenanne'||r.form==='eastlake');
 if(painted&&year>=1945&&year<1985){wall=0xece8dc;acc=0x8a8d84;}
 var rr={wall:wall,trim:trim,accent:acc,roof:r.roof};
 if(r.accentOnly){ /* Lawrence: accent over existing hero massing */
  turret(B,rr,w/2-1.6,d/2-1.6,2.5,h+1.5,r.roof);
  porch(B,rr,-1.5,d/2+1.6,w*0.72,3.2,false);
  B.sign('LAWRENCE HOUSE',0,4.6,d/2+3.4,9,0.9,0,'#f4ecd8','#3a2c24');
 }else{
  /* elevated lawn (Castle / Pine Grove) vs tight Olde Town lot */
  if(r.lawn){B.box(0x6a8a52,0,0.55,d/2+6,w+14,1.1,13);
   B.box(0xb8b2a4,0,0.35,d/2+9,2.2,0.5,7); /* steps/walk up */
   B.box(0xc9c0ac,0,0.12,d/2+13.5,2.2,0.16,3);}
  else{B.box(0x74945c,0,0.1,d/2+4.5,w+7,0.2,9);
   B.box(0xc9c0ac,-w/4,0.14,d/2+4.5,1.8,0.16,9);}
  var base=r.lawn?1.1:0.2;
  B.box(0x8a8074,0,base+0.5,0,w+0.5,1.0,d+0.5); /* stone foundation */
  B.box(wall,0,base+h/2,0,w,h,d);
  /* clapboard first storey / patterned shingle above (Queen Anne) */
  if(r.form==='queenanne'||r.form==='eastlake')
   B.box(acc,0,base+h*0.78,0,w+0.14,h*0.4,d+0.14);
  /* cross-gable roof massing */
  B.box(r.roof,0,base+h+1.5,0,w*0.78,0.3,d+1.2,0,0,0.72);
  B.box(r.roof,0,base+h+1.5,0,w*0.78,0.3,d+1.2,0,0,-0.72);
  B.box(r.roof,0,base+h+1.2,0,w+1.2,0.3,d*0.72,0,0.72);
  B.box(r.roof,0,base+h+1.2,0,w+1.2,0.3,d*0.72,0,-0.72);
  B.box(0x8a4a3a,w*0.28,base+h+2.6,-d*0.2,1.0,3.2,1.0); /* chimney */
  if(r.form==='eastlake'){ /* twin front gables, Eastlake sunburst */
   gable(B,rr,-w/4,base+h+0.9,d/2,w*0.44,2.6);
   gable(B,{wall:wall,trim:trim,accent:r.accent2||acc,roof:r.roof},
    w/4,base+h+0.9,d/2,w*0.44,2.6);
   win(B,-w/4,base+h+0.7,d/2+0.24,0.9,1.5,trim,0xb83a3a);
   win(B,w/4,base+h+0.7,d/2+0.24,0.9,1.5,trim,0x3a6ea8);}
  else gable(B,rr,0,base+h+0.9,d/2,w*0.52,2.8);
  if(r.form==='stone-turret'||r.form==='brick-turret'||r.form==='painted-turret')
   turret(B,rr,w/2-0.8,d/2-0.8,r.form==='stone-turret'?2.7:2.3,h+base+1.2,r.roof);
  /* facade windows, 2/2 Victorian sash, stained accent */
  [-w/4,w/4].forEach(function(x){
   win(B,x,base+2.5,d/2+0.08,1.25,2.3,trim);
   win(B,x,base+6.0,d/2+0.08,1.25,2.1,trim,0xc4a03a);});
  [-1,1].forEach(function(s){[-d/4,d/4].forEach(function(z){
   B.box(trim,s*(w/2+0.07),base+3.2,z,0.14,2.2,1.25);
   B.box(0x9fc4d4,s*(w/2+0.12),base+3.2,z,0.12,1.95,1.0,0,0,0,0x1c2830);
   B.box(trim,s*(w/2+0.07),base+6.4,z,0.14,2.0,1.25);
   B.box(0x9fc4d4,s*(w/2+0.12),base+6.4,z,0.12,1.75,1.0,0,0,0,0x1c2830);});});
  /* door with transom + sidelight */
  var dx=r.porch==='wrap'?-w/4:0;
  B.box(trim,dx,base+2.0,d/2+0.1,1.7,3.6,0.16);
  B.box(acc,dx,base+1.85,d/2+0.16,1.25,3.3,0.14);
  B.box(0xc4a03a,dx,base+3.75,d/2+0.16,1.25,0.45,0.12,0,0,0,0x443311);
  if(r.porch)porch(B,rr,0,d/2+1.7,w*0.92,3.4,r.porch==='wrap');
  else{ /* Castle: small entry porch only, NO wraparound */
   B.box(0x8a7a68,dx,base+0.3,d/2+1.2,3.6,0.6,2.4);
   B.box(r.roof,dx,base+3.9,d/2+1.2,4.0,0.24,2.8,0,0.12);
   [-1.5,1.5].forEach(function(o){
    B.cyl(0x9a8d7a,dx+o,base+2.0,d/2+2.1,0.32,0.38,3.4,9);});}
  if(r.fence)fence(B,-w/2-3,w/2+3,d/2+8.6,dx);
  if(r.template) /* district template label, estimated — no false name */
   B.sign('VICTORIAN DISTRICT TEMPLATE (EST.)',0,1.6,d/2+9.4,7.5,0.8,0,
    '#f4ecd8','#3a2c24');
 }
 (r.trees||[]).forEach(function(t){tree(B,t[0],t[1],t[2],t[3]);});
 var g=new THREE.Group();g.name='victorian-'+r.key;
 g.userData={name:r.name,addr:r.addr,hero:!!r.hero,template:!!r.template,
  posEst:!!r.posEst,fromEst:!!r.fromEst,interior:r.interior||'GAP-private',
  trees:(r.trees||[]).length,tris:B.build(g)};
 return g;}
/* District streetscapes: Military mansion row (deep setbacks, lawns,
 * mature trees) vs Olde Town tight porches + iron fences. */
var SEG=[
 {key:'military-mansion-row',name:'Military Street mansion row',x:2055,z:3820,rot:0,from:1885,
  kind:'mansion',len:340},
 {key:'olde-town-court',name:'Olde Town Court Street',x:1600,z:3162,rot:0,from:1885,
  kind:'oldetown',len:190}];
function buildSegment(s,year){
 if(year<s.from)return null;
 var B=new Batch(),i;
 if(s.kind==='mansion'){
  for(i=-s.len/2;i<s.len/2;i+=34){
   [-1,1].forEach(function(side){
    B.box(0x6a8a52,side*24,0.35,i,26,0.7,30); /* deep lawn */
    B.box(0xc9c0ac,side*17,0.12,i,12,0.14,2.0); /* walk */
    fenceZ(B,side*11.5,i-15,i+15);
    tree(B,side*15,i+9,(i/34)%2?'oak':'maple',1.15);
    tree(B,side*28,i-8,'oak',1.25);});}
 }else{
  for(i=-s.len/2;i<s.len/2;i+=24){
   [-1,1].forEach(function(side){
    B.box(0x74945c,side*13,0.1,i,12,0.2,21); /* tight lot */
    fence(B,i-10,i+10,side*8.5,0);
    B.box(0xc9c0ac,0,0.14,side*11,1.8,0.16,7);
    if((i/24)%2===0)tree(B,side*16,i+7,'maple',0.95);});}
 }
 var g=new THREE.Group();g.name='victorian-seg-'+s.key;
 g.userData={name:s.name,kind:s.kind,tris:B.build(g)};
 return g;}
function census(year){var n=0,heroes=0,templates=0,trees=0;
 H.forEach(function(r){if(year>=r.from){n++;trees+=(r.trees||[]).length;
  if(r.hero)heroes++;if(r.template)templates++;}});
 return {standing:n,total:H.length,heroes:heroes,templates:templates,
  pictureTrees:trees};}
window.PHTMVictorian={houses:H,segments:SEG,build:build,
 buildSegment:buildSegment,census:census};
})();
