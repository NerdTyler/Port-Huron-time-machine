/* Port Huron Time Machine — rivers that look like rivers + swimming.
 * the maintainer 2026-12-25: "make sure the rivers actually look like rivers
 * with the player swimming in it".
 *
 * Water: one procedural shader replaces the flat Phong sheet/polygons.
 * Flow direction is geographic (St. Clair runs south out of Lake Huron,
 * Black River runs east to its mouth, the lake drifts south-west);
 * streaks/ripples advect along it. Depth colour comes from a DEM-derived
 * depth texture (shallow turquoise -> deep channel blue), foam gathers
 * where depth shoals at banks/dock walls, fresnel sky reflection + sun
 * glint, era clarity (tannin/industrial murk -> modern clear blue),
 * seasons ice fraction freezes the surface dressing. All dressing is
 * labelled estimated; shoreline/dock walls remain the surveyed OSM
 * polygons + bank walls from index.html.
 *
 * Swimming: walk off a bank/dock/beach into water deeper than ~0.55 m
 * and you swim — head above the surface, stroke bob/roll, splash rings,
 * visible body/arms looking down, current carries you downstream,
 * Space/touch-up surfaces, C/touch-down dives (underwater tint, no
 * death, no cold damage in any era), shallow water or a climb prompt
 * at banks/docks/ladders gets you out. Boats push you clear rather
 * than running you down. Mobile joystick + Deck sticks swim; the
 * on-screen Climb out button is 52 px.
 * Pure functions first (Node-selftestable), then init(ctx). */
(function (global) {
'use strict';

/* ---------------- pure geography / physics ---------------- */
function clamp(v,a,b){ return v<a?a:(v>b?b:v); }
function lerp(a,b,t){ return a+(b-a)*t; }
function smooth(a,b,x){ var t=clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); }

/* Scene metres: +x east, +z south, origin 43.0/-82.45, water y=0.
 * Current vectors are estimated dressing from the known hydrology:
 * St. Clair River flows south ~1.5-2 m/s in the channel (fast enough
 * that upstream swimming barely gains), Black River is slow and
 * eastward to its mouth, Lake Huron shore drift is gentle southward.
 * Speeds scale with depth so banks/eddies are calmer than mid-channel. */
function currentAt(x,z,depth){
  depth = depth==null?3:depth;
  var dScale = clamp(depth/4,0.25,1);
  /* Black River corridor: within ~300 m of its centreline (mouth
   * 2450,2900 running west-northwest); a bounding box would swallow
   * the St. Clair channel at the same latitudes. */
  var blackCentreZ = 2900 - Math.max(0,2450-x)*0.34;
  if (x<2520 && x>-9000 && Math.abs(z-blackCentreZ)<320){
    /* mouth near (2450,2900); flow bends east then south-east */
    var bend = smooth(1200,2450,x);
    var vx = lerp(0.42,0.30,bend), vz = lerp(0.05,0.30,bend);
    return { x:vx*dScale, z:vz*dScale, speed:Math.hypot(vx,vz)*dScale,
             water:'Black River', label:'estimated current' };
  }
  /* Lake Huron (north shore / open lake) */
  if (z<-900){
    return { x:-0.12*dScale, z:0.42*dScale, speed:0.44*dScale,
             water:'Lake Huron', label:'estimated current' };
  }
  /* St. Clair River main stem: south, fastest mid-channel x~2050-2600 */
  var chan = Math.exp(-Math.pow((x-2325)/520,2));
  var sp = (0.65+1.25*chan)*dScale;
  return { x:-0.08*sp, z:sp, speed:sp,
           water:'St. Clair River', label:'estimated current' };
}

/* Era water clarity 0..1 + tint. Estimated dressing prior:
 * pre-industrial tannin green-brown, sawmill/industrial murk at its
 * worst c.1880-1970, modern St. Clair famously clear blue. */
function clarityAt(eraYear){
  var y = eraYear==null?2026:eraYear;
  var c = y<1880?0.55 : y<1930?0.38 : y<1972?0.34 : y<1995?0.62 : 0.92;
  return { clarity:c,
    shallow: y<1972?[0.30,0.42,0.34]:[0.25,0.62,0.66],
    deep:    y<1972?[0.08,0.20,0.20]:[0.03,0.24,0.42],
    label:'estimated era clarity' };
}

/* Depth -> colour mix factor (0 shore .. 1 deep channel). */
function depthMix(depth){ return smooth(0.4,7.5,depth||0); }

/* Can the player be swimming here? ground = DEM height rel. water
 * (negative = bed below surface), feet = walk-surface height (a bridge
 * deck over water must NOT trigger swimming). */
function isSwimmable(ground,feet,opts){
  opts=opts||{};
  if (opts.fly||opts.inside||opts.driving) return false;
  if (ground>-0.55) return false;          /* wading depth or land */
  if (feet!=null && feet>1.1) return false; /* on a deck/dock above */
  return true;
}

/* One swim step (pure): input vector (unit-ish, world), current,
 * vertical intent -1 dive .. +1 surface. Returns new eye height and
 * displacement. Swim speed ~1.35 m/s, sprint stroke 2.1; current is
 * added in full, so the St. Clair wins against a lazy swimmer. */
var SWIM = { speed:1.35, sprint:2.1, eyeAbove:0.58, diveEye:-1.9,
             surfaceY:0.10 };
function swimStep(state,input,current,dt,opts){
  opts=opts||{};
  var sp = opts.sprint?SWIM.sprint:SWIM.speed;
  if (opts.ice) sp*=0.72; /* cold, floes: slower, never lethal */
  var dx=(input.x*sp+current.x)*dt, dz=(input.z*sp+current.z)*dt;
  var eye=state.eye;
  var target = input.vertical>0?SWIM.eyeAbove+0.22
             : input.vertical<0?SWIM.diveEye:SWIM.eyeAbove;
  eye += clamp(target-eye,-1.6*dt,1.6*dt);
  return { dx:dx, dz:dz, eye:eye,
           moving:Math.hypot(input.x,input.z)>0.08 };
}

/* ---------------- visual + interaction layer ---------------- */
var ctx=null, built=null, state=null;

var VERT = [
 'uniform float uTime; uniform float uIce;',
 'varying vec3 vWorld; varying float vCrest;',
 'float waveH(vec2 p,float t){',
 '  return sin(p.x*0.055+t*1.15)*0.028 + sin(p.y*0.043-t*0.9)*0.026',
 '       + sin((p.x+p.y)*0.021+t*0.55)*0.034; }',
 'void main(){',
 '  vec4 wp = modelMatrix*vec4(position,1.0);',
 '  float h = waveH(wp.xz,uTime)*(1.0-uIce*0.85);',
 '  wp.y += h; vCrest=h;',
 '  vWorld = wp.xyz;',
 '  gl_Position = projectionMatrix*viewMatrix*wp;',
 '}'].join('\n');

var FRAG = [
 'precision highp float;',
 'uniform float uTime,uIce,uClarity,uOpacity,uSunGlint;',
 'uniform vec3 uShallow,uDeep,uSky,uSunDir,uCamPos;',
 'uniform sampler2D uDepth; uniform vec4 uBounds;', /* x0,z0,x1,z1 */
 'varying vec3 vWorld; varying float vCrest;',
 'float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }',
 'float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);',
 '  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),',
 '             mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }',
 'vec2 flowAt(vec2 p){',
 '  float bc=2900.0-max(0.0,2450.0-p.x)*0.34;',
 '  if(p.x<2520.0 && abs(p.y-bc)<320.0) return vec2(0.85,0.18);', /* Black R east */
 '  if(p.y<-900.0) return vec2(-0.25,0.9);',                              /* lake drift S */
 '  return vec2(-0.08,1.0); }',                                           /* St Clair south */
 'void main(){',
 '  vec2 p=vWorld.xz;',
 '  vec2 uv=(p-uBounds.xy)/(uBounds.zw-uBounds.xy);',
 '  float depth=texture2D(uDepth,uv).r*16.0;', /* encoded 0..16 m */
 '  float dm=smoothstep(0.4,7.5,depth);',
 '  vec2 flow=flowAt(p);',
 '  float bc2=2900.0-max(0.0,2450.0-p.x)*0.34;',
 '  float speed = p.y<-900.0?0.5:(p.x<2520.0&&abs(p.y-bc2)<320.0?0.45:1.7);',
 '  vec2 adv=p-flow*uTime*speed;',
 '  float streak=noise(vec2(adv.x*0.045,adv.y*0.012));',
 '  float ripple=noise(adv*0.55)+0.5*noise(adv*1.7);',
 '  vec3 col=mix(uShallow,uDeep,dm);',
 '  col*=0.92+0.16*streak;',                       /* current streaks */
 '  col+=vec3(0.05,0.07,0.07)*smoothstep(0.75,1.15,ripple)*(1.0-uIce);',
 '  /* foam where depth shoals: banks, dock walls, beaches */',
 '  float foamBand=smoothstep(1.15,0.12,depth);',
 '  float foam=foamBand*smoothstep(0.45,0.8,',
 '     noise(p*0.9+vec2(uTime*0.35,-uTime*0.22))+0.35*sin(uTime*1.4+depth*9.0));',
 '  col=mix(col,vec3(0.92,0.97,0.98),clamp(foam,0.0,0.85)*(1.0-uIce*0.6));',
 '  /* fresnel sky reflection + sun glint */',
 '  vec3 viewDir=normalize(uCamPos-vWorld);',
 '  float fres=pow(1.0-max(viewDir.y,0.0),2.2);',
 '  col=mix(col,uSky,clamp(0.10+fres*0.55,0.0,0.72));',
 '  vec3 n=normalize(vec3((ripple-0.75)*0.22,1.0,(streak-0.5)*0.22));',
 '  vec3 hv=normalize(viewDir+normalize(uSunDir));',
 '  col+=vec3(1.0,0.95,0.82)*pow(max(dot(n,hv),0.0),90.0)*uSunGlint*(1.0-uIce);',
 '  /* ice floes: pale broken sheet, open leads stay dark */',
 '  float floe=smoothstep(0.42,0.62,noise(p*0.016)+0.35*noise(p*0.11));',
 '  col=mix(col,vec3(0.86,0.91,0.94),uIce*floe*0.92);',
 '  float alpha=uOpacity;',
 '  alpha=mix(alpha,0.97,uIce*floe);',
 '  alpha=mix(alpha,0.82,dm*uClarity*0.35);', /* clear deep water reads through */
 '  gl_FragColor=vec4(col,alpha);',
 '}'].join('\n');

function buildDepthTexture(THREE,groundY,bounds){
  var W=256,H=256,data=new Uint8Array(W*H*4);
  for(var j=0;j<H;j++)for(var i=0;i<W;i++){
    var x=bounds.x0+(bounds.x1-bounds.x0)*i/(W-1);
    var z=bounds.z0+(bounds.z1-bounds.z0)*j/(H-1);
    var depth=clamp(-groundY(x,z),0,16);
    var k=(j*W+i)*4;
    data[k]=Math.round(depth/16*255); data[k+1]=0; data[k+2]=0; data[k+3]=255;
  }
  var tex=new THREE.DataTexture(data,W,H);
  tex.needsUpdate=true;
  if(THREE.LinearFilter){tex.minFilter=THREE.LinearFilter;tex.magFilter=THREE.LinearFilter;}
  return tex;
}

function buildSwimmer(THREE){
  var g=new THREE.Group();
  var mat=function(c){return new THREE.MeshLambertMaterial({color:c});};
  /* torso mostly submerged, head above, arms stroke (visible looking
   * down / from a following view; first-person sees splash + arms) */
  var torso=new THREE.Mesh(new THREE.CapsuleGeometry?
    new THREE.CapsuleGeometry(0.21,0.85,3,8):new THREE.SphereGeometry(0.3,10,8),
    mat(0x2e5e7a));
  torso.rotation.x=Math.PI/2.25; torso.position.set(0,-0.12,0.25); g.add(torso);
  var head=new THREE.Mesh(new THREE.SphereGeometry(0.14,12,10),mat(0xd8a888));
  head.position.set(0,0.34,-0.42); g.add(head);
  var cap=new THREE.Mesh(new THREE.SphereGeometry(0.145,12,8,0,Math.PI*2,0,1.25),
    mat(0x8a2e2e));
  cap.position.copy(head.position); cap.position.y+=0.015; g.add(cap);
  var arms=[];
  for(var s=-1;s<=1;s+=2){
    var sh=new THREE.Group(); sh.position.set(0.24*s,0.05,-0.28);
    var arm=new THREE.Mesh(new THREE.CylinderGeometry(0.055,0.045,0.72,7),
      mat(0xd8a888));
    arm.position.y=-0.36; sh.add(arm); g.add(sh); arms.push(sh);
  }
  var legs=[];
  for(var s2=-1;s2<=1;s2+=2){
    var hip=new THREE.Group(); hip.position.set(0.11*s2,-0.18,0.72);
    var leg=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.05,0.8,7),
      mat(0x2e5e7a));
    leg.position.y=-0.4; hip.add(leg); g.add(hip); legs.push(hip);
  }
  /* splash / wake rings */
  var rings=[];
  for(var r=0;r<3;r++){
    var ring=new THREE.Mesh(new THREE.RingGeometry(0.55,0.72,28),
      new THREE.MeshBasicMaterial({color:0xeaf7fb,transparent:true,
        opacity:0,depthWrite:false,side:THREE.DoubleSide}));
    ring.rotation.x=-Math.PI/2; ring.position.y=0.05; g.add(ring); rings.push(ring);
  }
  g.visible=false;
  return {group:g,arms:arms,legs:legs,rings:rings,head:head};
}

function buildUI(){
  if(typeof document==='undefined')return null;
  var btn=document.createElement('button');
  btn.id='phtm-swim-climb'; btn.type='button';
  btn.textContent='Climb out';
  btn.setAttribute('aria-label','Climb out of the water');
  btn.style.cssText='position:fixed;left:50%;transform:translateX(-50%);'+
    'bottom:calc(118px + env(safe-area-inset-bottom));z-index:30;'+
    'min-width:132px;min-height:52px;padding:10px 18px;border-radius:999px;'+
    'border:1px solid rgba(255,255,255,.55);background:rgba(16,52,72,.88);'+
    'color:#eef7fb;font:600 16px system-ui,sans-serif;cursor:pointer;display:none';
  document.body.appendChild(btn);
  var status=document.createElement('div');
  status.id='phtm-swim-status'; status.setAttribute('aria-live','polite');
  status.style.cssText='position:fixed;left:50%;transform:translateX(-50%);'+
    'bottom:calc(178px + env(safe-area-inset-bottom));z-index:30;max-width:88vw;'+
    'padding:6px 12px;border-radius:999px;background:rgba(10,30,44,.72);'+
    'color:#e8f4f9;font:13px system-ui,sans-serif;text-align:center;display:none';
  document.body.appendChild(status);
  var tint=document.createElement('div');
  tint.id='phtm-underwater';
  tint.style.cssText='position:fixed;inset:0;z-index:12;pointer-events:none;'+
    'background:radial-gradient(ellipse at center,rgba(18,86,110,.38),'+
    'rgba(4,42,66,.72));opacity:0;transition:opacity .25s';
  document.body.appendChild(tint);
  return {climb:btn,status:status,tint:tint};
}

function init(context){
  ctx=context||{};
  if(!ctx.THREE||!ctx.scene||!ctx.player||!ctx.groundY)
    throw new Error('PHTMRivers.init needs {THREE,scene,player,groundY}');
  var THREE=ctx.THREE;
  var bounds=ctx.bounds||{x0:-3000,z0:-5200,x1:12500,z1:7400};
  var era=ctx.getEra?ctx.getEra():2026, cl=clarityAt(era);
  var uniforms={
    uTime:{value:0}, uIce:{value:0}, uClarity:{value:cl.clarity},
    uOpacity:{value:0.94}, uSunGlint:{value:0.8},
    uShallow:{value:new THREE.Color(cl.shallow[0],cl.shallow[1],cl.shallow[2])},
    uDeep:{value:new THREE.Color(cl.deep[0],cl.deep[1],cl.deep[2])},
    uSky:{value:new THREE.Color(0x9fc8de)},
    uSunDir:{value:new THREE.Vector3(-0.4,0.8,-0.35)},
    uCamPos:{value:new THREE.Vector3()},
    uDepth:{value:buildDepthTexture(THREE,ctx.groundY,bounds)},
    uBounds:{value:new THREE.Vector4(bounds.x0,bounds.z0,bounds.x1,bounds.z1)}
  };
  var waterMat=new THREE.ShaderMaterial({vertexShader:VERT,fragmentShader:FRAG,
    uniforms:uniforms,transparent:true,depthWrite:false,side:THREE.DoubleSide});
  /* Replace the flat base sheet (segmented so vertex waves exist) and
   * every surveyed polygon surface (renderOrder 1, y=0.24) with the
   * river shader. Bank/dock walls keep their Lambert material. */
  var replaced=0;
  if(ctx.waterMesh){
    var w=ctx.waterMesh;
    w.geometry.dispose();
    w.geometry=new THREE.PlaneGeometry((bounds.x1-bounds.x0)+3000,
      (bounds.z1-bounds.z0)+3000,96,96);
    w.geometry.rotateX(-Math.PI/2);
    w.rotation.set(0,0,0);
    w.position.set((bounds.x0+bounds.x1)/2,0.0,(bounds.z0+bounds.z1)/2);
    w.material=waterMat; w.renderOrder=1; replaced++;
  }
  ctx.scene.traverse(function(o){
    /* surveyed polygons share the flat Phong surfMat (0x24586e);
     * per-polygon surface level (waterline audit) is preserved */
    if(o.isMesh&&o.renderOrder===1&&o!==ctx.waterMesh&&o.material&&
       o.material.isMeshPhongMaterial&&o.material.color&&
       o.material.color.getHex()===0x24586e){
      o.material=waterMat; replaced++;
    }
  });
  var swimmer=buildSwimmer(THREE);
  ctx.scene.add(swimmer.group);
  var ui=buildUI();
  state={swimming:false,eye:SWIM.eyeAbove,phase:0,prevX:ctx.player.x,
    prevZ:ctx.player.z,climbTarget:null,roll:0,statusT:0,boatWarnT:0};
  built={uniforms:uniforms,waterMat:waterMat,swimmer:swimmer,ui:ui,
    replaced:replaced,bounds:bounds};
  if(ui)ui.climb.onclick=function(){climbOut();};
  return api;
}

function findClimbTarget(x,z){
  /* nearest land/dock edge within reach: sample rings, prefer low
   * banks and dock-height edges (<=2.4 m) a swimmer could haul onto */
  var best=null,bd=1e18;
  for(var r=1.2;r<=4.2;r+=0.8){
    for(var a=0;a<16;a++){
      var th=a/16*Math.PI*2;
      var nx=x+Math.cos(th)*r, nz=z+Math.sin(th)*r;
      var g=ctx.groundY(nx,nz);
      var surf=ctx.walkSurface?ctx.walkSurface(nx,nz,0):Math.max(g,0);
      var top=Math.max(g,surf>0.4&&surf<=2.6?surf:-99);
      if(g>-0.25&&g<=2.4||(surf>0.4&&surf<=2.6&&g<0.4)){
        var d=r+Math.abs(top)*0.4;
        if(d<bd){bd=d;best={x:nx,z:nz,y:Math.max(top,0)};}
      }
    }
    if(best)break;
  }
  return best;
}

function climbOut(){
  if(!state||!state.swimming||!state.climbTarget)return false;
  var t=state.climbTarget,p=ctx.player;
  p.x=t.x;p.z=t.z;
  if(ctx.setFeet)ctx.setFeet(t.y);
  p.y=t.y+1.7;
  state.swimming=false;state.eye=SWIM.eyeAbove;
  if(built){built.swimmer.group.visible=false;
    if(built.ui){built.ui.climb.style.display='none';
      built.ui.status.style.display='none';built.ui.tint.style.opacity=0;}}
  return true;
}

function inputVector(){
  var p=ctx.player,keys=ctx.keys||{};
  var sy=Math.sin(p.yaw),cy=Math.cos(p.yaw),mx=0,mz=0;
  if(keys.KeyW){mx-=sy;mz-=cy} if(keys.KeyS){mx+=sy;mz+=cy}
  if(keys.KeyA){mx-=cy;mz+=sy} if(keys.KeyD){mx+=cy;mz-=sy}
  var joy=ctx.joyVec,pad=ctx.padMove;
  if(joy&&(joy.x||joy.y)){mx+=(-sy)*(-joy.y)+cy*joy.x;mz+=(-cy)*(-joy.y)+(-sy)*joy.x;}
  if(pad&&(pad.x||pad.y)){mx+=(-sy)*(-pad.y)+cy*pad.x;mz+=(-cy)*(-pad.y)+(-sy)*pad.x;}
  var ml=Math.hypot(mx,mz);
  if(ml>1){mx/=ml;mz/=ml;}
  var vertical=0;
  if(keys.Space||ctx.touchUp&&ctx.touchUp())vertical=1;
  if(keys.KeyC||ctx.touchDown&&ctx.touchDown())vertical=-1;
  return {x:mx,z:mz,vertical:vertical,
          sprint:!!(keys.ShiftLeft||keys.ShiftRight)};
}

function tick(dt,simT){
  if(!ctx||!built)return;
  dt=clamp(dt||0.016,0,0.05);
  var p=ctx.player,u=built.uniforms;
  u.uTime.value=simT!=null?simT:u.uTime.value+dt;
  var era=ctx.getEra?ctx.getEra():2026,cl=clarityAt(era);
  u.uClarity.value=cl.clarity;
  u.uShallow.value.setRGB(cl.shallow[0],cl.shallow[1],cl.shallow[2]);
  u.uDeep.value.setRGB(cl.deep[0],cl.deep[1],cl.deep[2]);
  var ice=0;
  if(ctx.seasons&&ctx.seasons.getState)ice=ctx.seasons.getState().iceCover||0;
  u.uIce.value=ice;
  var tod=ctx.getTOD?ctx.getTOD():10;
  var day=clamp(Math.sin((tod-6)/12*Math.PI),0,1);
  u.uSunGlint.value=0.15+0.85*day;
  u.uSky.value.setRGB(0.35+0.35*day,0.52+0.28*day,0.66+0.22*day);
  if(ctx.camera)u.uCamPos.value.copy(ctx.camera.position);

  var ground=ctx.groundY(p.x,p.z);
  var feet=ctx.getFeet?ctx.getFeet():null;
  var blocked=p.fly||(ctx.isInside&&ctx.isInside())||
              (ctx.isDriving&&ctx.isDriving());
  if(!state.swimming){
    if(isSwimmable(ground,feet,{fly:blocked})){
      state.swimming=true;state.eye=SWIM.eyeAbove;state.phase=0;
      built.swimmer.group.visible=true;
    }else{state.prevX=p.x;state.prevZ=p.z;return;}
  }
  if(blocked){ /* flew / boarded / entered: leave the water state */
    state.swimming=false;built.swimmer.group.visible=false;
    if(built.ui){built.ui.climb.style.display='none';
      built.ui.status.style.display='none';built.ui.tint.style.opacity=0;}
    state.prevX=p.x;state.prevZ=p.z;return;
  }
  /* Undo the walk-speed displacement index applied this frame; swim
   * physics below owns movement while in the water. */
  p.x=state.prevX;p.z=state.prevZ;
  var depth=Math.max(0,-ctx.groundY(p.x,p.z));
  var cur=currentAt(p.x,p.z,depth);
  var inp=inputVector();
  var step=swimStep(state,inp,cur,dt,{sprint:inp.sprint,ice:ice>0.35});
  state.eye=step.eye;
  var nx=p.x+step.dx,nz=p.z+step.dz;
  /* shore collision: don't swim through banks/dock walls; sliding
   * along the edge is allowed, climbing is the prompt's job */
  if(ctx.groundY(nx,nz)>0.55){
    if(ctx.groundY(nx,p.z)<=0.55)nz=p.z;
    else if(ctx.groundY(p.x,nz)<=0.55)nx=p.x;
    else{nx=p.x;nz=p.z;}
  }
  p.x=nx;p.z=nz;
  /* boats: push the swimmer clear, never run them down */
  var boatNear=false;
  var boats=(global.__traffic&&global.__traffic.boats)||[];
  for(var i=0;i<boats.length;i++){
    var b=boats[i],bp=b.g&&b.g.position;if(!bp)continue;
    var dx=p.x-bp.x,dz=p.z-bp.z,d=Math.hypot(dx,dz);
    var clear=(b.len||11)/2+7;
    if(d<clear&&d>0.01){
      boatNear=true;
      var push=Math.min(clear-d,3.2*dt+0.4);
      p.x+=dx/d*push;p.z+=dz/d*push;
    }
  }
  /* shallow water = wade out automatically */
  ground=ctx.groundY(p.x,p.z);
  if(ground>-0.32){
    state.swimming=false;built.swimmer.group.visible=false;
    if(ctx.setFeet)ctx.setFeet(Math.max(ground,0));
    p.y=Math.max(ground,0)+1.7;
    if(built.ui){built.ui.climb.style.display='none';
      built.ui.status.style.display='none';built.ui.tint.style.opacity=0;}
    state.prevX=p.x;state.prevZ=p.z;return;
  }
  /* stroke animation + buoyancy */
  state.phase+=dt*(step.moving?5.2:2.0);
  var bob=Math.sin(state.phase*2)*0.055;
  p.y=SWIM.surfaceY+state.eye+bob;
  state.roll=Math.sin(state.phase)*(step.moving?0.055:0.02);
  var sw=built.swimmer;
  sw.group.position.set(p.x,SWIM.surfaceY+bob*0.7,p.z);
  sw.group.rotation.y=p.yaw+Math.PI; /* body trails behind heading */
  sw.group.rotation.z=state.roll;
  var stroke=step.moving?Math.sin(state.phase)*1.15:Math.sin(state.phase)*0.25;
  sw.arms[0].rotation.x=stroke-0.5;sw.arms[1].rotation.x=-stroke-0.5;
  sw.legs[0].rotation.x=Math.sin(state.phase*2.4)*0.45;
  sw.legs[1].rotation.x=-Math.sin(state.phase*2.4)*0.45;
  for(var r=0;r<sw.rings.length;r++){
    var ph=((state.phase*0.55)+r/sw.rings.length)%1;
    var sc=1+ph*2.6;
    sw.rings[r].scale.set(sc,sc,1);
    sw.rings[r].material.opacity=(step.moving?0.5:0.28)*(1-ph);
  }
  /* climb prompt + status + underwater tint */
  state.climbTarget=findClimbTarget(p.x,p.z);
  if(built.ui){
    built.ui.climb.style.display=state.climbTarget?'block':'none';
    built.ui.tint.style.opacity=state.eye<0.05?1:0;
    state.statusT-=dt;
    if(boatNear)state.boatWarnT=2.5;else state.boatWarnT-=dt;
    if(state.statusT<=0||state.boatWarnT>0){
      state.statusT=0.6;
      built.ui.status.style.display='block';
      built.ui.status.textContent=state.boatWarnT>0?
        'Boat close — pushed clear of its path':
        'Swimming · '+cur.water+' current '+cur.speed.toFixed(1)+
        ' m/s downstream (estimated)'+(ice>0.35?' · icy water, slower strokes':'')+
        ' · Space surface · C dive'+(state.climbTarget?' · climb out at the bank/dock':'');
    }
  }
  /* gamepad A climbs out (index padTick also uses A; only when a
   * climb target exists and no drive/enter prompt is competing) */
  if(state.climbTarget&&typeof navigator!=='undefined'&&navigator.getGamepads){
    var gp=[].slice.call(navigator.getGamepads()).find(function(g){return g&&g.connected;});
    if(gp&&gp.buttons[0]&&gp.buttons[0].pressed&&!state._padA)climbOut();
    state._padA=gp&&gp.buttons[0]&&gp.buttons[0].pressed;
  }
  state.prevX=p.x;state.prevZ=p.z;
}

var api={init:init,tick:tick,climbOut:climbOut,
  isSwimming:function(){return !!(state&&state.swimming);},
  roll:function(){return state?state.roll:0;},
  getState:function(){return state?{swimming:state.swimming,eye:state.eye,
    climb:!!state.climbTarget,replaced:built?built.replaced:0}:null;},
  currentAt:currentAt,clarityAt:clarityAt,depthMix:depthMix,
  isSwimmable:isSwimmable,swimStep:swimStep,SWIM:SWIM};
global.PHTMRivers=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
