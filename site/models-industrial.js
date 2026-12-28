/* Port Huron Time Machine — industrial models, category 7/10
   (the maintainer ranked 2026-12-24). Detailed era builders, THREE.Group each.
   Research: research-models-industrial.md (documented local timeline,
   confidence-labelled). GENERIC pieces only: no company logos, no
   company names, no text rendered anywhere in this file.
   Convention (matches heroes-models.js): Group at origin, ground y=0,
   +Z = principal front / water side where relevant, real-world metres.
   opts: {year=2026, seed=1, detail:'near'|'far', ...size overrides}.
   Era gates 1880-2026: a builder whose plant did not exist yet (or is
   gone) returns an EMPTY group with userData.absent=true + reason —
   integrator must check; never show future plant in a past era.
   Where a predecessor form existed (wood tanks, brick chimney, wood
   grain elevator) the predecessor is built instead of nothing.
   Dynamic hooks: userData.dynamic=[{type:'flame'|'smoke'|'beacon'|
   'steam', x,y,z, ...}] local coords; flare also userData.flame.
   Integrator animates glow/plume; this file builds no particles.
   detail:'far' = cluster/skyline LOD (fewer segments, no small parts).
   CC0/MIT asset intent (the maintainer law). Original procedural geometry. */
(function () {
'use strict';

/* ---------- deterministic seeding ---------- */
function hash32(s){var h=0x811c9dc5;for(var i=0;i<s.length;i++){
  h^=s.charCodeAt(i);h=Math.imul(h,0x01000193);}return h>>>0;}
function mix(h){h=Math.imul(h^(h>>>16),0x45d9f3b);
  h=Math.imul(h^(h>>>16),0x45d9f3b);return ((h^(h>>>16))>>>0)/4294967296;}
function rand(seed,salt){return mix(hash32(String(seed)+'|'+salt));}
function pick(seed,salt,arr){return arr[Math.floor(rand(seed,salt)*arr.length)%arr.length];}
function yearOf(o){return (o&&typeof o.year==='number')?o.year:2026;}
function seedOf(o){return (o&&o.seed!=null)?o.seed:1;}
function far(o){return !!(o&&o.detail==='far');}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}

/* ---------- materials (cached, shared) ---------- */
var MAT={};
function mat(c,rough,metal){
  var k=c+'|'+(rough==null?0.9:rough)+'|'+(metal||0);
  if(!MAT[k])MAT[k]=new THREE.MeshStandardMaterial({color:c,
    roughness:rough==null?0.9:rough,metalness:metal||0});
  return MAT[k];
}
var FLAME_MAT=null,BEACON_MAT=null;
function flameMat(){if(!FLAME_MAT)FLAME_MAT=new THREE.MeshStandardMaterial({
  color:0xffa028,emissive:0xff7000,emissiveIntensity:2.2,roughness:1});
  return FLAME_MAT;}
function beaconMat(){if(!BEACON_MAT)BEACON_MAT=new THREE.MeshStandardMaterial({
  color:0xff3020,emissive:0xcc1000,emissiveIntensity:1.6,roughness:0.6});
  return BEACON_MAT;}
var GLASS=null;
function glassMat(){if(!GLASS)GLASS=new THREE.MeshStandardMaterial({
  color:0x2c3e46,roughness:0.25,metalness:0.15});return GLASS;}

/* palette */
var C={
  tankWhite:0xd8dce0,tankGrey:0xb9c0c6,tankCream:0xe2dcc8,tankRust:0x9a6a52,
  steel:0x8a9298,steelDark:0x4a5054,galv:0xa8b0b4,pipeSilver:0xc2c8cc,
  pipeRust:0x8a5f46,brick:0x8a4f3a,brickDark:0x74402e,concrete:0xb4b0a4,
  concreteDark:0x8d8a80,wood:0x7a5c40,woodDark:0x5d4430,woodGrey:0x8a7a66,
  roofDark:0x3c4044,gravel:0x9a968c,dirt:0x8a7a5e,coal:0x222222,
  equip:0x6d767e,equipGreen:0x4c5c54,porcelain:0x7a4a3a,porcelainGrey:0x9aa0a4,
  copper:0x8a5a34,safety:0xc8a028,redBand:0xa83a2c,water:0x2e4a56,
  lumber:0xc8a878,lumberPale:0xdcc096,log:0x6e5238
};

/* ---------- primitives ---------- */
function add(g,geo,material,x,y,z,ry,rx,rz){
  var m=new THREE.Mesh(geo,material);
  m.position.set(x||0,y||0,z||0);
  if(ry)m.rotation.y=ry;if(rx)m.rotation.x=rx;if(rz)m.rotation.z=rz;
  m.castShadow=true;m.receiveShadow=true;g.add(m);return m;
}
function box(g,w,h,d,x,y,z,c,ry,rx,rz){
  return add(g,new THREE.BoxGeometry(w,h,d),mat(c),x,y,z,ry,rx,rz);}
function boxM(g,w,h,d,x,y,z,material,ry,rx,rz){
  return add(g,new THREE.BoxGeometry(w,h,d),material,x,y,z,ry,rx,rz);}
function cyl(g,rt,rb,h,seg,x,y,z,c,ry,rx,rz){
  return add(g,new THREE.CylinderGeometry(rt,rb,h,seg),mat(c),x,y,z,ry,rx,rz);}
function cone(g,r,h,seg,x,y,z,c,ry,rx,rz){
  return add(g,new THREE.ConeGeometry(r,h,seg),mat(c),x,y,z,ry,rx,rz);}
function sph(g,r,x,y,z,c,wseg,hseg){
  return add(g,new THREE.SphereGeometry(r,wseg||14,hseg||10),mat(c),x,y,z);}
/* beam/pipe between two points (square or round section) */
var _up=null,_dir=null,_mid=null,_q=null;
function beam(g,x1,y1,z1,x2,y2,z2,thick,c,round){
  if(!_up){_up=new THREE.Vector3(0,1,0);_dir=new THREE.Vector3();
    _mid=new THREE.Vector3();_q=new THREE.Quaternion();}
  _dir.set(x2-x1,y2-y1,z2-z1);var len=_dir.length();if(len<0.01)return null;
  var geo=round?new THREE.CylinderGeometry(thick,thick,len,8)
               :new THREE.BoxGeometry(thick,len,thick);
  var m=new THREE.Mesh(geo,mat(c,round?0.55:0.85,round?0.35:0.05));
  _mid.set((x1+x2)/2,(y1+y2)/2,(z1+z2)/2);m.position.copy(_mid);
  _q.setFromUnitVectors(_up,_dir.normalize());m.quaternion.copy(_q);
  m.castShadow=true;m.receiveShadow=true;g.add(m);return m;
}
function pipe(g,x1,y1,z1,x2,y2,z2,r,c){return beam(g,x1,y1,z1,x2,y2,z2,r,c||C.pipeSilver,true);}
/* gabled roof prism, ridge along X */
function gable(g,w,h,d,x,y,z,c,ry){
  var hw=w/2,hd=d/2;
  var v=[-hw,0,-hd, hw,0,-hd, hw,0,hd, -hw,0,hd, -hw,h,0, hw,h,0];
  var idx=[0,1,5, 0,5,4, 2,3,4, 2,4,5, 3,0,4, 1,2,5, 0,3,2, 0,2,1];
  var geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(v),3));
  geo.setIndex(idx);geo.computeVertexNormals();
  return add(g,geo,mat(c),x,y,z,ry);
}
/* window strip on a wall facing +Z (rotated ry), centre x,y,z */
function winStrip(g,w,h,x,y,z,ry,frameC){
  var s=new THREE.Group();s.position.set(x,y,z);s.rotation.y=ry||0;g.add(s);
  box(s,w+0.14,h+0.14,0.1,0,0,0,frameC||0xd8d2c2);
  add(s,new THREE.BoxGeometry(w,h,0.12),glassMat(),0,0,0.01);
  var n=Math.max(1,Math.round(w/1.4));
  for(var i=1;i<n;i++)box(s,0.06,h,0.14,-w/2+w*i/n,0,0.02,frameC||0xd8d2c2);
  return s;
}
function doorSlab(g,w,h,x,y,z,ry,c){
  var s=new THREE.Group();s.position.set(x,y,z);s.rotation.y=ry||0;g.add(s);
  box(s,w+0.16,h+0.1,0.12,0,0,0,0xd8d2c2);
  box(s,w,h,0.14,0,-0.02,0.01,c||C.steelDark);
  return s;
}
/* straight stair flight: base centre x,z, rises toward -Z local, then ry */
function stairs(g,x,y,z,height,ry,c,width){
  var s=new THREE.Group();s.position.set(x,y,z);s.rotation.y=ry||0;g.add(s);
  var w=width||0.9,n=Math.max(3,Math.round(height/0.42)),run=0.62;
  for(var i=0;i<n;i++)
    box(s,w,0.09,run+0.1,0,(i+0.5)*height/n,-i*run,c||C.galv);
  var topZ=-(n-1)*run;
  beam(s,-w/2,0.9,0.3,-w/2,height+0.9,topZ,0.045,C.galv);
  beam(s, w/2,0.9,0.3, w/2,height+0.9,topZ,0.045,C.galv);
  beam(s,-w/2,0,0.3,-w/2,height,topZ,0.07,c||C.galv);
  beam(s, w/2,0,0.3, w/2,height,topZ,0.07,c||C.galv);
  return {group:s,run:(n-1)*run,topZ:topZ};
}
/* caged ladder up a wall/tank, facing +Z */
function ladder(g,x,y0,y1,z,c,cage){
  var h=y1-y0,cy=(y0+y1)/2;
  box(g,0.06,h,0.06,x-0.22,cy,z,c||C.galv);
  box(g,0.06,h,0.06,x+0.22,cy,z,c||C.galv);
  var n=Math.max(2,Math.floor(h/0.34));
  for(var i=0;i<=n;i++)box(g,0.44,0.045,0.045,x,y0+h*i/n,z,c||C.galv);
  if(cage&&h>4){var rings=Math.floor(h/2.4);
    for(var j=1;j<=rings;j++){
      var t=add(g,new THREE.TorusGeometry(0.42,0.03,5,10,Math.PI),
        mat(C.galv),x,y0+h*j/(rings+0.5),z+0.05,0,Math.PI/2);
      t.rotation.z=0;}
    box(g,0.05,h*0.82,0.05,x,cy+0.4,z+0.47,C.galv);}
}
/* circular platform ring + railing around a column/tank at height y */
function platformRing(g,r,y,c,posts){
  cyl(g,r,r,0.14,20,0,y,0,c||C.steelDark);
  var n=posts||14;
  for(var i=0;i<n;i++){var a=i/n*Math.PI*2;
    cyl(g,0.03,0.03,1.0,5,Math.cos(a)*(r-0.05),y+0.55,Math.sin(a)*(r-0.05),C.galv);}
  var rail=add(g,new THREE.TorusGeometry(r-0.05,0.035,5,28),mat(C.galv),0,y+1.05,0);
  rail.rotation.x=Math.PI/2;
  var mid=add(g,new THREE.TorusGeometry(r-0.05,0.025,5,28),mat(C.galv),0,y+0.6,0);
  mid.rotation.x=Math.PI/2;
}
/* earthen/concrete containment berm rectangle, open top */
function berm(g,w,d,h,c){
  var t=1.1;
  box(g,w,h,t,0,h/2,-d/2+t/2,c||C.dirt);box(g,w,h,t,0,h/2,d/2-t/2,c||C.dirt);
  box(g,t,h,d,-w/2+t/2,h/2,0,c||C.dirt);box(g,t,h,d,w/2-t/2,h/2,0,c||C.dirt);
  box(g,w-1,0.12,d-1,0,0.06,0,C.gravel);
}
/* chain-link-ish fence rectangle (posts + top rail + translucent hint) */
function fence(g,w,d,h,spacing){
  var post=function(x,z){cyl(g,0.05,0.05,h,6,x,h/2,z,C.galv);};
  var sp=spacing||6,nx=Math.max(2,Math.round(w/sp)),nz=Math.max(2,Math.round(d/sp)),i;
  for(i=0;i<=nx;i++){post(-w/2+w*i/nx,-d/2);post(-w/2+w*i/nx,d/2);}
  for(i=1;i<nz;i++){post(-w/2,-d/2+d*i/nz);post(w/2,-d/2+d*i/nz);}
  box(g,w,0.05,0.05,0,h,-d/2,C.galv);box(g,w,0.05,0.05,0,h,d/2,C.galv);
  box(g,0.05,0.05,d,-w/2,h,0,C.galv);box(g,0.05,0.05,d,w/2,h,0,C.galv);
  box(g,w,h*0.92,0.03,0,h/2,-d/2,0x8a9298);box(g,w,h*0.92,0.03,0,h/2,d/2,0x8a9298);
  box(g,0.03,h*0.92,d,-w/2,h/2,0,0x8a9298);box(g,0.03,h*0.92,d,w/2,h/2,0,0x8a9298);
}
/* porcelain insulator stack (disc pile) */
function insulator(g,x,y,z,h,r,c){
  var n=Math.max(3,Math.round(h/0.34));
  cyl(g,r*0.45,r*0.45,h,8,x,y+h/2,z,c||C.porcelain);
  for(var i=0;i<n;i++)
    cyl(g,r,r*0.82,0.1,8,x,y+h*(i+0.5)/n,z,c||C.porcelain);
  cyl(g,r*0.5,r*0.5,0.16,8,x,y+h+0.06,z,C.galv);
}
/* lattice tower: 4 legs tapering baseW->topW, height h, at x,z */
function lattice(g,x,z,h,baseW,topW,c,levels){
  var s=new THREE.Group();s.position.set(x,0,z);g.add(s);
  var lv=levels||Math.max(2,Math.round(h/7)),i,j;
  function corner(k,t){var w=(baseW+(topW-baseW)*t)/2;
    return [(k===1||k===2)?w:-w,(k>=2)?w:-w];}
  for(j=0;j<4;j++){var a=corner(j,0),b=corner(j,1);
    beam(s,a[0],0,a[1],b[0],h,b[1],0.14,c||C.galv);}
  for(i=1;i<=lv;i++){var t=i/lv,y=h*t,w=(baseW+(topW-baseW)*t)/2;
    box(s,w*2,0.1,0.1,0,y,-w,c||C.galv);box(s,w*2,0.1,0.1,0,y,w,c||C.galv);
    box(s,0.1,0.1,w*2,-w,y,0,c||C.galv);box(s,0.1,0.1,w*2,w,y,0,c||C.galv);
    if(i<lv){var t2=(i+1)/lv,y2=h*t2,w2=(baseW+(topW-baseW)*t2)/2;
      beam(s,-w,y,-w,w2,y2,-w2,0.06,c||C.galv);
      beam(s,w,y,-w,-w2,y2,-w2,0.06,c||C.galv);
      beam(s,-w,y,w,w2,y2,w2,0.06,c||C.galv);
      beam(s,w,y,w,-w2,y2,w2,0.06,c||C.galv);}}
  return s;
}
function grp(name,year,meta){
  var g=new THREE.Group();g.name=name;
  g.userData=Object.assign({kind:name,year:year,dynamic:[]},meta||{});
  return g;
}
function absent(name,year,reason,from,to){
  var g=grp(name,year,{absent:true,reason:reason,
    eraGate:{from:from==null?null:from,to:to==null?null:to},
    footprint:{w:0,d:0},heightM:0});
  return g;
}
function beacon(g,x,y,z){
  sph(g,0.22,x,y,z,0xff3020,8,6).material=beaconMat();
  g.userData.dynamic.push({type:'beacon',x:x,y:y,z:z,color:0xff3020,
    periodS:1.6,radius:0.22});
}

/* ================= storage tanks =================
   1880 wood stave / riveted iron, small. 1900s riveted steel fixed
   cone roof. Floating roof >=1923 only (documented tech gate).
   opts: radius (default 9 = structures.json median), height (12),
   roof:'auto'|'fixed'|'floating'|'open', color. */
function storageTank(opts){
  opts=opts||{};var yr=yearOf(opts),seed=seedOf(opts),isFar=far(opts);
  var r=opts.radius||9,h=opts.height||12;
  var g=grp('storageTank',yr,{eraGate:{from:1880,to:2026},
    footprint:{w:r*2+2,d:r*2+5},heightM:h});
  var seg=isFar?16:28;
  if(yr<1900){ /* wood stave tank, iron hoops, shallow cone or open */
    r=Math.min(r,7);h=Math.min(h,8);
    cyl(g,r,r*1.02,h,seg,0,h/2,0,C.wood);
    var hoops=isFar?3:6;
    for(var i=0;i<hoops;i++){
      var t=add(g,new THREE.TorusGeometry(r+0.05,0.06,5,seg),mat(C.steelDark),
        0,h*(i+0.6)/(hoops+0.4),0);t.rotation.x=Math.PI/2;}
    if(opts.roof!=='open')cone(g,r*1.04,r*0.34,seg,0,h+r*0.17,0,C.woodDark);
    if(!isFar)ladder(g,0,0,h,r+0.25,C.woodDark,false);
    g.userData.variant='wood-stave';g.userData.heightM=h+r*0.34;
    return g;
  }
  var shell=opts.color||pick(seed,'tankC',
    [C.tankWhite,C.tankWhite,C.tankGrey,C.tankCream]);
  if(yr<1945&&rand(seed,'rust')<0.4)shell=C.tankRust;
  cyl(g,r,r,h,seg,0,h/2,0,shell);
  cyl(g,r+0.25,r+0.4,0.5,seg,0,0.25,0,C.concreteDark); /* ringwall */
  /* shell course seams */
  if(!isFar){var courses=Math.max(2,Math.round(h/2.4));
    for(var ci=1;ci<courses;ci++){
      var ring=add(g,new THREE.TorusGeometry(r+0.03,0.045,5,seg),
        mat(yr<1945?C.steelDark:C.galv),0,h*ci/courses,0);
      ring.rotation.x=Math.PI/2;}}
  var roof=opts.roof||'auto';
  if(roof==='auto')roof=(yr>=1923&&r>=7&&rand(seed,'float')<(yr>=1945?0.75:0.35))
    ?'floating':'fixed';
  if(roof==='floating'&&yr<1923)roof='fixed'; /* hard tech gate */
  if(roof==='floating'){
    var deckY=h-0.7-rand(seed,'deck')*1.6; /* deck rides below rim */
    cyl(g,r-0.35,r-0.35,0.35,seg,0,deckY,0,C.steel);
    var rim=add(g,new THREE.TorusGeometry(r-0.3,0.22,6,seg),mat(C.steelDark),
      0,deckY+0.15,0);rim.rotation.x=Math.PI/2;
    cyl(g,r+0.12,r+0.12,0.55,seg,0,h-0.2,0,C.steelDark); /* rim girder */
    if(!isFar){ /* roof legs, rolling ladder, foam chambers */
      for(var li=0;li<8;li++){var la=li/8*Math.PI*2;
        cyl(g,0.05,0.05,1.1,5,Math.cos(la)*(r-1.6),deckY+0.7,Math.sin(la)*(r-1.6),C.galv);}
      var lad=box(g,0.8,0.12,r*0.92,0,deckY+0.75,r*0.46,C.galv);
      lad.rotation.x=-0.16;
      for(var fi=0;fi<6;fi++){var fa=fi/6*Math.PI*2+0.4;
        box(g,0.7,0.8,0.45,Math.cos(fa)*(r+0.35),h-0.9,Math.sin(fa)*(r+0.35),
          C.steelDark,-fa);}
    }
    g.userData.variant='floating-roof';
  }else{
    cone(g,r*1.03,Math.max(1.2,r*0.22),seg,0,h+Math.max(0.6,r*0.11),0,
      yr<1930?C.roofDark:shell);
    cyl(g,0.45,0.55,0.9,10,0,h+Math.max(1.2,r*0.22)+0.3,0,C.steelDark);
    if(!isFar){ /* roof hatch + vent + gauge board */
      box(g,0.9,0.5,0.9,r*0.55,h+0.45,0,C.steelDark);
      box(g,0.5,h*0.8,0.12,0,h*0.45,r+0.12,C.steelDark);}
    g.userData.variant='fixed-cone-roof';
  }
  if(!isFar){
    /* spiral stair: stepped boxes winding up the shell */
    var stepsN=Math.round(h/0.55);
    for(var si=0;si<stepsN;si++){var sa=0.6+si/stepsN*Math.PI*1.5;
      box(g,1.0,0.09,0.62,Math.cos(sa)*(r+0.55),0.4+si*0.55,
        Math.sin(sa)*(r+0.55),C.galv,-sa);}
    /* inlet/outlet piping + valve wheel at base front */
    pipe(g,-1.2,0.7,r-0.5,-1.2,0.7,r+3.2,0.32,C.pipeRust);
    pipe(g,1.2,0.7,r-0.5,1.2,0.7,r+3.2,0.26,C.pipeSilver);
    cyl(g,0.4,0.4,0.9,10,-1.2,1.1,r+1.6,C.equipGreen);
    var wheel=add(g,new THREE.TorusGeometry(0.34,0.05,6,14),mat(C.redBand),
      -1.2,1.75,r+1.6);wheel.rotation.x=Math.PI/2;
    box(g,1.1,1.6,0.5,r*0.72,0.8,r*0.72,C.equip,Math.PI/4); /* mixer motor */
  }
  return g;
}

/* tank farm: bermed cluster. opts:{count, radius, height, layout}
   Era: 1880 small wood tanks; 1942+ spheres/bullets join the farm. */
function storageTankFarm(opts){
  opts=opts||{};var yr=yearOf(opts),seed=seedOf(opts),isFar=far(opts);
  var count=opts.count||(yr<1900?4:yr<1942?6:9);
  var r=opts.radius||(yr<1900?5:9),h=opts.height||(yr<1900?6:12);
  var cols=Math.ceil(Math.sqrt(count)),rows=Math.ceil(count/cols);
  var pitch=r*2+7,W=cols*pitch+6,D=rows*pitch+6;
  var g=grp('storageTankFarm',yr,{eraGate:{from:1880,to:2026},
    footprint:{w:W,d:D},heightM:h+2});
  berm(g,W,D,yr<1920?1.0:1.5,yr<1920?C.dirt:C.concreteDark);
  var placed=0;
  for(var row=0;row<rows&&placed<count;row++)
    for(var col=0;col<cols&&placed<count;col++,placed++){
      var t=storageTank({year:yr,seed:seed*100+placed,detail:opts.detail,
        radius:r*(0.82+rand(seed,'tr'+placed)*0.36),
        height:h*(0.85+rand(seed,'th'+placed)*0.3),
        roof:opts.roof});
      t.position.set(-W/2+pitch*(col+0.5)+3,0.12,-D/2+pitch*(row+0.5)+3);
      g.add(t);
    }
  if(yr>=1942&&!isFar){ /* pressure storage row along the back */
    var sp=sphereTank({year:yr,seed:seed+7,detail:opts.detail,radius:6});
    sp.position.set(-W/2+10,0,-D/2-11);g.add(sp);
    var sp2=sphereTank({year:yr,seed:seed+8,detail:opts.detail,radius:5});
    sp2.position.set(-W/2+26,0,-D/2-11);g.add(sp2);
    for(var bi=0;bi<3;bi++){
      var bu=bulletTank({year:yr,seed:seed+20+bi,detail:opts.detail});
      bu.position.set(W/2-24+bi*0,0,-D/2-11+bi*7);bu.rotation.y=Math.PI/2;
      g.add(bu);}
    g.userData.footprint.d=D+22;
  }
  if(!isFar){ /* manifold pipe run + pump house */
    pipe(g,-W/2+4,0.8,D/2-2.2,W/2-4,0.8,D/2-2.2,0.3,C.pipeRust);
    pipe(g,-W/2+4,1.5,D/2-2.2,W/2-4,1.5,D/2-2.2,0.22,C.pipeSilver);
    for(var vi=0;vi<cols;vi++)
      cyl(g,0.32,0.32,1.0,8,-W/2+pitch*(vi+0.5)+3,1.1,D/2-2.2,C.equipGreen);
    box(g,7,3.6,5,W/2-6,1.8,D/2+5,yr<1945?C.brick:C.concrete);
    gable(g,7.6,1.6,5.6,W/2-6,3.6,D/2+5,C.roofDark);
    doorSlab(g,1.1,2.2,W/2-8,1.1,D/2+7.55,0);
    winStrip(g,3.4,1.1,W/2-4.6,2.2,D/2+7.55,0);
  }
  return g;
}

/* spherical pressure vessel. Absent before 1923 (documented first
   field-erected sphere). Riveted to c.1941, welded after. */
function sphereTank(opts){
  opts=opts||{};var yr=yearOf(opts),seed=seedOf(opts),isFar=far(opts);
  if(yr<1923)return absent('sphereTank',yr,
    'spherical pressure vessels begin 1923',1923,2026);
  var r=opts.radius||7,legH=opts.legHeight||r*0.85;
  var cy=legH+r*0.72;
  var g=grp('sphereTank',yr,{eraGate:{from:1923,to:2026},
    footprint:{w:r*2.7,d:r*2.2},heightM:cy+r+1.4,
    variant:yr<1942?'riveted':'welded'});
  var shell=opts.color||pick(seed,'sphC',[C.tankWhite,C.tankGrey,C.tankCream]);
  sph(g,r,0,cy,0,shell,isFar?16:24,isFar?12:16);
  var legs=isFar?6:10;
  for(var i=0;i<legs;i++){var a=i/legs*Math.PI*2;
    var lx=Math.cos(a)*r*0.78,lz=Math.sin(a)*r*0.78;
    cyl(g,0.34,0.4,legH+1.6,8,lx,(legH+1.6)/2,lz,C.steel);
    box(g,1.5,0.9,1.5,lx,0.45,lz,C.concrete);
    if(!isFar){var a2=(i+1)/legs*Math.PI*2;
      beam(g,lx,legH*0.45,lz,Math.cos(a2)*r*0.78,legH*0.45,
        Math.sin(a2)*r*0.78,0.09,C.galv);}}
  /* equator stiffening ring + plate seams */
  var eq=add(g,new THREE.TorusGeometry(r+0.04,0.09,6,isFar?20:32),
    mat(C.steelDark),0,cy,0);eq.rotation.x=Math.PI/2;
  if(!isFar){for(var si=-1;si<=1;si+=2){
    var seam=add(g,new THREE.TorusGeometry(
      Math.sqrt(r*r-(r*0.55)*(r*0.55))+0.03,0.05,5,28),mat(C.galv),
      0,cy+si*r*0.55,0);seam.rotation.x=Math.PI/2;}}
  cyl(g,0.5,0.65,1.1,10,0,cy+r+0.4,0,C.steelDark); /* top nozzle */
  pipe(g,0,cy+r+0.9,0,0,cy+r+2.0,0,0.16,C.pipeSilver);
  if(!isFar){
    platformRing(g,r*0.42,cy+r*0.88,C.steelDark,10);
    /* spiral stair to equator, then ladder to top platform */
    var n=Math.round(cy/0.55);
    for(var qi=0;qi<n;qi++){var qa=0.4+qi/n*Math.PI*1.3;
      box(g,0.95,0.09,0.6,Math.cos(qa)*(r*0.92+0.5),0.4+qi*0.55,
        Math.sin(qa)*(r*0.92+0.5),C.galv,-qa);}
    ladder(g,r*0.55,cy,cy+r*0.9,r*0.62,C.galv,true);
    pipe(g,0,cy-r+0.4,0,0,0.7,0,0.3,C.pipeRust); /* bottom outlet */
    pipe(g,0,0.7,0,r+3.4,0.7,0,0.3,C.pipeRust);
    cyl(g,0.42,0.42,1.0,10,r*0.5,1.1,0,C.equipGreen);
    box(g,1.6,0.14,0.5,0,cy-1.2,r*0.94,C.safety); /* level gauge board */
  }
  return g;
}

/* horizontal bullet pressure vessel on saddles. Gate 1920 (labelled
   estimate: LPG bullets spread 1920s-30s, no local date verified). */
function bulletTank(opts){
  opts=opts||{};var yr=yearOf(opts),seed=seedOf(opts),isFar=far(opts);
  if(yr<1920)return absent('bulletTank',yr,
    'shop-built pressure bullets are a 1920s+ form (estimate)',1920,2026);
  var r=opts.radius||2.1,len=opts.length||16;
  var cy=r+1.15;
  var g=grp('bulletTank',yr,{eraGate:{from:1920,to:2026},
    footprint:{w:len+r*2,d:r*2.4},heightM:cy+r+0.9});
  var shell=opts.color||pick(seed,'bulC',[C.tankWhite,C.tankGrey,C.tankCream]);
  var body=cyl(g,r,r,len,isFar?14:20,0,cy,0,shell,0,0,Math.PI/2);
  var capL=sph(g,r,-len/2,cy,0,shell,isFar?12:18,isFar?9:12);capL.scale.x=0.55;
  var capR=sph(g,r, len/2,cy,0,shell,isFar?12:18,isFar?9:12);capR.scale.x=0.55;
  [-len*0.32,len*0.32].forEach(function(x){
    box(g,1.1,cy-r*0.35,r*1.7,x,(cy-r*0.35)/2,0,C.concrete);
    box(g,1.5,0.5,r*2.0,x,0.25,0,C.concreteDark);});
  if(!isFar){
    for(var i=-2;i<=2;i++){ /* shell seams */
      var seam=add(g,new THREE.TorusGeometry(r+0.03,0.05,5,20),mat(C.galv),
        i*len/5.2,cy,0);seam.rotation.y=Math.PI/2;}
    cyl(g,0.4,0.5,0.8,10,-len*0.3,cy+r+0.25,0,C.steelDark);
    cyl(g,0.3,0.38,0.7,10,len*0.28,cy+r+0.2,0,C.steelDark);
    pipe(g,len*0.28,cy+r+0.5,0,len*0.28,cy+r+1.7,0,0.13,C.pipeSilver);
    box(g,len*0.5,0.12,0.9,0,cy+r+0.12,0,C.steelDark); /* top walkway */
    ladder(g,-len/2-r*0.4,0,cy+r*0.7,0,C.galv,true);
    pipe(g,0,cy-r+0.3,0,0,0.6,0,0.24,C.pipeRust);
    pipe(g,0,0.6,0,0,0.6,r+2.6,0.24,C.pipeRust);
    cyl(g,0.36,0.36,0.9,10,0,1.0,r+1.3,C.equipGreen);
  }
  return g;
}

/* ================= refinery / chemical plant =================
   Distillation / fractionator column with platform rings, skirt,
   overhead line. opts:{height,radius} */
function distillationColumn(opts){
  opts=opts||{};var yr=yearOf(opts),seed=seedOf(opts),isFar=far(opts);
  if(yr<1900)return absent('distillationColumn',yr,
    'tall fractionating columns are a 1900s+ refinery form',1900,2026);
  var h=opts.height||(yr<1942?26:yr<1970?38:46);
  var r=opts.radius||clamp(h*0.055,1.1,2.8);
  var g=grp('distillationColumn',yr,{eraGate:{from:1900,to:2026},
    footprint:{w:r*6.2,d:r*4.4},heightM:h+3});
  var shell=pick(seed,'colC',[C.pipeSilver,C.tankGrey,C.galv]);
  cyl(g,r*1.25,r*1.4,3.2,16,0,1.6,0,C.concreteDark); /* skirt */
  cyl(g,r,r*1.08,h,isFar?12:18,0,3.2+h/2,0,shell);
  var dome=sph(g,r,0,3.2+h,0,shell,isFar?12:18,8);dome.scale.y=0.55;
  pipe(g,0,3.2+h+r*0.4,0,0,3.2+h+2.6,0,r*0.34,C.pipeSilver);
  pipe(g,0,3.2+h+2.6,0,r*3.4,3.2+h+2.6,0,r*0.34,C.pipeSilver); /* overhead */
  pipe(g,r*3.4,3.2+h+2.6,0,r*3.4,1.2,0,r*0.3,C.pipeSilver);
  if(!isFar){
    var levels=Math.max(2,Math.floor(h/9));
    for(var i=1;i<=levels;i++)platformRing(g,r+1.05,3.2+h*i/(levels+0.4),
      C.steelDark,12);
    ladder(g,0,0,3.2+h*0.92,r+0.55,C.galv,true);
    /* side draw nozzles + small exchanger drums at base */
    for(var di=0;di<3;di++){
      var dy=6+di*h*0.26;
      pipe(g,-r,dy,0,-r-2.2,dy,0,0.22,C.pipeRust);
      cyl(g,0.85,0.85,3.4,12,-r-2.6,1.5,(di-1)*2.6,C.tankGrey,0,0,Math.PI/2);
      box(g,0.7,1.0,1.4,-r-3.6,0.5,(di-1)*2.6,C.concrete);
      box(g,0.7,1.0,1.4,-r-1.6,0.5,(di-1)*2.6,C.concrete);}
    /* reboiler / fired heater hint is separate; feed line in */
    pipe(g,r+4.5,1.0,1.8,r*0.6,4.4,0.6,0.3,C.pipeRust);
    box(g,0.14,h*0.7,0.5,r+0.12,3.2+h*0.4,0,C.safety); /* level bridle */
  }
  if(h>=34)beacon(g,0,3.2+h+2.2,0);
  return g;
}

/* elevated pipe rack: bent frames + 2-3 pipe levels.
   opts:{length, height, levels} runs along X. */
function pipeRack(opts){
  opts=opts||{};var yr=yearOf(opts),seed=seedOf(opts),isFar=far(opts);
  if(yr<1900)return absent('pipeRack',yr,
    'elevated pipe racks are a 1900s+ plant form',1900,2026);
  var len=opts.length||48,h=opts.height||(yr<1945?5.5:7.5);
  var levels=opts.levels||(yr<1945?1:2);
  var g=grp('pipeRack',yr,{eraGate:{from:1900,to:2026},
    footprint:{w:len,d:5.4},heightM:h+levels*1.6});
  var bays=Math.max(2,Math.round(len/8));
  for(var i=0;i<=bays;i++){var x=-len/2+len*i/bays;
    box(g,0.42,h,0.42,x,h/2,-2.1,C.galv);
    box(g,0.42,h,0.42,x,h/2, 2.1,C.galv);
    box(g,0.36,0.42,4.9,x,h,0,C.galv);
    if(levels>1)box(g,0.32,0.36,4.9,x,h+1.55,0,C.galv);
    box(g,1.1,0.6,1.1,x,0.3,-2.1,C.concrete);
    box(g,1.1,0.6,1.1,x,0.3, 2.1,C.concrete);
    if(!isFar&&i<bays){var x2=-len/2+len*(i+1)/bays;
      beam(g,x,0.6,-2.1,x2,h-0.4,-2.1,0.09,C.galv);
      beam(g,x,0.6, 2.1,x2,h-0.4, 2.1,0.09,C.galv);}}
  var pipeCols=[C.pipeSilver,C.pipeRust,C.galv,C.equipGreen];
  for(var lv=0;lv<levels;lv++){
    var py=h+0.55+lv*1.55,n=isFar?3:5;
    for(var pi=0;pi<n;pi++){
      var pz=-1.7+pi*(3.4/Math.max(1,n-1));
      var pr=0.2+rand(seed,'pr'+lv+pi)*0.22;
      pipe(g,-len/2-1.5,py,pz,len/2+1.5,py,pz,pr,
        pipeCols[Math.floor(rand(seed,'pc'+lv+pi)*pipeCols.length)]);}}
  if(!isFar){ /* cable tray + walkway one side */
    box(g,len,0.1,0.8,0,h+0.28,2.55,C.steelDark);
    box(g,len,0.28,0.55,0,h+levels*1.55+0.5,-2.3,C.steelDark);}
  return g;
}

/* flare stack with flame-glow metadata. Gate 1930 generic (estimate);
   61 m documented at the 1942 Sarnia rubber plant.
   opts:{height, flame:0..1 intensity (0=pilot), derrick:bool}
   userData.flame={x,y,z,radius,intensity,color,flickerHz,pilot}
   userData.dynamic gets flame + beacon entries for the integrator. */
function flareStack(opts){
  opts=opts||{};var yr=yearOf(opts),seed=seedOf(opts),isFar=far(opts);
  if(yr<1930)return absent('flareStack',yr,
    'elevated refinery flares are a 1930s+ form here (estimate)',1930,2026);
  var h=opts.height||(yr<1942?34:61);
  var intensity=(opts.flame==null)?0.75:clamp(opts.flame,0,1);
  var g=grp('flareStack',yr,{eraGate:{from:1930,to:2026},
    footprint:{w:h*0.55,d:h*0.55},heightM:h+4});
  var rB=clamp(h*0.022,0.55,1.5);
  cyl(g,rB*0.62,rB,h,14,0,h/2,0,C.steel);
  cyl(g,rB*0.85,rB*0.72,2.6,14,0,h+1.2,0,C.steelDark); /* tip */
  cyl(g,rB*2.0,rB*2.3,1.2,14,0,0.6,0,C.concrete);
  if(opts.derrick!==false&&h>=40){ /* guyed derrick lattice */
    lattice(g,0,0,h*0.92,h*0.30,3.2,C.galv,isFar?4:7);
  }else if(!isFar){ /* guy wires */
    for(var gi=0;gi<3;gi++){var ga=gi/3*Math.PI*2+0.5;
      beam(g,0,h*0.82,0,Math.cos(ga)*h*0.34,0,Math.sin(ga)*h*0.34,
        0.045,C.steelDark);
      box(g,1.6,0.8,1.6,Math.cos(ga)*h*0.34,0.4,Math.sin(ga)*h*0.34,C.concrete);}}
  if(!isFar){
    ladder(g,0,0,h*0.96,rB+0.75,C.galv,true);
    platformRing(g,rB+1.15,h*0.55,C.steelDark,10);
    pipe(g,-h*0.3,0.8,0,-rB,2.2,0,0.34,C.pipeRust); /* flare header */
    cyl(g,1.15,1.15,4.6,14,-h*0.3-2.4,2.3,0,C.tankGrey); /* KO drum */
    box(g,2.0,0.6,2.0,-h*0.3-2.4,0.3,0,C.concrete);
    pipe(g,-h*0.3-2.4,4.8,0,-h*0.3,1.4,0,0.26,C.pipeSilver);
  }
  /* flame: small emissive cone in-model + full glow metadata.
     Pilot-only (intensity 0) still shows a pilot nub. */
  var flameH=1.2+intensity*5.2,flameR=0.55+intensity*1.25;
  var flame=cone(g,flameR,flameH,12,0,h+2.4+flameH/2,0,0xffa028);
  flame.material=flameMat();flame.castShadow=false;
  var core=cone(g,flameR*0.52,flameH*0.62,10,0,h+2.4+flameH*0.31,0,0xffd070);
  core.material=flameMat();core.castShadow=false;
  g.userData.flame={x:0,y:h+2.4+flameH*0.55,z:0,radius:flameR*2.6,
    intensity:intensity,pilot:intensity<=0.02,color:0xff8a20,
    coreColor:0xffd070,flickerHz:7,lightRange:60+intensity*140,
    note:'integrator: sprite/point-light at x,y,z; scale by intensity; '+
         'visible far at night, heat shimmer optional'};
  g.userData.dynamic.push({type:'flame',x:0,y:h+2.4+flameH*0.55,z:0,
    radius:flameR*2.6,intensity:intensity,color:0xff8a20,flickerHz:7});
  beacon(g,0,h*0.62,rB+1.3);
  return g;
}

/* refinery process unit: columns + heater + exchangers + pipe rack
   spine + flare (1942+). 1880 = batch still house predecessor.
   opts:{scale} */
function refineryProcessUnit(opts){
  opts=opts||{};var yr=yearOf(opts),seed=seedOf(opts),isFar=far(opts);
  var g=grp('refineryProcessUnit',yr,{eraGate:{from:1880,to:2026}});
  if(yr<1900){ /* kerosene-era batch still house */
    box(g,26,8,14,0,4,0,C.brick);
    gable(g,27,4.2,15,0,8,0,C.roofDark);
    for(var wi=0;wi<5;wi++)winStrip(g,2.2,3.0,-10+wi*5,4.6,7.06,0);
    doorSlab(g,2.6,3.6,0,1.8,7.06,0,C.woodDark);
    var ch=chimney({year:yr,seed:seed,height:30,radius:1.5,detail:opts.detail});
    ch.position.set(16,0,-4);g.add(ch);
    for(var ti=0;ti<3;ti++){
      var tk=storageTank({year:yr,seed:seed+ti,radius:4.6,height:6,
        detail:opts.detail});
      tk.position.set(-19+ti*0,0,-11+ti*11);tk.position.x=-19;g.add(tk);}
    for(var si=0;si<2;si++){ /* horizontal stills on brick saddles */
      cyl(g,1.7,1.7,7,14,7,2.4,10+si*5.5,C.steelDark,0,0,Math.PI/2);
      box(g,5.5,1.4,2.6,7,0.7,10+si*5.5,C.brickDark);}
    berm(g,52,34,0.9,C.dirt);
    g.userData.footprint={w:52,d:34};g.userData.heightM=30;
    g.userData.variant='batch-still-house';
    return g;
  }
  var cols=yr<1942?2:yr<1970?3:4;
  var rack=pipeRack({year:yr,seed:seed,length:64,detail:opts.detail});
  rack.position.set(0,0,10);g.add(rack);
  for(var ci=0;ci<cols;ci++){
    var col=distillationColumn({year:yr,seed:seed+ci*3,detail:opts.detail,
      height:(yr<1942?24:yr<1970?34:42)*(0.82+rand(seed,'ch'+ci)*0.4)});
    col.position.set(-24+ci*16,0,-4-(ci%2)*7);g.add(col);
    pipe(g,-24+ci*16,6.5,8.2,-24+ci*16,6.5,-2,0.26,C.pipeSilver);}
  /* fired heater: refractory box + stack + tube hints */
  var hx=26;
  box(g,11,15,9,hx,7.5,-6,yr<1945?C.brick:C.concreteDark);
  box(g,11.6,1.0,9.6,hx,15.4,-6,C.steelDark);
  cyl(g,1.15,1.45,13,14,hx,22,-6,C.steel);
  if(!isFar){for(var fi=0;fi<4;fi++)
      box(g,1.5,2.6,0.3,hx-3.9+fi*2.6,2.0,-1.35,C.steelDark);
    pipe(g,hx-5.5,11,-6,-24+ (cols-1)*16,11,-6,0.4,C.pipeRust);
    g.userData.dynamic.push({type:'smoke',x:hx,y:29,z:-6,
      rate:0.35,color:0x9aa0a4,riseM:26});}
  /* air-cooler bank + exchanger row + pump row along the rack */
  if(!isFar){
    for(var ai=0;ai<4;ai++){
      box(g,6.4,0.5,4.2,-18+ai*9,8.6,17,C.galv,0,0.32);
      box(g,0.4,8.4,0.4,-20.6+ai*9,4.2,15.4,C.galv);
      box(g,0.4,8.4,0.4,-15.4+ai*9,4.2,15.4,C.galv);
      cyl(g,1.5,1.5,0.5,14,-18+ai*9,9.6,17,C.steelDark);}
    for(var pi2=0;pi2<6;pi2++){
      box(g,2.4,1.3,1.5,-25+pi2*8.4,0.85,4.6,C.equipGreen);
      cyl(g,0.55,0.55,1.7,10,-24+pi2*8.4,0.95,4.6,C.steel,0,0,Math.PI/2);
      box(g,3.0,0.4,2.1,-25+pi2*8.4,0.2,4.6,C.concrete);}
    box(g,10,4.2,6,24,2.1,15,yr<1945?C.brick:C.concrete); /* control house */
    gable(g,10.6,1.5,6.6,24,4.2,15,C.roofDark);
    winStrip(g,7.5,1.4,24,2.7,18.06,0);
    doorSlab(g,1.1,2.3,20.6,1.15,18.06,0);
  }
  box(g,74,0.22,44,0,0.11,2,C.gravel);
  if(yr>=1930){
    var fl=flareStack({year:yr,seed:seed+9,detail:opts.detail,
      height:yr<1942?36:52,flame:0.65});
    fl.position.set(-38,0,-16);g.add(fl);
    g.userData.flame=fl.userData.flame;
    g.userData.flame.x-=38;g.userData.flame.z-=16;
    g.userData.dynamic.push(Object.assign({},fl.userData.dynamic[0],
      {x:-38,z:-16}));
  }
  g.userData.footprint={w:96,d:50};
  g.userData.heightM=yr<1942?38:yr<1970?48:56;
  g.userData.variant=yr<1942?'early-cracking':yr<1970?'postwar':'modern';
  return g;
}

/* Chemical Valley skyline piece (generic, no names/logos).
   A riverfront cluster ~260 m wide meant to be tiled along the
   Sarnia shore / seen across the river. Era massing:
   <1942 low early refinery; 1942-52 rubber-plant brick+spheres+flare;
   1953+ full skyline; 1970+ cooling towers + taller columns. */
function chemicalValleySkyline(opts){
  opts=opts||{};var yr=yearOf(opts),seed=seedOf(opts),isFar=far(opts);
  var W=opts.width||260;
  var g=grp('chemicalValleySkyline',yr,{eraGate:{from:1880,to:2026},
    footprint:{w:W+12,d:150},heightM:yr<1942?34:yr<1970?64:78});
  var det='far'; /* cluster tile: sub-pieces always far LOD; near adds rack/windows */
  function place(builder,x,z,ry){
    if(builder.userData.absent)return builder;
    builder.position.set(x,0,z);if(ry)builder.rotation.y=ry;g.add(builder);
    (builder.userData.dynamic||[]).forEach(function(d){
      g.userData.dynamic.push(Object.assign({},d,{x:d.x+x,z:d.z+z}));});
    return builder;
  }
  /* front row: tank farm along the water (+Z) */
  place(storageTankFarm({year:yr,seed:seed+1,detail:det,
    count:yr<1900?4:8,radius:yr<1900?5:10,height:yr<1900?6:13}),
    -W*0.30,34);
  place(storageTankFarm({year:yr,seed:seed+2,detail:det,
    count:yr<1900?4:6,radius:yr<1900?5:8.5,height:yr<1900?6:12}),
    W*0.32,38);
  if(yr<1942){
    place(refineryProcessUnit({year:yr,seed:seed+3,detail:det}),0,-16);
    place(chimney({year:yr,seed:seed+4,height:38,radius:1.9,detail:det}),
      -W*0.42,-24);
    place(chimney({year:yr,seed:seed+5,height:32,radius:1.6,detail:det}),
      W*0.44,-20);
    box(g,44,11,18,W*0.08,5.5,-38,yr<1900?C.woodDark:C.brick);
    gable(g,45,4.5,19,W*0.08,11,-38,C.roofDark);
    g.userData.variant='early-refinery-riverfront';
    return g;
  }
  /* mid row: spheres + bullets (the 1942+ signature) */
  var nSph=yr<1953?4:6;
  for(var si=0;si<nSph;si++)
    place(sphereTank({year:yr,seed:seed+10+si,detail:det,
      radius:6.4+rand(seed,'sr'+si)*2.2}),-W*0.40+si*(W*0.15),2);
  for(var bi=0;bi<4;bi++)
    place(bulletTank({year:yr,seed:seed+30+bi,detail:det}),
      W*0.18+bi*13,-8,Math.PI/2);
  /* back row: process units, brick plant blocks, powerhouse chimneys */
  place(refineryProcessUnit({year:yr,seed:seed+40,detail:det}),-W*0.24,-34);
  place(refineryProcessUnit({year:yr,seed:seed+41,detail:det}),W*0.26,-36);
  for(var pi=0;pi<3;pi++){ /* red-brick process buildings */
    var bx=-W*0.02+pi*W*0.13,bh=13+rand(seed,'bh'+pi)*7;
    box(g,30,bh,17,bx,bh/2,-30,C.brick);
    box(g,30.8,0.9,17.8,bx,bh+0.4,-30,C.concreteDark);
    if(!isFar)for(var fl2=0;fl2<Math.floor(bh/4);fl2++)
      winStrip(g,26,1.7,bx,2.6+fl2*4,-21.4,0,0xe2dcc8);}
  var nCh=yr<1953?4:3; /* powerhouse chimney row */
  for(var ci=0;ci<nCh;ci++)
    place(chimney({year:yr,seed:seed+50+ci,detail:det,
      height:52+rand(seed,'chh'+ci)*16,radius:2.2}),
      -W*0.46+ci*15,-44);
  place(flareStack({year:yr,seed:seed+60,detail:det,height:61,flame:0.8}),
    W*0.02,-14);
  if(yr>=1953)
    place(flareStack({year:yr,seed:seed+61,detail:det,height:70,flame:0.55}),
      W*0.44,-30);
  if(yr>=1970){ /* cooling towers + tall stack */
    place(coolingTower({year:yr,seed:seed+70,detail:det}),-W*0.44,-6);
    place(coolingTower({year:yr,seed:seed+71,detail:det}),W*0.46,6);
    place(chimney({year:yr,seed:seed+72,detail:det,height:110,radius:3.4}),
      W*0.12,-48);
  }
  if(!isFar)place(pipeRack({year:yr,seed:seed+80,length:W*0.8,detail:det}),
    0,18);
  g.userData.variant=yr<1953?'wartime-rubber-plant':
    yr<1970?'golden-age-chemical-valley':'modern-chemical-valley';
  return g;
}

/* hyperboloid-ish cooling tower (lathe profile, generic) */
function coolingTower(opts){
  opts=opts||{};var yr=yearOf(opts),isFar=far(opts);
  if(yr<1950)return absent('coolingTower',yr,
    'large natural-draft cooling towers are post-1950 here',1950,2026);
  var h=opts.height||42,rB=opts.radius||17;
  var g=grp('coolingTower',yr,{eraGate:{from:1950,to:2026},
    footprint:{w:rB*2.2,d:rB*2.2},heightM:h});
  var pts=[],N=isFar?8:14;
  for(var i=0;i<=N;i++){var t=i/N;
    var r=rB*(1.0-0.34*Math.sin(Math.min(1,t*1.25)*Math.PI*0.62)
      +0.10*Math.pow(Math.max(0,t-0.78)/0.22,2));
    pts.push(new THREE.Vector2(Math.max(3,r),4+t*(h-4)));}
  var geo=new THREE.LatheGeometry(pts,isFar?18:28);
  var shell=add(g,geo,mat(C.concrete),0,0,0);
  shell.material=mat(C.concrete);
  cyl(g,rB*0.98,rB*1.02,1.4,isFar?18:28,0,0.7,0,C.concreteDark);
  if(!isFar){ /* inlet columns ring */
    for(var ci=0;ci<16;ci++){var a=ci/16*Math.PI*2;
      beam(g,Math.cos(a)*rB*0.99,1.2,Math.sin(a)*rB*0.99,
        Math.cos(a+0.19)*rB*0.93,4.6,Math.sin(a+0.19)*rB*0.93,0.32,C.concrete);}
    cyl(g,rB*0.72,rB*0.72,0.4,24,0,4.4,0,C.water);}
  g.userData.dynamic.push({type:'steam',x:0,y:h+2,z:0,rate:0.8,
    color:0xe8ecee,riseM:34});
  return g;
}

/* ================= chimney =================
   Brick tapered stack pre-1930; brick->concrete 1930-1960 seeded;
   concrete slipform + aviation bands + beacon 1960+.
   opts:{height (45 = current placeholder), radius, material:'auto'|
   'brick'|'concrete'|'steel'} */
function chimney(opts){
  opts=opts||{};var yr=yearOf(opts),seed=seedOf(opts),isFar=far(opts);
  var h=opts.height||45,r=opts.radius||2.5;
  var material=opts.material||'auto';
  if(material==='auto'){
    if(yr<1930)material='brick';
    else if(yr<1960)material=rand(seed,'chimMat')<(yr-1930)/30?'concrete':'brick';
    else material='concrete';
    if(opts.steel)material='steel';
  }
  var g=grp('chimney',yr,{eraGate:{from:1880,to:2026},
    footprint:{w:r*3.4,d:r*3.4},heightM:h,variant:material});
  var seg=isFar?12:18;
  if(material==='brick'){
    cyl(g,r*0.62,r,h,seg,0,h/2,0,pick(seed,'brickC',[C.brick,C.brickDark,0x96604a]));
    cyl(g,r*1.25,r*1.45,2.6,seg,0,1.3,0,C.brickDark); /* plinth */
    cyl(g,r*0.78,r*0.66,1.5,seg,0,h-0.6,0,C.brickDark); /* corbelled cap */
    cyl(g,r*0.58,r*0.58,0.5,seg,0,h+0.25,0,C.steelDark);
    if(!isFar){ /* banding rings + lightning rod + ladder */
      for(var bi=1;bi<=3;bi++){
        var t=add(g,new THREE.TorusGeometry(
          r*(1-0.38*bi/4)+0.05,0.09,5,seg),mat(C.steelDark),
          0,h*bi/4,0);t.rotation.x=Math.PI/2;}
      cyl(g,0.035,0.035,2.6,5,r*0.4,h+1.4,0,C.galv);
      ladder(g,0,0,h*0.94,r*0.92,C.steelDark,false);}
  }else if(material==='steel'){
    cyl(g,r*0.7,r*0.85,h,seg,0,h/2,0,C.steel);
    cyl(g,r*1.15,r*1.3,1.4,seg,0,0.7,0,C.concrete);
    if(!isFar){for(var gi=0;gi<3;gi++){var ga=gi/3*Math.PI*2+0.4;
        beam(g,0,h*0.8,0,Math.cos(ga)*h*0.32,0,Math.sin(ga)*h*0.32,
          0.04,C.steelDark);}
      ladder(g,0,0,h*0.95,r*0.95,C.galv,true);}
  }else{ /* concrete */
    cyl(g,r*0.66,r,h,seg,0,h/2,0,C.concrete);
    cyl(g,r*1.3,r*1.55,2.2,seg,0,1.1,0,C.concreteDark);
    cyl(g,r*0.7,r*0.66,1.1,seg,0,h-0.4,0,C.concreteDark);
    if(yr>=1960){ /* aviation bands top third */
      for(var ai=0;ai<3;ai++){
        var ay=h-3-ai*4.4,ar=r*(0.66+0.34*(1-ay/h))+0.05;
        cyl(g,ar,ar+0.04,2.2,seg,0,ay,0,ai%2?0xe8e4da:C.redBand);}}
    if(!isFar){
      platformRing(g,r*0.66+0.85,h-2.2,C.steelDark,10);
      ladder(g,0,0,h-2.4,r*0.98,C.galv,true);
      box(g,r*1.5,3.4,r*1.1,0,1.7,r*1.15,C.concreteDark); /* breeching */
    }
  }
  if(h>=42)beacon(g,r*0.5,h+0.7,0);
  g.userData.dynamic.push({type:'smoke',x:0,y:h+1.2,z:0,
    rate:yr<1960?0.55:0.3,color:yr<1945?0x6a6a6a:0xb8bcbe,
    riseM:Math.min(60,h*0.9)});
  return g;
}

/* ================= substation =================
   Absent before 1900. Wood-pole era 1900-45; lattice steel, oil
   transformers w/ radiator fins + porcelain bushings, breakers,
   buswork 1945+; modern control house + fence + gravel.
   opts:{width,depth,transformers} */
function transformer(g,x,z,scale,yr,isFar){
  var s=scale||1;
  var t=new THREE.Group();t.position.set(x,0,z);g.add(t);
  box(t,4.6*s,0.5,3.4*s,0,0.25,0,C.concrete);
  box(t,3.6*s,3.4*s,2.2*s,0,0.5+1.7*s,0,C.equip);
  box(t,3.8*s,0.35*s,2.4*s,0,0.5+3.55*s,0,C.equipGreen);
  if(!isFar){ /* radiator fin banks both long sides */
    for(var side=-1;side<=1;side+=2)
      for(var fi=0;fi<7;fi++)
        box(t,0.14,2.7*s,0.85*s,-1.5*s+fi*0.5*s,0.5+1.7*s,
          side*1.5*s,C.equipGreen);
    cyl(t,0.42*s,0.42*s,2.6*s,12,2.35*s,0.5+2.9*s,0,C.equip,
      0,0,Math.PI/2); /* conservator tank */
    beam(t,1.8*s,0.5+3.2*s,0,2.35*s,0.5+2.9*s,0,0.07,C.steelDark);
    box(t,0.18,2.6*s,0.18,2.35*s,1.8*s,-0.8*s,C.galv);
    box(t,0.18,2.6*s,0.18,2.35*s,1.8*s,0.8*s,C.galv);}
  /* bushings: 3 HV tall + 3 LV short, porcelain disc stacks */
  for(var bi=0;bi<3;bi++){
    if(isFar){
      cyl(t,0.14*s,0.30*s,(yr<1945?1.1:1.7)*s,8,-1.25*s+bi*1.25*s,
        0.5+3.7*s+(yr<1945?0.55:0.85)*s,-0.55*s,C.porcelainGrey);
      cyl(t,0.12*s,0.24*s,0.8*s,8,-1.25*s+bi*1.25*s,
        0.5+3.7*s+0.4*s,0.62*s,C.porcelainGrey);
    }else{
      insulator(t,-1.25*s+bi*1.25*s,0.5+3.7*s,-0.55*s,
        (yr<1945?1.1:1.7)*s,0.30*s,yr<1960?C.porcelain:C.porcelainGrey);
      insulator(t,-1.25*s+bi*1.25*s,0.5+3.7*s,0.62*s,
        0.8*s,0.24*s,yr<1960?C.porcelain:C.porcelainGrey);}}
  return t;
}
function substation(opts){
  opts=opts||{};var yr=yearOf(opts),seed=seedOf(opts),isFar=far(opts);
  if(yr<1900)return absent('substation',yr,
    'open-air substation form is 1900s+ (estimate)',1900,2026);
  var W=opts.width||(yr<1945?30:44),D=opts.depth||(yr<1945?22:32);
  var nT=opts.transformers||(yr<1945?2:3);
  var g=grp('substation',yr,{eraGate:{from:1900,to:2026},
    footprint:{w:W,d:D},heightM:yr<1945?11:16,
    variant:yr<1945?'wood-pole':yr<1980?'lattice-steel':'modern'});
  box(g,W,0.24,D,0,0.12,0,C.gravel);
  var i;
  for(i=0;i<nT;i++)
    transformer(g,-W/2+8+i*(W-16)/Math.max(1,nT-1),-D/2+8,
      yr<1945?0.8:1.05,yr,isFar);
  if(yr<1945){ /* wood pole dead-ends + crossarms + small oil switches */
    for(i=0;i<4;i++){var px=-W/2+5+i*(W-10)/3;
      cyl(g,0.22,0.3,11,8,px,5.5,D/2-5,C.woodDark);
      box(g,4.6,0.28,0.28,px,10.2,D/2-5,C.woodDark);
      box(g,3.6,0.24,0.24,px,8.9,D/2-5,C.woodDark);
      for(var ii=0;ii<3;ii++)
        insulator(g,px-1.8+ii*1.8,10.35,D/2-5,0.55,0.17,C.porcelain);
      if(i<3)for(var wi=0;wi<3;wi++)
        beam(g,px-1.8+wi*1.8,10.9,D/2-5,
          px+(W-10)/3-1.8+wi*1.8,10.9,D/2-5,0.03,C.steelDark);}
    box(g,7,3.8,5,W/2-6,1.9,-D/2+5,C.brick); /* brick switch house */
    gable(g,7.6,1.7,5.6,W/2-6,3.8,-D/2+5,C.roofDark);
    winStrip(g,4.6,1.3,W/2-6,2.4,-D/2+7.56,0);
    doorSlab(g,1.0,2.2,W/2-8.6,1.1,-D/2+7.56,0);
    return g;
  }
  /* lattice dead-end gantries (back) + buswork on insulator posts */
  var nG=3;
  for(i=0;i<nG;i++){
    var gx=-W/2+7+i*(W-14)/(nG-1);
    lattice(g,gx,D/2-4.5,15,3.4,1.6,C.galv,isFar?2:3);
    box(g,7.5,0.4,0.4,gx,15.2,D/2-4.5,C.galv);
    if(!isFar)for(var hi=0;hi<3;hi++)
      insulator(g,gx-2.8+hi*2.8,13.6,D/2-4.5,1.3,0.2,C.porcelainGrey);
  }
  /* bus tubes: two levels running the width */
  [8.6,11.4].forEach(function(by,lv){
    for(var bi=0;bi<3;bi++){
      var bz=1.5+bi*3.0-(lv*1.2);
      pipe(g,-W/2+4,by,bz,W/2-4,by,bz,0.11,C.galv);
      if(!isFar)for(var pi=0;pi<5;pi++){
        var px2=-W/2+5+pi*(W-10)/4;
        box(g,0.3,by-1.6,0.3,px2,(by-1.6)/2,bz,C.galv);
        insulator(g,px2,by-1.6,bz,1.5,0.26,
          yr<1980?C.porcelain:C.porcelainGrey);}}});
  if(!isFar){ /* circuit breakers: tank + bushings row */
    for(i=0;i<4;i++){var bx=-W/2+8+i*(W-16)/3;
      cyl(g,0.85,0.95,2.6,12,bx,1.7,-1.5,C.equip);
      box(g,1.9,0.45,1.9,bx,0.22,-1.5,C.concrete);
      insulator(g,bx-0.55,3.0,-1.5,2.3,0.24,C.porcelainGrey);
      insulator(g,bx+0.55,3.0,-1.5,2.3,0.24,C.porcelainGrey);
      box(g,1.3,1.5,0.9,bx+1.9,1.15,-1.5,C.equipGreen); /* mechanism cabinet */
      beam(g,bx,5.5,-1.5,bx,8.6,1.5,0.035,C.steelDark);}
    /* lightning arresters + CVT stacks */
    for(i=0;i<3;i++){var ax=W/2-6-i*3.4;
      box(g,0.34,4.6,0.34,ax,2.3,D/2-10,C.galv);
      insulator(g,ax,4.6,D/2-10,2.6,0.34,C.porcelainGrey);}
    /* control house */
    box(g,11,4.0,6,W/2-8,2.0,-D/2+5.5,yr<1980?C.brick:C.concrete);
    box(g,11.6,0.5,6.6,W/2-8,4.25,-D/2+5.5,C.roofDark);
    winStrip(g,7.5,1.3,W/2-8,2.6,-D/2+8.56,0);
    doorSlab(g,1.05,2.25,W/2-12.4,1.12,-D/2+8.56,0,C.equipGreen);
    box(g,2.6,1.9,1.1,-W/2+4.5,1.15,-D/2+4,C.equip); /* battery / aux */
  }
  fence(g,W+1.5,D+1.5,2.6,isFar?14:6);
  return g;
}

/* ================= grain elevator =================
   Wood crib + cupola 1880-1926 (Botsford-era form, generic);
   concrete silo row + workhouse + enclosed gallery 1927+ (Sarnia
   terminal documented 1927/28); steel bins late 20th c.
   +Z = water / loading side. opts:{silos} */
function grainElevator(opts){
  opts=opts||{};var yr=yearOf(opts),seed=seedOf(opts),isFar=far(opts);
  var g=grp('grainElevator',yr,{eraGate:{from:1880,to:2026}});
  if(yr<1927){
    box(g,20,17,13,0,8.5,0,C.woodGrey); /* cribbed timber bin house */
    box(g,20.8,0.8,13.8,0,17.3,0,C.woodDark);
    box(g,11,7,10,0,20.5,0,C.wood); /* cupola / headhouse */
    gable(g,12,3.6,11,0,24,0,C.roofDark);
    if(!isFar){
      for(var fl=0;fl<4;fl++)
        for(var wi=0;wi<4;wi++)
          winStrip(g,1.3,1.9,-7.5+wi*5,3.4+fl*4.1,6.56,0,0xe2dcc8);
      winStrip(g,7.5,2.0,0,21,5.06,0,0xe2dcc8);
      /* marine leg: inclined timber housing to the water */
      var leg=box(g,3.2,21,2.6,7.5,9.5,13,C.woodDark);leg.rotation.x=0.62;
      box(g,6,4.5,7,-14.5,2.25,2,C.wood); /* receiving shed */
      gable(g,6.6,2.0,7.6,-14.5,4.5,2,C.roofDark);
      doorSlab(g,3.2,3.4,-14.5,1.7,5.56,0,C.woodDark);
      /* loading spouts */
      for(var si=0;si<3;si++){
        var sp=cyl(g,0.34,0.42,9,8,-6+si*6,11,9.5,C.steelDark);
        sp.rotation.x=0.7;}
      ladder(g,10.3,0,17,3,C.woodDark,false);
    }
    g.userData.footprint={w:30,d:26};g.userData.heightM=27.6;
    g.userData.variant='wood-crib';
    return g;
  }
  var nS=opts.silos||10,sr=3.4,sh=30;
  var W=nS*(sr*2+0.35);
  box(g,W+8,0.5,20,0,0.25,0,C.concreteDark);
  for(var i=0;i<nS;i++){
    var x=-W/2+sr+i*(sr*2+0.35);
    cyl(g,sr,sr,sh,isFar?12:18,x,sh/2+0.4,-2,C.concrete);
    cyl(g,sr*0.99,sr,0.7,isFar?12:18,x,sh+0.7,-2,C.concreteDark);
    if(!isFar&&i<nS-1) /* interstice hint */
      box(g,0.5,sh*0.92,sr*1.2,x+sr+0.17,sh/2,-2,C.concreteDark);}
  /* workhouse tower at one end */
  var wx=W/2+7;
  box(g,13,42,15,wx,21,-2,C.concrete);
  box(g,13.8,1.0,15.8,wx,42.4,-2,C.concreteDark);
  box(g,8,5,9,wx,45.2,-2,C.concreteDark); /* headhouse */
  if(!isFar){
    for(var fl2=0;fl2<8;fl2++)
      winStrip(g,9.5,1.6,wx,4+fl2*4.8,5.56,0);
    winStrip(g,5.5,1.8,wx,45.2,2.56,0);
    doorSlab(g,2.2,3.2,wx-3.5,1.6,5.56,0,C.steelDark);
    /* dust cyclone on workhouse roof */
    cyl(g,1.5,1.5,3.6,14,wx+3.6,44.6,-5,C.galv);
    cone(g,1.5,2.6,14,wx+3.6,41.6,-5,C.galv,0,Math.PI);
    /* truck receiving shed + scale house */
    box(g,18,6.5,11,-W/2+8,3.25,11,C.steel);
    gable(g,18.8,2.4,11.8,-W/2+8,6.5,11,C.roofDark);
    doorSlab(g,4.4,4.6,-W/2+4,2.3,16.56,0,C.steelDark);
    doorSlab(g,4.4,4.6,-W/2+12,2.3,16.56,0,C.steelDark);
    if(yr>=1980){ /* steel bins row behind */
      for(var bi=0;bi<4;bi++){
        cyl(g,4.6,4.6,13,18,-W/2+6+bi*10.4,6.9,-15,C.galv);
        cone(g,4.85,2.6,18,-W/2+6+bi*10.4,14.7,-15,C.steel);}}
  }
  /* enclosed conveyor gallery to ship loader over water (+Z), all LODs */
  var gal=conveyor({year:yr,seed:seed,length:44,height:24,
    detail:opts.detail,spout:true});
  gal.position.set(wx-2,0,26);gal.rotation.y=Math.PI/2;g.add(gal);
  g.userData.footprint={w:W+22,d:76};g.userData.heightM=47.7;
  g.userData.variant=yr>=1980?'concrete+steel-bins':'concrete-terminal';
  return g;
}

/* ================= cement silos =================
   Gate 1910 (labelled estimate; no local plant identity verified —
   generic bulk-cement terminal form). Silo bank + batch tower +
   conveyor + truck loadout canopy. */
function cementSilos(opts){
  opts=opts||{};var yr=yearOf(opts),seed=seedOf(opts),isFar=far(opts);
  if(yr<1910)return absent('cementSilos',yr,
    'concrete cement silo banks are 1910s+ (estimate)',1910,2026);
  var n=opts.silos||6,sr=3.1,sh=opts.height||27;
  var W=n*(sr*2+0.3);
  var g=grp('cementSilos',yr,{eraGate:{from:1910,to:2026},
    footprint:{w:W+34,d:46},heightM:sh+9});
  box(g,W+14,0.5,26,0,0.25,0,C.concreteDark);
  for(var i=0;i<n;i++){
    var x=-W/2+sr+i*(sr*2+0.3);
    cyl(g,sr,sr,sh,isFar?12:18,x,sh/2+0.4,-3,C.concrete);
    cone(g,sr*0.96,1.8,isFar?12:18,x,sh+1.3,-3,C.concreteDark);
    if(!isFar){ /* discharge cone + aeration pipe */
      cone(g,sr*0.7,2.6,14,x,2.2,-3,C.steel,0,Math.PI);
      pipe(g,x+sr*0.7,sh*0.75,-3+sr*0.5,x+sr*0.7,2.5,-3+sr*0.5,
        0.16,C.pipeSilver);}}
  /* batch / loadout tower */
  var tx=W/2+5.5;
  box(g,8.5,sh+6,9,tx,(sh+6)/2,-3,C.steel);
  box(g,9.3,0.8,9.8,tx,sh+6.4,-3,C.roofDark);
  if(!isFar){
    for(var fl=0;fl<5;fl++)winStrip(g,6,1.5,tx,5+fl*5.6,1.56,0);
    /* truck loadout canopy + telescoping spout */
    box(g,12,0.45,9,tx,7.6,8.5,C.galv);
    [[-5.4,4.6],[5.4,4.6],[-5.4,12.4],[5.4,12.4]].forEach(function(p){
      box(g,0.4,7.6,0.4,tx+p[0],3.8,p[1],C.galv);});
    cyl(g,0.55,0.75,4.6,12,tx,5.2,8.5,C.steelDark);
    cone(g,1.15,1.6,12,tx,2.4,8.5,C.steelDark,0,Math.PI);
    /* dust collector: baghouse box + fan stack */
    box(g,6,7,5,-W/2-4.5,3.5,-3,C.equip);
    cyl(g,0.7,0.85,9,12,-W/2-4.5,11,-3,C.steel);
    pipe(g,-W/2-4.5,7.6,-3,-W/2+sr,sh*0.8,-3,0.4,C.galv);
    var conv=conveyor({year:yr,seed:seed,length:38,height:sh+3,
      detail:opts.detail});
    conv.position.set(tx-4,0,-16);conv.rotation.y=0.5;g.add(conv);
  }
  return g;
}

/* ================= lumber mill (historic) =================
   Full Black River-era complex 1880-1910, declining to 1955,
   absent after (lumber era ended; exact last year unverified).
   +Z = log pond / river side. */
function lumberMillHistoric(opts){
  opts=opts||{};var yr=yearOf(opts),seed=seedOf(opts),isFar=far(opts);
  if(yr>1955)return absent('lumberMillHistoric',yr,
    'Port Huron lumber-mill era ended early-mid 20th c.',1880,1955);
  var decline=yr<1910?0:yr<1935?0.5:1;
  var g=grp('lumberMillHistoric',yr,{eraGate:{from:1880,to:1955},
    footprint:{w:96,d:64},heightM:29,
    variant:decline===0?'peak':decline<1?'declining':'last-years'});
  /* main mill shed: long monitor-roof timber building */
  box(g,52,9,18,-6,4.5,-8,C.woodGrey);
  gable(g,53,4.6,19,-6,9,-8,C.roofDark);
  box(g,34,3.2,7,-6,14.6,-8,C.wood); /* monitor clerestory */
  gable(g,35,2.2,8,-6,16.2,-8,C.roofDark);
  if(!isFar){
    for(var wi=0;wi<8;wi++)
      winStrip(g,3.6,4.4,-28+wi*6.4,5.2,1.06,0,0xe2dcc8);
    winStrip(g,30,1.8,-6,14.6,-4.44,0,0xe2dcc8);
    doorSlab(g,5,5.4,14,2.7,1.06,0,C.woodDark);
    /* log deck + incline from pond */
    var deck=box(g,16,0.5,9,-16,3.4,10,C.woodDark);deck.rotation.x=0.24;
    for(var li=0;li<7;li++){
      var log=cyl(g,0.42,0.42,9.5,9,-22+li*2.1,5.3-(li%2)*0.5,9.5,C.log,
        0,Math.PI/2,0);log.rotation.y=0.04*(li-3);}
    /* boiler house + brick chimney + steam plume */
    box(g,13,7,11,26,3.5,-12,C.brick);
    gable(g,13.8,3.0,11.8,26,7,-12,C.roofDark);
    winStrip(g,8.5,2.6,26,4.2,-6.44,0);
  }
  var ch=chimney({year:yr,seed:seed,height:26,radius:1.35,detail:opts.detail});
  ch.position.set(34,0,-16);g.add(ch);
  /* conical sawdust burner — the mill skyline signature */
  var burner=new THREE.Group();burner.position.set(24,0,8);g.add(burner);
  cone(burner,5.2,8.5,16,0,6.4,0,C.steelDark);
  cyl(burner,5.2,5.6,2.4,16,0,1.2,0,C.brickDark);
  cyl(burner,0.85,1.15,3.4,12,0,12.2,0,C.steelDark);
  g.userData.dynamic.push({type:'smoke',x:24,y:14.2,z:8,rate:0.7,
    color:0x8a7a66,riseM:22});
  if(isFar)for(var fs=0;fs<6;fs++)
    box(g,8.6,3.2,4.6,-40+(fs%3)*12,1.6,18+Math.floor(fs/3)*11,C.lumber);
  if(!isFar){
    /* lumber stacks in the yard (fewer as era declines) */
    var stacks=Math.round(14*(1-decline*0.65));
    for(var si=0;si<stacks;si++){
      var sx=-40+(si%7)*11.5,sz=18+Math.floor(si/7)*11;
      var sh2=2.6+rand(seed,'stack'+si)*1.8;
      box(g,8.6,sh2,4.6,sx,sh2/2,sz,si%2?C.lumber:C.lumberPale);
      box(g,9.0,0.22,5.0,sx,sh2+0.11,sz,C.woodDark);
      for(var pi=0;pi<4;pi++)
        box(g,0.24,sh2,0.24,sx-3.9+pi*2.6,sh2/2,sz+2.45,C.woodDark);}
    /* tramway rails to the dock + slab conveyor */
    box(g,70,0.18,0.16,-4,0.35,27.4,C.steelDark);
    box(g,70,0.18,0.16,-4,0.35,28.9,C.steelDark);
    for(var ti=0;ti<18;ti++)box(g,0.5,0.16,2.4,-37+ti*3.9,0.16,28.15,C.woodDark);
    var slab=box(g,24,0.4,1.6,10,5.6,3,C.woodDark);slab.rotation.z=0.3;
    box(g,7,4.6,6,-36,2.3,-16,C.wood); /* office / store */
    gable(g,7.7,2.4,6.7,-36,4.6,-16,C.roofDark);
    winStrip(g,4.6,1.7,-36,2.9,-12.94,0,0xe2dcc8);
    doorSlab(g,1.1,2.3,-33.6,1.15,-12.94,0,C.woodDark);
    /* floating logs hint at pond edge */
    for(var fi=0;fi<9;fi++){
      var fl2=cyl(g,0.38,0.38,8.5,8,-30+fi*7.4,0.32,34+(fi%3)*2.2,C.log,
        0,Math.PI/2,0);fl2.rotation.y=rand(seed,'flog'+fi)*0.5-0.25;}
  }
  return g;
}

/* ================= sawmill =================
   Smaller single-shed steam sawmill (Thumb / Black River tributary
   scale). Same era window as the big mill. */
function sawmill(opts){
  opts=opts||{};var yr=yearOf(opts),seed=seedOf(opts),isFar=far(opts);
  if(yr>1955)return absent('sawmill',yr,
    'steam sawmill era ended early-mid 20th c.',1880,1955);
  var g=grp('sawmill',yr,{eraGate:{from:1880,to:1955},
    footprint:{w:47,d:36},heightM:20});
  box(g,26,6.5,12,0,3.25,-4,C.wood);
  gable(g,27,3.8,13,0,6.5,-4,C.woodDark);
  /* open side shed on posts (saw carriage side) */
  box(g,26,0.3,6.5,0,5.6,5.2,C.roofDark,0,0.16);
  for(var pi=0;pi<6;pi++)
    box(g,0.34,5.2,0.34,-12+pi*4.8,2.6,8.1,C.woodDark);
  if(!isFar){
    for(var wi=0;wi<4;wi++)
      winStrip(g,2.8,2.8,-9.5+wi*6.3,3.9,2.06,0,0xe2dcc8);
    doorSlab(g,4,4.2,9.5,2.1,2.06,0,C.woodDark);
    /* carriage + log + circular saw hint under the shed */
    box(g,9,0.7,2.2,-3,1.15,5.4,C.steelDark);
    cyl(g,0.55,0.55,8.6,10,-3,2.05,5.4,C.log,0,0,Math.PI/2);
    var saw=cyl(g,1.15,1.15,0.09,22,2.6,1.7,5.4,C.galv,0,0,Math.PI/2);
    box(g,1.4,1.5,1.6,2.6,0.75,5.4,C.equipGreen);
    /* log pile + lumber stacks + slab pile */
    for(var li=0;li<8;li++)
      cyl(g,0.44,0.44,8.8,9,-16+(li%4)*1.05,0.5+Math.floor(li/4)*0.82,
        9,C.log,0,Math.PI/2,0);
    for(var si=0;si<5;si++){
      var sx2=8+(si%3)*9,sz2=12+Math.floor(si/3)*8;
      box(g,7.4,2.4,4.0,sx2,1.2,sz2,si%2?C.lumber:C.lumberPale);
      box(g,7.8,0.2,4.4,sx2,2.5,sz2,C.woodDark);}
    cone(g,3.6,3.2,12,17,1.6,-10,C.lumber); /* sawdust pile */
  }
  if(isFar)for(var fs2=0;fs2<3;fs2++)
    box(g,7.4,2.4,4.0,8+fs2*9,1.2,12,C.lumber);
  var ch=chimney({year:yr,seed:seed,height:17,radius:0.95,
    material:yr<1920?'brick':'steel',detail:opts.detail});
  ch.position.set(15.5,0,-8);g.add(ch);
  box(g,8,4.6,7,15.5,2.3,-2.5,C.brickDark); /* boiler shed */
  gable(g,8.7,2.2,7.7,15.5,4.6,-2.5,C.roofDark);
  return g;
}

/* ================= conveyor =================
   Open timber trestle belt pre-1920; enclosed steel gallery 1920+.
   Runs along +X, rises from y~2 at -X to opts.height at +X.
   opts:{length,height,spout} spout = ship-loading chute at high end. */
function conveyor(opts){
  opts=opts||{};var yr=yearOf(opts),seed=seedOf(opts),isFar=far(opts);
  var len=opts.length||40,hTop=opts.height||18,hBot=2.2;
  var g=grp('conveyor',yr,{eraGate:{from:1880,to:2026},
    footprint:{w:len,d:7},heightM:hTop+2,
    variant:yr<1920?'open-timber-trestle':'enclosed-gallery'});
  var ang=Math.atan2(hTop-hBot,len),slopeLen=Math.hypot(len,hTop-hBot);
  var cy=(hTop+hBot)/2;
  if(yr<1920){
    var belt=box(g,slopeLen,0.28,1.5,0,cy,0,C.woodDark);belt.rotation.z=ang;
    var load=box(g,slopeLen*0.96,0.34,1.0,0,cy+0.3,0,C.coal);load.rotation.z=ang;
    [-0.95,0.95].forEach(function(z){
      var rail=box(g,slopeLen,0.5,0.14,0,cy+0.42,z,C.wood);rail.rotation.z=ang;});
  }else{
    var gal=box(g,slopeLen,2.3,2.5,0,cy+0.6,0,
      yr<1960?C.steel:C.galv);gal.rotation.z=ang;
    var roof=box(g,slopeLen,0.32,2.9,0,cy+1.9,0,C.roofDark);roof.rotation.z=ang;
    if(!isFar){ /* gallery window slits */
      for(var wi=0;wi<Math.floor(len/7);wi++){
        var wx=-len/2+4+wi*7,wy=hBot+(hTop-hBot)*(wx+len/2)/len+0.9;
        box(g,2.2,0.8,0.1,wx,wy,1.28,C.steelDark);}}
  }
  /* trestle bents */
  var bents=Math.max(2,Math.round(len/9));
  for(var i=0;i<=bents;i++){
    var x=-len/2+len*i/bents;
    var topY=hBot+(hTop-hBot)*i/bents-0.2;
    if(topY<1.6)continue;
    var legC=yr<1920?C.woodDark:C.galv;
    beam(g,x,0,-2.3,x,topY,-0.8,0.3,legC);
    beam(g,x,0, 2.3,x,topY, 0.8,0.3,legC);
    box(g,0.3,0.3,3.4,x,topY*0.55,0,legC);
    if(!isFar&&i<bents){
      var x2=-len/2+len*(i+1)/bents;
      var topY2=hBot+(hTop-hBot)*(i+1)/bents-0.2;
      beam(g,x,0.4,-2.0,x2,topY2,-1.0,0.1,legC);
      beam(g,x,0.4, 2.0,x2,topY2, 1.0,0.1,legC);}}
  /* drive house at high end, boot pit at low end */
  box(g,6,4.6,5.4,len/2+1.5,hTop+1.2,0,yr<1920?C.wood:C.steel);
  gable(g,6.7,1.9,6.1,len/2+1.5,hTop+3.5,0,C.roofDark);
  box(g,5,2.6,4.6,-len/2-1,1.3,0,yr<1920?C.woodDark:C.concreteDark);
  if(opts.spout){ /* telescoping loading spout hanging from high end */
    cyl(g,0.62,0.8,7,12,len/2+4.2,hTop-2.6,0,C.steelDark);
    cone(g,1.25,1.9,12,len/2+4.2,hTop-7.0,0,C.steelDark,0,Math.PI);
    beam(g,len/2+1.5,hTop+3.2,0,len/2+4.2,hTop+0.6,0,0.12,C.galv);
    g.userData.footprint.w=len+10;
  }
  return g;
}

/* ================= cranes =================
   Shipyard: timber sheer legs 1880-1910, steel lattice gantry
   1910-1970, mobile harbour crane 1970+. +Z = over the slip/water. */
function shipyardCrane(opts){
  opts=opts||{};var yr=yearOf(opts),seed=seedOf(opts),isFar=far(opts);
  var g=grp('shipyardCrane',yr,{eraGate:{from:1880,to:2026}});
  if(yr<1910){ /* sheer legs + steam winch house */
    beam(g,-4.5,0,0,0,24,3.5,0.55,C.woodDark);
    beam(g, 4.5,0,0,0,24,3.5,0.55,C.woodDark);
    beam(g,0,24,3.5,0,0,-13,0.14,C.steelDark); /* back stay */
    beam(g,-3.2,8,1.2,3.2,8,1.2,0.3,C.woodDark);
    beam(g,-1.8,16,2.4,1.8,16,2.4,0.26,C.woodDark);
    beam(g,0,24,3.5,0,13,7.5,0.07,C.steelDark); /* hoist fall */
    box(g,1.1,1.4,0.7,0,12.2,7.5,C.steelDark); /* hook block */
    box(g,7,4.2,6,0,2.1,-9,C.wood); /* winch house */
    gable(g,7.7,2.0,6.7,0,4.2,-9,C.roofDark);
    cyl(g,0.32,0.4,5.5,10,2.4,6.5,-10.5,C.steelDark);
    g.userData.dynamic.push({type:'steam',x:2.4,y:9.4,z:-10.5,
      rate:0.4,color:0xe8ecee,riseM:10});
    g.userData.footprint={w:14,d:26};g.userData.heightM=24.5;
    g.userData.variant='timber-sheer-legs';
    return g;
  }
  if(yr<1970){ /* rail-mounted lattice gantry over the slip */
    var H=30,span=26;
    [-span/2,span/2].forEach(function(x){
      lattice(g,x,0,H,4.6,2.6,C.galv,isFar?3:5);
      box(g,6.5,1.1,3.2,x,0.55,0,C.steelDark); /* bogie beam */
      [-2.2,2.2].forEach(function(dx){
        var wh=cyl(g,0.55,0.55,0.4,12,x+dx,0.55,1.75,C.steelDark,
          Math.PI/2,0,0);});});
    box(g,span+6,2.2,3.0,0,H+1.1,0,C.galv); /* bridge girder */
    if(!isFar){for(var ti=0;ti<9;ti++)
      beam(g,-span/2+ti*span/8,H-1.6,1.55,
        -span/2+(ti+1)*span/8,H+2.0,1.55,0.12,C.galv);}
    var trolleyX=(rand(seed,'trolley')-0.5)*span*0.6;
    box(g,4.2,2.6,3.6,trolleyX,H-1.4,0,C.equipGreen);
    box(g,2.2,2.4,2.2,trolleyX+2.6,H-3.6,1.2,C.steel); /* cab */
    add(g,new THREE.BoxGeometry(1.9,1.2,0.14),glassMat(),
      trolleyX+2.6,H-3.3,2.36);
    beam(g,trolleyX,H-2.7,0,trolleyX,10,0,0.06,C.steelDark);
    box(g,1.4,1.8,0.9,trolleyX,9.0,0,C.steelDark);
    beam(g,trolleyX-2.6,8.2,0,trolleyX+2.6,8.2,0,0.14,C.steelDark);
    box(g,span+8,0.22,0.22,0,0.32,-1.75,C.steelDark); /* rails */
    box(g,span+8,0.22,0.22,0,0.32, 1.75,C.steelDark);
    beacon(g,0,H+2.6,0);
    g.userData.footprint={w:span+8,d:10};g.userData.heightM=H+2.6;
    g.userData.variant='lattice-gantry';
    return g;
  }
  return dockCrane(Object.assign({},opts,{_shipyard:true}));
}

/* Dock crane: steam derrick on rail bogies pre-1930; portal
   level-luffing electric crane 1930+; mobile harbour form 1970+.
   Bulk/general cargo only — no container terminal documented here.
   +Z = over the water/ship. opts:{height,reach,slewDeg} */
function dockCrane(opts){
  opts=opts||{};var yr=yearOf(opts),seed=seedOf(opts),isFar=far(opts);
  var slew=(opts.slewDeg==null?(rand(seed,'slew')*50-25):opts.slewDeg)
    *Math.PI/180;
  var g=grp(opts._shipyard?'shipyardCrane':'dockCrane',yr,
    {eraGate:{from:1880,to:2026}});
  if(yr<1930){ /* steam derrick */
    box(g,7,1.2,5,0,0.9,0,C.woodDark);
    [-2.6,2.6].forEach(function(dx){[-1.9,1.9].forEach(function(dz){
      cyl(g,0.6,0.6,0.42,12,dx,0.6,dz,C.steelDark,Math.PI/2,0,0);});});
    box(g,4.6,3.6,4.2,0,3.3,-0.6,C.wood); /* machinery house */
    gable(g,5.2,1.7,4.8,0,5.1,-0.6,C.roofDark);
    cyl(g,0.3,0.38,5.2,10,-1.5,7.2,-1.8,C.steelDark);
    var top=new THREE.Group();top.rotation.y=slew;g.add(top);
    beam(top,-1.6,4.8,1.2,0,19,4.5,0.4,C.woodDark); /* mast legs */
    beam(top, 1.6,4.8,1.2,0,19,4.5,0.4,C.woodDark);
    beam(top,0,5.2,2.2,0,16.5,15.5,0.42,C.woodDark); /* boom */
    beam(top,0,19,4.5,0,16.5,15.5,0.07,C.steelDark);
    beam(top,0,19,4.5,0,5.4,-3.4,0.07,C.steelDark);
    beam(top,0,16.5,15.5,0,6,15.5,0.06,C.steelDark);
    box(top,1.0,1.3,0.65,0,5.2,15.5,C.steelDark);
    g.userData.dynamic.push({type:'steam',x:-1.5,y:10,z:-1.8,
      rate:0.4,color:0xe8ecee,riseM:10});
    g.userData.footprint={w:12,d:24};g.userData.heightM=19.5;
    g.userData.variant='steam-derrick';
    return g;
  }
  var modern=yr>=1970;
  var H=opts.height||(modern?34:27),reach=opts.reach||(modern?30:24);
  if(modern){ /* mobile harbour crane: pedestal on rubber-tyred base */
    box(g,11,2.2,9,0,1.6,0,C.steelDark);
    for(var wi=0;wi<8;wi++){
      var wx=-4.4+(wi%4)*2.95,wz=wi<4?-4.7:4.7;
      cyl(g,1.05,1.05,0.8,14,wx,1.05,wz,C.coal,Math.PI/2,0,0);}
    cyl(g,3.4,3.9,7,18,0,6.2,0,C.galv);
  }else{ /* portal frame on rail bogies, road/rail passes under */
    [-5.5,5.5].forEach(function(x){[-4.2,4.2].forEach(function(z){
      beam(g,x*1.25,0,z,x,11,z*0.72,0.55,C.galv);
      box(g,3.6,1.1,2.0,x*1.25,0.55,z,C.steelDark);});});
    box(g,14.5,1.6,1.4,0,11.4,-3.0,C.galv);
    box(g,14.5,1.6,1.4,0,11.4, 3.0,C.galv);
    box(g,1.4,1.6,7.4,-5.5,11.4,0,C.galv);
    box(g,1.4,1.6,7.4, 5.5,11.4,0,C.galv);
    cyl(g,4.6,4.9,1.6,18,0,13.0,0,C.steelDark); /* slew ring deck */
    box(g,26,0.22,0.22,0,0.32,-4.2,C.steelDark);
    box(g,26,0.22,0.22,0,0.32, 4.2,C.steelDark);
  }
  var baseY=modern?9.7:13.8;
  var top2=new THREE.Group();top2.position.y=baseY;top2.rotation.y=slew;
  g.add(top2);
  box(top2,7.5,5.2,9,0,2.6,-1.5,C.equipGreen); /* machinery house */
  box(top2,7.9,0.5,9.4,0,5.45,-1.5,C.roofDark);
  box(top2,2.4,2.6,2.4,2.2,1.6,4.6,C.steel); /* operator cab */
  add(top2,new THREE.BoxGeometry(2.0,1.4,0.14),glassMat(),2.2,1.9,5.86);
  /* A-frame tower + lattice boom toward +Z */
  beam(top2,-2.8,5,-3.4,0,H-baseY,-1.2,0.4,C.galv);
  beam(top2, 2.8,5,-3.4,0,H-baseY,-1.2,0.4,C.galv);
  beam(top2,0,H-baseY,-1.2,0,5.2,-5.6,0.3,C.galv);
  var boomTipY=H-baseY-4.5;
  beam(top2,-1.1,2.2,3.2,-0.5,boomTipY,reach,0.34,C.galv);
  beam(top2, 1.1,2.2,3.2, 0.5,boomTipY,reach,0.34,C.galv);
  if(!isFar){var segs=7;
    for(var si=0;si<segs;si++){var t0=si/segs,t1=(si+1)/segs;
      var y0=2.2+(boomTipY-2.2)*t0,y1=2.2+(boomTipY-2.2)*t1;
      var z0=3.2+(reach-3.2)*t0,z1=3.2+(reach-3.2)*t1;
      var w0=1.1-0.6*t0,w1=1.1-0.6*t1;
      beam(top2,-w0,y0,z0,w1,y1,z1,0.1,C.galv);
      beam(top2,w0,y0,z0,-w1,y1,z1,0.1,C.galv);
      beam(top2,-w0,y0,z0-0.0,-w0,y0+1.7*(1-t0),z0,0.1,C.galv);
      beam(top2,w0,y0,z0,w0,y0+1.7*(1-t0),z0,0.1,C.galv);}}
  beam(top2,0,H-baseY,-1.2,-0.5,boomTipY,reach,0.07,C.steelDark);
  beam(top2,0,H-baseY,-1.2, 0.5,boomTipY,reach,0.07,C.steelDark);
  beam(top2,0,boomTipY,reach,0,boomTipY-13,reach,0.06,C.steelDark);
  /* grab bucket for bulk */
  box(top2,2.6,1.7,2.2,0,boomTipY-14.2,reach,C.steelDark);
  cone(top2,1.5,1.5,4,0,boomTipY-15.8,reach,C.steelDark,Math.PI/4,Math.PI);
  box(top2,6.4,3.4,2.2,0,1.8,-7.2,C.concreteDark); /* counterweight */
  top2.userData={dynamic:[]};
  beacon(top2,0,H-baseY+0.5,-1.2);
  /* move beacon dynamic to group coords (slew-rotated) */
  g.userData.dynamic.push(top2.userData.dynamic[0]);
  var bd=g.userData.dynamic[g.userData.dynamic.length-1];
  bd.y+=baseY;bd.x=Math.sin(slew)*-1.2;bd.z=Math.cos(slew)*-1.2;
  g.userData.footprint={w:26,d:reach+14};g.userData.heightM=H+0.6;
  g.userData.variant=modern?'mobile-harbour-crane':'portal-level-luffing';
  return g;
}

/* ================= water intake =================
   Port Huron draws from St. Clair River since 1873; modern plant
   built 1963-66 (two 36-in intakes, low-lift building at river,
   flocculation/sedimentation/filtration basins).
   +Z = river. opts:{waterY} intake crib sits below waterY. */
function waterIntake(opts){
  opts=opts||{};var yr=yearOf(opts),seed=seedOf(opts),isFar=far(opts);
  var waterY=(opts.waterY==null)?0:opts.waterY;
  var g=grp('waterIntake',yr,{eraGate:{from:1880,to:2026}});
  if(yr<1963){ /* brick pumphouse era */
    box(g,22,8.5,13,0,4.25,-6,C.brick);
    gable(g,23,4.0,14,0,8.5,-6,C.roofDark);
    box(g,9,11,9,-14,5.5,-6,C.brickDark); /* engine hall tower */
    gable(g,9.8,3.2,9.8,-14,11,-6,C.roofDark);
    if(!isFar){
      for(var wi=0;wi<5;wi++)
        winStrip(g,2.4,3.6,-8.4+wi*4.2,4.8,0.56,0,0xe2dcc8);
      winStrip(g,5.5,4.2,-14,6.4,-1.44,0,0xe2dcc8);
      doorSlab(g,2.4,3.6,8.6,1.8,0.56,0,C.woodDark);
      /* arched intake openings at waterline + crib in the river */
      for(var ai=0;ai<3;ai++){
        box(g,2.6,3.0,0.5,-5+ai*5,waterY+0.9,0.62,C.steelDark);
        cyl(g,1.3,1.3,0.5,12,-5+ai*5,waterY+2.4,0.62,C.steelDark,
          0,Math.PI/2,0);}
    }
    var ch=chimney({year:yr,seed:seed,height:24,radius:1.15,
      detail:opts.detail});
    ch.position.set(14,0,-10);g.add(ch);
    /* timber intake crib offshore */
    box(g,7,2.2,5,0,waterY+0.5,17,C.woodDark);
    for(var pi=0;pi<6;pi++)
      cyl(g,0.24,0.24,3.6,8,-3+pi*1.2,waterY+0.8,19.8,C.woodDark);
    pipe(g,-2,waterY-0.8,15,-2,waterY-0.8,1,0.55,C.steelDark);
    pipe(g, 2,waterY-0.8,15, 2,waterY-0.8,1,0.55,C.steelDark);
    g.userData.footprint={w:36,d:34};g.userData.heightM=24;
    g.userData.variant='brick-pumphouse';
    g.userData.intake={x:0,y:waterY,z:17,pipes:2,pipeDiaM:0.91};
    return g;
  }
  /* 1963-66 modern filtration plant form (generic massing) */
  box(g,16,7,11,0,3.5,4,C.concrete); /* low-lift building at river */
  box(g,16.8,0.7,11.8,0,7.35,4,C.roofDark);
  box(g,54,9.5,24,-4,4.75,-20,C.concrete); /* filter building */
  box(g,54.8,0.8,24.8,-4,9.9,-20,C.roofDark);
  if(!isFar){
    winStrip(g,13,2.2,0,4.6,9.56,0);
    doorSlab(g,1.6,2.6,6.2,1.3,9.56,0,C.equipGreen);
    for(var wi2=0;wi2<7;wi2++)
      winStrip(g,5.2,3.4,-26+wi2*7.4,5.6,-7.94,0);
    /* open sedimentation / flocculation basins */
    for(var bi=0;bi<3;bi++){
      var bx=-24+bi*17;
      box(g,15,2.6,11,bx,1.3,-42,C.concreteDark);
      box(g,13.8,0.3,9.8,bx,2.45,-42,C.water);
      box(g,15.4,0.4,0.7,bx,2.8,-42,C.galv); /* travelling bridge */
      box(g,1.2,1.1,1.2,bx-6.8,3.3,-42,C.equip);}
    /* chemical silos + clearwell vent stacks */
    for(var si=0;si<2;si++){
      cyl(g,2.2,2.2,10,16,27,5,-16-si*6,C.galv);
      cone(g,2.35,1.6,16,27,10.8,-16-si*6,C.steel);}
    cyl(g,0.5,0.6,6.5,10,20,13,-24,C.steel);
    cyl(g,0.5,0.6,6.5,10,14,13,-24,C.steel);
    /* intake pipes running out into the river + marker buoys */
    pipe(g,-3,waterY-1.0,9,-3,waterY-1.0,34,0.46,C.steelDark);
    pipe(g, 3,waterY-1.0,9, 3,waterY-1.0,34,0.46,C.steelDark);
    box(g,9,1.6,5,0,waterY+0.4,36,C.concreteDark); /* intake crib */
    sph(g,0.65,-6,waterY+0.45,38,0xc84a28,10,8);
    sph(g,0.65, 6,waterY+0.45,38,0xc84a28,10,8);
  }
  if(isFar){for(var fb=0;fb<3;fb++){
      box(g,15,2.6,11,-24+fb*17,1.3,-42,C.concreteDark);
      box(g,13.8,0.3,9.8,-24+fb*17,2.45,-42,C.water);}
    box(g,48,2.6,0.3,-4,5.6,-7.9,0x2c3e46); /* window band */
    box(g,13,1.8,0.3,0,4.6,9.6,0x2c3e46);
    cyl(g,2.2,2.2,10,10,27,5,-16,C.galv);
    cyl(g,2.2,2.2,10,10,27,5,-22,C.galv);
    box(g,9,1.6,5,0,waterY+0.4,36,C.concreteDark);}
  g.userData.footprint={w:64,d:86};g.userData.heightM=16.5;
  g.userData.variant='modern-filtration-plant';
  g.userData.intake={x:0,y:waterY,z:36,pipes:2,pipeDiaM:0.91,
    note:'two 36-in intakes documented for Port Huron plant'};
  return g;
}

/* ================= power plant =================
   Small municipal steam plant 1890-1952 (generic); big river coal
   plant 1953+ (St. Clair units 1953-54 documented; boiler house,
   turbine hall, coal pile + conveyor + ship unloader, stacks);
   precipitator bulk 1970s+; retired state >=2023 (no plume).
   +Z = river / coal dock. opts:{units, retired} */
function powerPlant(opts){
  opts=opts||{};var yr=yearOf(opts),seed=seedOf(opts),isFar=far(opts);
  if(yr<1890)return absent('powerPlant',yr,
    'municipal electric steam plant form begins c.1890 (estimate)',
    1890,2026);
  var retired=opts.retired!=null?opts.retired:yr>=2023;
  var g=grp('powerPlant',yr,{eraGate:{from:1890,to:2026},retired:retired});
  if(yr<1953){
    box(g,30,12,16,0,6,-4,C.brick); /* boiler + engine hall */
    gable(g,31,4.6,17,0,12,-4,C.roofDark);
    box(g,10,8,12,19,4,-4,C.brickDark);
    gable(g,10.8,3.0,12.8,19,8,-4,C.roofDark);
    if(!isFar){
      for(var wi=0;wi<5;wi++)
        winStrip(g,3.4,6.5,-11.5+wi*5.8,6.4,4.06,0,0xe2dcc8);
      doorSlab(g,3,4,19,2,2.06,0,C.woodDark);
      /* coal yard + hand-crane hint */
      cone(g,7,5,14,-22,2.5,10,C.coal);
      cone(g,5,3.6,12,-13,1.8,13,C.coal);
      beam(g,-22,0,16,-22,13,16,0.4,C.woodDark);
      beam(g,-22,13,16,-22,10.5,24,0.34,C.woodDark);
      beam(g,-22,10.5,24,-22,4,24,0.05,C.steelDark);
      box(g,1.6,1.8,1.6,-22,3.2,24,C.steelDark);
      /* ash / cinder pile */
      cone(g,4.5,2.8,12,24,1.4,9,0x8d8a80);
    }
    var ch1=chimney({year:yr,seed:seed,height:42,radius:2.0,
      detail:opts.detail});
    ch1.position.set(-19,0,-10);g.add(ch1);
    if(yr>=1925){
      var ch2=chimney({year:yr,seed:seed+1,height:48,radius:2.2,
        detail:opts.detail});
      ch2.position.set(-19,0,2);g.add(ch2);}
    g.userData.footprint={w:58,d:44};g.userData.heightM=48;
    g.userData.variant='municipal-steam';
    return g;
  }
  var units=opts.units||(yr<1961?4:yr<1969?5:6);
  var W=units*17+26;
  /* turbine hall (low, long, window bands) + boiler house (tall) */
  box(g,W,17,24,0,8.5,2,C.concrete);
  box(g,W+1,0.9,25,0,17.4,2,C.roofDark);
  box(g,W*0.92,34,22,0,17,-21,C.steel);
  box(g,W*0.92+1,1.0,23,0,34.5,-21,C.roofDark);
  if(!isFar){
    for(var fl=0;fl<3;fl++)
      winStrip(g,W-10,2.6,0,4.5+fl*5.2,14.06,0);
    for(var bi=0;bi<units;bi++){ /* boiler bays: vents + ducts */
      var bx=-W*0.92/2+10+bi*(W*0.92-20)/Math.max(1,units-1);
      box(g,7,10,3.2,bx,26,-8.6,C.galv);
      cyl(g,1.6,1.9,7,12,bx,37.5,-21,C.steel);
      if(yr>=1970) /* precipitator / scrubber boxes behind */
        box(g,11,15,9,bx,7.5,-37,C.equip);}
    doorSlab(g,4.5,5.5,-W/2+7,2.75,14.06,0,C.steelDark);
    doorSlab(g,4.5,5.5, W/2-7,2.75,14.06,0,C.steelDark);
  }
  /* stacks: 2 tall concrete (units grouped), beacons, plume metadata */
  var stackH=yr<1969?105:135;
  [-W*0.24,W*0.24].forEach(function(sx,si){
    var st=chimney({year:yr,seed:seed+si,height:stackH,radius:4.2,
      material:'concrete',detail:opts.detail});
    st.position.set(sx,0,-46);g.add(st);
    if(!retired)
      g.userData.dynamic.push({type:'smoke',x:sx,y:stackH+2,z:-46,
        rate:0.85,color:0xd8dcde,riseM:70});
    else
      g.userData.dynamic.push({type:'beacon',x:sx,y:stackH+1,z:-46,
        color:0xff3020,periodS:1.6,radius:0.3});
  });
  /* coal pile (elongated ridge) + conveyor + ship unloader at dock */
  var pile=cone(g,15,11,isFar?12:18,-W/2-16,5.5,-6,C.coal);pile.scale.z=2.3;
  var pile2=cone(g,11,8,isFar?12:16,-W/2-16,4,26,C.coal);pile2.scale.z=1.8;
  var conv=conveyor({year:yr,seed:seed,length:52,height:30,
    detail:opts.detail});
  conv.position.set(-W/2+2,0,-14);conv.rotation.y=-0.42;g.add(conv);
  var unl=dockCrane({year:yr,seed:seed+5,detail:opts.detail,
    height:36,reach:30,slewDeg:12});
  unl.position.set(-W/2-8,0,40);g.add(unl);
  /* switchyard beside the hall */
  var sub=substation({year:yr,seed:seed+6,detail:'far',
    width:40,depth:28,transformers:3});
  sub.position.set(W/2+26,0,2);g.add(sub);
  if(isFar)for(var fbi=0;fbi<units;fbi++){
    var fbx=-W*0.92/2+10+fbi*(W*0.92-20)/Math.max(1,units-1);
    box(g,7,10,3.2,fbx,26,-8.6,C.galv);
    if(yr>=1970)box(g,11,15,9,fbx,7.5,-37,C.equip);}
  if(!isFar){
    /* circulating-water intake / discharge hint at the river edge */
    box(g,20,3.2,7,10,1.2,34,C.concreteDark);
    for(var gi=0;gi<5;gi++)
      box(g,2.4,2.4,0.4,2.5+gi*3.8,1.5,37.6,C.steelDark);
    if(retired){ /* mothballed: boarded doors, no coal movement */
      box(g,5,5.8,0.3,-W/2+7,2.9,14.3,C.woodGrey);
      box(g,5,5.8,0.3, W/2-7,2.9,14.3,C.woodGrey);}
  }
  g.userData.footprint={w:W+95,d:105};g.userData.heightM=stackH;
  g.userData.variant=retired?'coal-retired':yr<1970?'coal-1950s':'coal-modern';
  g.userData.units=units;
  return g;
}

/* ================= registry / meta ================= */
var META={
  storageTank:{era:'1880 wood stave; 1900s riveted fixed roof; floating roof >=1923',
    dimsM:'r9 h12 default = structures.json median',confidence:'H tech gates, M form'},
  storageTankFarm:{era:'1880 small wood cluster; 1942+ spheres/bullets join',
    dimsM:'bermed cluster, pitch r*2+7',confidence:'M'},
  sphereTank:{era:'absent <1923; riveted to c.1941, welded after',
    dimsM:'r7 default, legs on piers',confidence:'H gate'},
  bulletTank:{era:'absent <1920 (estimate)',dimsM:'r2.1 len16 default',
    confidence:'L gate, H form'},
  distillationColumn:{era:'absent <1900; taller 1942+/1970+',
    dimsM:'h24-46 by era',confidence:'M'},
  pipeRack:{era:'absent <1900; 2 levels post-1945',dimsM:'len48 h5.5-7.5',
    confidence:'M'},
  flareStack:{era:'absent <1930 (estimate); 61m documented 1942 Sarnia',
    dimsM:'h34-61 default by era; userData.flame glow metadata',
    confidence:'H 1942 height, L 1930 gate'},
  refineryProcessUnit:{era:'1880 batch still house; columns+rack 1900s; flare 1930+',
    dimsM:'~86x48 modern',confidence:'M'},
  chemicalValleySkyline:{era:'<1942 early refinery; 1942-52 wartime plant; 1953+ full; 1970+ cooling towers',
    dimsM:'260 wide tile, generic no names/logos',confidence:'H timeline, M massing'},
  coolingTower:{era:'absent <1950',dimsM:'h42 r17 default',confidence:'M'},
  chimney:{era:'brick <1930; brick->concrete 1930-60; concrete+bands 1960+',
    dimsM:'h45 r2.5 default = current placeholder',confidence:'M'},
  substation:{era:'absent <1900; wood-pole to 1945; lattice/buswork after',
    dimsM:'44x32 modern',confidence:'L first date, H form'},
  grainElevator:{era:'wood crib <1927; concrete terminal 1927+ (Sarnia documented)',
    dimsM:'10 silos r3.4 h30 + 42m workhouse',confidence:'H 1927 gate'},
  cementSilos:{era:'absent <1910 (estimate, no local plant verified)',
    dimsM:'6 silos r3.1 h27 + batch tower',confidence:'L gate'},
  lumberMillHistoric:{era:'peak 1880-1910; declining to 1955; absent after',
    dimsM:'96x64 complex, sawdust burner',confidence:'M'},
  sawmill:{era:'1880-1955 steam sawmill',dimsM:'44x34',confidence:'M'},
  shipyardCrane:{era:'sheer legs <1910; lattice gantry 1910-70; mobile 1970+',
    dimsM:'gantry span26 h30',confidence:'M'},
  dockCrane:{era:'steam derrick <1930; portal 1930-70; mobile harbour 1970+; bulk only',
    dimsM:'h27-34 reach24-30',confidence:'M'},
  conveyor:{era:'open timber <1920; enclosed gallery 1920+',
    dimsM:'len40 rise to h18 default',confidence:'M'},
  waterIntake:{era:'brick pumphouse 1873+; modern filtration 1963-66 (documented)',
    dimsM:'two 36-in intakes; crib offshore +Z',confidence:'H'},
  powerPlant:{era:'municipal steam 1890-1952; coal 1953+ (St. Clair documented); retired >=2023',
    dimsM:'stacks 105-135m; units by year',confidence:'H 1953/2022, L municipal'}
};

window.PHTMIndustrial={
  builders:{
    storageTank:storageTank,
    storageTankFarm:storageTankFarm,
    sphereTank:sphereTank,
    bulletTank:bulletTank,
    distillationColumn:distillationColumn,
    pipeRack:pipeRack,
    flareStack:flareStack,
    refineryProcessUnit:refineryProcessUnit,
    chemicalValleySkyline:chemicalValleySkyline,
    coolingTower:coolingTower,
    chimney:chimney,
    substation:substation,
    grainElevator:grainElevator,
    cementSilos:cementSilos,
    lumberMillHistoric:lumberMillHistoric,
    sawmill:sawmill,
    shipyardCrane:shipyardCrane,
    dockCrane:dockCrane,
    conveyor:conveyor,
    waterIntake:waterIntake,
    powerPlant:powerPlant
  },
  meta:META
};
})();
