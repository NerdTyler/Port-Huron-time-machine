/* Port Huron Time Machine — fast food signage (the maintainer
 * 2026-12-26: "please make sure the fast food places look
 * like fast food places with their signage").
 * 75 named fast-food POIs at measured index coordinates
 * (site/data/index.json named layer). Dressing over generic
 * stock: parapet fascia band + plain-text name, pylon or
 * monument sign (plain text, colour family only — NO copied
 * logos/trade dress), drive-thru wrap lane with menu island,
 * speaker post and pickup-window canopy, parking stripes,
 * dumpster enclosure, shrubs (veg registry). In-line chains
 * fascia only. Ice-cream stands get service windows + patio.
 * Coney diners are distinct and already bespoke in
 * restaurants.js — not duplicated here. Era gates are
 * chain-era estimates, labelled; local opening years not
 * individually documented. Culver's / Chick-fil-A not in
 * named POI layer — gap, not invented.
 * Notes: ../research-fast-food.md */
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


var SITES=[["McDonald's", 879, -102], ["Wendy's", 791, -130], ["McDonald's", -549, -3263], ["Arby's", 172, -1539], ["Burger King", 10, -1803], ["McDonald's", -263, 3257], ["Jimmy John's", -246, 2938], ["DQ Grill & Chill", -395, -2359], ["Burger King", -256, 3028], ["Wendy's", -159, 3767], ["Tim Hortons", 863, -275], ["KFC", -622, -2850], ["Arby's", -248, 3412], ["Little Caesars", -174, 3498], ["KFC", -196, 2577], ["Taco Bell", -273, 2675], ["Tim Hortons", -259, 2736], ["Subway", -252, 3081], ["Taco Bell", -520, -2728], ["Dunkin'", -564, -3619], ["McDonald's", 3787, 2193], ["Tim Hortons", 3514, 4776], ["Harvey's", 3661, 2512], ["Tim Hortons", 5026, -567], ["KFC", 4941, 1539], ["Tim Hortons", 5963, 4273], ["Tim Hortons", 5482, 1696], ["Tim Hortons", 8133, 4489], ["Mary Brown's", 6442, 4421], ["Arby's", 6773, 2402], ["McDonald's", 7251, 2296], ["Wendy's", 6883, 2269], ["Tim Hortons", 6922, 93], ["Tim Hortons", 7341, 2206], ["Pizza Hut", 7271, 2214], ["McDonald's", 7711, 1680], ["A&W", 7946, 1686], ["Tim Hortons", 9735, 1849], ["Tim Hortons", 9924, 1844], ["Harvey's", 7463, 2285], ["Boston Pizza", 8051, 1678], ["Dairy Queen", 8052, 1608], ["Swiss Chalet", 7396, 2298], ["Tim Hortons", 7773, 1577], ["Tim Hortons", 3877, 1637], ["A&W", 6807, 4437], ["KFC", 6340, 4417], ["Popeyes", 7577, 2277], ["Taco Bell", 7620, 2274], ["Tim Hortons", -305, 12189], ["McDonald's", -7197, 1663], ["McDonald's", -2745, 9285], ["Taco Bell", -7379, 2034], ["Arby's", -3555, 9642], ["Taco Bell", -3776, 9770], ["Tim Hortons", -2289, 8993], ["Burger King", -3841, 9816], ["A&W", -2338, 9040], ["KFC", -2235, 8973], ["A&W", 7912, 1838], ["Little Caesars", 7682, 2005], ["Pita Pit", 7682, 1997], ["Starbucks", 7351, 2295], ["Subway", 7338, 2293], ["Burger King", 5972, 4025], ["Subway", 5934, 1712], ["Domino's", 5934, 1737], ["Subway", 3915, 1890], ["Subway", 9575, 1742], ["Subway", 7907, 1390], ["Subway", 3324, 4917], ["Tim Hortons", 8355, 2699], ["Subway", 8353, 2715], ["Subway", 5129, -557], ["Starbucks", 5089, -462]];
/* colour families + era floor (estimated) + form per chain.
 * bg/fg are sign colours only; no logo shapes drawn. */
var CHAINS={
 "McDonald's":{bg:'#8a2a22',fg:'#ffd76a',band:0x8a2a22,from:1965,form:'free'},
 "Wendy's":{bg:'#a02a2a',fg:'#ffffff',band:0xa02a2a,from:1975,form:'free'},
 "Burger King":{bg:'#7a3a1e',fg:'#ffd76a',band:0x7a3a1e,from:1970,form:'free'},
 "Arby's":{bg:'#8a2a2a',fg:'#ffffff',band:0x8a2a2a,from:1970,form:'free'},
 "Taco Bell":{bg:'#4a2a6a',fg:'#ffffff',band:0x4a2a6a,from:1980,form:'free'},
 "KFC":{bg:'#a02a2a',fg:'#ffffff',band:0xa02a2a,from:1965,form:'free'},
 "Dairy Queen":{bg:'#2a4a8a',fg:'#ffffff',band:0x2a4a8a,from:1955,form:'ice'},
 "DQ Grill & Chill":{bg:'#2a4a8a',fg:'#ffffff',band:0x2a4a8a,from:1995,form:'free'},
 "A&W":{bg:'#6a3a1e',fg:'#ffb84a',band:0x6a3a1e,from:1955,form:'ice'},
 "Harvey's":{bg:'#c85a1e',fg:'#ffffff',band:0xc85a1e,from:1970,form:'free'},
 "Tim Hortons":{bg:'#8a2a2a',fg:'#ffffff',band:0x8a2a2a,from:1975,form:'free'},
 "Pizza Hut":{bg:'#8a2a2a',fg:'#ffffff',band:0x8a2a2a,from:1975,form:'free'},
 "Popeyes":{bg:'#c85a1e',fg:'#ffffff',band:0xc85a1e,from:2005,form:'free'},
 "Mary Brown's":{bg:'#a02a2a',fg:'#ffd76a',band:0xa02a2a,from:1980,form:'free'},
 "Swiss Chalet":{bg:'#6a2a2a',fg:'#ffffff',band:0x6a2a2a,from:1980,form:'free'},
 "Boston Pizza":{bg:'#2a3a6a',fg:'#ffffff',band:0x2a3a6a,from:1990,form:'free'},
 "Subway":{bg:'#2a6a3a',fg:'#ffd76a',band:0x2a6a3a,from:1990,form:'inline'},
 "Domino's":{bg:'#2a3a6a',fg:'#ffffff',band:0x2a3a6a,from:1985,form:'inline'},
 "Little Caesars":{bg:'#c85a1e',fg:'#ffffff',band:0xc85a1e,from:1980,form:'inline'},
 "Jimmy John's":{bg:'#22262c',fg:'#ffffff',band:0x22262c,from:2005,form:'inline'},
 "Pita Pit":{bg:'#2a6a3a',fg:'#ffffff',band:0x2a6a3a,from:2005,form:'inline'},
 "Dunkin'":{bg:'#c85a6a',fg:'#ffffff',band:0xc85a6a,from:2000,form:'inline'},
 "Starbucks":{bg:'#2a4a3a',fg:'#ffffff',band:0x2a4a3a,from:2005,form:'inline'}};
function hash(s){var h=0;for(var i=0;i<s.length;i++)h=(Math.imul(h,31)+s.charCodeAt(i))>>>0;return h;}
function shrub(B,x,z,s,gy){gy=gy||0;B.veg.sph(0x3f6b2f,x,0.7*s+gy,z,0.9*s,0.75);
 B.veg.sph(0x4a7a36,x+0.7*s,0.55*s+gy,z+0.3*s,0.65*s,0.7);}
function buildOne(B,site,year,gy){ gy=gy||0;
 var name=site[0],x=site[1],z=site[2],ch=CHAINS[name];
 if(!ch||year<ch.from)return 0;
 var ry=(hash(name+x+','+z)%4)*Math.PI/2;
 var c=Math.cos(ry),s=Math.sin(ry);
 function P(dx,dz){return[x+dx*c-dz*s,z+dx*s+dz*c];}
 function box(col,dx,y,dz,w,h,d,e){var p=P(dx,dz);
  B.box(col,p[0],y+gy,p[1],w,h,d,ry,0,0,e||0);}
 function sign(t,dx,y,dz,w,h,extraRy){var p=P(dx,dz);
  B.sign(t,p[0],y+gy,p[1],w,h,ry+(extraRy||0),ch.fg,ch.bg);}
 var inline=ch.form==='inline',ice=ch.form==='ice';
 var W=inline?16:(ice?14:24),D=inline?12:16,H=inline?4.6:5.2;
 /* parapet fascia band + plain-text name, front and back */
 box(ch.band,0,H+0.55,-D/2-0.15,W+0.4,1.1,0.35);
 box(ch.band,0,H+0.55,D/2+0.15,W+0.4,1.1,0.35);
 sign(name.toUpperCase(),0,H+0.55,-D/2-0.36,W*0.82,1.0,Math.PI);
 sign(name.toUpperCase(),0,H+0.55,D/2+0.36,W*0.82,1.0,0);
 /* storefront glass + entry canopy (front, -z local) */
 box(0x2e3a42,0,1.7,-D/2-0.12,W*0.72,3.0,0.25);
 box(ch.band,0,3.45,-D/2-1.1,W*0.5,0.28,2.0);
 if(ice){ /* service windows + patio tables */
  for(var wi=-1;wi<=1;wi++)box(0xf2efe6,wi*3.6,1.9,-D/2-0.3,2.6,1.5,0.2);
  box(0xb8b4ac,0,0.09,-D/2-5,W,0.12,7);
  for(var ti=-2;ti<=2;ti++){box(0xf2efe6,ti*3.2,0.85,-D/2-5,1.5,0.1,1.5);
   box(0x8a8474,ti*3.2,0.42,-D/2-5,0.18,0.85,0.18);
   var pp=P(ti*3.2,-D/2-5);B.cyl(ch.band,pp[0],2.0+gy,pp[1],1.5,0.15,0.5,8);}}
 if(!inline){
  /* pylon sign: corridor height by era (taller pre-1990) */
  var ph=year<1990?11:8;
  var px=W/2+7,pz=-D/2-9;
  var pole=P(px,pz);B.cyl(0x5a6068,pole[0],ph/2+gy,pole[1],0.22,0.3,ph,8);
  box(ch.band,px,ph+1.1,pz,7.5,2.2,0.45);
  sign(name.toUpperCase(),px,ph+1.1,pz-0.28,7.1,1.9,Math.PI);
  sign(name.toUpperCase(),px,ph+1.1,pz+0.28,7.1,1.9,0);
  if(!ice){ /* drive-thru wrap: lane, menu island, speaker, pickup */
   box(0x3a3d40,W/2+3.2,0.07,0,4.6,0.1,D+14);
   box(0x3a3d40,0,0.07,D/2+4.8,W+11,0.1,4.6);
   box(0x22262c,W/2+5.6,1.5,D/2+1.5,0.5,2.4,2.6);
   sign('MENU',W/2+5.9,1.7,D/2+1.5,2.2,1.5,Math.PI/2);
   box(0x22262c,W/2+5.4,0.75,D/2-3.5,0.45,1.5,0.45);
   box(0x2e3a42,W/2+0.15,1.8,-2,0.3,1.6,2.4);
   box(ch.band,W/2+1.2,3.1,-2,2.4,0.25,3.4);}
  /* parking stripes front, dumpster enclosure rear */
  for(var pi=0;pi<6;pi++)
   box(0xf2efe6,-W/2+2+pi*3.4,0.1,-D/2-8.5,0.18,0.06,5.2);
  box(0x4a5a4a,-W/2+2,1.1,D/2+3.2,4.4,2.2,2.2);
  box(0x2e4a2e,-W/2+2,2.3,D/2+3.2,4.6,0.18,2.4);}
 /* shrubs along frontage (veg toggle) */
 for(var si=0;si<5;si++){var sp=P(-W/2+1.5+si*(W-3)/4,-D/2-1.6);
  shrub(B,sp[0],sp[1],1,gy);}
 return 1;}
function build(year,groundY){
 var g=new THREE.Group();g.name='fast-food';
 var B=new Batch(),n=0,free=0,inline=0,ice=0;
 SITES.forEach(function(site){
  /* dressing sits at site ground; Batch is world-space here */
  var before=n;
  n+=buildOne(B,site,year,groundY?Math.max(groundY(site[1],site[2]),0):0);
  if(n>before){var f=CHAINS[site[0]].form;
   if(f==='free')free++;else if(f==='inline')inline++;else ice++;}});
 var tris=B.build(g);
 g.userData.tris=tris;
 g.userData.counts={standing:n,freestanding:free,inline:inline,
  iceCream:ice,total:SITES.length};
 return g;}
function census(year){
 var n=0,free=0,inline=0,ice=0;
 SITES.forEach(function(s){var ch=CHAINS[s[0]];
  if(ch&&year>=ch.from){n++;
   if(ch.form==='free')free++;else if(ch.form==='inline')inline++;
   else ice++;}});
 return {standing:n,freestanding:free,inline:inline,iceCream:ice,
  total:SITES.length,eraGateEst:1,logosCopied:0};}
window.PHTMFastFood={sites:SITES,chains:CHAINS,build:build,
 census:census};
})();
