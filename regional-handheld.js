"use strict";
window.RegionalHandheld=function({brand,grid,areas,point,current,canEnter,enter,walk,search,extraWaypoint}){
 const q=id=>document.getElementById(id),d=q("field-gps"),menu=q("gps-waypoint"),follow=q("gps-walk-next"),find=q("gps-search-here");
 let selected="0";
 const el=(id,x)=>q(id).textContent=x;
 const target=()=>selected==="postcard"?extraWaypoint?.():{
  area:Number(selected),spot:areas[Number(selected)]?.cacheKey,grid:grid[Number(selected)],name:areas[Number(selected)]?.name,search
 };
 function options(){
  const opts=areas.map((a,i)=>{const o=document.createElement("option");o.value=i;o.disabled=!canEnter(i);o.textContent=grid[i]+" · "+a.name+(o.disabled?" (locked)":"");return o});
  const extra=extraWaypoint?.();
  if(extra){const o=document.createElement("option");o.value="postcard";o.textContent=extra.grid+" · "+extra.name;opts.push(o)}
  menu.replaceChildren(...opts);menu.value=selected;
 }
 function hops(i,key,spot){
  const a=areas[i],todo=[[String(key),[]]],seen=new Set();
  while(todo.length){const [k,path]=todo.shift(),node=a.spots[k];if(seen.has(k)||!node)continue;seen.add(k);
    if(k===String(spot))return path;
    for(const [label,next] of node.routes)todo.push([String(next),[...path,{label,key:next}]]);
  }return [];
 }
 function update(){
  const {area,key}=current(),tgt=target();if(!areas[area]||!tgt)return;
  const t=point(tgt.area,tgt.spot),c=point(area,key);
  el("gps-target",t.readout);el("gps-current",c.readout);
  const here=area===tgt.area, next=here?hops(area,key,tgt.spot)[0]:null;
  const at=here&&String(key)===String(tgt.spot);
  const dx=t.x-c.x,dy=t.y-c.y,bearing=(Math.atan2(dx,dy)*180/Math.PI+360)%360;
  const meters=Math.round(Math.hypot(dx,dy));
  el("gps-distance",at?"On target":(meters||1)+" m");
  el("gps-bearing",tgt.grid+" · "+(at?"Waypoint reached":"Bearing "+String(Math.round(bearing)%360).padStart(3,"0")+"°"));
  el("gps-direction",at?"Search for the hide nearby.":here?(next?.label||"Follow the painted trail."):("Head to "+tgt.name));
  q("gps-arrow").style.setProperty("--gps-angle",(at?0:bearing)+"deg");
  follow.disabled=at||!canEnter(tgt.area)||(here&&!next);find.disabled=!at||!canEnter(tgt.area);
 }
 el("regionalGpsBrand",brand+" RECEIVER · VIRTUAL FIX");
 q("regionalGpsClose").onclick=()=>d.close();
 menu.onchange=()=>{selected=menu.value;el("gps-message","");update()};
 follow.onclick=()=>{
  const tgt=target();if(!tgt||!canEnter(tgt.area))return;
  const {area,key}=current();
  if(area!==tgt.area)enter(tgt.area,false);
  else {const step=hops(area,key,tgt.spot)[0];if(step)walk(step.key,false)}
  el("gps-message","Virtual position updated.");update();
 };
 find.onclick=()=>{if(find.disabled)return;const tgt=target();if(!tgt)return;d.close();tgt.search()};
 return {open(preferred){
  const {area}=current();if(area<0||d.open)return;
  selected=preferred==="postcard"&&extraWaypoint?.()?"postcard":String(area);
  options();el("gps-message","");update();d.showModal();
 }};
};
