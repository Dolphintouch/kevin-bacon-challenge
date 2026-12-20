/* Additional field notes after a signed main cache. Nothing here affects progression. */
(() => {
 "use strict";
 const mounts=new WeakMap();
 const node=(tag,copy,cls)=>{
  const el=document.createElement(tag);
  if(copy)el.textContent=copy;
  if(cls)el.className=cls;
  return el;
 };
 const raw=key=>{try{return localStorage.getItem(key)}catch{return null}};
 const value=key=>{try{return JSON.parse(raw(key))}catch{return null}};
 const wasSolved=(slot,region,area)=>value(slot+":swag-puzzles:"+region)?.includes?.(area)===true;
 const regionalPuzzles=(region,area,slot,kit)=>{
  const hasSwag=key=>kit.hasSwag(key)===true;
  let missing=0;
  if(typeof window.openTrailSwagPuzzle==="function"&&!wasSolved(slot,region,area)&&!hasSwag(area))missing++;
  if(window.RegionalHiddenMatches&&!hasSwag("match-"+area))missing++;
  if(region==="uk"){
   if(area===0&&window.MistwoodLanternCache&&raw(slot+":lantern-cache-v1")!=="found")missing++;
   if(area===2&&window.MistwoodWayfarerEmber&&!["signed","open"].includes(raw(slot+":wayfarer-ember")))missing++;
  }else if(area===2&&window.USLostPostcard&&raw(slot+":lost-postcard-v1")!=="2")missing++;
  return missing;
 };
 const australianPuzzles=(area,owner,reef)=> {
  const base="dolphintouch-little-wonders-expedition";
  let missing=Number(typeof window.openTrailSwagPuzzle==="function"&&!wasSolved(base+":swag:"+encodeURIComponent(owner),"au",area));
  if(area===0&&reef?.gear===3&&(reef.dolphin||reef.logs?.includes("cave"))&&
   typeof window.openMoonwaterJigsaw==="function"&&!value("moonwater-jigsaw-v1:"+base+":moonwater-jigsaw:"+encodeURIComponent(owner))?.claimed)missing++;
  return missing;
 };
 function regional({area,region,slot,kit,items,seen,stops,label,revisit}){
  const indices=new Set(stops.flatMap(stop=>Object.keys(stop.nature||{})).map(Number));
  const collected=new Set(seen);
  let wildlife=0,nature=0;
  items.forEach((rec,i)=>{
   if(!indices.has(i)||collected.has(i))return;
   if(rec[5]==="Wildlife")wildlife++;else nature++;
  });
  const puzzles=regionalPuzzles(region,area,slot,kit);
  const areas=region==="uk"?
   ["Look around the quieter reaches of the beck.","Slow down on the side paths beneath the trees.","Take a second look along the hillside paths and around the observatory."]:
   ["Walk a little farther along the river’s backwaters.","Wander away from the main sandy trail and look down as well as up.","Look around the quieter bends and backwaters of the river."];
  return {label,wildlife,nature,puzzles,revisit,hint:areas[area],required:0};
 }
 function australia({area,owner,where,items,seenNature,seenWild,areaWild,reef,label,revisit,required}){
  const observed=new Set(seenNature);
  let wildlife=Number(!seenWild.includes(areaWild)),nature=0;
  items.forEach((rec,i)=>{
   if(rec.where!==where||observed.has(i))return;
   if(rec.secret&&!window.MoonlightLantern)return;
   if(rec.kind==="Wildlife")wildlife++;else nature++;
  });
  const hints=[
   "The shoreline and the pools look different up close. There’s more to explore below the surface once you have the gear.",
   "Follow the water a little farther, and pause where the creek runs quiet.",
   "Look at the sky as well as the rocks and flowers. Go gently on the paths below the lookout."
  ];
  return {label,wildlife,nature,puzzles:australianPuzzles(area,owner,reef),revisit,hint:hints[area],required};
 }
 function update(anchor,model){
  if(!anchor)return;
  let record=mounts.get(anchor);
  if(!model||!model.wildlife&&!model.nature&&!model.puzzles){if(record){record.box.hidden=true;record.key=null;}return;}
  if(!record){
   const box=node("section",null,"trail-discovery-recap");
   const title=node("h4","Still to discover","trail-recap-heading");
   title.id="trail-recap-"+anchor.id;
   box.setAttribute("aria-labelledby",title.id);
   const intro=node("p",null,"trail-recap-intro"), rows=node("ul",null,"trail-recap-categories");
   const required=node("p",null,"trail-recap-required");
   const choices=node("div",null,"trail-recap-actions"), roam=node("button","Keep exploring this area","trail-recap-revisit");
   roam.type="button"; choices.append(roam);
   const detail=node("details",null,"trail-recap-hint");
   const cue=node("p");
   detail.append(node("summary","A gentle hint"),cue);
   box.append(title,intro,rows,required,detail,choices);
   anchor.before(box);
   record={box,intro,rows,required,cue,detail,roam,key:null};
   roam.addEventListener("click",()=>record.revisit?.());
   mounts.set(anchor,record);
  }
  record.box.hidden=false;record.revisit=model.revisit;
  const key=JSON.stringify([model.label,model.wildlife,model.nature,model.puzzles,model.required]);
  if(record.key===key)return;
  if(record.label!==model.label)record.detail.open=false;
  record.key=key;record.label=model.label;
  record.intro.textContent=model.label+" · The main cache is logged. Come back any time for what’s left.";
  const row=(count,one,many)=>{
   const li=node("li"),n=node("b",String(count));
   li.append(n,document.createTextNode(" "+(count===1?one:many)));return li;
  };
  record.rows.replaceChildren(
   ...(model.wildlife?[row(model.wildlife,"wildlife sighting","wildlife sightings")]:[]),
   ...(model.nature?[row(model.nature,"other nature find","other nature finds")]:[]),
   ...(model.puzzles?[row(model.puzzles,"optional puzzle","optional puzzles")]:[])
  );
  record.required.hidden=!model.required;
  record.required.textContent=model.required?
   "For the final chest, this area still needs "+(model.required===1?"one of its required wildlife sightings":"two of its required wildlife sightings")+". Its puzzles are optional.":"";
  record.cue.textContent=model.hint+(model.puzzles?" Keep an eye out for clues off the main route.":"");
 }
 function watch(getAnchor,getModel){
  const refresh=()=>update(getAnchor(),getModel());
  let timer=0;
  const schedule=()=>{
   if(timer)return;
   timer=requestAnimationFrame(()=>{timer=0;refresh();});
  };
  // Optional puzzles and bonuses save in their own modules; after their
  // buttons finish, reflect the same-tab save without resetting the hint.
  document.addEventListener("click",schedule,true);
  document.addEventListener("close",schedule,true);
  window.addEventListener("storage",schedule);
  window.addEventListener("pageshow",schedule);
  return refresh;
 }
 window.TrailDiscoveryRecap={regional,australia,watch};
})();
