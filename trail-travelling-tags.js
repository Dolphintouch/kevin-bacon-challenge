/* Permanent fictional trail travellers shared by all three maps.
   Kept apart from main progression, real tracking numbers and seasonal tags. */
(() => {
 "use strict";
 const key="dolphintouch-permanent-travellers-v1:";
 const ns="http://www.w3.org/2000/svg";
 const homes={
  au:["Moonwater Coast","Lanternwood","Starlight Ridge","Moonlight Chest","Firefly Hollow","Creek Bank Letterbox"],
  uk:["Whispering Falls","Glassroot Hollow","Star Observatory"],
  us:["Lanterns on the Savannah","Longleaf Lanterns","Starlight on the James"],
  de:["The Mill at Hazelbrook"],nl:["Where the Tide Leaves Silver"],sc:["The Hush of Heatherloch"]
 };
 const postcardArt={
  au:["moonlight-painted-coast.webp","moonlight-painted-wood.webp","moonlight-painted-ridge.webp","moonlight-painted-moonheart.webp","moonlight-painted-crossing.webp","moonlight-painted-wood-bank.webp"],
  uk:["mistwood-falls.webp","mistwood-hollow.webp","mistwood-observatory.webp"],
  us:["us-savannah.webp","us-sandhills.webp","us-james.webp"],
  de:["assets/trail-exp-de-1.webp"],nl:["assets/trail-exp-nl-1.webp"],sc:["assets/trail-exp-sc-1.webp"]
 };
 const travellers=[
  {id:"tide",region:"au",area:0,stop:"coast-shore",x:68,y:69,look:"Inspect the little bundle by the dunes",where:"Moonwater Shoreline",name:"The Tidekeeper",ink:"#234f5c",light:"#a4ded8",metal:"#bfdedb",symbol:"whale",note:"A wee bronze whale is tied to the tag with blue thread.",wish:"Take me inland to a woodland cache. I want to hear water running over stones instead of waves."},
  {id:"rowan",region:"uk",area:1,stop:"log",x:43,y:70,look:"Look for the ribbon along the fallen oak",where:"Fallen Oak",name:"The Rowan Post",ink:"#5b403c",light:"#efb77e",metal:"#dbb989",symbol:"letter",note:"A rowan sprig is stamped into a tiny copper envelope.",wish:"Carry my letter as far as you like. I’d love to spend a night beside a big river."},
  {id:"lantern",region:"us",area:2,stop:4,x:45,y:68,look:"Look closely at the bundle of river reeds",where:"Moonpool Inlet",name:"The Firefly Courier",ink:"#48435e",light:"#efe8a2",metal:"#b7a8d4",symbol:"lantern",note:"Something gold glows in the window of a tiny lantern charm.",wish:"Bring me to a hilltop cache where I can see the stars. Please leave me for another journey when you reach it."}
 ];
 // The six passport finds also have a carryable, virtual tag at their original cache.
 const kevinHomes=[["au",1],["au",3],["uk",0],["uk",2],["us",0],["us",2]];
 const kevinTags=kevinHomes.map(([region,area],i)=>({id:"kevin"+(i+1),kevin:i+1,start:"cache:"+region+":"+area,name:"Kevin #"+(i+1),ink:"#58442a",metal:"#dcbb81",light:"#f5dca8",symbol:"letter",note:"A virtual traveller inspired by Dolphintouch’s real Kevin #"+(i+1)+". Moving it here only affects your game.",wish:i===0?"My original goal is to visit Moonwater Coast and Starlight Ridge. I can still travel to other signed hides.":"Carry me to a different hide, sign its logbook, then leave me there to record our journey."}));
 travellers.push(...kevinTags);
 const stateKey=()=>{
  let player="";
  try{
   const data=JSON.parse(localStorage.getItem("dolphintouch-little-wonders-expedition")||"null");
   if(typeof data?.player==="string")player=data.player;
  }catch{}
  return key+encodeURIComponent(player.trim().replace(/\s+/g," ").slice(0,40).toLowerCase());
 };
 const homeOf=tag=>tag.start||"home:"+tag.id;
 const cacheId=(region,area)=>Object.hasOwn(homes,region)&&Number.isInteger(area)&&homes[region][area]?"cache:"+region+":"+area:null;
 const locationName=code=>{
  if(!code)return "Somewhere on the trail";
  if(code==="pack")return "In your backpack";
  if(code.startsWith("home:"))return travellers.find(t=>homeOf(t)===code)?.where||"On the trail";
  const [,region,i]=code.split(":");return homes[region]?.[Number(i)]||"A trail cache";
 };
 const clean=(tag,record)=>{
  const valid=code=>typeof code==="string"&&(
   code==="pack"||code===homeOf(tag)||travellerCaches.has(code));
  const loc=valid(record?.loc)?record.loc:homeOf(tag);
  const trail=Array.isArray(record?.trail)?record.trail.filter(e=>Array.isArray(e)&&valid(e[0])&&e[0]!=="pack"&&["pick","drop"].includes(e[1])).slice(-30):[];
  const notes=Object.create(null);
  if(tag.kevin){
   for(const at of travellerCaches){
    const stamp=record?.notes?.[at];
    if(Number.isFinite(stamp)&&stamp>=0&&stamp<=8640000000000000)notes[at]=stamp;
   }
   // Old drops keep their destination even if no date was originally recorded.
   for(const [at,action] of trail)if(action==="drop"&&travellerCaches.has(at)&&!Object.hasOwn(notes,at))notes[at]=0;
  }
  return {loc,homeFrom:valid(record?.homeFrom)&&record.homeFrom!=="pack"?record.homeFrom:homeOf(tag),trail,notes};
 };
 const travellerCaches=new Set(Object.keys(homes).flatMap(r=>homes[r].map((_,i)=>cacheId(r,i))));
 function load(owner=stateKey()){
  let state;try{state=JSON.parse(localStorage.getItem(owner)||"null")}catch{}
  let legacy;
  if(!state?.kevin1)try{
   const old=JSON.parse(localStorage.getItem("dolphintouch-little-wonders-expedition")||"null")?.tags?.[0];
   if(old&&Number.isInteger(old.loc)){
    const loc=old.loc===-1?"pack":cacheId("au",old.loc);
    const log=Array.isArray(old.log)?old.log.filter(e=>e&&cacheId("au",e.at)&&["pick","drop"].includes(e.action)).map(e=>[cacheId("au",e.at),e.action]):[];
    // Older backups may have recorded goal stops even when their journey log was pruned.
    if(Array.isArray(old.visits))old.visits.forEach(i=>{const place=cacheId("au",i);if(place&&!log.some(([p,a])=>p===place&&a==="drop"))log.unshift([place,"drop"]);});
    if(loc){
     const notes=Object.create(null);
     for(const entry of (Array.isArray(old.log)?old.log:[])){
      const at=cacheId("au",entry?.at);if(at&&entry.action==="drop"&&Number.isFinite(entry.stamp)&&entry.stamp>0&&!Object.hasOwn(notes,at))notes[at]=entry.stamp;
     }
     legacy={loc,homeFrom:cacheId("au",old.from),trail:log,notes};
    }
   }
  }catch{}
  return Object.fromEntries(travellers.map(t=>[t.id,clean(t,state?.[t.id]??(t.kevin===1?legacy:null))]));
 }
 function postcards(region){
  if(!Object.hasOwn(postcardArt,region))return [];
  const state=load();
  return kevinTags.flatMap(tag=>Object.entries(state[tag.id].notes).flatMap(([at,date])=>{
   const [,from,i]=at.split(":");const art=postcardArt[from]?.[Number(i)];
   return from===region&&art?[{kevin:tag.kevin,place:locationName(at),region:from,art,date}]:[];
  })).sort((a,b)=>b.date-a.date||a.kevin-b.kevin||a.place.localeCompare(b.place));
 }
 const views=new Map(), nsAttrs=(e,attrs)=>{for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e;};
 const node=(tag,cls,copy)=>{
  const e=document.createElement(tag);
  if(cls)e.className=cls;
  if(copy)e.textContent=copy;
  return e;
 };
 const vector=(tag,attrs)=>nsAttrs(document.createElementNS(ns,tag),attrs);
 const btn=(copy,run,cls="trail-traveller-action")=>{
  const b=node("button",cls,copy);b.type="button";b.addEventListener("click",run);return b;
 };
 let live;
 function say(copy){
  if(!live){live=node("span","trail-traveller-live");live.setAttribute("role","status");document.body.append(live);}
  live.textContent=copy;
 }
 function drawAll(){
  for(const [where,render] of views){
   if(!where.isConnected)views.delete(where);else render();
  }
 }
 const earlyOrigin=cacheId("au",4), earlyStop=cacheId("au",5);
 const untouchedKevin=tag=>tag.loc===homeOf(kevinTags[0])&&tag.homeFrom===homeOf(kevinTags[0])&&!tag.trail.length&&!Object.keys(tag.notes).length;
 function earlyKevinState(){
  const tag=load().kevin1;
  return {
   available:untouchedKevin(tag),
   carrying:tag.loc==="pack"&&tag.homeFrom===earlyOrigin,
   atCreek:tag.loc===earlyStop,
   leftPostcard:Object.hasOwn(tag.notes,earlyStop)
  };
 }
 function offerEarlyKevin(player,opener){
  if(!window.TrailFirstCache?.signed(player)||!earlyKevinState().available)return false;
  detail(kevinTags[0],earlyOrigin,opener,{earlyPickup:()=>!!window.TrailFirstCache?.signed(player)});
  return true;
 }
 function move(owner,spec,source,dest,earlyPickup){
  if(owner!==stateKey())return "Your explorer changed. Open the tag again to continue.";
  const all=load(owner),tag=all[spec.id];
  const isEarly=spec.kevin===1&&source===earlyOrigin&&dest==="pack"&&untouchedKevin(tag)&&earlyPickup?.();
  if(tag.loc!==source&&!isEarly)return "This traveller has already moved.";
  if(dest!=="pack"&&dest===tag.homeFrom)return "Pick a different signed hide for the next stop.";
  if(dest!=="pack"&&!travellerCaches.has(dest))return "This hide cannot receive travellers.";
  if(dest==="pack")tag.homeFrom=source;
  tag.loc=dest;tag.trail.push([dest==="pack"?source:dest,dest==="pack"?"pick":"drop"]);tag.trail=tag.trail.slice(-30);
  const freshPostcard=!!spec.kevin&&dest!=="pack"&&!Object.hasOwn(tag.notes,dest);
  if(freshPostcard)tag.notes[dest]=Date.now();
  try{localStorage.setItem(owner,JSON.stringify(all));}catch{return "This browser couldn’t save the move. The traveller hasn’t been moved.";}
  drawAll();
  const message=dest==="pack"?spec.name+" is in your backpack. Leave it at a different signed trail cache.":spec.name+" is now in the cache at "+locationName(dest)+"."+(freshPostcard?" A postcard was added to your scrapbook.":"");
  if(freshPostcard)document.dispatchEvent(new CustomEvent("trail-kevin-postcard-earned",{detail:{region:dest.split(":")[1]}}));
  say(message);
  document.dispatchEvent(new CustomEvent("trail-traveller-moved",{detail:{kevin:spec.kevin||null,source,dest,freshPostcard}}));
  return null;
 }
 function portrait(tag){
  if(tag.kevin){
   const image=node("img","trail-traveller-portrait");image.alt="";image.draggable=false;image.decoding="async";
   image.addEventListener("error",()=>image.replaceWith(flatPortrait(tag)),{once:true});image.src="kevin-passport-"+tag.kevin+".webp";return image;
  }
  const painted=tag.id==="tide"?"tidekeeper":tag.id==="rowan"?"rowan":null;
  if(!painted)return flatPortrait(tag);
  const image=node("img","trail-traveller-portrait "+painted+"-painted");
  image.alt="";image.draggable=false;image.decoding="async";
  image.addEventListener("error",()=>image.replaceWith(flatPortrait(tag)),{once:true});
  image.src="trail-"+painted+"-painted.webp";
  return image;
 }
 function flatPortrait(tag){
  const g=vector("svg",{viewBox:"0 0 80 79","aria-hidden":true,class:"trail-traveller-portrait",focusable:false});
  g.append(vector("path",{d:"M34 18q-8-5-6-11 3-5 11-4 10 0 11 7 1 5-6 8",stroke:tag.metal,"stroke-width":3.4,fill:"none","stroke-linecap":"round"}),
   vector("path",{d:"M23 14q13-5 29-1l15 13 2 27-13 18-24 2-19-12-3-28Z",fill:tag.ink,stroke:tag.metal,"stroke-width":3}),
   vector("path",{d:"M24 19q14-5 24-2l15 12 1 23-11 15-19 2-16-10-3-24Z",fill:"none",stroke:tag.light,"stroke-width":1,opacity:.76}),
   vector("circle",{cx:39,cy:20,r:2.8,fill:"#172330",stroke:tag.metal,"stroke-width":1}));
  if(tag.symbol==="whale")g.append(
   vector("path",{d:"M22 44q12-19 30-7 8-3 9-9l-1 13q-6 4-9 10-16 10-29-3Zm11 7q4 7 10 7 3-2 2-6",fill:tag.light}),
   vector("path",{d:"M24 48q13 8 27 2m-27 9q6-3 9 0m14 3q5-4 9-2",stroke:tag.metal,"stroke-width":1.4,fill:"none"}),
   vector("circle",{cx:29,cy:43,r:1.2,fill:tag.ink}));
  else if(tag.symbol==="letter")g.append(
   vector("path",{d:"m20 39 32-8 7 20-31 10Z",fill:tag.light,stroke:tag.metal,"stroke-width":1.5}),
   vector("path",{d:"m20 39 23 8 9-16m-24 30 10-13m21 3-10-7",stroke:tag.ink,"stroke-width":1.6,fill:"none"}),
   vector("path",{d:"M42 45q18-8 12-18-10 2-14 12q0 5 2 6",fill:"#945d61",stroke:tag.metal,"stroke-width":1.1}));
  else g.append(
   vector("path",{d:"M35 32q2-8 9-5l1 5m-14 3h20l-4 7 3 14q-8 6-18 0l3-14Z",fill:tag.metal,stroke:tag.ink,"stroke-width":1.6}),
   vector("path",{d:"M36 43h10l2 11-14 .2Z",fill:tag.light}),
   vector("path",{d:"M41 45v8m-4-4h8m-19-4h-5m34 2h5m-7 11 4 3m-28-3-4 3",stroke:tag.light,"stroke-width":1.45,"stroke-linecap":"round"}));
  return g;
 }
 function detail(spec,source,opener,{earlyPickup}={}){
  const explorer=stateKey();
  const box=node("dialog","trail-traveller-dialog");
  const head=node("div","trail-traveller-head");
  const title=node("h2",null,spec.name);title.id="trail-traveller-title";
  box.setAttribute("aria-labelledby",title.id);
  const close=btn("Back to the trail",()=>box.close());close.autofocus=true;head.append(title,close);
  const intro=node("p","trail-traveller-eyebrow",spec.kevin?"Virtual Kevin Travel Bug":"Permanent trail traveller");
  const feature=node("div","trail-traveller-feature");feature.append(portrait(spec),node("p",null,spec.note));
  const wish=node("p","trail-traveller-wish",earlyPickup?"If you’re heading into Lanternwood, follow the creek bank. There’s another little hide there where you can sign in and leave me.":spec.wish),status=node("p","trail-traveller-note");
  status.setAttribute("role","status");box.append(head,intro,feature,wish,status);
  box.append(btn(spec.kevin?"Carry "+spec.name:"Carry this traveller",()=>{
   const error=move(explorer,spec,source,"pack",earlyPickup);
   if(error){status.textContent=error;return;}
   box.close();
  },"trail-traveller-primary"));
  box.addEventListener("close",()=>{
   box.remove();
   if(opener?.isConnected)opener.focus({preventScroll:true});
   else document.querySelector("dialog[open] button:not(:disabled),#painted-title,#fallsCaption")?.focus({preventScroll:true});
  },{once:true});
  document.body.append(box);box.showModal();
 }
 function scene(spec){
  const {region,area,stop,spots,controls}=spec;
  if(!spots||!controls)return;
  const nearby=travellers.filter(t=>t.region===region&&t.area===area&&t.stop===stop);
  if(!nearby.length){views.delete(spots);return;}
  const refresh=()=>{
   spots.querySelectorAll(".trail-traveller-pin").forEach(el=>el.remove());
   controls.querySelectorAll(".trail-traveller-look").forEach(el=>el.remove());
   const state=load();
   nearby.forEach(tag=>{
    if(state[tag.id].loc!==homeOf(tag))return;
    const pin=btn("",e=>detail(tag,homeOf(tag),e.currentTarget),"trail-traveller-pin");
    pin.style.cssText="left:"+tag.x+"%;top:"+tag.y+"%;";
    pin.setAttribute("aria-label",tag.look);pin.title=tag.look;pin.append(portrait(tag));spots.append(pin);
    controls.append(btn(tag.look,e=>detail(tag,homeOf(tag),e.currentTarget),"trail-traveller-look"));
   });
  };
  views.set(spots,refresh);refresh();
 }
 const panels=new WeakMap();
 function cache(anchor,region,area,signed,{only}={}){
  if(!anchor)return;
  window.TrailSharedKevins?.cache(anchor,region,area,signed);
  const place=cacheId(region,area);let panel=panels.get(anchor);
  if(!signed||!place){if(panel)panel.hidden=true;views.delete(anchor);return;}
  if(!panel){
   panel=node("section","trail-traveller-cache");panel.setAttribute("aria-label","Trail travellers at this cache");
   panels.set(anchor,panel);anchor.before(panel);
  }
  const fill=()=>{
   const owner=stateKey(),state=load(owner);
   const choices=travellers.filter(tag=>(!only||tag.id===only)&&(state[tag.id].loc===place||state[tag.id].loc==="pack"&&state[tag.id].homeFrom!==place));
   panel.hidden=!choices.length;panel.replaceChildren();
   if(!choices.length)return;
   panel.append(node("h4",null,"Travellers at this cache"),node("p",null,"A traveller isn’t a swap. Carry it along or leave it here for the next leg of its journey."));
   const status=node("p","trail-traveller-note");status.setAttribute("role","status");
   for(const tag of choices){
    const tagHere=state[tag.id].loc===place;
    const row=node("div","trail-traveller-line");row.append(portrait(tag),node("strong",null,tag.name));
    row.append(tagHere?btn(tag.kevin?"Look at "+tag.name:"Look at tag",e=>detail(tag,place,e.currentTarget)):btn(tag.kevin?"Leave "+tag.name+" here":"Leave here",()=>{
     const error=move(owner,tag,"pack",place);
     if(error)status.textContent=error;else if(!anchor.hidden)anchor.focus({preventScroll:true});else panel.closest("dialog")?.querySelector("button")?.focus({preventScroll:true});
    }));
    panel.append(row);
   }
   panel.append(status);
  };
  views.set(anchor,fill);fill();
 }
 function renderBackpack(panel){
  const community=window.TrailSharedKevins?.backpack(panel);
  panel.setAttribute("aria-label","Travelling tags");
  const fill=()=>{
   const state=load(),seen=travellers.filter(tag=>state[tag.id].trail.length);
   panel.hidden=!seen.length&&!community;panel.replaceChildren();
   if(!seen.length){if(community)panel.append(community);return;}
   panel.append(node("h3",null,"Travelling tags"));
   for(const tag of seen){
    const data=state[tag.id],item=node("div","trail-traveller-line"),caption=node("div");
    caption.append(node("strong",null,tag.name),node("p",null,locationName(data.loc)));
    if(tag.kevin===1){const count=[0,2].filter(i=>data.trail.some(([at,action])=>at===cacheId("au",i)&&action==="drop")).length;caption.append(node("p",null,count===2?"Original travel goal complete.":count+" of 2 original Australia goal stops"));}
    item.append(portrait(tag),caption);panel.append(item);
    const history=node("details","trail-traveller-log"),log=node("ul");
    history.append(node("summary",null,"Journey notes"),node("p",null,tag.wish));
    data.trail.slice().reverse().forEach(([place,type])=>log.append(node("li",null,(type==="pick"?"Picked up at ":"Left at ")+locationName(place))));
    history.append(log);panel.append(history);
   }
   if(community)panel.append(community);
  };
  views.set(panel,fill);fill();return fill;
 }
 function backpack(){
  const pack=document.querySelector("#stump-dialog,#regionalBackpack"),anchor=pack?.querySelector(".stump-scene");
  if(!anchor)return;
  const panel=node("section","trail-traveller-pack");anchor.after(panel);const fill=renderBackpack(panel);
  new MutationObserver(()=>{if(pack.open)fill();}).observe(pack,{attributes:true,attributeFilter:["open"]});
 }
 window.TrailTravellingTags={scene,cache,renderBackpack,postcards,earlyKevinState,offerEarlyKevin,kevinJourney:true};
 window.addEventListener("storage",e=>{if(e.key?.startsWith(key)||e.key==="dolphintouch-little-wonders-expedition")drawAll();});
 window.addEventListener("pageshow",drawAll);
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",backpack,{once:true});else backpack();
})();
