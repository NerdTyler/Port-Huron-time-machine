/* Port Huron Time Machine — Trump rally, McMorran Place, 25 Oct 2026.
 * the maintainer 2026-12-25: "i want trump to show up in 2026 like he did in
 * real life". Documented (research-trump-port-huron-2026.md):
 * midterm rally at McMorran Place Arena, doors 11:30, remarks 3pm,
 * first sitting-president visit to Port Huron/St. Clair County,
 * arena+overflow full, Rogers/James on stage, Nicki Minaj surprise,
 * podium "MAKE AMERICA GREAT AGAIN! PORT HURON, MICHIGAN",
 * 30-40 protesters downtown. Crowd figures conflict in sources.
 * Scene = rally day only, era year 2026 only. Motorcade/barrier/
 * crowd placement estimated dressing; plain-text signs, no seal or
 * logo artwork copied, figure generic (dark suit, red tie). */
(function(global){
'use strict';
var EVENT={name:'Trump rally at McMorran Place',date:'2026-10-25',
 year:2026,venue:'McMorran Place Arena, 701 McMorran Blvd',
 x:2020,z:2360,confidence:'documented',
 note:'First sitting-president visit to Port Huron (Times Herald/Free Press). '+
  'Crowd estimates conflict: ~3,000 arena (Free Press), ~6,000 arena+overflow, '+
  '~20,000 downtown claimed (city manager). Placement estimated.'};
function mat(c,e){return new THREE.MeshLambertMaterial({color:c,emissive:e||0});}
function box(g,c,x,y,z,w,h,d,ry){var m=new THREE.Mesh(
 new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);
 if(ry)m.rotation.y=ry;g.add(m);return m;}
function cyl(g,c,x,y,z,r,h,seg){var m=new THREE.Mesh(
 new THREE.CylinderGeometry(r,r,h,seg||10),mat(c));
 m.position.set(x,y,z);g.add(m);return m;}
function sign(g,text,x,y,z,w,h,ry,fg,bg){
 var cv=document.createElement('canvas');cv.width=1024;cv.height=128;
 var q=cv.getContext('2d');q.fillStyle=bg||'#1b2a4a';q.fillRect(0,0,1024,128);
 q.fillStyle=fg||'#ffffff';q.textAlign='center';q.textBaseline='middle';
 var fs=64;q.font='bold '+fs+'px Arial, sans-serif';
 while(q.measureText(text).width>980&&fs>16){fs-=4;
  q.font='bold '+fs+'px Arial, sans-serif';}
 q.fillText(text,512,66);
 var tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
 var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),
  new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));
 m.position.set(x,y,z);if(ry)m.rotation.y=ry;g.add(m);return m;}
function person(g,x,z,ry,suit,skin,hair,tie,scale){
 var s=scale||1,p=new THREE.Group();p.position.set(x,0,z);p.rotation.y=ry||0;
 box(p,suit,0,0.95*s,0,0.42*s,0.95*s,0.24*s);          /* torso/legs */
 box(p,suit,-0.11*s,0.32*s,0,0.15*s,0.65*s,0.17*s);
 box(p,suit,0.11*s,0.32*s,0,0.15*s,0.65*s,0.17*s);
 box(p,0xf2f2f2,0,1.28*s,0.13*s,0.2*s,0.42*s,0.02);    /* shirt */
 if(tie)box(p,tie,0,1.22*s,0.15*s,0.07*s,0.5*s,0.02);
 var head=new THREE.Mesh(new THREE.SphereGeometry(0.14*s,10,8),mat(skin));
 head.position.set(0,1.62*s,0);p.add(head);
 box(p,hair,0,1.74*s,-0.02,0.27*s,0.1*s,0.27*s);        /* hair */
 box(p,suit,-0.3*s,1.05*s,0,0.11*s,0.62*s,0.13*s);
 box(p,suit,0.3*s,1.05*s,0,0.11*s,0.62*s,0.13*s);
 g.add(p);return p;}
function suv(g,x,z,ry){
 var v=new THREE.Group();v.position.set(x,0,z);v.rotation.y=ry||0;
 box(v,0x111318,0,0.75,0,1.9,0.85,5.2);
 box(v,0x1a1e26,0,1.35,-0.2,1.75,0.55,3.4);
 box(v,0x8fb6c9,0,1.38,1.55,1.6,0.45,0.06);
 [[-0.85,1.7],[0.85,1.7],[-0.85,-1.7],[0.85,-1.7]].forEach(function(w){
  var t=cyl(v,0x0a0a0a,w[0],0.38,w[1],0.38,0.25,12);t.rotation.z=Math.PI/2;});
 box(v,0xcc2222,-0.6,0.8,-2.62,0.35,0.15,0.04);
 box(v,0xcc2222,0.6,0.8,-2.62,0.35,0.15,0.04);
 g.add(v);return v;}
function flag(g,x,z,ry,kind){
 cyl(g,0x9aa0a6,x,4.5,z,0.05,9,8);
 var f=new THREE.Group();f.position.set(x,8.2,z);f.rotation.y=ry||0;
 if(kind==='us'){for(var i=0;i<7;i++)
   box(f,i%2?0xffffff:0xb22234,1.1,0.55-i*0.17,0,2.2,0.17,0.02);
  box(f,0x3c3b6e,0.55,0.28,0.015,1.1,0.62,0.02);}
 else{box(f,0x0b2a5b,1.1,0,0,2.2,1.15,0.02);
  box(f,0xd8b25a,1.1,0,0.015,0.5,0.5,0.02);}
 g.add(f);}
function crowd(g,cx,cz,cols,rows,dx,dz,faceRy,seed){
 var colsPal=[0x2a3a5e,0x6e2a2a,0x3a3a3a,0x5e4a2a,0x2a5e46,0x7a7a8a,
  0x8a2a3a,0x24304a,0xb0a090,0x4a2a5e];
 var skins=[0xe8c39a,0xc98d5e,0x8a5a3a,0xf0d0b0,0x6e4530];
 var s=seed||7;function rnd(){s=(s*1664525+1013904223)>>>0;return s/4294967296;}
 var n=0;
 for(var r=0;r<rows;r++)for(var c=0;c<cols;c++){
  if(rnd()<0.12)continue;
  person(g,cx+(c-cols/2)*dx+(rnd()-0.5)*0.5,
   cz+(r-rows/2)*dz+(rnd()-0.5)*0.5,
   faceRy+(rnd()-0.5)*0.5,colsPal[(rnd()*colsPal.length)|0],
   skins[(rnd()*skins.length)|0],0x3a2c1c,null,0.92+rnd()*0.14);n++;}
 return n;}
function build(year){
 if(year!==2026)return null;
 var g=new THREE.Group();g.name='trump-rally-2026';
 /* plaza stage in front of McMorran (rally itself inside arena;
    exterior = arrival/crowd scene, labelled in exhibit label) */
 box(g,0x2a2e36,0,0.5,-14,22,1,8);
 box(g,0x1b2a4a,0,3.4,-18.2,22,5.8,0.3);
 sign(g,'MAKE AMERICA GREAT AGAIN!',0,5.2,-18.0,18,1.6,0);
 sign(g,'PORT HURON, MICHIGAN',0,3.6,-18.0,14,1.2,0,'#ffd98a');
 flag(g,-9,-17,0,'us');flag(g,9,-17,0,'mi');
 /* podium + Trump figure (generic, documented podium text) */
 box(g,0x24304a,0,1.75,-13.2,0.9,1.5,0.6);
 sign(g,'PORT HURON',0,1.9,-12.88,0.85,0.35,0,'#ffffff','#7a1f1f');
 person(g,0,-14.1,0,0x1c2436,0xe8b98a,0xd8c26a,0xc0272d,1.06)
  .position.y=1.0;
 /* stage guests (documented: Rogers, James) generic suits */
 person(g,-3.2,-14.4,0,0x2a2e36,0xe8c39a,0x555555,0x2a4a8a).position.y=1.0;
 person(g,3.2,-14.4,0,0x24304a,0x8a5a3a,0x1a1a1a,0xc0272d).position.y=1.0;
 /* security generic dark suits flanking stage */
 [-6,-4.5,4.5,6].forEach(function(x){
  person(g,x,-11.5,0,0x14161c,0xe8c39a,0x222222,null);});
 /* crowd facing stage + queue lines toward arena doors */
 var n=crowd(g,0,2,26,10,1.15,1.15,Math.PI,20261025);
 n+=crowd(g,-20,10,4,16,1.1,1.3,Math.PI,777);
 n+=crowd(g,20,10,4,16,1.1,1.3,Math.PI,888);
 /* barriers */
 for(var bx=-16;bx<=16;bx+=4){
  box(g,0xb8bcc2,bx,0.55,-9.5,3.8,0.08,0.08);
  box(g,0x8a8e94,bx-1.8,0.3,-9.5,0.08,0.6,0.08);
  box(g,0x8a8e94,bx+1.8,0.3,-9.5,0.08,0.6,0.08);}
 /* motorcade: black SUVs along street south of plaza */
 for(var i=0;i<5;i++)suv(g,-24+i*12,30,Math.PI/2);
 /* small protest group (documented 30-40 downtown), plain signs */
 var pn=crowd(g,34,16,6,3,1.2,1.2,-Math.PI/2,4242);
 sign(g,'PROTEST',34,2.6,13.5,4,0.8,-Math.PI/2,'#222222','#f2ead8');
 sign(g,'RALLY · OCT 25 2026',0,7.6,-18.0,12,1.0,0,'#ffffff','#7a1f1f');
 g.userData={event:EVENT,crowdFigures:n,protestFigures:pn,
  confidence:'documented event; placement estimated'};
 return g;}
global.PHTMTrumpRally={build:build,event:EVENT,
 placement:[EVENT]};
})(window);
