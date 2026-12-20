"use strict";
(() => {
 const items={
  "sleigh-bell":{name:"Sleigh Bell Charm",image:"christmas-sleigh-prize-bell.webp",where:"A brass bell unwrapped in Santa’s Sleigh Catch."},
  pinecone:{name:"Brass Pinecone Charm",image:"us-pineglade-pinecone-charm.webp",where:"An old brass keepsake from the little cache under the flat rock in Lantern Pine Glade."},
  ember:{name:"Ember Charm",image:"mistwood-ember-charm.svg",where:"An amber keepsake from the Wayfarer’s Ember cache on the observatory footpath."},
  kangaroo:{name:"Kangaroo charm",image:"moonlight-kangaroo-charm.webp",where:"A keepsake from logging the eastern grey kangaroo at the crossroads."},
  dolphin:{name:"Silver Dolphin Charm",image:"moonwater-item-dolphin-painted.webp",where:"A silver dolphin from the Moonpool Cave bonus cache."},
  amethyst:{name:"Amethyst Firefly Brooch",image:"moonheart-swag-firefly.webp",where:"A prize from the hollow stump puzzle in Moonheart Grove.",brooch:true},
  dipper:{name:"Dipper charm",image:"regional-pack-uk-1.webp",where:"A little white-bibbed dipper from the Mistwood Expedition. Unclip it before offering it at a Mistwood cache."},
  fox:{name:"Fox Den charm",image:"regional-bonus-charm-fox.webp",where:"A keepsake from watching the red fox kits in Glassroot Hollow."},
  dogwood:{name:"Dogwood Pin",image:"regional-pack-us-3.webp",where:"A flowering dogwood pin from the American Trail. Unpin it before offering it in a swap.",brooch:true},
  firefly:{name:"Firefly Lantern charm",image:"regional-bonus-charm-firefly.webp",where:"A keepsake from the lights at Firefly Overlook."}
 };
 const slots=[
  {id:"strap",name:"Shoulder strap",x:54,y:146},
  {id:"front",name:"Front buckle",x:140,y:170},
  {id:"side",name:"Side pocket",x:218,y:148},
  {id:"flap",name:"Top flap",x:129,y:34},
  {id:"upper-buckle",name:"Upper buckle",x:185,y:52},
  {id:"upper-strap",name:"Upper shoulder strap",x:75,y:103},
  {id:"flap-edge",name:"Drawstring rim",x:165,y:124},
  {id:"lower-seam",name:"Lower pocket seam",x:90,y:195}
 ];
 // Existing Australian save ID for the Silver Dolphin Charm (the second reef swap).
 // These IDs match the Australian inventory slots for the reef and Moonheart rewards.
 const dolphinSwapId=6,broochSwapId=13;
 const carriesSwap=(s,id)=>s?.swaps?.items?.[0]===id||s?.swaps?.puzzleStash?.includes?.(id)===true;
 const ownsDolphin=s=>Boolean(s?.reef?.kept?.includes?.("dolphin-charm")||carriesSwap(s,dolphinSwapId));
 const ownsBrooch=s=>carriesSwap(s,broochSwapId);
 const progressKey="dolphintouch-little-wonders-expedition";
 const svgNS="http://www.w3.org/2000/svg";
 const el=(t,txt)=>{const n=document.createElement(t);if(txt)n.textContent=txt;return n};
 const svg=(tag,props)=>{const n=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(props))n.setAttribute(k,v);return n};
 const button=(label,fn)=>{const b=el("button",label);b.type="button";b.addEventListener("click",fn);return b};
 const profile=name=>(typeof name==="string"?name.trim().slice(0,40).toLowerCase():"");
 const suffix=name=>encodeURIComponent(profile(name));
 const read=key=>{try{return JSON.parse(localStorage.getItem(key)||"null")}catch{return null}};
 const pinKey=name=>"dolphintouch-trail-backpack-charms-v1:"+suffix(name);
 function available(name,kangaroo,dolphin,brooch,dipper,dogwood){
  const first=read(progressKey),people=read("dolphintouch-little-wonders-players-v1");
  const au=profile(first?.player)===profile(name)?first:Array.isArray(people)?people.find(p=>profile(p?.name)===profile(name))?.progress:null;
  const b=(region,id)=>{const saved=read("dolphintouch-"+region+"-v1:"+suffix(name)+":cache-kit-v1");return Array.isArray(saved?.charms)&&saved.charms.includes(id)};
  const ukKey="dolphintouch-mistwood-v1:"+suffix(name),ukKit=read(ukKey+":cache-kit-v1");
  const hasDipper=Array.isArray(ukKit?.stock?.pack)?ukKit.stock.pack.includes("Dipper charm"):
   Boolean(ukKit||read(ukKey)||Object.values(read(pinKey(name))||{}).includes("dipper"));
  const usKit=read("dolphintouch-american-v1:"+suffix(name)+":cache-kit-v1");
  const hasDogwood=Array.isArray(usKit?.stock?.pack)?usKit.stock.pack.includes("Dogwood pin"):Object.values(read(pinKey(name))||{}).includes("dogwood");
  return [
   ...((dipper??hasDipper)?["dipper"]:[]),
   ...((dogwood??hasDogwood)?["dogwood"]:[]),
   ...(window.TrailSleighLoot?.unlocked("bell",name)?["sleigh-bell"]:[]),
   ...((kangaroo??(au?.keptKangaroo===true||Array.isArray(au?.nature)&&au.nature.includes(31)))?["kangaroo"]:[]),
   ...((dolphin??ownsDolphin(au))?["dolphin"]:[]),
   ...((brooch??ownsBrooch(au))?["amethyst"]:[]),
   ...((()=>{try{return localStorage.getItem("dolphintouch-mistwood-v1:"+suffix(name)+":wayfarer-ember")==="signed"}catch{return false}})()?["ember"]:[]),
   ...(b("mistwood","fox")?["fox"]:[]),...(b("american","firefly")?["firefly"]:[]),
   ...(read("dolphintouch-american-v1:"+suffix(name)+":pineglade-cache-v1")?.signed===true?["pinecone"]:[])
  ];
 }
 function placement(name,owned){
  const saved=read(pinKey(name)),seen=new Set(),pins={};
  for(const s of slots){const k=saved?.[s.id];if(!owned.includes(k)||seen.has(k))continue;pins[s.id]=k;seen.add(k)}
  return pins;
 }
 const worn=(name,owned,id)=>slots.find(s=>placement(name,owned)[s.id]===id);
 const tradeCharm=id=>id===dolphinSwapId?"dolphin":id===broochSwapId?"amethyst":null;
 function inUseList(container,name,owned,select){
  let section=container.previousElementSibling;
  if(!section?.classList.contains("trail-in-use")){
   section=el("div");section.className="trail-in-use stump-use-actions";
   section.setAttribute("role","group");section.setAttribute("aria-label","On your backpack");container.before(section);
  }
  const pins=placement(name,owned);
  const entries=slots.filter(s=>pins[s.id]);
  section.hidden=!entries.length;section.style.display=entries.length?"":"none";section.inert=container.inert;
  section.replaceChildren(el("strong","On your backpack · In use"),...entries.map(s=>button(items[pins[s.id]].name+" · "+s.name,()=>select(pins[s.id]))));
 }
 const removeLabel=id=>items[id].brooch?"Unpin":"Unclip";
 function put(name,owned,id,spot){
  if(!owned.includes(id)||(spot!==null&&!slots.some(s=>s.id===spot)))return {ok:false,message:"That charm or spot isn’t available."};
  const p=placement(name,owned),previous=spot&&p[spot];
  for(const s of slots)if(p[s.id]===id)delete p[s.id];
  if(spot)p[spot]=id;
  try{localStorage.setItem(pinKey(name),JSON.stringify(p))}catch{return {ok:false,message:"This browser couldn’t save that change. Your charms haven’t moved."}}
  const picked=slots.find(s=>s.id===spot);
  return {ok:true,message:spot?items[id].name+(items[id].brooch?" pinned to the ":" clipped to the ")+picked.name.toLowerCase()+"."+(previous&&previous!==id?" "+items[previous].name+" is back in your backpack.":""):items[id].name+(items[id].brooch?" unpinned":" unclipped")+" and back in your backpack."};
 }
 function draw(group,pins){
  group.replaceChildren();
  for(const [i,s] of slots.entries()){
   const id=pins[s.id];if(!id)continue;
   const g=svg("g",{"data-charm-slot":s.id,"data-charm":id});
   if(items[id].brooch){g.append(svg("image",{href:items[id].image,x:s.x-19,y:s.y-15,width:38,height:30}));group.append(g);continue;}
   g.classList.add("trail-charm-dangle");
   g.style.transformOrigin=s.x+"px "+s.y+"px";
   g.style.setProperty("--charm-delay",(i*.07)+"s");
   g.append(svg("path",{d:`M${s.x-2} ${s.y+3}q-3-10 4-7 4 3 0 7`,stroke:"#ebc786","stroke-width":"2",fill:"none"}),svg("image",{href:items[id].image,x:s.x-15,y:s.y+1,width:33,height:34}));
   group.append(g);
  }
 }
 function render(scene,name,owned){
  const tipping=scene?.querySelector(".stump-tipping");if(!tipping)return;
  let group=tipping.querySelector(".trail-charm-layer");
  if(!group){group=svg("g",{class:"trail-charm-layer","aria-hidden":"true"});tipping.append(group)}
  draw(group,placement(name,owned));
 }
 function addControl(container,{name,owned,id,update,refresh}){
  if(!owned.includes(id))return;
  const key=Object.keys(placement(name,owned)).find(k=>placement(name,owned)[k]===id);
  const trigger=button(key?"Move on your backpack":items[id].brooch?"Pin to your backpack":"Use on your backpack",()=>choose({name,owned,id,update,refresh,trigger}));trigger.className="trail-charm-use";
  container.append(trigger);
  if(key)container.append(button(removeLabel(id)+" and put in backpack",()=>{
   const res=put(name,refresh?.()??owned,id,null);
   update(res.message);
  }));
 }
 function choose({name,owned,id,update,refresh,trigger}){
  const data=items[id],pins=placement(name,owned),dialog=el("dialog");
  dialog.className="trail-charm-picker";dialog.setAttribute("aria-labelledby","trail-charm-picker-title");
  const title=el("h2",data.name);title.id="trail-charm-picker-title";
  const done=button("Cancel",()=>dialog.close());done.autofocus=true;
  const header=el("header");header.append(title,done);
  const note=el("p",data.brooch?"Choose where to pin the brooch. You can move or unpin it any time.":"Choose where to clip it. You can move or unclip it any time.");
  const status=el("p");status.className="trail-charm-status";status.setAttribute("role","status");
  const view=el("div");view.className="trail-charm-view";
  const canvas=svg("svg",{viewBox:"18 0 234 225","aria-hidden":"true"});
  canvas.append(svg("image",{href:"moonlight-backpack-stump.webp",width:720,height:480}));
  const icons=svg("g",{class:"trail-charm-layer"});draw(icons,pins);canvas.append(icons);view.append(canvas);
  const opts=el("div");opts.className="trail-charm-options";
  const current=slots.find(s=>pins[s.id]===id);
  function commit(spot){
   const before=refresh?.()??owned,res=put(name,before,id,spot);
   if(!res.ok){status.textContent=res.message;return}
   dialog.close();update(res.message);
  }
  slots.forEach((s,i)=>{
   const old=items[pins[s.id]]?.name,label=s.name+(s===current?" · here now":old?" · move "+old+" back into bag":"");
   const b=button(label,()=>commit(s.id));b.disabled=s===current;opts.append(b);
   const spot=button(String(i+1),()=>commit(s.id));spot.className="trail-charm-hotspot";spot.setAttribute("aria-label",(data.brooch?"Pin to ":"Clip to ")+label);spot.disabled=s===current;spot.style.left=((s.x-18)/234*100)+"%";spot.style.top=(s.y/225*100)+"%";view.append(spot);
  });
  if(current){const remove=button(data.brooch?"Unpin and put in backpack":"Unclip and put in backpack",()=>commit(null));remove.className="trail-charm-remove";opts.append(remove);}
  dialog.append(header,note,view,opts,status);
  dialog.addEventListener("close",()=>{dialog.remove();if(trigger.isConnected)trigger.focus({preventScroll:true})},{once:true});
  document.body.append(dialog);dialog.showModal();
 }
 window.TrailBackpackCharms={items,available,placement,render,addControl,ownsDolphin,dolphinSwapId,ownsBrooch,broochSwapId,worn,tradeCharm,inUseList,removeLabel,remove:(name,owned,id)=>put(name,owned,id,null)};
})();

