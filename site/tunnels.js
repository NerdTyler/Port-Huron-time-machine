/* Port Huron Time Machine — tunnels (the maintainer 2026-12-26:
 * "the blue water bridge tunnel isnt in the map yet", corrected:
 * "the tunnel under the bridge for cars is what i meant, its just
 * under the bridge roads", addendum: "the rail under the river
 * too for the train also shoudl exist").
 * 1) Pine Grove Avenue car tunnel under Blue Water Bridge plaza
 * roads/embankment: 1938 I-beam girder overpass, early-1990s
 * wider embankment (documented) made it a tunnel; drivable/
 * walkable, ribbed ceiling, lights, sidewalk. Tunnel length/
 * 1992 switch estimated, labelled.
 * 2) St. Clair rail tunnel under river: 1891 bore (1,836 m,
 * 6.05 m dia, limestone portals 42x11 m, date stone 1890),
 * electrified 1908-58, sealed 1994; new bore 1994 (1,868 m,
 * 8.4 m, double-stack), Paul M. Tellier Tunnel name 2004+.
 * Trains dive approach cuts and vanish between portals
 * (traffic.js). Notes: ../research-tunnels.md */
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

/* ---- data ---- */
var CAR={name:'Pine Grove Avenue tunnel under Blue Water Bridge roads',
 x:1123,z:233,from:1938,tunnelFrom:1992,
 path:[[1011,38],[1049,108],[1123,233],[1172,321],[1214,397]],
 note:'1938-1991 I-beam girder overpass; early-1990s wider plaza embankment made it a tunnel (year estimated 1992)'};
var RAIL={name:'St. Clair Tunnel',x:1385,z:4420,from:1891,
 oldUS:[1385,4447],oldCA:[3245,4639],newUS:[1385,4420],newCA:[3245,4612],
 oldLen:1836,oldDia:6.05,newLen:1868,newDia:8.4,switchYear:1994,
 tellierYear:2004};
function eraState(year){
 return {car:year<1938?'none':year<1992?'girder-overpass':'embankment-tunnel',
  rail:year<1889?'none':year<1891?'construction':
   year<1993?'old-bore':year<1994?'old-bore+new-construction':
   'new-bore-old-sealed',
  railName:year>=2004?'Paul M. Tellier Tunnel':'St. Clair Tunnel'};}
function seg(B,x1,z1,x2,z2,y,w,h,c,ry2){
 var dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz);
 B.box(c,(x1+x2)/2,y,(z1+z2)/2,L,h,w,-Math.atan2(dz,dx),0,ry2||0);
 return L;}
function pathSegs(path){var out=[];for(var i=1;i<path.length;i++)
 out.push([path[i-1],path[i]]);return out;}
/* Pine Grove Ave under the bridge plaza roads: drivable/walkable
 * concrete box tunnel, ribbed ceiling, lights, sidewalk. */
function buildCar(B,year,groundY){
 if(year<1938)return;
 var gy=function(x,z){return groundY?Math.max(groundY(x,z),0):0;};
 var tunnel=year>=1992;
 /* tunnel section of the alignment (under plaza embankment) */
 var tp=[[1058,128],[1123,233],[1186,345]];
 if(!tunnel)tp=[[1092,182],[1123,233],[1154,288]]; /* girder span */
 pathSegs(tp).forEach(function(s){
  var a=s[0],b=s[1],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),
   ux=dx/L,uz=dz/L,nx=-uz,nz=ux,steps=Math.ceil(L/14);
  for(var i=0;i<steps;i++){
   var t=(i+0.5)/steps,x=a[0]+dx*t,z=a[1]+dz*t,y=gy(x,z),
    ry=-Math.atan2(dz,dx);
   if(tunnel){
    /* ceiling slab + ribs + lights */
    B.box(0x8f8f8c,x,y+6.1,z,14.4,0.7,19,ry);
    B.box(0x6e6e6a,x,y+5.68,z,0.8,0.35,19,ry);
    B.box(0xfff2cc,x,y+5.45,z,2.2,0.14,0.5,ry,0,0,0x665522);
    /* side walls */
    B.box(0x9a9a94,x+nx*9.3,y+2.9,z+nz*9.3,14.4,5.8,0.7,ry);
    B.box(0x9a9a94,x-nx*9.3,y+2.9,z-nz*9.3,14.4,5.8,0.7,ry);
    /* wall stripe + sidewalk west side */
    B.box(0x3a6ea8,x+nx*8.9,y+1.1,z+nz*8.9,14.4,0.35,0.15,ry);
    B.box(0xcac4b4,x+nx*7.6,y+0.16,z+nz*7.6,14.4,0.32,2.6,ry);
    /* embankment grass shoulders above walls */
    B.box(0x6f8a58,x+nx*13,y+7.2,z+nz*13,14.4,2.2,8,ry,0,0.35);
    B.box(0x6f8a58,x-nx*13,y+7.2,z-nz*13,14.4,2.2,8,ry,0,-0.35);
   }else{
    /* 1938 I-beam girder overpass: steel girders, open sides */
    for(var gI=-3;gI<=3;gI++)
     B.box(0x4a4e52,x+nx*gI*2.6,y+6.0,z+nz*gI*2.6,14.4,0.9,0.45,ry);
    B.box(0x7d7d78,x,y+6.7,z,14.4,0.5,19,ry);
    B.box(0x8a8a84,x+nx*9.3,y+2.6,z+nz*9.3,2.2,5.2,2.2,ry);
    B.box(0x8a8a84,x-nx*9.3,y+2.6,z-nz*9.3,2.2,5.2,2.2,ry);
   }
   /* lane dashes through */
   B.box(0xf2e8b0,x,y+0.22,z,3.2,0.06,0.28,ry);
  }});
 /* portal faces + wing walls + signs */
 [tp[0],tp[tp.length-1]].forEach(function(p,idx){
  var q=idx===0?tp[1]:tp[tp.length-2];
  var dx=p[0]-q[0],dz=p[1]-q[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,
   nx=-uz,nz=ux,y=gy(p[0],p[1]),ry=-Math.atan2(uz,ux);
  if(tunnel){
   B.box(0xa3a39c,p[0],y+7.0,p[1],1.2,2.0,21,ry); /* portal brow */
   B.box(0x8f8f8c,p[0]+nx*10.2,y+3.2,p[1]+nz*10.2,1.2,6.4,2.4,ry);
   B.box(0x8f8f8c,p[0]-nx*10.2,y+3.2,p[1]-nz*10.2,1.2,6.4,2.4,ry);
   B.box(0x6f8a58,p[0]+nx*15,y+5.5,p[1]+nz*15,10,5,9,ry,0,0.3);
   B.box(0x6f8a58,p[0]-nx*15,y+5.5,p[1]-nz*15,10,5,9,ry,0,-0.3);
   B.sign(idx===0?'PINE GROVE AVE':'BLUE WATER BRIDGE',
    p[0]+ux*0.8,y+7.0,p[1]+uz*0.8,13,1.5,ry+Math.PI/2,'#ffffff','#1d4e6e');
  }else{
   B.sign('PINE GROVE AVE',p[0],y+7.6,p[1],11,1.3,ry+Math.PI/2,
    '#ffffff','#2e4a3a');
  }});
}
/* St. Clair rail tunnel: portals, approach cuts, bore under river */
function portal(B,p,dirX,dirZ,opts){
 var ry=-Math.atan2(dirZ,dirX),nx=-dirZ,nz=dirX,y=opts.y;
 /* face wall with circular opening (dark disc + ring segments) */
 B.box(opts.face,p[0],y+opts.h/2,p[1],2.2,opts.h,opts.w,ry);
 var cx=p[0]-dirX*1.25,cz=p[1]-dirZ*1.25;
 B.cyl(0x0c0e10,cx,y+opts.r+0.4,cz,opts.r,opts.r,0.5,20,ry,0,Math.PI/2);
 for(var i=0;i<14;i++){var a=i/14*Math.PI*2;
  B.box(opts.trim,cx+nx*Math.cos(a)*(opts.r+0.45),
   y+opts.r+0.4+Math.sin(a)*(opts.r+0.45),
   cz+nz*Math.cos(a)*(opts.r+0.45),0.7,1.1,1.1,ry,0,a);}
 /* wing/retaining walls flaring into approach cut */
 for(var s=-1;s<=1;s+=2){
  B.box(opts.face,p[0]-dirX*16+nx*s*(opts.w/2+3),y+opts.h/2-1,
   p[1]-dirZ*16+nz*s*(opts.w/2+3),34,opts.h-2,1.6,ry+s*0.16);
  B.box(0x6f8a58,p[0]-dirX*14+nx*s*(opts.w/2+9),y+opts.h-1,
   p[1]-dirZ*14+nz*s*(opts.w/2+9),36,3,10,ry+s*0.16,0,s*0.3);}
 if(opts.sign)B.sign(opts.sign,p[0]-dirX*1.5,y+opts.h+1.2,
  p[1]-dirZ*1.5,opts.w*0.72,1.7,ry+Math.PI/2,'#fff6e0','#3a3f46');
 if(opts.date)B.sign(opts.date,p[0]-dirX*1.5,y+opts.h-1.4,
  p[1]-dirZ*1.5,4.5,1.2,ry+Math.PI/2,'#3a3428','#cbbfa2');
 if(opts.sealed){ /* concrete plug + fence, old bore 1994+ */
  B.cyl(0xb0aca2,cx-dirX*0.4,y+opts.r+0.4,cz-dirZ*0.4,
   opts.r*0.96,opts.r*0.96,0.8,18,ry,0,Math.PI/2);
  for(var f=-3;f<=3;f++)
   B.box(0x777777,cx-dirX*4+nx*f*2.2,y+1.4,cz-dirZ*4+nz*f*2.2,
    0.12,2.8,0.12);
  B.box(0x999999,cx-dirX*4,y+2.6,cz-dirZ*4,0.1,0.12,14,ry);
  B.sign('SEALED 1994',cx-dirX*4.4,y+3.6,cz-dirZ*4.4,7,1.1,
   ry+Math.PI/2,'#ffffff','#6e3a2a');}
}
function bore(B,a,b,r,c,y0,y1){
 /* segmented tube under river, depth profile sagging mid-river */
 var dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,
  ry=-Math.atan2(dz,dx),steps=26;
 for(var i=0;i<steps;i++){
  var t=(i+0.5)/steps,x=a[0]+dx*t,z=a[1]+dz*t,
   sag=Math.sin(t*Math.PI)*9,y=y0+(y1-y0)*t-sag;
  B.cyl(c,x,y,z,r,r,L/steps+0.6,14,ry,0,Math.PI/2);
  if(i%2===0)B.cyl(0x565e66,x,y,z,r+0.22,r+0.22,0.7,14,ry,0,Math.PI/2);
 }
 /* rails + walkway + lights inside near US end (explore/fly) */
 for(var j=0;j<10;j++){var t2=j/26,x2=a[0]+dx*t2,z2=a[1]+dz*t2,
   y2=y0+(y1-y0)*t2-Math.sin(t2*Math.PI)*9;
  B.box(0x3c3833,x2,y2-r+0.5,z2,L/26,0.5,4.6,ry);
  B.box(0xfff2cc,x2,y2+r-0.7,z2,1.6,0.18,0.5,ry,0,0,0x665522);}
}
function approach(B,p,dirX,dirZ,year,y){
 /* descending open cut west/east of portal: walls, track, signals,
  * catenary 1908-58, fan house 1958+ */
 var ry=-Math.atan2(dirZ,dirX),nx=-dirZ,nz=dirX;
 for(var i=0;i<12;i++){
  var d=18+i*26,x=p[0]-dirX*d,z=p[1]-dirZ*d,
   ty=y+ (i/12)*13; /* rises away from portal ~2% grade dressing */
  B.box(0x55504a,x,ty,z,27,0.5,5.2,ry); /* ballast */
  B.box(0x9aa0a4,x+nx*0.72,ty+0.35,z+nz*0.72,27,0.14,0.16,ry);
  B.box(0x9aa0a4,x-nx*0.72,ty+0.35,z-nz*0.72,27,0.14,0.16,ry);
  for(var s=-1;s<=1;s+=2)
   B.box(0x8a8578,x+nx*s*7.5,ty+2.2,z+nz*s*7.5,27,4.6,1.4,ry);
  if(year>=1908&&year<=1958&&i%3===0){ /* catenary portals */
   for(var s2=-1;s2<=1;s2+=2)
    B.cyl(0x3a3f46,x+nx*s2*3.4,ty+4,z+nz*s2*3.4,0.14,0.18,8,7);
   B.box(0x3a3f46,x,ty+7.8,z,0.25,0.25,7.2,ry);}
 }
 /* signal gantry near portal */
 var sx=p[0]-dirX*30,sz=p[1]-dirZ*30;
 for(var s3=-1;s3<=1;s3+=2)
  B.cyl(0x666c72,sx+nx*s3*4, y+4.5,sz+nz*s3*4,0.16,0.2,9,7);
 B.box(0x666c72,sx,y+8.8,sz,0.4,0.5,8.6,ry);
 B.box(0x22262a,sx,y+7.6,sz,0.5,1.5,0.7,ry);
 B.sph(year>=1891?0x2e8a4a:0x8a2a2a,sx-dirX*0.4,y+7.9,sz-dirZ*0.4,0.24);
 if(year>=1958){ /* ventilation fan house */
  var fx=p[0]-dirX*55+nx*13,fz=p[1]-dirZ*55+nz*13;
  B.box(0x9a8a76,fx,y+4,fz,12,6,9,ry);
  B.box(0x5a5a5e,fx,y+7.4,fz,13,0.7,10,ry);
  B.cyl(0x777777,fx,y+9,fz,1.6,1.9,3,12);
  B.sign('TUNNEL VENTILATION',fx-dirX*6.2,y+5.4,fz-dirZ*6.2,9,1.2,
   ry+Math.PI/2,'#ffffff','#3a3f46');}
}
function buildRail(B,year,groundY){
 if(year<1889)return;
 var gy=function(x,z){return groundY?Math.max(groundY(x,z),0):0;};
 var usY=gy(RAIL.oldUS[0],RAIL.oldUS[1])-13,
  caY=gy(RAIL.oldCA[0],RAIL.oldCA[1])-13;
 var dx=RAIL.oldCA[0]-RAIL.oldUS[0],dz=RAIL.oldCA[1]-RAIL.oldUS[1],
  L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L;
 if(year<1891){ /* construction: shields, spoil, timber staging */
  [RAIL.oldUS,RAIL.oldCA].forEach(function(p,idx){
   var dir=idx===0?1:-1,y=idx===0?usY:caY;
   B.cyl(0x6e5638,p[0],y+3.4,p[1],3.6,3.6,7,14,-Math.atan2(uz,ux),0,Math.PI/2);
   for(var i=0;i<8;i++)
    B.box(0x8a6a48,p[0]-ux*dir*(10+i*7),y+2+(i%3),p[1]-uz*dir*(10+i*7)+(i%2?6:-6),5,2.4,3,i*0.4);
   B.sign('ST CLAIR TUNNEL WORKS 1890',p[0]-ux*dir*8,y+10,p[1]-uz*dir*8,
    16,1.8,-Math.atan2(uz,ux)+Math.PI/2,'#fff6e0','#5c4430');});
  bore(B,RAIL.oldUS,RAIL.oldCA,3.0,0x7a6a52,usY+3.4,caY+3.4);
  return;}
 /* old bore always present from 1891 (sealed after 1994) */
 portal(B,RAIL.oldUS,ux,uz,{y:usY,w:42,h:11,r:3.05,face:0xb8a888,
  trim:0x9a8a6e,sign:'ST. CLAIR',date:'1890',sealed:year>=1994});
 portal(B,RAIL.oldCA,-ux,-uz,{y:caY,w:42,h:11,r:3.05,face:0xb8a888,
  trim:0x9a8a6e,sign:'ST. CLAIR',date:'1890',sealed:year>=1994});
 bore(B,RAIL.oldUS,RAIL.oldCA,3.05,year>=1994?0x5e625f:0x6e7a82,
  usY+3.45,caY+3.45);
 approach(B,RAIL.oldUS,ux,uz,year,usY);
 approach(B,RAIL.oldCA,-ux,-uz,year,caY);
 if(year>=1993){ /* new bore, ~27 m north, larger */
  var nux=ux,nuz=uz;
  portal(B,RAIL.newUS,nux,nuz,{y:usY+1,w:34,h:13,r:4.2,face:0xa8a8a2,
   trim:0x7d838a,sign:year>=2004?'PAUL M. TELLIER TUNNEL':
    'ST. CLAIR TUNNEL',sealed:false});
  portal(B,RAIL.newCA,-nux,-nuz,{y:caY+1,w:34,h:13,r:4.2,face:0xa8a8a2,
   trim:0x7d838a,sign:year>=2004?'PAUL M. TELLIER TUNNEL':
    'ST. CLAIR TUNNEL',sealed:false});
  bore(B,RAIL.newUS,RAIL.newCA,4.2,0x7d8894,usY+5.0,caY+5.0);
  approach(B,RAIL.newUS,nux,nuz,year,usY+1);
  approach(B,RAIL.newCA,-nux,-nuz,year,caY+1);
  if(year===1993)B.sign('NEW BORE UNDER CONSTRUCTION',
   RAIL.newUS[0]-60,usY+18,RAIL.newUS[1],20,2.2,Math.PI/2,
   '#ffffff','#a85a2a');
 }
 /* mid-river label sign on surface (museum marker, labelled) */
 B.sign(year>=2004?'PAUL M. TELLIER TUNNEL BELOW':
  'ST. CLAIR TUNNEL BELOW',2315,7,4525,30,3,0.1,'#ffffff','#1d4e6e');
 B.cyl(0x3a6ea8,2315,2.5,4525,0.5,0.7,5,8);
}
function build(year,groundY){
 var st=eraState(year);
 if(st.car==='none'&&st.rail==='none')return null;
 var B=new Batch(),g=new THREE.Group();
 buildCar(B,year,groundY);
 buildRail(B,year,groundY);
 var tris=B.build(g);
 g.userData.tris=tris;g.userData.state=st;
 g.userData.counts={carTunnel:st.car==='embankment-tunnel'?1:0,
  carOverpass:st.car==='girder-overpass'?1:0,
  railBores:year<1891?0:year>=1993?2:1,
  railSealed:year>=1994?1:0};
 return g;}
function census(year){var st=eraState(year);
 return {car:st.car,rail:st.rail,railName:st.railName,
  bores:year<1891?0:year>=1993?2:1};}
window.PHTMTunnels={car:CAR,rail:RAIL,build:build,census:census,
 eraState:eraState};
})();
