/* Port Huron Time Machine — ghosts visibility toggle
 * the maintainer 2026-12-27: "make seeing ghosts an option"
 * Ghosts = demolished-landmark foundation ghosts + unknown-year
 * buildings shown translucent in past eras (estimates, not evidence)
 * + ghost-state era labels. Default ON = previous behaviour.
 * State: ?ghosts=0/1 URL wins, else persisted choice, else shown.
 * Controls: checkbox in era panel, G key, Deck/gamepad D-pad down.
 * Registry mirrors PHTMVegetation: modules register ghost objects
 * (demolished slabs, plaza foundations, Sarnia General site,
 * unknown-year highrise shells); index.html __ghostApply handles
 * unknown-year building buckets, era-ghost materials, storefront
 * ghost materials and floating ghost labels. */
(function(){
 'use strict';
 var on=true;
 try{var q=new URLSearchParams(location.search);
  if(q.has('ghosts'))on=q.get('ghosts')!=='0';
  else if(q.has('ghost'))on=q.get('ghost')!=='0';
  else if(localStorage.getItem('phtm-ghosts-hidden')==='1')on=false;
 }catch(e){}
 var list=[];
 window.PHTMGhosts={on:on,list:list,
  register:function(o){
   if(!o||!o.userData||o.userData.ghostObj)return o;
   o.userData.ghostObj=1;
   o.userData.ghostWas=o.visible!==false;
   /* keep ghost meshes out of the models-program static merge so
    * they stay individually toggleable */
   if(o.traverse)o.traverse(function(m){
    if(m.isMesh){m.userData.noMerge=true;m.userData.ghostObj=1;}});
   else if(o.isMesh)o.userData.noMerge=true;
   list.push(o);
   o.visible=window.PHTMGhosts.on&&o.userData.ghostWas;
   return o;},
  set:function(v,persist){
   window.PHTMGhosts.on=!!v;
   for(var i=list.length-1;i>=0;i--){var o=list[i];
    if(!o.parent){list.splice(i,1);continue;}
    o.visible=!!v&&o.userData.ghostWas!==false;}
   if(persist!==false){try{localStorage.setItem(
    'phtm-ghosts-hidden',v?'0':'1')}catch(e){}}
   var cb=document.getElementById('ghostsOn');
   if(cb)cb.checked=!!v;
   if(window.__ghostApply)window.__ghostApply(!!v);},
  counts:function(){return{on:window.PHTMGhosts.on,
   registered:list.length};}};
 /* checkbox in the era panel, right after Trees & bushes */
 function addCheckbox(){
  var veg=document.getElementById('vegOn');
  if(!veg||document.getElementById('ghostsOn'))return;
  var vegLabel=veg.closest('label');
  var label=document.createElement('label');
  label.innerHTML='<span><svg viewBox="0 0 24 24" '+
   'style="width:18px;height:18px;vertical-align:middle;fill:none;'+
   'stroke:currentColor;stroke-width:2;stroke-dasharray:3 2">'+
   '<path d="M5 21V8l7-5 7 5v13M5 21h14M10 21v-6h4v6"/></svg> '+
   '<input type="checkbox" id="ghostsOn"> '+
   'Ghosts (demolished / unknown-year)</span><b>G</b>';
  vegLabel.parentNode.insertBefore(label,vegLabel.nextSibling);
  var cb=label.querySelector('#ghostsOn');
  cb.checked=window.PHTMGhosts.on;
  cb.addEventListener('change',function(e){
   window.PHTMGhosts.set(e.target.checked);});
 }
 if(document.readyState==='loading')
  document.addEventListener('DOMContentLoaded',addCheckbox);
 else addCheckbox();
 addEventListener('keydown',function(e){
  if(e.target&&(e.target.tagName==='INPUT'||
     e.target.tagName==='TEXTAREA'))return;
  if(e.code==='KeyG')window.PHTMGhosts.set(!window.PHTMGhosts.on);});
 /* Deck/gamepad D-pad down (button 13); D-pad up is trees/bushes */
 var padPrev=false;
 setInterval(function(){
  try{
   var gp=navigator.getGamepads?
    Array.prototype.find.call(navigator.getGamepads(),
     function(g){return g&&g.connected;}):null;
   var down=!!(gp&&gp.buttons&&gp.buttons[13]&&
    gp.buttons[13].pressed);
   if(down&&!padPrev)
    window.PHTMGhosts.set(!window.PHTMGhosts.on);
   padPrev=down;
  }catch(e){}
 },120);
})();
