/* Port Huron Time Machine — YARD LIFE models (category 6/10, the maintainer
   ranked 2026-12-24). Era yard builders: fences, hedges, gardens,
   clotheslines, sheds/garages, playsets, pools, patio/deck, grills,
   and the small stuff that makes a lot read as lived-in.
   Research + era gates: ../research-models-yard.md
   Convention (heroes-models.js): THREE.Group at origin, ground y=0,
   +Z = principal front, real-world metres. Original procedural
   geometry only; plain-text canvas signs, no logos, no traced imagery.
   CC0/MIT asset intent (the maintainer law).
   NO ANIMALS in this module (category 8 owns them) — and per the maintainer's
   ruling there is no golden retriever at 1515 Griswold, ever. The
   doghouse here is empty.
   Honesty: no per-yard survey exists for this corridor. yardSet()
   placement is a seeded estimate from era-documented distributions,
   aligned with homes-era.js fence/driveway succession so a house and
   its yard tell the same story. Integrator: yardSet(archetype, year,
   seed, opts) with the house at origin facing +Z (street at +Z);
   opts {lotW, frontDepth, rearDepth, houseW, houseD, side} — side 1
   (Sarnia) swaps the flag. plan() returns the same placements without
   building geometry, for culling/LOD decisions. */
(function (global) {
'use strict';

/* ---------- deterministic seeding (same hash family as homes-era) -- */
function hash32(str){var h=0x811c9dc5;for(var i=0;i<str.length;i++){
  h^=str.charCodeAt(i);h=Math.imul(h,0x01000193);}return h>>>0;}
function mix(h){h=Math.imul(h^(h>>>16),0x45d9f3b);
  h=Math.imul(h^(h>>>16),0x45d9f3b);return ((h^(h>>>16))>>>0)/4294967296;}
function rand(seed,salt){return mix(hash32(String(seed)+'|yard|'+salt));}
function rr(seed,salt,lo,hi){return lo+rand(seed,salt)*(hi-lo);}
function pick(seed,salt,table){var t=0,i;for(i=0;i<table.length;i++)t+=table[i][1];
  var r=rand(seed,salt)*t;for(i=0;i<table.length;i++){r-=table[i][1];
  if(r<0)return table[i][0];}return table[table.length-1][0];}
function yearOf(opts,def){return (opts&&typeof opts.year==='number')?opts.year:(def||2026);}
function seedOf(opts){return (opts&&opts.seed!=null)?opts.seed:'yard';}

/* ---------- vertex-colour batch: one mesh per builder, mostly ------ */
var MATVC=null;
function vcMat(){if(!MATVC)MATVC=new THREE.MeshStandardMaterial(
  {vertexColors:true,roughness:0.93,metalness:0.0});return MATVC;}
function rgb(hex){return[((hex>>16)&255)/255,((hex>>8)&255)/255,(hex&255)/255];}
function shade(hex,f){var c=rgb(hex);return[Math.min(1,c[0]*f),
  Math.min(1,c[1]*f),Math.min(1,c[2]*f)];}
function Batch(){this.pos=[];this.nor=[];this.col=[];}
Batch.prototype.tri=function(a,b,c,col){
  var ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],
      vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
  var nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
  var l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
  var pts=[a,b,c];
  for(var i=0;i<3;i++){this.pos.push(pts[i][0],pts[i][1],pts[i][2]);
    this.nor.push(nx,ny,nz);this.col.push(col[0],col[1],col[2]);}};
Batch.prototype.quad=function(a,b,c,d,col){this.tri(a,b,c,col);this.tri(a,c,d,col);};
function xform(pts,x,y,z,rx,ry,rz){
  var e=new THREE.Euler(rx||0,ry||0,rz||0),m=new THREE.Matrix4()
    .makeRotationFromEuler(e);m.setPosition(x||0,y||0,z||0);
  return pts.map(function(p){var v=new THREE.Vector3(p[0],p[1],p[2]);
    v.applyMatrix4(m);return[v.x,v.y,v.z];});}
Batch.prototype.box=function(w,h,d,x,y,z,hex,rx,ry,rz){
  var a=w/2,b=h/2,c=d/2,col=typeof hex==='number'?rgb(hex):hex;
  var P=xform([[-a,-b,-c],[a,-b,-c],[a,b,-c],[-a,b,-c],
               [-a,-b,c],[a,-b,c],[a,b,c],[-a,b,c]],x,y,z,rx,ry,rz);
  var F=[[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[3,2,6,7],[4,5,1,0]];
  for(var i=0;i<6;i++){var f=F[i];
    this.quad(P[f[0]],P[f[1]],P[f[2]],P[f[3]],col);}return this;};
/* prism/cylinder/cone: axis Y before rotation; caps optional */
Batch.prototype.cyl=function(rt,rb,h,seg,x,y,z,hex,rx,ry,rz,capT,capB){
  var col=typeof hex==='number'?rgb(hex):hex,top=[],bot=[],i,a;
  for(i=0;i<seg;i++){a=i/seg*Math.PI*2;
    top.push([Math.cos(a)*rt,h/2,Math.sin(a)*rt]);
    bot.push([Math.cos(a)*rb,-h/2,Math.sin(a)*rb]);}
  var T=xform(top,x,y,z,rx,ry,rz),B=xform(bot,x,y,z,rx,ry,rz);
  var ct=xform([[0,h/2,0]],x,y,z,rx,ry,rz)[0],
      cb=xform([[0,-h/2,0]],x,y,z,rx,ry,rz)[0];
  for(i=0;i<seg;i++){var j=(i+1)%seg;
    this.quad(B[i],B[j],T[j],T[i],col);
    if(capT!==false)this.tri(ct,T[i],T[j],col);
    if(capB)this.tri(cb,B[j],B[i],col);}
  return this;};
Batch.prototype.sph=function(r,x,y,z,hex,sy,seg){
  var col=typeof hex==='number'?rgb(hex):hex,n=seg||8,m=n<=6?4:5,rows=[],i,j;
  for(i=0;i<=m;i++){var ph=i/m*Math.PI,row=[];
    for(j=0;j<n;j++){var th=j/n*Math.PI*2;
      row.push([x+Math.sin(ph)*Math.cos(th)*r,
                y+Math.cos(ph)*r*(sy||1),
                z+Math.sin(ph)*Math.sin(th)*r]);}
    rows.push(row);}
  for(i=0;i<m;i++)for(j=0;j<n;j++){var k=(j+1)%n;
    this.quad(rows[i][j],rows[i][k],rows[i+1][k],rows[i+1][j],col);}
  return this;};
/* tube between two points (chains, rails, legs, lines) */
Batch.prototype.tube=function(x0,y0,z0,x1,y1,z1,r,hex,seg){
  var dx=x1-x0,dy=y1-y0,dz=z1-z0,len=Math.hypot(dx,dy,dz);
  if(len<1e-6)return this;
  var dir=new THREE.Vector3(dx/len,dy/len,dz/len);
  var q=new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0,1,0),dir);
  var e=new THREE.Euler().setFromQuaternion(q);
  return this.cyl(r,r,len,seg||6,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,
    hex,e.x,e.y,e.z,false,false);};
Batch.prototype.build=function(name){
  var g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(this.pos,3));
  g.setAttribute('normal',new THREE.Float32BufferAttribute(this.nor,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(this.col,3));
  var m=new THREE.Mesh(g,vcMat());
  m.castShadow=true;m.receiveShadow=true;if(name)m.name=name;return m;};

function grp(name,year,variant){var g=new THREE.Group();g.name=name;
  g.userData={yard:name,year:year,variant:variant||null};return g;}
function finish(g,batch){if(batch&&batch.pos.length)g.add(batch.build(g.name));
  return g;}
function canvasTex(w,h,draw){
  if(typeof document==='undefined'||!document.createElement)return null;
  var cv=document.createElement('canvas');cv.width=w;cv.height=h;
  var cx=cv.getContext('2d');draw(cx,w,h);
  var tex=new THREE.CanvasTexture(cv);
  if('colorSpace'in tex&&THREE.SRGBColorSpace)tex.colorSpace=THREE.SRGBColorSpace;
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;return tex;}

/* palette */
var C={white:0xf2eee2,cream:0xe8dfc8,wood:0x8a6a4a,woodD:0x6b4e33,
  cedar:0xa8764e,cedarOld:0x9a8a76,greyWood:0x8d8578,galv:0xb4babe,
  steel:0x7d848a,iron:0x2c2e30,soil:0x4a3826,mulch:0x5c4630,
  leaf:0x4a7038,leafD:0x38582c,leafL:0x5f8a44,privet:0x33512e,
  concrete:0xb8b2a4,shingle:0x5a5148,shingleR:0x7a4a3a,water:0x3e7ea6,
  red:0xa63a2e,blue:0x35507a,green:0x3a6a4c};

/* ================= FENCES (run-length builder) =================
   fenceRun(type, length, opts) runs along +X, centred on origin.
   Types: picket, vinyl-picket, iron, chain-link, privacy-wood,
   vinyl-privacy, split-rail. opts {year, seed, height, gate (m wide,
   centred, left ajar), color}. Explicit type always builds — era
   gating lives in plan(), which only asks for period fences. */
function fenceSegment(b,type,x0,x1,h,seed,opts){
  var len=x1-x0,mid=(x0+x1)/2,i,x;
  var col=(opts&&opts.color)||null;
  if(type==='picket'||type==='vinyl-picket'){
    var pc=col||(type==='vinyl-picket'?0xf4f4f0:C.white);
    var nPost=Math.max(2,Math.round(len/2.44)+1);
    for(i=0;i<nPost;i++){x=x0+len*i/(nPost-1);
      b.box(0.11,h+0.08,0.11,x,(h+0.08)/2,0,pc);
      b.cyl(0.001,0.085,0.09,4,x,h+0.12,0,pc,0,Math.PI/4,0);}
    b.box(len,0.09,0.035,mid,h*0.78,-0.045,pc);
    b.box(len,0.09,0.035,mid,h*0.28,-0.045,pc);
    var pw=type==='vinyl-picket'?0.13:0.09,sp=pw+0.075;
    var n=Math.floor(len/sp);
    for(i=0;i<n;i++){x=x0+sp*(i+0.5);
      var f=0.94+rand(seed,'pk'+Math.round(x*10))*0.1;
      b.box(pw,h-0.06,0.025,x,(h-0.06)/2+0.03,0,shade(pc,f));
      b.cyl(0.001,pw*0.72,0.09,4,x,h+0.015,0,shade(pc,f),0,Math.PI/4,0);}
  }else if(type==='iron'){
    var ic=col||C.iron;
    var np=Math.max(2,Math.round(len/2.4)+1);
    for(i=0;i<np;i++){x=x0+len*i/(np-1);
      b.cyl(0.045,0.045,h+0.1,8,x,(h+0.1)/2,0,ic);
      b.sph(0.06,x,h+0.14,0,ic);}
    b.box(len,0.05,0.05,mid,h-0.04,0,ic);
    b.box(len,0.05,0.05,mid,0.14,0,ic);
    var nb=Math.floor(len/0.13);
    for(i=0;i<nb;i++){x=x0+0.13*(i+0.5);
      b.cyl(0.016,0.016,h-0.02,5,x,h/2,0,ic);
      b.cyl(0.001,0.032,0.1,5,x,h+0.03,0,ic);}
  }else if(type==='chain-link'){
    var gc=col||C.galv;
    var nc=Math.max(2,Math.round(len/3.0)+1);
    for(i=0;i<nc;i++){x=x0+len*i/(nc-1);
      b.cyl(0.04,0.04,h+0.05,8,x,(h+0.05)/2,0,gc);
      b.sph(0.05,x,h+0.07,0,gc);}
    b.cyl(0.028,0.028,len,6,mid,h-0.02,0,gc,0,0,Math.PI/2);
    /* mesh drawn as a separate alpha plane in fenceRun */
  }else if(type==='privacy-wood'||type==='vinyl-privacy'){
    var vinyl=type==='vinyl-privacy';
    var bc=col||(vinyl?pick(seed,'vcol',[[0xf0eee6,55],[0xd8c8a8,30],[0xb8b0a0,15]])
                      :pick(seed,'wcol',[[C.cedar,45],[C.cedarOld,35],[C.wood,20]]));
    var npp=Math.max(2,Math.round(len/2.44)+1);
    for(i=0;i<npp;i++){x=x0+len*i/(npp-1);
      b.box(0.12,h+0.04,0.12,x,(h+0.04)/2,vinyl?0:-0.05,bc);
      if(vinyl)b.box(0.16,0.07,0.16,x,h+0.07,0,bc);}
    if(!vinyl){b.box(len,0.1,0.04,mid,h*0.82,-0.06,shade(bc,0.9));
      b.box(len,0.1,0.04,mid,h*0.2,-0.06,shade(bc,0.9));}
    var bw=vinyl?0.3:0.14,bsp=bw+0.008,nb2=Math.floor(len/bsp);
    for(i=0;i<nb2;i++){x=x0+bsp*(i+0.5);
      var f2=vinyl?1:0.88+rand(seed,'bd'+Math.round(x*10))*0.22;
      var bh=vinyl?h:h-0.02+rand(seed,'bh'+Math.round(x*10))*0.04;
      b.box(bw,bh,vinyl?0.045:0.03,x,bh/2,0,shade(bc,f2));}
    b.box(len,0.05,0.09,mid,h+0.01,0,shade(bc,0.92)); /* cap rail */
  }else{ /* split-rail */
    var sc=col||C.greyWood,nr=Math.max(1,Math.round(len/3.0));
    for(i=0;i<=nr;i++){x=x0+len*i/nr;
      b.box(0.13,h+0.06,0.13,x,(h+0.06)/2,0,sc,0,rand(seed,'sr'+i)*0.1-0.05,0);}
    for(var rI=0;rI<3;rI++){var ry2=h*(0.3+0.32*rI);
      for(i=0;i<nr;i++){var xa=x0+len*i/nr,xb=x0+len*(i+1)/nr;
        b.box(xb-xa+0.15,0.09,0.06,(xa+xb)/2,ry2,(i%2?0.05:-0.05),
          shade(sc,0.9+rand(seed,'srr'+rI+'_'+i)*0.18),
          0,(i%2?1:-1)*0.035,0);}}
  }
}
function chainlinkPlane(len,h){
  var tex=canvasTex(128,128,function(cx,w,hh){
    cx.clearRect(0,0,w,hh);cx.strokeStyle='rgba(190,198,202,0.95)';
    cx.lineWidth=3;
    for(var i=-2;i<6;i++){cx.beginPath();
      cx.moveTo(i*32,0);cx.lineTo(i*32+64,hh);cx.stroke();
      cx.beginPath();cx.moveTo(i*32+64,0);cx.lineTo(i*32,hh);cx.stroke();}});
  var mat;
  if(tex){tex.repeat.set(len/0.55,h/0.55);
    mat=new THREE.MeshStandardMaterial({map:tex,transparent:true,
      alphaTest:0.25,side:THREE.DoubleSide,roughness:0.5,metalness:0.4});}
  else mat=new THREE.MeshStandardMaterial({color:0xaeb6ba,transparent:true,
      opacity:0.35,side:THREE.DoubleSide,roughness:0.5,metalness:0.4});
  var m=new THREE.Mesh(new THREE.PlaneGeometry(len,h-0.06),mat);
  m.castShadow=false;m.receiveShadow=true;return m;
}
var FENCE_H={'picket':1.0,'vinyl-picket':1.05,'iron':1.1,'chain-link':1.22,
  'privacy-wood':1.83,'vinyl-privacy':1.83,'split-rail':1.1};
function fenceRun(type,length,opts){
  opts=opts||{};var year=yearOf(opts),seed=seedOf(opts);
  var L=Math.max(0.6,length||6),h=opts.height||FENCE_H[type]||1.1;
  var g=grp('fence-'+type,year,type),b=new Batch();
  var gate=opts.gate?Math.min(opts.gate,L*0.5):0;
  if(gate>0){
    fenceSegment(b,type,-L/2,-gate/2,h,seed,opts);
    fenceSegment(b,type,gate/2,L/2,h,seed,opts);
    finish(g,b);
    if(type==='chain-link'){
      [-L/2+ (L-gate)/4,(L+gate)/4].forEach(function(cx){
        var p=chainlinkPlane((L-gate)/2,h);p.position.set(cx,h/2,0);g.add(p);});}
    var panel=fenceRun(type,gate,{year:year,seed:seed+'gate',height:h,
      color:opts.color});
    panel.position.set(-gate/2+Math.cos(0.22)*gate/2,0,Math.sin(0.22)*gate/2);
    panel.rotation.y=-0.22;g.add(panel);
  }else{
    fenceSegment(b,type,-L/2,L/2,h,seed,opts);finish(g,b);
    if(type==='chain-link'){var p2=chainlinkPlane(L,h);
      p2.position.set(0,h/2,0);g.add(p2);}
  }
  g.userData.length=L;g.userData.height=h;return g;
}

/* ================= PLANTING ================= */
function hedge(length,opts){
  if(length&&typeof length==='object'){opts=length;length=opts.length;}
  opts=opts||{};var year=yearOf(opts),seed=seedOf(opts);
  var L=length||4,h=opts.height||rr(seed,'hh',0.75,1.15);
  var g=grp('hedge',year,year<1945?'privet':'mixed'),b=new Batch();
  var sheared=year>=1930&&rand(seed,'shear')<0.65;
  if(sheared)b.box(L,h*0.92,0.62,0,h*0.46,0,C.privet);
  var n=Math.max(3,Math.round(L/0.55));
  for(var i=0;i<n;i++){var x=-L/2+L*(i+0.5)/n;
    var r=rr(seed,'hr'+i,0.34,0.46);
    b.sph(r,x,h-r*0.55,rr(seed,'hz'+i,-0.08,0.08),
      shade(pick(seed,'hc'+i,[[C.privet,5],[C.leafD,3],[C.leaf,2]]),
        0.9+rand(seed,'hf'+i)*0.25),0.85,7);}
  return finish(g,b);
}
function flowerBed(opts){
  opts=opts||{};var year=yearOf(opts),seed=seedOf(opts);
  var w=opts.w||3.2,d=opts.d||1.15;
  var g=grp('flower-bed',year),b=new Batch();
  b.box(w,0.14,d,0,0.07,0,year>=1990?C.mulch:C.soil);
  /* edging: brick (early), stone, plastic strip (modern, near-invisible) */
  var edge=year<1960?0x8a4f3a:(year<1995?0x9a948a:0x3a3a3a),i,x;
  for(i=0;i<Math.floor(w/0.24);i++){x=-w/2+0.12+i*0.24;
    b.box(0.2,0.12,0.09,x,0.06,d/2+0.02,shade(edge,0.9+rand(seed,'e'+i)*0.2));
    b.box(0.2,0.12,0.09,x,0.06,-d/2-0.02,shade(edge,0.9+rand(seed,'e2'+i)*0.2));}
  var blooms=[0xc23b4e,0xe8e2f0,0xe8b13a,0xd46a9a,0x7a4a9a,0xe86a3a,0xf2f0e6];
  var n=Math.max(6,Math.round(w*d*4));
  for(i=0;i<n;i++){
    x=rr(seed,'fx'+i,-w/2+0.2,w/2-0.2);
    var z=rr(seed,'fz'+i,-d/2+0.18,d/2-0.18),r=rr(seed,'fr'+i,0.13,0.24);
    b.sph(r,x,0.14+r*0.55,z,shade(C.leaf,0.85+rand(seed,'fl'+i)*0.4),0.75,7);
    var nb=3+Math.floor(rand(seed,'fn'+i)*4);
    for(var j=0;j<nb;j++)
      b.box(0.085,0.085,0.085,x+rr(seed,'fbx'+i+'_'+j,-r,r),0.16+r*1.05,
        z+rr(seed,'fbz'+i+'_'+j,-r*0.7,r*0.7),
        blooms[Math.floor(rand(seed,'fbc'+i+'_'+j)*blooms.length)]);}
  /* foundation shrubs at the back of the bed */
  for(i=0;i<Math.max(2,Math.round(w/1.5));i++){
    x=-w/2+w*(i+0.5)/Math.max(2,Math.round(w/1.5));
    b.sph(rr(seed,'sr'+i,0.34,0.5),x,0.45,-d/2+0.1,
      shade(C.leafD,0.9+rand(seed,'sf'+i)*0.3),0.95,8);}
  return finish(g,b);
}
function vegetableGarden(opts){
  opts=opts||{};var year=yearOf(opts),seed=seedOf(opts);
  var victory=(year>=1942&&year<=1945)||(year>=1917&&year<=1918);
  var w=opts.w||(victory?7.5:5.5),d=opts.d||(victory?5:4);
  var raised=year>=2002&&rand(seed,'raised')<0.55;
  var g=grp('vegetable-garden',year,
    victory?'victory':(raised?'raised-beds':'rows')),b=new Batch();
  var rows=Math.max(3,Math.floor(d/0.85)),i,j;
  for(i=0;i<rows;i++){var z=-d/2+d*(i+0.5)/rows;
    if(raised){b.box(w,0.28,0.62,0,0.14,z,C.soil);
      b.box(w+0.08,0.3,0.06,0,0.15,z+0.34,C.cedar);
      b.box(w+0.08,0.3,0.06,0,0.15,z-0.34,C.cedar);}
    else b.box(w,0.16,0.55,0,0.08,z,C.soil);
    var crop=pick(seed,'crop'+i,[[C.leaf,5],[C.leafL,3],[0x6a9a3a,2]]);
    var tall=(i===0&&(victory||rand(seed,'corn')<0.4)); /* corn row */
    var n=Math.floor(w/0.68);
    for(j=0;j<n;j++){var x=-w/2+0.4+j*0.68+rr(seed,'vx'+i+'_'+j,-0.08,0.08);
      if(tall){b.cyl(0.025,0.035,2.1,5,x,1.05,z,0x7a9a44);
        b.box(0.5,0.05,0.12,x,1.35,z,0x6a9a3a,0.5,rand(seed,'cl'+j)*3,0.4);
        b.box(0.5,0.05,0.12,x,1.7,z,0x7aa84a,-0.5,rand(seed,'cl2'+j)*3,-0.4);}
      else b.sph(rr(seed,'vr'+i+'_'+j,0.16,0.27),x,
        (raised?0.28:0.16)+0.16,z+rr(seed,'vz'+i+'_'+j,-0.1,0.1),
        shade(crop,0.85+rand(seed,'vf'+i+'_'+j)*0.4),0.8,7);}}
  /* tomato stakes / wire cages on the sunniest row */
  var tz=d/2-d/rows*0.5;
  for(j=0;j<Math.floor(w/1.1);j++){var tx=-w/2+0.7+j*1.1;
    if(year>=1975){b.cyl(0.3,0.22,1.05,7,tx,0.68,tz,0x9aa0a4,0,0,0,false,false);}
    else{b.tube(tx-0.3,0,tz,tx,1.5,tz,0.025,C.woodD,5);
      b.tube(tx+0.3,0,tz,tx,1.5,tz,0.025,C.woodD,5);
      b.tube(tx,0,tz+0.3,tx,1.5,tz,0.025,C.woodD,5);}
    b.sph(0.34,tx,0.75,tz,shade(C.leaf,1.05),1.15,7);
    for(var k=0;k<4;k++)b.box(0.1,0.1,0.1,tx+rr(seed,'tm'+j+k,-0.3,0.3),
      rr(seed,'tmy'+j+k,0.45,1.1),tz+rr(seed,'tmz'+j+k,-0.3,0.3),0xc23b2e);}
  if(victory){ /* scarecrow + plain-text sign */
    var sx=w/2-0.8,sz=-d/2+0.8;
    b.cyl(0.04,0.04,1.9,6,sx,0.95,sz,C.woodD);
    b.box(1.15,0.07,0.07,sx,1.45,sz,C.woodD);
    b.box(0.62,0.78,0.2,sx,1.12,sz,0x7a6a52);           /* coat */
    b.sph(0.17,sx,1.78,sz,0xd8c8a0,1,8);                 /* head */
    b.cyl(0.3,0.32,0.05,10,sx,1.9,sz,0xc8a86a);          /* hat brim */
    b.cyl(0.17,0.19,0.16,10,sx,1.99,sz,0xc8a86a);
    finish(g,b);
    var tex=canvasTex(512,160,function(cx,cw,ch){
      cx.fillStyle='#f0ead8';cx.fillRect(0,0,cw,ch);
      cx.strokeStyle='#35507a';cx.lineWidth=10;cx.strokeRect(6,6,cw-12,ch-12);
      cx.fillStyle='#a63a2e';cx.textAlign='center';cx.textBaseline='middle';
      cx.font='bold 58px Georgia,serif';cx.fillText('VICTORY',cw/2,ch/2-34);
      cx.fillStyle='#35507a';cx.fillText('GARDEN',cw/2,ch/2+34);});
    var sb=new Batch();
    sb.box(0.07,0.85,0.07,-w/2+0.5,0.42,d/2+0.25,C.woodD);
    sb.box(0.07,0.85,0.07,-w/2+1.7,0.42,d/2+0.25,C.woodD);
    sb.box(1.45,0.46,0.05,-w/2+1.1,0.95,d/2+0.25,0xf0ead8);
    g.add(sb.build('victory-sign'));
    if(tex){var sm=new THREE.Mesh(new THREE.PlaneGeometry(1.4,0.42),
      new THREE.MeshStandardMaterial({map:tex,roughness:0.85}));
      sm.position.set(-w/2+1.1,0.95,d/2+0.29);g.add(sm);}
    return g;
  }
  return finish(g,b);
}

/* ================= CLOTHESLINE =================
   T-post pair (pre-1950 norm) -> umbrella/rotary (postwar) ->
   retractable or none as dryers win (1960s+; plan() fades it out).
   Laundry: white sheets early, colours creep in postwar. */
function laundry(b,x,y,z,w,h,seed,salt,year,ry){
  var pal=year<1945?[0xf4f2ea,0xf4f2ea,0xe8e2d2,0xd8dde2]
    :year<1970?[0xf4f2ea,0xc8d8e8,0xe8c8d0,0xf0e0b8,0xb8d0b8]
    :[0x7a9ac2,0xc26a7a,0xe8e2d2,0x6a9a7a,0xd8a84a];
  var c=pal[Math.floor(rand(seed,salt)*pal.length)];
  b.box(w,h,0.02,x,y-h/2,z,shade(c,0.95+rand(seed,salt+'f')*0.08),
    0,ry||0,rr(seed,salt+'t',-0.03,0.03));
  b.box(0.035,0.09,0.035,x-w/2+0.06,y+0.02,z,0xc8a86a,0,ry||0,0);
  b.box(0.035,0.09,0.035,x+w/2-0.06,y+0.02,z,0xc8a86a,0,ry||0,0);
}
function clothesline(opts){
  opts=opts||{};var year=yearOf(opts),seed=seedOf(opts);
  var variant=opts.variant||(year<1950?'t-post':(year<1995?'umbrella':'retractable'));
  var g=grp('clothesline',year,variant),b=new Batch(),i;
  var loaded=rand(seed,'loaded')<0.8;
  if(variant==='t-post'){
    var L=opts.length||7.5;
    [-L/2,L/2].forEach(function(x){
      b.cyl(0.05,0.06,2.05,7,x,1.02,0,year<1920?C.woodD:C.galv);
      b.box(0.07,0.07,1.5,x,2.0,0,year<1920?C.woodD:C.galv);
      b.tube(x,1.45,0,x,1.98,0.68,0.025,C.steel,5);
      b.tube(x,1.45,0,x,1.98,-0.68,0.025,C.steel,5);});
    for(i=-1;i<=1;i++){var z=i*0.62;
      b.tube(-L/2,2.0,z,L/2,1.94,z,0.012,0xd8d8d2,4); /* sag */
      b.tube(-L/2,1.94,z,0,1.88,z,0.012,0xd8d8d2,4);
      b.tube(0,1.88,z,L/2,2.0,z,0.012,0xd8d8d2,4);
      if(loaded){var n=3+Math.floor(rand(seed,'ln'+i)*3);
        for(var j=0;j<n;j++){var x=-L/2+0.9+j*(L-1.8)/Math.max(1,n-1)
            +rr(seed,'lx'+i+'_'+j,-0.2,0.2);
          var sheet=j%2===0;
          laundry(b,x,1.93,z,sheet?1.5:0.62,sheet?1.35:0.8,
            seed,'la'+i+'_'+j,year);}}}
  }else if(variant==='umbrella'){
    b.cyl(0.04,0.05,2.0,8,0,1.0,0,C.galv);
    var R=1.55;
    for(i=0;i<4;i++){var a=i*Math.PI/2+Math.PI/4;
      var ex=Math.cos(a)*R,ez=Math.sin(a)*R;
      b.tube(0,1.98,0,ex,1.86,ez,0.025,C.galv,5);
      b.tube(0,1.35,0,ex*0.72,1.9,ez*0.72,0.018,C.galv,5);}
    for(var ring=0;ring<3;ring++){var r2=R*(0.45+0.27*ring),y2=1.9-ring*0.02;
      for(i=0;i<4;i++){var a1=i*Math.PI/2+Math.PI/4,a2=a1+Math.PI/2;
        b.tube(Math.cos(a1)*r2,y2,Math.sin(a1)*r2,
               Math.cos(a2)*r2,y2,Math.sin(a2)*r2,0.01,0xd8d8d2,4);}}
    if(loaded)for(i=0;i<7;i++){var a3=rand(seed,'ua'+i)*Math.PI*2;
      var r3=R*rr(seed,'ur'+i,0.5,0.95);
      laundry(b,Math.cos(a3)*r3,1.88,Math.sin(a3)*r3,
        i%3===0?1.3:0.6,i%3===0?1.2:0.75,seed,'ul'+i,year,-a3+Math.PI/2);}
  }else{ /* retractable: wall box + one line to a post */
    b.box(0.16,0.22,0.3,-2.6,1.85,0,0xe8e8e4);
    b.cyl(0.04,0.04,1.95,7,2.6,0.97,0,C.galv);
    b.tube(-2.6,1.9,0,2.6,1.88,0,0.012,0xd8d8d2,4);
    if(loaded)for(i=0;i<4;i++)
      laundry(b,-1.7+i*1.1,1.89,0,0.62,0.8,seed,'rl'+i,year);
  }
  return finish(g,b);
}

/* ================= SHED / GARAGE ================= */
function gableRoof(b,w,d,y,h,hex,ry){
  /* prism via two sloped boxes + gable triangles */
  var slope=Math.hypot(w/2+0.25,h),ang=Math.atan2(h,w/2+0.25);
  var col=typeof hex==='number'?rgb(hex):hex;
  b.box(slope,0.09,d+0.4,-(w/4+0.06),y+h/2,0,col,0,ry||0,ang);
  b.box(slope,0.09,d+0.4,(w/4+0.06),y+h/2,0,col,0,ry||0,-ang);
  [d/2,-d/2].forEach(function(z){
    var P=xform([[-w/2,y,z],[w/2,y,z],[0,y+h,z]],0,0,0,0,ry||0,0);
    b.tri(P[0],P[1],P[2],shade(typeof hex==='number'?hex:0x8a6a4a,1.6));});
}
function shed(opts){
  opts=opts||{};var year=yearOf(opts),seed=seedOf(opts);
  var variant=opts.variant||(year<1958?'wood':year<1998?'metal':'resin');
  var g=grp('shed',year,variant),b=new Batch();
  var w=opts.w||3.0,d=opts.d||2.4,wallH=2.05;
  var wall=variant==='wood'?pick(seed,'sw',[[C.greyWood,4],[0x7a5a44,3],[0x9a8a76,3]])
    :variant==='metal'?pick(seed,'sw',[[0xb8bcb4,4],[0x9aa88e,3],[0xc2b49a,3]])
    :pick(seed,'sw',[[0xcabfa8,5],[0xb8b0a0,3],[0x9aa08e,2]]);
  b.box(w,wallH,d,0,wallH/2,0,wall);
  if(variant==='metal')for(var i=0;i<Math.floor(w/0.28);i++)
    b.box(0.05,wallH,0.03,-w/2+0.14+i*0.28,wallH/2,d/2+0.01,shade(wall,0.88));
  if(variant==='wood')for(var j=0;j<Math.floor(w/0.24);j++)
    b.box(0.03,wallH,0.02,-w/2+0.12+j*0.24,wallH/2,d/2+0.01,shade(wall,0.85));
  gableRoof(b,w,d,wallH,0.75,variant==='metal'?shade(wall,0.8)
    :variant==='resin'?0x6a6258:C.shingle);
  /* double doors on +Z, slight gap, handles */
  var dc=shade(wall,0.88);
  b.box(w*0.36,1.78,0.06,-w*0.19,0.9,d/2+0.03,dc);
  b.box(w*0.36,1.78,0.06,w*0.19,0.9,d/2+0.03,dc);
  b.box(0.05,0.22,0.05,-0.09,0.95,d/2+0.08,C.iron);
  b.box(0.05,0.22,0.05,0.09,0.95,d/2+0.08,C.iron);
  if(variant!=='metal'){b.box(0.55,0.45,0.05,-w/2+0.55,1.55,d/2+0.02,0x2c3e46);
    b.box(0.65,0.07,0.07,-w/2+0.55,1.8,d/2+0.03,C.white);}
  b.box(w+0.3,0.1,d+0.3,0,0.05,0,C.concrete); /* pad */
  return finish(g,b);
}
function garage(opts){
  opts=opts||{};var year=yearOf(opts),seed=seedOf(opts);
  var kind=opts.kind||(year<1922?'carriage-house'
    :year<1955?'detached':'detached');
  var g=grp('garage',year,kind),b=new Batch();
  if(kind==='attached-hint'){
    /* HINT ONLY: a shallow stub the integrator replaces with the real
       attached garage from the house model. Never a full building. */
    var hw=opts.w||5.6,hh=2.7;
    b.box(hw,hh,1.1,0,hh/2,-0.55,opts.color||0xd8cfbc);
    b.box(hw*0.78,2.15,0.08,0,1.08,0.04,0xe8e4da);
    for(var i=0;i<4;i++)b.box(hw*0.78,0.04,0.03,0,0.45+i*0.52,0.09,0xb8b2a4);
    for(i=0;i<4;i++)b.box(hw*0.15,0.32,0.03,-hw*0.29+i*hw*0.195,1.92,0.09,0x2c3e46);
    b.box(hw+0.5,0.12,1.9,0,hh+0.32,-0.55,C.shingle,0.32,0,0);
    b.box(hw+0.4,0.1,2.2,0,0.05,0.6,C.concrete);
    g.userData.hint=true;return finish(g,b);
  }
  var carriage=kind==='carriage-house';
  var w=opts.w||(carriage?6.4:(rand(seed,'gw')<0.45?3.6:6.0));
  var d=opts.d||(carriage?7.5:6.2),wallH=carriage?4.6:2.6;
  var wall=carriage?pick(seed,'gaw',[[0x9a4f3a,3],[C.greyWood,3],[0xe0d6c0,4]])
    :pick(seed,'gaw',[[0xe4dcc8,4],[0xcabfa8,3],[0xb8b0a0,3],[0x9a8a76,2]]);
  b.box(w,wallH,d,0,wallH/2,0,wall);
  if(carriage)for(var j=0;j<Math.floor(w/0.26);j++)
    b.box(0.035,wallH,0.02,-w/2+0.13+j*0.26,wallH/2,d/2+0.01,shade(wall,0.88));
  gableRoof(b,w,d,wallH,carriage?1.9:1.25,
    carriage?0x6a4a3a:C.shingle);
  if(carriage){ /* cupola + hay-loft door */
    b.box(0.7,0.7,0.7,0,wallH+1.95,0,C.white);
    b.cyl(0.001,0.62,0.6,4,0,wallH+2.6,0,C.shingleR,0,Math.PI/4,0);
    b.box(1.1,1.3,0.07,0,wallH-0.55,d/2+0.04,shade(wall,0.8));
    b.box(1.5,0.09,0.09,0,wallH+0.18,d/2+0.1,C.iron); /* hoist beam base */
    b.box(0.09,0.09,0.8,0,wallH+0.18,d/2+0.45,C.woodD);
  }
  /* main doors: sliding barn doors (carriage) / overhead (auto era) */
  if(carriage||year<1935){
    var dc2=shade(wall,0.78);
    b.box(w*0.34,2.5,0.07,-w*0.18,1.25,d/2+0.04,dc2);
    b.box(w*0.34,2.5,0.07,w*0.18,1.25,d/2+0.04,dc2);
    b.box(w*0.72,0.08,0.06,0,2.62,d/2+0.06,C.iron); /* slider track */
    b.box(0.7,0.7,0.05,-w*0.18,1.95,d/2+0.08,0x2c3e46);
    b.box(0.7,0.7,0.05,w*0.18,1.95,d/2+0.08,0x2c3e46);
  }else{
    var doors=w>4.5?2:1;
    for(var k=0;k<doors;k++){var dx=doors===1?0:(k===0?-w/4:w/4);
      var dw=doors===1?w*0.72:w*0.4;
      b.box(dw,2.15,0.07,dx,1.08,d/2+0.04,year<1970?shade(wall,0.92):0xe8e4da);
      for(var p=0;p<4;p++)b.box(dw,0.04,0.03,dx,0.4+p*0.52,d/2+0.09,0xa8a294);
      if(year>=1960)for(p=0;p<4;p++)
        b.box(dw*0.18,0.3,0.03,dx-dw*0.36+p*dw*0.24,1.9,d/2+0.09,0x2c3e46);}
  }
  /* side door + window on +X wall */
  b.box(0.06,2.0,0.85,w/2+0.03,1.0,d/2-1.1,shade(wall,0.75));
  b.box(0.05,0.75,0.75,w/2+0.03,1.65,-d/2+1.4,0x2c3e46);
  b.box(w+0.4,0.1,d+0.4,0,0.05,0,C.concrete);
  return finish(g,b);
}

/* ================= PLAY ================= */
function playset(opts){
  opts=opts||{};var year=yearOf(opts),seed=seedOf(opts);
  var variant=opts.variant||(year<1987?'steel-swing':'wood-fort');
  var g=grp('playset',year,variant),b=new Batch(),i;
  if(variant==='steel-swing'){
    var frame=pick(seed,'pf',[[0x8a9298,4],[0x3a6a8a,3],[0xa63a2e,2],[0x3a7a5c,2]]);
    var H=2.25,L=3.6;
    [-L/2,L/2].forEach(function(x){
      b.tube(x,0,-0.85,x*0.92,H,0,0.035,frame,7);
      b.tube(x,0,0.85,x*0.92,H,0,0.035,frame,7);
      b.tube(x,0.55,-0.62,x,0.55,0.62,0.025,frame,6);});
    b.tube(-L/2*0.92,H,0,L/2*0.92,H,0,0.04,frame,7);
    [-1.05,-0.25].forEach(function(x,idx){ /* swings */
      var sway=rr(seed,'sway'+idx,-0.06,0.06);
      b.tube(x-0.22,H,0,x-0.22+sway,0.55,0,0.012,C.steel,4);
      b.tube(x+0.22,H,0,x+0.22+sway,0.55,0,0.012,C.steel,4);
      b.box(0.52,0.05,0.24,x+sway,0.52,0,year<1970?C.wood:0x2c4a6a);});
    /* glider */
    b.tube(0.75,H,0,0.75,0.95,0,0.02,frame,5);
    b.tube(1.45,H,0,1.45,0.95,0,0.02,frame,5);
    b.box(0.85,0.06,0.4,1.1,0.62,0,0xc2b49a);
    b.box(0.85,0.5,0.05,1.1,0.92,-0.2,0xc2b49a);
    /* slide off the end */
    b.box(0.45,0.05,2.3,L/2+0.55,0.72,0,year<1980?0xb8bcc0:0xd8b13a,
      0.62,0,0);
    b.tube(L/2+0.32,0,0.95,L/2+0.32,1.35,0,0.025,frame,5);
    b.tube(L/2+0.78,0,0.95,L/2+0.78,1.35,0,0.025,frame,5);
    for(i=0;i<4;i++)b.tube(L/2+0.32,0.3+i*0.32,0.95-i*0.24,
      L/2+0.78,0.3+i*0.32,0.95-i*0.24,0.02,frame,5);
  }else{ /* wood fort, late-80s+ */
    var post=C.cedar,deck=1.45;
    [[-0.85,-0.75],[0.85,-0.75],[-0.85,0.75],[0.85,0.75]].forEach(function(p){
      b.box(0.13,2.9,0.13,p[0],1.45,p[1],post);});
    b.box(1.95,0.1,1.75,0,deck,0,shade(post,0.92));
    /* rails */
    b.box(1.95,0.08,0.06,0,deck+0.62,-0.82,post);
    b.box(0.06,0.08,1.75,-0.92,deck+0.62,0,post);
    for(i=0;i<7;i++)b.box(0.05,0.6,0.05,-0.85+i*0.28,deck+0.32,-0.82,post);
    /* tarp/gable roof */
    var roofC=pick(seed,'pr',[[0x3a6a4c,4],[0xa63a2e,2],[0x35507a,2],[C.cedar,3]]);
    gableRoof(b,2.1,1.95,2.72,0.62,roofC);
    /* slide, plastic colour */
    var slideC=pick(seed,'ps',[[0xd8b13a,4],[0x3a7ac2,3],[0x3aa65c,3]]);
    b.box(0.52,0.07,2.9,0.45,0.82,1.95,slideC,0.5,0,0);
    b.box(0.06,0.16,2.9,0.45-0.27,0.9,1.95,slideC,0.5,0,0);
    b.box(0.06,0.16,2.9,0.45+0.27,0.9,1.95,slideC,0.5,0,0);
    /* climbing wall */
    b.box(0.95,1.7,0.08,-0.45,0.84,1.05,shade(post,0.85),0.32,0,0);
    for(i=0;i<8;i++)b.sph(0.05,-0.45+rr(seed,'hold'+i,-0.35,0.35),
      0.25+i*0.19,1.32-i*0.065,[0xc23b2e,0xd8b13a,0x3a7ac2][i%3],1,6);
    /* swing beam + two belt swings */
    b.box(2.7,0.13,0.13,-2.15,2.35,0,post);
    b.tube(-3.4,0,-0.7,-3.35,2.35,0,0.055,post,7);
    b.tube(-3.4,0,0.7,-3.35,2.35,0,0.055,post,7);
    [-2.75,-1.85].forEach(function(x,idx){
      b.tube(x-0.2,2.3,0,x-0.2,0.6,0,0.012,C.steel,4);
      b.tube(x+0.2,2.3,0,x+0.2,0.6,0,0.012,C.steel,4);
      b.box(0.5,0.04,0.2,x,0.58,0,0x2c4a6a);});
    /* sandbox under fort */
    b.box(1.8,0.18,0.08,0,0.09,0.82,post);b.box(1.8,0.18,0.08,0,0.09,-0.82,post);
    b.box(0.08,0.18,1.7,-0.88,0.09,0,post);b.box(0.08,0.18,1.7,0.88,0.09,0,post);
    b.box(1.7,0.12,1.55,0,0.07,0,0xdcc898);
  }
  return finish(g,b);
}
function trampoline(opts){
  opts=opts||{};var year=yearOf(opts),seed=seedOf(opts);
  var g=grp('trampoline',year,year>=2004?'net':'open');
  if(year<1955){g.userData.eraGate='not-yet';return g;}
  var b=new Batch(),R=opts.r||2.15,matY=0.88,i;
  var pad=pick(seed,'tpad',[[0x35507a,4],[0x3a7a5c,3],[0x2c2e30,3]]);
  b.cyl(R,R,0.06,24,0,matY,0,0x1e2022,0,0,0,true,false);       /* mat */
  b.cyl(R+0.28,R+0.28,0.09,24,0,matY+0.01,0,pad,0,0,0,true,false); /* pad ring disc under mat edge */
  b.cyl(R-0.02,R-0.02,0.075,24,0,matY+0.02,0,0x232628,0,0,0,true,false);
  for(i=0;i<6;i++){var a=i/6*Math.PI*2+0.26;
    var x=Math.cos(a)*(R+0.1),z=Math.sin(a)*(R+0.1);
    b.tube(x,matY,z,x*1.04,0,z*1.04,0.035,C.galv,6);
    b.tube(x*1.04,0,z*1.04,Math.cos(a+0.5)*(R+0.2),0,
      Math.sin(a+0.5)*(R+0.2),0.03,C.galv,6);}
  finish(g,b);
  if(year>=2004){ /* safety net */
    var net=new THREE.Mesh(
      new THREE.CylinderGeometry(R+0.05,R+0.05,1.75,24,1,true),
      new THREE.MeshStandardMaterial({color:0x22262a,transparent:true,
        opacity:0.32,side:THREE.DoubleSide,roughness:0.9}));
    net.position.y=matY+0.9;g.add(net);
    var nb=new Batch();
    for(i=0;i<6;i++){var a2=i/6*Math.PI*2;
      nb.cyl(0.03,0.03,1.85,6,Math.cos(a2)*(R+0.08),matY+0.92,
        Math.sin(a2)*(R+0.08),C.galv);}
    g.add(nb.build('trampoline-net-poles'));
  }
  return g;
}

/* ================= POOL / PATIO / GRILL ================= */
function aboveGroundPool(opts){
  opts=opts||{};var year=yearOf(opts),seed=seedOf(opts);
  if(year<1947){ /* galvanized washtub / wading ring, pre-pool era */
    var gw=grp('above-ground-pool',year,'wading'),bw=new Batch();
    bw.cyl(0.85,0.75,0.42,16,0,0.21,0,C.galv,0,0,0,false,true);
    bw.cyl(0.8,0.8,0.04,16,0,0.36,0,C.water,0,0,0,true,false);
    return finish(gw,bw);
  }
  var inflatable=year>=2005&&rand(seed,'infl')<0.3;
  var g=grp('above-ground-pool',year,inflatable?'inflatable-ring':'steel-wall');
  var R=opts.r||(year<1965?2.2:year<1990?2.75:3.35);
  var wallH=year<1988?1.12:1.32; /* 52in walls late-80s */
  var b=new Batch(),i;
  if(inflatable){
    var ringC=pick(seed,'ring',[[0x3a7ac2,4],[0x7ac2d8,3],[0xe8e2d2,2]]);
    for(i=0;i<3;i++)b.cyl(R-i*0.06,R-i*0.06,0.3,20,0,0.16+i*0.29,0,
      shade(ringC,0.92+i*0.06),0,0,0,false,false);
    b.cyl(R-0.25,R-0.25,0.05,20,0,0.82,0,0x4a9ac2,0,0,0,true,false);
    return finish(g,b);
  }
  var wallC=pick(seed,'poolw',[[0xd8d4c4,4],[0xb8c4c8,3],[0xcabfa8,3]]);
  var wall=new THREE.Mesh(
    new THREE.CylinderGeometry(R,R,wallH,28,1,true),
    new THREE.MeshStandardMaterial({color:wallC,roughness:0.55,
      metalness:0.25,side:THREE.DoubleSide}));
  wall.position.y=wallH/2;wall.castShadow=true;wall.receiveShadow=true;
  g.add(wall);
  for(i=0;i<14;i++){var a=i/14*Math.PI*2; /* uprights */
    b.box(0.09,wallH,0.07,Math.cos(a)*(R+0.03),wallH/2,Math.sin(a)*(R+0.03),
      shade(wallC,0.85),0,-a+Math.PI/2,0);}
  b.cyl(R+0.09,R+0.09,0.09,28,0,wallH+0.03,0,shade(wallC,0.8),
    0,0,0,true,false); /* top rail */
  b.cyl(R-0.04,R-0.04,0.05,28,0,wallH-0.14,0,0x3e8ab8,0,0,0,true,false);
  /* A-frame ladder */
  var lx=R+0.55;
  b.tube(lx,0,-0.28,R+0.05,wallH+0.35,-0.28,0.03,C.galv,6);
  b.tube(lx,0,0.28,R+0.05,wallH+0.35,0.28,0.03,C.galv,6);
  b.tube(R-0.55,0,-0.28,R+0.05,wallH+0.35,-0.28,0.03,C.galv,6);
  b.tube(R-0.55,0,0.28,R+0.05,wallH+0.35,0.28,0.03,C.galv,6);
  for(i=0;i<4;i++){var t=0.18+i*0.2;
    b.box(0.3,0.04,0.56,lx-(lx-R-0.05)*t,(wallH+0.35)*t,0,0xe8e8e4);}
  /* filter pump + hoses */
  b.cyl(0.26,0.26,0.62,10,-R-0.55,0.31,0.7,0xd8d4c4);
  b.box(0.4,0.3,0.35,-R-0.55,0.15,1.25,0x8a9298);
  b.tube(-R-0.4,0.55,0.7,-R+0.1,0.8,0.45,0.04,0xe8e8e4,6);
  if(year>=1985&&rand(seed,'pooldeck')<0.4){ /* partial deck */
    var dw=2.6;
    for(i=0;i<9;i++)b.box(dw,0.07,0.28,-R+0.4,wallH-0.02,-1.2+i*0.3,C.cedar);
    [[-R-0.8,-1.2],[-R-0.8,1.2],[-R+1.6,-1.2],[-R+1.6,1.2]].forEach(function(p){
      b.box(0.12,wallH,0.12,p[0],wallH/2,p[1],C.cedar);});
    b.box(0.06,0.08,2.6,-R-0.85,wallH+0.85,0,C.cedar);
    for(i=0;i<8;i++)b.box(0.05,0.85,0.05,-R-0.85,wallH+0.42,-1.15+i*0.33,C.cedar);
  }
  return finish(g,b);
}
function patioDeck(opts){
  opts=opts||{};var year=yearOf(opts),seed=seedOf(opts);
  var variant=opts.variant||(year<1972?'concrete-patio':'wood-deck');
  var g=grp('patio-deck',year,variant),b=new Batch(),i;
  var w=opts.w||5.2,d=opts.d||3.6;
  if(variant==='concrete-patio'){
    b.box(w,0.12,d,0,0.06,0,year<1960?0xb0a894:C.concrete);
    for(i=1;i<4;i++)b.box(0.03,0.125,d,-w/2+i*w/4,0.062,0,0x8a8474);
    b.box(w,0.125,0.03,0,0.062,0,0x8a8474);
    if(year>=1952){ /* umbrella table + chairs, postwar patio set */
      var tc=pick(seed,'umb',[[0xc23b2e,3],[0x3a7a5c,3],[0xe8b13a,2],[0x35507a,2]]);
      b.cyl(0.55,0.55,0.05,14,0.6,0.72,0,0xe8e4da);
      b.cyl(0.035,0.035,2.15,7,0.6,1.08,0,C.galv);
      b.cyl(0.001,1.15,0.42,10,0.6,2.05,0,tc);
      [[-0.35,0],[1.55,0],[0.6,0.95],[0.6,-0.95]].forEach(function(p,idx){
        var ry=Math.atan2(0.6-p[0],0-p[1]);
        b.box(0.52,0.05,0.48,p[0],0.45,p[1],0xd8d4c4,0,ry,0);
        b.box(0.52,0.55,0.05,p[0]-Math.sin(ry)*0.24,0.75,
          p[1]-Math.cos(ry)*0.24,0xd8d4c4,0,ry,0);
        b.box(0.46,0.45,0.42,p[0],0.22,p[1],0xb8b2a4,0,ry,0);});
    }
  }else{
    var deckC=year>=2005&&rand(seed,'comp')<0.5?0x8a7a68:C.cedar;
    var y=0.48;
    for(i=0;i<Math.floor(d/0.16);i++)
      b.box(w,0.06,0.145,0,y,-d/2+0.08+i*0.16,shade(deckC,0.92+rand(seed,'pl'+i)*0.14));
    [[-w/2+0.3,-d/2+0.3],[w/2-0.3,-d/2+0.3],[-w/2+0.3,d/2-0.3],
     [w/2-0.3,d/2-0.3],[0,d/2-0.3]].forEach(function(p){
      b.box(0.14,y,0.14,p[0],y/2,p[1],shade(deckC,0.85));});
    /* railing on outer edge + sides, steps centre */
    b.box(w,0.07,0.09,0,y+0.92,d/2-0.05,deckC);
    for(i=0;i<Math.floor(w/0.14);i++){var x=-w/2+0.1+i*0.14;
      if(Math.abs(x)<0.65)continue;
      b.box(0.045,0.9,0.045,x,y+0.46,d/2-0.05,shade(deckC,0.95));}
    [-w/2+0.05,w/2-0.05].forEach(function(x2){
      b.box(0.09,0.07,d,x2,y+0.92,0,deckC);
      for(var j=0;j<Math.floor(d/0.14);j++)
        b.box(0.045,0.9,0.045,x2,y+0.46,-d/2+0.1+j*0.14,shade(deckC,0.95));});
    for(i=0;i<3;i++)b.box(1.2,0.16,0.32,0,y-0.1-i*0.16,d/2+0.16+i*0.3,deckC);
    /* table + chairs on deck */
    b.cyl(0.6,0.6,0.05,14,-1.2,y+0.72,-0.4,0xe8e4da);
    b.cyl(0.04,0.04,0.72,7,-1.2,y+0.36,-0.4,C.steel);
    [[-2.05,-0.4],[-0.35,-0.4],[-1.2,0.45]].forEach(function(p){
      b.box(0.52,0.05,0.48,p[0],y+0.45,p[1],0x6a7a72);
      b.box(0.52,0.55,0.05,p[0],y+0.75,p[1]-0.24,0x6a7a72);});
  }
  return finish(g,b);
}
function grill(opts){
  opts=opts||{};var year=yearOf(opts),seed=seedOf(opts);
  var variant=opts.variant||(year<1940?'brazier'
    :year<1952?(rand(seed,'brick')<0.5?'brick-bbq':'brazier')
    :year<1972?'kettle':year<2005?'gas':'pellet');
  if(variant==='kettle'&&year<1952)variant='brazier'; /* hard gate */
  var g=grp('grill',year,variant),b=new Batch(),i;
  if(variant==='brazier'){
    b.cyl(0.34,0.2,0.22,12,0,0.72,0,0x3a3a3c,0,0,0,false,false);
    b.cyl(0.32,0.32,0.03,12,0,0.84,0,0x1e1e20,0,0,0,true,false);
    for(i=0;i<3;i++){var a=i/3*Math.PI*2;
      b.tube(Math.cos(a)*0.24,0.66,Math.sin(a)*0.24,
        Math.cos(a)*0.34,0,Math.sin(a)*0.34,0.02,C.steel,5);}
  }else if(variant==='brick-bbq'){
    var bc=0x9a5a44;
    b.box(1.25,0.85,0.7,0,0.42,0,bc);
    b.box(1.05,0.12,0.55,0,0.9,0,0x2c2c2e);          /* grate bed */
    b.box(1.25,0.55,0.18,0,1.15,-0.28,bc);            /* back */
    b.box(0.18,0.55,0.7,-0.54,1.15,0,bc);
    b.box(0.18,0.55,0.7,0.54,1.15,0,bc);
    b.box(0.34,0.7,0.34,0.42,1.75,-0.18,bc);          /* chimney */
    b.box(0.44,0.08,0.44,0.42,2.13,-0.18,C.concrete);
    for(i=0;i<5;i++)b.box(1.27,0.03,0.72,0,0.16+i*0.17,0,0xcabfa8);
    b.box(0.55,0.45,0.05,0,0.35,0.36,0x2c2c2e);       /* ash door */
  }else if(variant==='kettle'){
    var kc=pick(seed,'kcol',[[0x22262a,6],[0xa63a2e,2],[0x3a6a4c,2],[0x35507a,1]]);
    b.sph(0.34,0,0.78,0,kc,0.72,14);                  /* bowl */
    b.sph(0.345,0,0.92,0,shade(kc,1.12),0.78,14);     /* lid */
    b.tube(-0.12,1.16,0,0.12,1.16,0,0.025,C.wood,6);  /* handle */
    for(i=0;i<3;i++){var a2=i/3*Math.PI*2+0.5;
      b.tube(Math.cos(a2)*0.2,0.68,Math.sin(a2)*0.2,
        Math.cos(a2)*0.34,0.06,Math.sin(a2)*0.34,0.018,C.galv,5);}
    b.cyl(0.09,0.09,0.04,10,0.3,0.09,0.18,0x22262a,Math.PI/2,0,0);
    b.cyl(0.09,0.09,0.04,10,-0.05,0.09,-0.33,0x22262a,Math.PI/2,0,0);
  }else if(variant==='gas'){
    var gc2=year<1990?0x6a3a2e:0x3a3e42;
    b.box(0.85,0.42,0.55,0,0.82,0,gc2);
    b.box(0.85,0.3,0.55,0,1.16,-0.04,shade(gc2,1.15),-0.18,0,0); /* lid */
    b.tube(-0.3,1.32,0.3,0.3,1.32,0.3,0.025,C.steel,6);
    b.box(0.42,0.05,0.5,-0.66,0.92,0,0x8a9298);       /* side shelves */
    b.box(0.42,0.05,0.5,0.66,0.92,0,0x8a9298);
    [[-0.36,-0.2],[0.36,-0.2],[-0.36,0.2],[0.36,0.2]].forEach(function(p){
      b.cyl(0.025,0.025,0.62,6,p[0],0.31,p[1],C.steel);});
    b.cyl(0.16,0.16,0.42,10,0,0.32,0,0xe8e8e4);       /* propane tank */
    b.cyl(0.06,0.06,0.1,8,0,0.57,0,C.galv);
    for(i=0;i<3;i++)b.cyl(0.035,0.035,0.05,8,-0.22+i*0.22,0.72,0.3,
      0x22262a,Math.PI/2,0,0);
  }else{ /* pellet */
    b.cyl(0.3,0.3,0.95,14,0,0.85,0,0x2c2e30,0,0,Math.PI/2);
    b.box(0.42,0.55,0.5,-0.72,0.78,0,0x3a3e42);       /* hopper */
    b.cyl(0.05,0.05,0.4,8,0.42,1.3,-0.1,0x2c2e30);    /* chimney */
    b.tube(-0.3,1.12,0.3,0.3,1.12,0.3,0.025,C.steel,6);
    [[-0.55,-0.22],[0.45,-0.22],[-0.55,0.22],[0.45,0.22]].forEach(function(p){
      b.cyl(0.028,0.028,0.6,6,p[0],0.3,p[1],C.steel);});
    b.cyl(0.11,0.11,0.05,10,-0.55,0.11,0.24,0x22262a,Math.PI/2,0,0);
    b.cyl(0.11,0.11,0.05,10,0.45,0.11,0.24,0x22262a,Math.PI/2,0,0);
  }
  return finish(g,b);
}

/* ================= SMALL STUFF ================= */
function doghouse(opts){ /* EMPTY. No animal models in this module. */
  opts=opts||{};var year=yearOf(opts),seed=seedOf(opts);
  var g=grp('doghouse',year),b=new Batch();
  var wall=pick(seed,'dh',[[C.greyWood,3],[0xe0d6c0,3],[0xa63a2e,2],[C.cedar,2]]);
  b.box(1.05,0.78,1.25,0,0.39,0,wall);
  gableRoof(b,1.05,1.25,0.78,0.42,year>=1980?0x5a5148:0x6a4a3a);
  /* arched opening: dark inset + arch top */
  b.box(0.46,0.52,0.06,0,0.28,0.63,0x1a140e);
  b.cyl(0.23,0.23,0.06,12,0,0.54,0.63,0x1a140e,Math.PI/2,0,0);
  b.box(0.56,0.06,0.08,0,0.8,0.64,shade(wall,0.85));
  if(rand(seed,'bowl')<0.6){ /* empty bowl by the door */
    b.cyl(0.17,0.12,0.09,12,0.55,0.045,0.85,0x8a9298,0,0,0,false,true);}
  return finish(g,b);
}
function birdbath(opts){
  opts=opts||{};var year=yearOf(opts),seed=seedOf(opts);
  var g=grp('birdbath',year),b=new Batch();
  var cc=year>=2000&&rand(seed,'bb')<0.35?0x6a7a72:C.concrete;
  b.cyl(0.34,0.4,0.1,12,0,0.05,0,cc);
  b.cyl(0.11,0.17,0.62,10,0,0.41,0,cc);
  b.cyl(0.2,0.12,0.12,10,0,0.76,0,cc);
  b.cyl(0.42,0.2,0.16,16,0,0.88,0,cc,0,0,0,false,false);
  b.cyl(0.37,0.37,0.03,16,0,0.93,0,0x4a7a94,0,0,0,true,false);
  return finish(g,b);
}
function flagStars(year){ /* US star count by era, approx for canvas dots */
  if(year<1908)return 45;if(year<1912)return 46;if(year<1959)return 48;
  if(year<1960)return 49;return 50;}
function flagpole(opts){
  opts=opts||{};var year=yearOf(opts),seed=seedOf(opts);
  var side=(opts.side===1||opts.side==='east')?1:0;
  var g=grp('flagpole',year,side?'canada':'usa'),b=new Batch();
  var H=opts.h||7.2;
  b.cyl(0.32,0.42,0.35,10,0,0.17,0,C.concrete);
  b.cyl(0.035,0.055,H,10,0,H/2+0.3,0,year<1950?C.white:C.galv);
  b.sph(0.09,0,H+0.42,0,0xc9a227,1,10);
  b.tube(0.09,H+0.25,0,0.09,1.3,0,0.008,0xd8d8d2,4); /* halyard */
  finish(g,b);
  var fw=1.9,fh=1.0;
  var tex=canvasTex(512,270,function(cx,w,h){
    if(side===1&&year>=1965){ /* Canada, 1965+ */
      cx.fillStyle='#f4f4f4';cx.fillRect(0,0,w,h);
      cx.fillStyle='#c8102e';cx.fillRect(0,0,w*0.25,h);
      cx.fillRect(w*0.75,0,w*0.25,h);
      cx.beginPath(); /* maple leaf, plain polygon */
      var cxm=w/2,cym=h/2,s=h*0.34;
      var pts=[[0,-1],[0.18,-0.45],[0.55,-0.7],[0.42,-0.2],[0.85,-0.25],
        [0.5,0.15],[0.75,0.45],[0.28,0.4],[0.18,0.95],[-0.18,0.95],
        [-0.28,0.4],[-0.75,0.45],[-0.5,0.15],[-0.85,-0.25],[-0.42,-0.2],
        [-0.55,-0.7],[-0.18,-0.45]];
      pts.forEach(function(p,i){var px=cxm+p[0]*s,py=cym+p[1]*s;
        if(i===0)cx.moveTo(px,py);else cx.lineTo(px,py);});
      cx.closePath();cx.fill();
    }else if(side===1){ /* pre-1965: red ensign field, simplified */
      cx.fillStyle='#a63a2e';cx.fillRect(0,0,w,h);
      cx.fillStyle='#35507a';cx.fillRect(0,0,w*0.5,h*0.5);
      cx.strokeStyle='#f4f4f4';cx.lineWidth=14;
      cx.beginPath();cx.moveTo(0,0);cx.lineTo(w*0.5,h*0.5);
      cx.moveTo(w*0.5,0);cx.lineTo(0,h*0.5);cx.stroke();
      cx.strokeStyle='#c8102e';cx.lineWidth=8;
      cx.beginPath();cx.moveTo(w*0.25,0);cx.lineTo(w*0.25,h*0.5);
      cx.moveTo(0,h*0.25);cx.lineTo(w*0.5,h*0.25);cx.stroke();
      cx.fillStyle='#f4f4f4';cx.beginPath();
      cx.arc(w*0.72,h*0.5,h*0.2,0,Math.PI*2);cx.fill();
    }else{ /* USA */
      for(var i=0;i<13;i++){cx.fillStyle=i%2?'#f4f4f4':'#b22234';
        cx.fillRect(0,h*i/13,w,h/13+1);}
      cx.fillStyle='#3c3b6e';cx.fillRect(0,0,w*0.42,h*7/13);
      cx.fillStyle='#f4f4f4';
      var stars=flagStars(year),cols=stars>=50?9:8;
      var rowsN=Math.ceil(stars/cols),n=0;
      for(var r2=0;r2<rowsN&&n<stars;r2++)
        for(var c2=0;c2<cols&&n<stars;c2++,n++){
          cx.beginPath();
          cx.arc(w*0.42*(c2+0.5)/cols,h*7/13*(r2+0.5)/rowsN,5,0,Math.PI*2);
          cx.fill();}
    }});
  var geo=new THREE.PlaneGeometry(fw,fh,16,4);
  var posA=geo.attributes.position;
  for(var i=0;i<posA.count;i++){var px=posA.getX(i);
    posA.setZ(i,Math.sin((px/fw+0.5)*Math.PI*2.2)*0.09*((px/fw)+0.5));}
  geo.computeVertexNormals();
  var fm=new THREE.Mesh(geo,new THREE.MeshStandardMaterial(
    tex?{map:tex,side:THREE.DoubleSide,roughness:0.9}
       :{color:0xb22234,side:THREE.DoubleSide,roughness:0.9}));
  fm.position.set(fw/2+0.06,H+0.28-fh/2,0);fm.castShadow=true;
  g.add(fm);
  g.userData.stars=side?null:flagStars(year);
  return g;
}
function basketballHoop(opts){
  opts=opts||{};var year=yearOf(opts),seed=seedOf(opts);
  var g=grp('basketball-hoop',year,
    year>=1995?'portable':year>=1960?'pole':'wood-board');
  if(year<1892){g.userData.eraGate='not-yet';return g;}
  var b=new Batch(),rimY=3.05,i;
  var boardC=year<1960?0xcabfa8:year<1995?0xf0eee6:0xbfd4dc;
  if(year>=1995){ /* portable base */
    b.box(1.15,0.28,0.75,0,0.14,-0.55,0x2c2e30);
    b.tube(0,0.25,-0.75,0,rimY+0.35,-0.18,0.055,0x3a3e42,8);
    b.tube(0,1.4,-0.5,0,rimY+0.1,-0.16,0.035,0x3a3e42,6);
  }else{
    b.cyl(0.06,0.07,rimY+0.55,9,0,(rimY+0.55)/2,-0.45,
      year<1960?C.woodD:C.galv);
    b.tube(0,rimY+0.45,-0.45,0,rimY+0.38,-0.05,0.04,C.steel,6);
  }
  b.box(1.37,0.9,0.05,0,rimY+0.32,0,boardC);
  b.box(1.45,0.06,0.07,0,rimY+0.79,0,year<1960?C.woodD:0xa63a2e);
  /* shooter square */
  b.box(0.59,0.04,0.02,0,rimY+0.42,0.035,0xa63a2e);
  b.box(0.04,0.45,0.02,-0.28,rimY+0.2,0.035,0xa63a2e);
  b.box(0.04,0.45,0.02,0.28,rimY+0.2,0.035,0xa63a2e);
  b.box(0.59,0.04,0.02,0,rimY-0.02,0.035,0xa63a2e);
  finish(g,b);
  var rim=new THREE.Mesh(new THREE.TorusGeometry(0.228,0.018,8,20),
    new THREE.MeshStandardMaterial({color:0xc25a2e,roughness:0.5,
      metalness:0.5}));
  rim.rotation.x=Math.PI/2;rim.position.set(0,rimY,0.38);
  rim.castShadow=true;g.add(rim);
  var nb=new Batch(); /* net: converging strands */
  for(i=0;i<8;i++){var a=i/8*Math.PI*2,a2=a+0.5;
    nb.tube(Math.cos(a)*0.22,rimY,0.38+Math.sin(a)*0.22,
      Math.cos(a2)*0.13,rimY-0.4,0.38+Math.sin(a2)*0.13,0.008,0xf0eee6,4);}
  g.add(nb.build('hoop-net'));
  if(rand(seed,'ball')<0.55){var bb=new Batch();
    bb.sph(0.12,0.75,0.12,0.85,0xc26a3a,1,12);g.add(bb.build('basketball'));}
  return g;
}
function picnicTable(opts){
  opts=opts||{};var year=yearOf(opts),seed=seedOf(opts);
  var g=grp('picnic-table',year),b=new Batch(),i;
  var tc=year>=2000&&rand(seed,'pt')<0.3?0xd8d4c4:C.cedar;
  for(i=0;i<5;i++)b.box(1.85,0.05,0.17,0,0.74,-0.38+i*0.19,
    shade(tc,0.92+rand(seed,'ptp'+i)*0.14));
  [-0.72,0.72].forEach(function(z){
    b.box(1.85,0.05,0.28,0,0.45,z,tc);});
  [-0.72,0.72].forEach(function(x){
    b.box(0.08,0.95,0.08,x,0.4,-0.55,tc,0.5,0,0);
    b.box(0.08,0.95,0.08,x,0.4,0.55,tc,-0.5,0,0);
    b.box(0.08,0.07,1.65,x,0.42,0,shade(tc,0.9));});
  return finish(g,b);
}
function woodpile(opts){
  opts=opts||{};var year=yearOf(opts),seed=seedOf(opts);
  var g=grp('woodpile',year),b=new Batch();
  var L=opts.length||2.6,rows=4,i,j;
  for(j=0;j<rows;j++){var n=Math.floor(L/0.34)-(j===rows-1?2:0);
    for(i=0;i<n;i++){var x=-L/2+0.2+i*0.34+(j%2)*0.15;
      var endC=shade(0xd8bd94,0.85+rand(seed,'we'+j+'_'+i)*0.3);
      b.cyl(0.15,0.15,0.95,9,x,0.16+j*0.27,0,0x6b4e33,Math.PI/2,0,0);
      b.cyl(0.145,0.145,0.03,9,x,0.16+j*0.27,0.49,endC,Math.PI/2,0,0);}}
  [-L/2-0.08,L/2+0.08].forEach(function(x){
    b.box(0.09,1.25,0.09,x,0.62,0.3,C.woodD);
    b.box(0.09,1.25,0.09,x,0.62,-0.3,C.woodD);});
  if(year>=1975&&rand(seed,'tarp')<0.55)
    b.box(L+0.25,0.05,1.15,0,rows*0.27+0.22,0,
      pick(seed,'tarpc',[[0x3a5a8a,4],[0x3a6a4c,3],[0x8a9298,3]]),0,0,0.03);
  /* chopping stump + axe */
  b.cyl(0.26,0.29,0.42,11,L/2+0.75,0.21,0.35,0x8a6a4a);
  b.cyl(0.25,0.25,0.03,11,L/2+0.75,0.43,0.35,0xd8bd94);
  b.tube(L/2+0.75,0.45,0.35,L/2+1.05,1.05,0.5,0.028,0xc8a86a,6);
  b.box(0.05,0.16,0.24,L/2+0.78,0.52,0.38,C.steel,0,0.4,0.5);
  return finish(g,b);
}
function outhouse(opts){
  opts=opts||{};var year=yearOf(opts),seed=seedOf(opts);
  var g=grp('outhouse',year),b=new Batch();
  var wall=pick(seed,'oh',[[C.greyWood,5],[0xe0d6c0,3],[0x8a6a4a,2]]);
  b.box(1.15,2.25,1.25,0,1.12,0,wall);
  for(var i=0;i<5;i++)b.box(0.03,2.25,0.02,-0.46+i*0.23,1.12,0.64,
    shade(wall,0.85));
  b.box(1.45,0.08,1.55,0,2.38,0,C.shingle,0.16,0,0); /* shed roof */
  b.box(0.78,1.85,0.06,0,0.95,0.65,shade(wall,0.88)); /* door */
  b.box(0.78,0.09,0.03,0,1.55,0.69,shade(wall,0.75));
  b.box(0.78,0.09,0.03,0,0.45,0.69,shade(wall,0.75));
  b.box(0.62,0.09,0.03,0,1.0,0.69,shade(wall,0.75),0,0,0.62);
  /* crescent vent: dark torus arc hint */
  b.cyl(0.11,0.11,0.04,12,0,1.72,0.69,0x241c12,Math.PI/2,0,0);
  b.cyl(0.085,0.085,0.045,12,0.045,1.74,0.69,shade(wall,0.88),Math.PI/2,0,0);
  b.sph(0.035,0.3,1.0,0.7,C.iron,1,8);
  b.cyl(0.07,0.07,0.85,8,-0.38,2.55,-0.35,C.galv);   /* vent pipe */
  return finish(g,b);
}
function cisternPump(opts){
  opts=opts||{};var year=yearOf(opts),seed=seedOf(opts);
  var g=grp('cistern-pump',year),b=new Batch();
  /* cistern lid / curb */
  b.cyl(0.62,0.68,0.28,14,0,0.14,-0.55,C.concrete);
  b.cyl(0.55,0.55,0.08,14,0,0.32,-0.55,0x8a8474);
  b.box(0.5,0.06,0.09,0,0.39,-0.55,C.woodD);
  /* cast-iron hand pump */
  var pc=pick(seed,'pumpc',[[0x2e4a3a,4],[0x2c2e30,3],[0xa63a2e,2]]);
  b.cyl(0.16,0.2,0.18,10,0,0.09,0.35,pc);
  b.cyl(0.09,0.11,0.78,10,0,0.55,0.35,pc);
  b.cyl(0.13,0.1,0.22,10,0,0.98,0.35,pc);
  b.tube(0,0.92,0.35,0,0.88,0.78,0.045,pc,8);        /* spout */
  b.tube(0,0.88,0.78,0,0.72,0.82,0.042,pc,8);
  b.tube(0,1.05,0.35,0.62,1.32,0.18,0.028,pc,7);     /* handle */
  b.sph(0.05,0.66,1.34,0.17,C.wood,1,8);
  b.tube(0,1.05,0.35,-0.3,0.9,0.42,0.022,pc,6);
  /* bucket under spout */
  b.cyl(0.17,0.13,0.3,12,0,0.15,0.85,C.galv,0,0,0,false,true);
  b.cyl(0.15,0.15,0.03,12,0,0.26,0.85,0x4a7a94,0,0,0,true,false);
  if(rand(seed,'barrel')<0.5){ /* rain barrel beside */
    b.cyl(0.34,0.3,0.92,13,0.85,0.46,-0.4,C.wood);
    [0.18,0.5,0.82].forEach(function(y){
      b.cyl(0.355,0.355,0.05,13,0.85,y,-0.4,C.iron,0,0,0,false,false);});
  }
  return finish(g,b);
}

/* ================= RV / BOAT (modern side-yard) ================= */
function rv(opts){
  opts=opts||{};var year=yearOf(opts),seed=seedOf(opts);
  var motor=opts.variant==='motorhome'||(year>=1968&&rand(seed,'motor')<0.4);
  var g=grp('rv',year,motor?'motorhome':'travel-trailer'),b=new Batch();
  if(year<1930){g.userData.eraGate='not-yet';return g;}
  var bodyC=pick(seed,'rvc',[[0xf0eee6,6],[0xd8d4c4,3],[0xc8d4d8,2]]);
  var stripe=pick(seed,'rvs',[[0x35507a,3],[0xa63a2e,2],[0x3a6a4c,2],[0x8a6a3a,2]]);
  var L=motor?8.6:6.8,W=2.45,floorY=0.62,wallH=2.15;
  b.box(L,wallH,W,0,floorY+wallH/2,0,bodyC);
  b.box(L+0.06,0.34,W+0.04,0,floorY+0.55,0,stripe);
  b.box(L,0.14,W-0.15,0,floorY+wallH+0.06,0,shade(bodyC,0.94));
  b.box(1.1,0.28,0.85,-0.6,floorY+wallH+0.22,0,0xe8e8e4); /* roof AC */
  var i;
  for(i=0;i<4;i++)b.box(0.95,0.62,0.05,-L/2+1.15+i*1.55,
    floorY+1.45,W/2+0.02,0x22303a);
  b.box(0.72,1.82,0.06,L/2-0.85,floorY+0.95,W/2+0.02,shade(bodyC,0.9));
  b.box(0.5,0.55,0.04,L/2-0.85,floorY+1.45,W/2+0.05,0x22303a);
  if(motor){
    b.box(1.15,1.05,W-0.1,L/2+0.55,1.05,0,shade(bodyC,0.96)); /* cab */
    b.box(0.06,0.78,W-0.5,L/2+1.14,1.62,0,0x22303a,0,0,-0.12);
    b.box(0.3,0.42,W-0.2,L/2+1.05,0.55,0,0x3a3e42);
    b.box(0.08,0.24,0.5,L/2+1.22,0.85,-0.8,0xe8e0b8);
    b.box(0.08,0.24,0.5,L/2+1.22,0.85,0.8,0xe8e0b8);
  }else{
    b.tube(L/2,0.5,-0.55,L/2+1.5,0.42,0,0.05,C.steel,6);   /* hitch */
    b.tube(L/2,0.5,0.55,L/2+1.5,0.42,0,0.05,C.steel,6);
    b.cyl(0.035,0.035,0.45,6,L/2+1.35,0.24,0,C.steel);
    b.cyl(0.11,0.11,0.06,10,L/2+1.35,0.11,0,0x22262a,Math.PI/2,0,0);
    b.box(0.55,0.4,0.35,L/2+0.55,0.78,0,0xe8e8e4);          /* propane cover */
  }
  var wheelX=motor?[L/2+0.55,-L/2+1.5]:[-0.4,0.75];
  wheelX.forEach(function(x){[-W/2,W/2].forEach(function(z){
    b.cyl(0.37,0.37,0.24,14,x,0.37,z,0x1e2022,Math.PI/2,0,0);
    b.cyl(0.19,0.19,0.26,12,x,0.37,z,C.galv,Math.PI/2,0,0);});});
  if(year>=1995)b.box(3.4,0.06,1.5,L/2-2.6,floorY+wallH-0.25,W/2+0.75,
    0x7a8a94,0.28,0,0); /* awning out */
  return finish(g,b);
}
function boatTrailer(opts){
  opts=opts||{};var year=yearOf(opts),seed=seedOf(opts);
  var g=grp('boat-trailer',year),b=new Batch();
  var hullC=pick(seed,'boatc',[[0xf0eee6,4],[0x35507a,3],[0xa63a2e,2],[0x3a6a4c,2]]);
  var L=5.6,W=2.05,keelY=0.78;
  /* hull: stern box + tapered bow wedges, gunwale cap */
  b.box(L*0.68,0.72,W,-L*0.14,keelY+0.36,0,hullC);
  b.box(L*0.4,0.72,W*0.62,L*0.32,keelY+0.36,0,hullC,0,0.42,0);
  b.box(L*0.4,0.72,W*0.62,L*0.32,keelY+0.36,0,hullC,0,-0.42,0);
  b.box(L*0.72,0.09,W+0.1,-L*0.12,keelY+0.76,0,shade(hullC,0.82));
  b.box(L*0.6,0.1,W*0.78,-L*0.16,keelY+0.7,0,0xd8d4c4);   /* interior */
  b.box(0.5,0.42,0.55,-L*0.28,keelY+0.92,-0.42,0x8a9298); /* seats */
  b.box(0.5,0.42,0.55,-L*0.28,keelY+0.92,0.42,0x8a9298);
  b.box(0.06,0.5,W*0.66,L*0.08,keelY+1.02,0,0xbfd4dc,0,0,-0.25); /* windshield */
  /* outboard motor */
  b.box(0.42,0.62,0.34,-L/2-0.12,keelY+0.72,0,0x2c2e30);
  b.box(0.14,0.85,0.1,-L/2-0.16,keelY-0.05,0,0x3a3e42);
  b.box(0.3,0.05,0.05,-L/2-0.2,keelY-0.42,0,C.galv);
  /* trailer */
  b.box(L*0.85,0.12,0.14,-0.2,0.52,-0.62,C.galv);
  b.box(L*0.85,0.12,0.14,-0.2,0.52,0.62,C.galv);
  b.tube(L*0.32,0.52,-0.62,L*0.32+1.5,0.45,0,0.05,C.galv,6);
  b.tube(L*0.32,0.52,0.62,L*0.32+1.5,0.45,0,0.05,C.galv,6);
  b.cyl(0.035,0.035,0.5,6,L*0.32+1.3,0.26,0,C.steel);
  [-0.95,0.95].forEach(function(z){
    b.cyl(0.34,0.34,0.2,14,-0.5,0.34,z,0x1e2022,Math.PI/2,0,0);
    b.cyl(0.17,0.17,0.22,12,-0.5,0.34,z,C.galv,Math.PI/2,0,0);
    b.box(0.85,0.05,0.3,-0.5,0.72,z*0.98,hullC);});        /* fenders */
  if(year>=1990&&rand(seed,'cover')<0.35) /* tarp cover over cockpit */
    b.box(L*0.62,0.16,W*0.86,-L*0.14,keelY+0.92,0,0x35507a,0,0,0.02);
  return finish(g,b);
}

/* ================= PLAN + yardSet =================
   House at origin facing +Z (street +Z). Zones keep items out of
   each other's way: patio centre-rear, garden/pool/play rear-left,
   garage/shed rear-right, clothesline/woodpile/doghouse side strips,
   hoop/RV/boat on the driveway side. Probabilities are era
   distributions (research-models-yard.md), seeded per lot so a yard
   keeps its identity as the era slider moves: an item appears when
   its era arrives and (mostly) stays. */
var ARCH={
 'gable-front':{lotW:12,front:6,rear:14,houseW:7.5,houseD:9,built:1880},
 'queen-anne': {lotW:15,front:7,rear:16,houseW:9,houseD:10,built:1892},
 'foursquare': {lotW:13,front:6.5,rear:15,houseW:8.5,houseD:9,built:1915},
 'bungalow':   {lotW:13,front:6,rear:14,houseW:8,houseD:9.5,built:1922},
 'colonial':   {lotW:15,front:7,rear:15,houseW:9.5,houseD:8.5,built:1928},
 'cape':       {lotW:14,front:7,rear:14,houseW:8.5,houseD:7.5,built:1942},
 'ranch':      {lotW:19,front:8,rear:13,houseW:13,houseD:8.5,built:1960},
 'split':      {lotW:18,front:8,rear:13,houseW:11,houseD:9,built:1966},
 'modern':     {lotW:20,front:8,rear:15,houseW:12,houseD:10,built:1992},
 'vernacular': {lotW:12.5,front:6,rear:14,houseW:7.5,houseD:9,built:1925}};
function plan(archetype,year,seed,opts){
  opts=opts||{};year=(typeof year==='number')?year:2026;
  seed=(seed!=null)?seed:'yard';
  var A=ARCH[archetype]||ARCH.vernacular;
  var lotW=opts.lotW||A.lotW,front=opts.frontDepth||A.front,
      rear=opts.rearDepth||A.rear,houseW=opts.houseW||A.houseW,
      houseD=opts.houseD||A.houseD,side=opts.side||0;
  var built=opts.yearBuilt||A.built;
  var frontZ=houseD/2+front,rearZ=-(houseD/2+rear);
  var items=[];
  function add(kind,x,z,ry,params,variant){
    items.push({kind:kind,variant:variant||null,x:x,z:z,ry:ry||0,
      params:params||{}});}
  function has(salt,p){return rand(seed,salt)<p;}
  var y=year;
  /* --- fences: mirrors homes-era fenceFor succession --- */
  var frontFence='none';
  if(built<1945&&y>=built){
    frontFence=pick(seed,'fence-front-orig',
      [['picket',archetype==='queen-anne'?40:52],
       ['iron',archetype==='queen-anne'?22:8],['none',40]]);
    if(frontFence!=='none'&&rand(seed,'fence-front-remove')<0.72){
      var ry2=1948+Math.floor(rand(seed,'fence-front-remove-yr')*25);
      if(y>=ry2)frontFence='none';}
    if(frontFence==='none'&&y>=1995&&rand(seed,'picket-revival')<0.07)
      frontFence='vinyl-picket';
  }else if(y>=1995&&rand(seed,'picket-revival')<0.05)frontFence='vinyl-picket';
  if(frontFence!=='none')
    add('fence',0,frontZ-0.15,0,{type:frontFence,length:lotW-0.4,gate:1.1},
      frontFence);
  var rearFence='none';
  if(rand(seed,'chainlink')<(built<1945?0.5:0.62)){
    var cy=built>=1945?built+Math.floor(rand(seed,'chainlink-lag')*11)
      :1948+Math.floor(rand(seed,'chainlink-yr')*25);
    if(y>=cy)rearFence='chain-link';
    if(rearFence==='chain-link'&&rand(seed,'privacy-wood')<0.55){
      var wy=1972+Math.floor(rand(seed,'privacy-wood-yr')*31);
      if(y>=wy)rearFence='privacy-wood';
      if(rearFence==='privacy-wood'&&rand(seed,'privacy-vinyl')<0.4){
        var vy=1998+Math.floor(rand(seed,'privacy-vinyl-yr')*27);
        if(y>=vy)rearFence='vinyl-privacy';}}
  }else if(y>=1975&&rand(seed,'privacy-direct')<0.3){
    rearFence=(y>=2000&&rand(seed,'privacy-direct-vinyl')<0.45)
      ?'vinyl-privacy':'privacy-wood';}
  if(rearFence!=='none'){
    var sideLen=rear+houseD*0.4;
    add('fence',0,rearZ+0.15,0,{type:rearFence,length:lotW-0.4},rearFence);
    add('fence',-lotW/2+0.2,rearZ+sideLen/2,Math.PI/2,
      {type:rearFence,length:sideLen},rearFence);
    add('fence',lotW/2-0.2,rearZ+sideLen/2,Math.PI/2,
      {type:rearFence,length:sideLen},rearFence);
  }else if(y<1935&&has('splitrail',0.3)){
    add('fence',0,rearZ+0.15,0,{type:'split-rail',length:lotW-0.4},
      'split-rail');
  }
  /* --- front yard --- */
  if(has('hedge',y<1970?0.5:0.34))
    add('hedge',-houseW*0.22,houseD/2+0.95,0,{length:houseW*0.52});
  if(has('flowers',0.65)){
    add('flowerBed',-houseW*0.27,houseD/2+0.75,0,{w:houseW*0.42});
    if(has('flowers2',0.7))
      add('flowerBed',houseW*0.27,houseD/2+0.75,0,{w:houseW*0.42});}
  if(has('birdbath',(archetype==='queen-anne'||archetype==='foursquare')
      ?0.3:0.2))
    add('birdbath',-lotW/2+2.1,houseD/2+front*0.45,0,{});
  if(has('flag',y<1945?0.08:y<1970?0.18:0.22))
    add('flagpole',lotW/2-1.7,houseD/2+front*0.5,0,{side:side});
  /* --- garage / shed, rear-right --- */
  var garageKind=null;
  var attachedArch=(archetype==='ranch'||archetype==='split'||
    archetype==='modern');
  if(y>=built){
    if(attachedArch&&y>=1955&&has('attached',0.72))garageKind='attached-hint';
    else if(y<1925&&has('carriage',
      (archetype==='queen-anne'||archetype==='foursquare')?0.5:0.32))
      garageKind='carriage-house';
    else if(y>=1915&&has('detached',y<1945?0.38:y<1970?0.55:0.62))
      garageKind='detached';
    else if(y>=1925&&y<1960&&has('carriage-survive',0.18))
      garageKind='carriage-house'; /* old carriage house, auto inside */
  }
  if(garageKind==='attached-hint')
    add('garage',houseW/2+2.9,houseD/2-2.6,0,{kind:garageKind},garageKind);
  else if(garageKind)
    add('garage',lotW/2-3.6,rearZ+4.4,0,{kind:garageKind},garageKind);
  if(has('shed',garageKind?0.3:0.48)&&(y>=1920))
    add('shed',lotW/2-2.2,rearZ+1.9,0,{});
  /* --- patio / deck + grill, centre-rear --- */
  var patio=false;
  if(y>=1948&&has('patio',y<1970?0.5:y<1990?0.65:0.75)){
    patio=true;
    add('patioDeck',0,-(houseD/2+1.9),0,{w:Math.min(6,houseW*0.7)});}
  if(y>=1930&&has('grill',y<1952?0.35:y<1980?0.6:0.72))
    add('grill',patio?2.3:1.8,-(houseD/2+(patio?2.6:1.6)),
      rr(seed,'grillry',-0.5,0.5),{});
  if(y>=1948&&has('picnic',0.3))
    add('picnicTable',-lotW/2+3.4,-(houseD/2+rear*0.42),
      rr(seed,'picry',-0.4,0.4),{});
  /* --- pool / play / garden, rear-left --- */
  var pool=false;
  if(y>=1955&&has('pool',(lotW>=16?1.25:0.8)*
      (y<1970?0.09:y<1990?0.17:0.2))){
    pool=true;add('aboveGroundPool',-lotW/2+4.6,rearZ+4.6,0,{});}
  var tramp=false;
  if(y>=1965&&has('trampoline',y<1995?0.07:y<2010?0.3:0.27)){
    tramp=true;
    add('trampoline',pool?lotW/2-4.4:-lotW/2+3.6,rearZ+3.4,0,{});}
  if(y>=1950&&has('playset',tramp?0.28:0.46)){
    var pv=(y<1987||(y<1996&&rand(seed,'playtrans')<0.5))
      ?'steel-swing':'wood-fort';
    add('playset',pool?-lotW/2+3.2:-lotW/2+4.0,
      pool?-(houseD/2+rear*0.4):rearZ+4.2,rr(seed,'playry',-0.3,0.3),
      {variant:pv},pv);}
  var gardenP=y<1917?0.45:(y<=1918?0.65:y<1942?0.4:y<=1945?0.78
    :y<1966?0.3:y<1986?0.22:y<2006?0.18:0.24);
  if(has('garden',pool?gardenP*0.45:gardenP))
    add('vegetableGarden',pool?lotW/2-4.2:-lotW/2+4.3,
      pool?rearZ+2.6:-(houseD/2+rear*0.62),0,{});
  /* --- side strips + historic services --- */
  var clothP=y<1930?0.85:y<1950?0.8:y<1965?0.65:y<1985?0.4:y<2005?0.22:0.15;
  if(has('clothesline',clothP))
    add('clothesline',-lotW/2+2.6,-(houseD/2+rear*0.3),Math.PI/2,{});
  if(has('woodpile',y<1945?0.55:y<1970?0.3:0.28))
    add('woodpile',houseW/2+1.6,-houseD*0.18,Math.PI/2,{});
  if(has('doghouse',0.18))
    add('doghouse',lotW/2-1.6,-(houseD/2+rear*0.35),
      rr(seed,'dogry',-0.6,0.6),{});
  var outP=y<1900?0.8:y<1920?0.6:y<1935?0.35:y<1945?0.12:0;
  if(outP&&has('outhouse',outP))
    add('outhouse',-lotW/2+1.5,rearZ+1.6,rr(seed,'outry',-0.25,0.25),{});
  var cisP=y<1920?0.6:y<1940?0.35:y<1955?0.12:0.03;
  if(has('cistern',cisP))
    add('cisternPump',houseW/2+1.8,-(houseD/2+1.8),0,{});
  /* --- driveway side: hoop, RV, boat --- */
  if(y>=1955&&has('hoop',0.28))
    add('basketballHoop',lotW/2-2.0,houseD/2+2.2,0,{});
  var rvBoat=null;
  if(y>=1970&&has('rv',y<1990?0.07:0.1))rvBoat='rv';
  else if(y>=1960&&has('boat',y<1990?0.08:0.12))rvBoat='boatTrailer';
  if(rvBoat)add(rvBoat,lotW/2-2.1,-(houseD/2+rear*0.32),Math.PI/2,{});
  return {archetype:archetype,year:y,seed:seed,built:built,
    lot:{lotW:lotW,frontZ:frontZ,rearZ:rearZ,houseW:houseW,houseD:houseD},
    items:items};
}

var builders={
  fenceRun:fenceRun,hedge:hedge,flowerBed:flowerBed,
  vegetableGarden:vegetableGarden,clothesline:clothesline,
  shed:shed,garage:garage,playset:playset,trampoline:trampoline,
  aboveGroundPool:aboveGroundPool,patioDeck:patioDeck,grill:grill,
  doghouse:doghouse,birdbath:birdbath,flagpole:flagpole,
  basketballHoop:basketballHoop,picnicTable:picnicTable,
  woodpile:woodpile,outhouse:outhouse,cisternPump:cisternPump,
  rv:rv,boatTrailer:boatTrailer};
function buildItem(item,year,seed){
  var o={},k;
  for(k in item.params)o[k]=item.params[k];
  o.year=year;o.seed=String(seed)+':'+item.kind+':'+
    Math.round(item.x*10)+','+Math.round(item.z*10);
  var g;
  if(item.kind==='fence')g=fenceRun(o.type,o.length,o);
  else g=builders[item.kind](o);
  g.position.set(item.x,0,item.z);g.rotation.y=item.ry;
  return g;
}
function yardSet(archetype,year,seed,opts){
  var p=plan(archetype,year,seed,opts);
  var g=new THREE.Group();g.name='yard-'+archetype+'-'+year;
  g.userData={yardSet:true,archetype:archetype,year:year,seed:seed,
    manifest:p.items,lot:p.lot};
  p.items.forEach(function(item){g.add(buildItem(item,year,seed));});
  return g;
}

/* era gates, for integrator labels / museum copy */
var ERA_GATES=[
 ['picket/iron front fence','1850-1945, removed 1948-72, vinyl revival 1995+'],
 ['chain-link rear fence','1948-72 wave (residential-safe fabric 1930)'],
 ['wood privacy fence','1972+ succession, vinyl privacy 1998+'],
 ['victory garden','1917-18 war gardens, 1942-45 peak (~40% of US fresh veg)'],
 ['clothesline','T-post pre-1950, umbrella postwar, fades with dryers 1965+'],
 ['carriage house','pre-1925, detached garage 1915+, attached hint 1955+'],
 ['steel swing set','1950s-80s, wood fort late-1980s+, trampoline 1965 rare / 1995+ common'],
 ['above-ground pool','1947+ (Doughboy era), 52in walls late-1980s, inflatable ring 2005+'],
 ['grill','brazier/brick pre-1952, kettle 1952+, gas 1970s+, pellet 2005+'],
 ['patio/deck','concrete patio 1948+, wood deck 1970s+, composite 2000s+'],
 ['outhouse/cistern pump','norm pre-1920, fading 1920-45 with sewer/water'],
 ['RV/boat on trailer','trailer 1930s+, motorhome 1968+, side-yard storage 1970+'],
 ['basketball hoop','driveway pole postwar, portable base 1995+'],
 ['flag','48 stars to 1959, 50 from 1960; Canada maple leaf 1965+']];

var api={builders:builders,yardSet:yardSet,plan:plan,fenceRun:fenceRun,
  ERA_GATES:ERA_GATES,ARCH:ARCH};
global.PHTMYard=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
