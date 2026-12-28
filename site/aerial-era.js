/* Port Huron Time Machine — satellite ground by era
 * the maintainer 2026-12-27: "I'd like to have the satellite image disappear
 * when it is not relevant for the year/era" + "with the aerials
 * matching the ground for the era if one exists, if one does not
 * then make the ground look realistic based on what would likely
 * be there" + "only use the images if its open source and free"
 * (Google/other satellite = reference look-only, never shipped).
 *
 * Shipped open/free epochs (half-res chunks, same 1 km grid):
 *   west (cx<3): NAIP 2022 / NAIP 2014 / NAIP 2005 (USDA public
 *     domain) + NAPP 1998 colour-infrared recolored to approximate
 *     natural colour (public domain, approximation labelled)
 *   east (cx>=3): SWOOP 2025 / 2015 / 2010 / 2006 (OGL-Ontario;
 *     2006+2010 added 2026-12-27 on the maintainer's "Add SWOOP 2006/2010
 *     free" tap, from LIO historic tile services, attribution in
 *     manifest/LICENSE). East ground before ~1997 (9 yr before
 *     the 2006 flight) is modeled era ground, labelled.
 * Pre-1998 west / pre-2006 east have no open epoch here (MSU
 * archive $30/frame, USGS frames account-gated, Ontario pre-2006
 * fee/archive) -> procedural modeled era ground (fields/forest/
 * marsh/town-lot tones by era, estimated, labelled in About).
 *
 * Relevance: nearest epoch wins (ties prefer the older epoch);
 * full strength within 4 years of the flight, smooth fade to
 * modeled ground by 9 years away. So present-day satellite is
 * gone in deep past eras instead of showing modern roads/lots
 * under an 1850 town.
 * Option: checkbox in era panel / Deck D-pad left / ?aerial=always
 * keeps present-day satellite at every era (previous behaviour);
 * default on = era ground. Persisted like trees/ghosts. */
(function(){
 'use strict';
 var WEST=[
  {year:2022,dir:'aerial',label:'NAIP 2022'},
  {year:2014,dir:'aerial-2014',label:'NAIP 2014'},
  {year:2005,dir:'aerial-2005',label:'NAIP 2005'},
  {year:1998,dir:'aerial-1998',label:'NAPP 1998 (CIR recolored, approx.)'}];
 var EAST=[
  {year:2025,dir:'aerial',label:'SWOOP 2025'},
  {year:2015,dir:'aerial-2014',label:'SWOOP 2015'},
  {year:2010,dir:'aerial-2010',label:'SWOOP 2010'},
  {year:2006,dir:'aerial-2006',label:'SWOOP 2006'}];
 function pick(year,list){
  var best=null,bd=1e9;
  for(var i=0;i<list.length;i++){
   var d=Math.abs(year-list[i].year);
   if(d<bd||(d===bd&&best&&list[i].year<best.year)){best=list[i];bd=d;}
  }
  var t=bd<=4?1:bd>=9?0:(9-bd)/5;
  var alpha=t*t*(3-2*t); /* smoothstep fade */
  return {year:best.year,dir:best.dir,label:best.label,
          dist:bd,alpha:alpha};
 }
 var on=true;
 try{var q=new URLSearchParams(location.search);
  if(q.has('aerial'))on=q.get('aerial')!=='always'&&q.get('aerial')!=='0';
  else if(localStorage.getItem('phtm-aerial-always')==='1')on=false;
 }catch(e){}
 window.PHTMAerialEra={on:on,WEST:WEST,EAST:EAST,
  describe:function(year,eraOn){
   if(eraOn===false)return{
    west:{year:2022,dir:'aerial',label:'NAIP 2022',dist:Math.abs(year-2022),alpha:1},
    east:{year:2025,dir:'aerial',label:'SWOOP 2025',dist:Math.abs(year-2025),alpha:1}};
   return {west:pick(year,WEST),east:pick(year,EAST)};},
  set:function(v,persist){
   window.PHTMAerialEra.on=!!v;
   if(persist!==false){try{localStorage.setItem(
    'phtm-aerial-always',v?'0':'1')}catch(e){}}
   var cb=document.getElementById('aerialEraOn');
   if(cb)cb.checked=!!v;
   if(window.__aerialApply)window.__aerialApply(!!v);}};
 /* checkbox in the era panel, after Ghosts (or Trees if no ghosts) */
 function addCheckbox(){
  if(document.getElementById('aerialEraOn'))return;
  var anchor=document.getElementById('ghostsOn')||
             document.getElementById('vegOn');
  if(!anchor)return;
  var anchorLabel=anchor.closest('label');
  var label=document.createElement('label');
  label.innerHTML='<span><svg viewBox="0 0 24 24" '+
   'style="width:18px;height:18px;vertical-align:middle;fill:none;'+
   'stroke:currentColor;stroke-width:2">'+
   '<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/></svg> '+
   '<input type="checkbox" id="aerialEraOn"> '+
   'Satellite ground by era</span><b>D-pad &#9664;</b>';
  anchorLabel.parentNode.insertBefore(label,anchorLabel.nextSibling);
  var cb=label.querySelector('#aerialEraOn');
  cb.checked=window.PHTMAerialEra.on;
  cb.addEventListener('change',function(e){
   window.PHTMAerialEra.set(e.target.checked);});
 }
 if(document.readyState==='loading')
  document.addEventListener('DOMContentLoaded',addCheckbox);
 else addCheckbox();
 /* Deck/gamepad D-pad left (button 14); up=trees, down=ghosts */
 var padPrev=false;
 setInterval(function(){
  try{
   var gp=navigator.getGamepads?
    Array.prototype.find.call(navigator.getGamepads(),
     function(g){return g&&g.connected;}):null;
   var left=!!(gp&&gp.buttons&&gp.buttons[14]&&
    gp.buttons[14].pressed);
   if(left&&!padPrev)
    window.PHTMAerialEra.set(!window.PHTMAerialEra.on);
   padPrev=left;
  }catch(e){}
 },120);
})();
