/* Port Huron Time Machine — storefront dressing, era-accurate.
   the maintainer ranked model program category 5/10, 2026-12-24.
   Companion to storefronts.js (read for bay/door API + era timeline;
   that file is NOT edited by this lane). Original procedural geometry,
   plain-text generic signs only, no logos/brands/trade dress.
   Research + honesty notes: ../research-models-dressing.md

   INTEGRATION / LOCAL FRAME (all builders, metres, THREE.Group):
     x = across the bay, y = up from sidewalk (y=0), +Z = out to street.
     Facade plane is z=0. Place the group at a storefront bay centre,
     rotation.y facing the street, same ground height as the facade.
   storefronts.js geometry this is sized against: structural bays
   ~4.2 m (wood) / 5.2 m (plate+), bulkhead top 0.35-0.72 m, display
   glass above it to the transom, recessed door bay, awning projection
   1.45 m canvas era / 1.05 m aluminum-modern, valance at its front edge.
   IMPORTANT: storefronts.js glass is an OPAQUE panel at d=0.10, so
   window sets default to a shallow diorama just street-side of the
   glass plane (backdrop z=+0.14, goods z 0.2-0.8, under the awning).
   Pass {behindGlass:true} to shift the set behind the facade plane
   for use if/when the integrator cuts or transparentises the glass.
   Sidewalk pieces (A-frame, bench, planter, sale table, newspaper
   rack) are anchored at their own ground centre instead — place them
   on the sidewalk where wanted. Hanging basket anchors at its wall
   mount point. Each group carries userData.anchor saying which.

   opts (all builders): {year=2026, seed, width, text, color, variant}
   Era bands follow the storefront style waves: wood <1900, plate
   1900-29, vitrolite/streamline 1930-49, aluminum/neon peak 1950-69,
   mansard/plastic 1970-89, restoration/modern 1990+. Dressing is
   estimated generic period dressing, never a claimed tenant's goods.
   Perf: merged geometry per colour bucket, no dynamic lights; each
   builder budgeted <8k tris (see userData.triCount). */
(function (global) {
'use strict';

/* ---------- deterministic seeding (same hash family as storefronts) ---------- */
function hash32(str){var h=0x811c9dc5;for(var i=0;i<str.length;i++){
  h^=str.charCodeAt(i);h=Math.imul(h,0x01000193);}return h>>>0;}
function mix(h){h=Math.imul(h^(h>>>16),0x45d9f3b);
  h=Math.imul(h^(h>>>16),0x45d9f3b);return ((h^(h>>>16))>>>0)/4294967296;}
function rand(seed,salt){return mix(hash32(String(seed)+'|'+salt));}
/* seeded variation helper: rng(seed) -> fn with .range/.int/.pick/.chance */
function rng(seed){
  var n=0,base=String(seed==null?'dressing':seed);
  var f=function(){return rand(base,'r'+(n++));};
  f.range=function(a,b){return a+f()*(b-a);};
  f.int=function(a,b){return a+Math.floor(f()*(b-a+1));};
  f.pick=function(arr){return arr[Math.floor(f()*arr.length)];};
  f.chance=function(p){return f()<p;};
  f.sign=function(){return f()<0.5?-1:1;};
  return f;
}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function eraBand(year){
  if(year<1900)return 'wood';
  if(year<1930)return 'plate';
  if(year<1950)return 'vitrolite';
  if(year<1970)return 'aluminum';
  if(year<1990)return 'mansard';
  return 'modern';
}

/* ---------- merged batch (pattern of interiors.js/building-interiors.js) ---------- */
function rotMat(rx,ry,rz){
  var cx=Math.cos(rx||0),sx=Math.sin(rx||0),cy=Math.cos(ry||0),
      sy=Math.sin(ry||0),cz=Math.cos(rz||0),sz=Math.sin(rz||0);
  return [cy*cz,-cy*sz,sy,
          cx*sz+sx*sy*cz,cx*cz-sx*sy*sz,-sx*cy,
          sx*sz-cx*sy*cz,sx*cz+cx*sy*sz,cx*cy];
}
function Batch(){this.mats={};this.signs=[];}
/* o: {e:emissive, basic:bool, alpha:0..1} */
Batch.prototype.bucket=function(color,o){
  o=o||{};var k=color+'|'+(o.e||0)+'|'+(o.basic?1:0)+'|'+(o.alpha||1);
  if(!this.mats[k])this.mats[k]={color:color,e:o.e||0,basic:!!o.basic,
    alpha:o.alpha||1,pos:[],norm:[],idx:[]};
  return this.mats[k];
};
Batch.prototype.quad=function(b,pts,n,m,c){
  var base=b.pos.length/3,i,p;
  for(i=0;i<4;i++){p=pts[i];
    b.pos.push(c[0]+m[0]*p[0]+m[1]*p[1]+m[2]*p[2],
               c[1]+m[3]*p[0]+m[4]*p[1]+m[5]*p[2],
               c[2]+m[6]*p[0]+m[7]*p[1]+m[8]*p[2]);
    b.norm.push(m[0]*n[0]+m[1]*n[1]+m[2]*n[2],
                m[3]*n[0]+m[4]*n[1]+m[5]*n[2],
                m[6]*n[0]+m[7]*n[1]+m[8]*n[2]);}
  b.idx.push(base,base+1,base+2,base,base+2,base+3);
};
Batch.prototype.box=function(color,x,y,z,w,h,d,ry,rx,rz,o){
  var b=this.bucket(color,o),m=rotMat(rx,ry,rz),c=[x,y,z];
  var X=w/2,Y=h/2,Z=d/2;
  this.quad(b,[[-X,-Y,Z],[X,-Y,Z],[X,Y,Z],[-X,Y,Z]],[0,0,1],m,c);
  this.quad(b,[[X,-Y,-Z],[-X,-Y,-Z],[-X,Y,-Z],[X,Y,-Z]],[0,0,-1],m,c);
  this.quad(b,[[X,-Y,Z],[X,-Y,-Z],[X,Y,-Z],[X,Y,Z]],[1,0,0],m,c);
  this.quad(b,[[-X,-Y,-Z],[-X,-Y,Z],[-X,Y,Z],[-X,Y,-Z]],[-1,0,0],m,c);
  this.quad(b,[[-X,Y,Z],[X,Y,Z],[X,Y,-Z],[-X,Y,-Z]],[0,1,0],m,c);
  this.quad(b,[[-X,-Y,-Z],[X,-Y,-Z],[X,-Y,Z],[-X,-Y,Z]],[0,-1,0],m,c);
};
Batch.prototype.cyl=function(color,x,y,z,rT,rB,h,seg,ry,rx,rz,o){
  seg=seg||10;var b=this.bucket(color,o),m=rotMat(rx,ry,rz),c=[x,y,z],i,a0,a1,am;
  for(i=0;i<seg;i++){a0=i/seg*Math.PI*2;a1=(i+1)/seg*Math.PI*2;am=(a0+a1)/2;
    this.quad(b,[[Math.cos(a0)*rB,-h/2,Math.sin(a0)*rB],
                 [Math.cos(a1)*rB,-h/2,Math.sin(a1)*rB],
                 [Math.cos(a1)*rT,h/2,Math.sin(a1)*rT],
                 [Math.cos(a0)*rT,h/2,Math.sin(a0)*rT]],
              [Math.cos(am),0,Math.sin(am)],m,c);}
  for(i=0;i<seg;i++){a0=i/seg*Math.PI*2;a1=(i+1)/seg*Math.PI*2;
    this.quad(b,[[0,h/2,0],[Math.cos(a0)*rT,h/2,Math.sin(a0)*rT],
                 [Math.cos(a1)*rT,h/2,Math.sin(a1)*rT],[0,h/2,0]],[0,1,0],m,c);
    this.quad(b,[[0,-h/2,0],[Math.cos(a1)*rB,-h/2,Math.sin(a1)*rB],
                 [Math.cos(a0)*rB,-h/2,Math.sin(a0)*rB],[0,-h/2,0]],[0,-1,0],m,c);}
};
Batch.prototype.sph=function(color,x,y,z,r,sy,o){
  o=o||{};var seg=o.seg||8,rings=o.rings||5,b=this.bucket(color,o),i,j;
  sy=sy||1;
  for(j=0;j<rings;j++){
    var p0=j/rings*Math.PI,p1=(j+1)/rings*Math.PI;
    for(i=0;i<seg;i++){
      var a0=i/seg*Math.PI*2,a1=(i+1)/seg*Math.PI*2;
      var pt=function(p,a){return [x+r*Math.sin(p)*Math.cos(a),
        y+r*sy*Math.cos(p),z+r*(o.sz||1)*Math.sin(p)*Math.sin(a)];};
      var base=b.pos.length/3,pts=[pt(p0,a0),pt(p0,a1),pt(p1,a1),pt(p1,a0)];
      for(var k=0;k<4;k++){b.pos.push(pts[k][0],pts[k][1],pts[k][2]);
        var nx=pts[k][0]-x,ny=(pts[k][1]-y)/sy,nz=pts[k][2]-z,
            l=Math.hypot(nx,ny,nz)||1;
        b.norm.push(nx/l,ny/l,nz/l);}
      b.idx.push(base,base+2,base+1,base,base+3,base+2);
    }
  }
};
Batch.prototype.torus=function(color,x,y,z,R,r,ry,rx,o){
  var seg=16,tube=6,b=this.bucket(color,o),m=rotMat(rx,ry,0),c=[x,y,z],i,j;
  for(i=0;i<seg;i++)for(j=0;j<tube;j++){
    var a0=i/seg*Math.PI*2,a1=(i+1)/seg*Math.PI*2,
        t0=j/tube*Math.PI*2,t1=(j+1)/tube*Math.PI*2;
    var pt=function(a,t){var rr=R+r*Math.cos(t);
      return [rr*Math.cos(a),rr*Math.sin(a),r*Math.sin(t)];};
    var pts=[pt(a0,t0),pt(a1,t0),pt(a1,t1),pt(a0,t1)],base=b.pos.length/3;
    for(var k=0;k<4;k++){var p=pts[k];
      b.pos.push(c[0]+m[0]*p[0]+m[1]*p[1]+m[2]*p[2],
                 c[1]+m[3]*p[0]+m[4]*p[1]+m[5]*p[2],
                 c[2]+m[6]*p[0]+m[7]*p[1]+m[8]*p[2]);
      b.norm.push(m[2],m[5],m[8]);}
    b.idx.push(base,base+1,base+2,base,base+2,base+3);
  }
};
/* straight tube between two points (neon, chains, garland, tool handles) */
Batch.prototype.tube=function(color,p1,p2,r,seg,o){
  seg=seg||6;var b=this.bucket(color,o);
  var ax=p2[0]-p1[0],ay=p2[1]-p1[1],az=p2[2]-p1[2];
  var L=Math.hypot(ax,ay,az)||1;ax/=L;ay/=L;az/=L;
  var ux=0,uy=1,uz=0;if(Math.abs(ay)>0.9){ux=1;uy=0;}
  var vx=ay*uz-az*uy,vy=az*ux-ax*uz,vz=ax*uy-ay*ux;
  var vl=Math.hypot(vx,vy,vz)||1;vx/=vl;vy/=vl;vz/=vl;
  var wx=ay*vz-az*vy,wy=az*vx-ax*vz,wz=ax*vy-ay*vx;
  for(var i=0;i<seg;i++){
    var a0=i/seg*Math.PI*2,a1=(i+1)/seg*Math.PI*2;
    var off=function(a){return [r*(Math.cos(a)*vx+Math.sin(a)*wx),
      r*(Math.cos(a)*vy+Math.sin(a)*wy),r*(Math.cos(a)*vz+Math.sin(a)*wz)];};
    var o0=off(a0),o1=off(a1),base=b.pos.length/3;
    var pts=[[p1[0]+o0[0],p1[1]+o0[1],p1[2]+o0[2]],
             [p1[0]+o1[0],p1[1]+o1[1],p1[2]+o1[2]],
             [p2[0]+o1[0],p2[1]+o1[1],p2[2]+o1[2]],
             [p2[0]+o0[0],p2[1]+o0[1],p2[2]+o0[2]]];
    for(var k=0;k<4;k++){b.pos.push(pts[k][0],pts[k][1],pts[k][2]);
      b.norm.push(ax,ay,az);}
    b.idx.push(base,base+1,base+2,base,base+2,base+3);
  }
};
/* plain-text canvas sign (generic words only, no logos) */
Batch.prototype.sign=function(text,x,y,z,w,h,ry,fg,bg,rx){
  this.signs.push({text:text,x:x,y:y,z:z,w:w,h:h,ry:ry||0,rx:rx||0,
    fg:fg||'#f4ecd8',bg:bg||'#24313a'});
};
Batch.prototype.build=function(group){
  var tris=0,THREE=global.THREE;
  for(var k in this.mats){
    var b=this.mats[k];if(!b.idx.length)continue;
    var geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(b.norm,3));
    geo.setIndex(b.idx);
    var mat=b.basic
      ?new THREE.MeshBasicMaterial({color:b.color,side:THREE.DoubleSide,
          transparent:b.alpha<1,opacity:b.alpha})
      :new THREE.MeshLambertMaterial({color:b.color,
          emissive:b.e||0x000000,side:THREE.DoubleSide,
          transparent:b.alpha<1,opacity:b.alpha});
    group.add(new THREE.Mesh(geo,mat));tris+=b.idx.length/3;
  }
  this.signs.forEach(function(s){
    if(typeof document==='undefined'||!document.createElement)return;
    var cv=document.createElement('canvas');cv.width=512;cv.height=128;
    var g=cv.getContext('2d');
    g.fillStyle=s.bg;g.fillRect(0,0,512,128);
    g.fillStyle=s.fg;g.textAlign='center';g.textBaseline='middle';
    var lines=String(s.text).split('\n'),fs=lines.length>1?40:58;
    g.font='bold '+fs+'px Georgia, serif';
    lines.forEach(function(ln,i){
      var f=fs;while(g.measureText(ln).width>480&&f>14){f-=3;
        g.font='bold '+f+'px Georgia, serif';}
      g.fillText(ln,256,lines.length>1?38+i*52:66);
      g.font='bold '+fs+'px Georgia, serif';
    });
    var tex=new THREE.CanvasTexture(cv);
    if(THREE.SRGBColorSpace)tex.colorSpace=THREE.SRGBColorSpace;
    var mesh=new THREE.Mesh(new THREE.PlaneGeometry(s.w,s.h),
      new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));
    mesh.position.set(s.x,s.y,s.z);mesh.rotation.y=s.ry;mesh.rotation.x=s.rx;
    group.add(mesh);tris+=2;
  });
  return tris;
};

/* ---------- palettes ---------- */
var C={wood:0x8a6a48,woodD:0x5c4430,woodL:0xb08c5e,cream:0xece2cc,
  white:0xf2efe6,paper:0xf4ecd8,brass:0xb08c3c,iron:0x3a3f44,
  black:0x22242a,red:0x8a3430,green:0x3f5a44,blue:0x33506e,
  glass:0xbcd4dc,leaf:0x4a6e3e,leafD:0x35522e,soil:0x3a2c20,
  terra:0xa85f3f,concrete:0xa8a49a,chrome:0xc8ccd0};
var GOODS=[0x8a3430,0x33506e,0x3f5a44,0xb08c3c,0x7a4a6a,0xa85f3f,
  0x4a6e8a,0x8a6a48,0xd8c9a8,0x5c4430];
var CLOTH_EARLY=[0x3a3244,0x5c2e34,0x2e3a34,0x6a5a44,0x24303e,0x7a6a52];
var CLOTH_MID=[0x8a3430,0x33506e,0xd8c9a8,0x3f5a44,0xc47a8a,0xe8e0cc];
var CLOTH_LATE=[0xd86a3a,0x6a4a8a,0x3a7a8a,0xe8d84a,0x8a3430,0x2e2e34];
var CLOTH_MOD=[0x2e3438,0xe8e4da,0x8a9298,0x5c6e7a,0xa85f3f,0x3f5a44];
function clothPal(year){
  return year<1930?CLOTH_EARLY:year<1965?CLOTH_MID:
         year<1990?CLOTH_LATE:CLOTH_MOD;
}
var BACKDROP={wood:0x6a5a44,plate:0x8a7a5c,vitrolite:0x2c3a3e,
  aluminum:0xd8d4c8,mansard:0x7a6552,modern:0xe8e4da};

function grp(kind,opts,anchor){
  var g=new global.THREE.Group();g.name='dressing-'+kind;
  g.userData={kind:kind,year:(opts&&opts.year)||2026,
    eraBand:eraBand((opts&&opts.year)||2026),anchor:anchor,
    seed:(opts&&opts.seed)!=null?opts.seed:kind,triCount:0};
  return g;
}
function finish(g,B){g.userData.triCount=B.build(g);return g;}
function optsOf(o){o=o||{};if(!o.year)o.year=2026;return o;}

/* ---------- shared small goods ---------- */
function crate(B,x,y,z,s,ry,color){
  B.box(color||C.woodL,x,y+s/2,z,s,s*0.72,s*0.8,ry||0);
  B.box(C.woodD,x,y+s*0.72,z,s*1.04,0.035,s*0.84,ry||0);
  B.box(C.woodD,x,y+s*0.36,z,s*1.02,0.03,s*0.82,ry||0);
}
function barrel(B,x,y,z,r,h,color){
  B.cyl(color||C.wood,x,y+h/2,z,r*0.88,r,h,11);
  B.cyl(C.iron,x,y+h*0.22,z,r*1.02,r*1.02,0.035,11);
  B.cyl(C.iron,x,y+h*0.78,z,r*1.02,r*1.02,0.035,11);
  B.cyl(C.woodL,x,y+h+0.012,z,r*0.86,r*0.86,0.025,11);
}
function sack(B,x,y,z,s,color){
  B.sph(color||0xcbbfa2,x,y+s*0.42,z,s*0.52,0.85);
  B.cyl(color||0xcbbfa2,x,y+s*0.86,z,s*0.2,s*0.3,s*0.22,8);
}
function jar(B,x,y,z,r,h,color,lid){
  B.cyl(color,x,y+h/2,z,r,r*1.05,h,9);
  B.cyl(lid||C.brass,x,y+h+0.02,z,r*0.82,r*0.82,0.04,9);
}
function bottle(B,x,y,z,r,h,color){
  B.cyl(color,x,y+h*0.36,z,r,r*1.05,h*0.72,8);
  B.cyl(color,x,y+h*0.84,z,r*0.38,r*0.8,h*0.3,8);
  B.cyl(C.woodL,x,y+h+0.015,z,r*0.34,r*0.34,0.035,6);
}
function can(B,x,y,z,r,h,color){
  B.cyl(color,x,y+h/2,z,r,r,h,9);
  B.cyl(C.chrome,x,y+h+0.008,z,r*0.92,r*0.92,0.016,9);
}
function bolt(B,x,y,z,len,color,ry){ /* bolt of cloth lying down */
  B.cyl(color,x,y+0.09,z,0.085,0.085,len,8,ry||0,0,Math.PI/2);
}
function priceCard(B,x,y,z,ry){
  B.box(C.paper,x,y+0.07,z,0.2,0.14,0.012,ry||0,-0.18);
}
function foliage(B,R,x,y,z,r,flowers){
  var n=5,i;
  for(i=0;i<n;i++)
    B.sph(i%2?C.leaf:C.leafD,x+R.range(-r,r)*0.7,y+R.range(-r*0.3,r*0.55),
      z+R.range(-r,r)*0.7,r*R.range(0.5,0.78),0.82,{seg:7,rings:4});
  if(flowers)for(i=0;i<7;i++)
    B.sph(R.pick([0xc44a5a,0xe8e4da,0xe8b84a,0xd87a9a]),
      x+R.range(-r,r),y+R.range(0,r*0.7),z+R.range(-r,r),0.045,0.8,
      {seg:6,rings:4});
}
function shelfUnit(B,x,y,z,w,h,levels,color){
  B.box(color,x-w/2,y+h/2,z,0.05,h,0.34);
  B.box(color,x+w/2,y+h/2,z,0.05,h,0.34);
  for(var i=0;i<levels;i++)
    B.box(color,x,y+0.04+i*(h-0.1)/Math.max(1,levels-1),z,w,0.045,0.36);
  B.box(color,x,y+h,z,w+0.06,0.05,0.38);
}

/* window-set stage: platform + backdrop + header, proud of glass by
   default (see header note); behindGlass shifts it into the shop. */
function stage(B,o,R){
  var w=o.width||4.4,floorY=o.floorY!=null?o.floorY:0.55,
      z0=o.behindGlass?-1.05:0.14,depth=0.62,
      band=eraBand(o.year),back=o.backdrop||BACKDROP[band];
  B.box(o.year<1950?C.woodD:C.concrete,0,floorY-0.05,z0+depth/2,
    w,0.1,depth+0.06);                                   /* platform */
  B.box(o.year<1950?C.woodD:back,0,floorY/2,z0+depth-0.03,
    w,floorY,0.06);                                      /* display apron */
  B.box(back,0,floorY+1.15,z0,w,2.5,0.07);               /* backdrop */
  B.box(back,-w/2+0.03,floorY+1.15,z0+depth/2,0.06,2.5,depth);
  B.box(back,w/2-0.03,floorY+1.15,z0+depth/2,0.06,2.5,depth);
  if(o.year<1965){ /* draped header curtain, swagged */
    var cc=R.pick(clothPal(o.year)),n=Math.max(3,Math.round(w/0.9)),i;
    for(i=0;i<n;i++)
      B.sph(cc,-w/2+(i+0.5)*w/n,floorY+2.28,z0+depth-0.05,w/n*0.52,0.42,
        {sz:0.32});
    B.box(cc,0,floorY+2.42,z0+depth-0.05,w,0.16,0.06);
  }else{ /* fluorescent / track light bar */
    B.box(C.white,0,floorY+2.34,z0+depth-0.12,w*0.8,0.05,0.1,0,0,0,
      {e:0xfff2d8});
  }
  return {w:w,floorY:floorY,z0:z0,zc:z0+depth/2,zf:z0+depth-0.12};
}

/* ---------- window display sets by trade ---------- */
function mannequin(B,R,x,y,z,year,ry){
  /* era form: dress form -> wax figure -> streamlined plaster ->
     fiberglass -> headless/chrome abstract -> matte torso form.
     Realistic proportions, smooth forms (never blocky). */
  var cloth=R.pick(clothPal(year)),skin=year<1930?0xe8c8a8:0xd8b898;
  var female=R.chance(0.62);
  B.cyl(C.iron,x,y+0.02,z,0.2,0.24,0.04,10);            /* stand base */
  B.cyl(C.iron,x,y+0.42,z,0.022,0.022,0.8,6);           /* pole */
  var hipY=y+0.86;
  if(female&&(year<1930||(year>=1947&&year<1965))){
    /* long / full skirt cone over the stand */
    var hem=year<1930?0.34:0.4,skirtTop=year<1930?hipY+0.28:hipY+0.2;
    B.cyl(cloth,x,(y+0.1+skirtTop)/2,z,0.15,hem,skirtTop-y-0.1,12);
    B.sph(cloth,x,skirtTop+0.22,z,0.19,1.25);           /* bodice */
    B.cyl(cloth,x,skirtTop+0.42,z,0.13,0.16,0.24,10);
  }else if(female){
    B.cyl(cloth,x,hipY+0.05,z,0.17,0.21,0.5,11);        /* sheath skirt */
    B.sph(cloth,x,hipY+0.48,z,0.185,1.3);
    B.cyl(cloth,x,hipY+0.68,z,0.12,0.15,0.22,10);
  }else{
    B.cyl(cloth,x,hipY-0.18,z,0.16,0.13,0.62,10);       /* trousers */
    B.box(cloth,x-0.09,hipY-0.42,z,0.13,0.5,0.15);
    B.box(cloth,x+0.09,hipY-0.42,z,0.13,0.5,0.15);
    B.sph(cloth,x,hipY+0.42,z,0.2,1.35);                /* jacket torso */
    B.box(C.white,x,hipY+0.5,z+0.15,0.13,0.34,0.05);    /* shirt front */
    if(year<1980)B.box(R.pick(GOODS),x,hipY+0.52,z+0.185,0.055,0.3,0.02);
  }
  var shoulderY=hipY+(female?0.78:0.72);
  if(year>=1970&&year<1990){
    /* chrome abstract arms, no head */
    B.tube(C.chrome,[x-0.2,shoulderY,z],[x-0.34,shoulderY-0.5,z+0.05],0.035,7);
    B.tube(C.chrome,[x+0.2,shoulderY,z],[x+0.3,shoulderY-0.42,z-0.04],0.035,7);
    B.cyl(C.chrome,x,shoulderY+0.14,z,0.045,0.06,0.14,8);
  }else if(year>=1990){
    /* matte headless torso form */
    B.cyl(0xd8d4c8,x,shoulderY+0.12,z,0.05,0.07,0.16,8);
    B.tube(cloth,[x-0.2,shoulderY,z],[x-0.3,shoulderY-0.48,z+0.03],0.05,7);
    B.tube(cloth,[x+0.2,shoulderY,z],[x+0.28,shoulderY-0.44,z-0.02],0.05,7);
  }else{
    /* headed figure: wax (pre-1930) -> plaster -> fiberglass */
    var headC=year<1930?skin:year<1950?0xe8dcc8:skin;
    B.cyl(headC,x,shoulderY+0.1,z,0.055,0.07,0.16,8);
    B.sph(headC,x,shoulderY+0.3,z,0.115,1.18);
    if(female)B.sph(year<1950?0x4a3626:R.pick([0x4a3626,0x8a6a3a,0x2a2420]),
      x,shoulderY+0.36,z-0.03,0.12,1.05);               /* hair mass */
    else if(year<1960)B.cyl(0x3a3630,x,shoulderY+0.42,z,0.13,0.14,0.09,10),
      B.cyl(0x3a3630,x,shoulderY+0.385,z,0.19,0.19,0.02,12); /* fedora */
    B.tube(cloth,[x-0.2,shoulderY,z],[x-0.32,shoulderY-0.5,z+0.06],0.052,7);
    B.tube(cloth,[x+0.2,shoulderY,z],[x+0.3,shoulderY-0.46,z-0.03],0.052,7);
    B.sph(headC,x-0.33,shoulderY-0.53,z+0.06,0.045,1.2);
    B.sph(headC,x+0.31,shoulderY-0.49,z-0.03,0.045,1.2);
  }
  if(year<1900&&female){ /* hat on a stand beside the form */
    B.cyl(C.iron,x+0.42,y+0.55,z+0.05,0.018,0.018,1.1,6);
    B.cyl(R.pick(clothPal(year)),x+0.42,y+1.16,z+0.05,0.11,0.13,0.14,10);
    B.cyl(R.pick(clothPal(year)),x+0.42,y+1.1,z+0.05,0.24,0.24,0.025,12);
  }
}

function windowGeneral(o){ /* general / dry goods / five-and-dime */
  o=optsOf(o);var R=rng(o.seed||'general'),B=new Batch(),S=stage(B,o,R);
  var y=S.floorY,z=S.zc,w=S.w;
  barrel(B,-w/2+0.55,y,z+0.05,0.3,0.78);
  barrel(B,-w/2+1.18,y,z-0.08,0.26,0.66,R.pick([C.wood,C.woodD]));
  crate(B,w/2-0.55,y,z+0.02,0.72,0.08);
  crate(B,w/2-0.6,y+0.52,z-0.02,0.58,-0.12);
  sack(B,w/2-1.3,y,z+0.12,0.62);
  /* centre table of stacked goods */
  B.box(C.woodD,0,y+0.62,z,1.5,0.06,0.55);
  [[-0.65,-0.2],[0.65,-0.2],[-0.65,0.2],[0.65,0.2]].forEach(function(p){
    B.box(C.woodD,p[0],y+0.31,z+p[1],0.07,0.62,0.07);});
  var i,j;
  for(i=0;i<4;i++)for(j=0;j<3-i;j++)
    can(B,-0.45+j*0.24+i*0.12,y+0.65+i*0.17,z-0.1,0.1,0.16,R.pick(GOODS));
  for(i=0;i<3;i++)bolt(B,0.42,y+0.65+i*0.17,z+0.08,0.62,R.pick(clothPal(o.year)));
  for(i=0;i<5;i++)jar(B,-0.6+i*0.3,y+0.65,z+0.16,0.09,0.24,R.pick(GOODS));
  /* hanging lantern + coiled rope / tools on backdrop */
  B.tube(C.iron,[-1.1,y+2.3,S.z0+0.3],[-1.1,y+1.95,S.z0+0.3],0.012,5);
  B.cyl(C.iron,-1.1,y+1.82,S.z0+0.3,0.09,0.11,0.24,8);
  B.sph(0xffd88a,-1.1,y+1.82,S.z0+0.3,0.06,1.15,{e:0xcc8822});
  B.torus(0xb09a72,1.15,y+1.75,S.z0+0.14,0.24,0.055);
  B.torus(0xa08a62,1.15,y+1.75,S.z0+0.2,0.19,0.05);
  if(o.year>=1930)for(i=0;i<6;i++) /* boxed goods row, later eras */
    B.box(R.pick(GOODS),-w/2+0.4+i*0.34,y+1.32,S.z0+0.22,0.28,0.4,0.18,
      R.range(-0.06,0.06));
  priceCard(B,-0.2,y+0.65,S.zf);priceCard(B,0.75,y,S.zf,0.2);
  var g=grp('window-general',o,'facade bay centre, ground');
  g.userData.trade='general';return finish(g,B);
}

function windowClothing(o){
  o=optsOf(o);var R=rng(o.seed||'clothing'),B=new Batch(),S=stage(B,o,R);
  var y=S.floorY,z=S.zc,w=S.w,n=w>3.6?3:2,i;
  for(i=0;i<n;i++)
    mannequin(B,R,-w/2+(i+0.5)*w/n+R.range(-0.12,0.12),y,
      z+R.range(-0.08,0.1),o.year);
  if(o.year>=1960){ /* garment rail behind */
    B.tube(C.chrome,[-w/2+0.4,y+1.72,S.z0+0.24],[w/2-0.4,y+1.72,S.z0+0.24],0.025,7);
    for(i=0;i<8;i++){var gx=-w/2+0.55+i*(w-1.1)/7;
      B.box(R.pick(clothPal(o.year)),gx,y+1.28,S.z0+0.24,0.3,0.82,0.07,
        R.range(-0.05,0.05));}
  }else{ /* folded stacks + hat boxes on side tables */
    [-w/2+0.5,w/2-0.5].forEach(function(tx){
      B.box(C.woodD,tx,y+0.5,z+0.12,0.72,0.05,0.44);
      B.box(C.woodD,tx,y+0.25,z+0.12,0.6,0.5,0.36);
      for(var k=0;k<4;k++)
        B.box(R.pick(clothPal(o.year)),tx+R.range(-0.04,0.04),
          y+0.58+k*0.11,z+0.12,0.5,0.1,0.34,R.range(-0.09,0.09));
      B.cyl(R.pick(GOODS),tx,y+1.14,z+0.12,0.19,0.19,0.24,11);
    });
  }
  priceCard(B,0,y,S.zf);
  var g=grp('window-clothing',o,'facade bay centre, ground');
  g.userData.trade='clothing';return finish(g,B);
}

function windowHardware(o){
  o=optsOf(o);var R=rng(o.seed||'hardware'),B=new Batch(),S=stage(B,o,R);
  var y=S.floorY,z=S.zc,w=S.w,i;
  /* leaning long tools against backdrop */
  for(i=0;i<4;i++){var tx=-w/2+0.5+i*0.34;
    B.tube(C.woodL,[tx,y,z+0.22],[tx+0.16,y+1.55,S.z0+0.16],0.028,6);
    if(i%2)B.box(C.iron,tx+0.17,y+1.62,S.z0+0.15,0.2,0.09,0.03,0,0,0.5);
    else B.box(C.chrome,tx+0.17,y+1.6,S.z0+0.15,0.16,0.22,0.025,0,0,-0.2);
  }
  /* saw + hammers on backdrop */
  B.box(C.chrome,0.55,y+1.72,S.z0+0.13,0.78,0.17,0.02,0,0,-0.14);
  B.box(C.woodD,1.02,y+1.64,S.z0+0.13,0.16,0.24,0.05,0,0,-0.14);
  for(i=0;i<3;i++){var hx=-0.15+i*0.3;
    B.tube(C.woodL,[hx,y+1.28,S.z0+0.14],[hx,y+1.72,S.z0+0.14],0.022,6);
    B.box(C.iron,hx,y+1.76,S.z0+0.14,0.17,0.07,0.06);}
  /* nail kegs / paint cans / bins */
  if(o.year<1945){barrel(B,-0.5,y,z+0.08,0.27,0.6);barrel(B,0.12,y,z-0.05,0.24,0.52,C.woodD);}
  else for(i=0;i<6;i++)
    can(B,-0.72+(i%3)*0.42,y+Math.floor(i/3)*0.34,z+0.05,0.17,0.32,R.pick(GOODS));
  crate(B,w/2-0.6,y,z+0.05,0.8,0.05);
  B.torus(0x8a8f94,w/2-0.6,y+0.72,z+0.05,0.24,0.045,0,Math.PI/2); /* chain coil */
  /* ladder right side */
  var lx=w/2-1.25;
  B.tube(C.woodL,[lx,y,z+0.26],[lx,y+2.05,S.z0+0.18],0.032,6);
  B.tube(C.woodL,[lx+0.44,y,z+0.26],[lx+0.44,y+2.05,S.z0+0.18],0.032,6);
  for(i=0;i<6;i++){var t=i/5;
    B.tube(C.woodL,[lx,y+0.25+t*1.6,z+0.26-t*0.07],
      [lx+0.44,y+0.25+t*1.6,z+0.26-t*0.07],0.024,6);}
  if(o.year>=1970)for(i=0;i<4;i++) /* power-tool cases, generic colour */
    B.box(R.pick([0x8a3430,0x33506e,0x3f5a44,0x2e3438]),
      -w/2+0.45+i*0.52,y+0.16,S.zf-0.05,0.44,0.3,0.2,R.range(-0.08,0.08));
  priceCard(B,0.3,y,S.zf,-0.15);
  var g=grp('window-hardware',o,'facade bay centre, ground');
  g.userData.trade='hardware';return finish(g,B);
}

function windowGrocery(o){
  o=optsOf(o);var R=rng(o.seed||'grocery'),B=new Batch(),S=stage(B,o,R);
  var y=S.floorY,z=S.zc,w=S.w,i,j;
  var produce=o.year<1960?[0xc43a2e,0xe8a83a,0x7aa83a,0xe8d84a]
                         :[0xc43a2e,0xe87a2e,0x5a9a3a,0xe8d84a,0x8a4a8a];
  /* produce crates in a stepped bank */
  for(i=0;i<3;i++)for(j=0;j<3-i;j++){
    var cx=-w/2+0.62+j*0.78+i*0.2,cy=y+i*0.44;
    crate(B,cx,cy,z+0.08-i*0.1,0.7,R.range(-0.05,0.05));
    var pc=R.pick(produce);
    for(var k=0;k<7;k++)
      B.sph(pc,cx+R.range(-0.24,0.24),cy+0.55,z+0.08-i*0.1+R.range(-0.16,0.16),
        0.085,0.9,{seg:7,rings:4});
  }
  barrel(B,w/2-0.55,y,z+0.02,0.3,0.8);                  /* pickle / cracker barrel */
  sack(B,w/2-1.25,y,z+0.14,0.66,0xe8e0cc);              /* flour sack */
  sack(B,w/2-1.15,y,z-0.18,0.56);
  /* hanging scale */
  var sx=0.65;
  B.tube(C.iron,[sx,y+2.3,S.z0+0.34],[sx,y+1.86,S.z0+0.34],0.014,5);
  B.cyl(C.brass,sx,y+1.8,S.z0+0.34,0.3,0.12,0.09,12);
  B.sph(0xe8a83a,sx-0.1,y+1.9,S.z0+0.34,0.085,0.9);
  B.sph(0xc43a2e,sx+0.1,y+1.9,S.z0+0.3,0.085,0.9);
  /* canned pyramid + jars */
  for(i=0;i<3;i++)for(j=0;j<3-i;j++)
    can(B,1.35+j*0.26+i*0.13,y+i*0.2,z-0.12,0.11,0.19,R.pick(GOODS));
  for(i=0;i<4;i++)jar(B,-0.2+i*0.3,y+1.42,S.z0+0.24,0.1,0.3,R.pick(GOODS));
  B.box(C.woodD,0.25,y+1.4,S.z0+0.24,1.35,0.05,0.3);
  if(o.year>=1955)for(i=0;i<5;i++) /* cereal-style boxes, unbranded */
    B.box(R.pick(GOODS),-w/2+0.45+i*0.4,y+1.72,S.z0+0.2,0.32,0.52,0.1,
      R.range(-0.04,0.04));
  priceCard(B,-w/2+0.62,y+0.5,S.zf);priceCard(B,0.65,y,S.zf,0.15);
  var g=grp('window-grocery',o,'facade bay centre, ground');
  g.userData.trade='grocery';return finish(g,B);
}

function windowPharmacy(o){
  o=optsOf(o);var R=rng(o.seed||'pharmacy'),B=new Batch(),S=stage(B,o,R);
  var y=S.floorY,z=S.zc,w=S.w,i;
  /* show globes: the classic drugstore window signal */
  [-w/2+0.62,w/2-0.62].forEach(function(gx,idx){
    B.cyl(C.woodD,gx,y+0.45,z+0.1,0.07,0.11,0.9,9);
    B.cyl(C.brass,gx,y+0.94,z+0.1,0.13,0.09,0.1,9);
    var col=idx?0x3a7ab8:0xb83a4a;
    B.sph(col,gx,y+1.32,z+0.1,0.31,1.08,{e:col,alpha:0.88});
    B.cyl(C.brass,gx,y+1.68,z+0.1,0.05,0.09,0.09,8);
  });
  /* apothecary shelf: jars and bottles in rows */
  shelfUnit(B,0,y,z-0.08,2.1,1.85,3,o.year<1950?C.woodD:C.white);
  var liquids=[0x7ab8c8,0xb87a3a,0x6a9a5a,0x9a5a7a,0xd8c88a,0x5a7ab8];
  for(var lvl=0;lvl<3;lvl++)for(i=0;i<7;i++){
    var bx=-0.85+i*0.28+R.range(-0.03,0.03),by=y+0.07+lvl*0.87;
    if(R.chance(0.5))jar(B,bx,by,z-0.08,0.085,R.range(0.3,0.44),R.pick(liquids));
    else bottle(B,bx,by,z-0.08,0.075,R.range(0.36,0.5),R.pick(liquids));
  }
  /* mortar and pestle front centre */
  B.cyl(C.white,0,y+0.1,S.zf-0.08,0.2,0.13,0.2,12);
  B.tube(C.white,[0.05,y+0.18,S.zf-0.08],[0.3,y+0.42,S.zf-0.02],0.04,7);
  if(o.year>=1960)for(i=0;i<6;i++) /* boxed sundries */
    B.box(R.pick([C.white,0xd8e4ec,0xece2cc]),-0.75+i*0.3,y+0.14,S.zf-0.16,
      0.24,0.28,0.12,R.range(-0.06,0.06));
  priceCard(B,-1.15,y,S.zf,0.2);
  var g=grp('window-pharmacy',o,'facade bay centre, ground');
  g.userData.trade='pharmacy';return finish(g,B);
}

function windowJewelry(o){
  o=optsOf(o);o.backdrop=o.backdrop||0x2a2430;
  var R=rng(o.seed||'jewelry'),B=new Batch(),S=stage(B,o,R);
  var y=S.floorY,z=S.zc,w=S.w,i;
  var velvet=R.pick([0x3a2438,0x24303e,0x40242a,0x24382c]);
  /* necklace busts */
  [-1.15,0,1.15].forEach(function(bx,idx){
    var bh=idx===1?0.95:0.72;
    B.cyl(C.woodD,bx,y+0.06,z,0.2,0.24,0.12,10);
    B.cyl(velvet,bx,y+0.12+bh/2,z,0.13,0.24,bh,12);
    B.sph(velvet,bx,y+0.12+bh,z,0.15,0.9);
    B.torus(C.brass,bx,y+0.12+bh-0.14,z+0.1,0.15,0.016,0,0.5); /* chain */
    B.sph(0xd8ecf4,bx,y+0.12+bh-0.3,z+0.2,0.04,1.25,{e:0x8ab8cc});
  });
  /* ring trays + watch stands in a low glass case */
  B.box(C.woodD,0,y+0.3,S.zf-0.18,2.2,0.1,0.44);
  B.box(C.glass,0,y+0.52,S.zf-0.18,2.2,0.36,0.44,0,0,0,{alpha:0.3});
  for(i=0;i<6;i++){
    B.box(velvet,-0.85+i*0.34,y+0.38,S.zf-0.18,0.26,0.05,0.3);
    B.torus(C.brass,-0.85+i*0.34,y+0.46,S.zf-0.18,0.055,0.014,0,0.3);
    B.sph(0xffffff,-0.85+i*0.34,y+0.53,S.zf-0.15,0.022,1,{e:0xcccccc});
  }
  if(o.year<1945)for(i=0;i<3;i++){ /* pocket watches on stands */
    var wx=-w/2+0.5+i*0.42;
    B.tube(C.brass,[wx,y,z-0.05],[wx,y+0.55,z-0.05],0.016,6);
    B.cyl(C.brass,wx,y+0.68,z-0.05,0.13,0.13,0.035,14,0,Math.PI/2);
    B.cyl(C.white,wx,y+0.68,z-0.02,0.105,0.105,0.012,14,0,Math.PI/2);
  }else for(i=0;i<4;i++){ /* wristwatch C-stands */
    var wx2=w/2-1.5+i*0.4;
    B.torus(0x2e3438,wx2,y+0.32,z-0.08,0.13,0.035,0,0.2);
    B.cyl(C.chrome,wx2,y+0.46,z-0.04,0.075,0.075,0.03,12,0,Math.PI/2);
  }
  var g=grp('window-jewelry',o,'facade bay centre, ground');
  g.userData.trade='jewelry';return finish(g,B);
}

function chair(B,x,y,z,color,ry,era){
  var c=Math.cos(ry||0),s=Math.sin(ry||0);
  var P=function(dx,dz){return [x+dx*c+dz*s,z-dx*s+dz*c];};
  var seatH=era==='modern'?0.42:0.46;
  [[-0.2,-0.18],[0.2,-0.18],[-0.2,0.18],[0.2,0.18]].forEach(function(p){
    var q=P(p[0],p[1]);
    B.cyl(color,q[0],y+seatH/2,q[1],era==='mid'?0.022:0.032,
      era==='mid'?0.016:0.038,seatH,7);});
  B.box(color,x,y+seatH+0.04,z,0.52,0.09,0.46,ry||0);
  var bp=P(0,-0.22);
  B.box(color,bp[0],y+seatH+0.42,bp[1],0.5,0.72,0.08,ry||0,-0.1);
  if(era==='victorian'){
    B.sph(color,bp[0],y+seatH+0.84,bp[1],0.09,1.2);
    [-0.3,0.3].forEach(function(dx){var q=P(dx,0.02);
      B.box(color,q[0],y+seatH+0.26,q[1],0.09,0.07,0.44,ry||0);
      var q2=P(dx,0.2);B.cyl(color,q2[0],y+seatH+0.13,q2[1],0.035,0.045,0.26,7);});
  }
}
function windowFurniture(o){
  o=optsOf(o);var R=rng(o.seed||'furniture'),B=new Batch(),S=stage(B,o,R);
  var y=S.floorY,z=S.zc,w=S.w;
  var era=o.year<1920?'victorian':o.year<1965?'mid':'modern';
  var wood=era==='victorian'?0x4a3222:era==='mid'?0x9a6e44:0x6a5a4a;
  var fabric=R.pick(clothPal(o.year));
  /* rug */
  B.box(R.pick([0x7a3436,0x33506e,0x6a5a44]),0,y+0.015,z+0.05,2.6,0.03,0.62);
  B.box(C.cream,0,y+0.032,z+0.05,2.3,0.008,0.44);
  /* sofa / settee */
  var sx=-0.75;
  B.box(fabric,sx,y+0.34,z-0.1,1.85,0.42,0.55);
  B.box(fabric,sx,y+0.78,z-0.32,1.85,0.62,0.18);
  B.box(fabric,sx-0.98,y+0.58,z-0.1,0.2,0.62,0.58);
  B.box(fabric,sx+0.98,y+0.58,z-0.1,0.2,0.62,0.58);
  B.box(R.pick(clothPal(o.year)),sx-0.45,y+0.6,z-0.2,0.42,0.36,0.14,0.15);
  B.box(R.pick(clothPal(o.year)),sx+0.45,y+0.6,z-0.2,0.42,0.36,0.14,-0.12);
  if(era==='victorian')B.tube(wood,[sx-0.95,y+1.14,z-0.34],[sx+0.95,y+1.14,z-0.34],0.045,7);
  chair(B,1.15,y,z+0.02,era==='modern'?fabric:wood,-0.5,era);
  chair(B,w/2-0.55,y,z-0.12,wood,0.35,era);
  /* side table + lamp */
  B.cyl(wood,0.62,y+0.3,z+0.12,0.3,0.34,0.06,12);
  B.cyl(wood,0.62,y+0.15,z+0.12,0.04,0.06,0.3,8);
  B.cyl(C.brass,0.62,y+0.62,z+0.12,0.025,0.05,0.55,8);
  B.cyl(o.year<1950?0xe8d8b0:0xf2efe6,0.62,y+1.02,z+0.12,0.15,0.22,0.3,11,0,0,0,
    {e:0x664411});
  /* dresser / bookcase against backdrop, picture above */
  B.box(wood,-w/2+0.62,y+0.55,S.z0+0.24,1.05,1.1,0.34);
  for(var i=0;i<3;i++){
    B.box(C.woodL,-w/2+0.62,y+0.28+i*0.34,S.z0+0.42,0.9,0.26,0.03);
    B.sph(C.brass,-w/2+0.62,y+0.28+i*0.34,S.z0+0.46,0.03,1);}
  B.box(C.brass,0.9,y+1.78,S.z0+0.12,0.95,0.72,0.05);
  B.box(R.pick([0x8aa8a0,0xb09a7a,0x7a8aa8]),0.9,y+1.78,S.z0+0.15,0.82,0.6,0.03);
  priceCard(B,-0.75,y+0.58,S.zf);priceCard(B,1.15,y,S.zf,0.3);
  var g=grp('window-furniture',o,'facade bay centre, ground');
  g.userData.trade='furniture';return finish(g,B);
}

/* ---------- sidewalk dressing ---------- */
function aFrameSign(o){
  o=optsOf(o);var R=rng(o.seed||'aframe'),B=new Batch();
  var text=o.text||R.pick(['SALE','OPEN','SPECIALS','FRESH\nDAILY','NOW\nOPEN']);
  var chalk=o.year>=1990||o.variant==='chalk';
  var plastic=o.year>=1970&&o.year<1990;
  var frameC=plastic?C.white:chalk?C.woodD:R.pick([C.woodD,C.green,C.red,C.black]);
  var faceBg=chalk?'#2a3430':plastic?'#f2efe6':'#ece2cc';
  var faceFg=chalk?'#f4ecd8':plastic?'#8a3430':'#2e2620';
  var w=o.width||0.68,h=1.02,tilt=0.24;
  [1,-1].forEach(function(s){
    var cz=s*Math.sin(tilt)*h/2,cy=Math.cos(tilt)*h/2;
    B.box(frameC,0,cy,cz,w,h,0.045,s>0?0:Math.PI,-s*tilt);
    B.box(chalk?0x2a3430:plastic?C.white:C.cream,0,cy,cz+s*0.03,
      w-0.12,h-0.14,0.02,s>0?0:Math.PI,-s*tilt);
    B.sign(text,0,cy+0.02,cz+s*0.05,w-0.16,h-0.22,s>0?0:Math.PI,
      faceFg,faceBg,-s*tilt);
  });
  B.cyl(C.iron,0,h*Math.cos(tilt)+0.02,0,0.025,0.025,w*0.8,7,0,0,Math.PI/2);
  B.tube(C.iron,[-w/2+0.06,0.34,-0.16],[-w/2+0.06,0.34,0.16],0.012,5);
  B.tube(C.iron,[w/2-0.06,0.34,-0.16],[w/2-0.06,0.34,0.16],0.012,5);
  var g=grp('a-frame-sign',o,'own ground centre');
  g.userData.text=text;return finish(g,B);
}

function planter(o){
  o=optsOf(o);var R=rng(o.seed||'planter'),B=new Batch();
  var variant=o.variant||(o.year<1930?'barrel':o.year<1970?'box':
    R.pick(['concrete','box','pot']));
  if(variant==='barrel'){
    barrel(B,0,0,0,0.34,0.62);
    B.cyl(C.soil,0,0.64,0,0.3,0.3,0.05,11);
    foliage(B,R,0,0.92,0,0.34,true);
  }else if(variant==='pot'){
    B.cyl(C.terra,0,0.3,0,0.36,0.26,0.6,12);
    B.cyl(C.terra,0,0.62,0,0.4,0.38,0.09,12);
    B.cyl(C.soil,0,0.66,0,0.34,0.34,0.04,11);
    foliage(B,R,0,0.95,0,0.36,true);
  }else{
    var w=o.width||1.5,mat=variant==='concrete'?C.concrete:
      R.pick([C.woodD,C.green,C.black]);
    B.box(mat,0,0.27,0,w,0.54,0.52);
    B.box(mat,0,0.56,0,w+0.08,0.07,0.6);
    B.box(C.soil,0,0.58,0,w-0.1,0.05,0.44);
    var n=Math.max(2,Math.round(w/0.55)),i;
    for(i=0;i<n;i++)
      foliage(B,R,-w/2+(i+0.5)*w/n,0.86,0,0.3,true);
    if(o.year>=1990&&R.chance(0.6)) /* small ornamental grass spikes */
      for(i=0;i<9;i++){var gx=R.range(-w/2+0.15,w/2-0.15);
        B.tube(0x7a9a5a,[gx,0.6,R.range(-0.15,0.15)],
          [gx+R.range(-0.12,0.12),R.range(1.05,1.35),R.range(-0.15,0.15)],
          0.012,4);}
  }
  var g=grp('planter',o,'own ground centre');
  g.userData.variant=variant;return finish(g,B);
}

function bench(o){
  o=optsOf(o);var R=rng(o.seed||'bench'),B=new Batch();
  var w=o.width||1.9,modern=o.year>=1970;
  var slat=modern?R.pick([0x6a7278,C.wood,C.concrete]):C.wood;
  var endC=modern?0x4a5058:C.iron,i;
  [-w/2+0.12,w/2-0.12].forEach(function(ex){
    B.box(endC,ex,0.22,0.18,0.08,0.44,0.09);            /* front leg */
    B.box(endC,ex,0.45,-0.22,0.08,0.9,0.09,0,-0.12);    /* back leg/post */
    B.box(endC,ex,0.66,0.02,0.07,0.06,0.56,0,0.06);     /* arm */
    if(!modern)B.torus(endC,ex,0.3,-0.02,0.16,0.03,Math.PI/2); /* cast scroll */
  });
  for(i=0;i<3;i++)B.box(slat,0,0.45,-0.14+i*0.17,w,0.045,0.14);
  for(i=0;i<3;i++)B.box(slat,0,0.68+i*0.19,-0.27-i*0.025,w,0.15,0.04,0,-0.12);
  if(o.year<1940&&R.chance(0.7)) /* painted plain-text backrest ad, generic */
    B.sign(o.text||'DRUGS',0,0.87,-0.325,w*0.7,0.17,Math.PI,'#ece2cc','#33506e',0.12);
  var g=grp('bench',o,'own ground centre, seat faces +Z');
  return finish(g,B);
}

function awningValance(o){
  /* Drop-in valance strip for the storefronts.js awning: anchor at
     facade bay centre ground; strip hangs at z=projection, top at
     topY. Defaults match canvas-era (1.45 m) / modern (1.05 m)
     projections; pass topY/projection to match the bay's awning. */
  o=optsOf(o);var R=rng(o.seed||'valance'),B=new Batch();
  var w=o.width||4.4,proj=o.projection!=null?o.projection:
    (o.year>=1950?1.05:1.45),topY=o.topY!=null?o.topY:2.45;
  var variant=o.variant||(o.year<1930?R.pick(['scallop','pointed','striped']):
    o.year<1950?'striped':o.year<1990?R.pick(['slat','straight']):
    R.pick(['straight','scallop','striped']));
  var base=o.color||R.pick(o.year<1930?[0x8a7a5c,0x6e5a44,0x7a2e2a,0x2e5a4c]:
    [0x2e5a4c,0x7a2e2a,0x2a3a5c,0x24383a,0x8a6a3a]);
  var drop=variant==='slat'?0.34:0.3;
  if(variant==='striped'||variant==='scallop'||variant==='pointed'){
    var n=Math.max(6,Math.round(w/0.42)),i;
    for(i=0;i<n;i++){
      var cx=-w/2+(i+0.5)*w/n,col=i%2?C.cream:base;
      B.box(col,cx,topY-drop/2,proj,w/n+0.005,drop,0.03);
      if(variant==='scallop')
        B.cyl(col,cx,topY-drop,proj,w/n/2,w/n/2,0.03,10,0,Math.PI/2);
      if(variant==='pointed')
        B.box(col,cx,topY-drop-0.07,proj,w/n*0.72,w/n*0.72,0.03,0,0,Math.PI/4);
    }
  }else if(variant==='slat'){ /* aluminum-era horizontal slats */
    for(var s=0;s<4;s++)
      B.box(s%2?C.chrome:base,0,topY-0.05-s*0.085,proj+s*0.012,w,0.075,0.025,
        0,0.35);
  }else{
    B.box(base,0,topY-drop/2,proj,w,drop,0.035);
    B.box(C.cream,0,topY-drop+0.035,proj+0.005,w,0.05,0.04);
    if(o.text)B.sign(o.text,0,topY-drop/2,proj+0.025,w*0.8,drop*0.8,0,
      '#f4ecd8','#24313a');
  }
  /* side returns */
  [-1,1].forEach(function(s){
    B.box(base,s*(w/2-0.015),topY-drop/2,proj-0.14,0.03,drop,0.3);});
  var g=grp('awning-valance',o,'facade bay centre, ground; strip at z=projection');
  g.userData.variant=variant;g.userData.projection=proj;
  g.userData.topY=topY;return finish(g,B);
}

function hangingBasket(o){
  /* Anchor = wall mount point; bracket reaches +Z, basket hangs below
     its end. Place at pier height ~2.9-3.4 m. */
  o=optsOf(o);var R=rng(o.seed||'basket'),B=new Batch();
  var reach=o.reach||0.78,iron=o.year<1970?C.iron:0x2e3438;
  B.box(iron,0,-0.18,0.03,0.09,0.5,0.06);               /* wall plate */
  B.tube(iron,[0,0.02,0.05],[0,0.1,reach],0.028,7);     /* arm */
  B.tube(iron,[0,-0.38,0.05],[0,0.06,reach-0.08],0.02,6);/* brace */
  if(o.year<1940)B.torus(iron,0,-0.12,reach*0.45,0.13,0.02,Math.PI/2);
  B.sph(C.brass,0,0.12,reach,0.045,1);
  var by=-0.52;
  for(var i=0;i<3;i++){var a=i/3*Math.PI*2+0.5;
    B.tube(iron,[0,0.08,reach],
      [Math.cos(a)*0.3,by+0.14,reach+Math.sin(a)*0.3],0.011,5);}
  B.cyl(0x4a3a2c,0,by,reach,0.34,0.17,0.3,12);          /* basket */
  B.torus(iron,0,by+0.15,reach,0.34,0.022,0,Math.PI/2);
  B.cyl(C.soil,0,by+0.15,reach,0.31,0.31,0.04,11);
  foliage(B,R,0,by+0.38,reach,0.36,true);
  /* trailing stems */
  for(i=0;i<6;i++){var a2=R.range(0,Math.PI*2);
    B.tube(C.leafD,[Math.cos(a2)*0.3,by+0.2,reach+Math.sin(a2)*0.3],
      [Math.cos(a2)*0.4,by-R.range(0.15,0.4),reach+Math.sin(a2)*0.4],0.014,4);}
  var g=grp('hanging-basket',o,'wall mount point; basket at +Z reach, below');
  return finish(g,B);
}

function newspaperRack(o){
  o=optsOf(o);var R=rng(o.seed||'newsrack'),B=new Batch();
  var text=o.text||'THE DAILY'; /* generic masthead, never a real paper */
  var variant=o.variant||(o.year<1940?'wood':o.year<2005?'coin':'free');
  if(variant==='wood'){ /* newsstand rack: slanted shelves of papers */
    B.box(C.woodD,0,0.55,-0.14,0.95,1.1,0.08);
    B.box(C.woodD,-0.5,0.55,0,0.07,1.1,0.5);
    B.box(C.woodD,0.5,0.55,0,0.07,1.1,0.5);
    B.sign(text,0,1.22,0.02,0.9,0.24,0,'#ece2cc','#2e2620');
    for(var lvl=0;lvl<3;lvl++)for(var i=0;i<3;i++){
      var px=-0.3+i*0.3,py=0.28+lvl*0.34;
      B.box(C.paper,px,py,0.1,0.27,0.34,0.025,0,-0.32);
      B.box(0x8a9298,px,py+0.09,0.13,0.2,0.05,0.012,0,-0.32);
      B.box(0xb8bcc0,px,py-0.06,0.14,0.2,0.14,0.012,0,-0.32);
    }
  }else{
    var bodyC=variant==='free'?R.pick([0x8a3430,0x33506e,0x3f5a44]):
      R.pick([0x33506e,0x8a3430,0x2e5a4c,0xd8d4c8]);
    B.box(bodyC,0,0.52,0,0.56,1.04,0.48);
    B.box(C.black,0,0.06,0,0.6,0.12,0.52);
    /* window with paper stack behind */
    B.box(C.paper,0,0.72,0.2,0.42,0.5,0.06);
    B.sign(text,0,0.88,0.24,0.4,0.16,0,'#22242a','#f4ecd8');
    B.box(0x8a9298,0,0.66,0.24,0.32,0.2,0.012);
    B.box(C.glass,0,0.72,0.25,0.46,0.54,0.02,0,0,0,{alpha:0.28});
    B.box(C.chrome,0,1.0,0.25,0.5,0.05,0.03);
    if(variant==='coin'){
      B.box(C.chrome,0.17,0.34,0.25,0.16,0.2,0.04);     /* coin mech */
      B.box(C.black,0.17,0.4,0.28,0.1,0.02,0.015);
      B.cyl(C.chrome,-0.14,0.34,0.26,0.035,0.035,0.04,9,0,Math.PI/2);
    }else B.sign('FREE',0,0.32,0.25,0.34,0.18,0,'#f4ecd8','#22242a');
  }
  var g=grp('newspaper-rack',o,'own ground centre, faces +Z');
  g.userData.variant=variant;return finish(g,B);
}

function saleTable(o){
  o=optsOf(o);var R=rng(o.seed||'saletable'),B=new Batch();
  var w=o.width||1.9,variant=o.variant||R.pick(['table','table','rack']);
  if(variant==='rack'){ /* garment rail */
    [-w/2,w/2].forEach(function(ex){
      B.tube(C.chrome,[ex,0,0],[ex,1.5,0],0.028,7);
      B.tube(C.chrome,[ex,0.03,-0.3],[ex,0.03,0.3],0.024,6);});
    B.tube(C.chrome,[-w/2,1.5,0],[w/2,1.5,0],0.028,7);
    var n=Math.round(w/0.24),i;
    for(i=0;i<n;i++)
      B.box(R.pick(clothPal(o.year)),-w/2+0.16+i*0.24,1.02,R.range(-0.03,0.03),
        0.34,0.88,0.07,R.range(-0.07,0.07));
    B.sign(o.text||'SALE',0,1.72,0,0.7,0.3,0,'#f4ecd8','#8a3430');
    B.tube(C.woodD,[-0.3,1.5,0],[-0.3,1.58,0],0.014,5);
    B.tube(C.woodD,[0.3,1.5,0],[0.3,1.58,0],0.014,5);
  }else{
    var topC=o.year<1960?C.woodL:C.white;
    B.box(topC,0,0.76,0,w,0.06,0.78);
    [[-w/2+0.1,-0.3],[w/2-0.1,-0.3],[-w/2+0.1,0.3],[w/2-0.1,0.3]]
      .forEach(function(p){B.box(C.iron,p[0],0.37,p[1],0.06,0.74,0.06,
        0,p[1]>0?0.1:-0.1);});
    if(o.year>=1960)B.box(R.pick([0x8a3430,0x33506e,0x3f5a44]),
      0,0.55,0.41,w,0.42,0.03);                          /* table skirt */
    var i2;
    for(i2=0;i2<7;i2++){ /* goods piles: folded cloth / boxes / cans */
      var gx=-w/2+0.3+i2*(w-0.6)/6;
      if(R.chance(0.55))for(var k=0;k<3;k++)
        B.box(R.pick(clothPal(o.year)),gx+R.range(-0.03,0.03),
          0.85+k*0.1,R.range(-0.16,0.16),0.36,0.09,0.3,R.range(-0.12,0.12));
      else B.box(R.pick(GOODS),gx,0.94,R.range(-0.14,0.14),0.3,0.3,0.26,
        R.range(-0.15,0.15));
    }
    crate(B,-w/2+0.35,0,0.55,0.6,0.15);
    crate(B,w/2-0.35,0,0.55,0.6,-0.1);
    B.sign(o.text||'SALE',0,1.28,-0.3,0.85,0.36,0,'#f4ecd8','#8a3430');
    B.tube(C.woodD,[-0.35,0.79,-0.3],[-0.35,1.12,-0.3],0.016,5);
    B.tube(C.woodD,[0.35,0.79,-0.3],[0.35,1.12,-0.3],0.016,5);
  }
  var g=grp('sale-table',o,'own ground centre');
  g.userData.variant=variant;return finish(g,B);
}

/* ---------- holiday dressing (wreaths / garland, era lights) ---------- */
function bulbColor(R,year){
  if(year<1905)return null;                    /* no electric strings */
  if(year<1950)return R.pick([0xffd88a,0xffc86a]);       /* incandescent warm */
  if(year<1995)return R.pick([0xc43a2e,0x3a9a4a,0x3a6ac4,0xe8b84a,0xd86a9a]);
  return R.pick([0xfff2d8,0xffd88a,0xc43a2e,0x3a9a4a]);  /* LED-era mix */
}
function wreath(B,R,x,y,z,r,year){
  B.torus(C.leafD,x,y,z,r,r*0.34);
  B.torus(C.leaf,x,y,z+0.03,r*0.92,r*0.26);
  var i,n=Math.round(r*28);
  for(i=0;i<n;i++){var a=i/n*Math.PI*2;
    if(i%2===0)B.sph(i%3?C.leaf:C.leafD,x+Math.cos(a)*r,y+Math.sin(a)*r,
      z+0.06+R.range(-0.02,0.04),r*0.2,0.85,{seg:7,rings:4});
    if(i%4===0)B.sph(0xb83a3a,x+Math.cos(a)*(r+0.03),
      y+Math.sin(a)*(r+0.03),z+0.1,0.032,1,{seg:6,rings:4}); /* berries */
    var bc=bulbColor(R,year);
    if(bc&&i%3===0)B.sph(bc,x+Math.cos(a)*r,y+Math.sin(a)*r,z+0.12,
      year<1950?0.035:0.028,1.25,{e:bc,seg:6,rings:4});
  }
  /* bow at bottom */
  var by=y-r-0.02;
  B.box(0x9a2e34,x-0.11,by,z+0.09,0.2,0.11,0.05,0,0,0.55);
  B.box(0x9a2e34,x+0.11,by,z+0.09,0.2,0.11,0.05,0,0,-0.55);
  B.sph(0x7e242a,x,by,z+0.1,0.055,0.9);
  B.box(0x9a2e34,x-0.06,by-0.16,z+0.08,0.09,0.26,0.04,0,0,0.22);
  B.box(0x9a2e34,x+0.06,by-0.16,z+0.08,0.09,0.26,0.04,0,0,-0.22);
}
function garlandSwag(B,R,x0,x1,yTop,z,sag,year){
  var steps=18,i,prev=null;
  for(i=0;i<=steps;i++){
    var t=i/steps,x=x0+(x1-x0)*t,
        y=yTop-Math.sin(t*Math.PI)*sag;
    var p=[x,y,z+Math.sin(t*Math.PI)*0.06];
    if(prev)B.tube(C.leafD,prev,p,0.055,6);
    if(i%3===0)B.sph(i%4?C.leaf:C.leafD,x,y+0.02,p[2]+0.03,0.085,0.85,{seg:7,rings:4});
    if(i%5===2)B.sph(0xb83a3a,x,y-0.05,p[2]+0.07,0.032,1,{seg:6,rings:4});
    var bc=bulbColor(R,year);
    if(bc&&i%2===1)B.sph(bc,x,y-0.07,p[2]+0.06,year<1950?0.038:0.03,1.3,
      {e:bc,seg:6,rings:4});
    if(year>=1950&&year<1990&&i%3===0) /* tinsel flecks */
      B.sph(C.chrome,x,y+0.06,p[2]+0.08,0.028,0.7,{seg:6,rings:4});
    prev=p;
  }
}
function holidayDressing(o){
  /* Anchor facade bay centre ground. Garland swags across the bay
     above the glass, wreath(s) on the glass (z proud of the opaque
     storefront glass plane). Era: evergreen+bow only pre-1905, warm
     incandescent 1905-49, coloured bulbs + tinsel 1950-89, LED mix
     1990+. Caller decides season — this is Christmas dressing. */
  o=optsOf(o);var R=rng(o.seed||'holiday'),B=new Batch();
  var w=o.width||4.4,z=o.z!=null?o.z:0.2,topY=o.topY!=null?o.topY:2.72;
  var variant=o.variant||'full';
  if(variant!=='wreath'){
    var swags=w>3.4?2:1,i;
    for(i=0;i<swags;i++)
      garlandSwag(B,R,-w/2+i*w/swags,-w/2+(i+1)*w/swags,topY,z,0.42,o.year);
    [-w/2,0,w/2].slice(0,swags+1).forEach(function(bx){
      B.sph(0x9a2e34,bx,topY+0.02,z+0.06,0.07,0.9);});   /* swag bows */
  }
  if(variant!=='garland'){
    if(w>3.4){wreath(B,R,-w/4,1.72,z,0.42,o.year);
              wreath(B,R,w/4,1.72,z,0.42,o.year);}
    else wreath(B,R,0,1.72,z,0.46,o.year);
  }
  if(o.year>=1930&&variant==='full'){ /* small lit tree in the window */
    var tx=w/2-0.55;
    B.cyl(C.terra,tx,0.68,0.42,0.2,0.15,0.26,10);
    B.cyl(C.woodD,tx,0.92,0.42,0.035,0.05,0.3,7);
    for(var lvl=0;lvl<3;lvl++)
      B.cyl(lvl%2?C.leaf:C.leafD,tx,1.18+lvl*0.34,0.42,
        0.1,0.42-lvl*0.11,0.52,11);
    for(var i2=0;i2<12;i2++){var a=R.range(0,Math.PI*2),
        yy=R.range(1.05,2.0),rr=0.4-(yy-1.0)*0.3;
      var bc2=bulbColor(R,o.year)||0xb83a3a;
      B.sph(bc2,tx+Math.cos(a)*rr,yy,0.42+Math.abs(Math.sin(a))*rr,
        0.032,1.2,{e:bc2,seg:6,rings:4});}
    B.sph(0xe8c84a,tx,2.18,0.42,0.06,1.4,{e:0xaa8822});  /* star/top */
  }
  var g=grp('holiday-dressing',o,'facade bay centre, ground');
  g.userData.variant=variant;g.userData.season='christmas';
  return finish(g,B);
}

/* ---------- neon sign tubes (plain-text generic) ---------- */
/* Single-stroke tube letterforms, x 0..0.7, y 0..1. Original simple
   geometry — bent-tube look without copying any sign's lettering. */
var NEON_FONT={
A:[[[0,0],[.35,1],[.7,0]],[[.15,.36],[.55,.36]]],
B:[[[0,0],[0,1],[.4,1],[.56,.84],[.56,.68],[.4,.54],[0,.54]],
   [[.4,.54],[.6,.38],[.6,.16],[.42,0],[0,0]]],
C:[[[.64,.84],[.42,1],[.16,.9],[0,.62],[0,.38],[.16,.1],[.42,0],[.64,.16]]],
D:[[[0,0],[0,1],[.36,1],[.64,.74],[.64,.26],[.36,0],[0,0]]],
E:[[[.64,1],[0,1],[0,0],[.64,0]],[[0,.52],[.5,.52]]],
F:[[[.64,1],[0,1],[0,0]],[[0,.52],[.48,.52]]],
G:[[[.64,.84],[.42,1],[.16,.9],[0,.62],[0,.38],[.16,.1],[.44,0],
    [.66,.14],[.66,.42],[.4,.42]]],
H:[[[0,0],[0,1]],[[.68,0],[.68,1]],[[0,.5],[.68,.5]]],
I:[[[.34,0],[.34,1]],[[.08,1],[.6,1]],[[.08,0],[.6,0]]],
J:[[[.62,1],[.62,.2],[.44,0],[.14,0],[0,.18]]],
K:[[[0,0],[0,1]],[[.64,1],[0,.44]],[[.18,.6],[.66,0]]],
L:[[[0,1],[0,0],[.62,0]]],
M:[[[0,0],[0,1],[.35,.42],[.7,1],[.7,0]]],
N:[[[0,0],[0,1],[.68,0],[.68,1]]],
O:[[[.18,0],[0,.2],[0,.8],[.18,1],[.52,1],[.7,.8],[.7,.2],[.52,0],[.18,0]]],
P:[[[0,0],[0,1],[.44,1],[.62,.82],[.62,.62],[.44,.46],[0,.46]]],
Q:[[[.18,0],[0,.2],[0,.8],[.18,1],[.52,1],[.7,.8],[.7,.2],[.52,0],[.18,0]],
   [[.42,.24],[.72,-.06]]],
R:[[[0,0],[0,1],[.44,1],[.62,.82],[.62,.62],[.44,.46],[0,.46]],
   [[.34,.46],[.66,0]]],
S:[[[.62,.86],[.4,1],[.14,.9],[.06,.7],[.2,.54],[.5,.44],[.64,.28],
    [.54,.08],[.28,0],[.06,.12]]],
T:[[[.35,0],[.35,1]],[[0,1],[.7,1]]],
U:[[[0,1],[0,.22],[.18,0],[.52,0],[.7,.22],[.7,1]]],
V:[[[0,1],[.35,0],[.7,1]]],
W:[[[0,1],[.16,0],[.35,.58],[.54,0],[.7,1]]],
X:[[[0,0],[.68,1]],[[0,1],[.68,0]]],
Y:[[[0,1],[.35,.52],[.7,1]],[[.35,.52],[.35,0]]],
Z:[[[0,1],[.68,1],[0,0],[.68,0]]],
'0':[[[.18,0],[0,.2],[0,.8],[.18,1],[.52,1],[.7,.8],[.7,.2],[.52,0],[.18,0]]],
'1':[[[.18,.82],[.4,1],[.4,0]],[[.14,0],[.64,0]]],
'2':[[[.08,.84],[.3,1],[.56,.92],[.62,.66],[0,0],[.66,0]]],
'3':[[[.08,.88],[.34,1],[.58,.86],[.5,.56],[.26,.5]],[[.26,.5],[.54,.44],
     [.6,.16],[.36,0],[.08,.1]]],
'4':[[[.48,0],[.48,1],[0,.34],[.7,.34]]],
'5':[[[.62,1],[.08,1],[.06,.56],[.44,.6],[.64,.42],[.56,.12],[.28,0],[.06,.1]]],
'6':[[[.58,.9],[.3,1],[.08,.66],[.04,.26],[.22,0],[.5,0],[.66,.2],
     [.58,.46],[.3,.52],[.06,.38]]],
'7':[[[0,1],[.68,1],[.34,0]]],
'8':[[[.2,.54],[.06,.72],[.16,.96],[.52,.96],[.64,.72],[.5,.54],[.2,.54],
     [.04,.28],[.18,0],[.52,0],[.66,.28],[.5,.54]]],
'9':[[[.12,.1],[.4,0],[.62,.34],[.66,.74],[.48,1],[.2,1],[.04,.8],
     [.12,.54],[.4,.48],[.64,.62]]],
'&':[[[.6,.08],[.2,.5],[.14,.78],[.3,1],[.5,.9],[.42,.62],[.08,.3],
     [.14,.06],[.4,0],[.68,.3]]],
"'":[[[.34,1],[.3,.78]]],'-':[[[.08,.5],[.56,.5]]],
'.':[[[.3,.02],[.36,.02]]],'+':[[[.34,.14],[.34,.86]],[[.06,.5],[.62,.5]]],
'!':[[[.34,1],[.34,.26]],[[.34,.04],[.36,.04]]],
'/':[[[.08,0],[.6,1]]],' ':[]
};
function neonSign(o){
  /* Anchor facade bay centre ground; tubes centred at (0, o.y||2.0,
     o.z||0.24) facing +Z, or blade-style perpendicular with
     {blade:true} (tubes in the YZ plane at x=o.x||0, readable from
     along the sidewalk — matches storefronts.js blade signs).
     Era honesty: neon reached US storefronts in the 1920s (first US
     signs 1923; small-city adoption later), peak 1930s-50s, decline
     from the 1960s. Before 1925 this returns an empty group with
     userData.absent=true rather than an anachronism. Colour: red/
     orange neon gas early; argon blues/greens from the 1930s. */
  o=optsOf(o);var R=rng(o.seed||'neon'),B=new Batch();
  var g=grp('neon-sign',o,'facade bay centre, ground; tubes at opts.y/z');
  var text=String(o.text||R.pick(['OPEN','CAFE','DRUGS','EAT','HOTEL',
    'BARBER','GIFTS','BOOKS'])).toUpperCase().slice(0,18);
  g.userData.text=text;
  if(o.year<1925){g.userData.absent=true;
    g.userData.absentReason='neon not yet on US storefronts (1923 first, small-city later)';
    return finish(g,B);}
  var palette=o.year<1932?[0xff4a3a,0xff7a2e]:
    o.year<1970?[0xff4a3a,0x3ac8e8,0x4ae88a,0xff7ad8,0xffb83a]:
    [0xff4a3a,0x3ac8e8,0xff7ad8,0xfff2d8,0x4ae88a];
  var color=o.color||R.pick(palette);
  var size=o.height||0.44,charW=0.86*size;
  var textW=text.length*charW-0.16*size;
  if(o.width&&textW>o.width){size*=o.width/textW;textW=o.width;charW=0.86*size;}
  var cy=o.y!=null?o.y:2.0,cz=o.z!=null?o.z:0.24,blade=!!o.blade;
  var bx=o.x||0;
  if(o.backing!==false){ /* dark cabinet / window backing panel */
    if(blade)B.box(0x1c2226,bx,cy,cz+textW/2-0.1,0.07,size+0.34,textW+0.34);
    else B.box(0x1c2226,0,cy,cz-0.07,textW+0.34,size+0.34,0.06);
  }
  var r=Math.max(0.013,size*0.038);
  for(var ci=0;ci<text.length;ci++){
    var strokes=NEON_FONT[text[ci]]||NEON_FONT[' '];
    var ox=-textW/2+ci*charW,oy=cy-size/2;
    strokes.forEach(function(stroke){
      for(var pi=0;pi<stroke.length-1;pi++){
        var a=stroke[pi],b=stroke[pi+1];
        var p1,p2;
        if(blade){
          p1=[bx,oy+a[1]*size,cz+textW/2-(ox+a[0]*size)-0.1];
          p2=[bx,oy+b[1]*size,cz+textW/2-(ox+b[0]*size)-0.1];
          p1[0]+=0.055;p2[0]+=0.055;
        }else{
          p1=[ox+a[0]*size,oy+a[1]*size,cz];
          p2=[ox+b[0]*size,oy+b[1]*size,cz];
        }
        B.tube(color,p1,p2,r*2.1,6,{basic:true,alpha:0.16}); /* glow halo */
        B.tube(color,p1,p2,r,6,{basic:true});                /* tube */
      }
      stroke.forEach(function(pt){ /* rounded joints */
        var p=blade?[bx+0.055,oy+pt[1]*size,cz+textW/2-(ox+pt[0]*size)-0.1]
                   :[ox+pt[0]*size,oy+pt[1]*size,cz];
        B.sph(color,p[0],p[1],p[2],r,1,{basic:true});
      });
    });
  }
  if(blade){ /* support arms back to facade */
    B.tube(C.iron,[bx,cy+size/2+0.24,0.05],[bx,cy+size/2+0.24,cz+textW-0.1],0.025,6);
    B.tube(C.iron,[bx,cy-size/2-0.24,0.05],[bx,cy-size/2-0.24,cz+textW-0.1],0.025,6);
  }
  g.userData.color=color;g.userData.blade=blade;
  return finish(g,B);
}

/* ---------- trade mapping + dispatcher ---------- */
var builders={
  windowGeneral:windowGeneral,
  windowClothing:windowClothing,
  windowHardware:windowHardware,
  windowGrocery:windowGrocery,
  windowPharmacy:windowPharmacy,
  windowJewelry:windowJewelry,
  windowFurniture:windowFurniture,
  aFrameSign:aFrameSign,
  planter:planter,
  bench:bench,
  awningValance:awningValance,
  hangingBasket:hangingBasket,
  newspaperRack:newspaperRack,
  saleTable:saleTable,
  holidayDressing:holidayDressing,
  neonSign:neonSign
};
/* storefronts.js TRADES strings (and plain keys) -> window set.
   Food trades reuse the grocery set (crates/jars/scale read as cafe/
   bakery/meats window goods at diorama scale); small-goods trades
   reuse general. Estimated dressing, never a tenant claim. */
var TRADE_SETS={
  'general':'windowGeneral','dry goods':'windowGeneral',
  'department store':'windowGeneral','five and dime':'windowGeneral',
  'books':'windowGeneral','tobacco':'windowGeneral',
  'confectionery':'windowGeneral','barber':'windowGeneral',
  'hotel':'windowGeneral','bank':'windowGeneral','offices':'windowGeneral',
  'theatre':'windowGeneral','garage':'windowHardware',
  'clothing':'windowClothing','hats':'windowClothing',
  'millinery':'windowClothing','shoes':'windowClothing',
  'hardware':'windowHardware','wholesale':'windowHardware',
  'grocery':'windowGrocery','grocer':'windowGrocery','meats':'windowGrocery',
  'cafe':'windowGrocery','restaurant':'windowGrocery','bakery':'windowGrocery',
  'pharmacy':'windowPharmacy','drugs':'windowPharmacy',
  'jewelry':'windowJewelry','jeweler':'windowJewelry','jeweller':'windowJewelry',
  'furniture':'windowFurniture'
};
function forTrade(trade,year,opts){
  opts=opts||{};opts.year=year||opts.year||2026;
  if(opts.seed==null)opts.seed='trade:'+String(trade||'general');
  var key=String(trade||'general').toLowerCase().trim();
  var set=TRADE_SETS[key]||'windowGeneral';
  var win=builders[set](opts);
  if(!opts.full){win.userData.trade=key;win.userData.set=set;return win;}
  /* full dressing: window set + seeded sidewalk companions, placed
     in bay-local coordinates (sidewalk z>0.9, clear of the door bay
     centre). Probabilities are era-gated: neon 1925+, hanging
     baskets mostly revitalisation era, A-frames/sale tables common
     early + modern cafe era, sparse mid-century. */
  var R=rng(String(opts.seed)+'|full'),g=grp('for-trade-full',opts,
    'facade bay centre, ground');
  g.add(win);
  var w=opts.width||4.4,y=opts.year,added=['window'];
  function place(child,x,yy,z,ry){
    child.position.set(x,yy||0,z);if(ry)child.rotation.y=ry;g.add(child);}
  var sub=function(extra,more){var o={year:y,
      seed:String(opts.seed)+'|'+extra};
    if(more)for(var k in more)o[k]=more[k];return o;};
  if(R.chance(y<1940?0.55:y<1990?0.25:0.6)){
    place(aFrameSign(sub('aframe')),-w/2+0.55,0,1.55,R.range(-0.3,0.3));
    added.push('aFrameSign');}
  if(R.chance(0.5)){
    place(planter(sub('planter')),w/2-0.8,0,1.25,R.range(-0.1,0.1));
    added.push('planter');}
  if(R.chance(y<1960?0.3:0.18)){
    place(saleTable(sub('sale')),w/4,0,1.7,R.range(-0.12,0.12));
    added.push('saleTable');}
  if(R.chance(y>=1970?0.45:0.12)){
    place(hangingBasket(sub('basket')),-w/2+0.3,3.15,0.05);
    added.push('hangingBasket');}
  if(y>=1925&&R.chance(y<1970?0.5:0.22)){
    var neonText={cafe:'CAFE',restaurant:'EAT',drugs:'DRUGS',
      pharmacy:'DRUGS',hotel:'HOTEL',barber:'BARBER',theatre:'THEATRE'}[key]
      ||'OPEN';
    place(neonSign(sub('neon',{text:neonText,width:w*0.8})),0,0,0);
    added.push('neonSign');}
  if(opts.holiday){
    place(holidayDressing(sub('holiday')),0,0,0);added.push('holidayDressing');}
  var tris=0;g.traverse(function(m){
    if(m.userData&&m.userData.triCount)tris+=m.userData.triCount;});
  g.userData.triCount=tris;g.userData.trade=key;g.userData.set=set;
  g.userData.pieces=added;
  return g;
}
function dispose(group){
  if(!group||!group.traverse)return;
  group.traverse(function(m){
    if(m.geometry&&m.geometry.dispose)m.geometry.dispose();
    if(m.material){if(m.material.map&&m.material.map.dispose)
      m.material.map.dispose();
      if(m.material.dispose)m.material.dispose();}
  });
}

var api={builders:builders,forTrade:forTrade,TRADE_SETS:TRADE_SETS,
  eraBand:eraBand,rng:rng,rand:rand,hash32:hash32,dispose:dispose};
global.PHTMDressing=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
