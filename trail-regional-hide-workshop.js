(() => {
"use strict";
const AU="dolphintouch-little-wonders-expedition",PROFILES="dolphintouch-little-wonders-players-v1";
const configs={
 uk:{stop:"arrival", title:"Hazel’s Stone Cottage", host:"Hazel the red squirrel", exterior:"mistwood-stone-cottage.webp",interior:"mistwood-hazel-shop.webp", x:22.8,y:62.7,grounded:true,
 alt:"Hazel the red squirrel wears a tweed waistcoat and little brass acorn earrings behind her stone cottage counter.",
 greeting:"Welcome to Hazel’s stone cottage. Your geocoins and purchases are the same ones you carry on the Australian trail."},
 us:{stop:0,title:"Clover’s Cedar Cabin",host:"Clover the raccoon",exterior:"american-cedar-cabin.webp",interior:"american-clover-shop.webp",x:79,y:37,
 alt:"Clover the raccoon wears a moss-green cap and denim overalls behind his lantern-lit cedar cabin counter.",
 greeting:"Welcome to Clover’s cedar cabin. Bring the same explorer’s geocoins and see what’s on the shelves."}
};
for(const [key,label] of Object.entries({de:"Hazelbrook",nl:"Silver Tide",sc:"Heatherloch"}))configs[key]={title:label+" Cache Workshop"};
const make=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e};
const nameKey=v=>typeof v==="string"?v.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,"").trim().replace(/\s+/g," ").slice(0,40).toLowerCase():"";
const fail=message=>({ok:false,message});
const active=(name)=>{
 try{const p=JSON.parse(localStorage.getItem(AU)||"null");return p&&nameKey(p.player)===nameKey(name)?p:null;}catch{return null;}
};
function transaction(player,expected,run){
 if(expected!==nameKey(player))return fail("Your explorer changed. Reopen the shop.");
 let before,after=null,wrote=false;
 try{
  before=localStorage.getItem(AU);const p=JSON.parse(before||"null");
  if(!p||nameKey(p.player)!==expected)return fail("Another explorer is active. Reopen your expedition before shopping.");
  // Keep swap-pocket moves atomic with the container and stock update.
  const prior=Array.isArray(p.swaps?.puzzleStash)?p.swaps.puzzleStash:[];
  const swaps={...p.swaps,puzzleStash:[...prior]};
  const result=run(p.shop,swaps,p);
  if(!result?.shop)return result||fail("Nothing changed.");
  const stamp=Number.isSafeInteger(p.shopStamp)?p.shopStamp:0;
  const updated={...p,shop:result.shop,shopStamp:Math.max(Date.now(),stamp+1)};
  if(prior.length!==swaps.puzzleStash.length||prior.some((id,i)=>id!==swaps.puzzleStash[i])){
   swaps.stamp=Math.max(Date.now(),(Number.isSafeInteger(p.swaps?.stamp)?p.swaps.stamp:0)+1);
   updated.swaps=swaps;
  }
  let list=null,oldProfiles=null;
  if(expected){
   oldProfiles=localStorage.getItem(PROFILES);
   list=JSON.parse(oldProfiles||"[]");
   if(!Array.isArray(list))return fail("Your explorer list couldn’t be read. Nothing changed.");
   const index=list.findIndex(v=>nameKey(v?.name)===expected),entry={name:p.player,progress:updated};
   if(index<0){if(list.length>=20)return fail("Your explorer slots are full. Nothing changed.");list.push(entry);}
   else list[index]={...list[index],...entry};
  }
  if(localStorage.getItem(AU)!==before||(list!==null&&localStorage.getItem(PROFILES)!==oldProfiles))return fail("Your saved trail changed. Try that again.");
  after=JSON.stringify(updated);localStorage.setItem(AU,after);wrote=true;
  if(list!==null)localStorage.setItem(PROFILES,JSON.stringify(list));
  return {ok:true,message:result.message};
 }catch{
  if(wrote){try{if(localStorage.getItem(AU)===after)localStorage.setItem(AU,before);}catch{}}
  return fail("This browser couldn’t save your purchase. Nothing was charged by the shop.");
 }
}
const trailNames=["Sea-glass shell","Pressed fern","Moonstone pebble","Star charm","Campfire charm","Kelp Leaf Token","Silver Dolphin Charm","Blue Sea-glass Pebble","Amber Shell Token","Moon-white Spiral","Fernlight Medallion","Stargazer’s Lens","Aurora Compass","Amethyst Firefly Brooch","Moonheart Silver Leaf","Brass Firefly Token","Riverglass Button","Fern Amber","Copper Gumleaf"];
function clipped(player,id){
 const kit=window.TrailBackpackCharms,charm=kit?.tradeCharm(id);
 return Boolean(charm&&kit.worn(player,[charm],charm));
}
function trailSwaps(player){
 const stash=active(player)?.swaps?.puzzleStash;
 return Array.isArray(stash)?stash.flatMap((id,slot)=>trailNames[id]&&!clipped(player,id)?[{id,slot,name:trailNames[id]}]:[]):[];
}
const workshopKits=new Map();
function ensureKit(region,player){
 const cfg=configs[region];if(!cfg)return;
  const id=region+":"+nameKey(player);
  if(!workshopKits.has(id)){
   const mount=window.TrailCacheShop?.mount;
   if(typeof mount!=="function")return;
   workshopKits.set(id,mount({
    name:()=>player,shop:()=>active(player)?.shop,progress:()=>active(player),retailOnly:true,localWorkshop:true,region,title:cfg.title,
    lead:"These shelves use your explorer’s shared geocoins and inventory. Use Hide workshop to pack and place a hide on any unlocked map. No real money is used.",
    art:cfg.interior?{src:cfg.interior,alt:cfg.alt,title:cfg.host,greeting:cfg.greeting}:undefined,
    transact:(expected,run)=>transaction(player,expected,run),listSwaps:()=>trailSwaps(player),isClipped:id=>clipped(player,id),describe:id=>({name:trailNames[id]||"Trail keepsake"}),
    visit:()=>{},say:()=>{},focusStage:()=>{}
   }));
  }
  return workshopKits.get(id);
 }
function render({region,area,stop,spots,controls,player}={}){
 const cfg=configs[region],kit=window.TrailCacheShop;
 if(cfg&&kit?.renderTrailStar)kit.renderTrailStar({
  region,area,stop,spots,readShop:()=>active(player)?.shop,
  change:id=>{
   if(!active(player))return fail("Start an explorer on Map I to save stars and share a geocoin pouch.");
   return transaction(player,nameKey(player),(raw)=>{
    const shop=kit.read(raw),result=kit.addTrailStar(shop,id);
    return result.ok?{shop,message:result.message}:result;
   });
  },
  onCollect:()=>document.querySelector("#regionalBackpack .trail-pack-shop-pouch")?.dispatchEvent(new Event("trail-pouch-refresh"))
 });
 if(!cfg||!spots||!controls)return;

 if(area===0&&active(player))ensureKit(region,player)?.renderPersonal?.(stop,controls,spots);
 if(area!==0||stop!==cfg.stop||!cfg.exterior)return;
 for(const host of [spots,controls])host.querySelectorAll("[data-trail-regional-shop]").forEach(e=>e.remove());
 const open=e=>ensureKit(region,player)?.open?.(e);
 const label="Visit "+cfg.title;
 const pin=make("button",null,"regional-shop-facade");pin.type="button";pin.dataset.trailRegionalShop="1";
 if(cfg.grounded){pin.classList.add("regional-shop-on-bank");pin.style.setProperty("--shop-x",cfg.x+"%");pin.style.setProperty("--shop-y",cfg.y+"%");}
 else{pin.style.left=cfg.x+"%";pin.style.top=cfg.y+"%";}
 pin.setAttribute("aria-label",label);pin.title=label;
 const facade=make("img");facade.src=cfg.exterior;facade.alt="";facade.draggable=false;pin.append(facade);
 const small=make("span",cfg.title);pin.append(small);pin.addEventListener("click",open);spots.append(pin);
 const text=make("button",label,"quiet");text.type="button";text.dataset.trailRegionalShop="1";text.addEventListener("click",open);controls.append(text);
}
window.TrailRegionalShops=Object.freeze({render,hasWorkshop:player=>Boolean(active(player)),openWorkshop:(region,player,event)=>ensureKit(region,player)?.openWorkshop(event)});
})();
