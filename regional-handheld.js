"use strict";
window.RegionalHandheld=function({brand,grid,areas,point,current,canEnter,enter,walk,search,extraWaypoint,clueState}){
 const q=id=>document.getElementById(id),d=q("field-gps"),menu=q("gps-waypoint"),follow=q("gps-walk-next"),find=q("gps-search-here"),lock=q("gps-clue-lock");
 const arrow=q("gps-arrow");let selected="0",locked=null,needle=0;
 const el=(id,x)=>q(id).textContent=x;
 const clues=area=>Object.entries(areas[area]?.spots||{}).filter(([,s])=>s.clue).map(([spot,s])=>{
  const [id,x,y,action]=s.clue,read=clueState?.isRead(area,id);
  return {area,spot,grid:grid[area],name:"Trail clue "+(id+1),clue:true,id,x,y,action,read,
          select:"clue:"+area+":"+id,search:()=>clueState?.reveal(area,spot,id)};
 }).sort((a,b)=>a.id-b.id);
 const target=()=>selected==="postcard"?extraWaypoint?.():selected.startsWith("clue:")?
   clues(Number(selected.split(":")[1])).find(t=>t.select===selected):{
  area:Number(selected),spot:areas[Number(selected)]?.cacheKey,grid:grid[Number(selected)],name:areas[Number(selected)]?.name,search
 };
 const nextClue=()=>clueState&&clues(current().area).find(t=>!t.read);
 function options(){
  const opts=areas.map((a,i)=>{const o=document.createElement("option");o.value=i;o.disabled=!canEnter(i);o.textContent=grid[i]+" · "+a.name+(o.disabled?" (locked)":"");return o});
  const extra=extraWaypoint?.();
  if(extra){const o=document.createElement("option");o.value="postcard";o.textContent=extra.grid+" · "+extra.name;opts.push(o)}
  if(clueState){
   const group=document.createElement("optgroup");group.label="Clues on this trail";
   for(const t of clues(current().area)){
    const o=document.createElement("option");o.value=t.select;o.textContent=t.name+(t.read?" · read":" · not read");group.append(o);
   }
   if(group.children.length)opts.push(group);
  }
  menu.replaceChildren(...opts);menu.value=selected;
 }
 function hops(i,key,spot){
  const a=areas[i],todo=[[String(key),[]]],seen=new Set();
  while(todo.length){const [k,path]=todo.shift(),node=a.spots[k];if(seen.has(k)||!node)continue;seen.add(k);
   if(k===String(spot))return path;
   for(const [label,next] of node.routes)todo.push([String(next),[...path,{label,key:next}]]);
  }
  return [];
 }
 const direction=(dx,dy)=>(Math.atan2(dx,dy)*180/Math.PI+360)%360;
 const degrees=b=>String(Math.round(b)%360).padStart(3,"0")+"°";
 const compassPoint=b=>["N","NE","E","SE","S","SW","W","NW"][Math.round(b/45)%8];
 function update(){
  const {area,key}=current(),tgt=target();if(!areas[area]||!tgt)return;
  const t=point(tgt.area,tgt.spot),c=point(area,key);
  el("gps-target",t.readout);el("gps-current",c.readout);
  const here=area===tgt.area,next=here?hops(area,key,tgt.spot)[0]:null;
  const at=here&&String(key)===String(tgt.spot);
  const dx=t.x-c.x,dy=t.y-c.y,meters=Math.round(Math.hypot(dx,dy));
  const nextFix=next&&tgt.clue?point(area,next.key):t;
  // Between scenes the needle points to the next walkable leg, not through a wall.
  // In the scene it points from the foreground towards the clue marker.
  const bearing=at?(tgt.clue?direction((tgt.x-50)*1.5,Math.max(6,94-tgt.y)):0):direction(nextFix.x-c.x,nextFix.y-c.y);
  el("gps-distance",at?(tgt.clue?"Clue nearby":"On target"):(meters||1)+" m");
  el("gps-bearing",tgt.clue?(at?"◆ Clue in this scene":"◆ Locked · "+compassPoint(bearing)+" "+degrees(bearing)):
    tgt.grid+" · "+(at?"Waypoint reached":"Bearing "+degrees(bearing)));
  el("gps-direction",at?(tgt.clue?tgt.action:"Search for the hide nearby."):here?(next?.label||"Follow the painted trail."):("Head to "+tgt.name));
  if(clueState){needle+=((bearing-needle)%360+540)%360-180;d.classList.toggle("gps-clue-locked",!!tgt.clue);
   follow.textContent=tgt.clue?"▲ Follow the needle":"▲ Walk toward waypoint";
   find.textContent=tgt.clue?"◎ Show clue in scene":"◎ Search this waypoint";
  }else needle=bearing;
  arrow.style.setProperty("--gps-angle",needle+"deg");
  follow.disabled=at||!canEnter(tgt.area)||(here&&!next);find.disabled=!at||!canEnter(tgt.area);
  if(lock){const n=nextClue();lock.disabled=!n;lock.textContent=n?
   (selected===n.select?"Next unread clue locked":"Lock onto next clue"):"All trail clues read";}
 }
 function select(value){
  selected=value;const t=target();locked=t?.clue?t:null;
  options();el("gps-message",locked?"Compass locked to "+locked.name+".":"");update();
  clueState?.aim(locked);
 }
 el("regionalGpsBrand",brand+" RECEIVER · VIRTUAL FIX");
 q("regionalGpsClose").onclick=()=>d.close();
 menu.onchange=()=>select(menu.value);
 if(lock)lock.onclick=()=>{const next=nextClue();if(next)select(next.select)};
 follow.onclick=()=>{
  const tgt=target();if(!tgt||!canEnter(tgt.area))return;
  const {area,key}=current();
  if(area!==tgt.area)enter(tgt.area,false);
  else {const step=hops(area,key,tgt.spot)[0];if(step)walk(step.key,false)}
  if(clueState)options();
  el("gps-message","Virtual position updated.");update();clueState?.aim(locked);
 };
 find.onclick=()=>{if(find.disabled)return;const tgt=target();if(!tgt)return;d.close();tgt.search()};
 return {open(preferred){
  const {area}=current();if(area<0||d.open)return;
  const next=preferred==="next-clue"&&nextClue();
  if(clueState&&locked?.area!==area)locked=null;
  selected=preferred==="postcard"&&extraWaypoint?.()?"postcard":next?.select||locked?.select||String(area);
  options();el("gps-message","");d.showModal();
  if(next){const chosen=next.select;selected=String(area);update();menu.value=chosen;
   // Paint the old bearing first so a quick lock still visibly swings the needle.
   requestAnimationFrame(()=>requestAnimationFrame(()=>{if(d.open&&menu.value===chosen)select(chosen)}));
  }else update();
 },trailChanged(){if(locked?.area!==current().area)locked=null;clueState?.aim(locked)}};
};
