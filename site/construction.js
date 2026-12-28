/* Port Huron Time Machine — CONSTRUCTION STATES + PARKING-LOT ERA LAW
   the maintainer 2026-12-25 12:23: "make sure that buildings have build states
   where they slowly are being made from when construction started if
   possible or guessing where not possible to find info"
   the maintainer 2026-12-25 12:24: "can you compare with historical maps so big
   parkingl ots are not just drit parking lots before the building
   comes lol" [sic]
   Method (research-construction-states.md): completion year is the
   record (SEMCOG/OSM year-built); construction START is documented
   only for the landmark list below, otherwise an estimated bracket
   from duration-by-type/size/era. Confidence never blended:
   documented starts are named; everything else says estimated.
   Stages: foundation -> framing/skeleton -> walls -> roof ->
   finishing. Demolition runs the film backwards over ~1 year.
   Parking lots: no lot before its building; prior land renders as
   field/grass (prior houses/woods stand via their own layers);
   surface evolves dirt (construction) -> gravel -> asphalt/concrete,
   stall paint only after paving. Lot birth is tied to the nearest
   known-year building (historical-map logic: Sanborn/aerial show
   lots arriving with their buildings, not before), replacing the
   old 1960 default that put asphalt fields in 1960 everywhere. */
(function(global){
'use strict';
function hash01(x,z){var s=Math.sin(x*12.9898+z*78.233)*43758.5453;return s-Math.floor(s)}
/* Documented construction starts (groundbreaking/construction spans
   from research files). x/z corridor metres, origin 43.0/-82.45. */
var DOCUMENTED=[
 {name:'McMorran Place',x:1896,z:2345,start:1958.65,built:1960.06,
  note:'Wikipedia infobox + SAH Archipedia (1959-1960, Alden B. Dow): groundbreaking 24 Aug 1958, opened 21 Jan 1960; district article built 1958-59 conflict flagged'},
 {name:'Blue Water Bridge 1938 span',x:2150,z:-600,start:1937.48,built:1938.78,
  note:'MDOT Blue Water Bridge history (Wikipedia cited source): groundbreaking 23 Jun 1937, opened 10 Oct 1938; Modjeski & Masters timeline corroborates'},
 {name:'Blue Water Bridge 1997 span',x:2150,z:-500,start:1995.45,built:1997.55,
  note:'MDOT history: second span built Jun 1995-Jul 1997, opened 22 Jul 1997'},
 {name:'Federal Building / Customs House',x:1974,z:2781,start:1873,built:1877.4,
  note:'GSA building history (primary): authorized 1872, construction began 1873, cornerstone 8 Oct 1874, completed/occupied May 1877; addition 1932-33'},
 {name:'City Hall / County Courthouse',x:1896,z:2345,start:1872,built:1873,
  note:'built 1872-73, burned 12 Feb 1949'},
 {name:'Bluewater Health (St Joseph Sarnia)',x:4878,z:2535,start:1944,built:1946.2,
  note:'1944 construction starts, opened 1 Mar 1946 (research-hospitals)'},
 {name:'Bluewater View Condominiums',x:2180,z:2350,start:2017.9,built:2019.5,
  note:'groundbreaking Nov 2017 after 2011-17 empty lot (research-demolished)'},
 {name:'Sperry building',x:2051,z:2494,start:1922,built:1923,
  note:'built 1922-23, basement grocery 1923 (research-building-interiors); no dedicated Wikipedia article found'},
 {name:'Harrington Hotel',x:2127,z:3019,start:1895,built:1896,
  note:'Wikipedia: built/opened 1896 (start estimated year prior)'},
 {name:'Carnegie Center / Public Library',x:1911,z:3101,start:1903,built:1904.4,
  note:'Wikipedia: Carnegie funds secured 1902, opened 26 May 1904 (start bracketed 1903)'},
 {name:'Ladies of the Maccabees Building',x:1850,z:2600,start:1906,built:1907,
  note:'Wikipedia CONFLICT: infobox Built 1904 vs text architect hired 1906; text followed, flagged'},
 {name:'Knights of the Maccabees Temple',x:2050,z:2700,start:1899,built:1900,
  note:'Wikipedia district: four-storey structure completed 1900 incorporating 1893 building'},
 {name:'Fort Gratiot Light (1829 tower)',x:2248,z:-700,start:1829.3,built:1829.95,
  note:'Wikipedia/county: contract Apr 1829, completed Dec 1829; first tower 1825 destroyed by storm'},
 {name:'Huron Lightship LV-103',x:1912,z:1161,start:1918.43,built:1920.98,
  note:'Wikipedia: laid down 5 Jun 1918, launched 1 May 1920, in service 22 Dec 1920 (built in New York, not on site)'},
 {name:'Imperial Theatre (Capitol)',x:3546,z:3051,start:1936,built:1937.0,
  note:'City of Sarnia heritage: designed/built 1936, opened New Years Eve 1936; no dedicated Wikipedia article'},
 {name:'Lawrence House Sarnia',x:3379,z:3349,start:1891,built:1892,
  note:'City of Sarnia heritage: built 1892 by W.F. Lawrence; no dedicated Wikipedia article'},
 {name:'Sarnia City Hall',x:3515,z:2779,start:1964,built:1965,
  note:'CONFLICT: walking tour says built 1964, Docomomo constructed/inaugurated 1965; both flagged'},
 {name:'Birchwood Mall',x:-289,z:-3998,start:1989,built:1990.78,
  note:'Wikipedia CONFLICT: infobox opened 10 Oct 1990 vs text opened April 1991; infobox followed, flagged'},
 {name:'Lambton Mall',x:8200,z:1800,start:1970,built:1971,
  note:'Wikipedia: opened 1971 (start estimated year prior)'}
];
/* Duration model (years), estimated: houses months, landmarks years.
   Era factor: pre-1900 hand labour slower for masonry, postwar
   tract building faster. Size from footprint area + height. */
function durationYears(rec){
 var kind=rec.kind||'yes',h=rec.h||6,area=rec.area||120;
 var base;
 if(kind==='house'||kind==='detached'||kind==='terrace'||kind==='mobile_home')
  base=0.45+Math.min(area,300)/900;                    // ~5-10 months
 else if(kind==='garage'||kind==='shed'||kind==='roof')base=0.18;
 else if(kind==='apartments'||kind==='condo'||kind==='hotel'||kind==='dormitory')
  base=1.2+h/14;
 else if(kind==='industrial'||kind==='warehouse'||kind==='utility')
  base=0.9+Math.min(area,20000)/9000;
 else if(kind==='civic'||kind==='government'||kind==='school'||
         kind==='hospital'||kind==='health'||kind==='college'||kind==='library')
  base=1.6+h/12;
 else base=0.8+Math.min(area,4000)/3500+h/30;          // retail/office/etc
 var era=rec.year<1900?1.35:rec.year<1945?1.1:rec.year<1980?0.9:1.0;
 var seed=0.8+0.45*hash01(rec.cx||0,rec.cz||0);
 return Math.max(0.12,Math.min(4.5,base*era*seed));
}
/* State at slider year (slider year Y = during year Y, t=Y+0.5).
   rec: {year,kind,h,area,cx,cz}. Unknown year -> null (ghost law:
   no invented construction for undated buildings). */
function stateAt(rec,sliderYear){
 if(!rec.year)return null;
 var completion=rec.year+0.15+0.7*hash01((rec.cx||0)*1.7,(rec.cz||0)*1.3);
 var dur=durationYears(rec),start=completion-dur,t=sliderYear+0.5;
 if(t<start)return{state:'absent',progress:0,heightFrac:0,start:start,
   completion:completion,confidence:'estimated'};
 if(t>=completion)return{state:'built',progress:1,heightFrac:1,start:start,
   completion:completion,confidence:'estimated'};
 var p=(t-start)/dur,stage,frac;
 if(p<0.12){stage='foundation';frac=0.05+0.05*(p/0.12)}
 else if(p<0.45){stage='framing';frac=0.10+0.55*((p-0.12)/0.33)}
 else if(p<0.75){stage='walls';frac=0.65+0.22*((p-0.45)/0.30)}
 else if(p<0.92){stage='roof';frac=0.87+0.10*((p-0.75)/0.17)}
 else{stage='finishing';frac=0.97+0.03*((p-0.92)/0.08)}
 return{state:'construction',stage:stage,progress:p,heightFrac:frac,
   start:start,completion:completion,confidence:'estimated'};
}
/* Demolition reverse: partial teardown during demolished year. */
function demolitionFrac(rec,sliderYear){
 if(!rec.demolished||sliderYear<rec.demolished)return 1;
 if(sliderYear>rec.demolished)return 0;
 var p=0.5; /* mid-year snapshot of teardown year */
 return 1-p*0.85; /* walls coming down, shell partial */
}
/* Parking-lot timeline. lotYear = baked year (1960 = old default,
   untrusted); buildingYear = nearest known-year substantial building.
   Returns shader timeline [[year,surfName]...] + confidence.
   Surf names match index SURF codes. */
function lotTimeline(lot,buildingYear){
 var birth=null,conf='estimated';
 if(buildingYear&&buildingYear>=1920){birth=buildingYear;conf='bracketed'}
 else if(lot.year&&lot.year!==1960){birth=lot.year;conf='bracketed'}
 else birth=1962; /* postwar lot era default, estimated, labelled */
 birth=Math.max(1920,Math.min(2026,birth));
 var paveLag=birth<1950?15:birth<1960?8:birth<1980?3:birth<2000?1:0;
 var pave=Math.min(2026,birth+paveLag);
 var hard=(lot.tier==='measured')?'asphalt':'concrete';
 return{birth:birth,pave:pave,confidence:conf,
  timeline:[[1850,'grass'],[Math.max(1851,birth-1),'dirt'],
            [birth,'gravel'],[pave,hard]],
  paintYear:Math.max(pave,1948)};
}
/* Era dressing for big active sites: crane/derrick, scaffold,
   material piles, hoarding fence. Merged vertex-colour geometry,
   rebuilt per era year, capped. sites: [{x,z,gy,h,area,stage}] */
function buildDressing(THREE,sites,sliderYear){
 var P=[],C=[];
 function box(cx,cy,cz,sx,sy,sz,hex){
  var c=[(hex>>16&255),(hex>>8&255),(hex&255)];
  var x0=cx-sx/2,x1=cx+sx/2,y0=cy-sy/2,y1=cy+sy/2,z0=cz-sz/2,z1=cz+sz/2;
  var F=[[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],
         [[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],
         [[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],
         [[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],
         [[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]]];
  for(var i=0;i<F.length;i++){var f=F[i];
   var idx=[0,1,2,0,2,3];
   for(var j=0;j<6;j++){P.push(f[idx[j]][0],f[idx[j]][1],f[idx[j]][2]);
    C.push(c[0],c[1],c[2])}}
 }
 sites.slice(0,240).forEach(function(s){
  var gy=s.gy||0,top=gy+Math.max(4,(s.h||8)*0.8);
  var timber=sliderYear<1950,steel=0x8a6a3a;
  /* crane: timber derrick pre-1950, steel tower crane after */
  var cxp=s.x+6,czp=s.z+6;
  if(timber){box(cxp,gy+7,czp,0.5,14,0.5,0x7a5c38);
   box(cxp+4,gy+12.5,czp,9,0.4,0.4,0x7a5c38);
   box(cxp+8,gy+9,czp,0.15,7,0.15,0x333333);
   box(cxp+8,gy+5.4,czp,1.4,0.8,1.4,0x9a8a76);}
  else{box(cxp,gy+11,czp,0.8,22,0.8,0xc8a028);
   box(cxp+7,gy+21.6,czp,16,0.6,0.6,0xc8a028);
   box(cxp-3,gy+21.6,czp,5,0.6,0.6,0xc8a028);
   box(cxp+13,gy+15,czp,0.12,13,0.12,0x333333);
   box(cxp+13,gy+8.2,czp,1.8,1.0,1.8,0x9a8a76);}
  /* scaffold bays along one face */
  for(var i=-2;i<=2;i++){box(s.x+i*3,gy+3,s.z+7,0.18,6,0.18,steel);
   box(s.x+i*3,gy+5.8,s.z+7,3,0.15,0.9,0xa8845c);}
  /* material piles + hoarding */
  box(s.x-7,gy+0.7,s.z+4,4,1.4,3,0xb09a7a);
  box(s.x-7,gy+0.5,s.z-2,3,1.0,2.4,0x8f8578);
  box(s.x,gy+1.1,s.z+11,20,2.2,0.15,sliderYear<1970?0x9a8468:0x5a7a8a);
 });
 var g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
 g.setAttribute('color',new THREE.Uint8BufferAttribute(C,3,true));
 g.computeVertexNormals();
 var m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true}));
 m.name='construction-dressing';return m;
}
global.PHTMConstruction={DOCUMENTED:DOCUMENTED,durationYears:durationYears,
 stateAt:stateAt,demolitionFrac:demolitionFrac,lotTimeline:lotTimeline,
 buildDressing:buildDressing,hash01:hash01};
})(typeof window!=='undefined'?window:this);
