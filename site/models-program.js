/* Port Huron Time Machine — model program integrator (the maintainer ranked
   categories 2026-12-24). Places era-gated model modules; rebuilds on
   era change (debounced by caller). Original geometry only. */
(function(){
'use strict';
function hashSeed(s){var h=0;for(var i=0;i<s.length;i++)h=(Math.imul(h,31)+s.charCodeAt(i))>>>0;return h;}
function rng(seed){var s=seed>>>0||1;return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296}}
var heroes2=null;
async function loadHeroes2(){
 if(heroes2)return heroes2;
 try{heroes2=(await (await fetch('data/heroes2-placement.json')).json()).heroes}
 catch(e){heroes2=[]}
 return heroes2;
}
function add(parent,g,x,y,z,ry){
 if(!g||(g.userData&&g.userData.absent))return null;
 g.position.set(x,y,z);if(ry)g.rotation.y=ry;parent.add(g);return g;
}
async function build(year,ctx){
 var THREE=window.THREE,groundY=ctx.groundY,root=new THREE.Group();
 root.name='models-program';var counts={};
 function note(k,n){counts[k]=(counts[k]||0)+(n||1)}
 /* 1 hero batch2 */
 var hp=await loadHeroes2();
 if(window.PHTMHeroes2)for(var i=0;i<hp.length;i++){
  var h=hp[i],b=PHTMHeroes2.builders[h.key];if(!b)continue;
  var g=b({year:year});if(g.userData&&g.userData.absent)continue;
  g.scale.setScalar(1.015);
  if(add(root,g,h.x,Math.max(groundY(h.x,h.z),0),h.z,(h.rotationYDeg||0)*Math.PI/180))note('heroes2');
 }
 /* bars accurate inside+outside (the maintainer 2026-12-24): era facades */
 if(window.PHTMBars)for(var bi=0;bi<PHTMBars.bars.length;bi++){
  var bar=PHTMBars.bars[bi],bg=PHTMBars.buildExterior(bar,year);
  if(bg&&add(root,bg,bar.x,Math.max(groundY(bar.x,bar.z),0),bar.z,
   (bar.rot||0)*Math.PI/180))note('bars');}
 /* hospitals: phased growth (the maintainer 2026-12-24 "slowly got added on") */
 if(window.PHTMHospitals)for(var hi=0;hi<PHTMHospitals.campuses.length;hi++){
  var hc=PHTMHospitals.campuses[hi],hg=PHTMHospitals.buildExterior(hc,year);
  if(hg&&hc.key==='sarniaGeneral'&&year>=2018&&window.PHTMGhosts)
   PHTMGhosts.register(hg); /* foundation ghost + site sign */
  if(hg&&add(root,hg,hc.x,Math.max(groundY(hc.x,hc.z),0),hc.z,0))note('hospitals');}
 /* public buildings textured + era expansion (the maintainer 2026-12-25) */
 if(window.PHTMPublicBuildings)for(var pi=0;pi<PHTMPublicBuildings.buildings.length;pi++){
  var pb=PHTMPublicBuildings.buildings[pi],pg=PHTMPublicBuildings.buildExterior(pb,year);
  if(pg&&add(root,pg,pb.x,Math.max(groundY(pb.x,pb.z),0),pb.z,(pb.rot||0)*Math.PI/180))note('publicBuildings');}
 /* highrise unique textures (the maintainer 2026-12-25) */
 if(window.PHTMHighrise){
  var hrg=await PHTMHighrise.build(year,{groundY:groundY});root.add(hrg);
  note('highriseNamed',(hrg.userData.counts||{}).named||0);
  note('highriseGeneric',(hrg.userData.counts||{}).generic||0);}
 /* gas stations + unique churches (the maintainer 2026-12-25) */
 if(window.PHTMGasChurches){
  var gc=PHTMGasChurches;
  gc.fuel.concat(gc.heroGas).forEach(function(r){
   var gg=gc.buildGas(r,year);
   if(gg&&add(root,gg,r[1],Math.max(groundY(r[1],r[2]),0),r[2],
    (hashSeed(r[0])%4)*Math.PI/2))note('gasStations');});
  gc.churches.forEach(function(r){
   if(window.PHTMChurchesRef&&PHTMChurchesRef.skipGeneric[r[0]])return;
   var cg=gc.buildChurch(r,year);
   if(cg&&add(root,cg,r[1],Math.max(groundY(r[1],r[2]),0),r[2],
    (hashSeed(r[0]+'r')%4)*Math.PI/2))note('churches');});
  gc.schools.forEach(function(r){var sg=gc.buildSchool(r,year);
   if(sg&&add(root,sg,r[1],Math.max(groundY(r[1],r[2]),0),r[2],
    (hashSeed(r[0]+'s')%4)*Math.PI/2))note('schools');});
  gc.districts.forEach(function(r){var dg=gc.buildDistrict(r,year);
   if(dg&&add(root,dg,r[1],Math.max(groundY(r[1],r[2]),0),r[2],0))
    note('historicDistricts');});}
 /* church reference pass: bespoke exteriors + picture trees,
    main streets first (the maintainer 2026-12-26) */
 if(window.PHTMChurchesRef){
  PHTMChurchesRef.churches.forEach(function(r){
   var cg2=PHTMChurchesRef.build(r,year);
   if(cg2&&add(root,cg2,r.x,Math.max(groundY(r.x,r.z),0),r.z,
    (r.rot||0)*Math.PI/180))note('churchesRef');});}
 /* schools + public reference pass (the maintainer 2026-12-26) */
 if(window.PHTMSchoolsPublic){
  PHTMSchoolsPublic.records.forEach(function(r){
   var sg2=PHTMSchoolsPublic.build(r,year);
   if(sg2&&add(root,sg2,r.x,Math.max(groundY(r.x,r.z),0),r.z,
    (r.rot||0)*Math.PI/180))note('schoolsPublic');});}
 /* historic Victorian homes (the maintainer 2026-12-26) */
 if(window.PHTMVictorian){
  PHTMVictorian.houses.forEach(function(r){
   var vg=PHTMVictorian.build(r,year);
   if(vg&&add(root,vg,r.x,Math.max(groundY(r.x,r.z),0),r.z,
    (r.rot||0)*Math.PI/180))note('victorianHomes');});
  PHTMVictorian.segments.forEach(function(sg){
   var vsg=PHTMVictorian.buildSegment(sg,year);
   if(vsg&&add(root,vsg,sg.x,Math.max(groundY(sg.x,sg.z),0),sg.z,
    (sg.rot||0)*Math.PI/180))note('victorianStreetscape');});}
 /* Port Huron KOA cabins (the maintainer 2026-12-26) */
 if(window.PHTMKoa){
  var kg=PHTMKoa.build(year);
  if(kg&&add(root,kg,PHTMKoa.site.x,
   Math.max(groundY(PHTMKoa.site.x,PHTMKoa.site.z),0),
   PHTMKoa.site.z,0))note('koaCabins');}
 /* 1953 F4 tornado damage/recovery (the maintainer 2026-12-26) */
 if(window.PHTMTornado1953){
  var tog=PHTMTornado1953.build(year,groundY);
  if(tog){root.add(tog);note('tornado1953');
   note('tornadoDamagedHomes',(tog.userData.counts||{}).damagedHomes||0);}}
 /* plaza-expansion demolished neighborhood (the maintainer 2026-12-26) */
 if(window.PHTMPlazaDemolished){
  var pg2=PHTMPlazaDemolished.build(year,groundY);
  if(pg2){root.add(pg2);note('plazaDemolished',(pg2.userData.counts||{}).standing||0);}}
 /* tunnels: Pine Grove car tunnel under bridge roads + St Clair
  * rail tunnel under river (the maintainer 2026-12-26) */
 if(window.PHTMTunnels){
  var tug=PHTMTunnels.build(year,groundY);
  if(tug){root.add(tug);note('tunnels');
   note('carTunnel',(tug.userData.counts||{}).carTunnel||0);
   note('railBores',(tug.userData.counts||{}).railBores||0);}}
 /* Memorial Stadium / Recreation Park (the maintainer 2026-12-26) */
 if(window.PHTMMemorialStadium){
  var msg=PHTMMemorialStadium.build(year);
  if(msg&&add(root,msg,PHTMMemorialStadium.site.x,
   Math.max(groundY(PHTMMemorialStadium.site.x,
    PHTMMemorialStadium.site.z),0),
   PHTMMemorialStadium.site.z,0))note('memorialStadium');}
 /* Lexington + St Clair + Capac bespoke (the maintainer 2026-12-26) */
 if(window.PHTMLexStClairCapac){
  var lcg=PHTMLexStClairCapac.build(year,groundY);
  if(lcg){root.add(lcg);note('lexStClairCapac',(lcg.userData.counts||{}).sites||0);}}
 /* City Hall bespoke, correct spot/years (the maintainer 2026-12-27) */
 if(window.PHTMCityHall){
  var chg=PHTMCityHall.build(year,groundY);
  if(chg){root.add(chg);note('cityHall',(chg.userData.counts||{}).sites||0);}}
 /* fast food signage (the maintainer 2026-12-26) */
 if(window.PHTMFastFood){
  var ffg=PHTMFastFood.build(year,groundY);
  if(ffg){root.add(ffg);note('fastFood',(ffg.userData.counts||{}).standing||0);}}
 /* city statues gaps (the maintainer 2026-12-24) */
 if(window.PHTMStatues)for(var si=0;si<PHTMStatues.placement.length;si++){
  var sp=PHTMStatues.placement[si];
  if(year<sp.yearFrom)continue;
  var sb=PHTMStatues.builders[sp.builder];if(!sb)continue;
  if(add(root,sb({year:year}),sp.x,Math.max(groundY(sp.x,sp.z),0),sp.z,(sp.rotationYDeg||0)*Math.PI/180))note('statues');}
 /* all statues/landmarks completion + Beards Hills (the maintainer 2026-12-25) */
 if(window.PHTMLandmarks)for(var li=0;li<PHTMLandmarks.placement.length;li++){
  var lp=PHTMLandmarks.placement[li];
  var lg=PHTMLandmarks.build(lp,year);if(!lg)continue;
  if(add(root,lg,lp.x,Math.max(groundY(lp.x,lp.z),0),lp.z,0))note('landmarks');}
 /* famous restaurants + coneys + Cheap Charlie's (the maintainer 2026-12-25) */
 if(window.PHTMRestaurants)for(var ri=0;ri<PHTMRestaurants.restaurants.length;ri++){
  var rr=PHTMRestaurants.restaurants[ri];
  var rg=PHTMRestaurants.buildExterior(rr,year);if(!rg)continue;
  if(add(root,rg,rr.x,Math.max(groundY(rr.x,rr.z),0),rr.z,(rr.rot||0)*Math.PI/180))note('restaurants');}
 /* Street View surroundings + street character (the maintainer 2026-12-26) */
 if(window.PHTMStreetViewSurroundings){
  var sv=PHTMStreetViewSurroundings;
  sv.places.forEach(function(pl){var pg=sv.buildPlace(pl,year);
   if(pg&&add(root,pg,pl.x,Math.max(groundY(pl.x,pl.z),0),pl.z,(pl.rot||0)*Math.PI/180))note('svSurroundings');});
  sv.segments.forEach(function(sg){var gg=sv.buildSegment(sg,year);
   if(gg&&add(root,gg,sg.x,Math.max(groundY(sg.x,sg.z),0),sg.z,(sg.rot||0)*Math.PI/180))note('svStreetCharacter');});}
 /* Trump rally McMorran 25 Oct 2026 (the maintainer 2026-12-25, documented) */
 if(window.PHTMTrumpRally&&year===2026){
  var tg=PHTMTrumpRally.build(year);
  if(tg&&add(root,tg,PHTMTrumpRally.event.x,
   Math.max(groundY(PHTMTrumpRally.event.x,PHTMTrumpRally.event.z),0),
   PHTMTrumpRally.event.z,0))note('trumpRally2026');}
 /* bespoke landmarks/monuments/playgrounds */
 if(window.PHTMBespoke)for(var j=0;j<PHTMBespoke.placement.length;j++){
  var p=PHTMBespoke.placement[j];
  if(year<p.yearFrom||(p.yearTo&&year>=p.yearTo))continue;
  var bb=PHTMBespoke.builders[p.builder];if(!bb)continue;
  if(add(root,bb({year:year}),p.x,Math.max(groundY(p.x,p.z),0),p.z,(p.rotationYDeg||0)*Math.PI/180))note('bespoke');
 }
 /* ferry + old downtown (priority) */
 if(window.PHTMFerryDowntown){
  var fg=PHTMFerryDowntown.buildFerryDowntown({year:year});
  fg.traverse(function(o){if(o.isMesh&&o.position.y===0){}});
  root.add(fg);note('ferry');
  var segs={'huron-200':[1990,2620,Math.PI/2],'military-200':[2150,2700,0],
   'water-500':[1900,2780,Math.PI/2],'grand-river-500':[2250,2900,Math.PI/2],
   'front-cromwell':[3450,3150,-Math.PI/2],'christina-downtown':[3580,2950,-Math.PI/2]};
  for(var sk in segs){var s=segs[sk];
   if(add(root,PHTMFerryDowntown.downtownStreetwall({segment:sk,year:year}),
     s[0],Math.max(groundY(s[0],s[1]),0),s[1],s[2]))note('streetwall');}
 }
 /* 10 deep history: fort in-slider 1850-1879; shoreline + old growth */
 if(window.PHTMDeepHistory){
  var db=PHTMDeepHistory.builders;
  if(year>=1850&&year<=1879)add(root,db.fortGratiot({year:year}),2080,Math.max(groundY(2080,-400),0),-400,-0.1),note('deepHistory');
  if(year<1920){add(root,db.nipissingShoreline({year:year,seed:7}),1750,Math.max(groundY(1750,-1600),0),-1600,0.4);note('deepHistory');}
 }
 /* 7 industrial: Chemical Valley skyline tiles + tank farm + flare (generic, no logos) */
 if(window.PHTMIndustrial){
  var ib=PHTMIndustrial.builders;
  [[3380,6100],[3380,6400],[3380,6700]].forEach(function(t,idx){
   if(add(root,ib.chemicalValleySkyline({year:year,seed:11+idx,detail:'far'}),t[0],0,t[1],-Math.PI/2))note('industrial');});
  if(add(root,ib.storageTankFarm({year:year,seed:3,detail:'far'}),3650,0,5900,0))note('industrial');
  if(add(root,ib.flareStack({year:year,detail:'far'}),3500,0,6250,0))note('industrial');
  if(add(root,ib.grainElevator({year:year,detail:'far'}),3300,0,4300,-Math.PI/2))note('industrial');
 }
 /* 3 boats: era fleet showcase moored/mid-river (traffic swap deferred) */
 if(window.PHTMBoats){
  var fleet=PHTMBoats.eraFleet(year),kinds=Object.keys(fleet).filter(function(k){return fleet[k]>0.03});
  var spots=[[2650,1800],[2720,900],[2600,3200],[2750,-200],[2550,4200]];
  kinds.slice(0,5).forEach(function(k,idx){
   var s=spots[idx%spots.length];
   if(add(root,PHTMBoats.build(k,{year:year,seed:idx*7+1,sailsUp:false}),s[0],0,s[1],idx*0.7))note('boats');});
 }
 /* 4 trains: era consist on Port Huron rail approach (static showcase) */
 if(window.PHTMTrains){
  var cons=PHTMTrains.eraConsist(year,year<1958?'passenger':'freight',5);
  var off=0;
  (cons.units||[]).slice(0,14).forEach(function(u){
   var tb=PHTMTrains.builders[u.builder];if(!tb)return;
   var tg=tb(Object.assign({year:year},u.opts||{}));
   if(add(root,tg,1500,Math.max(groundY(1500,900+off),0)+0.3,900+off,0))note('trains');
   off+=(u.lengthM||15)+0.4;
  });
 }
 /* 2 street furniture: downtown scatter era builders */
 if(window.PHTMFurniture){
  var fb=PHTMFurniture.builders,r1=rng(42);
  var items=['bench','hydrant','mailbox','trashCan','bikeRack','newspaperBox','parkingMeter','busStop'];
  for(var n=0;n<70;n++){
   var x=1850+r1()*500,z=2250+r1()*900,it=items[n%items.length];
   try{if(add(root,fb[it]({year:year,side:x>2900?'CA':'US'}),x,Math.max(groundY(x,z),0),z,r1()*6.28))note('furniture');}catch(e){}
  }
 }
 /* 5 storefront dressing: Huron Ave bays sparse */
 if(window.PHTMDressing){
  var trades=['clothing','hardware','grocery','pharmacy','jewelry','furniture','general'];
  for(var d=0;d<28;d++){
   var dx=2020+(d%2)*70,dz=2350+d*28;
   try{if(add(root,PHTMDressing.forTrade(trades[d%trades.length],year,{seed:d*13+2,full:d%3===0}),
     dx,Math.max(groundY(dx,dz),0),dz,d%2?-Math.PI/2:Math.PI/2))note('dressing');}catch(e){}
  }
 }
 /* 6 yard life: sampled homes near core, era sets */
 if(window.PHTMYard&&ctx.homeRecs){
  var homes=ctx.homeRecs.filter(function(r){return Math.abs(r.cx-2000)<1600&&Math.abs(r.cz-3000)<2200&&(!r.year||r.year<=year)});
  var step=Math.max(1,Math.floor(homes.length/55));
  for(var yi=0;yi<homes.length;yi+=step){
   var r=homes[yi];
   try{var yg=PHTMYard.yardSet(r.arch,year,r.seed,{yearBuilt:r.year||undefined,side:r.side==='E'?1:0});
    if(add(root,yg,r.cx,Math.max(groundY(r.cx,r.cz),0),r.cz,Math.atan2(r.fx,r.fz)))note('yards');}catch(e){}
  }
 }
 /* 8 animals: era presence scatter parks/waterfront; Griswold exclusion in module */
 if(window.PHTMAnimals){
  var ab=PHTMAnimals.builders,r2=rng(99);
  var spotsA=[[1950,1400,'park'],[1700,-2100,'beach'],[2200,600,'waterfront'],[3350,3600,'park'],[1500,3600,'suburban'],[2400,2400,'downtown']];
  spotsA.forEach(function(sp){
   var pres=PHTMAnimals.eraPresence(year,sp[2]);
   Object.keys(pres).filter(function(k){return pres[k]>0.25&&ab[k]}).slice(0,6).forEach(function(k,idx){
    var ax=sp[0]+(r2()-0.5)*260,az=sp[1]+(r2()-0.5)*260;
    if(window.PHTMAnimals.placementAllowed&&!PHTMAnimals.placementAllowed('',k))return;
    try{if(add(root,ab[k]({year:year,seed:idx*3+1}),ax,Math.max(groundY(ax,az),0),az,r2()*6.28))note('animals');}catch(e){}
   });
  });
 }

function mergeStatic(root){
 var THREE=window.THREE;root.updateMatrixWorld(true);
 var byMat=new Map(),keep=[];
 root.traverse(function(o){
  if(!o.isMesh||Array.isArray(o.material)||o.userData.noMerge){if(o.isMesh)keep.push(o);return}
  var wp=new THREE.Vector3();o.getWorldPosition(wp);
  var k=o.material.uuid+'|'+Math.floor(wp.x/900)+'|'+Math.floor(wp.z/900);
  if(!byMat.has(k))byMat.set(k,{mat:o.material,geos:[]});
  var g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
  g.applyMatrix4(o.matrixWorld);byMat.get(k).geos.push(g);
 });
 var out=new THREE.Group();out.name='models-program-merged';
 byMat.forEach(function(e){
  var pos=[],nor=[],uv=[],col=[],hasCol=false;
  e.geos.forEach(function(g){
   var p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,c=g.attributes.color;
   if(c)hasCol=true;
   for(var i=0;i<p.count;i++){
    pos.push(p.getX(i),p.getY(i),p.getZ(i));
    nor.push(n?n.getX(i):0,n?n.getY(i):1,n?n.getZ(i):0);
    uv.push(u?u.getX(i):0,u?u.getY(i):0);
    col.push(c?c.getX(i):1,c?c.getY(i):1,c?c.getZ(i):1);
   }});
  var geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  if(hasCol)geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  var m=new THREE.Mesh(geo,e.mat);m.castShadow=true;m.receiveShadow=true;out.add(m);
 });
 keep.forEach(function(o){out.add(o)});
 return out;
}
 /* flagpoles + era-accurate flags (the maintainer 2026-12-24) */
 if(window.PHTMFlags){
  var flg=PHTMFlags.build(year,groundY);root.add(flg);
  note('flagSites',(flg.userData.counts||{}).sites||0);
  note('flagPoles',(flg.userData.counts||{}).poles||0);
 }
 /* bus stops + stations measured GTFS (the maintainer 2026-12-26) */
 if(window.PHTMTransit){
  var trg=await PHTMTransit.build(year,{groundY:groundY});root.add(trg);
  var tc=trg.userData.counts||{};
  note('transitStops',tc.stops||0);note('transitShelters',tc.shelters||0);
  note('transitTerminals',tc.terminals||0);note('transitRouteLines',tc.routeLines||0);
 }
 /* docked ships bespoke (the maintainer 2026-12-24): cutters, station boats,
    tug, tour boats, CCG, Tashmoo — era-gated at real docks */
 if(window.PHTMDockedShips){
  var dsg=PHTMDockedShips.build(year);root.add(dsg);
  note('dockedShips',(dsg.userData.counts||{}).bespoke||0);
 }
 /* residential pools, evidence only (the maintainer 2026-12-24) */
 if(window.PHTMPools){
  var plg=await PHTMPools.build(year,groundY);root.add(plg);
  note('pools',(plg.userData.counts||{}).total||0);
 }
 /* demolished / changed layer (the maintainer 2026-12-24 old post office +
    Powers Diner): solid in era, ghost foundation after */
 if(window.PHTMDemolished){
  var dg=PHTMDemolished.build(year,{groundY:groundY});
  root.add(dg);note('demolished',(dg.userData.counts||{}).solid||0);
  note('demolishedGhosts',(dg.userData.counts||{}).ghost||0);
 }
 var merged=mergeStatic(root);merged.userData.counts=counts;root=merged;
 window.__modelsProgramCounts=counts;
 return root;
}
window.PHTMModelsProgram={build:build};
})();
