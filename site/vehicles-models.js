// Port Huron Time Machine — era vehicle models (the maintainer order 2026-12-24:
// "keep going assets, Time Machine cars eras reference photos real cars
// good spread"). Original procedural geometry from written reference
// notes (research-era-vehicles.md): open photos first (Wikimedia/LOC),
// Google only as gap-fill reference. NO brand badges, logos, or model
// trim shipped — generic silhouettes with era-correct proportions,
// wheels, glass, lights, chrome, and palettes. +x forward, ground y=0.
// Body geometry is white-based (instance colour = paint); trim carries
// fixed colours (glass, chrome, tyres, two-tone roofs, liveries).

const WHEEL=0x17181a,GLASS=0x3d5566,GLASS2=0x54707f,CHROME=0xd4d8dc,
 WOOD=0x7a5c3a,WOOD_D=0x5a4230,IRON=0x2b2d30,CREAM=0xf2ead6,BLACK=0x1c1c1e,
 RED_L=0xb02828,AMBER=0xe8a33a,LAMP=0xf6e3ae,BRASS=0xc09a44,WHITE=0xf4f4f2;

// ---------- geometry builder (merged, vertex-coloured, flat shaded) --
function makeBuilder(THREE){
 const targets={body:[],trim:[]}; // {pos:[],col:[]}
 function push(target,geo,color,matrix){
  let g=geo.index?geo.toNonIndexed():geo;
  if(matrix)g=g.clone().applyMatrix4(matrix);
  const p=g.attributes.position.array,n=p.length/3;
  const c=new THREE.Color(color);
  const t=targets[target];
  for(let i=0;i<n;i++){t.push(p[i*3],p[i*3+1],p[i*3+2]);}
  (targets[target+'C']??=[]).push(...Array(n).fill([c.r,c.g,c.b]).flat());
 }
 const M=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{
  const m=new THREE.Matrix4();
  m.compose(new THREE.Vector3(x,y,z),
   new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),
   new THREE.Vector3(sx,sy,sz));return m;};
 const B={
  box(t,cx,cy,cz,sx,sy,sz,color,rz=0,ry=0){
   push(t,new THREE.BoxGeometry(sx,sy,sz),color,M(cx,cy,cz,0,ry,rz));},
  cyl(t,cx,cy,cz,r,len,color,axis='z',seg=14){
   const rx=axis==='z'?Math.PI/2:0,rz=axis==='x'?Math.PI/2:0;
   push(t,new THREE.CylinderGeometry(r,r,len,seg),color,M(cx,cy,cz,rx,0,rz));},
  cone(t,cx,cy,cz,r,len,color,rz=0){
   push(t,new THREE.ConeGeometry(r,len,12),color,M(cx,cy,cz,0,0,rz));},
  ball(t,cx,cy,cz,r,color,sx=1,sy=1,sz=1){
   push(t,new THREE.SphereGeometry(r,12,9),color,M(cx,cy,cz,0,0,0,sx,sy,sz));},
  torus(t,cx,cy,cz,r,tube,color,arc=Math.PI*2,rz=0,ry=0){
   push(t,new THREE.TorusGeometry(r,tube,7,18,arc),color,M(cx,cy,cz,0,ry,rz));},
  // extruded side profile [[x,y]...] across width (z), optional z offset
  profile(t,pts,width,color,zoff=0){
   const hw=width/2,pos=[],col=[];
   const c=new THREE.Color(color);
   const tri=(a,b,d)=>{pos.push(...a,...b,...d);
    for(let i=0;i<3;i++)col.push(c.r,c.g,c.b);};
   const n=pts.length;
   for(let i=1;i<n-1;i++){ // caps (fan; profiles kept convex-ish)
    tri([pts[0][0],pts[0][1],zoff+hw],[pts[i][0],pts[i][1],zoff+hw],
        [pts[i+1][0],pts[i+1][1],zoff+hw]);
    tri([pts[0][0],pts[0][1],zoff-hw],[pts[i+1][0],pts[i+1][1],zoff-hw],
        [pts[i][0],pts[i][1],zoff-hw]);}
   for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];
    tri([a[0],a[1],zoff-hw],[b[0],b[1],zoff-hw],[b[0],b[1],zoff+hw]);
    tri([a[0],a[1],zoff-hw],[b[0],b[1],zoff+hw],[a[0],a[1],zoff+hw]);}
   targets[t].push(...pos);(targets[t+'C']??=[]).push(...col);
  },
  finish(){
   const out={};
   for(const t of['body','trim']){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',
     new THREE.Float32BufferAttribute(targets[t],3));
    const cols=targets[t+'C']||[];
    g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
    g.computeVertexNormals();out[t]=g;}
   return out;}
 };
 return B;
}

// ---------- shared parts ----------
function wheel(B,x,z,r,w,style='steel',hub=CHROME){
 if(style==='spoke'||style==='wood'){
  const rimC=style==='wood'?WOOD_D:IRON;
  B.torus('trim',x,r,z,r-0.035,0.045,style==='wood'?rimC:WHEEL);
  B.cyl('trim',x,r,z,r*0.22,w+0.05,rimC,'z',10);
  const spokes=style==='wood'?12:14;
  for(let i=0;i<spokes;i++){const a=i/spokes*Math.PI;
   B.box('trim',x,r,z,(r-0.05)*2,0.035,w*0.55,rimC,a);}
  return;
 }
 B.cyl('trim',x,r,z,r,w,WHEEL,'z',18);
 if(style==='whitewall')for(const s of[-1,1])
  B.torus('trim',x,r,z+s*(w/2+0.005),r*0.68,r*0.16,0xe9e4d4);
 B.cyl('trim',x,r,z,r*0.52,w+0.03,style==='alloy'?0x9aa0a6:0x3a3d40,'z',14);
 B.cyl('trim',x,r,z,r*0.2,w+0.07,hub,'z',10);
 if(style==='alloy')for(let i=0;i<5;i++){const a=i/5*Math.PI;
  B.box('trim',x,r,z,r*1.05,0.07,w+0.045,0xb8bec4,a);}
}
function wheelSet(B,L,W,r,style,wb=null){
 const fx=wb?wb/2:L/2-0.85,rx=wb?-wb/2:-L/2+0.85;
 for(const x of[rx,fx])for(const z of[-W/2+0.13,W/2-0.13]){
  B.cyl('trim',x,r,z+(z>0?-0.04:0.04),r+0.1,0.2,0x141518,'z',18); // arch shadow
  wheel(B,x,z,r,Math.min(0.3,r*0.72),style);}
 return[rx,fx];
}
function fenders(B,xs,W,r,color=BLACK,body=false){
 for(const x of xs)for(const z of[-W/2+0.13,W/2-0.13])
  B.torus(body?'body':'trim',x,r+0.02,z,r+0.1,0.11,color,Math.PI,0);
}
function lamps(B,x,W,y,r=0.11,style='round'){
 for(const z of[-W/2+0.28,W/2-0.28]){
  if(style==='rect')B.box('trim',x,y,z,0.07,r*1.5,r*2.6,LAMP);
  else if(style==='led')B.box('trim',x,y,z,0.06,0.09,r*3.4,0xeaf4ff);
  else B.ball('trim',x,y,z,r,LAMP,0.7,1,1);
  B.box('trim',-x+0.02,y-0.04,z,0.06,r*1.1,r*1.8,RED_L);}
}
function bumpers(B,L,W,y=0.42,chrome=true){
 const c=chrome?CHROME:BLACK;
 B.box('trim',L/2+0.1,y,0,0.14,0.17,W*0.96,c);
 B.box('trim',-L/2-0.1,y,0,0.14,0.17,W*0.96,c);
}
function glassCabin(B,pts,W,roofColor,pillar=BLACK){
 B.profile('trim',pts,W-0.14,GLASS);
 const top=Math.max(...pts.map(p=>p[1]));
 const xs=pts.map(p=>p[0]);
 const paintRoof=roofColor==='paint';
 B.box(paintRoof?'body':'trim',(Math.min(...xs)+Math.max(...xs))/2,top+0.04,0,
  (Math.max(...xs)-Math.min(...xs))*0.94,0.1,W-0.04,paintRoof?0xffffff:roofColor);
 for(const z of[-W/2+0.02,W/2-0.02])
  B.box('trim',(Math.min(...xs)+Math.max(...xs))/2,top-0.03,z,
   (Math.max(...xs)-Math.min(...xs))*0.9,0.045,0.03,CHROME);
 for(const x of[Math.min(...xs)+0.06,Math.max(...xs)-0.06])
  for(const z of[-W/2+0.05,W/2-0.05])
   B.box('trim',x,top-0.24,z,0.09,0.52,0.07,pillar);
}
function sideTrim(B,L,W,y,color=CHROME,len=null){
 for(const z of[-W/2-0.012,W/2+0.012])
  B.box('trim',0,y,z,len||L*0.92,0.055,0.025,color);
}
function doorLines(B,xs,W,y0,y1){
 for(const x of xs)for(const z of[-W/2-0.008,W/2+0.008])
  B.box('trim',x,(y0+y1)/2,z,0.03,y1-y0,0.018,0x22242a);
}
function mirrors(B,x,W,y){
 for(const z of[-W/2-0.09,W/2+0.09]){
  B.box('trim',x,y,z,0.05,0.16,0.1,BLACK);
  B.box('trim',x-0.035,y,z,0.02,0.13,0.08,CHROME);}
}
function horse(B,x0,color,scale=1){
 const s=scale;
 B.ball('trim',x0,1.22*s,0,0.52*s,color,1.85,0.78,0.62);          // barrel
 B.box('trim',x0+0.88*s,1.5*s,0,0.72*s,0.3*s,0.27*s,color,-0.66); // neck
 B.box('trim',x0+1.28*s,1.74*s,0,0.52*s,0.23*s,0.21*s,color,-0.35);// head
 B.cone('trim',x0+1.12*s,2.02*s,-0.09*s,0.055*s,0.2*s,color,0.25); // ears
 B.cone('trim',x0+1.12*s,2.02*s,0.09*s,0.055*s,0.2*s,color,0.25);
 B.box('trim',x0+0.82*s,1.72*s,0,0.72*s,0.16*s,0.09*s,0x2a2018,-0.72); // mane
 for(const [lx,lz] of[[-0.68,-0.2],[-0.68,0.2],[0.64,-0.2],[0.64,0.2]]){
  B.cyl('trim',x0+lx*s,0.52*s,lz*s,0.085*s,1.04*s,color,'y',8);
  B.cyl('trim',x0+lx*s,0.05*s,lz*s,0.1*s,0.1*s,0x2a2622,'y',8);}
 B.box('trim',x0-1.02*s,1.18*s,0,0.3*s,0.78*s,0.13*s,0x2a2018,0.35); // tail
 B.torus('trim',x0+0.55*s,1.24*s,0,0.42*s,0.045*s,0x3a2a1c);        // collar
 B.box('trim',x0-0.05*s,1.58*s,0,0.5*s,0.1*s,0.6*s,0x4a3423);       // saddle pad
}
const HORSES=[0x5a3a26,0x3a2a1e,0x232323,0x7a4a2a,0x8a8378,0x6e4a30];

// ---------- variant catalogue ----------
// key: [class, label, from, to, weight, [L,W,H]]
export const VEHICLE_VARIANTS={
 'wagon-farm':['wagon','farm wagon',1850,1935,34,[7.2,1.9,2.3]],
 'wagon-dray':['wagon','dray wagon',1850,1930,30,[7.2,1.95,2.2]],
 'wagon-delivery':['wagon','covered delivery wagon',1870,1935,22,[7,1.85,2.6]],
 'wagon-lumber':['wagon','lumber wagon',1850,1925,14,[7.6,1.9,2.2]],
 'carriage-buggy':['carriage','buggy',1850,1930,42,[5.6,1.65,2.0]],
 'carriage-surrey':['carriage','surrey',1870,1925,26,[5.8,1.7,2.15]],
 'carriage-cab':['carriage','enclosed cab',1870,1925,20,[5.7,1.7,2.25]],
 'carriage-stage':['carriage','stagecoach',1850,1910,12,[6.4,1.9,2.7]],
 'streetcar-horse':['streetcar','horse streetcar',1866,1901,10,[8.5,2.4,3.1]],
 'streetcar-electric':['streetcar','electric streetcar',1886,1931,10,[11,2.6,3.5]],
 'brass-runabout':['brass','brass runabout',1900,1918,34,[3.9,1.65,1.85]],
 'brass-touring':['brass','brass touring',1905,1922,44,[4.4,1.75,1.95]],
 'brass-closed':['brass','brass closed car',1912,1925,22,[4.3,1.75,2.0]],
 'modelt-touring':['modelt','touring car',1908,1940,42,[3.7,1.68,1.92]],
 'modelt-roadster':['modelt','roadster',1908,1938,18,[3.6,1.68,1.82]],
 'modelt-closed':['modelt','closed sedan',1915,1945,40,[3.7,1.7,1.95]],
 'sedan30-sedan':['sedan30','1930s sedan',1928,1952,46,[4.7,1.82,1.76]],
 'sedan30-coupe':['sedan30','1930s coupe',1928,1950,24,[4.6,1.8,1.7]],
 'sedan30-fastback':['sedan30','1940s fastback',1938,1958,20,[4.9,1.9,1.68]],
 'sedan30-woody':['sedan30','woody wagon',1935,1955,10,[4.9,1.9,1.8]],
 'sedan50-sedan':['sedan50','1950s sedan',1949,1966,42,[5.15,2.0,1.52]],
 'sedan50-hardtop':['sedan50','1950s hardtop',1950,1966,26,[5.2,2.02,1.46]],
 'sedan50-wagon':['sedan50','1950s wagon',1949,1968,22,[5.25,2.0,1.58]],
 'sedan50-convertible':['sedan50','1950s convertible',1949,1965,10,[5.15,2.0,1.38]],
 'car60-sedan':['car60','1960s sedan',1960,1976,36,[5.3,2.0,1.44]],
 'car60-muscle':['car60','muscle coupe',1964,1976,24,[5.0,1.95,1.34]],
 'car60-compact':['car60','1960s compact',1960,1976,20,[4.55,1.8,1.4]],
 'car60-wagon':['car60','1960s wagon',1960,1978,20,[5.35,2.0,1.5]],
 'car70-land':['car70','1970s land yacht',1970,1984,34,[5.55,2.05,1.42]],
 'car70-coupe':['car70','personal-luxury coupe',1970,1985,24,[5.3,2.0,1.36]],
 'car70-wagon':['car70','woodgrain wagon',1970,1986,22,[5.55,2.02,1.52]],
 'car70-compact':['car70','1970s compact',1970,1985,20,[4.45,1.78,1.38]],
 'car80-sedan':['car80','1980s boxy sedan',1980,1996,42,[4.7,1.82,1.42]],
 'car80-hatch':['car80','1980s hatchback',1980,1996,24,[4.2,1.75,1.4]],
 'car80-minivan':['car80','early minivan',1984,1998,22,[4.55,1.85,1.72]],
 'car80-wagon':['car80','1980s wagon',1980,1996,12,[4.85,1.85,1.48]],
 'car90-sedan':['car90','1990s aero sedan',1990,2008,44,[4.85,1.86,1.46]],
 'car90-minivan':['car90','1990s minivan',1990,2010,26,[4.95,1.92,1.76]],
 'car90-coupe':['car90','1990s coupe',1990,2006,18,[4.65,1.82,1.34]],
 'car90-wagon':['car90','1990s wagon',1990,2006,12,[4.9,1.86,1.5]],
 'modern-sedan':['modern','modern sedan',2000,2100,42,[4.85,1.9,1.48]],
 'modern-hatch':['modern','modern hatchback',2005,2100,26,[4.45,1.85,1.52]],
 'modern-ev':['modern','electric sedan',2015,2100,20,[4.8,1.9,1.46]],
 'modern-compact':['modern','modern compact',2000,2100,12,[4.25,1.78,1.5]],
 'suv-boxy':['suv','boxy SUV',1984,2008,30,[4.65,1.9,1.78]],
 'suv-crossover':['suv','crossover',2005,2100,44,[4.75,1.92,1.7]],
 'suv-large':['suv','large SUV',1995,2100,18,[5.15,2.02,1.86]],
 'suv-ev':['suv','electric crossover',2018,2100,8,[4.7,1.92,1.66]],
 'pickup-early':['pickup','early pickup',1925,1952,22,[4.9,1.85,1.85]],
 'pickup-50s':['pickup','1950s stepside pickup',1948,1968,20,[5.0,1.95,1.88]],
 'pickup-70s':['pickup','1970s pickup',1968,1988,20,[5.3,2.0,1.9]],
 'pickup-90s':['pickup','extended-cab pickup',1988,2008,18,[5.45,2.0,1.92]],
 'pickup-crew':['pickup','modern crew-cab pickup',2004,2100,20,[5.85,2.05,1.98]],
 'truck-stake':['truck','stake truck',1912,1965,18,[7.2,2.4,2.9]],
 'truck-box':['truck','box truck',1935,2100,26,[8.6,2.5,3.4]],
 'truck-dump':['truck','dump truck',1930,2100,16,[7.6,2.5,3.1]],
 'truck-tanker':['truck','tanker',1935,2100,16,[9.4,2.5,3.3]],
 'truck-van':['truck','cargo van',1964,2100,14,[5.4,2.0,2.15]],
 'truck-semi':['truck','semi tractor-trailer',1950,2100,10,[16.5,2.55,3.9]],
 'bus-coach-early':['bus','early motorcoach',1927,1955,24,[9.2,2.45,2.95]],
 'bus-transit-round':['bus','rounded transit bus',1940,1978,30,[10.6,2.55,3.05]],
 'bus-transit-boxy':['bus','boxy transit bus',1978,2008,26,[11,2.55,3.05]],
 'bus-lowfloor':['bus','low-floor bus',2000,2100,20,[12,2.55,3.0]],
 'bus-school':['bus','school bus',1935,2100,14,[11.4,2.5,3.05]],
};
export function variantDims(key){
 const v=VEHICLE_VARIANTS[key];return v?v[5]:[4.8,1.9,1.5];}
export function pickVariant(cls,era,rnd){
 const opts=Object.entries(VEHICLE_VARIANTS).filter(([,v])=>
  v[0]===cls&&era>=v[2]-2&&era<=v[3]+6);
 if(!opts.length){ // nearest-era fallback for the class
  const all=Object.entries(VEHICLE_VARIANTS).filter(([,v])=>v[0]===cls);
  all.sort((a,b)=>Math.abs(era-(a[1][2]+a[1][3])/2)-
                  Math.abs(era-(b[1][2]+b[1][3])/2));
  return all.length?all[0][0]:'modern-sedan';}
 let s=0;for(const[,v]of opts)s+=v[4];
 let r=rnd()*s;
 for(const[k,v]of opts){r-=v[4];if(r<=0)return k;}
 return opts[0][0];
}

// ---------- per-variant geometry ----------
function buildVariant(B,key){
 const [cls,,from]=VEHICLE_VARIANTS[key];
 const horseCol=HORSES[(key.length*7+from)%HORSES.length];
 switch(key){
 // ----- horse-drawn -----
 case 'wagon-farm': case 'wagon-dray': case 'wagon-lumber':{
  const L=key==='wagon-lumber'?4.6:3.9;
  B.box('body',-1.35,1.12,0,L,0.62,1.78);
  B.box('trim',-1.35,0.72,0,L+0.15,0.16,1.55,WOOD_D);
  for(const z of[-0.92,0.92])B.box('trim',-1.35,1.42,z,L,0.1,0.07,WOOD);
  for(let i=0;i<5;i++)B.box('trim',-1.35-L/2+0.3+i*(L-0.6)/4,1.12,-0.9,0.09,0.62,0.05,WOOD_D),
   B.box('trim',-1.35-L/2+0.3+i*(L-0.6)/4,1.12,0.9,0.09,0.62,0.05,WOOD_D);
  for(const[x,r]of[[-2.85,0.72],[0.25,0.5]])for(const z of[-0.97,0.97])
   wheel(B,x,z,r,0.1,'wood');
  B.box('trim',0.62,1.32,0,0.55,0.1,1.5,WOOD);           // driver bench
  B.box('trim',0.42,1.62,0,0.09,0.55,1.5,WOOD_D);
  if(key==='wagon-lumber')for(let i=0;i<4;i++)
   B.box('trim',-1.5,1.62+i*0.17,(i%2?0.32:-0.32),4.9,0.15,0.55,0x9a7a52);
  else{B.cyl('trim',-2.2,1.78,-0.42,0.34,0.72,0x8a6a44,'y',12);
   B.cyl('trim',-2.2,1.78,0.42,0.34,0.72,0x74604a,'y',12);
   B.box('trim',-0.9,1.72,0.3,0.75,0.6,0.75,0xa08a62);
   B.box('trim',-0.85,1.66,-0.45,0.65,0.48,0.6,0x8a7a5c);}
  horse(B,2.15,horseCol,1.02);
  if(key==='wagon-dray')horse(B,2.15,HORSES[3],1.02), // pair: offset twin
   B.ball('trim',2.15,1.24,0.62,0.52,HORSES[3],1.85,0.78,0.62);
  B.box('trim',1.05,0.95,-0.55,1.7,0.08,0.09,WOOD);
  B.box('trim',1.05,0.95,0.55,1.7,0.08,0.09,WOOD);
  break;}
 case 'wagon-delivery':{
  B.box('body',-1.25,1.62,0,3.5,1.85,1.8);
  B.profile('trim',[[-3.05,2.52],[-2.6,2.78],[0.15,2.78],[0.52,2.52]],1.86,WOOD_D);
  B.box('trim',0.56,1.85,0,0.08,1.15,1.55,GLASS);
  for(const z of[-0.92,0.92])B.box('trim',-1.3,1.95,z,2.7,0.85,0.04,CREAM);
  for(const[x,r]of[[-2.6,0.68],[0.15,0.48]])for(const z of[-0.94,0.94])
   wheel(B,x,z,r,0.1,'wood');
  B.box('trim',0.78,1.3,0,0.5,0.1,1.45,WOOD);
  horse(B,2.2,horseCol,1.0);
  B.box('trim',1.15,0.92,-0.52,1.6,0.08,0.09,WOOD);
  B.box('trim',1.15,0.92,0.52,1.6,0.08,0.09,WOOD);
  break;}
 case 'carriage-buggy': case 'carriage-surrey':{
  B.profile('body',[[-1.95,0.92],[-1.85,1.32],[0.25,1.32],[0.5,0.98]],1.5);
  B.box('trim',-0.55,1.42,0,1.5,0.16,1.35,0x4a2e2e);      // seat
  B.box('trim',-1.28,1.68,0,0.12,0.62,1.35,0x4a2e2e);
  if(key==='carriage-surrey'){
   B.box('trim',-0.45,2.14,0,2.0,0.08,1.62,0x2e2a26);
   for(const x of[-1.3,0.4])for(const z of[-0.74,0.74])
    B.cyl('trim',x,1.76,z,0.035,0.76,IRON,'y',6);}
  else B.profile('trim',[[-1.95,1.5],[-1.7,2.02],[-0.75,2.06],[-0.55,1.5]],1.5,0x2e2a26);
  for(const[x,r]of[[-1.7,0.64],[0.35,0.44]])for(const z of[-0.84,0.84])
   wheel(B,x,z,r,0.08,'spoke');
  B.box('trim',0.72,0.95,0,0.45,0.3,1.2,WOOD_D);           // dash/footboard
  horse(B,2.0,horseCol,0.98);
  B.box('trim',1.05,0.88,-0.5,1.5,0.07,0.08,WOOD);
  B.box('trim',1.05,0.88,0.5,1.5,0.07,0.08,WOOD);
  break;}
 case 'carriage-cab': case 'carriage-stage':{
  const stage=key==='carriage-stage',L=stage?3.4:2.7,H=stage?2.62:2.2;
  B.profile('body',[[-L/2-0.7,0.95],[-L/2-0.55,H],[0.55,H],[0.85,0.98]],stage?1.85:1.62);
  for(const z of[-(stage?0.94:0.82),(stage?0.94:0.82)]){
   B.box('trim',-0.75,H-0.42,z,1.35,0.62,0.04,GLASS2);
   B.box('trim',-0.75,1.28,z,1.05,0.05,0.03,CHROME);}
  B.box('trim',-0.95,H+0.1,0,L*0.82,0.14,stage?1.95:1.72,WOOD_D);
  if(stage){B.box('trim',-0.95,H+0.34,0,2.2,0.36,1.5,0x8a6a44);
   B.cyl('trim',-0.2,H+0.3,0.4,0.3,0.5,0x74604a,'y',10);}
  B.box('trim',1.02,1.42,0,0.55,0.12,1.45,WOOD);           // driver box
  B.box('trim',0.8,1.78,0,0.1,0.62,1.45,WOOD_D);
  for(const[x,r]of[[-L/2-0.35,0.7],[0.6,0.47]])
   for(const z of[-(stage?0.99:0.87),(stage?0.99:0.87)])wheel(B,x,z,r,0.09,'wood');
  horse(B,2.35,horseCol,1.0);
  B.ball('trim',2.35,1.24,0.64,0.52,HORSES[1],1.85,0.78,0.62); // pair mate
  B.box('trim',1.35,0.92,-0.55,1.6,0.08,0.09,WOOD);
  B.box('trim',1.35,0.92,0.55,1.6,0.08,0.09,WOOD);
  break;}
 case 'streetcar-horse': case 'streetcar-electric':{
  const el=key==='streetcar-electric',L=el?11:8.5;
  B.box('body',0,1.95,0,L,2.35,2.55);
  B.profile('trim',[[-L/2+0.5,3.12],[-L/2+1.3,3.42],[L/2-1.3,3.42],[L/2-0.5,3.12]],2.25,0x3a3630);
  B.box('trim',0,0.62,0,L-0.7,0.5,2.3,IRON);
  const n=el?9:7;
  for(let i=0;i<n;i++){const x=-L/2+1.1+i*(L-2.2)/(n-1);
   for(const z of[-1.29,1.29])B.box('trim',x,2.38,z,0.82,0.92,0.04,GLASS2);}
  for(const z of[-1.29,1.29])B.box('trim',0,1.28,z,L*0.94,0.34,0.03,CREAM);
  for(const x of[-L/2+0.02,L/2-0.02])B.box('trim',x,2.3,0,0.05,1.0,1.5,GLASS2);
  if(el){B.cyl('trim',-0.8,3.85,0,0.045,1.5,IRON,'x',6);
   B.box('trim',-1.55,4.18,0,0.5,0.07,0.3,IRON);}
  else horse(B,L/2+1.9,horseCol,1.0);
  break;}
 // ----- brass / Model T -----
 case 'brass-runabout': case 'brass-touring': case 'brass-closed':{
  const L=key==='brass-touring'?4.4:4.1,W=1.72;
  B.profile('body',[[-L/2,0.62],[-L/2,1.18],[0.55,1.18],[1.15,1.28],[L/2-0.15,1.24],[L/2,0.66]],W-0.12);
  B.box('trim',L/2-0.02,1.06,0,0.22,0.92,1.18,BRASS);      // brass radiator
  B.box('trim',L/2+0.1,1.06,0,0.05,0.72,0.95,0x3a3325);
  const xs=wheelSet(B,L,W,0.43,'spoke',2.75);
  fenders(B,xs,W,0.43,BLACK);
  for(const z of[-W/2-0.02,W/2+0.02])B.box('trim',-0.1,0.58,z,2.4,0.07,0.3,IRON);
  for(const z of[-0.72,0.72]){B.cyl('trim',L/2-0.28,1.42,z,0.13,0.2,BRASS,'x',10);
   B.ball('trim',L/2-0.16,1.42,z,0.1,LAMP,0.7,1,1);}
  if(key==='brass-closed')
   glassCabin(B,[[-1.85,1.16],[-1.8,1.98],[0.35,1.98],[0.62,1.16]],W,'paint');
  else{
   B.box('trim',-0.95,1.3,0,1.5,0.28,1.4,0x4a3428);       // seats
   B.box('trim',-1.62,1.58,0,0.14,0.7,1.4,0x4a3428);
   if(key==='brass-touring'){B.box('trim',0.05,1.3,0,0.7,0.24,1.35,0x4a3428);
    B.box('trim',-0.32,1.56,0,0.12,0.66,1.35,0x4a3428);}
   B.profile('trim',[[-1.95,1.55],[-1.72,2.02],[-0.6,2.04],[-0.38,1.6]],W-0.16,0x2a2622);
   B.box('trim',0.68,1.52,0,0.05,0.62,1.42,GLASS2);        // windshield
  }
  break;}
 case 'modelt-touring': case 'modelt-roadster': case 'modelt-closed':{
  const L=3.7,W=1.68;
  B.profile('body',[[-L/2,0.58],[-L/2,1.14],[0.5,1.14],[1.05,1.24],[L/2-0.12,1.2],[L/2,0.62]],W-0.1);
  B.box('trim',L/2-0.02,1.02,0,0.2,0.88,1.08,BLACK);
  B.box('trim',L/2+0.09,1.02,0,0.05,0.68,0.85,0x33383c);
  const xs=wheelSet(B,L,W,0.4,'spoke',2.55);
  fenders(B,xs,W,0.4,BLACK);
  for(const z of[-W/2-0.02,W/2+0.02])B.box('trim',-0.05,0.55,z,2.2,0.07,0.3,IRON);
  for(const z of[-0.68,0.68]){B.cyl('trim',L/2-0.24,1.34,z,0.11,0.18,BLACK,'x',10);
   B.ball('trim',L/2-0.13,1.34,z,0.09,LAMP,0.7,1,1);}
  if(key==='modelt-closed')
   glassCabin(B,[[-1.7,1.12],[-1.64,1.92],[0.32,1.92],[0.58,1.12]],W,'paint');
  else{
   B.box('trim',-0.85,1.26,0,1.35,0.26,1.32,0x33291f);
   B.box('trim',-1.48,1.54,0,0.13,0.68,1.32,0x33291f);
   if(key==='modelt-touring'){B.box('trim',0.08,1.26,0,0.62,0.22,1.28,0x33291f);
    B.box('trim',-0.26,1.52,0,0.11,0.64,1.28,0x33291f);}
   else B.box('trim',-1.72,1.02,0,0.42,0.34,1.15,BLACK);   // turtle deck
   B.profile('trim',[[-1.78,1.5],[-1.56,1.96],[-0.5,1.98],[-0.28,1.56]],W-0.18,0x22201e);
   B.box('trim',0.62,1.48,0,0.05,0.6,1.36,GLASS2);
  }
  break;}
 // ----- 1930s/40s -----
 case 'sedan30-sedan': case 'sedan30-coupe': case 'sedan30-fastback':
 case 'sedan30-woody':{
  const fb=key==='sedan30-fastback',woody=key==='sedan30-woody';
  const L=fb||woody?4.9:4.7,W=woody||fb?1.9:1.82;
  B.profile('body',[[-L/2,0.42],[-L/2,0.98],[-0.4,1.04],[1.15,1.08],
   [L/2-0.35,1.0],[L/2,0.72],[L/2,0.44]],W-0.1);
  const xs=wheelSet(B,L,W,0.4,'steel',2.95);
  fenders(B,xs,W,0.4,BLACK);
  for(const z of[-W/2-0.01,W/2+0.01])B.box('trim',-0.05,0.5,z,2.15,0.08,0.3,BLACK);
  B.box('trim',L/2-0.06,0.86,0,0.16,0.72,1.05,CHROME);     // upright grille
  for(const z of[-0.72,0.72])B.ball('trim',L/2-0.32,1.14,z,0.13,LAMP,0.8,1,1);
  bumpers(B,L,W,0.4);
  if(woody){
   glassCabin(B,[[-2.3,1.0],[-2.22,1.74],[0.55,1.74],[0.95,1.02]],W,WOOD_D);
   for(const z of[-W/2-0.015,W/2+0.015]){
    B.box('trim',-0.9,0.78,z,3.1,0.62,0.03,0xa87c50);
    for(let i=0;i<5;i++)B.box('trim',-2.3+i*0.72,0.78,z,0.09,0.62,0.04,WOOD_D);}
  }else if(fb)
   glassCabin(B,[[-2.25,0.98],[-1.55,1.62],[0.45,1.64],[1.0,1.04]],W,'paint');
  else glassCabin(B,[[-1.75,1.0],[-1.6,1.72],[0.45,1.72],[0.92,1.04]],
    W,'paint');
  doorLines(B,[-0.85,0.35],W,0.5,1.02);
  break;}
 // ----- 1950s -----
 case 'sedan50-sedan': case 'sedan50-hardtop': case 'sedan50-wagon':
 case 'sedan50-convertible':{
  const wagon=key==='sedan50-wagon',conv=key==='sedan50-convertible';
  const L=wagon?5.25:5.15,W=2.0;
  B.profile('body',[[-L/2,0.4],[-L/2,0.92],[-1.2,1.0],[1.3,1.02],
   [L/2-0.3,0.94],[L/2,0.66],[L/2,0.42]],W-0.08);
  // tailfins
  for(const z of[-W/2+0.1,W/2-0.1])
   B.profile('body',[[-L/2-0.05,0.82],[-L/2+0.75,1.02],[-L/2+0.8,0.86]],0.14,0xffffff,z);
  wheelSet(B,L,W,0.38,'whitewall',3.05);
  B.box('trim',L/2-0.04,0.72,0,0.14,0.42,1.62,CHROME);     // grille
  lamps(B,L/2-0.06,W,0.94,0.12);
  bumpers(B,L,W,0.44);
  sideTrim(B,L,W,0.78,CHROME);
  if(wagon){
   glassCabin(B,[[-2.5,0.98],[-2.42,1.54],[0.55,1.54],[1.02,1.0]],W,CREAM);
   for(const z of[-W/2-0.012,W/2+0.012])
    B.box('trim',-1.0,0.72,z,2.9,0.44,0.025,0xa87c50);     // woodgrain panel
  }else if(conv){
   B.box('trim',-0.35,1.06,0,2.3,0.16,1.66,0x5a2e2e);
   B.box('trim',0.92,1.24,0,0.06,0.5,1.6,GLASS2);
   B.profile('trim',[[-1.72,1.02],[-1.5,1.34],[-0.95,1.36],[-0.8,1.04]],W-0.2,0x2a2622);
  }else glassCabin(B,[[-1.85,0.98],[-1.25,1.46],[0.55,1.46],[1.08,1.0]],
    W,key==='sedan50-hardtop'?CREAM:0xe8e2d2);
  doorLines(B,[-0.95,0.3],W,0.48,0.98);
  mirrors(B,0.95,W,1.14);
  break;}
 // ----- 1960s -----
 case 'car60-sedan': case 'car60-muscle': case 'car60-compact':
 case 'car60-wagon':{
  const muscle=key==='car60-muscle',compact=key==='car60-compact',
        wagon=key==='car60-wagon';
  const L=compact?4.55:muscle?5.0:wagon?5.35:5.3,W=compact?1.8:2.0;
  B.profile('body',[[-L/2,0.4],[-L/2,0.9],[0.9,0.98],[L/2-0.25,0.9],
   [L/2,0.6],[L/2,0.42]],W-0.08);
  if(muscle)B.box('trim',1.35,1.02,0,0.85,0.13,0.72,BLACK); // hood scoop
  wheelSet(B,L,W,0.38,muscle?'alloy':'whitewall',compact?2.7:3.05);
  B.box('trim',L/2-0.04,0.7,0,0.13,0.4,1.66,CHROME);
  lamps(B,L/2-0.05,W,0.86,0.11);
  bumpers(B,L,W,0.42);
  sideTrim(B,L,W,0.72,CHROME);
  if(wagon)glassCabin(B,[[-2.55,0.96],[-2.46,1.46],[0.5,1.46],[1.0,0.98]],W,CREAM);
  else if(muscle)glassCabin(B,[[-1.9,0.94],[-1.15,1.3],[0.45,1.3],[1.05,0.96]],W,'paint');
  else glassCabin(B,[[-1.8,0.96],[-1.2,1.4],[0.5,1.4],[1.02,0.98]],
    W,compact?'paint':CREAM);
  doorLines(B,[-0.9,0.32],W,0.46,0.94);
  mirrors(B,0.9,W,1.08);
  break;}
 // ----- 1970s -----
 case 'car70-land': case 'car70-coupe': case 'car70-wagon':
 case 'car70-compact':{
  const wagon=key==='car70-wagon',compact=key==='car70-compact',
        coupe=key==='car70-coupe';
  const L=compact?4.45:coupe?5.3:5.55,W=compact?1.78:2.03;
  B.profile('body',[[-L/2,0.4],[-L/2,0.92],[1.1,0.98],[L/2-0.2,0.9],
   [L/2,0.58],[L/2,0.42]],W-0.08);
  wheelSet(B,L,W,0.38,compact?'steel':'whitewall',compact?2.6:3.2);
  B.box('trim',L/2-0.03,0.72,0,0.15,0.48,1.5,CHROME);
  lamps(B,L/2-0.05,W,0.84,0.115,'rect');
  bumpers(B,L,W,0.44);
  sideTrim(B,L,W,0.66,CHROME);
  if(wagon){
   glassCabin(B,[[-2.65,0.98],[-2.56,1.48],[0.5,1.48],[1.02,1.0]],W,0x6a4a34);
   for(const z of[-W/2-0.012,W/2+0.012])
    B.box('trim',-1.05,0.7,z,3.0,0.46,0.025,0x8a6238);     // woodgrain
  }else if(coupe){
   glassCabin(B,[[-1.85,0.96],[-1.3,1.34],[0.4,1.34],[1.05,0.98]],W,0x3a2c22);
   for(const z of[-W/2-0.01,W/2+0.01])
    B.box('trim',-1.28,1.16,z,0.34,0.3,0.03,GLASS);        // opera window
  }else glassCabin(B,[[-1.9,0.96],[-1.35,1.38],[0.5,1.38],[1.05,0.98]],
    W,compact?'paint':0x4a3a2c);                              // vinyl roof
  doorLines(B,[-0.95,0.35],W,0.46,0.94);
  mirrors(B,0.95,W,1.1);
  break;}
 // ----- 1980s -----
 case 'car80-sedan': case 'car80-hatch': case 'car80-minivan':
 case 'car80-wagon':{
  const van=key==='car80-minivan',hatch=key==='car80-hatch',
        wagon=key==='car80-wagon';
  const L=van?4.55:hatch?4.2:wagon?4.85:4.7,W=van?1.85:1.82;
  if(van){
   B.profile('body',[[-L/2,0.42],[-L/2,1.66],[1.15,1.68],[L/2-0.25,1.05],
    [L/2,0.78],[L/2,0.44]],W-0.08);
   for(const z of[-W/2-0.01,W/2+0.01]){
    B.box('trim',-0.55,1.32,z,3.0,0.52,0.03,GLASS);
    B.box('trim',-0.2,0.72,z,3.6,0.2,0.025,0x8a9098);}     // two-tone cladding
   B.box('trim',1.72,1.32,0,0.55,0.6,1.6,GLASS);
  }else{
   B.profile('body',[[-L/2,0.4],[-L/2,0.9],[1.05,0.96],[L/2-0.2,0.86],
    [L/2,0.56],[L/2,0.42]],W-0.08);
   if(wagon)glassCabin(B,[[-2.32,0.94],[-2.24,1.44] ,[0.5,1.44],[1.0,0.96]],W,'paint');
   else if(hatch)glassCabin(B,[[-1.95,0.92],[-1.15,1.36],[0.45,1.36],[0.98,0.94]],W,'paint');
   else glassCabin(B,[[-1.65,0.94],[-1.15,1.38],[0.5,1.38],[1.0,0.96]],W,'paint');
  }
  wheelSet(B,L,W,0.36,'steel',2.65);
  lamps(B,L/2-0.04,W,0.8,0.11,'rect');
  bumpers(B,L,W,0.42,false);
  sideTrim(B,L,W,0.62,BLACK);
  doorLines(B,[-0.8,0.3],W,0.46,0.92);
  mirrors(B,0.9,W,1.06);
  break;}
 // ----- 1990s -----
 case 'car90-sedan': case 'car90-minivan': case 'car90-coupe':
 case 'car90-wagon':{
  const van=key==='car90-minivan',coupe=key==='car90-coupe',
        wagon=key==='car90-wagon';
  const L=van?4.95:coupe?4.65:wagon?4.9:4.85,W=van?1.92:1.86;
  if(van){
   B.profile('body',[[-L/2,0.42],[-L/2,1.7],[0.95,1.72],[L/2-0.55,1.12],
    [L/2,0.72],[L/2,0.44]],W-0.08);
   for(const z of[-W/2-0.01,W/2+0.01]){
    B.box('trim',-0.6,1.36,z,3.2,0.54,0.03,GLASS);
    B.box('trim',-0.2,0.68,z,3.8,0.24,0.025,0x6a7078);}
   B.profile('trim',[[1.15,1.68],[1.95,1.14],[2.05,1.68]],W-0.3,GLASS);
  }else{
   B.profile('body',[[-L/2,0.4],[-L/2+0.12,0.88],[1.15,0.94],[L/2-0.35,0.8],
    [L/2,0.54],[L/2,0.42]],W-0.08);
   if(wagon)glassCabin(B,[[-2.35,0.92],[-2.2,1.44],[0.55,1.44],[1.08,0.94]],W,'paint');
   else if(coupe)glassCabin(B,[[-1.95,0.9],[-1.2,1.28],[0.5,1.28],[1.1,0.92]],W,'paint');
   else glassCabin(B,[[-1.85,0.92],[-1.25,1.4],[0.55,1.4],[1.1,0.94]],W,'paint');
  }
  wheelSet(B,L,W,0.37,'alloy',2.8);
  lamps(B,L/2-0.1,W,0.78,0.1,'rect');
  bumpers(B,L,W,0.42,false);
  doorLines(B,[-0.85,0.32],W,0.46,0.9);
  mirrors(B,0.95,W,1.06);
  break;}
 // ----- modern -----
 case 'modern-sedan': case 'modern-hatch': case 'modern-ev':
 case 'modern-compact':{
  const ev=key==='modern-ev',hatch=key==='modern-hatch',
        compact=key==='modern-compact';
  const L=compact?4.25:hatch?4.45:4.85,W=compact?1.78:1.9;
  B.profile('body',[[-L/2,0.38],[-L/2+0.18,0.86],[1.2,0.94],[L/2-0.4,0.78],
   [L/2,0.5],[L/2,0.4]],W-0.08);
  if(hatch)glassCabin(B,[[-2.05,0.9],[-1.3,1.46],[0.55,1.46],[1.12,0.94]],W,'paint');
  else glassCabin(B,[[-1.9,0.9],[-1.25,1.42],[0.6,1.42],[1.18,0.94]],W,'paint');
  wheelSet(B,L,W,0.38,'alloy',compact?2.55:2.85);
  if(!ev)B.box('trim',L/2-0.12,0.68,0,0.1,0.3,1.25,0x22262c); // grille
  else B.box('trim',L/2-0.1,0.66,0,0.08,0.22,1.3,0xd8dde2);   // blank EV nose
  lamps(B,L/2-0.14,W,0.84,0.1,'led');
  sideTrim(B,L,W,0.6,0x2c3036);
  doorLines(B,[-0.85,0.35],W,0.44,0.9);
  mirrors(B,1.0,W,1.08);
  break;}
 // ----- SUV -----
 case 'suv-boxy': case 'suv-crossover': case 'suv-large': case 'suv-ev':{
  const boxy=key==='suv-boxy',large=key==='suv-large',ev=key==='suv-ev';
  const L=large?5.15:boxy?4.65:4.75,W=large?2.02:1.92,H=large?1.86:boxy?1.78:1.7;
  B.profile('body',[[-L/2,0.44],[-L/2,1.14],[1.15,1.16],[L/2-0.35,1.04],
   [L/2,0.72],[L/2,0.46]],W-0.08);
  glassCabin(B,[[-L/2+0.12,1.12],[-L/2+0.2,H-0.06],[0.62,H-0.06],[1.18,1.14]],W,'paint');
  for(const z of[-W/2-0.01,W/2+0.01])
   B.box('trim',-0.1,0.58,z,L*0.9,0.2,0.025,boxy?0x3a3e42:0x22262c);
  for(const z of[-0.62,0.62])B.box('trim',-0.55,H-0.16,z,L*0.55,0.05,0.07,0x3a3e42);
  wheelSet(B,L,W,0.42,'alloy',2.85);
  if(!ev)B.box('trim',L/2-0.05,0.82,0,0.12,0.44,1.35,0x22262c);
  lamps(B,L/2-0.08,W,0.98,0.11,ev?'led':'rect');
  bumpers(B,L,W,0.46,false);
  doorLines(B,[-0.9,0.3],W,0.5,1.15);
  mirrors(B,0.95,W,H-0.42);
  break;}
 // ----- pickup -----
 case 'pickup-early': case 'pickup-50s': case 'pickup-70s':
 case 'pickup-90s': case 'pickup-crew':{
  const early=key==='pickup-early',crew=key==='pickup-crew',
        ext=key==='pickup-90s';
  const L=early?4.9:key==='pickup-50s'?5.0:key==='pickup-70s'?5.3:crew?5.85:5.45;
  const W=early?1.85:2.02,bedL=crew?1.85:ext?2.0:2.35;
  const cabX=L/2-bedL-0.95;
  B.profile('body',[[cabX-1.0,0.44],[cabX-1.0,1.02],[L/2-0.3,1.04],
   [L/2,0.72],[L/2,0.46]],W-0.08);                        // front clip
  B.box('body',-L/2+bedL/2,0.86,0,bedL,0.72,W-0.1);        // bed walls
  B.box('trim',-L/2+bedL/2,1.24,0,bedL-0.14,0.06,W-0.34,0x2e3236); // bed floor
  if(early||key==='pickup-50s')
   for(const z of[-W/2+0.08,W/2-0.08]){                    // stepside fenders
    B.torus('body',-L/2+0.95,0.46,z,0.56,0.15,0xffffff,Math.PI,0);
    B.box('trim',-L/2+0.15,0.62,z,0.7,0.08,0.34,BLACK);}
  const cabLen=crew?2.05:ext?1.75:1.45;
  glassCabin(B,[[cabX-cabLen/2,1.0],[cabX-cabLen/2+0.08,1.82],
   [cabX+cabLen/2-0.25,1.82],[cabX+cabLen/2+0.18,1.02]],W,early?BLACK:0x24262a);
  B.box('body',cabX,0.78,0,cabLen+0.25,0.62,W-0.08);
  wheelSet(B,L,W,0.44,crew||ext?'alloy':'steel',L-1.9);
  B.box('trim',L/2-0.05,0.78,0,0.13,0.46,1.4,early?BLACK:CHROME);
  lamps(B,L/2-0.07,W,0.94,0.115,early?'round':'rect');
  bumpers(B,L,W,0.46,!early);
  doorLines(B,[cabX-0.35,cabX+0.45],W,0.5,1.0);
  mirrors(B,cabX+0.62,W,1.42);
  if(crew)B.box('trim',-L/2+bedL/2,1.3,0,bedL-0.2,0.05,W-0.3,0x1e2126); // tonneau
  break;}
 // ----- truck -----
 case 'truck-stake': case 'truck-box': case 'truck-dump':
 case 'truck-tanker': case 'truck-van': case 'truck-semi':{
  if(key==='truck-van'){
   const L=5.4,W=2.0;
   B.profile('body',[[-L/2,0.42],[-L/2,2.02],[1.35,2.04],[L/2-0.55,1.2],
    [L/2,0.74],[L/2,0.44]],W-0.08);
   for(const z of[-W/2-0.01,W/2+0.01])B.box('trim',1.55,1.52,z,1.15,0.62,0.03,GLASS);
   B.profile('trim',[[1.3,2.0],[L/2-0.6,1.24],[L/2-0.52,2.0]],W-0.36,GLASS);
   wheelSet(B,L,W,0.4,'steel',3.3);
   lamps(B,L/2-0.06,W,0.86,0.11,'rect');bumpers(B,L,W,0.44,false);
   mirrors(B,1.85,W,1.55);break;}
  const semi=key==='truck-semi';
  const L=semi?16.5:key==='truck-box'?8.6:key==='truck-tanker'?9.4:
          key==='truck-dump'?7.6:7.2,W=2.5;
  const cabX=semi?L/2-1.7:L/2-1.25;
  // cab
  B.profile('body',[[cabX-1.15,0.5],[cabX-1.1,2.55],[cabX+0.75,2.6],
   [cabX+1.2,1.5],[cabX+1.25,0.55]],W-0.16);
  for(const z of[-W/2+0.06,W/2-0.06])
   B.box('trim',cabX+0.25,2.08,z,1.25,0.72,0.04,GLASS);
  B.box('trim',cabX+1.28,1.05,0,0.1,0.85,1.7,CHROME);
  lamps(B,cabX+1.24,W,0.92,0.13,'rect');
  bumpers(B,L,W,0.5);
  mirrors(B,cabX+0.85,W,2.2);
  const bedX0=-L/2,bedX1=cabX-1.35,bedL=bedX1-bedX0,bedC=(bedX0+bedX1)/2;
  if(key==='truck-box'||semi){
   B.box('trim',bedC,semi?2.25:2.05,0,bedL,semi?2.9:2.7,W-0.06,0xe8e8e6);
   B.box('trim',bedC,0.68,0,bedL,0.3,W-0.3,IRON);
   for(const z of[-W/2-0.005,W/2+0.005])
    B.box('trim',bedC,1.15,z,bedL*0.96,0.16,0.02,0xb8bcc0);
  }else if(key==='truck-tanker'){
   B.cyl('trim',bedC,1.95,0,1.18,bedL-0.4,0xc9ced2,'x',18);
   B.ball('trim',bedX0+0.25,1.95,0,1.18,0xc9ced2,0.45,1,1);
   B.box('trim',bedC,0.72,0,bedL,0.34,W-0.4,IRON);
   for(let i=0;i<3;i++)B.torus('trim',bedX0+1.4+i*(bedL-2.8)/2,1.95,0,1.2,0.05,0x8a9096,Math.PI*2,0,Math.PI/2);
   // torus default in XY plane: rotate to wrap x-axis tank
  }else if(key==='truck-dump'){
   B.profile('body',[[bedX0,1.05],[bedX0,2.75],[bedX1,2.75],[bedX1,1.05]],W-0.1);
   B.box('trim',bedC,2.78,0,bedL-0.3,0.1,W-0.4,0x4a4238);
   B.box('trim',bedC,0.7,0,bedL,0.32,W-0.35,IRON);
  }else{ // stake
   B.box('trim',bedC,1.02,0,bedL,0.18,W-0.15,WOOD_D);
   for(const z of[-W/2+0.06,W/2-0.06]){
    for(let i=0;i<7;i++)B.box('trim',bedX0+0.3+i*(bedL-0.6)/6,1.85,z,0.09,1.55,0.07,WOOD);
    B.box('trim',bedC,2.55,z,bedL,0.1,0.07,WOOD);
    B.box('trim',bedC,1.85,z,bedL,0.09,0.06,WOOD);}
   B.box('trim',bedC-0.6,1.55,-0.4,2.2,0.85,1.1,0x8a6a44);
   B.cyl('trim',bedC+1.3,1.5,0.45,0.42,0.85,0x74604a,'y',12);
  }
  const axles=semi?[-L/2+1.6,-L/2+3.1,cabX-1.9,cabX+0.55]:
    key==='truck-stake'?[-L/2+1.15,cabX+0.5]:[-L/2+1.5,-L/2+3.0,cabX+0.5];
  for(const x of axles)for(const z of[-W/2+0.16,W/2-0.16])
   wheel(B,x,z,0.52,0.34,'steel');
  break;}
 // ----- bus -----
 case 'bus-coach-early': case 'bus-transit-round': case 'bus-transit-boxy':
 case 'bus-lowfloor': case 'bus-school':{
  const school=key==='bus-school',early=key==='bus-coach-early',
        round=key==='bus-transit-round';
  const L=key==='bus-lowfloor'?12:school?11.4:early?9.2:10.8,W=2.55;
  const H=early?2.95:3.05;
  B.profile('body',[[-L/2,0.48],[-L/2,H-0.32],[-L/2+0.7,H],[L/2-0.9,H],
   [L/2-0.15,H-0.55],[L/2,1.15],[L/2,0.5]],W-0.08);
  const n=Math.floor(L/1.18);
  for(let i=0;i<n;i++){const x=-L/2+0.95+i*1.18;
   for(const z of[-W/2-0.01,W/2+0.01])
    B.box('trim',x,H-0.72,z,0.94,0.78,0.03,GLASS2);}
  B.box('trim',L/2-0.28,H-0.78,0,0.5,1.05,2.05,GLASS);
  B.box('trim',L/2-0.06,0.92,0,0.12,0.62,1.7,early?CHROME:0x2c3036);
  lamps(B,L/2-0.04,W,0.98,0.13,early?'round':'rect');
  bumpers(B,L,W,0.5,early);
  sideTrim(B,L,W,1.18,school?BLACK:CHROME);
  if(school){for(const z of[-0.8,0.8]){
    B.ball('trim',L/2-0.1,H-0.22,z,0.13,RED_L,0.7,1,1);
    B.ball('trim',L/2-0.1,H-0.22,z*0.45,0.13,AMBER,0.7,1,1);}}
  if(round)B.box('trim',0,H+0.04,0,L*0.55,0.12,1.5,0xd8d4c8);
  if(key==='bus-lowfloor')B.box('trim',-0.5,H+0.1,0,4.6,0.24,1.7,0x9aa0a6);
  wheelSet(B,L,W,0.5,'steel',L-3.1);
  mirrors(B,L/2-0.5,W,H-0.6);
  break;}
 default: // fallback modern sedan shape
  buildVariant(B,'modern-sedan');
 }
}

// ---------- role overlays (generic liveries, no badges/text) ----------
function roleOverlay(B,key,role){
 const [L,W,H]=variantDims(key);
 if(role==='taxi'){
  B.box('trim',-0.25,H+0.13,0,0.72,0.24,0.34,CREAM);
  B.box('trim',-0.25,H+0.13,0,0.74,0.1,0.36,BLACK);
  for(const z of[-W/2-0.02,W/2+0.02])
   for(let i=0;i<9;i++)B.box('trim',-L/2+0.55+i*(L-1.1)/8,0.66,z,
    (L-1.1)/9,0.15,0.02,i%2?BLACK:WHITE);
 }else if(role==='police'){
  for(const z of[-W/2-0.015,W/2+0.015])
   B.box('trim',-0.3,0.78,z,2.3,0.58,0.025,WHITE);
  if(H>1.9){ // SUV/van light bar
   B.box('trim',0,H+0.1,0,0.42,0.16,1.35,BLACK);
   B.box('trim',0,H+0.1,-0.36,0.4,0.17,0.58,RED_L);
   B.box('trim',0,H+0.1,0.36,0.4,0.17,0.58,0x2a4ad8);
  }else{
   B.box('trim',-0.25,H+0.1,0,0.4,0.15,1.3,BLACK);
   B.box('trim',-0.25,H+0.1,-0.35,0.38,0.16,0.56,RED_L);
   B.box('trim',-0.25,H+0.1,0.35,0.38,0.16,0.56,0x2a4ad8);}
 }else if(role==='fire'){
  // ladder + hose bed + bell/beacon (truck/pickup/wagon bodies)
  for(const z of[-0.42,0.42])B.box('trim',-0.7,H+0.22,z,L*0.62,0.09,0.09,CHROME);
  for(let i=0;i<10;i++)B.box('trim',-0.7-L*0.3+i*L*0.62/9,H+0.22,0,0.07,0.07,0.9,CHROME);
  B.box('trim',-0.7,H+0.02,0,L*0.6,0.16,1.5,0x8a7a5c);
  B.ball('trim',L/2-0.7,H+0.18,0,0.17,BRASS,1,1.15,1);
  for(const z of[-W/2-0.015,W/2+0.015])
   B.box('trim',-0.4,1.05,z,L*0.66,0.2,0.025,CREAM);
 }else if(role==='ambulance'){
  for(const z of[-W/2-0.015,W/2+0.015]){
   B.box('trim',-0.3,1.08,z,L*0.8,0.26,0.025,RED_L);
   B.box('trim',-0.3,1.08,z,0.62,0.62,0.03,WHITE);
   B.box('trim',-0.3,1.08,z,0.2,0.52,0.04,RED_L);
   B.box('trim',-0.3,1.08,z,0.52,0.2,0.04,RED_L);}
  B.ball('trim',0.6,H+0.14,0,0.15,RED_L,1,0.85,1);
 }
}

export function buildVehicle(THREE,key,role=''){
 const B=makeBuilder(THREE);
 buildVariant(B,key);
 if(role)roleOverlay(B,key,role);
 return B.finish();
}
export function roleColor(role,era){
 if(role==='taxi')return era<1950?0x1c1c1e:0xf2c230;
 if(role==='police')return era<1985?0x1a1c22:0xf0f0ee;
 if(role==='fire')return 0xb02828;
 if(role==='ambulance')return 0xf2f2ee;
 return null;
}
export function pickRole(cls,key,era,rnd){
 const r=rnd();
 if(cls==='truck'&&era>=1910&&r<0.035)return 'fire';
 if(cls==='wagon'&&era<1925&&r<0.03)return 'fire';
 if((cls==='truck'||cls==='suv'||cls==='modern')&&era>=1935&&r<0.05)
  return 'ambulance';
 if(['sedan30','sedan50','car60','car70','car80','car90','modern','suv']
    .includes(cls)&&era>=1920){
  if(r<0.028)return 'taxi';
  if(r<0.052)return 'police';}
 return '';
}
