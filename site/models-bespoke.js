/* Port Huron Time Machine — BESPOKE custom assets (the maintainer 2026-12-24:
   custom assets based on custom landmarks/buildings/monuments/
   playgrounds — bespoke per place, not generic swaps).
   Research + per-place sources/confidence: ../research-bespoke-assets.md
   Convention (heroes-models.js / models-yard.js): THREE.Group at origin,
   ground y=0, +Z = principal front, real-world metres. Original
   procedural geometry only, written reference notes only; plain-text
   canvas signs, NO logos, no traced/shipped imagery. CC0/MIT intent.
   Every builder below is its OWN composition for ONE named place
   (its documented form, palette, equipment list, era variants) — the
   shared Batch/primitive kit is only the drawing tool, never a
   recolour-and-rename swap. Era gates live inside builders: calling
   with opts.year outside the place's life returns an empty Group with
   userData.absent=true (integrator may also cull via placement[]).
   API: window.PHTMBespoke = { builders, inventory, placement }.
   Builders accept (opts) with global THREE, or (THREE, opts). */
(function (global) {
'use strict';
var T3 = (typeof THREE !== 'undefined') ? THREE : null;

/* ---------- vertex-colour batch (same kit family as models-yard) --- */
var MATVC = null;
function vcMat(){ if(!MATVC) MATVC = new T3.MeshStandardMaterial(
  {vertexColors:true, roughness:0.93, metalness:0.0}); return MATVC; }
function rgb(hex){ return [((hex>>16)&255)/255,((hex>>8)&255)/255,(hex&255)/255]; }
function Batch(){ this.pos=[]; this.nor=[]; this.col=[]; }
Batch.prototype.tri = function(a,b,c,col){
  var ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],
      vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
  var nx=uy*vz-uz*vy, ny=uz*vx-ux*vz, nz=ux*vy-uy*vx;
  var l=Math.hypot(nx,ny,nz)||1; nx/=l; ny/=l; nz/=l;
  var P=[a,b,c];
  for(var i=0;i<3;i++){ this.pos.push(P[i][0],P[i][1],P[i][2]);
    this.nor.push(nx,ny,nz); this.col.push(col[0],col[1],col[2]); } };
Batch.prototype.quad = function(a,b,c,d,col){ this.tri(a,b,c,col); this.tri(a,c,d,col); };
function xform(pts,x,y,z,rx,ry,rz){
  var e=new T3.Euler(rx||0,ry||0,rz||0),
      m=new T3.Matrix4().makeRotationFromEuler(e);
  m.setPosition(x||0,y||0,z||0);
  return pts.map(function(p){ var v=new T3.Vector3(p[0],p[1],p[2]);
    v.applyMatrix4(m); return [v.x,v.y,v.z]; }); }
Batch.prototype.box = function(w,h,d,x,y,z,hex,rx,ry,rz){
  var a=w/2,b=h/2,c=d/2,col=typeof hex==='number'?rgb(hex):hex;
  var P=xform([[-a,-b,-c],[a,-b,-c],[a,b,-c],[-a,b,-c],
               [-a,-b,c],[a,-b,c],[a,b,c],[-a,b,c]],x,y,z,rx,ry,rz);
  var F=[[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[3,2,6,7],[4,5,1,0]];
  for(var i=0;i<6;i++){ var f=F[i];
    this.quad(P[f[0]],P[f[1]],P[f[2]],P[f[3]],col); } return this; };
Batch.prototype.cyl = function(rt,rb,h,seg,x,y,z,hex,rx,ry,rz,capT,capB){
  var col=typeof hex==='number'?rgb(hex):hex,top=[],bot=[],i,a;
  for(i=0;i<seg;i++){ a=i/seg*Math.PI*2;
    top.push([Math.cos(a)*rt,h/2,Math.sin(a)*rt]);
    bot.push([Math.cos(a)*rb,-h/2,Math.sin(a)*rb]); }
  var T=xform(top,x,y,z,rx,ry,rz), B=xform(bot,x,y,z,rx,ry,rz);
  var ct=xform([[0,h/2,0]],x,y,z,rx,ry,rz)[0],
      cb=xform([[0,-h/2,0]],x,y,z,rx,ry,rz)[0];
  for(i=0;i<seg;i++){ var j=(i+1)%seg;
    this.quad(B[i],B[j],T[j],T[i],col);
    if(capT!==false) this.tri(ct,T[i],T[j],col);
    if(capB) this.tri(cb,B[j],B[i],col); }
  return this; };
Batch.prototype.sph = function(r,x,y,z,hex,sy,seg){
  var col=typeof hex==='number'?rgb(hex):hex,n=seg||9,m=5,rows=[],i,j;
  for(i=0;i<=m;i++){ var ph=i/m*Math.PI,row=[];
    for(j=0;j<n;j++){ var th=j/n*Math.PI*2;
      row.push([x+Math.sin(ph)*Math.cos(th)*r,
                y+Math.cos(ph)*r*(sy||1),
                z+Math.sin(ph)*Math.sin(th)*r]); }
    rows.push(row); }
  for(i=0;i<m;i++) for(j=0;j<n;j++){ var k=(j+1)%n;
    this.quad(rows[i][j],rows[i][k],rows[i+1][k],rows[i+1][j],col); }
  return this; };
Batch.prototype.tube = function(x0,y0,z0,x1,y1,z1,r,hex,seg){
  var dx=x1-x0,dy=y1-y0,dz=z1-z0,len=Math.hypot(dx,dy,dz);
  if(len<1e-6) return this;
  var dir=new T3.Vector3(dx/len,dy/len,dz/len);
  var q=new T3.Quaternion().setFromUnitVectors(new T3.Vector3(0,1,0),dir);
  var e=new T3.Euler().setFromQuaternion(q);
  return this.cyl(r,r,len,seg||6,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,
    hex,e.x,e.y,e.z,false,false); };
/* flat ground disc / ring segment (plazas, pads, courts) */
Batch.prototype.disc = function(r,x,y,z,hex,seg,rIn){
  var col=rgb(hex),n=seg||20,i;
  for(i=0;i<n;i++){ var a0=i/n*Math.PI*2,a1=(i+1)/n*Math.PI*2;
    if(rIn){ this.quad([x+Math.cos(a0)*rIn,y,z+Math.sin(a0)*rIn],
      [x+Math.cos(a1)*rIn,y,z+Math.sin(a1)*rIn],
      [x+Math.cos(a1)*r,y,z+Math.sin(a1)*r],
      [x+Math.cos(a0)*r,y,z+Math.sin(a0)*r],col); }
    else this.tri([x,y,z],[x+Math.cos(a1)*r,y,z+Math.sin(a1)*r],
      [x+Math.cos(a0)*r,y,z+Math.sin(a0)*r],col); }
  return this; };
Batch.prototype.build = function(name){
  var g=new T3.BufferGeometry();
  g.setAttribute('position',new T3.Float32BufferAttribute(this.pos,3));
  g.setAttribute('normal',new T3.Float32BufferAttribute(this.nor,3));
  g.setAttribute('color',new T3.Float32BufferAttribute(this.col,3));
  var m=new T3.Mesh(g,vcMat());
  m.castShadow=true; m.receiveShadow=true; if(name)m.name=name; return m; };

function grp(key,year,variant,absent){
  var g=new T3.Group(); g.name='bespoke:'+key;
  g.userData={bespoke:key,year:year,variant:variant||null,absent:!!absent};
  return g; }
function done(g,b){ if(b&&b.pos.length) g.add(b.build(g.name)); return g; }
function yr(o){ return (o&&typeof o.year==='number')?o.year:2026; }
/* plain-text sign plane (no logos); returns mesh or null headless */
function signMesh(w,h,lines,bg,fg,x,y,z,ry){
  if(typeof document==='undefined'||!document.createElement) return null;
  var cv=document.createElement('canvas'); cv.width=512;
  cv.height=Math.max(64,Math.round(512*h/w));
  var cx=cv.getContext('2d');
  cx.fillStyle=bg; cx.fillRect(0,0,cv.width,cv.height);
  cx.strokeStyle=fg; cx.lineWidth=10;
  cx.strokeRect(8,8,cv.width-16,cv.height-16);
  cx.fillStyle=fg; cx.textAlign='center'; cx.textBaseline='middle';
  var n=lines.length;
  lines.forEach(function(s,i){
    var fs=Math.min(cv.height/(n+0.6), cv.width/Math.max(6,s.length)*1.55);
    cx.font='bold '+Math.round(fs)+'px sans-serif';
    cx.fillText(s,cv.width/2,cv.height*(i+0.5)/n); });
  var tex=new T3.CanvasTexture(cv);
  if('colorSpace' in tex&&T3.SRGBColorSpace) tex.colorSpace=T3.SRGBColorSpace;
  var m=new T3.Mesh(new T3.PlaneGeometry(w,h),
    new T3.MeshStandardMaterial({map:tex,roughness:0.85}));
  m.position.set(x,y,z); m.rotation.y=ry||0; m.castShadow=true; return m; }
function addSign(g,w,h,lines,bg,fg,x,y,z,ry){
  var m=signMesh(w,h,lines,bg,fg,x,y,z,ry); if(m)g.add(m); return g; }

/* ---------- shared drawing primitives (form language only) -------- */
/* standing figure, h metres, stone/bronze; pose: 'attention'|'flag'|
   'raised'|'seated' — each monument composes its own */
function figure(b,x,y,z,h,hex,pose,ry){
  var c=Math.cos(ry||0),s=Math.sin(ry||0);
  function P(dx,dy,dz){ return [x+dx*c+dz*s, y+dy, z-dx*s+dz*c]; }
  function tube(a,bb,r){ var A=P(a[0],a[1],a[2]),B=P(bb[0],bb[1],bb[2]);
    b.tube(A[0],A[1],A[2],B[0],B[1],B[2],r,hex,6); }
  var u=h/1.8;
  if(pose==='seated'){
    tube([-0.11*u,0.48*u,0],[-0.11*u,0.48*u,0.42*u],0.075*u);
    tube([ 0.11*u,0.48*u,0],[ 0.11*u,0.48*u,0.42*u],0.075*u);
    tube([-0.11*u,0.48*u,0.42*u],[-0.11*u,0.02*u,0.44*u],0.06*u);
    tube([ 0.11*u,0.48*u,0.42*u],[ 0.11*u,0.02*u,0.44*u],0.06*u);
    tube([0,0.5*u,0],[0,1.05*u,-0.03*u],0.16*u);
    tube([-0.2*u,1.0*u,0],[-0.26*u,0.62*u,0.3*u],0.055*u);
    tube([ 0.2*u,1.0*u,0],[ 0.26*u,0.62*u,0.3*u],0.055*u);
    var hp=P(0,1.24*u,0); b.sph(0.115*u,hp[0],hp[1],hp[2],hex,1.15,8);
    return; }
  tube([-0.1*u,0.02*u,0],[-0.11*u,0.85*u,0],0.075*u);
  tube([ 0.1*u,0.02*u,0],[ 0.11*u,0.85*u,0],0.075*u);
  tube([0,0.82*u,0],[0,1.42*u,0],0.17*u);            /* torso/coat */
  b.box(0.42*u,0.5*u,0.24*u,x,y+0.95*u,z,hex,0,ry||0,0); /* coat skirt */
  if(pose==='raised'){
    tube([-0.2*u,1.38*u,0],[-0.3*u,0.95*u,0.05*u],0.055*u);
    tube([ 0.2*u,1.38*u,0],[ 0.42*u,1.78*u,0.1*u],0.055*u);
  } else if(pose==='flag'){
    tube([-0.2*u,1.38*u,0],[-0.28*u,1.0*u,0.18*u],0.055*u);
    tube([ 0.2*u,1.38*u,0],[ 0.3*u,1.12*u,0.2*u],0.055*u);
  } else {
    tube([-0.2*u,1.38*u,0],[-0.26*u,0.92*u,0.02*u],0.055*u);
    tube([ 0.2*u,1.38*u,0],[ 0.26*u,0.92*u,0.02*u],0.055*u);
  }
  var hp2=P(0,1.62*u,0); b.sph(0.115*u,hp2[0],hp2[1],hp2[2],hex,1.15,8);
  var cap=P(0,1.72*u,0.01*u);
  b.cyl(0.13*u,0.14*u,0.09*u,8,cap[0],cap[1],cap[2],hex,0,0,0,true,false);
}
/* national flags as plain geometry (no emblem tracing) */
function flagUS(b,x,y,z,w,ry){
  var h=w*0.53,c=Math.cos(ry||0),s=Math.sin(ry||0);
  for(var i=0;i<7;i++){ var dy=y-h/2+h*(i+0.5)/7;
    b.box(w,h/7,0.02,x,dy,z,i%2?0xf2f0e8:0xb22234,0,ry||0,0); }
  b.box(w*0.42,h*0.54,0.03,x-w*0.29*c,y+h*0.23,z+w*0.29*s,0x3c3b6e,0,ry||0,0); }
function flagCA(b,x,y,z,w,ry){
  var h=w*0.5;
  b.box(w,h,0.02,x,y,z,0xf5f5f5,0,ry||0,0);
  var c=Math.cos(ry||0),s=Math.sin(ry||0);
  b.box(w*0.25,h,0.03,x-w*0.375*c,y,z+w*0.375*s,0xd80621,0,ry||0,0);
  b.box(w*0.25,h,0.03,x+w*0.375*c,y,z-w*0.375*s,0xd80621,0,ry||0,0);
  b.box(w*0.16,h*0.34,0.03,x,y,z,0xd80621,0,ry||0,Math.PI/4); }
function flagpole(b,x,z,h,flag,w){
  b.cyl(0.05,0.08,h,8,x,h/2,z,0xb8bcc0,0,0,0,true,false);
  b.sph(0.09,x,h+0.08,z,0xc9a227,1,7);
  if(flag==='US') flagUS(b,x+(w||1.8)/2+0.06,h-(w||1.8)*0.28,z,w||1.8,0);
  if(flag==='CA') flagCA(b,x+(w||1.8)/2+0.06,h-(w||1.8)*0.27,z,w||1.8,0); }
/* cannon: barrel along +Z on field carriage, wheelR, barrelL */
function cannon(b,x,z,ry,barrelL,wheelR,hexBarrel,hexCarriage){
  var c=Math.cos(ry),s=Math.sin(ry);
  function P(dx,dy,dz){ return [x+dx*c+dz*s,dy,z-dx*s+dz*c]; }
  var a=P(0,wheelR+0.35,-barrelL*0.42),bb=P(0,wheelR+0.62,barrelL*0.58);
  b.tube(a[0],a[1],a[2],bb[0],bb[1],bb[2],0.14,hexBarrel,9);
  var m=P(0,wheelR+0.62,barrelL*0.58);
  b.sph(0.17,m[0],m[1],m[2],hexBarrel,1,8);
  [-0.62,0.62].forEach(function(dx){
    var w=P(dx,wheelR,0);
    b.cyl(wheelR,wheelR,0.09,14,w[0],w[1],w[2],hexCarriage,0,ry,Math.PI/2,true,true);
    b.cyl(0.1,0.1,0.14,8,w[0],w[1],w[2],hexBarrel,0,ry,Math.PI/2,true,true); });
  var t=P(0,0.32,-barrelL*0.62),t2=P(0,wheelR+0.3,-barrelL*0.1);
  b.tube(t[0],t[1],t[2],t2[0],t2[1],t2[2],0.09,hexCarriage,6); }
/* open pavilion: posts, roof form 'hip'|'gable'|'flat'|'pyramid' */
function pavilion(b,w,d,postH,roof,hexPost,hexRoof,x,z,ry,tables){
  x=x||0; z=z||0; ry=ry||0;
  var c=Math.cos(ry),s=Math.sin(ry);
  function P(dx,dy,dz){ return [x+dx*c+dz*s,dy,z-dx*s+dz*c]; }
  [[-w/2+0.3,-d/2+0.3],[w/2-0.3,-d/2+0.3],[-w/2+0.3,d/2-0.3],[w/2-0.3,d/2-0.3],
   [0,-d/2+0.3],[0,d/2-0.3]].forEach(function(p){
    if(w<7&&(p[0]===0)) return;
    var q=P(p[0],postH/2,p[1]);
    b.box(0.18,postH,0.18,q[0],q[1],q[2],hexPost,0,ry,0); });
  b.box(w+0.4,0.14,d+0.4,x,0.07,z,0xb9b3a6,0,ry,0);       /* slab */
  if(roof==='gable'){
    var oz=d*0.24, ox1=-oz*s, oz1=oz*c, ox2=oz*s, oz2=-oz*c;
    b.box(w+0.9,0.12,d*0.62,x+ox1,postH+d*0.15,z+oz1,hexRoof,0.52,ry,0);
    b.box(w+0.9,0.12,d*0.62,x+ox2,postH+d*0.15,z+oz2,hexRoof,-0.52,ry,0);
  } else if(roof==='flat'){
    b.box(w+0.8,0.18,d+0.8,x,postH+0.1,z,hexRoof,0,ry,0);
  } else { /* hip / pyramid: stacked shrinking slabs read as hip */
    var steps=4,i;
    for(i=0;i<steps;i++){ var f=1-i/(steps+0.6);
      b.box((w+0.9)*f,0.16,(d+0.9)*f,x,postH+0.12+i*(Math.min(w,d)*0.11),
        z,hexRoof,0,ry,0); }
    b.sph(0.16,x,postH+0.12+steps*Math.min(w,d)*0.11+0.1,z,hexPost,1,7); }
  if(tables) for(var t=0;t<tables;t++){
    var tx=x+(t-(tables-1)/2)*(w/Math.max(2,tables))*0.8;
    b.box(1.8,0.08,0.9,tx,0.78,z,0x8a6b4a,0,ry,0);
    b.box(1.8,0.07,0.3,tx,0.48,z-0.62,0x8a6b4a,0,ry,0);
    b.box(1.8,0.07,0.3,tx,0.48,z+0.62,0x8a6b4a,0,ry,0);
    b.box(0.1,0.78,0.8,tx-0.7,0.39,z,0x5c4a36,0,ry,0);
    b.box(0.1,0.78,0.8,tx+0.7,0.39,z,0x5c4a36,0,ry,0); } }
/* swing bay */
function swings(b,x,z,ry,n,hexFrame,hexSeat,baby){
  var c=Math.cos(ry),s=Math.sin(ry);
  function P(dx,dy,dz){ return [x+dx*c+dz*s,dy,z-dx*s+dz*c]; }
  var W=n*1.15+0.8;
  [-W/2,W/2].forEach(function(dx){
    var a=P(dx,0,-0.55),bb=P(dx,2.5,0),d=P(dx,0,0.55);
    b.tube(a[0],a[1],a[2],bb[0],bb[1],bb[2],0.045,hexFrame,6);
    b.tube(d[0],d[1],d[2],bb[0],bb[1],bb[2],0.045,hexFrame,6); });
  var t0=P(-W/2,2.5,0),t1=P(W/2,2.5,0);
  b.tube(t0[0],t0[1],t0[2],t1[0],t1[1],t1[2],0.05,hexFrame,6);
  for(var i=0;i<n;i++){ var dx=(i-(n-1)/2)*1.15;
    [-0.22,0.22].forEach(function(o){
      var a=P(dx+o,2.48,0),bb=P(dx+o,0.62,0.12);
      b.tube(a[0],a[1],a[2],bb[0],bb[1],bb[2],0.014,0x777777,4); });
    var q=P(dx,0.58,0.12);
    if(baby&&i===n-1){ b.box(0.46,0.42,0.4,q[0],q[1]+0.12,q[2],hexSeat,0,ry,0); }
    else b.box(0.5,0.05,0.22,q[0],q[1],q[2],hexSeat,0,ry,0); } }
/* slide chute from deck height h at (x,z) toward +Z local */
function slide(b,x,z,ry,h,hex,w){
  w=w||0.55; var len=h*1.9;
  b.box(w,0.07,len,x+Math.sin(ry)*len/2,h/2+0.15,z+Math.cos(ry)*len/2,
    hex,Math.atan2(h,len),ry,0);
  [-w/2,w/2].forEach(function(o){
    b.box(0.05,0.22,len,x+o*Math.cos(ry)+Math.sin(ry)*len/2,h/2+0.28,
      z-o*Math.sin(ry)+Math.cos(ry)*len/2,hex,Math.atan2(h,len),ry,0); }); }
/* play deck tower */
function deck(b,x,z,w,d,h,hexPost,hexDeck,hexRoof){
  [[-w/2,-d/2],[w/2,-d/2],[-w/2,d/2],[w/2,d/2]].forEach(function(p){
    b.cyl(0.06,0.06,h,6,x+p[0],h/2,z+p[1],hexPost,0,0,0,true,false); });
  b.box(w+0.25,0.12,d+0.25,x,h,z,hexDeck,0,0,0);
  /* rails */
  b.box(w+0.25,0.05,0.05,x,h+0.75,z-d/2,hexPost,0,0,0);
  b.box(0.05,0.05,d+0.25,x-w/2,h+0.75,z,hexPost,0,0,0);
  b.box(0.05,0.05,d+0.25,x+w/2,h+0.75,z,hexPost,0,0,0);
  if(hexRoof){ b.cyl(0.05,Math.max(w,d)*0.85,0.85,4,x,h+1.55,z,hexRoof,
    0,Math.PI/4,0,true,false);
    [[-w/2,-d/2],[w/2,-d/2],[-w/2,d/2],[w/2,d/2]].forEach(function(p){
      b.cyl(0.04,0.04,1.15,5,x+p[0],h+0.57,z+p[1],hexPost,0,0,0,true,false); }); } }
function climber(b,x,z,r,h,hex){ /* dome climber */
  var i,j;
  for(i=0;i<6;i++){ var a=i/6*Math.PI;
    var pts=[];
    for(j=0;j<=6;j++){ var t=j/6*Math.PI;
      pts.push([x+Math.cos(a)*Math.cos(t)*r,Math.sin(t)*h,
                z+Math.sin(a)*Math.cos(t)*r]); }
    for(j=0;j<6;j++) b.tube(pts[j][0],pts[j][1],pts[j][2],
      pts[j+1][0],pts[j+1][1],pts[j+1][2],0.03,hex,5); }
  [0.45,0.75].forEach(function(f){
    var rr=r*Math.sqrt(1-f*f);
    for(i=0;i<10;i++){ var a0=i/10*Math.PI*2,a1=(i+1)/10*Math.PI*2;
      b.tube(x+Math.cos(a0)*rr,h*f,z+Math.sin(a0)*rr,
             x+Math.cos(a1)*rr,h*f,z+Math.sin(a1)*rr,0.025,hex,4); } }); }
function boulder(b,x,z,r,hex){
  b.sph(r,x,r*0.55,z,hex,0.78,9);
  b.sph(r*0.62,x+r*0.55,r*0.42,z+r*0.3,hex,0.8,8);
  b.sph(r*0.45,x-r*0.6,r*0.35,z-r*0.25,hex,0.85,8); }
function plaque(b,x,z,ry,hexStone){
  b.box(0.9,0.75,0.14,x,0.62,z,hexStone||0x8d9299,-0.42,ry,0);
  b.box(0.16,0.55,0.16,x-Math.sin(ry)*0.12,0.27,z-Math.cos(ry)*0.12,
    0x555b61,0,ry,0); }

var BUILDERS = {};

/* ==================================================================
   PORT HURON — Pine Grove Park memorial cluster
   ================================================================== */
/* Soldiers' & Sailors' Monument, 1893: tall granite shaft, soldier
   with flag on top, infantryman + sailor statues flanking the base,
   bronze eagle/flags plaque, Parrott guns from Vicksburg at base.
   SE corner of park (1941 WPA guide). */
BUILDERS.pineGroveSoldiersSailors1893 = function(o){
  var y=yr(o), g=grp('pineGroveSoldiersSailors1893',y);
  if(y<1893) return grp('pineGroveSoldiersSailors1893',y,null,true);
  var b=new Batch(), GR=0x9aa0a6, GRD=0x767d85;
  b.disc(4.6,0,0.03,0,0xcac2b0,24);
  b.box(3.6,0.45,3.6,0,0.22,0,GRD,0,0,0);
  b.box(2.9,0.5,2.9,0,0.68,0,GR,0,0,0);
  b.box(2.2,1.7,2.2,0,1.78,0,GR,0,0,0);            /* inscribed die */
  b.box(1.5,0.5,0.18,0,1.95,1.14,0x6e5a33,0,0,0);  /* bronze plaque */
  b.sph(0.34,0,2.45,1.16,0x8a713d,0.8,8);          /* eagle relief mass */
  b.box(2.5,0.35,2.5,0,2.8,0,GRD,0,0,0);
  b.cyl(0.42,0.62,5.6,10,0,5.75,0,GR,0,0,0,true,false); /* shaft */
  b.box(1.25,0.4,1.25,0,8.72,0,GRD,0,0,0);
  figure(b,0,8.92,0,2.15,GRD,'flag',0);             /* soldier + flag */
  b.cyl(0.03,0.03,2.6,5,0.42,10.0,0.25,GRD,0,0,0.1,true,false);
  flagUS(b,0.95,10.75,0.25,1.05,0);
  figure(b,-1.85,0.45,0.85,1.85,GRD,'attention',0.5);  /* infantryman */
  figure(b, 1.85,0.45,0.85,1.85,GRD,'attention',-0.5); /* sailor */
  cannon(b,-2.5,2.6,0.35,2.6,0.52,0x2e2e30,0x4a3b28);  /* Parrott guns */
  cannon(b, 2.5,2.6,-0.35,2.6,0.52,0x2e2e30,0x4a3b28);
  return done(g,b); };
/* Memorial Tablet + Eternal Flame: wooden tablet 1940s elsewhere,
   marble version dedicated 1948, moved to Pine Grove 1968, names
   wall (594 names by 2021), eternal flame dedicated 25 May 2015.
   Builder shows the Pine Grove arrangement; pre-1968 absent here. */
BUILDERS.pineGroveMemorialTabletFlame = function(o){
  var y=yr(o), g=grp('pineGroveMemorialTabletFlame',y,
    y>=2015?'tablet+flame':'tablet');
  if(y<1968) return grp('pineGroveMemorialTabletFlame',y,null,true);
  var b=new Batch(), M=0xd8d5cc, MD=0x3a3f45;
  b.box(13,0.14,7,0,0.07,0,0xb9b3a6,0,0,0);          /* plaza */
  /* central obelisk tablet */
  b.box(2.6,0.5,1.6,0,0.32,-1.6,M,0,0,0);
  b.cyl(0.12,0.85,3.9,4,0,2.5,-1.6,M,0,Math.PI/4,0,true,false);
  b.box(1.7,1.1,0.12,0,1.5,-0.95,MD,0,0,0);          /* inscription panel */
  /* flanking name walls, angled wings */
  [-1,1].forEach(function(s){
    b.box(4.6,1.55,0.42,s*3.9,0.95,-0.7,MD,0,-s*0.32,0);
    b.box(4.8,0.22,0.6,s*3.9,1.82,-0.7,M,0,-s*0.32,0);
    b.box(4.8,0.3,0.65,s*3.9,0.22,-0.7,M,0,-s*0.32,0); });
  if(y>=2015){ /* eternal flame bowl on pedestal, front centre */
    b.cyl(0.34,0.5,1.05,10,0,0.66,1.5,MD,0,0,0,true,false);
    b.cyl(0.52,0.3,0.3,10,0,1.32,1.5,0x6e5a33,0,0,0,true,false);
    b.cyl(0.02,0.2,0.55,8,0,1.72,1.5,0xff8c2e,0,0,0,true,false);
    b.cyl(0.01,0.1,0.38,7,0,1.68,1.5,0xffd23e,0,0,0,true,false);
    plaque(b,1.5,2.3,0.4); }
  flagpole(b,-5.6,-2.4,8.5,'US',2.0);
  flagpole(b, 5.6,-2.4,8.5,null);                     /* POW/MIA pole, plain dark flag */
  b.box(1.7,1.0,0.03,6.5,7.6,-2.4,0x1c1c22,0,0,0);
  return done(g,b); };
/* Edison Memorial Boulder, 1929: 12 ft, 38 tons, NE corner. */
BUILDERS.pineGroveEdisonBoulder1929 = function(o){
  var y=yr(o), g=grp('pineGroveEdisonBoulder1929',y);
  if(y<1929) return grp('pineGroveEdisonBoulder1929',y,null,true);
  var b=new Batch();
  b.disc(3.4,0,0.03,0,0x9aa578,20);
  boulder(b,0,0,1.95,0x8b8578);
  b.box(1.15,0.8,0.1,0,1.15,1.62,0x6e5a33,-0.18,0,0); /* bronze tablet */
  plaque(b,2.1,1.7,0.5);
  return done(g,b); };
/* Anchor memorial + flag display by the lightship berth (documented
   existence; form estimated — see research gaps). */
BUILDERS.pineGroveAnchorFlags = function(o){
  var y=yr(o), g=grp('pineGroveAnchorFlags',y);
  if(y<1972) return grp('pineGroveAnchorFlags',y,null,true);
  var b=new Batch(), IRON=0x33373c;
  b.box(5.5,0.16,3.4,0,0.08,0,0xb9b3a6,0,0,0);
  b.box(1.5,0.7,1.0,0,0.5,0,0x8d9299,0,0,0);
  b.tube(0,0.8,0,0,3.1,0,0.11,IRON,8);               /* shank */
  b.tube(-0.85,2.75,0,0.85,2.75,0,0.08,IRON,7);      /* stock */
  b.cyl(0.3,0.3,0.1,12,0,3.35,0,IRON,Math.PI/2,0,0,true,true); /* ring */
  [-1,1].forEach(function(s){
    b.tube(0,0.95,0,s*1.15,1.35,0,0.09,IRON,7);      /* arms */
    b.box(0.55,0.5,0.1,s*1.28,1.55,0,IRON,0,0,s*0.5); }); /* flukes */
  flagpole(b,-2.3,-1.0,7.5,'US',1.7);
  flagpole(b, 2.3,-1.0,7.5,'CA',1.7);
  plaque(b,1.4,1.5,0.3);
  return done(g,b); };
/* Pine Grove gazebo: signature wedding/photo gazebo (form estimated:
   white octagon, dark shingled bell roof). */
BUILDERS.pineGroveGazebo = function(o){
  var y=yr(o), g=grp('pineGroveGazebo',y);
  if(y<1920) return grp('pineGroveGazebo',y,null,true);
  var b=new Batch(), W=0xf2efe6, ROOF=0x4c4238;
  b.cyl(2.9,3.05,0.35,8,0,0.17,0,0xb9b3a6,0,Math.PI/8,0,true,false);
  for(var i=0;i<8;i++){ var a=i/8*Math.PI*2+Math.PI/8;
    var x=Math.cos(a)*2.55,z=Math.sin(a)*2.55;
    b.cyl(0.09,0.09,2.7,7,x,1.7,z,W,0,0,0,true,false);
    var a2=(i+1)/8*Math.PI*2+Math.PI/8;
    if(i!==1){ /* leave entry bay open */
      b.tube(x,1.05,z,Math.cos(a2)*2.55,1.05,Math.sin(a2)*2.55,0.035,W,5);
      b.tube(x,0.5,z,Math.cos(a2)*2.55,0.5,Math.sin(a2)*2.55,0.03,W,5); } }
  b.cyl(0.25,3.35,1.5,8,0,3.85,0,ROOF,0,Math.PI/8,0,true,false);
  b.cyl(0.55,0.85,0.55,8,0,4.75,0,ROOF,0,Math.PI/8,0,true,false);
  b.sph(0.14,0,5.2,0,0xc9a227,1,7);
  return done(g,b); };
/* Pine Grove rentable pavilion + concession/bathroom block. */
BUILDERS.pineGrovePavilion = function(o){
  var y=yr(o), g=grp('pineGrovePavilion',y);
  if(y<1921) return grp('pineGrovePavilion',y,null,true);
  var b=new Batch();
  pavilion(b,13,7,3.1,'hip',0xe8e2d4,0x5a4a3a,0,0,0,4);
  b.box(4.2,2.9,3.4,-8.6,1.45,-0.5,0xd9cfba,0,0,0);  /* bath/concession */
  b.box(4.7,0.18,3.9,-8.6,3.05,-0.5,0x5a4a3a,0,0,0);
  b.box(2.6,1.1,0.1,-8.6,1.85,1.25,0x2e3438,0,0,0);  /* serving hatch */
  return done(g,b); };
/* Old circular brick stage / mini-amphitheatre, south end
   (whispering-gallery; form estimated). */
BUILDERS.pineGroveBrickStage = function(o){
  var y=yr(o), g=grp('pineGroveBrickStage',y);
  if(y<1930) return grp('pineGroveBrickStage',y,null,true);
  var b=new Batch(), BR=0x9a5a44;
  b.cyl(4.4,4.6,0.55,22,0,0.27,0,BR,0,0,0,true,false);
  b.disc(4.35,0,0.56,0,0xb9a68e,22);
  var i;
  for(i=0;i<16;i++){ var a=Math.PI*0.15+i/16*Math.PI*1.35;
    b.box(1.55,1.15,0.42,Math.cos(a)*4.75,1.1,Math.sin(a)*4.75,BR,0,-a+Math.PI/2,0); }
  for(i=0;i<3;i++) b.disc(6.2+i*1.15,0,0.1+i*0.02,1.2,0x8fa06a,22,5.6+i*1.15);
  return done(g,b); };
/* Pine Grove playground: multi-deck climber + slides + swings +
   spinner; older wooden-fort character pre-1990 (observed-reference). */
BUILDERS.pineGrovePlayground = function(o){
  var y=yr(o), g=grp('pineGrovePlayground',y,y<1990?'wooden-fort':'modern');
  if(y<1921) return grp('pineGrovePlayground',y,null,true);
  var b=new Batch();
  b.box(17,0.1,11,0,0.05,0,y<1990?0xc9b489:0x7d9b6a,0,0,0);
  if(y<1990){
    deck(b,-3,0,3.2,3.2,1.7,0x8a6b4a,0xa07a52,0x6e5238);
    deck(b,0.6,-0.6,2.4,2.4,1.15,0x8a6b4a,0xa07a52,null);
    slide(b,-3,1.7,0,1.7,0xb8bcc0,0.6);              /* steel slide */
    swings(b,4.6,-2.4,0.2,4,0x5c666e,0x33373c,false);
    b.cyl(0.07,0.07,0.85,6,4.4,0.42,2.2,0x5c666e,0,0,0,true,false);
    b.cyl(1.05,1.05,0.09,14,4.4,0.9,2.2,0x8a3324,0,0,0,true,false); /* merry-go-round */
  } else {
    deck(b,-3.4,-0.5,2.8,2.8,1.9,0x2e6da4,0xd8b13c,0xc0392b);
    deck(b,-0.4,0.4,2.4,2.4,1.35,0x2e6da4,0xd8b13c,0xc0392b);
    b.box(3.4,0.14,1.0,-1.9,1.62,-0.05,0x2e6da4,0,0.28,0); /* bridge */
    slide(b,-3.4,1.0,0,1.9,0xc0392b,0.62);
    slide(b,-0.4,1.7,0.5,1.35,0x2e8b57,0.58);
    climber(b,2.6,-2.2,1.5,1.9,0xd8b13c);
    swings(b,4.8,1.6,-0.15,4,0x2e6da4,0x22262a,true);
    b.cyl(0.06,0.06,0.8,6,1.8,0.4,2.8,0x5c666e,0,0,0,true,false);
    b.cyl(0.95,0.95,0.09,14,1.8,0.86,2.8,0x2e8b57,0,0,0,true,false);
  }
  return done(g,b); };
/* Pine Grove shuffleboard courts (documented amenity). */
BUILDERS.pineGroveShuffleboard = function(o){
  var y=yr(o), g=grp('pineGroveShuffleboard',y);
  if(y<1930) return grp('pineGroveShuffleboard',y,null,true);
  var b=new Batch();
  for(var i=0;i<4;i++){ var x=(i-1.5)*2.1;
    b.box(1.83,0.09,15.2,x,0.045,0,0x9db3a8,0,0,0);
    b.box(1.5,0.11,0.06,x,0.06,-5.4,0xf2f0e8,0,0,0);
    b.box(1.5,0.11,0.06,x,0.06,5.4,0xf2f0e8,0,0,0);
    b.disc(0.42,x,0.11,-6.6,0xf2f0e8,12,0.3);
    b.disc(0.42,x,0.11,6.6,0xf2f0e8,12,0.3); }
  b.box(9.4,0.5,0.35,0,0.25,-8.1,0x8a6b4a,0,0,0);   /* score bench */
  return done(g,b); };

/* ==================================================================
   PORT HURON — Edison Parkway / International Flag Plaza cluster
   ================================================================== */
/* Blue Water Maiden: green-patinated bronze figure, arm raised, on a
   boulder/fountain rock. 1964/66 Kiefer Park fountain -> 1981 MOC
   front -> 2010 north end of Edison Parkway (era variant by year). */
BUILDERS.blueWaterMaiden = function(o){
  var y=yr(o), v=y<1981?'kiefer-fountain':(y<2010?'moc-front':'parkway-boulder');
  var g=grp('blueWaterMaiden',y,v);
  if(y<1964) return grp('blueWaterMaiden',y,null,true);
  var b=new Batch(), BZ=0x4f7d6a;
  if(v==='kiefer-fountain'){
    b.cyl(3.4,3.7,0.75,18,0,0.37,0,0xb9b3a6,0,0,0,true,false);
    b.disc(3.15,0,0.72,0,0x3e7ea6,18);
    boulder(b,0,0,1.35,0x8b8578);
    figure(b,0,1.85,0,1.95,BZ,'raised',0.4);
  } else {
    b.disc(3.0,0,0.04,0,0x9aa578,18);
    boulder(b,0,0,1.75,0x8b8578);
    figure(b,0,2.35,0,2.05,BZ,'raised',0.4);
    plaque(b,-1.7,1.9,0.45); plaque(b,1.7,1.9,-0.45);
  }
  return done(g,b); };
/* Young Thomas Edison statue at the Depot Museum (bronze boy on
   pedestal; era estimated with museum opening 2001). */
BUILDERS.youngEdisonStatue = function(o){
  var y=yr(o), g=grp('youngEdisonStatue',y);
  if(y<2001) return grp('youngEdisonStatue',y,null,true);
  var b=new Batch(), BZ=0x5d4a2f;
  b.box(1.5,0.35,1.5,0,0.17,0,0x8d9299,0,0,0);
  b.box(1.05,1.05,1.05,0,0.87,0,0x9aa0a6,0,0,0);
  figure(b,0,1.4,0,1.45,BZ,'attention',0.25);
  b.box(0.34,0.44,0.09,0.32,2.05,0.3,0x7a6238,0.2,0.25,0); /* book/papers */
  plaque(b,1.3,1.1,0.4);
  return done(g,b); };
/* Sailors Memorial / Great Storm of 1913: ship propeller blade,
   erected 2013, Flag Plaza. */
BUILDERS.sailorsPropellerMemorial2013 = function(o){
  var y=yr(o), g=grp('sailorsPropellerMemorial2013',y);
  if(y<2013) return grp('sailorsPropellerMemorial2013',y,null,true);
  var b=new Batch(), BZ=0x6e5a33;
  b.box(3.4,0.35,2.2,0,0.17,0,0x8d9299,0,0,0);
  b.box(1.1,0.8,0.9,0,0.72,-0.2,0x767d85,0,0,0);
  /* single great blade, twisted, rising from hub */
  b.cyl(0.34,0.42,0.7,10,0,1.45,-0.2,BZ,Math.PI/2,0,0,true,true);
  b.box(1.35,3.1,0.16,0.28,3.15,-0.2,BZ,0,0.35,-0.22);
  b.box(1.05,1.6,0.14,-0.55,0.95,-0.2,BZ,0,0.3,0.85);
  plaque(b,1.9,1.2,0.4);
  return done(g,b); };
/* Tuskegee Airmen Memorial, dedicated 28 Aug 2021, Flag Plaza:
   black granite monument (observed-reference). */
BUILDERS.tuskegeeAirmenMemorial2021 = function(o){
  var y=yr(o), g=grp('tuskegeeAirmenMemorial2021',y);
  if(y<2021) return grp('tuskegeeAirmenMemorial2021',y,null,true);
  var b=new Batch(), BK=0x22262a;
  b.box(4.6,0.16,3.0,0,0.08,0,0xb9b3a6,0,0,0);
  b.box(2.5,1.9,0.42,0,1.12,-0.5,BK,0,0,0);
  b.box(2.7,0.2,0.6,0,2.15,-0.5,0x3a3f45,0,0,0);
  b.box(2.1,1.45,0.08,0,1.12,-0.26,0x394048,0,0,0); /* polished face */
  /* stylised aircraft silhouette bar above (original, abstract) */
  b.box(1.9,0.1,0.34,0,2.62,-0.5,0x8a3324,0,0,0.06);
  b.box(0.34,0.1,0.9,0,2.6,-0.5,0x8a3324,0,0,0);
  b.cyl(0.05,0.05,0.4,6,0,2.4,-0.5,0x555b61,0,0,0,true,false);
  plaque(b,1.9,0.9,0.4);
  return done(g,b); };
/* John S. Martin schooner anchor + marker, Flag Plaza. */
BUILDERS.johnSMartinAnchor = function(o){
  var y=yr(o), g=grp('johnSMartinAnchor',y);
  if(y<2002) return grp('johnSMartinAnchor',y,null,true);
  var b=new Batch(), IRON=0x4a3a2c;
  b.disc(2.5,0,0.05,0,0xa89a82,18);
  b.box(1.7,0.55,1.1,0,0.32,0,0x9a5a44,0,0,0);       /* brick plinth */
  b.tube(0,0.55,0,0,2.9,0,0.1,IRON,8);
  b.tube(-0.8,2.55,0,0.8,2.55,0,0.07,IRON,7);
  b.cyl(0.27,0.27,0.09,12,0,3.15,0,IRON,Math.PI/2,0,0,true,true);
  [-1,1].forEach(function(s){
    b.tube(0,0.8,0,s*1.05,1.2,0,0.08,IRON,7);
    b.box(0.5,0.45,0.09,s*1.16,1.38,0,IRON,0,0,s*0.5); });
  plaque(b,1.6,1.3,0.4);
  return done(g,b); };
/* Indigenous monument boulder, PAST / PRESENT / FUTURE — the
   "Amerindians Sculpture Park" parcel in the data (US shore at the
   Flag Plaza; see research note on the side/coordinate anomaly).
   Acknowledgment only, no pinpointing of burial grounds. */
BUILDERS.indigenousPastPresentFutureBoulder = function(o){
  var y=yr(o), g=grp('indigenousPastPresentFutureBoulder',y);
  if(y<2002) return grp('indigenousPastPresentFutureBoulder',y,null,true);
  var b=new Batch();
  b.disc(3.6,0,0.04,0,0x9aa578,20);
  boulder(b,0,0,1.8,0x7d7668);
  addSign(g,1.7,0.5,['PAST'],'#7d7668','#f2efe6',0,1.75,1.52,-0.1);
  addSign(g,1.7,0.5,['PRESENT'],'#7d7668','#f2efe6',0,1.18,1.66,-0.1);
  addSign(g,1.7,0.5,['FUTURE'],'#7d7668','#f2efe6',0,0.62,1.6,-0.1);
  plaque(b,2.3,1.8,0.5);
  return done(g,b); };
/* International Flag Plaza (dedicated 14 June 2002): US + Canadian
   flags, 43rd Parallel marker sign, measured walkway edge. */
BUILDERS.internationalFlagPlaza2002 = function(o){
  var y=yr(o), g=grp('internationalFlagPlaza2002',y);
  if(y<2002) return grp('internationalFlagPlaza2002',y,null,true);
  var b=new Batch();
  b.box(14,0.14,6,0,0.07,0,0xb9b3a6,0,0,0);
  flagpole(b,-3.2,-1.2,10.5,'US',2.6);
  flagpole(b, 3.2,-1.2,10.5,'CA',2.6);
  b.cyl(0.06,0.06,2.6,6,0,1.3,1.6,0x555b61,0,0,0,true,false);
  addSign(g,2.6,1.15,['43rd PARALLEL','NORTH LATITUDE'],
    '#1d4e79','#ffffff',0,2.15,1.66,0);
  [-5.5,5.5].forEach(function(x){
    b.box(1.9,0.09,0.55,x,0.55,1.9,0x8a6b4a,0,0,0);
    b.box(0.12,0.55,0.5,x-0.8,0.27,1.9,0x33373c,0,0,0);
    b.box(0.12,0.55,0.5,x+0.8,0.27,1.9,0x33373c,0,0,0); });
  return done(g,b); };

/* ==================================================================
   PORT HURON — downtown / beaches / neighbourhood parks
   ================================================================== */
/* McMorran Night and Day Fountain (Fredericks, installed 1962):
   original abstract figures — reclining figure on swan, arched figure
   on otter among pike — in reflecting pool before memorial wall.
   NOT a copy of the sculpture; evocation from written description. */
BUILDERS.mcMorranNightDayFountain1962 = function(o){
  var y=yr(o), g=grp('mcMorranNightDayFountain1962',y);
  if(y<1962) return grp('mcMorranNightDayFountain1962',y,null,true);
  var b=new Batch(), BZ=0x4f7d6a;
  b.box(11,0.55,5.2,0,0.27,0,0x9aa0a6,0,0,0);        /* pool rim */
  b.box(10.2,0.14,4.4,0,0.58,0,0x3e7ea6,0,0,0);      /* water */
  b.box(11,3.4,0.5,0,1.7,-3.1,0xcac2b0,0,0,0);       /* memorial wall */
  /* Night: reclining figure on swan, left */
  b.sph(0.85,-2.6,1.05,0,BZ,0.62,9);
  b.tube(-1.95,1.2,0,-1.55,2.05,0,0.14,BZ,7);        /* swan neck */
  b.sph(0.2,-1.5,2.15,0,BZ,0.9,7);
  b.box(1.5,0.5,0.14,-3.1,1.35,-0.5,BZ,0.3,0.4,0.5); /* wing */
  figure(b,-2.7,1.35,0.25,1.7,BZ,'seated',1.25);
  /* Day: arched figure on otter among pike, right */
  b.sph(0.8,2.6,0.95,0,BZ,0.55,9);
  b.tube(3.25,0.95,0,3.95,0.75,0.2,0.11,BZ,6);       /* otter tail */
  figure(b,2.55,1.25,0.2,1.75,BZ,'raised',-1.1);
  [-0.6,0,0.6].forEach(function(dz,i){
    b.cyl(0.02,0.13,0.85,6,1.55+i*0.35,0.85,dz,BZ,0.7,0,0.5,true,false); });
  /* water jets */
  [-2.6,0,2.6].forEach(function(x){
    b.cyl(0.015,0.07,1.15,6,x,1.15,1.15,0xbfe0f2,0.35,0,0,true,false); });
  plaque(b,4.9,2.6,0.4);
  return done(g,b); };
/* McMorran Plaza reconfiguration, opened 26 May 2022: outdoor stage
   + splash pad. Pre-2022 absent (plaza was terrace/fountain only). */
BUILDERS.mcMorranPlazaSplashStage2022 = function(o){
  var y=yr(o), g=grp('mcMorranPlazaSplashStage2022',y);
  if(y<2022) return grp('mcMorranPlazaSplashStage2022',y,null,true);
  var b=new Batch();
  b.box(18,0.14,11,0,0.07,0,0xcac2b0,0,0,0);
  b.box(9,1.0,5.5,-3.5,0.57,-2.2,0x8d9299,0,0,0);    /* stage deck */
  b.box(9.4,0.25,0.4,-3.5,3.6,-4.6,0x33373c,0,0,0);  /* lighting bar */
  [-7.8,0.8].forEach(function(x){
    b.cyl(0.07,0.07,3.6,6,x,1.8,-4.6,0x33373c,0,0,0,true,false); });
  b.disc(3.6,5.6,0.16,1.2,0x7fb6d9,20);              /* splash pad */
  [[4.6,0.4,0xc0392b],[6.4,1.8,0xd8b13c],[5.6,2.6,0x2e8b57]].forEach(function(p){
    b.cyl(0.06,0.06,1.7,6,p[0],0.95,p[1],p[2],0,0,0,true,false);
    b.cyl(0.02,0.3,0.8,8,p[0],1.95,p[1],0xbfe0f2,0,0,0,true,false); });
  return done(g,b); };
/* Lighthouse Beach entry set: blue city sign, red archway, large red
   navigational-buoy sculpture, white restroom/red roof, blue Mobi-mat,
   playground + outdoor fitness equipment. No lifeguard stand (law:
   none at PH city beaches). */
BUILDERS.lighthouseBeachEntry = function(o){
  var y=yr(o), g=grp('lighthouseBeachEntry',y,y<2000?'early':'modern');
  if(y<1930) return grp('lighthouseBeachEntry',y,null,true);
  var b=new Batch(), RED=0xc0392b;
  /* red archway */
  [-2.6,2.6].forEach(function(x){
    b.cyl(0.16,0.16,3.6,8,x,1.8,0,RED,0,0,0,true,false); });
  b.tube(-2.6,3.6,0,0,4.35,0,0.14,RED,7);
  b.tube(2.6,3.6,0,0,4.35,0,0.14,RED,7);
  addSign(g,3.4,0.85,['LIGHTHOUSE BEACH'],'#1d4e79','#ffffff',0,3.55,0.18,0);
  /* red buoy sculpture */
  b.cyl(0.25,1.05,2.5,12,5.6,1.25,0.6,RED,0,0,0,true,false);
  b.cyl(0.55,0.55,0.35,10,5.6,2.65,0.6,0xf2f0e8,0,0,0,true,false);
  b.cyl(0.09,0.09,0.9,6,5.6,3.25,0.6,RED,0,0,0,true,false);
  b.sph(0.17,5.6,3.8,0.6,0xd8b13c,1,7);
  addSign(g,1.5,0.55,['PORT HURON'],'#c0392b','#ffffff',5.6,1.35,1.62,0);
  /* restroom: white walls, red roof */
  b.box(4.6,2.7,3.2,-7.5,1.35,-1.5,0xf2efe6,0,0,0);
  b.box(5.1,0.16,2.15,-7.5,3.25,-2.15,RED,0.5,0,0);
  b.box(5.1,0.16,2.15,-7.5,3.25,-0.85,RED,-0.5,0,0);
  /* blue Mobi-mat toward water (+Z) */
  b.box(1.6,0.06,13,0,0.1,8.5,0x2e6da4,0,0,0);
  for(var i=0;i<7;i++) b.box(1.6,0.08,0.18,0,0.11,3.2+i*1.8,0x1d4e79,0,0,0);
  if(y>=2000){ /* fitness equipment + bike pump */
    b.box(2.2,0.12,1.1,8.6,0.5,-2.4,0x5c666e,0,0,0);
    b.tube(7.7,0,-2.9,7.7,1.5,-2.9,0.05,0x2e8b57,6);
    b.tube(9.5,0,-2.9,9.5,1.5,-2.9,0.05,0x2e8b57,6);
    b.tube(7.7,1.5,-2.9,9.5,1.5,-2.9,0.04,0x2e8b57,6);
    b.box(0.4,1.05,0.3,7.2,0.52,1.8,0xd8b13c,0,0,0); }
  /* small playground behind entry */
  deck(b,-6.5,4.6,2.2,2.2,1.35,0x2e6da4,0xd8b13c,0x2e8b57);
  slide(b,-6.5,5.9,0,1.35,0xd8b13c,0.55);
  swings(b,-2.8,5.2,0.1,3,0x5c666e,0x22262a,true);
  boulder(b,3.9,3.4,0.75,0x8b8578);                   /* memorial plaque boulder */
  plaque(b,3.9,4.5,0);
  return done(g,b); };
/* Lakeside Park + Beach set: 2 pavilions, bathhouse/concession,
   splash pad (present by 2022), accessible-swing playground,
   volleyball on sand, Mobi-mat, entry booth. No lifeguard stand. */
BUILDERS.lakesideBeachSet = function(o){
  var y=yr(o), g=grp('lakesideBeachSet',y,y<2005?'pre-splash':'splash-era');
  if(y<1910) return grp('lakesideBeachSet',y,null,true);
  var b=new Batch();
  b.box(26,0.1,16,0,0.05,4,0xe6d7ae,0,0,0);          /* sand */
  b.box(26,0.1,7,0,0.05,-7.5,0x8fa06a,0,0,0);        /* picnic lawn */
  pavilion(b,8,5.5,3.0,'hip',0xe8e2d4,0x6e5238,-7.5,-7,0,3);
  pavilion(b,8,5.5,3.0,'gable',0xe8e2d4,0x5a4a3a,7.5,-7,0,3);
  b.box(5.5,3.0,3.6,0,1.5,-8.2,0xd9cfba,0,0,0);      /* bathhouse/concession */
  b.box(6.0,0.18,4.1,0,3.15,-8.2,0x4c4238,0,0,0);
  b.box(3.2,1.15,0.1,0,1.9,-6.35,0x2e3438,0,0,0);
  addSign(g,3.6,0.7,['LAKESIDE BEACH'],'#1d4e79','#ffffff',0,3.75,-6.2,0);
  /* playground with accessible swing */
  deck(b,-9.5,-1.5,2.6,2.6,1.7,0xc0392b,0xd8b13c,0x2e6da4);
  slide(b,-9.5,0.0,0,1.7,0x2e8b57,0.6);
  swings(b,-5.2,-1.8,0,4,0xc0392b,0x22262a,true);
  b.box(1.15,0.5,0.7,-3.1,0.55,-1.8,0x2e6da4,0,0,0); /* accessible swing seat */
  b.tube(-3.55,2.45,-1.8,-3.55,0.85,-1.8,0.02,0x777777,4);
  b.tube(-2.65,2.45,-1.8,-2.65,0.85,-1.8,0.02,0x777777,4);
  if(y>=2005){ /* splash pad, feature colours estimated */
    b.disc(3.4,4.6,0.13,-1.6,0x7fb6d9,20);
    [[3.8,-2.4,0xc0392b],[5.5,-0.9,0xd8b13c],[4.6,-0.2,0x2e6da4]].forEach(function(p){
      b.cyl(0.06,0.06,1.9,6,p[0],1.05,p[1],p[2],0,0,0,true,false);
      b.sph(0.3,p[0],2.1,p[1],p[2],0.7,8);
      b.cyl(0.02,0.34,0.85,8,p[0],1.75,p[1],0xbfe0f2,0,0,0,true,false); });
    b.box(1.6,0.06,11,0.5,0.12,6.5,0x2e6da4,0,0,0); /* Mobi-mat */
  }
  /* beach volleyball */
  [-4.5,4.5].forEach(function(x){
    b.cyl(0.05,0.05,2.5,6,6.5+x*0.0,1.25,6.5+x,0x5c666e,0,0,0,true,false); });
  b.box(0.04,0.95,9,6.5,1.85,6.5,0xf2f0e8,0,0,0);
  b.box(0.05,0.12,9,6.5,2.35,6.5,0xc0392b,0,0,0);
  /* entry booth */
  b.box(1.9,2.5,1.9,-12.5,1.25,-8.5,0xe8e2d4,0,0,0);
  b.box(2.3,0.16,2.3,-12.5,2.65,-8.5,0x1d4e79,0,0,0);
  return done(g,b); };
/* Street-end beaches (Holland Ave / Krafft Rd / Ballentine /
   Riverview): narrow sand gap, grass verge, small blue sign — the
   documented absence of amenities IS the bespoke character. */
BUILDERS.streetEndBeach = function(o){
  var y=yr(o), name=(o&&o.name)||'HOLLAND AVE BEACH';
  var g=grp('streetEndBeach',y,name);
  if(y<1900) return grp('streetEndBeach',y,null,true);
  var b=new Batch();
  b.box(9,0.1,15,0,0.05,3,0xe6d7ae,0,0,0);
  b.box(9,0.12,3.4,0,0.06,-5.5,0x8fa06a,0,0,0);
  b.box(7,0.14,2.6,0,0.07,-8.2,0x777777,0,0,0);      /* street stub */
  for(var i=0;i<9;i++){ /* pebble scatter */
    b.sph(0.14+((i*37)%10)/60,-3.6+i*0.9,0.14,1.5+((i*53)%40)/6,0xa89a82,0.6,6); }
  b.cyl(0.05,0.05,2.2,6,-3.4,1.1,-4.6,0x5c666e,0,0,0,true,false);
  addSign(g,2.2,0.62,[name],'#1d4e79','#ffffff',-3.4,2.15,-4.52,0);
  return done(g,b); };
/* Palmer Park Sprout City (2017): kid-scale model town — house,
   post office/bank, market, hospital, school, police, fire station,
   workshop; shaded sandbox with dinosaur bones, easels, trikes. */
BUILDERS.palmerSproutCity2017 = function(o){
  var y=yr(o), g=grp('palmerSproutCity2017',y);
  if(y<2017) return grp('palmerSproutCity2017',y,null,true);
  var b=new Batch();
  b.box(24,0.1,15,0,0.05,0,0xc9b489,0,0,0);
  b.box(20,0.12,2.6,0,0.11,1.8,0x8d9299,0,0,0);      /* main street */
  for(var d=-9;d<=9;d+=2.2) b.box(1.1,0.14,0.16,d,0.12,1.8,0xf2f0e8,0,0,0);
  var town=[['HOUSE',0xf2d8a7,0xc0392b],['POST OFFICE',0xdfe8f2,0x2e6da4],
    ['MARKET',0xd8ecd8,0x2e8b57],['HOSPITAL',0xf5f5f5,0xc0392b],
    ['SCHOOL',0xf2e3c9,0x8a5a2b],['POLICE',0xdfe8f2,0x1d3557],
    ['FIRE STATION',0xf6d5cf,0xc0392b],['WORKSHOP',0xe8e2d4,0x5c666e]];
  town.forEach(function(t,i){
    var x=-10.5+i*3.0, z=i%2?5.6:-2.4, ry=i%2?Math.PI:0;
    b.box(2.6,2.15,0.5,x,1.12,z,t[1],0,ry,0);         /* facade */
    b.box(2.9,0.14,0.9,x,2.32,z,t[2],0,ry,0);
    b.box(0.72,1.35,0.1,x-0.55,0.72,z+(i%2?-0.3:0.3),0x4c4238,0,ry,0);
    b.box(0.8,0.8,0.1,x+0.62,1.35,z+(i%2?-0.3:0.3),0xbfe0f2,0,ry,0);
    addSign(g,2.3,0.42,[t[0]],'#ffffff','#333333',x,2.72,z+(i%2?-0.32:0.32),ry);
  });
  /* shaded sandbox with buried dinosaur bones */
  b.box(4.6,0.4,3.4,7.8,0.2,-5.6,0xe6d7ae,0,0,0);
  b.box(5.0,0.14,3.8,7.8,0.45,-5.6,0xa07a52,0,0,0);
  [[-2.2,-1.6],[2.2,-1.6],[-2.2,1.6],[2.2,1.6]].forEach(function(p){
    b.cyl(0.05,0.05,2.5,6,7.8+p[0],1.25,-5.6+p[1],0x2e8b57,0,0,0,true,false); });
  b.box(5.4,0.1,4.2,7.8,2.6,-5.6,0x2e8b57,0.06,0,0); /* shade sail */
  b.tube(6.6,0.55,-6.2,8.6,0.6,-5.2,0.09,0xf2efe6,6);/* rib bones */
  b.tube(6.8,0.55,-5.0,8.8,0.6,-6.1,0.09,0xf2efe6,6);
  b.sph(0.34,9.0,0.62,-5.7,0xf2efe6,0.8,7);
  /* easels + trikes */
  [-8.5,-7.3].forEach(function(x){
    b.box(0.85,1.05,0.06,x,0.85,4.4,0xffffff,-0.22,0.3,0);
    b.tube(x-0.4,0,4.65,x-0.25,1.25,4.3,0.03,0x8a6b4a,5);
    b.tube(x+0.4,0,4.65,x+0.25,1.25,4.3,0.03,0x8a6b4a,5); });
  [[-2,3.4,0xc0392b],[1.5,0.4,0x2e6da4]].forEach(function(t){
    b.cyl(0.21,0.21,0.07,10,t[0],0.21,t[1],t[2],0,0,Math.PI/2,true,true);
    b.cyl(0.15,0.15,0.07,9,t[0]-0.22,0.15,t[1]+0.42,t[2],0,0,Math.PI/2,true,true);
    b.cyl(0.15,0.15,0.07,9,t[0]+0.22,0.15,t[1]+0.42,t[2],0,0,Math.PI/2,true,true);
    b.box(0.34,0.08,0.3,t[0],0.52,t[1]+0.3,0x33373c,0,0,0); });
  return done(g,b); };
/* Palmer Park Super Slide (June 2019): two 150-ft (45.7 m) tube
   ramps down the ravine hill. Modelled at true length, hill slope
   built in; integrator sits origin at hilltop. */
BUILDERS.palmerSuperSlide2019 = function(o){
  var y=yr(o), g=grp('palmerSuperSlide2019',y);
  if(y<2019) return grp('palmerSuperSlide2019',y,null,true);
  var b=new Batch(), L=45.7, drop=9.5;
  /* hill wedge under ramps */
  b.box(7.5,0.5,L,0,-drop/2+0.4,L/2,0x8fa06a,Math.atan2(drop,L),0,0);
  [-1.45,1.45].forEach(function(x,i){
    var hex=i?0x2e6da4:0xc0392b;                     /* colours estimated */
    b.box(1.7,0.22,L,x,-drop/2+0.85,L/2,hex,Math.atan2(drop,L),0,0);
    [-0.88,0.88].forEach(function(o2){
      b.box(0.14,0.55,L,x+o2,-drop/2+1.05,L/2,0xf2f0e8,Math.atan2(drop,L),0,0); });
    /* tube at top + runout */
    b.cyl(0.62,0.62,0.34,14,x,1.05,-1.6,i?0xd8b13c:0x2e8b57,0,0,0,true,false);
    b.box(2.4,0.18,4.5,x,-drop+0.75,L+1.6,0xc9b489,0,0,0); });
  b.box(7.5,0.3,4.2,0,0.75,-2.2,0xb9b3a6,0,0,0);     /* start platform */
  addSign(g,3.6,0.8,['SUPER SLIDE'],'#c0392b','#ffffff',0,2.6,-2.6,Math.PI);
  [-3.4,3.4].forEach(function(x){
    b.cyl(0.06,0.06,2.6,6,x,1.3,-2.6,0x5c666e,0,0,0,true,false); });
  return done(g,b); };
/* Palmer playground: Quantis climber + ninja dome + balloon zone,
   Gaga pit (2019). */
BUILDERS.palmerQuantisPlayground = function(o){
  var y=yr(o), g=grp('palmerQuantisPlayground',y);
  if(y<1912) return grp('palmerQuantisPlayground',y,null,true);
  var b=new Batch();
  b.box(19,0.1,12,0,0.05,0,0x7d9b6a,0,0,0);
  if(y<2000){ /* earlier steel-era playground */
    swings(b,-4,0,0,4,0x5c666e,0x33373c,false);
    deck(b,2.5,0,2.6,2.6,1.6,0x8a6b4a,0xa07a52,0x6e5238);
    slide(b,2.5,1.5,0,1.6,0xb8bcc0,0.6);
    return done(g,b); }
  /* Quantis-style rope climber: inclined net planes on masts */
  [-3.6,0.4].forEach(function(x){ b.cyl(0.09,0.11,4.4,7,x,2.2,-1.5,0x2e6da4,0,0,0,true,false); });
  var i,j;
  for(i=0;i<=6;i++){ var x=-3.6+i*(4.0/6);
    b.tube(x,0.25,1.6,x,4.15,-1.5,0.022,0xd8b13c,4); }
  for(j=0;j<=5;j++){ var f=j/5;
    b.tube(-3.6,0.25+f*3.9,1.6-f*3.1,0.4,0.25+f*3.9,1.6-f*3.1,0.022,0xc0392b,4); }
  climber(b,3.6,-1.8,1.9,2.3,0x2e8b57);              /* ninja dome */
  /* hot-air-balloon zone for littles */
  b.sph(1.15,6.8,2.5,1.6,0xc0392b,1.12,11);
  b.box(1.5,0.5,0.1,6.8,2.5,2.68,0xd8b13c,0,0,0);
  b.box(1.15,0.95,1.15,6.8,0.72,1.6,0x8a6b4a,0,0,0);
  slide(b,6.8,2.4,0,0.95,0x2e6da4,0.55);
  swings(b,-6.2,2.6,0.15,4,0x2e6da4,0x22262a,true);
  if(y>=2019){ /* Gaga Ball pit: octagonal board ring */
    for(i=0;i<8;i++){ var a=i/8*Math.PI*2;
      b.box(2.35,0.72,0.12,-6.4+Math.cos(a)*2.85,0.41,-2.6+Math.sin(a)*2.85,
        0xa07a52,0,-a+Math.PI/2,0); }
    b.disc(2.8,-6.4,0.12,-2.6,0xc9b489,8); }
  return done(g,b); };
/* Palmer open pavilion, built Aug–Oct 1912, 16x30 ft (4.9x9.1 m). */
BUILDERS.palmerPavilion1912 = function(o){
  var y=yr(o), g=grp('palmerPavilion1912',y);
  if(y<1912) return grp('palmerPavilion1912',y,null,true);
  var b=new Batch();
  pavilion(b,9.1,4.9,2.9,'gable',0x6e5238,0x4c4238,0,0,0,3);
  return done(g,b); };
/* Optimist Park skatepark: 2002 prefab ramps -> 2023 poured-concrete
   10,468 sq ft with 3,720 sq ft bowl (William "Bill" Robinson). */
BUILDERS.optimistSkatepark = function(o){
  var y=yr(o), v=y<2023?'prefab-2002':'concrete-2023';
  var g=grp('optimistSkatepark',y,v);
  if(y<2002) return grp('optimistSkatepark',y,null,true);
  var b=new Batch();
  if(v==='prefab-2002'){
    b.box(26,0.14,17,0,0.07,0,0x9aa0a6,0,0,0);
    [[-7,-3,0],[0,3,0.6],[7,-2,-0.4]].forEach(function(p){
      b.box(4.6,1.5,3.2,p[0],0.85,p[1],0x5c666e,0.42,p[2],0);
      b.box(4.6,0.14,1.1,p[0],1.72,p[1]-1.9,0x8d9299,0,p[2],0); });
    b.box(3.6,0.5,1.2,2.5,0.35,-4.5,0x767d85,0,0.3,0); /* funbox */
    b.tube(-3,0.42,5.5,3,0.42,5.5,0.045,0xd8b13c,6);   /* flat rail */
    return done(g,b); }
  b.box(32,0.16,24,0,0.08,0,0xb5b9bc,0,0,0);
  /* bowl: sunken ring with coping, read as transition */
  b.cyl(6.4,5.2,1.9,22,-7.5,0.55,-2,0xa8adb0,0,0,0,false,false);
  b.disc(5.25,-7.5,-0.38,-2,0x9aa0a6,22);
  b.disc(6.55,-7.5,1.52,-2,0xd8d5cc,22,6.15);         /* coping ring */
  /* street course: stairs, hubba, ledges, quarter pipes, Euro gap */
  for(var s=0;s<5;s++) b.box(3.2,0.18+s*0.18,0.42,4.5,0.16+s*0.09,4.6-s*0.42,0xa8adb0,0,0,0);
  b.tube(2.75,0.35,5.1,2.75,1.35,2.6,0.04,0x8d9299,6);/* handrail */
  b.box(0.55,0.75,4.4,6.6,0.45,3.4,0xa8adb0,0.18,0,0);/* hubba */
  b.box(4.8,0.48,0.65,10.5,0.32,-4.5,0xa8adb0,0,0.25,0);/* ledge */
  b.box(5.2,1.9,2.6,12.8,1.0,3.8,0xa8adb0,0.55,0,0);  /* quarter pipe */
  b.box(5.2,0.16,1.0,12.8,2.05,2.2,0xd8d5cc,0,0,0);
  b.box(4.2,0.9,2.2,1.5,0.55,-6.5,0xa8adb0,0.3,0.5,0);/* bank/hip */
  b.box(3.4,0.42,1.4,-1.5,0.3,6.8,0xa8adb0,0,-0.2,0); /* manny pad */
  b.tube(7,0.4,7.8,12,0.4,7.8,0.045,0x8d9299,6);
  /* rain garden edge */
  b.box(30,0.22,2.2,0,0.11,12.8,0x7d9b6a,0,0,0);
  for(var r=0;r<12;r++) b.sph(0.42,-13.5+r*2.45,0.5,12.8,0x5e7d4a,0.8,7);
  addSign(g,4.4,0.85,['ROBINSON SKATE PARK'],'#1d3557','#ffffff',-13.5,1.9,10.6,0.5);
  return done(g,b); };
/* Optimist playground + shelter (run-and-slide structure, baby swings). */
BUILDERS.optimistPlaygroundShelter = function(o){
  var y=yr(o), g=grp('optimistPlaygroundShelter',y);
  if(y<1945) return grp('optimistPlaygroundShelter',y,null,true);
  var b=new Batch();
  b.box(16,0.1,10,0,0.05,0,0x7d9b6a,0,0,0);
  deck(b,-4.2,-1,2.6,2.6,1.55,0x2e8b57,0xd8b13c,0xc0392b);
  /* run-and-slide: long low ramp deck */
  b.box(5.6,0.16,1.15,-0.6,0.95,0.4,0xd8b13c,0,0,0.16);
  slide(b,2.6,0.4,Math.PI/2,1.35,0x2e6da4,0.6);
  swings(b,4.6,-2.6,0,4,0x2e8b57,0x22262a,true);
  pavilion(b,7,5,2.9,'hip',0xe8e2d4,0x5a4a3a,8.5,3.4,0.3,2);
  return done(g,b); };
/* Sanborn Park pool complex + playground: main pool, toddler pool,
   diving area, dressing building; play structure in the woods edge.
   Pools bracketed pre-1972; gate 1960 estimated. */
BUILDERS.sanbornPoolPlayground = function(o){
  var y=yr(o), g=grp('sanbornPoolPlayground',y);
  if(y<1960) return grp('sanbornPoolPlayground',y,null,true);
  var b=new Batch();
  b.box(34,0.14,20,0,0.07,0,0xcac2b0,0,0,0);          /* deck */
  b.box(25,0.2,11,-2,0.16,-1,0x3e7ea6,0,0,0);         /* main pool */
  for(var i=0;i<6;i++) b.box(25,0.22,0.14,-2,0.17,-5.4+i*1.85,0x1d3557,0,0,0);
  b.disc(3.1,13.2,0.18,4.6,0x7fb6d9,18);              /* toddler pool */
  b.cyl(0.09,0.09,1.5,6,13.2,0.9,4.6,0xc0392b,0,0,0,true,false);
  b.sph(0.55,13.2,1.85,4.6,0xc0392b,0.55,9);
  /* diving boards */
  [-4.5,-1.5].forEach(function(x,i){
    b.box(0.55,0.85+i*0.8,0.9,x,0.55+i*0.4,-7.6,0x8d9299,0,0,0);
    b.box(0.55,0.1,2.6,x,1.15+i*0.8,-6.4,0xf2f0e8,0,0,0); });
  b.box(12,3.1,4.4,-8,1.55,8.6,0xd9cfba,0,0,0);       /* dressing rooms */
  b.box(12.6,0.2,5.0,-8,3.3,8.6,0x4c4238,0,0,0);
  /* fence */
  for(var f=-16;f<=16;f+=2) b.cyl(0.035,0.035,1.7,5,f,0.85,-9.8,0x8d9299,0,0,0,true,false);
  b.tube(-16,1.68,-9.8,16,1.68,-9.8,0.03,0x8d9299,5);
  /* playground, wooded edge */
  deck(b,12.5,-6.5,2.5,2.5,1.6,0x8a5a2b,0xd8b13c,0x2e8b57);
  slide(b,12.5,-5.1,0,1.6,0xc0392b,0.58);
  swings(b,7.5,-7.6,0.1,3,0x8a5a2b,0x22262a,true);
  return done(g,b); };
/* Lincoln Park: rose/perennial gardens in the bowl, gazebo + pavilion,
   playground, courts edge. */
BUILDERS.lincolnGardensGazebo = function(o){
  var y=yr(o), g=grp('lincolnGardensGazebo',y);
  if(y<1900) return grp('lincolnGardensGazebo',y,null,true);
  var b=new Batch();
  b.disc(9.5,0,0.06,0,0x8fa06a,24);
  /* formal garden beds: ring segments with rose colour masses */
  var cols=[0xc0392b,0xe78fb3,0xf2f0e8,0xd8b13c];
  for(var i=0;i<8;i++){ var a=i/8*Math.PI*2;
    var x=Math.cos(a)*6.4,z=Math.sin(a)*6.4;
    b.box(3.4,0.32,1.7,x,0.22,z,0x5e7d4a,0,-a,0);
    for(var j=0;j<5;j++)
      b.sph(0.3,x-1.3+j*0.65,0.55,z,cols[(i+j)%4],0.75,7); }
  b.disc(2.6,0,0.1,0,0xcac2b0,18);
  /* gazebo at garden centre (2016 lights/fountain/sandbox layer) */
  for(i=0;i<6;i++){ var a2=i/6*Math.PI*2;
    b.cyl(0.08,0.08,2.5,6,Math.cos(a2)*1.9,1.35,Math.sin(a2)*1.9,0xf2efe6,0,0,0,true,false); }
  b.cyl(0.2,2.6,1.15,6,0,3.2,0,0x4c4238,0,0,0,true,false);
  if(y>=2016){ b.cyl(0.55,0.7,0.55,10,0,0.4,0,0x9aa0a6,0,0,0,true,false);
    b.cyl(0.02,0.2,0.7,7,0,1.0,0,0xbfe0f2,0,0,0,true,false); }
  pavilion(b,8,5.5,3.0,'gable',0xe8e2d4,0x6e5238,13.5,-4,0.4,3);
  deck(b,-13,-3.5,2.5,2.5,1.5,0x2e6da4,0xd8b13c,0xc0392b);
  slide(b,-13,-2.1,0,1.5,0x2e8b57,0.58);
  swings(b,-9.6,-5.4,0.2,3,0x2e6da4,0x22262a,true);
  return done(g,b); };
/* Knox Field southside splash pad + playground (replaced 2026). */
BUILDERS.knoxSplashPlayground = function(o){
  var y=yr(o), g=grp('knoxSplashPlayground',y,y>=2026?'2026-replacement':'earlier');
  if(y<1945) return grp('knoxSplashPlayground',y,null,true);
  var b=new Batch();
  b.box(17,0.1,11,0,0.05,0,0x7d9b6a,0,0,0);
  deck(b,-4.5,-1,2.7,2.7,1.7,0xc0392b,0xd8b13c,0x2e6da4);
  slide(b,-4.5,0.5,0,1.7,0xd8b13c,0.6);
  climber(b,-0.8,-2.6,1.4,1.8,0x2e8b57);
  swings(b,2.2,2.8,-0.1,4,0xc0392b,0x22262a,true);
  if(y>=2005){
    b.disc(3.2,5.8,0.13,-1.8,0x7fb6d9,18);
    [[5.0,-2.6,0x2e6da4],[6.7,-1.0,0xc0392b]].forEach(function(p){
      b.cyl(0.06,0.06,1.8,6,p[0],1.0,p[1],p[2],0,0,0,true,false);
      b.cyl(0.02,0.32,0.8,8,p[0],1.85,p[1],0xbfe0f2,0,0,0,true,false); }); }
  return done(g,b); };
/* Gratiot Park ADA playscape + basketball (2019 grant layer). */
BUILDERS.gratiotAdaPlayscape = function(o){
  var y=yr(o), g=grp('gratiotAdaPlayscape',y);
  if(y<1945) return grp('gratiotAdaPlayscape',y,null,true);
  var b=new Batch();
  b.box(15,0.1,10,0,0.05,0,0x9db3a8,0,0,0);           /* poured surface */
  deck(b,-3.8,-0.8,3.0,3.0,1.25,0x2e8b57,0xd8b13c,0xc0392b);
  /* ramped ADA entry */
  b.box(1.25,0.14,5.4,-3.8,0.68,2.6,0x2e8b57,0.22,0,0);
  [-4.45,-3.15].forEach(function(x){
    b.tube(x,1.35,0.2,x,0.55,5.1,0.035,0x5c666e,5); });
  slide(b,-1.9,-0.8,Math.PI/2,1.25,0x2e6da4,0.62);
  swings(b,2.8,-2.4,0,3,0x2e8b57,0x22262a,true);
  b.box(1.15,0.5,0.7,4.9,0.55,-2.4,0xc0392b,0,0,0);   /* accessible swing */
  /* basketball hoop */
  b.cyl(0.07,0.07,3.9,6,6.2,1.95,2.8,0x5c666e,0,0,0,true,false);
  b.box(1.8,1.05,0.08,6.2,3.45,2.35,0xf2f0e8,0,0,0);
  b.cyl(0.23,0.23,0.06,12,6.2,3.05,1.95,0xc0392b,0,0,0,false,false);
  return done(g,b); };
/* Heritage Park on the Quay / Fort Street Dock: giant chess board +
   firepit (named facilities in data). */
BUILDERS.heritageQuayGiantChess = function(o){
  var y=yr(o), g=grp('heritageQuayGiantChess',y);
  if(y<2006) return grp('heritageQuayGiantChess',y,null,true);
  var b=new Batch();
  b.box(7.6,0.16,7.6,0,0.08,0,0xb9b3a6,0,0,0);
  for(var i=0;i<8;i++) for(var j=0;j<8;j++)
    b.box(0.86,0.2,0.86,-3.05+i*0.87,0.18,-3.05+j*0.87,
      (i+j)%2?0x4c4238:0xf2efe6,0,0,0);
  /* oversize pieces, mid-game arrangement */
  var pieces=[[0,0,0.85],[1,0,0.6],[3,0,1.05],[4,0,0.95],[7,0,0.85],
              [2,1,0.55],[5,2,0.55],[0,7,0.85],[4,7,1.05],[3,7,0.95],
              [6,6,0.55],[1,5,0.55]];
  pieces.forEach(function(p){
    var x=-3.05+p[0]*0.87,z=-3.05+p[1]*0.87,hex=p[1]<4?0xf2efe6:0x22262a;
    b.cyl(0.2,0.27,p[2]*0.75,9,x,0.28+p[2]*0.37,z,hex,0,0,0,true,false);
    b.sph(0.19,x,0.34+p[2]*0.82,z,hex,1,8); });
  /* firepit with seating ring */
  b.cyl(0.85,0.95,0.5,12,6.2,0.25,2.4,0x767d85,0,0,0,true,false);
  b.cyl(0.02,0.4,0.75,8,6.2,0.85,2.4,0xff8c2e,0,0,0,true,false);
  for(i=0;i<6;i++){ var a=i/6*Math.PI*2;
    b.box(1.15,0.45,0.45,6.2+Math.cos(a)*1.9,0.3,2.4+Math.sin(a)*1.9,
      0x8a6b4a,0,-a,0); }
  return done(g,b); };

/* ==================================================================
   PORT HURON — Blue Water River Walk / Desmond Landing (2014+)
   ================================================================== */
/* Stella Clair: >1,000 lb fabricated metal sturgeon (2014). */
BUILDERS.riverWalkStellaClair2014 = function(o){
  var y=yr(o), g=grp('riverWalkStellaClair2014',y);
  if(y<2014) return grp('riverWalkStellaClair2014',y,null,true);
  var b=new Batch(), MT=0x6b7a72;
  b.disc(3.2,0,0.05,0,0xc9b489,18);
  b.sph(1.0,0,1.05,0,MT,0.72,11);                     /* body mass */
  b.box(2.9,0.85,0.95,0.4,1.05,0,MT,0,0,0.04);
  b.cyl(0.03,0.34,1.5,8,2.35,1.0,0,MT,0,0,Math.PI/2.25,true,false); /* snout */
  b.box(0.16,1.25,0.75,-1.95,1.5,0,MT,0,0,0.55);      /* heterocercal tail */
  b.box(0.14,0.8,0.6,-1.8,0.62,0,MT,0,0,-0.5);
  for(var i=0;i<7;i++) b.cyl(0.02,0.13,0.3,5,-1.3+i*0.48,1.62,0,0x8fa39a,0,0,0,true,false); /* scutes */
  [-0.62,0.62].forEach(function(z){
    b.box(0.95,0.1,0.55,1.15,0.62,z,MT,0.4*Math.sign(z),0.3,0); }); /* pectorals */
  b.tube(-0.7,0.35,-0.4,-0.7,0.05,-0.4,0.06,0x555b61,6);
  b.tube(1.1,0.4,0.4,1.1,0.05,0.4,0.06,0x555b61,6);
  plaque(b,2.6,1.9,0.5);
  return done(g,b); };
/* Sugar, the Iron Horse: ~7 ft scrap-metal horse (2014). */
BUILDERS.riverWalkSugarIronHorse2014 = function(o){
  var y=yr(o), g=grp('riverWalkSugarIronHorse2014',y);
  if(y<2014) return grp('riverWalkSugarIronHorse2014',y,null,true);
  var b=new Batch(), IR=0x7a4a32, IR2=0x5c666e;
  b.disc(2.6,0,0.05,0,0xc9b489,16);
  b.box(2.15,0.95,0.72,0,1.55,0,IR,0,0,0.03);         /* barrel */
  b.sph(0.52,1.05,1.6,0,IR,0.95,9);
  b.tube(1.25,1.85,0,1.85,2.45,0,0.26,IR,8);          /* neck */
  b.box(0.85,0.42,0.4,2.15,2.5,0,IR,0,0,-0.35);       /* head */
  b.cyl(0.02,0.09,0.34,5,1.82,2.82,-0.12,IR2,0,0,-0.2,true,false);
  b.cyl(0.02,0.09,0.34,5,1.82,2.82,0.12,IR2,0,0,-0.2,true,false);
  for(var i=0;i<6;i++) b.box(0.16,0.55,0.08,1.05+i*0.17,2.28+i*0.1,0,IR2,0,0,-0.7); /* mane plates */
  [[-0.85,-0.26],[-0.85,0.26],[0.85,-0.26],[0.85,0.26]].forEach(function(p,i){
    b.tube(p[0],1.25,p[1],p[0]+(i%2?0.14:-0.1),0.55,p[1],0.11,IR,7);
    b.tube(p[0]+(i%2?0.14:-0.1),0.55,p[1],p[0]+(i%2?0.2:-0.16),0.06,p[1],0.08,IR2,7); });
  b.tube(-1.1,1.85,0,-1.55,0.85,0,0.09,IR2,6);        /* tail */
  b.cyl(0.3,0.3,0.12,10,0.1,1.6,0.42,IR2,Math.PI/2,0,0,true,true); /* gear disc */
  plaque(b,2.4,1.7,0.5);
  return done(g,b); };
/* Seven Grandfather Teachings sculptures in giitigan garden —
   seven carved posts in native planting (form estimated, respectful
   abstraction; no copied iconography). */
BUILDERS.sevenGrandfatherTeachings = function(o){
  var y=yr(o), g=grp('sevenGrandfatherTeachings',y);
  if(y<2014) return grp('sevenGrandfatherTeachings',y,null,true);
  var b=new Batch();
  b.disc(5.2,0,0.06,0,0x7d9b6a,22);
  b.disc(3.4,0,0.09,0,0xc9b489,20);
  var cols=[0x8a5a2b,0x6e5238,0x9a6b44,0x7a4a32,0x8a5a2b,0x6e5238,0x9a6b44];
  for(var i=0;i<7;i++){ var a=i/7*Math.PI*2;
    var x=Math.cos(a)*2.55,z=Math.sin(a)*2.55,h=1.7+((i*29)%40)/55;
    b.cyl(0.17,0.22,h,8,x,h/2,z,cols[i],0,0,0,true,false);
    b.sph(0.24,x,h+0.12,z,cols[i],0.85,8);
    b.box(0.5,0.16,0.16,x,h*0.72,z,cols[i],0,-a,0); }
  for(i=0;i<16;i++){ var a2=i/16*Math.PI*2;
    b.sph(0.36,Math.cos(a2)*4.45,0.4,Math.sin(a2)*4.45,
      i%3?0x5e7d4a:0xd8b13c,0.8,7); }
  plaque(b,4.3,3.4,0.7);
  return done(g,b); };
/* Observation Dock: restored railroad ferry dock patio, Brazilian
   walnut decking, railings, stairs, working railroad signal. */
BUILDERS.riverWalkObservationDock2014 = function(o){
  var y=yr(o), g=grp('riverWalkObservationDock2014',y);
  if(y<2014) return grp('riverWalkObservationDock2014',y,null,true);
  var b=new Batch(), WD=0x6e4a30;
  b.box(13,0.35,9,0,1.05,0,WD,0,0,0);                 /* deck */
  for(var i=0;i<11;i++) b.box(13,0.4,0.12,0,1.08,-4+i*0.8,0x7d5638,0,0,0);
  [[-6,-4],[6,-4],[-6,4],[6,4],[0,4]].forEach(function(p){
    b.cyl(0.24,0.28,2.4,8,p[0],0,p[1],0x4c4238,0,0,0,true,false); });
  /* railing on river side (+Z) and ends */
  for(i=-6;i<=6;i+=1.5) b.cyl(0.04,0.04,1.1,5,i,1.78,4.35,0x33373c,0,0,0,true,false);
  b.tube(-6.4,2.32,4.35,6.4,2.32,4.35,0.045,0x33373c,6);
  b.tube(-6.4,1.85,4.35,6.4,1.85,4.35,0.03,0x33373c,5);
  [-6.4,6.4].forEach(function(x){
    b.tube(x,2.32,-4.35,x,2.32,4.35,0.045,0x33373c,6); });
  /* stairs down at back */
  for(i=0;i<5;i++) b.box(2.4,0.18,0.55,-4.5,1.0-i*0.24,-4.9-i*0.55,WD,0,0,0);
  /* railroad signal */
  b.cyl(0.07,0.09,4.6,7,5.4,2.3,-3.6,0x33373c,0,0,0,true,false);
  b.box(0.42,1.05,0.34,5.4,4.35,-3.6,0x1c1c22,0,0,0);
  b.sph(0.11,5.4,4.68,-3.38,0xc0392b,1,7);
  b.sph(0.11,5.4,4.32,-3.38,0xd8b13c,1,7);
  b.sph(0.11,5.4,3.96,-3.38,0x2e8b57,1,7);
  /* benches + outdoor classroom logs */
  [-3,0.5].forEach(function(x){
    b.box(2.0,0.1,0.55,x,1.72,3.4,WD,0,0,0);
    b.box(0.14,0.5,0.5,x-0.85,1.47,3.4,0x33373c,0,0,0);
    b.box(0.14,0.5,0.5,x+0.85,1.47,3.4,0x33373c,0,0,0); });
  return done(g,b); };
/* Fishing pier, June 2015: casts 65 ft (19.8 m) offshore. */
BUILDERS.riverWalkFishingPier2015 = function(o){
  var y=yr(o), g=grp('riverWalkFishingPier2015',y);
  if(y<2015) return grp('riverWalkFishingPier2015',y,null,true);
  var b=new Batch();
  b.box(3.2,0.3,19.8,0,1.15,9.9,0x8d9299,0,0,0);
  b.box(6.5,0.3,4.5,0,1.15,20.6,0x8d9299,0,0,0);      /* T head */
  for(var i=0;i<7;i++){ var z=1.5+i*3.1;
    [-1.35,1.35].forEach(function(x){
      b.cyl(0.16,0.18,2.8,7,x,0,z,0x555b61,0,0,0,true,false); }); }
  [-1.5,1.5].forEach(function(x){
    b.tube(x,2.35,0.4,x,2.35,19.6,0.04,0x33373c,6);
    for(i=0;i<8;i++) b.cyl(0.035,0.035,1.05,5,x,1.82,1+i*2.6,0x33373c,0,0,0,true,false); });
  b.tube(-3.1,2.35,22.7,3.1,2.35,22.7,0.04,0x33373c,6);
  addSign(g,2.4,0.65,['FISHING PIER'],'#1d4e79','#ffffff',0,2.5,-0.4,Math.PI);
  return done(g,b); };

/* ==================================================================
   LANDMARK / WELCOME SIGNS (plain text only, no logos/slogans)
   ================================================================== */
/* Overhead gantry sign builder core is NOT shared as a swap: each
   sign below has its own structure, wording, era and placement. */
BUILDERS.bridgeWelcomeUsaSign = function(o){
  var y=yr(o), g=grp('bridgeWelcomeUsaSign',y);
  if(y<1938) return grp('bridgeWelcomeUsaSign',y,null,true);
  var b=new Batch();
  [-6.5,6.5].forEach(function(x){
    b.cyl(0.22,0.28,7.2,9,x,3.6,0,0x8d9299,0,0,0,true,false); });
  b.box(14.2,0.5,0.5,0,7.1,0,0x8d9299,0,0,0);
  b.box(8.6,2.5,0.18,0,5.55,0,0x1d4e79,0,0,0);
  addSign(g,8.4,2.35,['Welcome to the USA','MICHIGAN'],
    '#1d4e79','#ffffff',0,5.55,0.12,0);
  return done(g,b); };
BUILDERS.bridgeWelcomeCanadaSign = function(o){
  var y=yr(o), g=grp('bridgeWelcomeCanadaSign',y);
  if(y<1938) return grp('bridgeWelcomeCanadaSign',y,null,true);
  var b=new Batch();
  [-6.5,6.5].forEach(function(x){
    b.cyl(0.22,0.28,7.2,9,x,3.6,0,0x8d9299,0,0,0,true,false); });
  b.box(14.2,0.5,0.5,0,7.1,0,0x8d9299,0,0,0);
  b.box(9.2,2.5,0.18,0,5.55,0,0xf5f5f5,0,0,0);
  addSign(g,9.0,2.35,['Welcome to Canada','Bienvenue au Canada'],
    '#f5f5f5','#c8102e',0,5.55,0.12,0);
  flagCA(b,-5.6,6.35,0.15,1.5,0);
  return done(g,b); };
BUILDERS.ontarioWelcomeSign = function(o){
  var y=yr(o), g=grp('ontarioWelcomeSign',y);
  if(y<1960) return grp('ontarioWelcomeSign',y,null,true);
  var b=new Batch();
  [-2.4,2.4].forEach(function(x){
    b.box(0.28,3.4,0.28,x,1.7,-0.2,0x6e5238,0,0,0); });
  b.box(6.4,2.3,0.2,0,3.6,0,0x1d5c38,0,0,0);
  addSign(g,6.2,2.15,['Welcome to','ONTARIO'],'#1d5c38','#ffffff',0,3.6,0.13,0);
  b.box(6.8,0.35,0.7,0,0.35,0.3,0x8fa06a,0,0,0);
  return done(g,b); };
BUILDERS.pointEdwardWelcomeSign = function(o){
  var y=yr(o), g=grp('pointEdwardWelcomeSign',y);
  if(y<1960) return grp('pointEdwardWelcomeSign',y,null,true);
  var b=new Batch();
  b.box(4.6,0.5,0.8,0,0.25,0,0x8d9299,0,0,0);
  b.box(4.2,1.7,0.28,0,1.45,0,0x274156,0,0,0);
  addSign(g,4.0,1.55,['Welcome to','POINT EDWARD'],
    '#274156','#ffffff',0,1.45,0.17,0);
  b.box(4.5,0.18,0.55,0,2.42,0,0xc8102e,0,0,0);
  [-2.9,2.9].forEach(function(x){ b.sph(0.5,x,0.55,0.3,0x5e7d4a,0.85,8); });
  return done(g,b); };
BUILDERS.portHuronWelcomeSign = function(o){
  var y=yr(o), g=grp('portHuronWelcomeSign',y);
  if(y<1960) return grp('portHuronWelcomeSign',y,null,true);
  var b=new Batch();
  b.box(5.2,0.55,0.9,0,0.27,0,0x9a5a44,0,0,0);       /* brick base */
  b.box(4.8,1.9,0.3,0,1.6,0,0x1d4e79,0,0,0);
  addSign(g,4.6,1.75,['Welcome to','PORT HURON'],
    '#1d4e79','#ffffff',0,1.6,0.18,0);
  b.box(5.1,0.2,0.6,0,2.68,0,0xd8b13c,0,0,0);
  [-3.2,3.2].forEach(function(x){ b.sph(0.55,x,0.6,0.35,0x5e7d4a,0.85,8); });
  flagpole(b,4.1,-0.6,6.5,'US',1.5);
  return done(g,b); };
BUILDERS.sarniaWelcomeSign = function(o){
  var y=yr(o), g=grp('sarniaWelcomeSign',y);
  if(y<1960) return grp('sarniaWelcomeSign',y,null,true);
  var b=new Batch();
  [-2.1,2.1].forEach(function(x){
    b.cyl(0.13,0.15,3.1,8,x,1.55,-0.15,0x555b61,0,0,0,true,false); });
  b.box(5.6,2.0,0.2,0,3.35,0,0x274156,0,0,0);
  addSign(g,5.4,1.85,['Welcome to','SARNIA'],'#274156','#ffffff',0,3.35,0.13,0);
  b.box(5.9,0.3,0.65,0,0.3,0.35,0xc0392b,0,0,0);
  return done(g,b); };
/* Canatara entrance sign (Hanna-funded entranceway; form estimated). */
BUILDERS.canataraEntranceSign = function(o){
  var y=yr(o), g=grp('canataraEntranceSign',y);
  if(y<1932) return grp('canataraEntranceSign',y,null,true);
  var b=new Batch();
  [-3.1,3.1].forEach(function(x){
    b.box(0.85,2.9,0.85,x,1.45,0,0x9a8a72,0,0,0);    /* stone piers */
    b.box(1.05,0.3,1.05,x,3.05,0,0x8d9299,0,0,0); });
  b.box(6.2,1.35,0.24,0,2.35,0,0x2e4a34,0,0,0);
  addSign(g,6.0,1.2,['CANATARA PARK'],'#2e4a34','#f2efe6',0,2.35,0.15,0);
  return done(g,b); };
/* Pine Grove Park entrance sign (form estimated). */
BUILDERS.pineGroveEntranceSign = function(o){
  var y=yr(o), g=grp('pineGroveEntranceSign',y);
  if(y<1900) return grp('pineGroveEntranceSign',y,null,true);
  var b=new Batch();
  [-2.3,2.3].forEach(function(x){
    b.box(0.32,2.7,0.32,x,1.35,-0.15,0x4c4238,0,0,0); });
  b.box(5.4,1.25,0.2,0,2.35,0,0x2e4a34,0,0,0);
  addSign(g,5.2,1.1,['PINE GROVE PARK'],'#2e4a34','#f2efe6',0,2.35,0.13,0);
  /* pine silhouette posts */
  [-3.3,3.3].forEach(function(x){
    b.cyl(0.09,0.12,1.6,6,x,0.8,0,0x6e5238,0,0,0,true,false);
    b.cyl(0.05,0.85,2.3,8,x,2.6,0,0x2e5c38,0,0,0,true,false); });
  return done(g,b); };

/* ==================================================================
   SARNIA / POINT EDWARD — Veterans Park memorial cluster
   ================================================================== */
/* Sarnia Cenotaph: unveiled 7 Nov 1921, bronze Great War soldier
   added on top 1922; granite foundation, bronze name tablets. */
BUILDERS.sarniaCenotaph1921 = function(o){
  var y=yr(o), g=grp('sarniaCenotaph1921',y,y<1922?'no-figure':'with-soldier');
  if(y<1921) return grp('sarniaCenotaph1921',y,null,true);
  var b=new Batch(), GR=0x8d9299, BZ=0x5d4a2f;
  b.disc(5.0,0,0.04,0,0xcac2b0,22);
  b.box(4.2,0.5,4.2,0,0.25,0,0x767d85,0,0,0);
  b.box(3.3,0.55,3.3,0,0.77,0,GR,0,0,0);
  b.box(2.35,3.1,2.35,0,2.6,0,GR,0,0,0);              /* shaft block */
  b.box(1.75,2.3,0.12,0,2.6,1.22,BZ,0,0,0);           /* bronze tablets */
  b.box(0.12,2.3,1.75,-1.22,2.6,0,BZ,0,0,0);
  b.box(0.12,2.3,1.75,1.22,2.6,0,BZ,0,0,0);
  b.box(2.8,0.42,2.8,0,4.36,0,0x767d85,0,0,0);
  if(y>=1922){
    figure(b,0,4.57,0,2.05,BZ,'attention',0);         /* Great War soldier */
    b.tube(0.42,4.6,0.18,0.42,6.35,0.18,0.035,BZ,6);  /* reversed rifle */
    b.box(0.09,0.75,0.16,0.42,4.95,0.18,BZ,0,0,0);
    b.cyl(0.3,0.34,0.09,10,0,6.62,0,BZ,0,0,0,true,false); /* Brodie helmet brim */
  }
  /* wreath stands + poppy beds */
  [-2.2,2.2].forEach(function(x){
    b.tube(x,0,2.6,x,0.95,2.35,0.035,0x33373c,5);
    b.cyl(0.42,0.42,0.12,12,x,1.12,2.3,0x2e5c38,1.1,0,0,true,true);
    b.sph(0.13,x,1.2,2.42,0xc0392b,0.7,7); });
  flagpole(b,-4.6,-2.6,9,'CA',2.1);
  return done(g,b); };
/* Boer War Memorial Fountain, 1908: drinking-fountain monument,
   names engraved on cap, schoolchildren/citizens of Lambton. */
BUILDERS.boerWarFountain1908 = function(o){
  var y=yr(o), g=grp('boerWarFountain1908',y);
  if(y<1908) return grp('boerWarFountain1908',y,null,true);
  var b=new Batch(), ST=0xb5a98e;
  b.disc(2.3,0,0.04,0,0xcac2b0,18);
  b.cyl(1.15,1.35,0.5,10,0,0.25,0,ST,0,0,0,true,false);
  b.cyl(0.62,0.85,1.15,10,0,1.05,0,ST,0,0,0,true,false);
  b.cyl(0.95,0.7,0.42,10,0,1.82,0,ST,0,0,0,true,false); /* basin cap */
  b.disc(0.78,0,2.02,0,0x3e7ea6,14);
  b.cyl(0.16,0.3,0.85,8,0,2.45,0,ST,0,0,0,true,false);
  b.sph(0.3,0,3.05,0,ST,1,9);                          /* finial */
  [0,Math.PI/2,Math.PI,Math.PI*1.5].forEach(function(a){
    var x=Math.cos(a)*0.92,z=Math.sin(a)*0.92;
    b.sph(0.17,x,1.55,z,0x6e5a33,0.85,7);              /* lion-head spouts (mass) */
    b.cyl(0.02,0.06,0.55,6,x*1.05,1.22,z*1.05,0xbfe0f2,0,0,0,true,false); });
  plaque(b,1.9,1.7,0.6);
  return done(g,b); };
/* Big Tom / Long Tom: Blomefield 32-pounder, ~9.5 ft barrel, concrete
   field carriage, iron wheels. In park 1869, to Canatara c.1959,
   returned 2015 — absent from Veterans Park in between. */
BUILDERS.bigTomCannon1869 = function(o){
  var y=yr(o), g=grp('bigTomCannon1869',y);
  if(y<1869||(y>=1959&&y<2015))
    return grp('bigTomCannon1869',y,y>=1959?'at-canatara':null,true);
  var b=new Batch();
  b.box(4.6,0.18,3.2,0,0.09,0,0xb9b3a6,0,0,0);
  cannon(b,0,-0.3,0.15,2.9,0.62,0x2e2e30,0x9aa0a6);   /* concrete carriage */
  plaque(b,1.9,1.6,0.5);
  return done(g,b); };
/* LAV III memorial, unveiled 2016 (Afghan mission). Original
   low-detail armoured vehicle form, no markings copied. */
BUILDERS.lavIiiMemorial2016 = function(o){
  var y=yr(o), g=grp('lavIiiMemorial2016',y);
  if(y<2016) return grp('lavIiiMemorial2016',y,null,true);
  var b=new Batch(), OD=0x4a5238, OD2=0x3d4530;
  b.box(8.6,0.35,4.6,0,0.17,0,0xb9b3a6,0,0,0);        /* plinth */
  b.box(6.9,1.25,2.65,0,1.55,0,OD,0,0,0);             /* hull */
  b.box(1.5,1.05,2.4,3.85,1.42,0,OD,0,0,-0.42);       /* sloped nose */
  b.box(6.4,0.55,2.3,-0.2,2.42,0,OD2,0,0,0);          /* upper hull */
  b.cyl(0.95,1.1,0.62,10,0.9,2.95,0,OD,0,0,0,true,false); /* turret */
  b.tube(1.7,3.05,0,4.15,3.18,0,0.075,OD2,7);         /* cannon */
  b.box(1.15,0.5,0.9,-2.5,2.85,0,OD2,0,0,0);          /* rear deck box */
  [-2.55,-0.95,0.95,2.55].forEach(function(x){
    [-1.38,1.38].forEach(function(z){
      b.cyl(0.56,0.56,0.34,14,x,0.92,z,0x22262a,Math.PI/2,0,0,true,true);
      b.cyl(0.24,0.24,0.38,9,x,0.92,z,OD2,Math.PI/2,0,0,true,true); }); });
  plaque(b,4.9,2.5,0.6);
  flagpole(b,-5.2,-2.2,8,'CA',1.9);
  return done(g,b); };
/* Veterans/Victoria Park bandstand (concerts from 1898; two
   bandstands, gone by mid-20th c. — gate 1898–1955 estimated). */
BUILDERS.veteransParkBandstand1898 = function(o){
  var y=yr(o), g=grp('veteransParkBandstand1898',y);
  if(y<1898||y>1955) return grp('veteransParkBandstand1898',y,null,true);
  var b=new Batch(), W=0xe8e2d4;
  b.cyl(3.6,3.85,0.85,10,0,0.42,0,0x9a8a72,0,0,0,true,false);
  for(var i=0;i<10;i++){ var a=i/10*Math.PI*2;
    b.cyl(0.09,0.09,2.9,7,Math.cos(a)*3.25,2.3,Math.sin(a)*3.25,W,0,0,0,true,false);
    var a2=(i+1)/10*Math.PI*2;
    b.tube(Math.cos(a)*3.25,1.55,Math.sin(a)*3.25,
           Math.cos(a2)*3.25,1.55,Math.sin(a2)*3.25,0.035,W,5); }
  b.cyl(0.3,4.15,1.7,10,0,4.6,0,0x5a4a3a,0,0,0,true,false);
  b.sph(0.16,0,5.65,0,0xc9a227,1,7);
  for(i=0;i<5;i++) b.box(1.5,0.16,0.45,0,0.12+i*0.17,4.15-i*0.0,0xb9b3a6,0,0,0);
  return done(g,b); };
/* Cairn thermometer, 1936 centennial gift, east end of park. */
BUILDERS.veteransParkCairnThermometer1936 = function(o){
  var y=yr(o), g=grp('veteransParkCairnThermometer1936',y);
  if(y<1936) return grp('veteransParkCairnThermometer1936',y,null,true);
  var b=new Batch();
  b.disc(1.9,0,0.04,0,0xcac2b0,16);
  b.cyl(0.55,1.25,2.5,9,0,1.25,0,0x8b8578,0,0,0,true,false);
  b.sph(0.62,0.4,0.75,0.55,0x7d7668,0.85,8);
  b.sph(0.5,-0.55,1.35,-0.3,0x9a9284,0.85,8);
  b.box(0.34,1.7,0.1,0,1.75,0.86,0xf2efe6,0,0,0);     /* thermometer face */
  b.box(0.09,1.15,0.12,0,1.62,0.88,0xc0392b,0,0,0);
  plaque(b,1.5,1.4,0.6);
  return done(g,b); };
/* Point Edward cenotaph / Veterans Memorial Park obelisk, unveiled
   spring 1922 by Lord Byng; battle names on shaft. */
BUILDERS.pointEdwardCenotaph1922 = function(o){
  var y=yr(o), g=grp('pointEdwardCenotaph1922',y);
  if(y<1922) return grp('pointEdwardCenotaph1922',y,null,true);
  var b=new Batch(), GR=0x9aa0a6;
  b.disc(4.4,0,0.04,0,0xcac2b0,20);
  b.box(3.4,0.45,3.4,0,0.22,0,0x767d85,0,0,0);
  b.box(2.5,0.6,2.5,0,0.75,0,GR,0,0,0);
  b.box(1.9,1.5,1.9,0,1.8,0,GR,0,0,0);                /* inscribed base */
  b.box(1.45,1.1,0.1,0,1.85,0.99,0x555b61,0,0,0);
  b.cyl(0.1,0.78,4.6,4,0,4.85,0,GR,0,Math.PI/4,0,true,false); /* obelisk */
  b.sph(0.2,0,7.3,0,0x767d85,1,7);
  [-2.1,2.1].forEach(function(x){
    b.tube(x,0,2.3,x,0.9,2.05,0.035,0x33373c,5);
    b.cyl(0.4,0.4,0.12,12,x,1.05,2.0,0x2e5c38,1.1,0,0,true,true);
    b.sph(0.12,x,1.13,2.12,0xc0392b,0.7,7); });
  flagpole(b,-3.9,-2.2,8.5,'CA',2.0);
  return done(g,b); };
/* Germain Park Golden Hawk: Canadair Sabre Mk 5 in metallic gold/red
   Golden Hawks colours on a pedestal mount, Sept 1973; removed
   fall 2013–Dec 2014 for restoration (absent then). */
BUILDERS.germainGoldenHawkSabre1973 = function(o){
  var y=yr(o), g=grp('germainGoldenHawkSabre1973',y);
  if(y<1973||(y>=2014&&y<2015&&o&&o.month&&o.month<12))
    return grp('germainGoldenHawkSabre1973',y,null,true);
  if(y===2014&&!(o&&o.month)) { /* most of 2014 it was down */ }
  var b=new Batch(), GOLD=0xd4a017, RED=0xc8102e;
  b.disc(7.5,0,0.05,0,0xcac2b0,24);
  b.box(3.2,0.6,2.2,0,0.3,0,0x8d9299,0,0,0);
  b.tube(0,0.5,0,0.6,4.6,0,0.24,0x767d85,9);          /* mount pylon */
  b.box(1.9,1.0,0.14,0,1.15,1.25,0x33373c,-0.3,0,0);  /* RCAF plaque */
  /* Sabre airframe, nose +X, slight climb */
  var cy=5.35;
  b.cyl(0.52,0.62,8.6,12,0,cy,0,GOLD,0,0,Math.PI/2-0.1,true,true);
  b.cyl(0.34,0.5,1.3,10,4.75,cy+0.42,0,0x22262a,0,0,Math.PI/2-0.1,true,false); /* intake */
  b.sph(0.46,2.15,cy+0.62,0,0x394048,0.72,10);        /* canopy */
  b.box(2.5,0.14,8.9,-0.5,cy-0.05,0,GOLD,0,0.32,0);   /* swept wing */
  b.box(0.85,0.16,3.3,-4.15,cy+0.55,0,GOLD,0,0.3,0);  /* tailplane */
  b.box(1.7,1.55,0.14,-4.35,cy+0.95,0,RED,0,0,0.42);  /* fin, red */
  b.box(8.7,0.3,0.66,0,cy-0.28,0,RED,0,0,0.1);        /* red cheatline mass */
  [-4.35,4.35].forEach(function(z){
    b.sph(0.2,-1.75,cy-0.1,z,RED,0.8,7); });         /* wingtip tanks hint */
  flagpole(b,-6.2,-3.4,8.5,'CA',2.0);
  return done(g,b); };

/* ==================================================================
   SARNIA — Canatara Park (1931-33) bespoke set
   ================================================================== */
/* Rotary accessible playground by central lawn: Sensory Dome,
   "Rock n Raft" seating six + mobility device, inclusive decks. */
BUILDERS.canataraRotaryPlayground = function(o){
  var y=yr(o), g=grp('canataraRotaryPlayground',y,y<2000?'earlier':'rotary-inclusive');
  if(y<1932) return grp('canataraRotaryPlayground',y,null,true);
  var b=new Batch();
  b.box(22,0.1,14,0,0.05,0,0x9db3a8,0,0,0);
  deck(b,-6,-1,3.2,3.2,1.45,0x2e6da4,0xd8b13c,0xc0392b);
  deck(b,-1.8,0.6,2.8,2.8,1.05,0x2e6da4,0xd8b13c,null);
  b.box(4.6,0.14,1.25,-3.9,1.25,-0.2,0x2e6da4,0,0.18,0);
  b.box(1.3,0.14,5.6,-6,0.78,3.4,0x2e8b57,0.2,0,0);   /* ramp */
  slide(b,-6,-2.9,Math.PI,1.45,0xc0392b,0.65);
  slide(b,-0.2,0.6,Math.PI/2,1.05,0x2e8b57,0.6);
  /* Sensory Dome */
  b.sph(1.55,4.6,0.55,-2.6,0xd8b13c,0.78,13);
  b.sph(0.5,4.6,1.72,-2.6,0xc0392b,0.7,9);
  for(var i=0;i<8;i++){ var a=i/8*Math.PI*2;
    b.sph(0.2,4.6+Math.cos(a)*1.5,0.62,-2.6+Math.sin(a)*1.5,
      i%2?0x2e6da4:0xc0392b,0.8,7); }
  /* Rock n Raft: broad rocking platform */
  b.box(3.4,0.28,2.2,4.8,0.72,2.4,0x8a5a2b,0.05,0.2,0);
  b.cyl(0.5,0.5,3.0,10,4.8,0.32,2.4,0x5c666e,0,0,Math.PI/2,true,false);
  [-1.2,0,1.2].forEach(function(dx){
    b.box(0.55,0.55,0.5,4.8+dx,1.12,1.75,0xc0392b,0,0.2,0); });
  swings(b,8.6,-3.4,-0.2,4,0x2e6da4,0x22262a,true);
  b.box(1.2,0.55,0.75,8.6,0.6,-0.9,0x2e8b57,0,0,0);   /* accessible swing */
  climber(b,-8.8,3.6,1.5,1.9,0xc0392b);
  return done(g,b); };
/* Smaller playground by the Children's Animal Farm (worn paint noted
   in parent reports — muted palette is the point). */
BUILDERS.canataraAnimalFarmPlayground = function(o){
  var y=yr(o), g=grp('canataraAnimalFarmPlayground',y);
  if(y<1964) return grp('canataraAnimalFarmPlayground',y,null,true);
  var b=new Batch();
  b.box(15,0.1,10,0,0.05,0,0xc9b489,0,0,0);
  deck(b,-3.6,0,2.5,2.5,1.4,0x7a8a99,0xb8a888,0x9a6b5a);
  slide(b,-3.6,1.4,0,1.4,0xa89878,0.58);
  swings(b,2.4,-2.2,0.1,4,0x7a8a99,0x33373c,true);
  b.cyl(0.07,0.07,0.8,6,3.2,0.4,2.2,0x7a8a99,0,0,0,true,false);
  b.cyl(1.0,1.0,0.09,13,3.2,0.85,2.2,0x9a6b5a,0,0,0,true,false);
  /* split-rail farm fence */
  for(var x=-7;x<=7;x+=1.75){
    b.box(0.14,1.05,0.14,x,0.52,-4.6,0x8a6b4a,0,0,0); }
  b.box(14.4,0.12,0.08,0,0.92,-4.6,0xa07a52,0,0,0);
  b.box(14.4,0.12,0.08,0,0.5,-4.6,0xa07a52,0,0,0);
  return done(g,b); };
/* Canatara bandshell stage near beach (facility point in data). */
BUILDERS.canataraBandshell = function(o){
  var y=yr(o), g=grp('canataraBandshell',y);
  if(y<1932) return grp('canataraBandshell',y,null,true);
  var b=new Batch();
  b.box(13,0.9,7.5,0,0.45,-1,0xb9b3a6,0,0,0);        /* stage */
  b.box(13.6,4.6,0.5,0,3.1,-4.9,0xe8e2d4,0,0,0);     /* back wall */
  /* shell: concentric arch ribs */
  for(var i=0;i<5;i++){ var r=5.6-i*0.55;
    for(var j=0;j<9;j++){ var a0=j/9*Math.PI,a1=(j+1)/9*Math.PI;
      b.tube(Math.cos(a0)*r,0.9+Math.sin(a0)*r*0.78,-4.4+i*1.15,
             Math.cos(a1)*r,0.9+Math.sin(a1)*r*0.78,-4.4+i*1.15,
             0.09,i%2?0xd8d5cc:0x2e6da4,5); } }
  b.box(15,0.12,9,0,0.06,7.5,0x8fa06a,0,0,0);         /* audience lawn */
  [-4,0,4].forEach(function(x){
    b.box(2.6,0.1,0.6,x,0.55,6.2,0x8a6b4a,0,0,0);
    b.box(0.14,0.55,0.55,x-1.1,0.27,6.2,0x33373c,0,0,0);
    b.box(0.14,0.55,0.55,x+1.1,0.27,6.2,0x33373c,0,0,0); });
  return done(g,b); };
/* Seaway Kiwanis Pavilion, event pavilion by Animal Farm
   (named point 4107,-240 in index). */
BUILDERS.canataraSeawayKiwanisPavilion = function(o){
  var y=yr(o), g=grp('canataraSeawayKiwanisPavilion',y);
  if(y<1964) return grp('canataraSeawayKiwanisPavilion',y,null,true);
  var b=new Batch();
  pavilion(b,15,9,3.4,'hip',0xe8e2d4,0x2e4a34,0,0,0,5);
  b.box(5,3.0,3.6,-10.2,1.5,0,0xd9cfba,0,0,0);        /* kitchen block */
  b.box(5.5,0.2,4.1,-10.2,3.2,0,0x2e4a34,0,0,0);
  addSign(g,5.2,0.8,['SEAWAY KIWANIS PAVILION'],
    '#2e4a34','#ffffff',0,3.95,4.85,0);
  return done(g,b); };
/* Canatara beach pavilion + lifeguarded section: lifeguard building,
   raised stand ONLY in guarded zone, accessible matting, Blue Flag
   style plain sign (no logo). */
BUILDERS.canataraBeachPavilionLifeguard = function(o){
  var y=yr(o), g=grp('canataraBeachPavilionLifeguard',y);
  if(y<1932) return grp('canataraBeachPavilionLifeguard',y,null,true);
  var b=new Batch();
  b.box(30,0.1,15,0,0.05,5,0xe6d7ae,0,0,0);           /* sand */
  pavilion(b,10,6.5,3.2,'hip',0xf2efe6,0x2e6da4,-8,-3.5,0,4);
  /* lifeguard building */
  b.box(6.5,3.1,4.2,4.5,1.55,-4,0xf2efe6,0,0,0);
  b.box(7.1,0.2,4.8,4.5,3.3,-4,0xc0392b,0,0,0);
  b.box(4.6,1.2,0.1,4.5,2.0,-1.85,0x2e3438,0,0,0);
  addSign(g,3.8,0.7,['LIFEGUARD'],'#c0392b','#ffffff',4.5,3.75,-1.8,0);
  /* raised lifeguard stand in guarded zone */
  [[-0.55,-0.4],[0.55,-0.4],[-0.55,0.4],[0.55,0.4]].forEach(function(p){
    b.tube(1.5+p[0]*1.5,0,6+p[1]*1.5,1.5+p[0],2.15,6+p[1],0.055,0xf2efe6,6); });
  b.box(1.5,0.14,1.15,1.5,2.2,6,0xf2efe6,0,0,0);
  b.box(1.5,0.85,0.12,1.5,2.7,5.5,0xf2efe6,0,0,0);
  b.box(1.7,0.1,1.5,1.5,3.55,6,0xc0392b,0.12,0,0);    /* shade roof */
  /* guarded-zone buoys + matting */
  for(var i=0;i<6;i++) b.sph(0.3,-7.5+i*3.4,0.28,12.5,0xc0392b,0.85,8);
  b.box(1.7,0.06,12,-3.5,0.12,6,0x8d9299,0,0,0);
  b.cyl(0.05,0.05,3.4,6,10.5,1.7,-1,0x5c666e,0,0,0,true,false);
  addSign(g,2.0,0.75,['BLUE FLAG','BEACH'],'#1d4e79','#ffffff',10.5,3.1,-0.92,0);
  return done(g,b); };
/* Canatara log cabin complex: square-log cabin (moved 1971, replica
   after decay), carriage house, smoke house, cedar shingles. */
BUILDERS.canataraLogCabinComplex1971 = function(o){
  var y=yr(o), g=grp('canataraLogCabinComplex1971',y,y<2020?'original-1830s':'replica');
  if(y<1971) return grp('canataraLogCabinComplex1971',y,null,true);
  var b=new Batch(), LOG=0x7a5c3e, LOG2=0x8a6b4a;
  /* two-storey square-log cabin */
  for(var i=0;i<9;i++)
    b.box(6.4,0.42,4.8,0,0.35+i*0.44,0,i%2?LOG:LOG2,0,0,0);
  b.box(7.1,0.16,3.1,0,4.85,-1.15,0x6e5238,0.55,0,0); /* cedar roof */
  b.box(7.1,0.16,3.1,0,4.85,1.15,0x6e5238,-0.55,0,0);
  b.box(0.95,2.0,0.14,-1.4,1.25,2.45,0x4c4238,0,0,0);
  [[1.3,1.5],[1.3,3.1],[-1.4,3.1]].forEach(function(p){
    b.box(0.95,1.05,0.12,p[0],p[1],2.45,0xbfe0f2,0,0,0);
    b.box(1.1,0.12,0.16,p[0],p[1]+0.58,2.45,0xf2efe6,0,0,0); });
  b.box(0.8,3.4,0.8,3.55,2.6,0,0x9a5a44,0,0,0);       /* brick chimney */
  /* carriage house */
  b.box(4.6,2.7,3.6,6.8,1.35,1.2,LOG2,0,0.25,0);
  b.box(5.1,0.15,2.4,6.8,3.25,0.35,0x6e5238,0.5,0.25,0);
  b.box(5.1,0.15,2.4,6.8,3.25,2.05,0x6e5238,-0.5,0.25,0);
  b.box(2.2,2.0,0.14,6.15,1.15,2.85,0x4c4238,0,0.25,0);
  /* smoke house */
  b.box(2.0,2.3,2.0,-5.4,1.15,1.6,LOG,0,-0.2,0);
  b.cyl(0.15,1.75,1.0,4,-5.4,2.8,1.6,0x6e5238,0,Math.PI/4-0.2,0,true,false);
  plaque(b,2.8,3.6,0.4);
  return done(g,b); };
/* Children's Mini Choo Choo Train + station (rubber-wheeled train
   from June 2013; station building older, gate train 2013). */
BUILDERS.canataraMiniTrain2013 = function(o){
  var y=yr(o), g=grp('canataraMiniTrain2013',y);
  if(y<2013) return grp('canataraMiniTrain2013',y,null,true);
  var b=new Batch();
  /* station */
  b.box(7,3.0,4.2,-6.5,1.5,-3.5,0xf2e3c9,0,0,0);
  b.box(7.8,0.18,2.9,-6.5,3.65,-4.55,0xc0392b,0.48,0,0);
  b.box(7.8,0.18,2.9,-6.5,3.65,-2.45,0xc0392b,-0.48,0,0);
  b.box(7.6,0.16,2.2,-6.5,2.75,-0.9,0x8a6b4a,0.18,0,0); /* platform canopy */
  addSign(g,4.6,0.75,['TRAIN STATION'],'#c0392b','#ffffff',-6.5,3.15,-1.32,0);
  /* locomotive */
  b.box(3.6,0.5,1.5,1.5,0.65,1.5,0x22262a,0,0,0);
  b.cyl(0.52,0.52,2.1,11,2.15,1.45,1.5,0xc0392b,0,0,Math.PI/2,true,true);
  b.box(1.35,1.65,1.55,0.15,1.7,1.5,0x2e6da4,0,0,0);  /* cab */
  b.box(1.7,0.14,1.9,0.15,2.62,1.5,0x22262a,0,0,0);
  b.cyl(0.14,0.24,0.75,8,3.05,2.25,1.5,0x22262a,0,0,0,true,false);
  b.cyl(0.3,0.3,0.35,9,2.45,2.12,1.5,0xd8b13c,0,0,0,true,false);
  b.box(0.7,0.75,1.5,3.65,0.55,1.5,0xd8b13c,0,0,-0.5);/* cowcatcher */
  [[0.3],[1.5],[2.7]].forEach(function(p){
    [-0.78,0.78].forEach(function(z){
      b.cyl(0.42,0.42,0.14,12,p[0],0.42,1.5+z,0x22262a,Math.PI/2,0,0,true,true); }); });
  /* two open passenger cars */
  [-3.4,-7.0].forEach(function(x,ci){
    b.box(3.0,0.45,1.5,x,0.62,1.5,ci?0x2e8b57:0xd8b13c,0,0,0);
    for(var i=0;i<4;i++) b.box(0.55,0.55,1.25,x-1.05+i*0.7,1.12,1.5,0x8a6b4a,0,0,0);
    [[-1.05],[1.05]].forEach(function(p){
      [-0.78,0.78].forEach(function(z){
        b.cyl(0.36,0.36,0.14,11,x+p[0],0.36,1.5+z,0x22262a,Math.PI/2,0,0,true,true); }); });
    b.box(3.3,0.12,1.85,x,2.25,1.5,0xf2efe6,0,0,0);
    [[-1.45,-0.8],[1.45,-0.8],[-1.45,0.8],[1.45,0.8]].forEach(function(p){
      b.cyl(0.04,0.04,1.35,5,x+p[0],1.55,1.5+p[1],0x5c666e,0,0,0,true,false); }); });
  return done(g,b); };
/* Canatara pump/BMX track south of Animal Farm. */
BUILDERS.canataraPumpTrack = function(o){
  var y=yr(o), g=grp('canataraPumpTrack',y);
  if(y<2000) return grp('canataraPumpTrack',y,null,true);
  var b=new Batch();
  b.box(24,0.12,15,0,0.06,0,0x9a8a72,0,0,0);
  var i;
  for(i=0;i<22;i++){ var a=i/22*Math.PI*2;
    var x=Math.cos(a)*9.2,z=Math.sin(a)*5.4;
    var h=0.55+0.5*Math.abs(Math.sin(a*3));
    b.sph(1.55,x,h*0.42,z,0xa8906c,0.5,9); }
  for(i=0;i<4;i++) b.sph(1.9,-6+i*4,0.5,0,0xa8906c,0.48,9);
  b.box(3.4,0.14,2.2,10.8,0.35,4.6,0x8d9299,0,0.4,0); /* start ramp */
  return done(g,b); };
/* Children's Animal Farm red barn + paddock fences (opened 1964). */
BUILDERS.canataraAnimalFarmBarn1964 = function(o){
  var y=yr(o), g=grp('canataraAnimalFarmBarn1964',y);
  if(y<1964) return grp('canataraAnimalFarmBarn1964',y,null,true);
  var b=new Batch(), RED=0xa83a2e;
  b.box(9,4.2,6.5,0,2.1,0,RED,0,0,0);
  b.box(9.8,0.18,4.3,0,5.15,-1.65,0x5c666e,0.52,0,0); /* gambrel-ish roof */
  b.box(9.8,0.18,4.3,0,5.15,1.65,0x5c666e,-0.52,0,0);
  b.box(9.8,0.18,2.6,0,6.15,0,0x5c666e,0,0,0);
  b.box(3.0,3.2,0.16,0,1.7,3.32,0xf2efe6,0,0,0);
  b.box(2.7,2.9,0.18,0,1.7,3.36,RED,0,0,0);
  b.box(0.14,2.9,0.2,0,1.7,3.4,0xf2efe6,0,0,0);
  b.box(2.7,0.14,0.2,0,1.7,3.4,0xf2efe6,0,0,0);
  [[-3.2,3.1],[3.2,3.1],[-3.2,1.4],[3.2,1.4]].forEach(function(p){
    b.box(1.0,1.1,0.14,p[0],p[1],3.32,0xf2efe6,0,0,0); });
  addSign(g,4.8,0.8,["CHILDREN'S ANIMAL FARM"],'#a83a2e','#ffffff',0,4.55,3.45,0);
  /* paddocks */
  for(var x=-11;x<=11;x+=2.2){
    if(Math.abs(x)<5) continue;
    b.box(0.14,1.1,0.14,x,0.55,7.5,0x8a6b4a,0,0,0); }
  b.box(9,0.12,0.08,-8.2,0.95,7.5,0xa07a52,0,0,0);
  b.box(9,0.12,0.08,8.2,0.95,7.5,0xa07a52,0,0,0);
  b.box(9,0.12,0.08,-8.2,0.55,7.5,0xa07a52,0,0,0);
  b.box(9,0.12,0.08,8.2,0.55,7.5,0xa07a52,0,0,0);
  return done(g,b); };

/* ==================================================================
   SARNIA — Centennial / Germain / Norm Perry / Tecumseh / others
   ================================================================== */
/* Suncor Agora stage, Centennial Park: doubled stage facing the bay
   (west), big concrete pad, no canopy, industrial-box back building
   with washrooms (2017 reopening form; pre-2013 Dow People Place
   smaller — variant). */
BUILDERS.centennialAgoraStage = function(o){
  var y=yr(o), v=y<2017?'dow-people-place':'agora-2017';
  var g=grp('centennialAgoraStage',y,v);
  if(y<1967||(y>=2013&&y<2017))
    return grp('centennialAgoraStage',y,y>=2013?'closed-remediation':null,true);
  var b=new Batch();
  var W=v==='agora-2017'?17:10;
  b.box(W,1.15,8,0,0.57,0,0xa8adb0,0,0,0);            /* stage deck */
  b.box(W+1,5.2,3.2,0,2.6,-5.4,0x8d9299,0,0,0);       /* back building */
  b.box(W+1.6,0.35,4.0,0,5.4,-5.4,0x5c666e,0,0,0);
  b.box(W*0.7,3.4,0.3,0,2.9,-3.72,0x394048,0,0,0);    /* stage opening */
  [-W/2+0.6,W/2-0.6].forEach(function(x){
    b.cyl(0.09,0.09,6.4,7,x,3.2,3.6,0x33373c,0,0,0,true,false);
    b.box(0.7,0.5,0.4,x,6.1,3.6,0x1c1c22,0,0,0); });  /* light stacks */
  b.box(W+7,0.14,15,0,0.07,11.5,0xb5b9bc,0,0,0);      /* audience pad */
  if(v==='agora-2017')
    addSign(g,5.4,0.9,['AGORA'],'#394048','#ffffff',0,6.15,-3.65,0);
  return done(g,b); };
/* Centennial accessible playground + flag court + floral gardens
   (2017 form; closed 2013-16). */
BUILDERS.centennialPlaygroundFlagCourt = function(o){
  var y=yr(o), g=grp('centennialPlaygroundFlagCourt',y);
  if(y<1967||(y>=2013&&y<2017))
    return grp('centennialPlaygroundFlagCourt',y,y>=2013?'closed-remediation':null,true);
  var b=new Batch();
  b.box(19,0.1,12,-4,0.05,0,0x9db3a8,0,0,0);
  deck(b,-8.5,-1.5,3.0,3.0,1.5,0x2e8b57,0xd8b13c,0x2e6da4);
  b.box(1.3,0.14,5.2,-8.5,0.82,2.2,0x2e8b57,0.2,0,0);
  slide(b,-6.4,-1.5,Math.PI/2,1.5,0xc0392b,0.62);
  climber(b,-3.4,-3,1.45,1.85,0xd8b13c);
  swings(b,-1.2,2.6,-0.1,4,0x2e8b57,0x22262a,true);
  /* flag court: semicircle of poles, CA centre */
  b.disc(5.6,9.5,0.08,0,0xcac2b0,20);
  flagpole(b,9.5,-2.6,10,'CA',2.4);
  for(var i=0;i<6;i++){ var a=Math.PI*(0.12+i*0.152);
    var x=9.5+Math.cos(a)*4.6,z=0.8+Math.sin(a)*3.4;
    flagpole(b,x,z,7.2,i%2?'CA':null,1.5);
    if(!(i%2)) b.box(1.5,0.85,0.03,x+0.8,6.55,z,[0x2e6da4,0x2e8b57,0xd8b13c][i/2],0,0,0); }
  /* floral garden beds */
  var cols=[0xc0392b,0xe78fb3,0xd8b13c,0x8e6cc8];
  for(i=0;i<5;i++){ b.box(3.6,0.3,1.5,-10+i*4.4,0.2,6.4,0x5e7d4a,0,0,0);
    for(var j=0;j<6;j++) b.sph(0.27,-11.4+i*4.4+j*0.58,0.5,6.4,cols[(i+j)%4],0.75,7); }
  return done(g,b); };
/* MacPherson Fountain: stainless + ABS tubing illusion of swimming
   black fish beside the river (Ron Baird; ~1990s, gate 1990 est).
   Data point is in Bayshore Park host; sources say Centennial —
   adjacent parcels, see research. */
BUILDERS.macPhersonFountain = function(o){
  var y=yr(o), g=grp('macPhersonFountain',y);
  if(y<1990) return grp('macPhersonFountain',y,null,true);
  var b=new Batch(), SS=0xb8bcc0, BK=0x1c1c22;
  b.disc(4.6,0,0.1,0,0x9aa0a6,22);
  b.disc(4.1,0,0.24,0,0x3e7ea6,22);
  /* arcing stainless tubes */
  for(var i=0;i<5;i++){ var a=i/5*Math.PI*2;
    var x0=Math.cos(a)*3.4,z0=Math.sin(a)*3.4;
    b.tube(x0,0.25,z0,x0*0.35,2.6+i*0.22,z0*0.35,0.07,SS,7);
    b.tube(x0*0.35,2.6+i*0.22,z0*0.35,-x0*0.25,0.4,-z0*0.25,0.07,SS,7); }
  /* black fish forms leaping through the arcs */
  for(i=0;i<7;i++){ var a2=i/7*Math.PI*2+0.4;
    var fx=Math.cos(a2)*2.1,fz=Math.sin(a2)*2.1,fy=1.15+((i*37)%50)/45;
    b.sph(0.42,fx,fy,fz,BK,0.62,9);
    b.box(0.55,0.5,0.09,fx-Math.cos(a2)*0.55,fy,fz-Math.sin(a2)*0.55,BK,0,-a2,0.4);
    b.cyl(0.015,0.09,0.7,6,fx,fy-0.55,fz,0xbfe0f2,0,0,0,true,false); }
  plaque(b,4.4,3.2,0.7);
  return done(g,b); };
/* Germain Park playground + splash pad: new accessible playground
   2025 (toddler zone, NO swings — old set removed, not replaced),
   splash pad opened 25 Sept 2026 (14 features). Earlier: swings. */
BUILDERS.germainPlaygroundSplash = function(o){
  var y=yr(o), m=(o&&o.month)||12;
  var v=y>=2026&&(y>2026||m>=10)?'splash-2026':(y>=2025?'playground-2025':'earlier');
  var g=grp('germainPlaygroundSplash',y,v);
  if(y<1954) return grp('germainPlaygroundSplash',y,null,true);
  var b=new Batch();
  b.box(21,0.1,13,-2,0.05,0,0x9db3a8,0,0,0);
  if(v==='earlier'){
    deck(b,-7,0,2.7,2.7,1.6,0xc0392b,0xd8b13c,0x2e6da4);
    slide(b,-7,1.5,0,1.6,0x2e8b57,0.6);
    swings(b,-1.5,-2.6,0,4,0xc0392b,0x22262a,true);
    climber(b,2.6,2.2,1.4,1.8,0xd8b13c);
    return done(g,b); }
  deck(b,-7.5,-1.2,3.2,3.2,1.5,0x2e8b57,0xd8b13c,0xc0392b);
  b.box(1.3,0.14,5.4,-7.5,0.82,2.3,0x2e8b57,0.2,0,0);
  slide(b,-5.4,-1.2,Math.PI/2,1.5,0x2e6da4,0.64);
  climber(b,-2.6,-3,1.55,2.0,0xc0392b);
  /* toddler zone: low deck, small slide, panels — deliberately no swings */
  deck(b,-2.2,2.8,2.2,2.2,0.75,0xd8b13c,0xe78fb3,null);
  slide(b,-2.2,4.15,0,0.75,0xe78fb3,0.5);
  b.box(1.5,0.95,0.12,0.6,0.62,2.8,0x2e6da4,0,0.4,0);
  b.sph(0.62,1.9,0.5,3.6,0xc0392b,0.8,9);
  if(v==='splash-2026'){
    b.disc(4.4,6.8,0.13,-0.6,0x7fb6d9,22);
    var cols=[0xc0392b,0xd8b13c,0x2e6da4,0x2e8b57,0xe78fb3];
    for(var i=0;i<14;i++){ var a=i/14*Math.PI*2;
      var r=i%2?3.3:1.9, x=6.8+Math.cos(a)*r, z=-0.6+Math.sin(a)*r;
      var h=1.1+((i*41)%60)/55;
      b.cyl(0.055,0.055,h,6,x,h/2+0.1,z,cols[i%5],0,0,0,true,false);
      b.sph(0.17,x,h+0.2,z,cols[i%5],0.8,7);
      b.cyl(0.015,0.26,0.75,7,x,h-0.15,z,0xbfe0f2,0,0,0,true,false); }
    b.cyl(0.09,0.09,2.9,7,6.8,1.55,-0.6,0xc0392b,0,0,0,true,false);
    b.cyl(0.75,0.25,0.65,10,6.8,3.25,-0.6,0xd8b13c,0,0,0,true,false); /* dump bucket */
  }
  return done(g,b); };
/* Norm Perry Park: 1924 grandstand + floodlights (grandstand long
   gone), fieldhouse 1954, ticket booth 1958, artificial turf Alix
   Field 2012-13 with score clock/broadcast booth/bleachers. */
BUILDERS.normPerryGrandstandField = function(o){
  var y=yr(o), v=y<1957?'athletic-park':(y<2013?'norm-perry-grass':'alix-turf');
  var g=grp('normPerryGrandstandField',y,v);
  if(y<1924) return grp('normPerryGrandstandField',y,null,true);
  var b=new Batch();
  b.box(62,0.12,42,6,0.06,0,v==='alix-turf'?0x3e7d44:0x6a9455,0,0,0);
  /* Canadian football yard lines */
  for(var i=0;i<11;i++) b.box(0.22,0.15,38,-19+i*5.5,0.08,0,0xf2f0e8,0,0,0);
  b.box(58,0.15,0.25,6,0.08,-19,0xf2f0e8,0,0,0);
  b.box(58,0.15,0.25,6,0.08,19,0xf2f0e8,0,0,0);
  /* goal posts */
  [-22,34].forEach(function(x){
    b.cyl(0.07,0.07,3.2,6,x,1.6,0,0xd8b13c,0,0,0,true,false);
    b.tube(x,3.2,-2.85,x,3.2,2.85,0.055,0xd8b13c,6);
    b.tube(x,3.2,-2.85,x,6.4,-2.85,0.045,0xd8b13c,6);
    b.tube(x,3.2,2.85,x,6.4,2.85,0.045,0xd8b13c,6); });
  if(y<1977){ /* wooden grandstand, west side */
    for(i=0;i<10;i++) b.box(3.2,0.32,30,-27.5-i*0.85,0.6+i*0.52,0,
      i%2?0x8a6b4a:0x9a7a56,0,0,0);
    b.box(9.5,0.18,31.5,-31.5,6.6,0,0x4c4238,0,0,0.18);
    [-14,-5,5,14].forEach(function(z){
      b.cyl(0.11,0.11,6.2,6,-27.2,3.1,z,0x6e5238,0,0,0,true,false); });
  } else { /* bleachers + broadcast booth */
    for(i=0;i<8;i++) b.box(2.6,0.3,26,-26.5-i*0.8,0.55+i*0.48,0,0xb8bcc0,0,0,0);
    b.box(3.4,2.5,7,-30.5,5.6,0,0xe8e2d4,0,0,0);
    b.box(0.14,1.1,6.4,-28.75,5.9,0,0x2e3438,0,0,0);
  }
  /* floodlight towers */
  [[-24,-21],[-24,21],[36,-21],[36,21]].forEach(function(p){
    b.cyl(0.14,0.2,y<2013?13:16,7,p[0],(y<2013?13:16)/2,p[1],0x5c666e,0,0,0,true,false);
    b.box(2.6,1.1,0.35,p[0],(y<2013?13:16)+0.4,p[1],0x33373c,0,p[0]<0?0.5:-0.5,0);
    for(var l=0;l<4;l++) b.sph(0.17,p[0]-0.9+l*0.6,(y<2013?13:16)+0.4,
      p[1]+(p[1]<0?0.25:-0.25),0xfff2c9,0.7,6); });
  if(y>=1954){ /* fieldhouse */
    b.box(11,3.6,6,-30,1.8,17.5,0xd9cfba,0,0,0);
    b.box(11.7,0.22,6.7,-30,3.85,17.5,0x4c4238,0,0,0); }
  if(y>=1958){ /* ticket booth */
    b.box(2.2,2.7,2.2,-25.5,1.35,-17.5,0xe8e2d4,0,0,0);
    b.cyl(0.2,1.95,0.9,4,-25.5,3.15,-17.5,0xc0392b,0,Math.PI/4,0,true,false); }
  if(v==='alix-turf'){ /* score clock */
    b.cyl(0.12,0.12,5.2,6,38.5,2.6,-14,0x5c666e,0,0,0,true,false);
    b.box(4.6,2.5,0.35,38.5,6.2,-14,0x1c1c22,0,-0.5,0);
    addSign(g,4.3,2.25,['NORM PERRY PARK'],'#1c1c22','#ffd23e',
      38.32,6.2,-13.8,-0.5+Math.PI); }
  return done(g,b); };
/* Tecumseh Park: accessible playground + fitness challenge course,
   splash pad, Cox Youth Centre skate/BMX park (2022). */
BUILDERS.tecumsehPlaygroundSplashSkate = function(o){
  var y=yr(o), g=grp('tecumsehPlaygroundSplashSkate',y,y>=2022?'2022':'earlier');
  if(y<1930) return grp('tecumsehPlaygroundSplashSkate',y,null,true);
  var b=new Batch();
  b.box(20,0.1,12,-4,0.05,0,0x9db3a8,0,0,0);
  deck(b,-9,-1.5,3.0,3.0,1.6,0xc0392b,0xd8b13c,0x2e6da4);
  b.box(1.3,0.14,5.2,-9,0.88,2.2,0xc0392b,0.2,0,0);
  slide(b,-6.8,-1.5,Math.PI/2,1.6,0x2e8b57,0.62);
  /* fitness challenge course: bars, balance beam, climbing wall */
  [-4.6,-3.2,-1.8].forEach(function(x,i){
    b.tube(x,0,-3.6,x,2.2-i*0.25,-3.6,0.045,0x5c666e,6);
    b.tube(x,0,-2.2,x,2.2-i*0.25,-2.2,0.045,0x5c666e,6);
    b.tube(x,2.2-i*0.25,-3.6,x,2.2-i*0.25,-2.2,0.04,0xd8b13c,6); });
  b.box(4.4,0.16,0.3,-3.2,0.55,0.8,0x8a6b4a,0,0.2,0);
  b.box(2.6,2.3,0.35,0.4,1.15,-2.8,0x2e6da4,-0.18,0,0);
  for(var i=0;i<9;i++) b.sph(0.11,-0.5+(i%3)*0.85,0.55+Math.floor(i/3)*0.7,-2.55,
    [0xc0392b,0xd8b13c,0x2e8b57][i%3],0.7,6);
  swings(b,1.8,3.0,-0.1,3,0xc0392b,0x22262a,true);
  if(y>=2005){ /* splash pad */
    b.disc(3.6,5.6,0.13,-2.2,0x7fb6d9,20);
    [[4.7,-3.1,0x2e6da4],[6.6,-1.2,0xc0392b],[5.6,-0.4,0xd8b13c]].forEach(function(p){
      b.cyl(0.06,0.06,1.95,6,p[0],1.08,p[1],p[2],0,0,0,true,false);
      b.cyl(0.02,0.34,0.85,8,p[0],1.9,p[1],0xbfe0f2,0,0,0,true,false); }); }
  if(y>=2022){ /* skate/BMX park, concrete */
    b.box(15,0.16,11,12.5,0.08,1.5,0xb5b9bc,0,0,0);
    b.box(4.6,1.7,2.8,17.8,0.95,4.6,0xa8adb0,0.5,-0.4,0);
    b.box(4.2,0.5,1.1,9.6,0.35,-2.4,0xa8adb0,0,0.3,0);
    b.box(3.6,0.85,2.4,12.2,0.52,5.4,0xa8adb0,0.28,0,0);
    b.tube(8.2,0.42,3.6,12.4,0.42,3.6,0.045,0x8d9299,6);
    for(i=0;i<4;i++) b.box(2.8,0.16+i*0.16,0.4,15.4,0.14+i*0.08,-1.6-i*0.4,0xa8adb0,0,0,0); }
  return done(g,b); };
/* Tecumseh Pool at Cox Youth Centre: outdoor basin + youth centre. */
BUILDERS.tecumsehPoolCox = function(o){
  var y=yr(o), g=grp('tecumsehPoolCox',y);
  if(y<1960) return grp('tecumsehPoolCox',y,null,true);
  var b=new Batch();
  b.box(24,0.14,16,0,0.07,2,0xcac2b0,0,0,0);
  b.box(16.5,0.2,8.5,-2.5,0.16,2.5,0x3e7ea6,0,0,0);
  for(var i=0;i<5;i++) b.box(16.5,0.22,0.14,-2.5,0.17,-0.9+i*1.75,0x1d3557,0,0,0);
  b.disc(2.5,8.6,0.18,5.6,0x7fb6d9,16);
  b.box(13,4.2,6.5,0,2.1,-8.2,0xd9cfba,0,0,0);       /* Cox Youth Centre */
  b.box(13.8,0.25,7.3,0,4.45,-8.2,0x2e6da4,0,0,0);
  b.box(9,1.5,0.14,0,2.6,-4.9,0x2e3438,0,0,0);
  addSign(g,6.4,0.85,['COX YOUTH CENTRE'],'#2e6da4','#ffffff',0,3.85,-4.88,0);
  for(var f=-11;f<=11;f+=2.2)
    b.cyl(0.035,0.035,1.8,5,f,0.9,9.8,0x8d9299,0,0,0,true,false);
  b.tube(-11,1.78,9.8,11,1.78,9.8,0.03,0x8d9299,5);
  return done(g,b); };
/* Harry Turnbull Park: skate park + kid/adult obstacle-course
   playground with slides and swings (235 Maxwell St). */
BUILDERS.harryTurnbullSkateObstacle = function(o){
  var y=yr(o), g=grp('harryTurnbullSkateObstacle',y);
  if(y<2002) return grp('harryTurnbullSkateObstacle',y,null,true);
  var b=new Batch();
  b.box(17,0.16,12,-5.5,0.08,0,0xb5b9bc,0,0,0);      /* skate pad */
  b.box(5.2,1.9,3.0,-11.8,1.05,-3.2,0xa8adb0,0.52,0.3,0);
  b.box(4.4,0.55,1.2,-6.5,0.38,3.6,0xa8adb0,0,-0.25,0);
  b.box(3.8,0.9,2.6,-2.2,0.55,-3.8,0xa8adb0,0.3,0,0);
  b.tube(-8.5,0.42,0.8,-3.5,0.42,0.8,0.045,0x8d9299,6);
  for(var i=0;i<4;i++) b.box(3.0,0.16+i*0.16,0.42,-1.2,0.14+i*0.08,3.4-i*0.42,0xa8adb0,0,0,0);
  /* obstacle course playground */
  b.box(14,0.1,11,8.5,0.05,0,0x9db3a8,0,0,0);
  deck(b,5.2,-2.6,2.6,2.6,1.55,0x2e6da4,0xd8b13c,0xc0392b);
  slide(b,5.2,-1.1,0,1.55,0xd8b13c,0.6);
  /* ninja obstacle run: stepping pods, monkey bars, warped wall */
  for(i=0;i<5;i++) b.cyl(0.42,0.5,0.35+i*0.17,9,8.6,0.2+i*0.085,-3.8+i*1.25,
    i%2?0xc0392b:0x2e6da4,0,0,0,true,false);
  [-0.75,0.75].forEach(function(z){
    b.tube(11.2,0,z,11.2,2.35,z,0.05,0x5c666e,6);
    b.tube(14.6,0,z,14.6,2.35,z,0.05,0x5c666e,6); });
  for(i=0;i<7;i++) b.tube(11.4+i*0.5,2.35,-0.75,11.4+i*0.5,2.35,0.75,0.032,0xd8b13c,5);
  b.box(0.3,2.9,2.6,13.2,1.45,3.9,0x2e8b57,0,0,-0.32); /* warped wall */
  swings(b,6.2,3.9,0.15,3,0x2e6da4,0x22262a,true);
  return done(g,b); };
/* Point Edward Waterfront Park set: fenced playground, splash pad
   with tall yellow/red spray poles, gazebo + pergola, covered
   pavilions, Souls Memorial garden-plaza. */
BUILDERS.pointEdwardWaterfrontSet = function(o){
  var y=yr(o), g=grp('pointEdwardWaterfrontSet',y,y<1997?'pre-gazebo':'modern');
  if(y<1995) return grp('pointEdwardWaterfrontSet',y,null,true);
  var b=new Batch();
  b.box(26,0.12,7,0,0.06,6.5,0xb9b3a6,0,0,0);        /* waterfront walkway */
  b.box(26,0.1,9,0,0.05,-2.5,0x8fa06a,0,0,0);
  /* fenced playground, equipment in a few sizes */
  deck(b,-8.5,-3,2.8,2.8,1.65,0x2e6da4,0xd8b13c,0xc0392b);
  deck(b,-4.9,-3.6,2.1,2.1,1.0,0x2e8b57,0xe78fb3,null);
  slide(b,-8.5,-1.4,0,1.65,0xc0392b,0.62);
  slide(b,-4.9,-2.3,0,1.0,0xd8b13c,0.52);
  swings(b,-1.6,-4.2,0,3,0x2e6da4,0x22262a,true);
  for(var x=-11.5;x<=0.5;x+=1.7)
    b.cyl(0.035,0.035,1.15,5,x,0.57,-0.6,0x33373c,0,0,0,true,false);
  b.tube(-11.5,1.12,-0.6,0.5,1.12,-0.6,0.03,0x33373c,5);
  /* splash pad: tall yellow + red spray poles (observed colours) */
  b.disc(3.7,4.6,0.13,-2.8,0x7fb6d9,20);
  [[3.7,-3.7,0xd8b13c],[5.6,-1.9,0xc0392b],[4.6,-1.3,0xd8b13c],[5.4,-3.9,0xc0392b]]
    .forEach(function(p){
      b.cyl(0.07,0.07,2.9,7,p[0],1.55,p[1],p[2],0,0,0,true,false);
      b.sph(0.24,p[0],3.1,p[1],p[2],0.8,8);
      b.cyl(0.02,0.5,1.5,8,p[0],2.35,p[1],0xbfe0f2,0,0,0,true,false); });
  if(y>=1997){ /* gazebo + pergola */
    for(var i=0;i<6;i++){ var a=i/6*Math.PI*2;
      b.cyl(0.09,0.09,2.7,7,10.5+Math.cos(a)*2.3,1.45,-3.4+Math.sin(a)*2.3,
        0xf2efe6,0,0,0,true,false); }
    b.cyl(2.75,2.95,0.32,6,10.5,0.16,-3.4,0xb9b3a6,0,0,0,true,false);
    b.cyl(0.25,3.15,1.35,6,10.5,3.5,-3.4,0x2e4a34,0,0,0,true,false);
    [[-2.2,-1.4],[2.2,-1.4],[-2.2,1.4],[2.2,1.4]].forEach(function(p){
      b.box(0.2,2.6,0.2,10.5+p[0],1.3,1.6+p[1],0xe8e2d4,0,0,0); });
    for(i=0;i<7;i++) b.box(5.4,0.14,0.24,10.5,2.72,0.35+i*0.42,0xe8e2d4,0,0,0);
  }
  pavilion(b,8.5,6,3.1,'gable',0xe8e2d4,0x5a4a3a,-8.5,3.2,0,3);
  /* Souls Memorial garden-plaza: low stone ring + planting */
  b.disc(2.9,1.8,0.1,3.6,0xcac2b0,18);
  b.disc(2.2,1.8,0.16,3.6,0x7d9b6a,16,1.55);
  b.cyl(0.28,0.45,1.5,8,1.8,0.85,3.6,0x8d9299,0,0,0,true,false);
  plaque(b,4.3,5.2,0.6);
  return done(g,b); };
/* Rainbow Park sculptures: three public-art pieces on the waterfront
   (forms unconfirmed — abstract originals, flagged in research). */
BUILDERS.rainbowParkSculptures = function(o){
  var y=yr(o), g=grp('rainbowParkSculptures',y);
  if(y<1990) return grp('rainbowParkSculptures',y,null,true);
  var b=new Batch();
  b.box(16,0.1,6,0,0.05,0,0x8fa06a,0,0,0);
  /* 1: rainbow arc */
  for(var i=0;i<12;i++){ var a0=i/12*Math.PI,a1=(i+1)/12*Math.PI;
    b.tube(-5.2+Math.cos(a0)*2.6,Math.sin(a0)*2.6,0,
           -5.2+Math.cos(a1)*2.6,Math.sin(a1)*2.6,0,0.14,
           [0xc0392b,0xe67e22,0xd8b13c,0x2e8b57,0x2e6da4,0x8e6cc8][i%6],7); }
  /* 2: stacked stone cairn figure */
  b.sph(0.85,0,0.55,0,0x8b8578,0.8,9);
  b.sph(0.62,0.1,1.45,0,0x9a9284,0.85,9);
  b.sph(0.42,-0.05,2.25,0,0x8b8578,0.9,8);
  /* 3: sail/wave fin */
  b.box(0.18,3.1,1.7,5.2,1.7,0,0x2e6da4,0,0,0.28);
  b.box(0.16,2.2,1.2,5.75,1.25,0,0x7fb6d9,0,0,0.42);
  plaque(b,2.2,2.2,0.5);
  return done(g,b); };
/* Dow Great Lakes Model (resolved 2026-12-25): ground-level
   concrete basin in the shape of the five Great Lakes, light-blue
   interior, Dow gift 1999, Centennial Park/Point Lands Sarnia.
   Not Point Edward; often dry in recent years. */
BUILDERS.greatLakesSculpturePointEdward = function(o){
  var y=yr(o), g=grp('greatLakesSculpturePointEdward',y);
  if(y<1999) return grp('greatLakesSculpturePointEdward',y,null,true);
  var b=new Batch();
  b.disc(7.5,0,0.12,0,0xcac2b0,22);
  /* five lake basins, west to east, light-blue (dry-pale after 2015) */
  var water=y<2015?0x7fb6d9:0xa8c4cc;
  b.sph(2.2,-4.6,0.22,-1.6,water,0.16,12);
  b.sph(1.7,-1.6,0.22,1.5,water,0.16,12);
  b.sph(1.35,0.6,0.22,-0.9,water,0.16,12);
  b.sph(1.15,2.7,0.22,1.2,water,0.16,12);
  b.sph(1.45,5.0,0.22,-0.4,water,0.16,12);
  plaque(b,2.3,6.8,0.6);
  return done(g,b); };
/* Elks Park + Huron Park small playgrounds (named facility points,
   Point Edward): distinct palettes/layouts, forms estimated. */
BUILDERS.elksParkPlayground = function(o){
  var y=yr(o), g=grp('elksParkPlayground',y);
  if(y<1930) return grp('elksParkPlayground',y,null,true);
  var b=new Batch();
  b.box(13,0.1,9,0,0.05,0,0xc9b489,0,0,0);
  deck(b,-3.4,0,2.4,2.4,1.45,0x5c3a6e,0xd8b13c,0x8e6cc8);
  slide(b,-3.4,1.35,0,1.45,0x8e6cc8,0.58);
  swings(b,2.2,-2.0,0.1,3,0x5c3a6e,0x22262a,true);
  climber(b,3.4,2.2,1.3,1.7,0xd8b13c);
  return done(g,b); };
BUILDERS.huronParkPlayground = function(o){
  var y=yr(o), g=grp('huronParkPlayground',y);
  if(y<1930) return grp('huronParkPlayground',y,null,true);
  var b=new Batch();
  b.box(13,0.1,9,0,0.05,0,0x9db3a8,0,0,0);
  deck(b,3.2,-0.6,2.6,2.6,1.55,0x1d6e6e,0xf2e3c9,0xe67e22);
  slide(b,3.2,0.85,0,1.55,0xe67e22,0.6);
  swings(b,-2.6,-2.2,-0.1,4,0x1d6e6e,0x22262a,true);
  b.cyl(0.07,0.07,0.8,6,-3.4,0.4,2.4,0x5c666e,0,0,0,true,false);
  b.cyl(1.0,1.0,0.09,13,-3.4,0.85,2.4,0x1d6e6e,0,0,0,true,false);
  return done(g,b); };

/* ==================================================================
   PLACEMENT — corridor local metres (origin 43.0,-82.45; +x east,
   +z south, same frame as heroes-placement.json). rotationYDeg:
   model +Z front maps to (sin,cos): 0=south 90=east -90=west 180=north.
   confidence: exact-facility | named-point | park-offset-estimated |
   low. Integrator: ground y from DEM; suppress generic park-facility
   geometry at exact-facility points so bespoke replaces it.
   [builder, name, side, x, z, rot, yearFrom, yearTo, confidence, source]
   ================================================================== */
var PLACEMENT_ROWS = [
 ['pineGroveSoldiersSailors1893','Soldiers & Sailors Monument, Pine Grove Park','W',2050,1580,-90,1893,null,'park-offset-estimated','SE corner per 1941 WPA guide; park centroid 1984,1389 parks.json'],
 ['pineGroveMemorialTabletFlame','Memorial Tablet + Eternal Flame, Pine Grove Park','W',2015,1520,-90,1968,null,'park-offset-estimated','tablet moved to park 1968, flame 2015; offset near monument cluster'],
 ['pineGroveEdisonBoulder1929','Edison Memorial Boulder, Pine Grove Park','W',2065,1175,-90,1929,null,'park-offset-estimated','NE corner per 1941 guide; 12 ft / 38 tons'],
 ['pineGroveAnchorFlags','Anchor memorial + flags, Pine Grove Park','W',1960,1265,-90,1972,null,'park-offset-estimated','documented existence by lightship berth 1912,1160'],
 ['pineGroveGazebo','Pine Grove Park gazebo','W',1854,1357,90,1920,null,'exact-facility','parks.json shelter point, host Pine Grove Park'],
 ['pineGrovePavilion','Pine Grove Park pavilion','W',1915,1415,90,1921,null,'park-offset-estimated','rentable pavilion documented; pavilion+concerts by 1921'],
 ['pineGroveBrickStage','Pine Grove circular brick stage','W',1985,1635,180,1930,null,'park-offset-estimated','south end, whispering-gallery; form estimated'],
 ['pineGrovePlayground','Pine Grove Park playground','W',1876,1327,90,1921,null,'exact-facility','parks.json playground polygon centroid'],
 ['pineGroveShuffleboard','Pine Grove shuffleboard courts','W',1935,1490,0,1930,null,'park-offset-estimated','documented amenity'],
 ['pineGroveEntranceSign','Pine Grove Park entrance sign','W',1760,1389,90,1900,null,'low','Pine Grove Ave frontage estimated'],
 ['blueWaterMaiden','Blue Water Maiden, Edison Parkway north end','W',2280,175,90,2010,null,'park-offset-estimated','2010 parkway boulder; 1964-81 Kiefer Park 2394,2087 / 1981-2010 MOC front variants in builder'],
 ['youngEdisonStatue','Young Edison statue, Depot Museum','W',1985,175,90,2001,null,'park-offset-estimated','depot named point 1957,150'],
 ['sailorsPropellerMemorial2013','Sailors Memorial (Great Storm 1913), Flag Plaza','W',2305,235,90,2013,null,'park-offset-estimated','Flag Plaza cluster; HMDB coords near Elmwood/parkway'],
 ['tuskegeeAirmenMemorial2021','Tuskegee Airmen Memorial, Flag Plaza','W',2275,285,90,2021,null,'park-offset-estimated','dedicated 28 Aug 2021 Flag Plaza'],
 ['johnSMartinAnchor','John S. Martin anchor, Flag Plaza','W',2248,215,90,2002,null,'park-offset-estimated','Flag Plaza cluster'],
 ['indigenousPastPresentFutureBoulder','Indigenous Past/Present/Future boulder (Amerindians Sculpture Park parcel)','W',2293,249,90,2002,null,'named-point','index.json named 2293,249; data side E is wrong, x is US shore'],
 ['internationalFlagPlaza2002','International Flag Plaza','W',2255,330,90,2002,null,'park-offset-estimated','dedicated 14 June 2002, Edison Parkway'],
 ['mcMorranNightDayFountain1962','McMorran Night and Day Fountain','W',2053,2332,90,1962,null,'exact-facility','parks.json McMorran Fountain point'],
 ['mcMorranPlazaSplashStage2022','McMorran Plaza stage + splash pad','W',2085,2395,90,2022,null,'park-offset-estimated','plaza reconfigured, opened 26 May 2022'],
 ['lighthouseBeachEntry','Lighthouse Beach entry (arch/buoy/sign/restroom)','W',2095,-822,90,1930,null,'park-offset-estimated','park named 2176,-822; entry on Omar St side'],
 ['lakesideBeachSet','Lakeside Park + Beach set','W',1690,-2192,90,1910,null,'park-offset-estimated','park named 1641,-2192; set spans lawn-to-sand'],
 ['streetEndBeach','Holland Ave street-end beach','W',1720,-1750,90,1900,null,'low','city-maintained street-end beach; coords estimated, the maintainer photo needed'],
 ['palmerSproutCity2017','Palmer Park Sprout City','W',1795,-690,0,2017,null,'park-offset-estimated','park named 1843,-729; Sprout City implemented 2017'],
 ['palmerSuperSlide2019','Palmer Park Super Slide','W',1905,-800,180,2019,null,'park-offset-estimated','two 150-ft ramps down ravine hill; origin at hilltop, runs north'],
 ['palmerQuantisPlayground','Palmer Park playground (Quantis/Gaga)','W',1852,-746,0,1912,null,'exact-facility','parks.json playground centroid, host Palmer Park'],
 ['palmerPavilion1912','Palmer Park pavilion (1912, 16x30 ft)','W',1815,-785,90,1912,null,'park-offset-estimated','documented size/date, litigated 1915 case'],
 ['optimistSkatepark','Optimist Park Robinson Skate Park','W',1245,965,0,2002,null,'park-offset-estimated','park named 1224,945; 2002 prefab / 2023 concrete variants'],
 ['optimistPlaygroundShelter','Optimist Park playground + shelter','W',1188,915,0,1945,null,'exact-facility','parks.json playground centroid; shelter 1258,920'],
 ['sanbornPoolPlayground','Sanborn Park pool + playground','W',430,-1335,0,1960,null,'park-offset-estimated','pool polygons ~330,-1330; playground 618,-1303 (builder spans both, verify)'],
 ['lincolnGardensGazebo','Lincoln Park gardens/gazebo/pavilion','W',-300,6610,0,1900,null,'park-offset-estimated','park named -281,6633; playground -328,6589'],
 ['knoxSplashPlayground','Knox Field splash pad + playground','W',-240,5465,0,1945,null,'park-offset-estimated','splash point -168,5504; playground -315,5423'],
 ['gratiotAdaPlayscape','Gratiot Park ADA playscape','W',1783,-224,0,1945,null,'exact-facility','parks.json playground centroid'],
 ['heritageQuayGiantChess','Heritage Park / Fort Street Dock giant chess + firepit','W',2244,2744,0,2006,null,'exact-facility','parks.json Giant Chess Board point; firepit 2236,2736'],
 ['riverWalkStellaClair2014','Stella Clair sturgeon, River Walk','W',2335,3520,-90,2014,null,'park-offset-estimated','River Walk 2014 art; exact spot estimated along trail'],
 ['riverWalkSugarIronHorse2014','Sugar the Iron Horse, River Walk','W',2315,3630,-90,2014,null,'park-offset-estimated','River Walk 2014 art; exact spot estimated'],
 ['sevenGrandfatherTeachings','Seven Grandfather Teachings garden, River Walk','W',2345,3410,-90,2014,null,'park-offset-estimated','near Observation Dock per foundation page'],
 ['riverWalkObservationDock2014','Observation Dock (ferry dock), River Walk','W',2360,3310,-90,2014,null,'park-offset-estimated','north end of River Walk; deck extends east over water in model +Z'],
 ['riverWalkFishingPier2015','Fishing pier, River Walk','W',2340,4080,90,2015,null,'park-offset-estimated','south of Gray Fox; pier extends +Z in model, rotate to river'],
 ['bridgeWelcomeUsaSign','Welcome to the USA gantry, Blue Water Bridge US approach','W',2075,105,90,1938,null,'low','observed-reference wording; exact gantry spot estimated'],
 ['bridgeWelcomeCanadaSign','Welcome to Canada / Bienvenue gantry, Canadian approach','E',2780,330,90,1938,null,'low','observed-reference wording; exact gantry spot estimated'],
 ['ontarioWelcomeSign','Welcome to Ontario sign, Hwy 402','E',3450,760,-90,1960,null,'low','observed-reference; placement estimated'],
 ['pointEdwardWelcomeSign','Welcome to Point Edward sign','E',2960,520,-90,1960,null,'low','observed-reference; placement estimated'],
 ['portHuronWelcomeSign','Welcome to Port Huron sign','W',1520,905,90,1960,null,'low','form/placement estimated; the maintainer photo needed'],
 ['sarniaWelcomeSign','Welcome to Sarnia sign','E',3545,3830,180,1960,null,'low','form/placement estimated'],
 ['canataraEntranceSign','Canatara Park entrance sign','E',3680,-180,180,1932,null,'low','Hanna-funded entranceway; spot estimated'],
 ['sarniaCenotaph1921','Sarnia Cenotaph, Veterans Park','E',3485,3363,90,1921,null,'park-offset-estimated','west end near Christina St; park named 3520,3363'],
 ['boerWarFountain1908','Boer War Memorial Fountain, Veterans Park','E',3525,3340,0,1908,null,'park-offset-estimated','Veterans Park; GPS 42.9694291,-82.4075718 in register'],
 ['bigTomCannon1869','Big Tom cannon, Veterans Park','E',3465,3395,90,1869,null,'park-offset-estimated','west end; absent 1959-2015 at Canatara (builder gate)'],
 ['lavIiiMemorial2016','LAV III memorial, Veterans Park','E',3565,3395,-90,2016,null,'park-offset-estimated','unveiled 2016'],
 ['veteransParkBandstand1898','Victoria/Veterans Park bandstand','E',3520,3390,0,1898,1955,'park-offset-estimated','concerts from 1898; removal estimated mid-20th c.'],
 ['veteransParkCairnThermometer1936','Cairn thermometer, Veterans Park','E',3565,3335,-90,1936,null,'park-offset-estimated','east end, 1936 centennial gift'],
 ['pointEdwardCenotaph1922','Point Edward cenotaph, Veterans Memorial Park','E',2999,420,-90,1922,null,'named-point','Veterans Affairs GPS 42.9962155,-82.4132349 converted'],
 ['germainGoldenHawkSabre1973','Golden Hawk Sabre memorial, Germain Park','E',5320,2685,90,1973,null,'park-offset-estimated','900 Germain / 900 East St N; exact mount spot estimated'],
 ['germainPlaygroundSplash','Germain Park playground + 2026 splash pad','E',5700,2814,0,1954,null,'exact-facility','parks.json playground centroid; splash opened 25 Sept 2026'],
 ['canataraRotaryPlayground','Canatara Rotary accessible playground','E',3530,-332,0,1932,null,'exact-facility','parks.json Canatara playgrounds point'],
 ['canataraAnimalFarmPlayground','Canatara Animal Farm playground','E',3887,-202,0,1964,null,'exact-facility','parks.json playground centroid, host Canatara Park'],
 ['canataraBandshell','Canatara bandshell stage','E',3538,-475,180,1932,null,'exact-facility','parks.json bandstand point'],
 ['canataraSeawayKiwanisPavilion','Seaway Kiwanis Pavilion, Canatara','E',4107,-240,180,1964,null,'named-point','index.json named 4107,-240'],
 ['canataraBeachPavilionLifeguard','Canatara beach pavilion + lifeguard','E',3620,-560,180,1932,null,'park-offset-estimated','lifeguarded section, east beach lot; spot estimated'],
 ['canataraLogCabinComplex1971','Canatara log cabin complex','E',4045,-310,180,1971,null,'park-offset-estimated','by Animal Farm; moved 1971, replica after decay'],
 ['canataraMiniTrain2013','Canatara Mini Choo Choo Train + station','E',3975,-265,90,2013,null,'park-offset-estimated','train from June 2013'],
 ['canataraPumpTrack','Canatara pump/BMX track','E',3982,-138,0,2000,null,'exact-facility','parks.json BMX track point'],
 ['canataraAnimalFarmBarn1964','Childrens Animal Farm barn, Canatara','E',3935,-285,180,1964,null,'park-offset-estimated','farm opened 1964'],
 ['centennialAgoraStage','Centennial Park Agora stage','E',3505,2095,-90,1967,null,'park-offset-estimated','stage faces west to bay; closed 2013-16 gate in builder'],
 ['centennialPlaygroundFlagCourt','Centennial playground + flag court + gardens','E',3540,1962,0,1967,null,'exact-facility','parks.json playground centroid'],
 ['macPhersonFountain','MacPherson Fountain','E',3469,2480,-90,1990,null,'exact-facility','parks.json fountain point, host Bayshore Park (sources say Centennial)'],
 ['normPerryGrandstandField','Norm Perry Park grandstand/field','E',4227,1486,0,1924,null,'named-point','named 4227,1486; builder spans field, origin at centre'],
 ['tecumsehPlaygroundSplashSkate','Tecumseh Park playground/splash/skate','E',4800,4065,0,1930,null,'park-offset-estimated','playground points 4785,4033 + 4817,4095; skate 2022'],
 ['tecumsehPoolCox','Tecumseh Pool + Cox Youth Centre','E',4815,4135,180,1960,null,'park-offset-estimated','pool polygon centroid ~4815,4135'],
 ['harryTurnbullSkateObstacle','Harry Turnbull skate park + obstacle playground','E',4052,2139,0,2002,null,'named-point','named 4052,2139, 235 Maxwell St'],
 ['pointEdwardWaterfrontSet','Point Edward Waterfront Park set','E',2493,280,90,1995,null,'low','named point 2493,280 is suspect (river/US shore); verify vs aerial before placing'],
 ['rainbowParkSculptures','Rainbow Park sculptures','E',3289,3734,-90,1990,null,'named-point','park named 3289,3734; three sculptures documented, forms estimated'],
 ['greatLakesSculpturePointEdward','Dow Great Lakes Model basin, Centennial Park','E',3180,1777,-90,1999,null,'documented','Dow gift 1999, concrete Great Lakes basin, resolved 2026-12-25'],
 ['elksParkPlayground','Elks Park playground, Point Edward','E',3420,274,0,1930,null,'exact-facility','parks.json named playground point'],
 ['huronParkPlayground','Huron Park playground, Point Edward','E',3491,890,0,1930,null,'exact-facility','parks.json named playground point']
];
var PLACEMENT = PLACEMENT_ROWS.map(function(r){
  return { builder:r[0], name:r[1], side:r[2], x:r[3], z:r[4],
    rotationYDeg:r[5], yearFrom:r[6], yearTo:r[7],
    confidence:r[8], coordSource:r[9] }; });

/* ==================================================================
   INVENTORY — bespoke coverage vs generic remaining, counted from
   site/data (index.json named 676; parks.json 153 parks / 498
   facilities / 194 POIs; labels 19; tours 2; heroes 8+15).
   ================================================================== */
var INVENTORY = {
  countedFrom: 'site/data/index.json named=676; parks.json parks=153 ' +
    '(95 named rows, 93 unique names) facilities=498 pois=194; ' +
    'labels.json=19; tours.json=2 tours; heroes-placement 8 + ' +
    'heroes2-placement 15 (hero buildings already bespoke, not ' +
    'recounted here)',
  bespokeBuilders: Object.keys(BUILDERS).length,
  bespokePlacements: PLACEMENT.length,
  bespokeByCategory: {
    monumentsMemorials: 16, /* Pine Grove x4, Flag Plaza x4, Sarnia x6,
                               Point Edward cenotaph, Germain Sabre */
    statuesSculpture: 7,     /* Maiden, young Edison, Stella, Sugar,
                               Seven Grandfather, Rainbow, Great Lakes */
    fountains: 3,            /* Boer War, McMorran Night/Day, MacPherson */
    landmarkSigns: 8,
    playgroundsSplashSkate: 21,
    bandstandsStagesPavilionsGazebos: 11,
    beachesWaterfrontSets: 7,
    otherNamedPlaces: 6      /* Sprout City, Super Slide, Norm Perry,
                               Tecumseh Pool, chess, shuffleboard etc.
                               overlap categories; builders total is
                               the authoritative count */ },
  genericRemaining: {
    namedParksWithoutBespokeSet: 68,
    noteNamedParks: '93 unique named parks; ~25 host a bespoke set ' +
      'above. The rest are mostly postwar neighbourhood parks with ' +
      'no documented signature feature in open text — generic ' +
      'playground/pitch/bench dressing remains correct there until ' +
      'a photo/reference pass names a signature feature.',
    playgroundFacilityPoints: 44,
    playgroundPointsBespokeCovered: 19,
    playgroundPointsGenericRemaining: 25,
    playgroundGenericHosts: 'Brentwood x3, Clearwater x2, Cathcart, ' +
      'Blackwell Trails, Gratiot covered, Haynes, Mansfield, ' +
      'Renaissance South Tot, Sixteenth & Dove, Lions Club, Hoover ' +
      'School, North River Road, K.I.N.D. Tot, 19th & Division Tot ' +
      'Lot, Roger Hyatt, Hollands, Waterfront (suspect coord), ' +
      '8 unnamed points',
    shelterPoints: 8, shelterBespokeCovered: 2,
    benches: 214, pitches: 162, poolsGeneric: 18,
    noteFacilities: 'benches/pitches/picnic tables/tracks/marinas ' +
      'stay generic by design (street-furniture + parks lanes); ' +
      'bespoke lane covers signature features, not every bench',
    beachesNamedRows: 10,
    beachesBespokeCovered: 'Lakeside, Lighthouse, Canatara, ' +
      'street-end type (Holland/Krafft/Ballentine/Riverview share ' +
      'the documented no-amenities form, sign text differs)' },
  gapsNeedingthe maintainerPhotosOrBrowserReference: [
    'Playground colours/deck counts almost everywhere (text sources ' +
      'confirm equipment lists, not palettes) — Pine Grove, Lakeside, ' +
      'Palmer Quantis, Canatara Rotary, Centennial, Germain 2025, ' +
      'Tecumseh, Optimist, Sanborn, Lincoln',
    'Pavilion/gazebo roof form+colour: Pine Grove, Lakeside x2, ' +
      'Lincoln, Canatara x3+beach, Point Edward x2, Optimist',
    'Splash-pad feature forms/colours: Lakeside, Knox, McMorran, ' +
      'Tecumseh, Germain 2026 (14 features), Point Edward beyond ' +
      'yellow/red poles',
    'Welcome-sign exact spots/forms: Port Huron, Sarnia, Point ' +
      'Edward, Ontario, both bridge gantries',
    'Great Lakes sculpture (2968,2044) and Rainbow Park three ' +
      'sculptures: forms unknown in text',
    'Point Edward Waterfront Park data coordinate 2493,280 looks ' +
      'wrong (river/US shore) — verify on aerial',
    'River Walk art exact spots (Stella/Sugar/Seven Grandfather/' +
      'dock/pier offsets estimated along trail)',
    'Germain Sabre mount exact spot + heading; Norm Perry ' +
      'grandstand removal year; Veterans Park bandstand removal year',
    'Anchor memorial form at Pine Grove; brick stage diameter; ' +
      'shuffleboard surfacing',
    'Fort Gratiot County Park (44x44 ft pavilions, ceremony plaza, ' +
      '1971 Tunnel Explosion Memorial) — likely outside core bbox, ' +
      'no builder/placement until bbox confirmed',
    'Memorial Stadium / Memorial Recreation Park (1945-46) — not in ' +
      'parks.json named set; needs data point before bespoke build',
    'Souls Memorial garden form at Point Edward; Indigenous Flag ' +
      'Plaza at Bayshore/Centennial exact layout'
  ]
};

/* ---------- builder wrapper: (opts) or (THREE, opts) --------------- */
function wrap(fn){
  return function(a,b){
    if(a&&a.Group){ T3=a; return fn(b||{}); }
    T3=(typeof THREE!=='undefined')?THREE:null;
    if(!T3) throw new Error('PHTMBespoke: pass THREE as first argument');
    return fn(a||{}); }; }
var wrapped={};
Object.keys(BUILDERS).forEach(function(k){ wrapped[k]=wrap(BUILDERS[k]); });

var root=(typeof window!=='undefined')?window:globalThis;
root.PHTMBespoke={
  builders:wrapped,
  inventory:INVENTORY,
  placement:PLACEMENT
};
})();
