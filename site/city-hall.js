/* Port Huron Time Machine — City Hall bespoke (the maintainer
 * 2026-12-27: "please put the city hall modeled bespoke
 * based on pictures, put it in its spot for the correct
 * years"). Three civic seats, picture-note based, original
 * geometry, look-only reference, no imagery shipped:
 * (1) Port Huron City Hall / County Courthouse 1873-1949,
 * Huron/McMorran site (McMorran Place today): red brick,
 * corner turrets, steep gables, central clock tower
 * (c.1910 postcard descriptions), wings 1896, gutted by
 * fire 12 Feb 1949 (ruin 1949, vacant to 1959, absent
 * 1960+). (2) Municipal Office Center 100 McMorran Blvd,
 * 1975-78 Richard C. Cogley: white Georgia marble cube +
 * low circular meeting room + lobby, fountain plaza at
 * McMorran terminus, police ground floor (SAH). City
 * offices c.1954-78 in joint city-county courthouse
 * (bracketed) — no separate building invented.
 * (3) Sarnia: Town Hall 1876-1954 yellow Wawanosh brick
 * Lochiel/Christina; current City Hall 255 Christina N
 * opened 7 May 1965, Queenston limestone 3+1 storey on
 * plinth, Nelson fountain plaza (Docomomo/Historical
 * Society). Armoury predecessor stays demolished.js.
 * Notes: ../research-city-hall.md */
(function(){
'use strict';
function rotMat(rx,ry,rz){var cx=Math.cos(rx||0),sx=Math.sin(rx||0),
 cy=Math.cos(ry||0),sy=Math.sin(ry||0),cz=Math.cos(rz||0),sz=Math.sin(rz||0);
 return [cy*cz,-cy*sz,sy,cx*sz+sx*sy*cz,cx*cz-sx*sy*sz,-sx*cy,
 sx*sz-cx*sy*cz,sx*cz+cx*sy*cz,cx*cy];}
function Batch(){this.mats={};this.signs=[];this.veg=new Batch0();}
function Batch0(){this.mats={};this.signs=[];}
Batch0.prototype.bucket=function(c,e){var k=c+'|'+(e||0);
 if(!this.mats[k])this.mats[k]={color:c,emissive:e||0,pos:[],norm:[],idx:[]};
 return this.mats[k];};
Batch0.prototype.quad=function(b,p,n,m,c){var base=b.pos.length/3,i,q;
 for(i=0;i<4;i++){q=p[i];
  b.pos.push(c[0]+m[0]*q[0]+m[1]*q[1]+m[2]*q[2],
   c[1]+m[3]*q[0]+m[4]*q[1]+m[5]*q[2],
   c[2]+m[6]*q[0]+m[7]*q[1]+m[8]*q[2]);
  b.norm.push(m[0]*n[0]+m[1]*n[1]+m[2]*n[2],
   m[3]*n[0]+m[4]*n[1]+m[5]*n[2],m[6]*n[0]+m[7]*n[1]+m[8]*n[2]);}
 b.idx.push(base,base+1,base+2,base,base+2,base+3);};
Batch0.prototype.box=function(c,x,y,z,w,h,d,ry,rx,rz,e){
 var b=this.bucket(c,e),m=rotMat(rx,ry,rz),cc=[x,y,z],X=w/2,Y=h/2,Z=d/2;
 this.quad(b,[[-X,-Y,Z],[X,-Y,Z],[X,Y,Z],[-X,Y,Z]],[0,0,1],m,cc);
 this.quad(b,[[X,-Y,-Z],[-X,-Y,-Z],[-X,Y,-Z],[X,Y,-Z]],[0,0,-1],m,cc);
 this.quad(b,[[X,-Y,Z],[X,-Y,-Z],[X,Y,-Z],[X,Y,Z]],[1,0,0],m,cc);
 this.quad(b,[[-X,-Y,-Z],[-X,-Y,Z],[-X,Y,Z],[-X,Y,-Z]],[-1,0,0],m,cc);
 this.quad(b,[[-X,Y,Z],[X,Y,Z],[X,Y,-Z],[-X,Y,-Z]],[0,1,0],m,cc);
 this.quad(b,[[-X,-Y,-Z],[X,-Y,-Z],[X,-Y,Z],[-X,-Y,Z]],[0,-1,0],m,cc);};
Batch0.prototype.cyl=function(c,x,y,z,rT,rB,h,seg,ry,rx,rz,e){
 seg=seg||10;var b=this.bucket(c,e),m=rotMat(rx,ry,rz),cc=[x,y,z],i,a0,a1,am;
 for(i=0;i<seg;i++){a0=i/seg*Math.PI*2;a1=(i+1)/seg*Math.PI*2;am=(a0+a1)/2;
  this.quad(b,[[Math.cos(a0)*rB,-h/2,Math.sin(a0)*rB],
   [Math.cos(a1)*rB,-h/2,Math.sin(a1)*rB],
   [Math.cos(a1)*rT,h/2,Math.sin(a1)*rT],
   [Math.cos(a0)*rT,h/2,Math.sin(a0)*rT]],[Math.cos(am),0,Math.sin(am)],m,cc);}};
Batch0.prototype.sph=function(c,x,y,z,r,sy){
 var i,j;for(i=0;i<8;i++)for(j=0;j<5;j++){
  var a0=i/8*6.2832,a1=(i+1)/8*6.2832,p0=-1.57+j/5*3.1416,p1=-1.57+(j+1)/5*3.1416;
  function P(a,p){return[x+Math.cos(a)*Math.cos(p)*r,
   y+Math.sin(p)*r*(sy||1),z+Math.sin(a)*Math.cos(p)*r];}
  var b=this.bucket(c),base=b.pos.length/3,pts=[P(a0,p0),P(a1,p0),P(a1,p1),P(a0,p1)];
  pts.forEach(function(q){b.pos.push(q[0],q[1],q[2]);
   b.norm.push((q[0]-x)/r,(q[1]-y)/r,(q[2]-z)/r);});
  b.idx.push(base,base+1,base+2,base,base+2,base+3);}};
Batch0.prototype.sign=function(t,x,y,z,w,h,ry,fg,bg){
 this.signs.push({text:t,x:x,y:y,z:z,w:w,h:h,ry:ry||0,
  fg:fg||'#fff6e0',bg:bg||'#3a3f44'});};
Batch0.prototype.build=function(g){var tris=0,k;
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
/* Batch = Batch0 + veg sub-batch (vegetation toggle registry) */
['bucket','quad','box','cyl','sph','sign'].forEach(function(k){
 Batch.prototype[k]=Batch0.prototype[k];});
Batch.prototype.build=function(g){
 var tris=Batch0.prototype.build.call(this,g);
 var vg=new THREE.Group();vg.name='vegetation';
 tris+=this.veg.build(vg);g.add(vg);
 if(window.PHTMVegetation)PHTMVegetation.register(vg);
 return tris;};

var SITES=[
 {key:'ph-old',name:'City Hall / County Courthouse',addr:'Huron Ave at McMorran, Port Huron',x:2130,z:2355,from:1873,to:1949},
 {key:'ph-moc',name:'Port Huron City Hall (Municipal Office Center)',addr:'100 McMorran Blvd, Port Huron',x:2450,z:2352,from:1978},
 {key:'sarnia-old',name:'Sarnia Town Hall (1876)',addr:'Lochiel at Christina, Sarnia',x:3505,z:2955,from:1876,to:1954},
 {key:'sarnia',name:'Sarnia City Hall',addr:'255 Christina St N, Sarnia',x:3516,z:2779,from:1965}];
var C={brick:0x8a4636,brickD:0x74392c,stone:0xd8cfb8,slate:0x3f4650,
 glass:0x2c3e4a,glassL:0x7fa8bc,white:0xf0ead8,marble:0xece9df,
 marbleD:0xd8d2c2,conc:0xb8b4ac,concD:0x8f8b84,granite:0x5a5e63,
 limestone:0xcfc8b2,wawanosh:0xd8b878,bronze:0x6e5a48,
 water:0x4a90b8,grass:0x4a7a3a,char:0x2e2a28,roof:0x4a4a4e};
function tree(B,x,z,s){B.veg.cyl(0x5a4230,x,2.4*s,z,0.24*s,0.36*s,4.8*s,7);
 B.veg.sph(0x3f6b2f,x,6.8*s,z,3.1*s,1.05);
 B.veg.sph(0x4a7a36,x+1.5*s,5.6*s,z+0.9*s,2.1*s,0.95);}
function flag(B,x,z,h,cols){B.cyl(C.white,x,h/2,z,0.09,0.13,h,7);
 cols.forEach(function(c,i){B.box(c,x+1.7,h-0.9-i*0.62,z,3.4,0.6,0.08);});}
function fountain(B,x,z,r){B.cyl(C.concD,x,0.45,z,r,r+0.5,0.9,18);
 B.cyl(C.water,x,0.95,z,r-0.5,r-0.5,0.25,18);
 B.cyl(C.conc,x,1.7,z,0.35,0.6,2.2,10);
 B.cyl(C.water,x,3.0,z,0.16,0.55,1.6,10,0,0,0,0x224455);}
function winRow(B,x0,x1,y,z,n,w,h,ry){
 for(var i=0;i<n;i++){var x=n===1?x0:x0+(x1-x0)*i/(n-1);
  B.box(C.white,x,y,z,w+0.35,h+0.35,0.18,ry||0);
  B.box(C.glass,x,y,z+(ry?0:0.08),w,h,0.2,ry||0);}}
/* ---- (1) Old Port Huron City Hall / Courthouse ---- */
function buildOldPH(year){
 if(year<1872||year>=1960)return null;
 var B=new Batch(),g=new THREE.Group();
 if(year>=1950){ /* vacant site 1950-59, McMorran follows */
  B.box(C.grass,0,0.06,0,58,0.12,52);
  B.box(C.concD,0,0.35,0,46,0.7,40); /* foundation slab */
  B.sign('CITY HALL SITE · BURNED 1949',0,2.2,24,26,2.2,0,
   '#f4ecd8','#4a4238');
  var t9=B.build(g);g.userData.tris=t9;
  g.userData.counts={standing:0,vacant:1};return g;}
 var ruin=year===1949,frac=year===1872?0.55:1;
 var wall=ruin?C.char:C.brick,trim=ruin?0x4a4440:C.stone;
 /* stone base + red-brick block, 3 storeys */
 B.box(C.granite,0,0.8,0,47,1.6,42);
 B.box(wall,0,1.6+7.5*frac,0,45,15*frac,40);
 /* wings added 1896 (documented) */
 if(year>=1896&&!ruin){[-29,29].forEach(function(wx){
   B.box(C.brick,wx,6.6,2,13,13.2,34);
   B.box(C.slate,wx,14.6,2,14.5,2.8,36,0,0,wx<0?0.32:-0.32);});}
 /* steep gabled slate roof (postcard form) */
 if(!ruin){B.box(C.slate,-11.5,18.6,0,26,0.7,43,0,0,0.62);
  B.box(C.slate,11.5,18.6,0,26,0.7,43,0,0,-0.62);
  B.box(C.brick,0,16.9,20.2,18,3.4,0.8); /* front gable */
  B.box(C.slate,-4.6,19.6,20.2,11,0.6,1.4,0,0,0.62);
  B.box(C.slate,4.6,19.6,20.2,11,0.6,1.4,0,0,-0.62);}
 else{B.box(C.char,-12,17,0,24,0.6,40,0,0,0.5);
  B.box(C.char,14,15.5,0,18,0.6,38,0,0,-0.7);} /* collapsed roof */
 /* corner turrets with conical caps */
 [[-22.5,20],[22.5,20],[-22.5,-20],[22.5,-20]].forEach(function(p){
  B.cyl(wall,p[0],8.5*frac,p[1],3.4,3.8,17*frac,12);
  if(!ruin)B.cyl(C.slate,p[0],19.6,p[1],0.3,4.3,5.2,12);
  B.box(trim,p[0],13.5*frac,p[1],7.4,0.7,7.4);});
 /* central clock tower */
 B.box(wall,0,13*frac,10,11,26*frac,11);
 B.box(trim,0,20.5*frac,10,12.4,0.9,12.4);
 if(!ruin){B.box(C.white,0,23.6,15.7,5.6,5.6,0.4); /* clock face */
  B.box(C.char,0,23.6,15.95,0.35,3.6,0.15);
  B.box(C.char,0.9,23.6,15.95,1.9,0.35,0.15);
  B.cyl(C.slate,0,30.5,10,0.4,6.4,8.5,4,Math.PI/4);
  flag(B,0,10,38,[0xa83a3a,0xf0ead8,0x3a4a7a]);}
 /* arched window rows, stone trim, all faces */
 [5.2,9.6,14].forEach(function(y){if(y>16*frac)return;
  winRow(B,-18,18,y,20.15,7,2.0,3.2);
  winRow(B,-18,18,y,-20.15,7,2.0,3.2);
  for(var i=0;i<5;i++){var zz=-15+i*7.5;
   B.box(C.white,-22.65,y,zz,0.18,3.55,2.35);
   B.box(C.glass,-22.75,y,zz,0.2,3.2,2.0);
   B.box(C.white,22.65,y,zz,0.18,3.55,2.35);
   B.box(C.glass,22.75,y,zz,0.2,3.2,2.0);}});
 /* entrance portico + steps facing Huron (south, +z) */
 B.box(C.conc,0,0.45,25,16,0.9,9);
 B.box(C.conc,0,1.05,23.5,13,0.5,5);
 [-5.5,-1.9,1.9,5.5].forEach(function(cx){
  B.cyl(trim,cx,4.6,24.6,0.55,0.65,7.2,10);});
 B.box(trim,0,8.6,24.6,15,0.9,4.6);
 B.box(C.glass,0,4.2,20.3,6.5,6.8,0.4);
 B.sign(ruin?'CITY HALL · 12 FEB 1949':'CITY HALL · COUNTY COURT HOUSE',
  0,10.6,21.2,30,2.4,0,'#f4ecd8',ruin?'#2e2a28':'#5a3a2c');
 /* mature front trees + lamp (postcard context, estimated) */
 tree(B,-30,30,1.25);tree(B,30,30,1.15);tree(B,-34,8,1.0);
 tree(B,34,6,1.05);
 B.cyl(C.char,10,2.6,29,0.12,0.18,5.2,7);
 B.sph(0xfff2c8,10,5.6,29,0.55,1);
 var tris=B.build(g);g.userData.tris=tris;
 g.userData.counts={standing:ruin?0:1,ruin:ruin?1:0,
  construction:year===1872?1:0,wings:year>=1896?1:0};
 return g;}
/* ---- (2) Municipal Office Center, 100 McMorran ---- */
function buildMOC(year){
 if(year<1975)return null;
 var B=new Batch(),g=new THREE.Group();
 var frac=year<1978?0.35+0.22*(year-1975):1;
 /* entrance plaza + fountain at McMorran terminus (west) */
 B.box(C.conc,-52,0.14,0,52,0.28,64);
 for(var pj=-3;pj<=3;pj++)B.box(C.concD,-52,0.3,pj*9,52,0.06,0.5);
 if(year>=1978)fountain(B,-58,0,7);
 /* parking garage mouth north/west plaza (documented below) */
 B.box(C.concD,-38,1.8,-34,20,3.6,3);
 B.box(C.char,-38,1.5,-32.4,16,2.6,0.4);
 B.sign('PARKING',-38,4.4,-32.2,12,1.6,0,'#f4ecd8','#3a3f44');
 /* cube administration tower: 7 storeys white marble + glass */
 var H=25*frac;
 B.box(C.marble,8,H/2,0,46,H,42);
 /* vertical marble fins + reflective glass bands, all faces */
 for(var f=0;f<7;f++){var y=2.6+f*3.35;if(y>H-1)break;
  B.box(C.glassL,8,y,21.15,42,2.1,0.3);
  B.box(C.glassL,8,y,-21.15,42,2.1,0.3);
  B.box(C.glassL,-15.15,y,0,0.3,2.1,38);
  B.box(C.glassL,31.15,y,0,0.3,2.1,38);}
 for(var fn=0;fn<=10;fn++){var fx=-13+fn*4.2;
  B.box(C.marbleD,fx,H/2,21.35,1.1,H,0.8);
  B.box(C.marbleD,fx,H/2,-21.35,1.1,H,0.8);}
 for(var fn2=0;fn2<=9;fn2++){var fz=-19+fn2*4.2;
  B.box(C.marbleD,31.35,H/2,fz,0.8,H,1.1);}
 B.box(C.concD,8,H+0.5,0,48,1.0,44); /* roof slab */
 B.box(C.marbleD,8,H+1.8,-8,20,1.8,16); /* penthouse */
 /* entrance lobby link west */
 B.box(C.glassL,-19,3.2,0,10,6.4,24);
 B.box(C.marble,-19,6.9,0,12,1.0,27);
 B.box(C.glass,-24.2,2.8,0,0.4,5.2,12);
 /* low circular public meeting room, broken-face marble */
 B.cyl(C.marbleD,-34,3.4,22,13,13.6,6.8*frac,20);
 B.cyl(C.glassL,-34,5.2,22,13.15,13.15,1.7,20);
 B.cyl(C.concD,-34,7.2*frac,22,13.8,13.8,0.8,20);
 for(var seg=0;seg<14;seg++){var a=seg/14*Math.PI*2;
  B.box(C.marble,-34+Math.cos(a)*13.4,3.4,22+Math.sin(a)*13.4,
   1.0,6.6*frac,1.0,-a);}
 /* signs: plain text, police ground floor documented */
 if(year>=1978){
  B.sign('MUNICIPAL OFFICE CENTER',8,22.8,21.9,38,2.6,0,
   '#3a3f44','#ece9df');
  B.sign('CITY HALL',-19,8.6,0,16,2.0,-Math.PI/2,'#f4ecd8','#3a3f44');
  B.sign('POLICE',8,2.8,21.9,12,1.8,0,'#f4ecd8','#2c3a5a');
  B.sign('PUBLIC MEETING ROOM',-34,8.6,35.6,20,1.8,0,
   '#3a3f44','#ece9df');}
 else B.sign('MUNICIPAL OFFICE CENTER · 1975-78',-30,4,38,34,2.6,0);
 /* riverfront promenade east + obelisk + flags + trees */
 B.box(C.conc,44,0.16,0,20,0.32,70);
 B.cyl(C.marbleD,40,7,-26,0.25,1.3,14,6);
 flag(B,-44,-24,13,[0xa83a3a,0xf0ead8,0x3a4a7a]);
 flag(B,-44,24,13,[0x3a4a7a,0xf0ead8,0xa83a3a]);
 tree(B,-66,-24,1.0);tree(B,-66,24,1.0);tree(B,42,28,0.9);
 tree(B,-30,-40,0.95);
 var tris=B.build(g);g.userData.tris=tris;
 g.userData.counts={standing:year>=1978?1:0,
  construction:year<1978?1:0,storeys:7,meetingRoom:1};
 return g;}
/* ---- (3a) Sarnia Town Hall 1876 ---- */
function buildSarniaOld(year){
 if(year<1876||year>=1955)return null;
 var B=new Batch(),g=new THREE.Group();
 var damaged=year===1954;
 /* yellow Wawanosh brick, 3 storeys, stone trim */
 B.box(C.granite,0,0.7,0,42,1.4,37);
 B.box(C.wawanosh,0,8.2,0,40,13.6,35);
 B.box(C.stone,0,15.4,0,42,0.9,37); /* cornice */
 if(!damaged){B.box(C.slate,-10.5,17.6,0,24,0.7,38,0,0,0.55);
  B.box(C.slate,10.5,17.6,0,24,0.7,38,0,0,-0.55);}
 /* central bell/clock feature (verify-from-photos tier) */
 B.box(C.wawanosh,0,18.5,12,8,7,8);
 B.box(C.white,0,19.8,16.2,4.2,4.2,0.35);
 B.cyl(C.slate,0,24.6,12,0.3,5.2,5.6,4,Math.PI/4);
 [4.6,8.8,13].forEach(function(y){
  winRow(B,-16,16,y,17.65,7,1.9,3.0);
  winRow(B,-16,16,y,-17.65,7,1.9,3.0);});
 B.box(C.conc,0,0.4,21.5,14,0.8,7);
 B.box(C.glass,0,3.4,17.8,5.5,5.6,0.4);
 B.sign(damaged?'TOWN HALL · DEMOLISHED 1954':'SARNIA TOWN HALL',
  0,11.2,18.1,26,2.2,0,'#3a3428','#e8dcc0');
 /* market shed behind (documented farmers market rear) */
 B.box(C.roof,0,4.6,-27,34,0.6,12,0,0.12);
 [-15,-5,5,15].forEach(function(px){
  B.cyl(C.concD,px,2.2,-27,0.25,0.3,4.4,7);});
 tree(B,-28,24,1.1);tree(B,28,24,1.0);
 var tris=B.build(g);g.userData.tris=tris;
 g.userData.counts={standing:damaged?0:1,demolition:damaged?1:0};
 return g;}
/* ---- (3b) Sarnia City Hall 1965 ---- */
function buildSarnia(year){
 if(year<1964)return null;
 var B=new Batch(),g=new THREE.Group();
 var frac=year===1964?0.6:1;
 /* plinth + urban plaza + Nelson fountain (west, Christina) */
 B.box(C.conc,0,0.55,0,74,1.1,58);
 B.box(C.concD,-46,0.16,0,34,0.32,58);
 if(year>=1965)fountain(B,-48,0,6);
 /* 3-storey limestone block */
 var H=13.5*frac;
 B.box(C.limestone,6,1.1+H/2,-6,48,H,34);
 /* bronze ribbon windows */
 [4.6,8.4,12.2].forEach(function(y){if(y>H+0.5)return;
  B.box(C.bronze,6,y,11.15,44,2.0,0.3);
  B.box(C.bronze,6,y,-23.15,44,2.0,0.3);
  B.box(C.bronze,-18.15,y,-6,0.3,2.0,30);
  B.box(C.glassL,6,y+0.45,11.3,44,0.8,0.2);});
 B.box(C.granite,6,1.1+H+0.4,-6,50,0.8,36);
 /* 1-storey council chamber volume intersecting, south */
 B.box(C.limestone,-8,3.6,20,34,5.0,18);
 B.box(C.bronze,-8,4.4,29.15,30,1.8,0.3);
 B.box(C.granite,-8,6.5,20,36,0.8,20);
 /* transparent lobby + limestone portal facing plaza */
 B.box(C.glassL,-19,3.4,-6,3.5,5.6,20);
 B.box(C.limestone,-21.5,4.2,-6,1.6,7.2,10);
 B.box(C.glass,-22.4,2.9,-6,0.4,4.6,6);
 /* crest panel: abstract shield, no copied arms */
 B.box(C.limestone,-18.4,10.5,-6,0.5,5.5,5.5);
 B.box(C.bronze,-18.75,10.5,-6,0.3,3.6,3.2);
 if(year>=1965){
  B.sign('SARNIA CITY HALL',6,15.6,11.6,30,2.2,0,'#3a3428','#cfc8b2');
  B.sign('COUNCIL CHAMBER',-8,7.8,29.6,20,1.7,0,'#f4ecd8','#6e5a48');
  B.sign('WILLIAM C. NELSON MEMORIAL FOUNTAIN',-48,5.4,8.5,26,1.6,0,
   '#f4ecd8','#4a4238');}
 else B.sign('SARNIA CITY HALL · OPENING 1965',-30,4,34,32,2.4,0);
 /* era flags: Red Ensign pre-1965 opening year, maple leaf after
  * (simplified colour bands, no copied heraldry) */
 if(year>=1965){flag(B,-40,-22,12,[0xa83a3a,0xf0ead8,0xa83a3a]);
  flag(B,-40,22,12,[0x2a4a8a,0xf0ead8,0xa83a3a]);}
 tree(B,-58,-24,1.0);tree(B,-58,24,1.0);tree(B,36,22,0.9);
 var tris=B.build(g);g.userData.tris=tris;
 g.userData.counts={standing:year>=1965?1:0,
  construction:year===1964?1:0,storeys:3};
 return g;}
function build(year,groundY){
 var root=new THREE.Group();root.name='city-hall';
 var counts={sites:0},tris=0;
 [[SITES[0],buildOldPH],[SITES[1],buildMOC],
  [SITES[2],buildSarniaOld],[SITES[3],buildSarnia]].forEach(function(p){
  var g=p[1](year);if(!g)return;
  var y=groundY?Math.max(groundY(p[0].x,p[0].z),0):0;
  g.position.set(p[0].x,y,p[0].z);root.add(g);
  tris+=g.userData.tris||0;counts.sites++;
  var c=g.userData.counts||{};
  for(var k in c)counts[k]=(counts[k]||0)+c[k];});
 if(!counts.sites)return null;
 root.userData.tris=tris;root.userData.counts=counts;
 return root;}
function census(year){return {
 phOld:year>=1873&&year<1949?1:0,phOldRuin:year===1949?1:0,
 phOldVacant:year>=1950&&year<1960?1:0,
 phCityOfficesJoint:year>=1954&&year<1978?1:0,
 mocConstruction:year>=1975&&year<1978?1:0,
 moc:year>=1978?1:0,
 sarniaOld:year>=1876&&year<1954?1:0,
 sarniaConstruction:year===1964?1:0,
 sarnia:year>=1965?1:0};}
window.PHTMCityHall={sites:SITES,build:build,census:census,
 buildOldPH:buildOldPH,buildMOC:buildMOC,
 buildSarniaOld:buildSarniaOld,buildSarnia:buildSarnia};
})();
