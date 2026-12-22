(() => {
"use strict";
const AU="dolphintouch-little-wonders-expedition", ns="http://www.w3.org/2000/svg";
const badges={
 moonheart:{name:"Moonheart Explorer",goal:"Open the Moonlight Chest on Map I.",fill:"#2b5960",ink:"#ffdd8a",path:"M29 10c-4 13 4 23 16 23a18 18 0 1 1-16-23Z M43 12v9m-4.5-4.5h9"},
 mistwood:{name:"Mistwood Pathfinder",goal:"Earn all three seals on Map II.",fill:"#435a3a",ink:"#e9e4ac",path:"M31 49V16m0 21-13-9m13 3 14-11m-14 25 16-10m-16 9-15-5m15 10 9 5m-9-5-9 5 M26 16l5-6 5 6"},
 american:{name:"Starlit Trail Guide",goal:"Collect all three postcards on Map III.",fill:"#363c65",ink:"#f0dc9d",path:"M13 24h38v25H13zm0 0 19 15 19-15m-38 25 13-13m25 13L38 36 M32 8v10m-5-5h10"},
 stars:{name:"Star Spotter",goal:"Collect six hidden trail stars.",fill:"#534268",ink:"#ffe4a7",path:"m32 10 5 15 16 1-12 10 4 16-13-9-13 9 4-16-12-10 16-1z"},
 hide:{name:"Hide Keeper",goal:"Place one of your own hides on any map.",fill:"#674735",ink:"#ffe4b0",path:"M12 29h40v21H12zm0 0 6-10h28l6 10m-40 7h40m-24-1h8v9h-8z"},
 field:{name:"Field Naturalist",goal:"Log 15 nature finds across the three maps.",fill:"#3f624d",ink:"#f5e5bd",path:"M17 49c-3-23 15-35 34-35 0 22-13 36-34 35Zm-3 5 27-30m-17 21-1-11m6 5 11-1"},
 netherlands:{name:"Silverwater Pathfinder",goal:"Sign all three main caches in the Netherlands.",fill:"#2b5960",ink:"#ead5a4",path:"M25 32h14v22H25zm7 0V10m-17 7 34 17m-34 0 34-17"},
 germany:{name:"Hazelbrook Wanderer",goal:"Sign all three main caches in Germany.",fill:"#674735",ink:"#ffe4b0",path:"M17 49c-3-23 15-35 34-35 0 22-13 36-34 35Zm-3 5 27-30"},
 scotland:{name:"Heatherloch Explorer",goal:"Sign all three main caches in Scotland.",fill:"#534268",ink:"#e9e4ac",path:"M10 46 31 17 43 30 54 46z M44 10a7 7 0 1 0 0 14a7 7 0 1 0 0-14"}

};
const places=[
 {id:"flap-cloth",label:"Left flap fabric",x:85,y:42},
 {id:"front-cloth",label:"Front canvas",x:111,y:131},
 {id:"side-cloth",label:"Lower right panel",x:188,y:178},
 {id:"upper-flap",label:"Top flap centre",x:162,y:24,size:28},
 {id:"right-edge",label:"Right-side canvas",x:216,y:112,size:28},
 {id:"left-pocket",label:"Left pocket panel",x:109,y:175,size:27},
 {id:"back-upper",label:"Upper back canvas",x:0,y:0,size:28,otherFace:true},
 {id:"back-middle",label:"Middle back canvas",x:0,y:0,size:28,otherFace:true},
 {id:"back-lower",label:"Lower back canvas",x:0,y:0,size:28,otherFace:true}
];
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch{return null}};
const slug=s=>encodeURIComponent((typeof s==="string"?s:"").trim().slice(0,40).toLowerCase());
const own=(x,k)=>Object.hasOwn(x,k);
const count=arr=>Array.isArray(arr)?new Set(arr.filter(Number.isInteger)).size:0;
const seals=arr=>Array.isArray(arr)&&[0,1,2].every(i=>arr.includes(i));
const europeFinished=(p,key)=>{const cfg=window.TrailExpansionData?.[key],state=read("dolphintouch-europe-preview-v1:"+key+":"+slug(p.player));return cfg?.levels?.length===2&&!!state?.signature&&cfg.levels.every(l=>!!state.levelLogs?.[l.id]?.signature)};
const regionalCount=data=>Array.isArray(data?.nature)?data.nature.reduce((n,x)=>n+count(x),0):0;
function earnedNow(p,uk,us){
 const access=window.TrailReset?.access(p.player,p,uk);
 const ids=Array.isArray(p.shop?.earned)?new Set(p.shop.earned):new Set();
 const stars=Array.from(ids).filter(k=>typeof k==="string"&&(/^(a-glade-star-[01]|trail-star-(?:au|uk|us)-[1-3]-[ab]|trail-star-uk-1-creek)$/.test(k))).length;
 return {
  moonheart:p.won===true||p.auReplayAccess===true,
  mistwood:seals(uk?.seals)||access?.us===true,
  american:seals(us?.seals),
  stars:stars>=6,
  hide:Array.isArray(p.shop?.hides)&&p.shop.hides.some(h=>typeof h?.at==="string"&&h.at&&h.stuff?.length),
  field:count(p.nature)+regionalCount(uk)+regionalCount(us)+["de","nl","sc"].reduce((n,k)=>{const seen=read("dolphintouch-europe-preview-v1:"+k+":"+slug(p.player))?.seen;return n+(Array.isArray(seen)?new Set(seen).size:0)},0)>=15,
  netherlands:europeFinished(p,"nl"),germany:europeFinished(p,"de"),scotland:europeFinished(p,"sc")
 };
}
const stateKey=name=>"dolphintouch-trail-patches-v1:"+slug(name);
function clean(raw){
 const earned=Array.isArray(raw?.earned)?[...new Set(raw.earned.filter(id=>typeof id==="string"&&own(badges,id)))]:[], stitch={},seen=new Set();
 for(const place of places){const id=raw?.stitch?.[place.id];if(earned.includes(id)&&!seen.has(id)){stitch[place.id]=id;seen.add(id)}}
 return {earned,stitch};
}
function model(){
 const p=read(AU);if(!p)return null;
 const name=typeof p.player==="string"?p.player:"",n=slug(name),key=stateKey(name);
 const existing=clean(read(key));
 const now=earnedNow(p,read("dolphintouch-mistwood-v1:"+n),read("dolphintouch-american-v1:"+n));
 const earned=Object.keys(badges).filter(k=>now[k]||existing.earned.includes(k));
 const stitch=existing.stitch;
 if(earned.length!==existing.earned.length){
  try{localStorage.setItem(key,JSON.stringify({earned,stitch}))}catch{}
 }
 return {name,key,earned,stitch};
}
function svg(tag,props={}){
 const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(props))n.setAttribute(k,v);return n;
}
function node(tag,text,cls){const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n}
function btn(text,click){const b=node("button",text);b.type="button";b.addEventListener("click",click);return b}
const artFor=id=>"trail-handmade-patch-"+id+(["netherlands","germany","scotland"].includes(id)?".svg":".webp");
Promise.all(Object.keys(badges).map(id=>new Promise(resolve=>{
 const photo=new Image();photo.onload=()=>resolve(true);photo.onerror=()=>resolve(false);photo.src=artFor(id);
}))).then(loaded=>{if(loaded.every(Boolean))document.documentElement.classList.add("trail-patch-sheet-ready")});
const cut="M32 3 57 13v23c0 13-12 21-25 26C19 57 7 49 7 36V13Z";
const inner="M32 8 52 17v19c0 9-8 16-20 21-12-5-20-12-20-21V17Z";
function emblem(id){
 const p=badges[id],g=svg("g",{"data-patch":id}),fallback=svg("g",{class:"trail-patch-vector"});
 fallback.append(svg("path",{d:cut,fill:"#382721",stroke:"#362721","stroke-width":2.8}),
  svg("path",{d:cut,fill:p.fill,stroke:"#c59665","stroke-width":2.2}),
  svg("path",{d:inner,fill:"none",stroke:"#f3d39a","stroke-opacity":.83,"stroke-width":1.42,"stroke-dasharray":"1 2.3","stroke-linecap":"round"}),
  svg("path",{d:inner,fill:"none",stroke:"#23160e","stroke-opacity":.35,"stroke-width":.6}),
  svg("path",{d:"M17 22h30m-32 5h34m-34 6h34m-34 5h34m-32 6h30m-25 5h20",stroke:"#e9bc89","stroke-opacity":.19,"stroke-width":.48,"stroke-dasharray":"1.5 2.4"}),
  svg("path",{d:p.path,fill:id==="stars"?p.ink:"none",stroke:p.ink,"stroke-width":2.6,"stroke-linecap":"round","stroke-linejoin":"round"}));
 g.append(fallback);
 g.append(svg("image",{href:artFor(id),width:64,height:64,class:"trail-patch-handmade","aria-hidden":"true"}));
 return g;
}
function thumbnail(id){
 const art=svg("svg",{viewBox:"0 0 64 64","aria-hidden":"true",class:"trail-patch-icon"});art.append(emblem(id));return art;
}
let pack,graphic,banner,roll,catalog,editor,status,selected=null,owner=null;
function draw(state){
 const tipping=graphic?.querySelector(".stump-tipping");if(!tipping)return;
 const layer=tipping.querySelector(".trail-patch-layer")||svg("g",{class:"trail-patch-layer","aria-hidden":"true"});
 if(!layer.isConnected)tipping.append(layer);
 layer.replaceChildren();
 if(!state)return;
 for(const place of places){
  const id=state.stitch[place.id];if(!id)continue;
  const g=emblem(id);g.setAttribute("data-patch-slot",place.id);if(place.otherFace){g.setAttribute("data-other-face","true");g.style.display="none";}const size=place.size||32;g.setAttribute("transform","translate("+(place.x-size/2)+" "+(place.y-size/2)+") scale("+size/64+")");layer.append(g);
 }
}
function commit(id,place){
 const old=model();if(!old||old.key!==owner||!old.earned.includes(id))return report("That patch is no longer available for this explorer.");
 const stitch={...old.stitch},previous=place&&stitch[place];
 for(const k of Object.keys(stitch))if(stitch[k]===id)delete stitch[k];
 if(place)stitch[place]=id;
 try{localStorage.setItem(old.key,JSON.stringify({earned:old.earned,stitch}));}
 catch{return report("This browser couldn’t save your stitches. Nothing was moved.")}
 sync();
 if(place&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
  graphic.querySelector(".trail-patch-layer [data-patch='"+id+"']")?.animate?.([{opacity:.27},{opacity:.75,offset:.4},{opacity:1}],{duration:520,easing:"ease-out"});
 }
 report(place?badges[id].name+" sewn on."+(previous&&previous!==id?" "+badges[previous].name+" is back in the roll.":""):badges[id].name+" unstitched and back in your roll.");
 editor.querySelector("button:not(:disabled)")?.focus({preventScroll:true});
}
function report(text){if(status)status.textContent=text}
function render(state){
 if(!banner||!state)return;
 if(owner!==state.key){owner=state.key;selected=null;report("");}
 banner.textContent=state.earned.length+" / "+Object.keys(badges).length+" earned";
 if(!roll.open)return;
 catalog.replaceChildren();
 for(const [id,p] of Object.entries(badges)){
  const acquired=state.earned.includes(id),stuck=Object.values(state.stitch).includes(id);
  const card=node("li",null,"trail-patch-card");
  card.dataset.earned=String(acquired);
  const copy=node("div");copy.append(node("strong",p.name),node("small",p.goal));
  card.append(thumbnail(id),copy);
  if(acquired){
   const b=btn(stuck?"Move patch":"Choose patch",()=>{selected=id;report("");render(state);editor.scrollIntoView({block:"nearest"});editor.querySelector("button:not(:disabled)")?.focus({preventScroll:true});});
   b.setAttribute("aria-label",(stuck?"Move ":"Choose ")+p.name);
   b.setAttribute("aria-pressed",String(selected===id));
   copy.append(node("small",stuck?"Sewn on":"Earned"),b);
  }else copy.append(node("small","Not earned yet"));
  catalog.append(card);
 }
 editor.replaceChildren();
 if(!selected||!state.earned.includes(selected)){editor.hidden=true;return}
 editor.hidden=false;
 const id=selected;
 editor.append(node("strong","Sew on "+badges[id].name));
 for(const p of places){
  const held=state.stitch[p.id],copy=p.label+(held===id?" (here now)":held?" (put "+badges[held].name+" back in roll)":"");
  const b=btn(copy,()=>commit(id,p.id));b.disabled=held===id;editor.append(b);
 }
 if(Object.values(state.stitch).includes(id))editor.append(btn("Unstitch and keep in roll",()=>commit(id,null)));
}
function sync(){
 const state=model();draw(state);if(state)render(state);
}
function attach(){
 pack=document.querySelector("#stump-dialog,#regionalBackpack");
 graphic=pack?.querySelector(".stump-lid");const head=pack?.querySelector(".stump-head");
 if(!head||!graphic)return;
 roll=node("details",null,"trail-patch-roll trail-pack-shop-pouch");
 const summary=node("summary");banner=node("small");
 const lead=node("p","Earn embroidered patches as you explore. There are nine fabric spots, including three on the back. Sew one on or keep it in your roll.");
 summary.append(node("strong","Patch roll"),banner);
 catalog=node("ul",null,"trail-patch-catalog");editor=node("div",null,"trail-patch-editor");editor.hidden=true;
 status=node("p",null,"trail-patch-feedback");status.setAttribute("role","status");
 roll.append(summary,lead,catalog,editor,status);head.after(roll);
 roll.addEventListener("toggle",()=>{if(roll.open)sync()});
 new MutationObserver(()=>{if(pack.open)sync();else{selected=null;roll.open=false;report("")}}).observe(pack,{attributes:true,attributeFilter:["open"]});
 addEventListener("storage",()=>sync());
 sync();
}
window.TrailEarnedPatches={sync,names:badges};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",attach,{once:true});else attach();
})();