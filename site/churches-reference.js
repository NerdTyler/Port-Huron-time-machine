/* Port Huron Time Machine — church reference pass (the maintainer 2026-12-26:
 * interiors close to real life if possible, exteriors from Street
 * View/photos, tree positions from pictures, canopy % where no
 * pictures, main traffic streets first then spread).
 * Browser look-notes from PHOTOS (mobile pano would not open; Tier 1
 * pano verification queued). Notes: ../research-churches-streetview.md
 * Original geometry, plain-text names, no imagery shipped.
 * mode 'full' replaces generic seeded church; 'accent' adds facade
 * truth + picture trees over existing hero/public model. */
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

/* tree from picture position: type oak/maple/evergreen/spruce/generic.
 * Local frame facade front +Z. Absence is data too (gaps noted). */
function tree(B,x,z,type,s){s=s||1;
 B=B.veg||(B.veg=new Batch()); /* vegetation toggle */
 B.cyl(0x5c4430,x,1.7*s,z,0.17*s,0.24*s,3.4*s,7);
 if(type==='evergreen'||type==='spruce'){
  var col=type==='spruce'?0x4a6e7a:0x2e5a3c; /* blue spruce vs green */
  B.cyl(col,x,3.4*s,z,0.25*s,1.7*s,3.6*s,9);
  B.cyl(col,x,5.2*s,z,0.08*s,1.15*s,3.0*s,9);
 }else{
  var c1=type==='maple'?0x9e4a34:type==='oak'?0x4a6e3c:0x557a44;
  B.sph(c1,x,4.8*s,z,(type==='oak'?2.3:1.9)*s,1.05);
  B.sph(type==='maple'?0xb85a3a:0x5d8448,x+1.0*s,4.0*s,z+0.4*s,1.3*s,1);
 }}
function cross(B,x,y,z,s,col){col=col||0xf4ecd8;
 B.box(col,x,y,z,0.18*s,1.8*s,0.18*s);
 B.box(col,x,y+0.35*s,z,1.1*s,0.18*s,0.18*s);}
function lancets(B,w,d,h,cols){var nw=Math.max(3,Math.round(d/7)),i;
 for(i=0;i<nw;i++){var wz=-d/2+(i+0.5)*d/nw;
  [-1,1].forEach(function(s){
   B.box(0xe8e2d2,s*(w/2+0.06),h*0.55,wz,0.14,h*0.52,1.7);
   B.box(cols[i%cols.length],s*(w/2+0.15),h*0.55,wz,0.1,h*0.46,1.35,
    0,0,0,0x332211);});}}
function nave(B,r,w,d,h){
 B.box(r.wall,0,h/2,0,w,h,d);
 var rh=h*0.5;
 if(r.form==='aframe'||r.form==='slender'){ /* steep A roof to ground-ish */
  B.box(r.roof,-w/4,h*0.85,0,w*0.72,0.3,d+0.8,0,0,Math.atan2(h*1.1,w/2));
  B.box(r.roof,w/4,h*0.85,0,w*0.72,0.3,d+0.8,0,0,-Math.atan2(h*1.1,w/2));
  B.box(0x9fc4d4,0,h*0.55,d/2+0.15,w*0.42,h*0.95,0.16,0,0,0,0x33444c);
 }else if(r.form==='warehouse'||r.form==='slotgrid'||r.form==='lds'||r.form==='nodome'){
  B.box(r.roof,0,h+0.3,0,w+0.8,0.6,d+0.8);
 }else{
  B.box(r.roof,-w/4,h+rh/2,0,w*0.58,0.28,d+0.8,0,0,Math.atan2(rh,w/2));
  B.box(r.roof,w/4,h+rh/2,0,w*0.58,0.28,d+0.8,0,0,-Math.atan2(rh,w/2));
  B.box(r.wall,0,h+rh*0.32,d/2,w*0.72,rh*0.72,0.4);
  B.box(r.wall,0,h+rh*0.32,-d/2,w*0.72,rh*0.72,0.4);}
 /* doors + steps + sign */
 B.box(0xb8b2a4,0,0.25,d/2+1.6,6,0.5,3.2);
 var dc=r.door||0x4a3423;
 B.box(dc,-1.05,1.9,d/2+0.14,1.9,3.8,0.22);
 B.box(dc,1.05,1.9,d/2+0.14,1.9,3.8,0.22);
 B.sign(r.sign||r.name.toUpperCase(),0,4.7,d/2+0.4,
  Math.min(17,w*0.9),1.0,0,'#f4ecd8','#2c343a');
 return rh;}

var CH=[
 /* Tier 1 main traffic streets */
 {key:'colonial',name:'Colonial Woods Missionary Church',x:466,z:-1089,tier:1,mode:'full',from:1950,form:'cupola',wall:0x8a4a3a,roof:0x4c4a46,w:24,d:36,h:8,
  trees:[[-17,-12,'oak',1.2],[-17,0,'oak',1.1],[-17,12,'generic',1],[-8,-22,'oak',1.2],[6,-22,'generic',1.1],[16,-20,'oak',1]]}, /* belt west+north */
 {key:'stjohnucc',name:"St. John's United Church of Christ",x:1823,z:2944,tier:1,mode:'full',from:1880,form:'greenspire',wall:0x8a4a3a,roof:0x3a4448,w:18,d:30,h:8,
  trees:[[-14,8,'oak',1.1],[-14,-6,'generic',1],[14,8,'oak',1.1],[14,-6,'maple',1]]}, /* sides, centre clear */
 {key:'olm',name:'Our Lady of Mercy Catholic Church',x:3823,z:2316,tier:1,mode:'accent',from:1880,form:'copperspire',wall:0xd8c49a,roof:0x4a7a6a,w:20,d:34,h:9,
  trees:[[-13,16,'evergreen',0.7],[13,16,'maple',0.9]]},
 {key:'standrews',name:"St. Andrew's Presbyterian Church",x:3535,z:2723,tier:1,mode:'accent',from:1880,form:'clock',wall:0xd8c49a,roof:0x4c4a46,door:0x9e2f2c,w:20,d:32,h:9,
  trees:[[-14,10,'oak',1.25]]}, /* oak left only */
 {key:'holytrinityukr',name:'Holy Trinity Ukrainian Orthodox Church',x:7144,z:1652,tier:1,mode:'full',from:1920,closedFrom:2015,form:'onion3',wall:0xece2cc,roof:0x6e5a48,w:15,d:24,h:7,trees:[]},
 {key:'demetrios',name:'St. Demetrios Greek Orthodox Church',x:6833,z:-60,tier:1,mode:'full',from:1950,form:'nodome',wall:0x9a6a52,roof:0x4c4a46,w:20,d:30,h:6,
  trees:[[0,20,'spruce',1.1]]}, /* blue spruce centre front, NO dome */
 {key:'lds',name:'The Church of Jesus Christ of Latter-day Saints',x:6949,z:-604,tier:1,mode:'full',from:1960,form:'lds',wall:0xc8b89a,roof:0x5c4a3a,w:24,d:34,h:6,
  trees:[[-16,10,'oak',1.15]]},
 {key:'dunlop',name:'Dunlop Central United Church',x:5448,z:927,tier:1,mode:'full',from:1960,form:'aframe',wall:0xb8a888,roof:0x4c4a46,w:20,d:32,h:7,trees:[],canopyEst:true}, /* exterior GAP */
 {key:'stgeorge',name:"St. George's Ukrainian Catholic Church",x:6564,z:912,tier:1,mode:'full',from:1950,form:'yellowteal',wall:0xc4a85e,roof:0x4c4a46,door:0x9e2f2c,w:16,d:26,h:7,trees:[]},
 /* Tier 2 */
 {key:'firstpres',name:'First Presbyterian Church',x:1652,z:3054,tier:2,mode:'full',from:1895,form:'darkspire',wall:0x8a4a3a,roof:0x2c343a,w:20,d:32,h:9,
  trees:[[14,16,'oak',1.1]]}, /* front-right */
 {key:'grace',name:'Grace Episcopal Church',x:1900,z:3020,tier:2,mode:'accent',from:1891,form:'crenellated',wall:0xa89a82,roof:0x44505a,w:18,d:30,h:8,
  trees:[[8,18,'maple',1]]}, /* maple at entry, red awning in form */
 {key:'stjoseph',name:'St. Joseph Catholic Church',x:2033,z:3757,tier:2,mode:'accent',from:1923,form:'twin',wall:0x8a4a3a,roof:0x9e2f2c,w:22,d:36,h:10,trees:[]},
 {key:'trinityluth',name:'Trinity Lutheran Church',x:1386,z:3613,tier:2,mode:'full',from:1942,form:'parapet',wall:0x8a4a3a,roof:0x4c4a46,w:20,d:32,h:9,
  trees:[[-14,12,'evergreen',1.1]]},
 {key:'centralunited',name:'Central United Church',x:3833,z:2794,tier:2,mode:'accent',from:1883,form:'gap',wall:0xd8c49a,roof:0x4c4a46,w:20,d:34,h:9,trees:[],canopyEst:true},
 {key:'rivercity',name:'River City Vineyard',x:4273,z:2676,tier:2,mode:'full',from:1990,form:'warehouse',wall:0x3a3f44,roof:0x2c2f34,w:26,d:34,h:7,trees:[]},
 /* Tier 3 ring */
 {key:'stmary',name:'St. Mary Catholic Church',x:979,z:-978,tier:3,mode:'full',from:1956,form:'slotgrid',wall:0xc8b89a,roof:0x5c4a3a,w:22,d:34,h:7,
  trees:[[-15,12,'spruce',1]]}, /* low tan, no spire, statue garden */
 {key:'ststephen',name:'St. Stephen Catholic Church',x:1380,z:2000,tier:3,mode:'full',from:1950,form:'slender',wall:0x9a6a52,roof:0x4c4a46,w:16,d:28,h:7,trees:[],posEst:true},
 {key:'allenton',name:'St. John the Evangelist, Allenton',x:-12500,z:500,tier:3,mode:'full',from:1900,form:'stucco',wall:0xf2efe6,roof:0x5c4a3a,w:14,d:24,h:7,trees:[],posEst:true}
];
var SKIP_GENERIC={};CH.forEach(function(r){if(r.mode==='full')SKIP_GENERIC[r.name]=1;});
/* generic-list name variants */
SKIP_GENERIC["St. George's Ukrainian Catholic Church"]=1;

function build(r,year){
 if(year<r.from)return null;
 var B=new Batch(),w=r.w,d=r.d,h=r.h,rh=h*0.5;
 var closed=r.closedFrom&&year>=r.closedFrom;
 if(r.mode==='full'){
  rh=nave(B,r,w,d,h);
  lancets(B,w,d,h,r.form==='yellowteal'?[0x2e7d7d,0x2e7d7d,0x9fc4d4]:
   r.form==='slotgrid'?[0x9fc4d4]:[0x7a4a8a,0x3a6ea8,0xb85a3a,0xc4a03a]);
  if(r.form==='slotgrid'){ /* window-slot grid front, statue garden */
   for(var i=0;i<6;i++)for(var j=0;j<3;j++)
    B.box(0x9fc4d4,-w/2+3+i*(w-6)/5,2.2+j*1.9,d/2+0.16,1.1,1.4,0.12,0,0,0,0x2c3a44);
   B.box(0x7a9a5a,10,0.12,d/2+7,9,0.24,7);
   B.cyl(0xe8e2d2,10,1.5,d/2+7,0.35,0.55,2.2,8); /* statue, abstract */
   B.box(0xe8e2d2,10,2.9,d/2+7,0.5,0.7,0.5);}
  if(r.form==='yellowteal'){ /* teal round glass over red doors */
   B.cyl(0xe8e2d2,0,h*0.82,d/2+0.16,1.7,1.7,0.18,18,0,Math.PI/2);
   B.cyl(0x2e7d7d,0,h*0.82,d/2+0.26,1.4,1.4,0.14,18,0,Math.PI/2,0,0x1c3a3a);}
 }
 /* form truth (full + accent) */
 var fx=w/2-2.6,fz=d/2-2.6;
 if(r.form==='cupola'){ /* white cupola, Colonial Woods */
  B.cyl(0xf2efe6,0,h+rh+1.2,4,1.6,1.9,2.4,10);
  B.cyl(0xf2efe6,0,h+rh+3.4,4,0.12,1.9,2.2,10);
  cross(B,0,h+rh+5.2,4,0.9);}
 else if(r.form==='greenspire'){ /* white tower, green spire */
  B.box(0xf2efe6,0,(h+7)/2,fz,5.4,h+7,5.4);
  B.box(0x9fc4d4,0,h+3.4,fz+2.75,1.5,3.0,0.16,0,0,0,0x33444c);
  B.cyl(0x2e6e4a,0,h+10.6,fz,0.12,3.9,7.2,4,Math.PI/4);
  cross(B,0,h+14.8,fz,0.9);}
 else if(r.form==='copperspire'){ /* buff stone, green copper spire */
  B.box(r.wall,-fx,(h+6)/2,fz,5,h+6,5);
  B.cyl(0x4a7a6a,-fx,h+9.4,fz,0.12,3.6,6.8,4,Math.PI/4);
  cross(B,-fx,h+13.4,fz,0.9,0xc4a03a);}
 else if(r.form==='clock'){ /* clock tower, red doors, tri-colour glass */
  B.box(r.wall,fx,(h+8)/2,fz,5.6,h+8,5.6);
  B.cyl(0xf4ecd8,fx,h+5.2,fz+2.85,1.5,1.5,0.16,18,0,Math.PI/2);
  B.box(0x22242a,fx,h+5.2,fz+2.98,0.14,1.1,0.06);
  B.box(0x22242a,fx+0.4,h+4.9,fz+2.98,0.8,0.14,0.06);
  B.cyl(r.roof,fx,h+11,fz,0.12,4.0,6.4,4,Math.PI/4);
  [0x3a6ea8,0xb83a3a,0xc4a03a].forEach(function(c,i){
   B.box(c,-4+i*4,h*0.62,d/2+0.2,2.0,4.6,0.14,0,0,0,0x332211);});
  B.box(0x9e2f2c,-1.05,1.9,d/2+0.2,1.9,3.8,0.22);
  B.box(0x9e2f2c,1.05,1.9,d/2+0.2,1.9,3.8,0.22);}
 else if(r.form==='onion3'){ /* cream, 3 copper onion domes */
  [[0,d/2-4,1.25],[-w/4,-2,0.85],[w/4,-2,0.85]].forEach(function(p){
   B.cyl(r.wall,p[0],h+rh+1.4,p[1],1.9*p[2],2.2*p[2],2.8,10);
   B.sph(0x7a9a7a,p[0],h+rh+3.9*p[2],p[1],2.1*p[2],1.25); /* copper patina */
   cross(B,p[0],h+rh+6.4*p[2],p[1],0.8,0xc4a03a);});}
 else if(r.form==='lds'){ /* slim spire, NO cross */
  B.box(r.wall,fx,(h+5)/2,fz,4,h+5,4);
  B.cyl(0xf2efe6,fx,h+8.2,fz,0.1,1.6,5.4,8);}
 else if(r.form==='darkspire'){ /* red Gothic, dark spire, pale tracery */
  B.box(r.wall,fx,(h+7)/2,fz,5.4,h+7,5.4);
  B.box(0xe8e2d2,fx,h+3.6,fz+2.75,1.7,3.6,0.16,0,0,0,0x554422);
  B.cyl(0x2c343a,fx,h+10.8,fz,0.12,3.9,7.6,4,Math.PI/4);
  cross(B,fx,h+15,fz,0.9);
  for(var i2=0;i2<3;i2++)B.box(0xe8e2d2,-5+i2*5,h*0.6,d/2+0.18,0.35,4.8,0.14);}
 else if(r.form==='crenellated'){ /* stone tower + red awning */
  B.box(r.wall,-fx,(h+5)/2,fz,5.2,h+5,5.2);
  for(var i3=0;i3<4;i3++){B.box(r.wall,-fx-2+i3*1.35,h+5.7,fz+2.4,0.9,1.1,0.5);
   B.box(r.wall,-fx-2+i3*1.35,h+5.7,fz-2.4,0.9,1.1,0.5);}
  B.box(0x9e2f2c,0,4.1,d/2+1.7,7,0.22,3.4,0,0.3);}
 else if(r.form==='twin'){ /* twin octagonal towers, red caps, rose */
  [-1,1].forEach(function(s){
   B.cyl(r.wall,s*fx,(h+7)/2,fz,2.9,3.1,h+7,8);
   B.cyl(0x9e2f2c,s*fx,h+9.6,fz,0.15,3.4,5.4,8);
   cross(B,s*fx,h+12.8,fz,0.8,0xc4a03a);});
  B.cyl(0xe8e2d2,0,h*0.8,d/2+0.18,2.0,2.0,0.18,18,0,Math.PI/2);
  B.cyl(0x7a4a8a,0,h*0.8,d/2+0.28,1.65,1.65,0.14,18,0,Math.PI/2,0,0x332244);}
 else if(r.form==='parapet'){ /* parapet tower, blue triple lancet hint */
  B.box(r.wall,fx,(h+6)/2,fz,5.2,h+6,5.2);
  B.box(r.wall,fx,h+6.6,fz,5.8,1.1,5.8);
  cross(B,fx,h+8.4,fz,1.0);
  [-2.2,0,2.2].forEach(function(dx){
   B.box(0x3a6ea8,dx,h*0.68,d/2+0.18,1.5,4.2,0.14,0,0,0,0x223344);});}
 else if(r.form==='slender'){ /* slender spire over A-frame */
  B.box(r.wall,0,(h+9)/2,d/2-2,2.6,h+9,2.6);
  B.cyl(r.roof,0,h+11.6,d/2-2,0.1,1.9,5.4,4,Math.PI/4);
  cross(B,0,h+14.8,d/2-2,0.8);}
 else if(r.form==='stucco'){
  B.box(r.wall,0,(h+4)/2,fz,4.2,h+4,4.2);
  B.cyl(r.roof,0,h+6.6,fz,0.12,3.1,5.4,4,Math.PI/4);
  cross(B,0,h+9.8,fz,0.8);}
 else if(r.form==='gap'){ /* no photos: sign + canopy-% estimated trees */
  B.box(0x2c343a,0,2.2,d/2+6,7,1.6,0.3);
  B.sign(r.name.toUpperCase(),0,2.2,d/2+6.2,6.6,1.3,0,'#f4ecd8','#2c343a');
  tree(B,-14,14,'generic',1);tree(B,14,14,'generic',0.9);tree(B,-14,-10,'oak',1);}
 /* nodome / warehouse / aframe / yellowteal / slotgrid / gap: no tower
  * invented where pictures show none. */
 if(closed){ /* permanently closed state, honest */
  B.box(0x6e6252,0,2.0,d/2+0.3,4.6,4.0,0.18);
  B.sign('CLOSED',0,2.6,d/2+0.45,4.2,0.9,0,'#f4ecd8','#3a2c24');}
 /* picture tree positions; canopy-% fallback elsewhere (existing
  * aerial system) where trees[] empty / canopyEst */
 (r.trees||[]).forEach(function(t){tree(B,t[0],t[1],t[2],t[3]);});
 if(year>=1950&&r.mode==='full'){ /* parking + walk */
  B.box(0x8f8c84,-w/2-9,0.06,0,16,0.12,d*0.8);
  B.box(0xc9c0ac,0,0.08,d/2+5,3.4,0.14,7);}
 var g=new THREE.Group();g.name='church-ref-'+r.key;
 g.userData={name:r.name,tier:r.tier,mode:r.mode,closed:!!closed,
  trees:(r.trees||[]).length,canopyEst:!!r.canopyEst,posEst:!!r.posEst,
  tris:B.build(g)};
 return g;}
function census(year){var n=0,t=0,trees=0;
 CH.forEach(function(r){if(year>=r.from){n++;trees+=(r.trees||[]).length;}
  t++;});
 return {standing:n,total:t,pictureTrees:trees};}
window.PHTMChurchesRef={churches:CH,build:build,census:census,
 skipGeneric:SKIP_GENERIC};
})();
