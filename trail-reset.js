(() => {
"use strict";
const AU="dolphintouch-little-wonders-expedition",PROFILES="dolphintouch-little-wonders-players-v1";
const places={au:"Australia (Map I)",uk:"United Kingdom (Map II)",us:"United States (Map IV)"};
const prefix={uk:"dolphintouch-mistwood-v1:",us:"dolphintouch-american-v1:"};
const norm=name=>typeof name==="string"?name.trim().replace(/\s+/g," ").toLowerCase():"";
const key=name=>encodeURIComponent(norm(name));
const accessKey=name=>"dolphintouch-trail-earned-access-v1:"+key(name);
const signalKey=name=>"dolphintouch-trail-reset-event-v1:"+key(name);
const read=k=>JSON.parse(localStorage.getItem(k)||"null");
const done=state=>Array.isArray(state?.seals)&&[0,1,2].every(i=>state.seals.includes(i));
const access=(name,first,uk)=>{
 let earned;try{earned=read(accessKey(name))}catch{}
 const ukUnlocked=first?.won===true||earned?.uk===true||earned?.us===true;
 return {uk:ukUnlocked,us:earned?.us===true||(ukUnlocked&&done(uk))};
};
const blankAU={found:[],stars:[],wild:[],nature:[],paintings:[],marks:[[],[],[]],seal:[],stop:null,phase:"map",won:false};
function prepare(region,name){
 const au=read(AU),owner=norm(name),who=key(name);
 if(!au||norm(au.player)!==owner)throw new Error("The active explorer changed. Nothing was reset.");
 const ukSlot=prefix.uk+who, uk=read(ukSlot), earned=access(name,au,uk);
 const writes=new Map([[accessKey(name),JSON.stringify(earned)]]);
 const shop=window.TrailCacheShop?.preserveCoinsForReset;
 if(typeof shop!=="function")throw new Error("The pack and coin ledger isn’t ready. Reload and try again. Nothing was reset.");
 const snapshotShop=shop(au);
 const next={...au,shop:snapshotShop,shopStamp:Math.max(Date.now(),(Number.isSafeInteger(au.shopStamp)?au.shopStamp:0)+1)};
 if(region==="au")Object.assign(next,blankAU,{keptKangaroo:au.keptKangaroo===true||au.nature?.includes(31)===true,auReplayAccess:au.auReplayAccess===true||au.won===true});
 writes.set(AU,JSON.stringify(next));
 const profiles=read(PROFILES);
 if(owner&&profiles!==null&&!Array.isArray(profiles))throw new Error("The existing explorer saves couldn’t be read. Nothing was reset.");
 if(owner){const all=profiles||[],same=all.some(p=>norm(p?.name)===owner);if(!same&&all.length>=20)throw new Error("The explorer list is full. Nothing was reset.");writes.set(PROFILES,JSON.stringify(same?all.map(p=>norm(p?.name)===owner?{...p,progress:next}:p):[...all,{name:au.player,progress:next}]));}
 if(region!=="au"){
  const slot=prefix[region]+who, record=read(slot), kitSlot=slot+":cache-kit-v1",kit=read(kitSlot);
  writes.set(slot,JSON.stringify({...record,seals:[],clues:[[],[],[]],nature:[[],[],[]],...(region==="uk"?{position:null}:{place:null})}));
  writes.set(slot+":watercolours",null);
  if(kit&&typeof kit==="object"&&!Array.isArray(kit))writes.set(kitSlot,JSON.stringify({...kit,opened:[],logs:["","",""]}));
 }
 return writes;
}
function reset(region,name){
 const writes=prepare(region,name), signal=signalKey(name);
 writes.set(signal,JSON.stringify({region,nonce:Date.now()+Math.random()}));
 const snapshot=new Map([...writes].map(([k])=>[k,localStorage.getItem(k)])), changed=[];
 const write=(k,v)=>v===null?localStorage.removeItem(k):localStorage.setItem(k,v);
 try{for(const [k,v] of writes){if(snapshot.get(k)!==v){write(k,v);changed.push(k)}}}
 catch{let restored=true;for(const k of changed.reverse())try{write(k,snapshot.get(k))}catch{restored=false}
 throw new Error(restored?"This browser couldn’t save the reset. Nothing was reset.":"The browser didn’t finish the reset or restore all saved progress. Reload and check before trying again.");
 }
}
function mount(region,trigger,getName){
 if(!Object.hasOwn(places,region)||!trigger)return;
 const showName=name=>norm(name)?name:"Unnamed explorer";
 const d=document.createElement("dialog");d.className="trail-reset-dialog";d.setAttribute("aria-labelledby","trail-reset-title");d.setAttribute("aria-describedby","trail-reset-warning");
 d.innerHTML='<h2 id="trail-reset-title"></h2><p class="trail-reset-explorer"></p><p id="trail-reset-warning">This clears this map’s main trail finds, clues, signed main caches and nature journal. You’ll start this map at the beginning.</p><p>Your other maps, already earned access, backpack gear, swaps, bonus keepsakes, photos, personal and public hides, and Travel Bug journeys are kept. This can’t be undone.</p><p class="trail-reset-status" role="alert"></p><div class="trail-reset-actions"><button type="button" autofocus>Cancel</button><button type="button">Reset this map</button></div>';
 document.body.append(d);
 const [cancel,submit]=d.querySelectorAll("button"),status=d.querySelector(".trail-reset-status");
 const explicit=d.querySelector("#trail-reset-title");explicit.textContent="Reset "+places[region]+"?";
 submit.textContent="Reset Map "+{au:"I",uk:"II",us:"IV"}[region];
 let owner="";
 trigger.addEventListener("click",()=>{owner=getName();status.textContent="";d.querySelector(".trail-reset-explorer").textContent="Explorer: "+showName(owner);d.showModal();cancel.focus()});
 d.addEventListener("close",()=>trigger.focus());
 cancel.addEventListener("click",()=>d.close());
 submit.addEventListener("click",()=>{
  if(norm(getName())!==norm(owner)){status.textContent="The active explorer changed. Nothing was reset.";return}
  submit.disabled=true;
  try{reset(region,owner)}catch(e){status.textContent=e instanceof Error?e.message:"The reset could not be saved.";submit.disabled=false;return}
  if(region==="au"&&location.hash==="#album")history.replaceState(null,"",location.pathname+location.search);
  location.reload();
 });
 window.addEventListener("storage",e=>{if(e.key===signalKey(getName())&&e.newValue)location.reload()});
}
window.TrailReset={access,mount};
})();
