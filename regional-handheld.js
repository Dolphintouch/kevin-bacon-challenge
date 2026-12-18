
"use strict";
window.RegionalHandheld=function({brand,grid,areas,point,current,canEnter,enter,walk,search}){
 const q=id=>document.getElementById(id),d=q("field-gps"),menu=q("gps-waypoint"),follow=q("gps-walk-next"),find=q("gps-search-here");
 let selected=0;
 const el=(id,x)=>q(id).textContent=x;
 function options(){
  menu.replaceChildren(...areas.map((a,i)=>{const o=document.createElement("option");o.value=i;o.disabled=!canEnter(i);o.textContent=grid[i]+" · "+a.name+(o.disabled?" (locked)":"");return o}));menu.value=String(selected);
 }
 function hops(i,key){
  const a=areas[i],todo=[[String(key),[]]],seen=new Set();
  while(todo.length){const [k,path]=todo.shift(),node=a.spots[k];if(seen.has(k)||!node)continue;seen.add(k);
    if(node.cache||node.hide)return path;
    for(const [label,next] of node.routes)todo.push([String(next),[...path,{label,key:next}]]);
  }return [];
 }
 function update(){
  const {area,key}=current(),home=areas[area],target=areas[selected];if(!home||!target)return;
  const t=point(selected,target.cacheKey),c=point(area,key);
  el("gps-target",t.readout);el("gps-current",c.readout);
  const here=area===selected, next=here?hops(area,key)[0]:null;
  const at=here&&String(key)===String(target.cacheKey);
  const dx=t.x-c.x,dy=t.y-c.y,bearing=(Math.atan2(dx,dy)*180/Math.PI+360)%360;
  const meters=Math.round(Math.hypot(dx,dy));
  el("gps-distance",at?"On target":(meters||1)+" m");
  el("gps-bearing",grid[selected]+" · "+(at?"Waypoint reached":"Bearing "+String(Math.round(bearing)%360).padStart(3,"0")+"°"));
  el("gps-direction",at?"Search for the hide nearby.":here?(next?.label||"Follow the painted trail."):("Head to "+target.name));
  q("gps-arrow").style.setProperty("--gps-angle",(at?0:bearing)+"deg");
  follow.disabled=at||!canEnter(selected);find.disabled=!at||!canEnter(selected);
 }
 el("regionalGpsBrand",brand+" RECEIVER · VIRTUAL FIX");
 q("regionalGpsClose").onclick=()=>d.close();
 menu.onchange=()=>{selected=Number(menu.value);el("gps-message","");update()};
 follow.onclick=()=>{
  if(!canEnter(selected))return;
  const {area,key}=current();
  if(area!==selected)enter(selected,false);
  else {const step=hops(area,key)[0];if(step)walk(step.key,false)}
  el("gps-message","Virtual position updated.");update();
 };
 find.onclick=()=>{if(find.disabled)return;d.close();search()};
 return {open(){
  const {area}=current();if(area<0||d.open)return;
  selected=area;options();el("gps-message","");update();d.showModal();
 }};
};
