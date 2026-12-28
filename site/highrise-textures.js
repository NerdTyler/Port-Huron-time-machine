/* Port Huron Time Machine — highrise unique textures.
 * the maintainer 2026-12-25 15:10 EST: "give the highrise buildings their
 * own textures based on real life pictures"
 * Research: ../research-highrise-textures.md — written descriptions
 * of real-life pictures / operator / Wikipedia / SAH sources only.
 * No photo downloaded, traced, or shipped; every texture below is
 * original procedural canvas work. Colours with no written source
 * are labelled estimated in research and await the maintainer visual QA.
 * Named towers get their own style + plain-text signage + documented
 * floor-count height (bake heights badly understate several Sarnia
 * slabs: Kenwick bakes at 3.2 m). Generic tall stock (>=15 m,
 * allowlisted kinds) gets seeded variant skins. Era law: known-year
 * absent before built; unknown-year ghost in past eras, solid 2026.
 * Already-textured tall masses audited, NOT duplicated here:
 * McMorran tower/clock + courthouse + SC4 (heroes/public-buildings),
 * McLaren + Bluewater Health + Lake Huron (hospitals.js). */
(function(){
'use strict';
/* name, addr, x, z (footprint centroid target, local m), floors,
   year built (0=unknown), style, sign eras [[from,text]...], conf */
var TOWERS=[
 ['Kenwick Place','160 George St, Sarnia',3624,2783,18,1979,'kenwick',[[1979,'THE KENWICK']],'documented floors/shape; colour estimated'],
 ['Seaway Centre','155 Front St N, Sarnia',3380,3047,16,1979,'seaway',[[1979,'SEAWAY CENTRE']],'documented; beige, angled balconies'],
 ['Water\u2019s Edge','392 Front St N, Sarnia',3678,2299,15,2010,'tricar-glass',[[2010,'WATER\u2019S EDGE']],'documented floors; colour estimated'],
 ['The Bayfront','275 Front St N, Sarnia',3493,2635,15,2022,'tricar-glassrail',[[2022,'THE BAYFRONT']],'documented glass-railed balconies'],
 ['First Sarnia Place','201 Front St N, Sarnia',3384,2917,14,1978,'concrete-grid',[[1978,'POLYSAR'],[2006,'FIRST SARNIA PLACE']],'documented concrete grid, enclosed balconies'],
 ['Harbour Front','350 Front St N, Sarnia',3643,2408,14,2005,'tricar-stucco',[[2005,'HARBOUR FRONT']],'documented concrete/stucco'],
 ['Centennial Park Place','131 Maxwell St, Sarnia',3701,2150,13,1973,'slab70-beige',[[1973,'CENTENNIAL PARK PLACE']],'documented year/floors; colour estimated'],
 ['10 Derby Lane','10 Derby Ln, Sarnia',3619,2506,12,1972,'slab-brick',[[1972,'10 DERBY LANE']],'documented brick; year conflict flagged'],
 ['11 Derby Lane','11 Derby Ln, Sarnia',3589,2583,11,0,'slab70-grey',[[0,'11 DERBY LANE']],'estimated; not assumed twin of 10 Derby'],
 ['Marina Park Place I','1275 Sandy Ln, Sarnia',3244,-226,12,0,'slab-drewlo-a',[[0,'MARINA PARK PLACE']],'documented floors; year/colour estimated'],
 ['Marina Park Place II','1285 Sandy Ln, Sarnia',3267,-312,12,0,'slab-drewlo-b',[[0,'MARINA PARK PLACE']],'documented floors; year/colour estimated'],
 ['Marina Park Place III','1295 Sandy Ln, Sarnia',3227,-409,12,2003,'slab-drewlo-c',[[2003,'MARINA PARK PLACE']],'documented 2003'],
 ['Northgate Towers','340 Willowdale Cres, Sarnia',4714,1454,12,0,'slab-drewlo-b',[[0,'NORTHGATE TOWERS']],'documented floors; estimated rest'],
 ['Northgate Manor','345 Willowdale Cres, Sarnia',4649,1441,11,0,'slab-drewlo-a',[[0,'NORTHGATE MANOR']],'documented floors; estimated rest'],
 ['Royal Oak Towers','501 Errol Rd W, Sarnia',4587,959,11,0,'slab70-tan',[[0,'ROYAL OAK TOWERS']],'documented floors; estimated rest'],
 ['Fairway Towers','495 Errol Rd W, Sarnia',4520,1017,10,1967,'slab60',[[1967,'FAIRWAY TOWERS']],'documented 1967, private balconies'],
 ['Bayview Towers','161 Nelson St, Sarnia',3779,1919,10,1977,'slab70-beige',[[1977,'BAYVIEW TOWERS']],'documented 1977'],
 ['Nottingham Towers','56 Finch Dr, Sarnia',7866,3274,9,1978,'slab70-brick',[[1978,'NOTTINGHAM TOWERS']],'documented 1978; floor conflict flagged'],
 ['The Sandpiper','175 Wellington St, Sarnia',3559,3466,10,0,'slab70-grey',[[0,'THE SANDPIPER']],'documented floors; estimated rest'],
 ['Pontiac Court','1270 Pontiac Crt, Sarnia',7342,1652,10,0,'slab70-tan',[[0,'PONTIAC COURT']],'documented floors; estimated rest'],
 ['Cargill Sarnia Grain Terminal','101 Exmouth St, Sarnia',3099,1726,9,1927,'silo',[[1988,'CARGILL']],'documented concrete silos; sign modern only'],
 ['Grandview Towers','1016 7th St, Port Huron',1873,2991,7,1977,'senior-slab',[[1977,'GRANDVIEW TOWERS']],'documented 1977 senior slab; colour estimated'],
 ['Bluewater View Condos','201 Beers St, Port Huron',2300,2038,8,2021,'condo-modern',[[2021,'BLUEWATER VIEW']],'documented 8 floors; cladding estimated'],
 ['Harrington Inn','1026 Military St, Port Huron',2109,3022,5,1896,'harrington',[[1896,'HARRINGTON']],'documented red-brick Romanesque'],
 ['Holiday Inn Express Point Edward','Venetian Blvd, Point Edward',3417,1287,6,2019,'hotel-modern',[[2019,'Holiday Inn Express']],'documented 2019, 6 floors'],
 ['Best Western Guildwood Inn','1400 Venetian Blvd, Point Edward',3430,1386,5,0,'hotel-brick',[[0,'GUILDWOOD INN']],'estimated floors/colour']
].map(function(t){return{name:t[0],addr:t[1],x:t[2],z:t[3],floors:t[4],
 year:t[5],style:t[6],signs:t[7],conf:t[8]};});
var AUDITED=['McMorran/Emma McMorran Tower (heroes/public-buildings)',
 'St. Clair County Courthouse (public-buildings, pre/post-1982 phases)',
 'SC4 Main + Fieldhouse tower (public-buildings/heroes; same tower as McMorran)',
 'McLaren Port Huron North/South + Karmanos (hospitals.js)',
 'Bluewater Health Norman Building (hospitals.js)',
 'Lake Huron Medical Center (hospitals.js)',
 'Federal Building + Ladies of the Maccabees (heroes/public-buildings)'];
/* style recipes: base, trim, glass, balcony type, window rhythm */
var STYLES={
 'kenwick':       {base:'#cbb59a',trim:'#8a7a63',glass:'#33424e',balc:'curve',win:'wide'},
 'seaway':        {base:'#c9b48f',trim:'#7d6c52',glass:'#2f3f4a',balc:'angled',win:'wide'},
 'tricar-glass':  {base:'#b9b4aa',trim:'#5d6a72',glass:'#4a7186',balc:'glass',win:'tall'},
 'tricar-glassrail':{base:'#c4bcb0',trim:'#66727a',glass:'#527a8e',balc:'glass',win:'tall'},
 'concrete-grid': {base:'#cfc8b8',trim:'#9a927f',glass:'#26333d',balc:'enclosed',win:'tall'},
 'tricar-stucco': {base:'#c8bfae',trim:'#7a7264',glass:'#3d5a6a',balc:'rail',win:'tall'},
 'slab70-beige':  {base:'#c2ab8a',trim:'#857257',glass:'#31414d',balc:'solid',win:'punched'},
 'slab70-grey':   {base:'#a9a49b',trim:'#6f6a61',glass:'#2e3d47',balc:'solid',win:'punched'},
 'slab70-tan':    {base:'#bfa07e',trim:'#7d6750',glass:'#33424e',balc:'rail',win:'punched'},
 'slab70-brick':  {base:'#96604c',trim:'#6b4636',glass:'#2f3f4a',balc:'solid',win:'punched',brick:1},
 'slab-brick':    {base:'#8f5a44',trim:'#66402f',glass:'#2e3d47',balc:'rail',win:'wide',brick:1},
 'slab60':        {base:'#b3a58f',trim:'#77694f',glass:'#31414d',balc:'solid',win:'punched'},
 'slab-drewlo-a': {base:'#b8a88e',trim:'#7a6c55',glass:'#33424e',balc:'rail',win:'wide'},
 'slab-drewlo-b': {base:'#a89a86',trim:'#6e6250',glass:'#2f3f4a',balc:'solid',win:'wide'},
 'slab-drewlo-c': {base:'#c0b096',trim:'#807257',glass:'#38505e',balc:'rail',win:'wide'},
 'silo':          {base:'#b5b0a4',trim:'#8d887c',glass:'#3a4148',balc:'none',win:'sparse'},
 'senior-slab':   {base:'#b7a58c',trim:'#7c6c54',glass:'#33424e',balc:'none',win:'punched'},
 'condo-modern':  {base:'#c9c2b4',trim:'#5f6d75',glass:'#4a7186',balc:'glass',win:'tall'},
 'harrington':    {base:'#7e3b2e',trim:'#e2d3b8',glass:'#2c3842',balc:'none',win:'arch',brick:1},
 'hotel-modern':  {base:'#cfc8ba',trim:'#4d6b4f',glass:'#3d5a6a',balc:'none',win:'punched'},
 'hotel-brick':   {base:'#96604c',trim:'#e0d6c2',glass:'#33424e',balc:'none',win:'punched',brick:1},
 'generic-apartments':{base:'#b3a189',trim:'#77694f',glass:'#31414d',balc:'rail',win:'punched'},
 'generic-office':{base:'#a8adb0',trim:'#5d666c',glass:'#3d5a6a',balc:'none',win:'ribbon'},
 'generic-industrial':{base:'#a39a8c',trim:'#6f6a61',glass:'#3a4148',balc:'none',win:'sparse'},
 'generic-hotel': {base:'#c2b49c',trim:'#7d6c52',glass:'#33424e',balc:'none',win:'punched'},
 'generic-yes':   {base:'#ada294',trim:'#756a58',glass:'#31414d',balc:'rail',win:'punched'}
};
function signAt(t,year){var s=null;for(var i=0;i<t.signs.length;i++)
 if(year>=t.signs[i][0])s=t.signs[i][1];return s;}
function census(year){var n=0;TOWERS.forEach(function(t){
 if(t.year?year>=t.year:year>=2026)n++;});return{towers:n,total:TOWERS.length};}
/* ---- procedural canvas texture: one tile = 3 floors x ~12 m ---- */
var texCache={};
function makeTex(style){
 if(texCache[style])return texCache[style];
 var s=STYLES[style]||STYLES['generic-yes'];
 var cv=document.createElement('canvas');cv.width=256;cv.height=256;
 var g=cv.getContext('2d');
 g.fillStyle=s.base;g.fillRect(0,0,256,256);
 if(s.brick){g.strokeStyle='rgba(60,38,28,0.35)';g.lineWidth=1;
  for(var y=0;y<256;y+=9){g.beginPath();g.moveTo(0,y);g.lineTo(256,y);g.stroke();
   for(var x=((y/9|0)%2)*14;x<256;x+=28){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+9);g.stroke();}}}
 else{g.strokeStyle='rgba(70,64,54,0.28)';
  for(var y2=0;y2<256;y2+=42){g.beginPath();g.moveTo(0,y2);g.lineTo(256,y2);g.stroke();}
  for(var x2=0;x2<256;x2+=64){g.beginPath();g.moveTo(x2,0);g.lineTo(x2,256);g.stroke();}}
 for(var n=0;n<420;n++){g.fillStyle=n%2?'rgba(0,0,0,0.05)':'rgba(255,246,230,0.05)';
  g.fillRect((n*67)%256,(n*113)%256,10,6);}
 var floors=3,fh=256/floors;
 for(var f=0;f<floors;f++){var top=f*fh;
  g.fillStyle=s.trim;g.fillRect(0,top+fh-4,256,4); /* slab edge */
  var cols=s.win==='ribbon'?1:(s.win==='sparse'?3:4);
  for(var c=0;c<cols;c++){
   var cw=256/cols,wx=c*cw+cw*0.22,ww=cw*0.56;
   var wy=top+fh*0.18,wh=fh*(s.win==='tall'?0.62:0.5);
   if(s.win==='ribbon'){wx=8;ww=240;wh=fh*0.45;}
   if(s.win==='sparse'&&((f+c)%2))continue;
   g.fillStyle='#e8e2d2';g.fillRect(wx-2,wy-2,ww+4,wh+4);
   g.fillStyle=s.glass;g.fillRect(wx,wy,ww,wh);
   g.fillStyle='rgba(190,220,235,0.5)';g.fillRect(wx,wy,ww,wh*0.32);
   g.strokeStyle='rgba(235,230,218,0.85)';g.lineWidth=1;
   g.beginPath();g.moveTo(wx+ww/2,wy);g.lineTo(wx+ww/2,wy+wh);g.stroke();
   if(s.win==='arch'){g.fillStyle=s.glass;g.beginPath();
    g.arc(wx+ww/2,wy,ww/2,Math.PI,0);g.fill();
    g.strokeStyle=s.trim;g.beginPath();g.arc(wx+ww/2,wy,ww/2+2,Math.PI,0);g.stroke();}
   /* balconies */
   if(s.balc!=='none'&&s.win!=='ribbon'){
    var by=top+fh*0.72,bh=fh*0.24;
    if(s.balc==='glass'){g.fillStyle='rgba(150,195,215,0.55)';
     g.fillRect(wx-6,by,ww+12,bh);}
    else if(s.balc==='enclosed'){g.strokeStyle=s.trim;g.lineWidth=5;
     g.strokeRect(wx-8,top+4,ww+16,fh-8);}
    else if(s.balc==='angled'){g.fillStyle=s.trim;
     g.beginPath();g.moveTo(wx-8,by+bh);g.lineTo(wx+ww*0.3,by);
     g.lineTo(wx+ww+8,by);g.lineTo(wx+ww+8,by+bh);g.closePath();g.fill();}
    else if(s.balc==='curve'){g.fillStyle=s.trim;
     g.beginPath();g.ellipse(wx+ww/2,by+bh*0.6,ww*0.72,bh*0.55,0,0,Math.PI);g.fill();}
    else{g.fillStyle=s.balc==='solid'?s.trim:'rgba(60,58,54,0.75)';
     g.fillRect(wx-6,by,ww+12,s.balc==='solid'?bh:3);
     if(s.balc==='rail'){for(var r=0;r<6;r++)g.fillRect(wx-6+r*(ww+12)/5,by,2,bh);}}
   }
  }
 }
 var tex=new THREE.CanvasTexture(cv);
 tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
 tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
 texCache[style]=tex;return tex;
}
var matCache={};
function matFor(style,ghost){
 var k=style+(ghost?'|g':'');if(matCache[k])return matCache[k];
 var m=new THREE.MeshLambertMaterial({map:makeTex(style),
  transparent:!!ghost,opacity:ghost?0.16:1,depthWrite:!ghost});
 matCache[k]=m;return m;
}
function signMesh(text,w){
 var cv=document.createElement('canvas');cv.width=1024;cv.height=96;
 var g=cv.getContext('2d');g.fillStyle='#2c343a';g.fillRect(0,0,1024,96);
 g.fillStyle='#f2ead6';g.textAlign='center';g.textBaseline='middle';
 var fs=54;g.font='bold '+fs+'px Georgia, serif';
 while(g.measureText(text).width>980&&fs>16){fs-=4;g.font='bold '+fs+'px Georgia, serif';}
 g.fillText(text,512,50);
 var tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
 return new THREE.Mesh(new THREE.PlaneGeometry(w,w*96/1024),
  new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));
}
/* shell one footprint: textured walls offset proud + roof cap */
function shell(group,flat,h,style,ghost,groundY,cx,cz){
 var n=flat.length/2,pos=[],nor=[],uv=[];
 var base=Math.max(groundY(cx,cz),0)-0.3,top=base+h;
 /* centroid + winding for outward offset */
 var area=0;for(var i=0;i<n;i++){var j=(i+1)%n;
  area+=flat[2*i]*flat[2*j+1]-flat[2*j]*flat[2*i+1];}
 var sgn=area>0?1:-1;
 for(var e=0;e<n;e++){var f=(e+1)%n;
  var x1=flat[2*e],z1=flat[2*e+1],x2=flat[2*f],z2=flat[2*f+1];
  var ex=x2-x1,ez=z2-z1,len=Math.hypot(ex,ez);if(len<1.2)continue;
  var nx=sgn*ez/len,nz=-sgn*ex/len,off=0.22;
  var ax=x1+nx*off,az=z1+nz*off,bx=x2+nx*off,bz=z2+nz*off;
  var u=len/12,v=h/9; /* tile = 12 m x 3 floors */
  var quad=[[ax,base,az,0,0],[bx,base,bz,u,0],[bx,top,bz,u,v],
            [ax,base,az,0,0],[bx,top,bz,u,v],[ax,top,az,0,v]];
  quad.forEach(function(p){pos.push(p[0],p[1],p[2]);nor.push(nx,0,nz);uv.push(p[3],p[4]);});
 }
 if(!pos.length)return null;
 var geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
 geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 var mesh=new THREE.Mesh(geo,matFor(style,ghost));
 mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
 if(ghost&&typeof PHTMGhosts!=='undefined')PHTMGhosts.register(mesh);
 /* roof cap (fan; footprints are near-convex slabs) */
 var rp=[],rn=[],ru=[];
 for(var r=1;r+1<n;r++){
  [[flat[0],flat[1]],[flat[2*r],flat[2*r+1]],[flat[2*r+2],flat[2*r+3]]]
  .forEach(function(p){rp.push(p[0],top+0.05,p[1]);rn.push(0,1,0);ru.push(0,0);});}
 var rg=new THREE.BufferGeometry();
 rg.setAttribute('position',new THREE.Float32BufferAttribute(rp,3));
 rg.setAttribute('normal',new THREE.Float32BufferAttribute(rn,3));
 rg.setAttribute('uv',new THREE.Float32BufferAttribute(ru,2));
 var roof=new THREE.Mesh(rg,new THREE.MeshLambertMaterial(
  {color:0x4c4a46,transparent:!!ghost,opacity:ghost?0.16:1,depthWrite:!ghost}));
 group.add(roof);
 if(ghost&&typeof PHTMGhosts!=='undefined')PHTMGhosts.register(roof);
 return{top:top,base:base};
}
var dataPromise=null;
function loadBuildings(){
 if(!dataPromise)dataPromise=fetch('data/buildings.json')
  .then(function(r){return r.json();}).catch(function(){return null;});
 return dataPromise;
}
var GENERIC_KINDS={apartments:1,office:1,hotel:1,condo:1,yes:1,
 industrial:1,government:1,retail:1,commercial:1};
async function build(year,ctx){
 var groundY=ctx.groundY,group=new THREE.Group();
 group.name='highrise-textures';
 var counts={named:0,generic:0,ghosts:0,signs:0};
 var data=await loadBuildings();if(!data){group.userData.counts=counts;return group;}
 var kinds=data.kinds,recs=[];
 data.b.forEach(function(b){
  var flat=b[4],n=flat.length/2,cx=0,cz=0;
  for(var i=0;i<n;i++){cx+=flat[2*i];cz+=flat[2*i+1];}
  recs.push({h:b[0],kind:kinds[b[1]],year:b[2],flat:flat,cx:cx/n,cz:cz/n});
 });
 var claimed=new Set();
 /* named towers: own texture + documented floor height */
 TOWERS.forEach(function(t){
  var best=null,bd=1e9;
  recs.forEach(function(r){var d=Math.hypot(r.cx-t.x,r.cz-t.z);
   if(d<bd){bd=d;best=r;}});
  if(!best||bd>90)return;
  claimed.add(best);
  var ghost=false;
  if(t.year&&year<t.year){
   if(t.name==='Bluewater View Condos'&&year>=2018){/* construction */}
   else return;
  }
  if(!t.year&&year<2026)ghost=true;
  var h=Math.max(best.h,t.floors*3.05);
  if(t.name==='Bluewater View Condos'&&year<2021)h*=0.55; /* frame rising */
  var sh=shell(group,best.flat,h,t.style,ghost,groundY,best.cx,best.cz);
  if(!sh)return;
  counts.named++;if(ghost)counts.ghosts++;
  var sign=signAt(t,year);
  if(sign&&!ghost){
   /* sign on longest edge, facing outward, near top */
   var flat=best.flat,n=flat.length/2,bl=0,be=null;
   for(var e=0;e<n;e++){var f=(e+1)%n;
    var len=Math.hypot(flat[2*f]-flat[2*e],flat[2*f+1]-flat[2*e+1]);
    if(len>bl){bl=len;be=e;}}
   if(be!==null&&bl>10){
    var f2=(be+1)%n,mx=(flat[2*be]+flat[2*f2])/2,mz=(flat[2*be+1]+flat[2*f2+1])/2;
    var ex=flat[2*f2]-flat[2*be],ez=flat[2*f2+1]-flat[2*be+1];
    var area=0;for(var i=0;i<n;i++){var j=(i+1)%n;
     area+=flat[2*i]*flat[2*j+1]-flat[2*j]*flat[2*i+1];}
    var sgn=area>0?1:-1,nx=sgn*ez/bl,nz=-sgn*ex/bl;
    var sm=signMesh(sign,Math.min(34,bl*0.8));
    sm.position.set(mx+nx*0.45,sh.top-2.2,mz+nz*0.45);
    sm.rotation.y=Math.atan2(nx,nz);group.add(sm);counts.signs++;
   }
  }
 });
 /* generic tall stock: seeded variant skins, era-mirroring */
 recs.forEach(function(r){
  if(r.h<15||!GENERIC_KINDS[r.kind]||claimed.has(r))return;
  if(Math.hypot(r.cx-1652,r.cz-1470)<260)return; /* McLaren campus */
  if(Math.hypot(r.cx-4878,r.cz-2535)<220)return; /* Bluewater Health */
  var ghost=false;
  if(r.year&&year<r.year)return;
  if(!r.year&&year<2026)ghost=true;
  var style='generic-'+(r.kind==='apartments'||r.kind==='condo'?'apartments':
   r.kind==='office'||r.kind==='government'||r.kind==='commercial'?'office':
   r.kind==='industrial'?'industrial':r.kind==='hotel'?'hotel':'yes');
  if(shell(group,r.flat,r.h,style,ghost,groundY,r.cx,r.cz)){
   counts.generic++;if(ghost)counts.ghosts++;}
 });
 group.userData.counts=counts;
 window.__highriseCounts=counts;
 return group;
}
window.PHTMHighrise={towers:TOWERS,audited:AUDITED,styles:STYLES,
 signAt:signAt,census:census,build:build};
})();
