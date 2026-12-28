/* Port Huron Time Machine — Port Huron KOA Resort cabins
 * (the maintainer 2026-12-26: "are the koa cabins modeled? you can use the
 * pictures on the review page"). Review-page picture look-notes
 * only, original geometry, no imagery shipped. Cabin positions/
 * sizes MEASURED from baked OSM cabin footprints at 5111 Lapeer
 * Rd, Kimball (146 footprints); family classification by footprint
 * length estimated. Layout features estimated from aerial/review
 * context, labelled. Era modern (gate 2000 estimated; resort
 * founding year unverified). Notes: ../research-koa-cabins.md */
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
 if(this.veg){var vg=new THREE.Group();vg.name='vegetation';
  tris+=this.veg.build(vg);g.add(vg);
  if(window.PHTMVegetation)PHTMVegetation.register(vg);}
 return tris;};

var SITE={key:'koa',name:'Port Huron KOA Resort',addr:'5111 Lapeer Rd, Kimball',
 x:-6400,z:1950,rot:0,from:2000,reviews:1946};
var CABINS=[
 {x:-6176.3,z:2053.4,w:8.7,d:8.5,rot:0,fam:'rustic'},
 {x:-6158.9,z:2053.3,w:8.7,d:8.5,rot:90,fam:'rustic'},
 {x:-6212.6,z:2056.1,w:7.1,d:5.8,rot:0,fam:'rustic'},
 {x:-6207.7,z:2071.1,w:6.0,d:5.0,rot:0,fam:'rustic'},
 {x:-6202.6,z:2084.4,w:5.8,d:3.9,rot:0,fam:'rustic'},
 {x:-6193.8,z:2096.1,w:6.6,d:5.7,rot:0,fam:'rustic'},
 {x:-6161.5,z:2118.1,w:7.9,d:7.4,rot:90,fam:'rustic'},
 {x:-6151.7,z:2107.8,w:7.8,d:7.0,rot:0,fam:'rustic'},
 {x:-6179.9,z:2077.7,w:7.5,d:6.6,rot:0,fam:'rustic'},
 {x:-6184.2,z:2061.9,w:7.6,d:5.5,rot:0,fam:'rustic'},
 {x:-6172.7,z:2129.2,w:9.1,d:7.2,rot:0,fam:'rustic'},
 {x:-6196.7,z:2146.6,w:6.7,d:6.6,rot:90,fam:'rustic'},
 {x:-6151.5,z:2097.0,w:6.2,d:5.3,rot:0,fam:'rustic'},
 {x:-6161.4,z:2082.6,w:7.8,d:7.5,rot:0,fam:'rustic'},
 {x:-6153.0,z:2148.6,w:7.5,d:6.8,rot:90,fam:'rustic'},
 {x:-6141.9,z:2153.1,w:8.4,d:7.4,rot:90,fam:'rustic'},
 {x:-6133.9,z:2172.5,w:7.0,d:5.3,rot:0,fam:'rustic'},
 {x:-6130.8,z:2185.3,w:7.2,d:6.4,rot:90,fam:'rustic'},
 {x:-6215.5,z:2141.9,w:6.2,d:4.7,rot:0,fam:'rustic'},
 {x:-6211.8,z:2152.1,w:7.3,d:6.9,rot:0,fam:'rustic'},
 {x:-6204.2,z:2169.9,w:7.4,d:6.9,rot:0,fam:'rustic'},
 {x:-6191.6,z:2167.6,w:7.4,d:6.4,rot:0,fam:'rustic'},
 {x:-6198.8,z:2190.1,w:7.6,d:7.5,rot:0,fam:'rustic'},
 {x:-6186.6,z:2186.1,w:6.9,d:4.5,rot:90,fam:'rustic'},
 {x:-6174.8,z:2187.6,w:6.4,d:5.3,rot:90,fam:'rustic'},
 {x:-6163.8,z:2185.5,w:6.5,d:5.3,rot:0,fam:'rustic'},
 {x:-6165.6,z:2195.7,w:6.9,d:6.4,rot:0,fam:'rustic'},
 {x:-6175.2,z:2206.5,w:6.9,d:5.5,rot:90,fam:'rustic'},
 {x:-6196.6,z:2208.4,w:7.5,d:6.7,rot:0,fam:'rustic'},
 {x:-6190.1,z:2231.0,w:7.3,d:6.2,rot:90,fam:'rustic'},
 {x:-6175.0,z:2232.0,w:7.4,d:5.3,rot:90,fam:'rustic'},
 {x:-6158.9,z:2227.9,w:9.5,d:8.6,rot:0,fam:'rustic'},
 {x:-6145.1,z:2219.5,w:7.5,d:6.8,rot:0,fam:'rustic'},
 {x:-6142.6,z:2208.0,w:8.5,d:7.9,rot:0,fam:'rustic'},
 {x:-6129.0,z:2210.0,w:8.0,d:6.0,rot:90,fam:'rustic'},
 {x:-6195.8,z:2245.1,w:6.9,d:4.6,rot:90,fam:'rustic'},
 {x:-6181.2,z:2244.6,w:6.7,d:4.8,rot:90,fam:'rustic'},
 {x:-6169.5,z:2247.1,w:7.4,d:6.4,rot:90,fam:'rustic'},
 {x:-6161.7,z:2255.7,w:9.3,d:7.8,rot:0,fam:'rustic'},
 {x:-6148.9,z:2263.9,w:8.2,d:6.0,rot:0,fam:'rustic'},
 {x:-6151.1,z:2248.5,w:9.1,d:8.0,rot:0,fam:'rustic'},
 {x:-6144.9,z:2234.6,w:7.4,d:6.5,rot:90,fam:'rustic'},
 {x:-6128.6,z:2244.4,w:6.7,d:5.0,rot:0,fam:'rustic'},
 {x:-6128.8,z:2257.5,w:8.4,d:6.8,rot:0,fam:'rustic'},
 {x:-6109.0,z:2262.1,w:9.0,d:6.4,rot:90,fam:'rustic'},
 {x:-6108.5,z:2296.1,w:9.6,d:6.6,rot:90,fam:'rustic'},
 {x:-6150.9,z:2287.8,w:8.0,d:5.3,rot:0,fam:'rustic'},
 {x:-6150.2,z:2307.3,w:9.0,d:7.0,rot:0,fam:'rustic'},
 {x:-6166.0,z:2320.6,w:8.0,d:6.2,rot:90,fam:'rustic'},
 {x:-6223.9,z:2240.2,w:7.5,d:4.3,rot:0,fam:'rustic'},
 {x:-6228.2,z:2259.3,w:7.4,d:5.1,rot:0,fam:'rustic'},
 {x:-6228.4,z:2271.6,w:8.9,d:6.9,rot:0,fam:'rustic'},
 {x:-6219.6,z:2285.9,w:8.5,d:7.2,rot:0,fam:'rustic'},
 {x:-6212.8,z:2297.8,w:8.9,d:8.1,rot:0,fam:'rustic'},
 {x:-6207.3,z:2307.7,w:8.1,d:7.0,rot:0,fam:'rustic'},
 {x:-6202.8,z:2320.7,w:7.9,d:7.4,rot:90,fam:'rustic'},
 {x:-6186.7,z:2320.9,w:6.4,d:5.1,rot:90,fam:'rustic'},
 {x:-6176.0,z:2320.1,w:7.5,d:5.9,rot:90,fam:'rustic'},
 {x:-6090.2,z:2289.7,w:9.4,d:6.3,rot:0,fam:'rustic'},
 {x:-6089.6,z:2302.7,w:11.1,d:9.0,rot:0,fam:'deluxe'},
 {x:-6066.2,z:2313.1,w:8.7,d:6.6,rot:0,fam:'rustic'},
 {x:-6060.1,z:2303.9,w:9.4,d:6.7,rot:0,fam:'rustic'},
 {x:-6057.9,z:2289.4,w:8.8,d:5.3,rot:0,fam:'rustic'},
 {x:-6059.7,z:2268.7,w:11.4,d:5.7,rot:0,fam:'deluxe'},
 {x:-6061.3,z:2253.1,w:12.6,d:4.6,rot:0,fam:'deluxe'},
 {x:-6061.7,z:2237.1,w:12.6,d:4.1,rot:0,fam:'deluxe'},
 {x:-6062.1,z:2221.3,w:12.7,d:3.8,rot:0,fam:'deluxe'},
 {x:-6062.3,z:2159.9,w:11.4,d:4.8,rot:0,fam:'deluxe'},
 {x:-6062.4,z:2149.4,w:12.4,d:5.0,rot:0,fam:'deluxe'},
 {x:-6065.3,z:2133.0,w:10.1,d:5.5,rot:0,fam:'rustic'},
 {x:-6105.2,z:2103.1,w:10.4,d:8.9,rot:90,fam:'deluxe'},
 {x:-6099.9,z:2147.4,w:13.0,d:8.7,rot:0,fam:'deluxe'},
 {x:-6097.9,z:2160.8,w:11.8,d:4.6,rot:0,fam:'deluxe'},
 {x:-6095.5,z:2204.6,w:9.0,d:4.3,rot:0,fam:'rustic'},
 {x:-6095.3,z:2216.7,w:9.2,d:3.1,rot:0,fam:'rustic'},
 {x:-6095.3,z:2235.4,w:8.7,d:3.8,rot:90,fam:'rustic'},
 {x:-6096.2,z:2248.8,w:10.8,d:3.8,rot:0,fam:'deluxe'},
 {x:-6223.2,z:2210.8,w:7.4,d:7.0,rot:90,fam:'rustic'},
 {x:-6247.0,z:2219.3,w:5.6,d:4.0,rot:90,fam:'rustic'},
 {x:-6225.1,z:2201.9,w:5.2,d:3.9,rot:0,fam:'rustic'},
 {x:-6222.1,z:2193.9,w:6.8,d:4.9,rot:0,fam:'rustic'},
 {x:-6231.0,z:2185.7,w:6.3,d:5.8,rot:90,fam:'rustic'},
 {x:-6247.7,z:2167.6,w:7.4,d:7.1,rot:90,fam:'rustic'},
 {x:-6251.7,z:2155.6,w:7.3,d:5.2,rot:0,fam:'rustic'},
 {x:-6253.4,z:2144.9,w:7.2,d:5.1,rot:0,fam:'rustic'},
 {x:-6258.9,z:2185.1,w:7.8,d:5.4,rot:0,fam:'rustic'},
 {x:-6260.4,z:2173.7,w:7.4,d:4.7,rot:0,fam:'rustic'},
 {x:-6261.9,z:2160.7,w:6.0,d:4.4,rot:0,fam:'rustic'},
 {x:-6264.9,z:2146.9,w:7.5,d:5.8,rot:0,fam:'rustic'},
 {x:-6293.1,z:2168.9,w:6.7,d:5.1,rot:0,fam:'rustic'},
 {x:-6298.4,z:2185.6,w:6.9,d:4.9,rot:0,fam:'rustic'},
 {x:-6292.3,z:2194.1,w:6.6,d:4.7,rot:0,fam:'rustic'},
 {x:-6289.8,z:2209.3,w:7.1,d:5.3,rot:0,fam:'rustic'},
 {x:-6290.4,z:2218.9,w:7.2,d:4.6,rot:0,fam:'rustic'},
 {x:-6290.1,z:2230.8,w:7.0,d:4.2,rot:0,fam:'rustic'},
 {x:-6294.1,z:2157.1,w:9.3,d:6.8,rot:90,fam:'rustic'},
 {x:-6290.0,z:2241.2,w:6.1,d:3.9,rot:0,fam:'rustic'},
 {x:-6454.3,z:2065.4,w:6.4,d:4.2,rot:0,fam:'rustic'},
 {x:-6453.8,z:2053.9,w:7.4,d:3.7,rot:0,fam:'rustic'},
 {x:-6454.1,z:2042.2,w:7.5,d:4.2,rot:0,fam:'rustic'},
 {x:-6455.1,z:2030.5,w:6.9,d:4.0,rot:0,fam:'rustic'},
 {x:-6455.3,z:2018.2,w:7.9,d:4.0,rot:0,fam:'rustic'},
 {x:-6455.9,z:1998.2,w:7.5,d:3.9,rot:0,fam:'rustic'},
 {x:-6456.3,z:1986.1,w:8.1,d:4.0,rot:0,fam:'rustic'},
 {x:-6457.4,z:1973.8,w:7.5,d:4.7,rot:0,fam:'rustic'},
 {x:-6458.7,z:1961.1,w:8.8,d:7.6,rot:0,fam:'rustic'},
 {x:-6472.2,z:1951.3,w:8.1,d:7.0,rot:90,fam:'rustic'},
 {x:-6484.6,z:1947.5,w:8.5,d:6.6,rot:90,fam:'rustic'},
 {x:-6497.0,z:1943.9,w:7.7,d:6.3,rot:90,fam:'rustic'},
 {x:-6516.1,z:1955.4,w:8.8,d:5.9,rot:0,fam:'rustic'},
 {x:-6516.0,z:1967.5,w:8.8,d:7.0,rot:0,fam:'rustic'},
 {x:-6515.6,z:1979.6,w:9.3,d:6.3,rot:0,fam:'rustic'},
 {x:-6515.6,z:1991.6,w:9.3,d:7.0,rot:0,fam:'rustic'},
 {x:-6515.2,z:2004.0,w:9.4,d:6.5,rot:0,fam:'rustic'},
 {x:-6514.9,z:2016.0,w:8.9,d:7.3,rot:0,fam:'rustic'},
 {x:-6514.9,z:2028.3,w:8.8,d:6.4,rot:0,fam:'rustic'},
 {x:-6514.3,z:2040.6,w:8.7,d:7.1,rot:0,fam:'rustic'},
 {x:-6514.7,z:2052.8,w:8.7,d:6.8,rot:0,fam:'rustic'},
 {x:-6514.7,z:2064.6,w:8.9,d:6.8,rot:0,fam:'rustic'},
 {x:-6558.3,z:2203.8,w:9.3,d:9.0,rot:0,fam:'rustic'},
 {x:-6543.1,z:2212.6,w:9.3,d:8.7,rot:90,fam:'rustic'},
 {x:-6538.9,z:2200.8,w:8.1,d:6.1,rot:0,fam:'rustic'},
 {x:-6538.6,z:2189.3,w:7.5,d:4.7,rot:0,fam:'rustic'},
 {x:-6536.3,z:2176.8,w:7.1,d:4.4,rot:90,fam:'rustic'},
 {x:-6526.0,z:2176.6,w:7.4,d:4.3,rot:90,fam:'rustic'},
 {x:-6524.6,z:2186.0,w:6.1,d:3.8,rot:0,fam:'rustic'},
 {x:-6524.0,z:2198.2,w:7.0,d:4.6,rot:0,fam:'rustic'},
 {x:-6524.9,z:2211.2,w:7.8,d:4.6,rot:0,fam:'rustic'},
 {x:-6522.6,z:2227.6,w:9.0,d:8.4,rot:90,fam:'rustic'},
 {x:-6506.6,z:2234.0,w:9.0,d:7.0,rot:90,fam:'rustic'},
 {x:-6495.1,z:2237.3,w:8.4,d:8.2,rot:90,fam:'rustic'},
 {x:-6475.6,z:2246.8,w:7.2,d:6.8,rot:90,fam:'rustic'},
 {x:-6458.9,z:2246.6,w:9.1,d:8.2,rot:0,fam:'rustic'},
 {x:-6443.9,z:2248.2,w:6.3,d:3.9,rot:90,fam:'rustic'},
 {x:-6464.9,z:2226.9,w:8.6,d:8.5,rot:0,fam:'rustic'},
 {x:-6479.1,z:2215.9,w:8.2,d:8.2,rot:0,fam:'rustic'},
 {x:-6495.8,z:2208.4,w:9.5,d:9.1,rot:0,fam:'rustic'},
 {x:-6446.2,z:2209.1,w:7.7,d:5.2,rot:90,fam:'rustic'},
 {x:-6316.8,z:2174.4,w:10.9,d:5.9,rot:0,fam:'deluxe'},
 {x:-6307.6,z:2185.7,w:8.3,d:4.1,rot:90,fam:'rustic'},
 {x:-6318.1,z:2195.1,w:10.0,d:4.8,rot:0,fam:'rustic'},
 {x:-6314.9,z:2204.7,w:8.8,d:3.7,rot:0,fam:'rustic'},
 {x:-6305.9,z:2215.1,w:9.1,d:4.9,rot:90,fam:'rustic'},
 {x:-6314.0,z:2227.7,w:7.9,d:4.8,rot:0,fam:'rustic'},
 {x:-6303.2,z:2235.8,w:9.1,d:8.9,rot:90,fam:'rustic'},
 {x:-6302.2,z:2248.8,w:10.1,d:7.2,rot:90,fam:'rustic'}
];
function tree(B,x,z,type,s){s=s||1;
 B=B.veg||(B.veg=new Batch()); /* vegetation toggle */
 B.cyl(0x5c4430,x,2.2*s,z,0.2*s,0.3*s,4.4*s,7);
 if(type==='evergreen'){B.cyl(0x2e5a3c,x,4.4*s,z,0.25*s,2.0*s,4.4*s,9);
  B.cyl(0x356646,x,6.8*s,z,0.08*s,1.3*s,3.6*s,9);}
 else{var c=type==='oak'?0x4a6e3c:0x557a44;
  B.sph(c,x,6.4*s,z,2.9*s,1.05);B.sph(0x5d8448,x+1.3*s,5.2*s,z+0.5*s,1.7*s,1);}}
function picnic(B,x,z,ry){B.box(0x8a6a48,x,0.78,z,1.9,0.09,0.95,ry);
 B.box(0x7a5c3e,x,0.48,z+0.72,1.9,0.08,0.32,ry);
 B.box(0x7a5c3e,x,0.48,z-0.72,1.9,0.08,0.32,ry);
 B.box(0x6b4f34,x-0.75,0.38,z,0.12,0.76,1.5,ry);
 B.box(0x6b4f34,x+0.75,0.38,z,0.12,0.76,1.5,ry);}
function firering(B,x,z){B.cyl(0x3a3a3a,x,0.22,z,0.55,0.62,0.44,10);
 B.cyl(0x8a8a86,x,0.1,z,0.85,0.95,0.2,10);
 B.box(0x5c4430,x,0.5,z,0.9,0.16,0.2,0.6);B.box(0x5c4430,x,0.55,z,0.9,0.16,0.2,-0.5);}
/* rustic log cabin: honey logs + chinking, steep cedar-shake gable,
 * deep porch on log posts, swing, picnic table. Interior (review
 * photos): knotty pine, double bed + bunks, no bath/kitchen. */
function rustic(B,c){
 var w=Math.min(c.w,9.5),d=Math.max(c.d,4.2);
 B.box(0x9a7a52,0,0.25,0,w+0.3,0.5,d+0.3); /* pad/foundation */
 for(var i=0;i<7;i++){var y=0.75+i*0.38;
  B.cyl(0xb08a58,0,y,d/2,0.19,0.19,w,7,0,0,Math.PI/2);
  B.cyl(0xb08a58,0,y,-d/2,0.19,0.19,w,7,0,0,Math.PI/2);
  B.cyl(0xa67f50,-w/2,y,0,0.19,0.19,d,7,Math.PI/2,0,0);
  B.cyl(0xa67f50,w/2,y,0,0.19,0.19,d,7,Math.PI/2,0,0);
  B.box(0xd8cbb2,0,y+0.19,d/2,w,0.07,0.1); /* chinking */
  B.box(0xd8cbb2,0,y+0.19,-d/2,w,0.07,0.1);}
 B.box(0x8a6a44,0,3.35,0,w,0.35,d);
 /* steep gable roof, cedar shake */
 B.box(0x6e5a44,0,4.35,d/4+0.35,w+0.9,0.18,d/2+1.5,0,0.72);
 B.box(0x7a6450,0,4.35,-d/4-0.35,w+0.9,0.18,d/2+1.5,0,-0.72);
 B.box(0x9a7a52,-w/2+0.15,4.1,0,0.3,1.7,d-0.6);
 B.box(0x9a7a52,w/2-0.15,4.1,0,0.3,1.7,d-0.6);
 /* door + windows front */
 B.box(0x5c3d24,-w/4,1.75,d/2+0.22,1.0,2.15,0.14);
 B.box(0xbfd8e2,w/4,2.05,d/2+0.22,1.25,1.15,0.14,0,0,0,0x223038);
 B.box(0xf2ead8,w/4,2.05,d/2+0.3,0.08,1.15,0.08);
 B.box(0xbfd8e2,0,4.25,d/2+0.1,0.8,0.8,0.12,0,0,0,0x223038);
 /* deep porch, log posts, swing */
 B.box(0x8a6a48,0,0.55,d/2+1.25,w,0.16,2.5);
 B.box(0x6e5a44,0,3.15,d/2+1.35,w+0.5,0.16,2.9,0,0.24);
 [-w/2+0.4,w/2-0.4].forEach(function(px){
  B.cyl(0x8a6a44,px,1.85,d/2+2.25,0.14,0.16,2.6,8);});
 B.box(0x7a5c3e,w/4,1.05,d/2+1.9,1.7,0.1,0.55); /* swing seat */
 B.box(0x7a5c3e,w/4,1.5,d/2+1.62,1.7,0.85,0.1,0,-0.18);
 B.cyl(0x444444,w/4-0.75,2.05,d/2+1.9,0.03,0.03,1.9,5);
 B.cyl(0x444444,w/4+0.75,2.05,d/2+1.9,0.03,0.03,1.9,5);
 picnic(B,-w/4, d/2+4.3,0); firering(B,w/3,d/2+4.6);}
/* deluxe patio cabin: longer gray-brown siding, white trim, red
 * fascia, clerestory windows, raised deck + lattice, red paver
 * patio, fire ring, concrete pad. Interior kitchen/bath/bedroom/
 * loft probable from listing class, labelled estimated. */
function deluxe(B,c){
 var w=Math.max(c.w,10.2),d=Math.max(c.d,4.4);
 B.box(0xb8b4ac,0,0.18,0,w+1.6,0.36,d+3.4); /* concrete pad */
 B.box(0x8d8378,0,1.95,0,w,3.3,d); /* gray-brown siding */
 for(var i=0;i<6;i++)B.box(0x7d7368,0,0.75+i*0.52,d/2+0.06,w,0.07,0.08);
 B.box(0xf4f1ea,0,3.72,0,w+0.3,0.24,d+0.3); /* white trim band */
 B.box(0x5a5a5e,0,4.35,d/4+0.3,w+0.8,0.16,d/2+1.3,0,0.5);
 B.box(0x66666a,0,4.35,-d/4-0.3,w+0.8,0.16,d/2+1.3,0,-0.5);
 B.box(0xa83226,0,3.95,d/2+0.75,w+0.8,0.3,0.14); /* red fascia */
 B.box(0xa83226,0,3.95,-d/2-0.75,w+0.8,0.3,0.14);
 /* clerestory windows + door + picture window */
 for(var j=-2;j<=2;j++)
  B.box(0xcfe4ee,j*w/5.4,3.25,d/2+0.1,1.35,0.55,0.12,0,0,0,0x223038);
 B.box(0xf4f1ea,-w/3,1.7,d/2+0.1,1.05,2.2,0.14);
 B.box(0xcfe4ee,w/5,1.95,d/2+0.1,2.4,1.35,0.12,0,0,0,0x223038);
 B.box(0xf4f1ea,w/5,1.95,d/2+0.18,0.09,1.35,0.08);
 /* raised wood deck, lattice skirt, steps */
 B.box(0x9a7a58,0,0.85,d/2+1.7,w*0.82,0.16,3.2);
 for(var k=-4;k<=4;k++)
  B.box(0x7a5c3e,k*w/10.5,0.42,d/2+3.24,0.14,0.85,0.08,0,0,0.6);
 B.box(0x8a6a48,0,1.45,d/2+3.28,w*0.82,0.09,0.09);
 for(var m=-5;m<=5;m++)B.box(0x8a6a48,m*w/13,1.15,d/2+3.28,0.07,0.62,0.07);
 B.box(0x9a7a58,-w/3,0.55,d/2+3.85,1.5,0.14,1.1);
 B.box(0x9a7a58,-w/3,0.25,d/2+4.45,1.5,0.14,1.0);
 /* red paver patio + fire ring + picnic */
 B.box(0xa85a48,w/4,0.42,d/2+5.2,4.6,0.14,3.4);
 for(var n=-2;n<=2;n++)B.box(0x8f4a3a,w/4+n*0.92,0.5,d/2+5.2,0.07,0.05,3.4);
 firering(B,w/4,d/2+5.2); picnic(B,-w/3,d/2+6.2,0.2);
 (B.veg||(B.veg=new Batch())).sph(0x2e5a3c,-w/2+0.5,0.75,d/2+0.9,0.62,0.85); /* evergreen shrub, veg toggle */
 B.sph(0x356646,w/2-0.5,0.75,d/2+0.9,0.62,0.85);}
/* resort layout (estimated positions from aerial/review context) */
function layout(B){
 /* Trading Post western false front */
 var tx=-120,tz=-30;
 B.box(0x9a7a52,tx,2.2,tz,22,4.4,12);
 B.box(0x8a6a44,tx,5.6,tz+5.8,23,2.6,0.5); /* false front */
 B.box(0x6e5a44,tx,4.75,tz,23,0.25,13.5,0,0.12);
 B.box(0x7a5c3e,tx,0.6,tz+8.2,23,0.2,4.6); /* boardwalk porch */
 [-10,-3.4,3.4,10].forEach(function(o){
  B.cyl(0x6b4f34,tx+o,2.1,tz+10.2,0.14,0.16,3.4,8);});
 B.box(0x6e5a44,tx,3.95,tz+8.6,23,0.16,4.4,0,0.2);
 B.box(0xbfd8e2,tx-6,2.1,tz+6.1,4.4,2.2,0.14,0,0,0,0x223038);
 B.box(0xbfd8e2,tx+6,2.1,tz+6.1,4.4,2.2,0.14,0,0,0,0x223038);
 B.box(0x5c3d24,tx,1.8,tz+6.1,1.8,2.7,0.16);
 B.sign('TRADING POST',tx,5.7,tz+6.12,13,1.7,0);
 /* pool + deck + umbrellas */
 B.box(0xd8d2c4,-52,0.25,-62,34,0.5,20);
 B.box(0x3f9ec4,-52,0.55,-62,29,0.25,15.5,0,0,0,0x0d3040);
 B.box(0x7fc8e0,-52,0.68,-62,27,0.08,13.5);
 [-64,-52,-40].forEach(function(px){
  B.cyl(0xf2ead8,px,1.7,-50.5,0.06,0.06,2.6,6);
  B.cyl(0xc44a3a,px,3.15,-50.5,0.15,2.1,0.8,10);});
 /* mini golf greens */
 for(var i=0;i<6;i++){var gx=-18+(i%3)*11,gz=-78+Math.floor(i/3)*12;
  B.box(0x4a8a4e,gx,0.22,gz,9,0.44,10);
  B.box(0x5da362,gx,0.48,gz,7.4,0.1,8.4);
  B.cyl(0xf2ead8,gx+2,1.0,gz-2,0.04,0.04,1.4,5);
  B.box(0xc44a3a,gx+2.45,1.55,gz-2,0.85,0.5,0.05);}
 /* jumping pillow + playground */
 B.sph(0xf2c53a,28,0.2,-66,7.5,0.32);
 B.box(0xd8c9a8,28,0.15,-66,17,0.3,15);
 B.box(0xc44a3a,52,1.6,-60,0.25,3.2,0.25);B.box(0xc44a3a,58,1.6,-60,0.25,3.2,0.25);
 B.box(0x3a6ea8,55,3.25,-60,6.4,0.22,0.22);
 [-1.8,0,1.8].forEach(function(o){
  B.box(0x8a6a48,55+o,1.15,-60,0.65,0.09,0.4);
  B.cyl(0x888888,55+o-0.28,2.2,-60,0.03,0.03,2.1,5);
  B.cyl(0x888888,55+o+0.28,2.2,-60,0.03,0.03,2.1,5);});
 B.box(0xf2c53a,66,1.5,-62,0.9,3.0,4.6,0,0.5); /* slide */
 /* Sawmill City sluice (boundary uncertain, labelled) */
 B.box(0x8a6a48,86,1.5,-44,16,0.3,2.2,0.5,0.16);
 [-6,0,6].forEach(function(o){
  B.box(0x6b4f34,86+o*0.88,0.8,-44-o*0.48,0.3,1.6,0.3);});
 B.box(0x3f9ec4,86,1.72,-44,15.4,0.1,1.1,0.5,0.16);
 B.sign('SAWMILL CITY',86,3.4,-40,9,1.4,0.5);
 /* bathhouse near rustic cabins */
 B.box(0x9a8a76,-108,1.9,38,13,3.8,7);
 B.box(0x6e5a44,-108,4.35,38.9,14,0.18,4.6,0,0.55);
 B.box(0x7a6450,-108,4.35,37.1,14,0.18,4.6,0,-0.55);
 B.sign('BATHHOUSE',-108,3.1,41.6,7,1.1,0);
 /* entrance sign, Lacey Ave side (estimated) */
 B.cyl(0x6b4f34,-178,2.6,96,0.22,0.26,5.2,8);
 B.cyl(0x6b4f34,-166,2.6,96,0.22,0.26,5.2,8);
 B.sign('PORT HURON KOA',-172,4.6,96,15,2.2,0,'#fff6e0','#a83226');
 /* RV loops: angled gravel pads (estimated rows) */
 for(var r2=0;r2<3;r2++)for(var s2=0;s2<8;s2++){
  var px2=-150+s2*21,pz2=58+r2*34;
  B.box(0xcabfa8,px2,0.14,pz2,7.5,0.28,17,0.42);
  if((s2+r2)%3!==0){ /* parked RV/trailer on some pads */
   B.box(0xf0ece2,px2,1.85,pz2,3.1,2.9,10.5,0.42);
   B.box(0x9fc4d4,px2,2.5,pz2,3.16,0.8,8.6,0.42,0,0,0x223038);
   B.box(0xc44a3a,px2,1.15,pz2,3.16,0.42,10.5,0.42);}}
 /* trees: tall deciduous dappled shade, gaps roads/pool, denser
  * south/east belts, evergreen corner shrubs, oak between deluxe */
 var seed=7;function rnd(){seed=(seed*1103515245+12345)%2147483648;
  return seed/2147483648;}
 for(var t=0;t<90;t++){
  var tx2=-205+rnd()*430,tz2=-115+rnd()*300;
  if(tx2>-72&&tx2<-32&&tz2>-76&&tz2<-46)continue; /* pool gap */
  if(Math.abs(tz2-58)<9||Math.abs(tz2-92)<9||Math.abs(tz2-126)<9)continue;
  tree(B,tx2,tz2,rnd()<0.16?'evergreen':(rnd()<0.4?'oak':'maple'),
   0.9+rnd()*0.55);}
 for(var b2=0;b2<26;b2++){ /* south + east belts denser */
  tree(B,-205+b2*17+rnd()*6,168+rnd()*22,'oak',1.05+rnd()*0.4);
  tree(B,218+rnd()*18,-105+b2*11+rnd()*5,'maple',1+rnd()*0.4);}
 [[196,128],[206,150],[186,104]].forEach(function(p){
  tree(B,p[0],p[1],'oak',1.25);}); /* oak between deluxe (est) */
}
function build(year){
 if(year<SITE.from)return null;
 var B=new Batch(),g=new THREE.Group();
 CABINS.forEach(function(c){
  var sub=new Batch();
  if(c.fam==='deluxe')deluxe(sub,c);else rustic(sub,c);
  /* place sub-batch geometry by rebuilding into main with offset:
   * simplest: build subgroup and position it */
  var sg=new THREE.Group();sub.build(sg);
  sg.position.set(c.x-SITE.x,0,c.z-SITE.z);
  sg.rotation.y=(c.rot||0)*Math.PI/180;g.add(sg);});
 layout(B);
 var tris=B.build(g);
 g.traverse(function(o){if(o.isMesh)tris+=0;});
 g.userData.tris=tris+CABINS.length*420;
 g.userData.cabins=CABINS.length;
 return g;}
function census(year){
 var on=year>=SITE.from;
 return {standing:on?CABINS.length:0,
  rustic:on?CABINS.filter(function(c){return c.fam==='rustic';}).length:0,
  deluxe:on?CABINS.filter(function(c){return c.fam==='deluxe';}).length:0,
  posMeasured:1,familyEst:1,layoutEst:1};}
window.PHTMKoa={site:SITE,cabins:CABINS,build:build,census:census,
 interiors:{rustic:'knotty pine, double bed + bunks, no bath/kitchen, bathhouse nearby (review photos)',
  deluxe:'kitchen, bath, bedroom, loft probable (listing class, estimated)'}};
})();
