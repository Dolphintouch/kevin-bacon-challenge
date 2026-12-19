/* Personal virtual hides and geocoins. No money, coordinates or online trading. */
(() => {
"use strict";
const own=(x,k)=>x!=null&&Object.hasOwn(x,k);
const objects=x=>Array.isArray(x)?x:[];
const round=(x,max)=>Number.isInteger(x)?Math.min(max,Math.max(0,x)):0;
const goodName=x=>typeof x==="string"?x.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,"").trim().replace(/\s+/g," ").slice(0,32):"";
const shopItems={
 tin:{name:"Pocket tin",price:4,capacity:1,detail:"One little swap fits under the lid.",kind:"hide",art:"tin"},
 bison:{name:"Woodland hide",price:7,capacity:2,detail:"A bark-patterned container for two swaps.",kind:"hide",art:"wood"},
 chest:{name:"Moonlight chest",price:11,capacity:3,detail:"A roomy, brass-edged box for three swaps.",kind:"hide",art:"chest"},
 marble:{name:"Sea-glass marble",price:1,detail:"A tiny blue gleam from the coast.",kind:"swag",art:"marble"},
 badge:{name:"Wattle badge",price:2,detail:"A little golden flowering branch.",kind:"swag",art:"badge"},
 pebble:{name:"Painted moon pebble",price:3,detail:"A smooth stone with a silver crescent.",kind:"swag",art:"pebble"},
};
const spaces={
 "wood-bank":{name:"Creekside root",place:"Lanternwood Creek Bank",x:77,y:74},
 "coast-shore":{name:"Sandstone nook",place:"Moonwater Shoreline",x:71,y:80},
 "ridge-track":{name:"Banksia stone",place:"Starlight Wildflower Track",x:65,y:77},
};
const foundCoins={
 glade:{name:"Firefly Glade",x:33,y:76},
 "coast-pools":{name:"Tidal Rock Pools",x:43,y:80},
 "wood-hollow":{name:"Fernlight Hollow",x:66,y:76},
 "ridge-ledge":{name:"Starlight Viewfinder Ledge",x:73,y:79},
};
const read=x=>{
 const n={earned:[],spent:round(x?.spent,9999),stock:{},hides:[]};
 n.earned=[...new Set(objects(x?.earned).filter(k=>typeof k==="string"&&validEarned(k)))].slice(0,300);
 for(const [k,i] of Object.entries(shopItems))if(i.kind==="swag")n.stock[k]=round(x?.stock?.[k],8);
 const seen=new Set(),spots=new Set();
 for (const h of objects(x?.hides).slice(0,3)){
  if(!own(shopItems,h?.kind)||shopItems[h.kind].kind!=="hide"||seen.has(h.kind))continue;
  seen.add(h.kind);
  const at=own(spaces,h.at)&&!spots.has(h.at)?h.at:"";if(at)spots.add(at);
  const stuff=objects(h.stuff).slice(0,shopItems[h.kind].capacity).flatMap(o=>{
   if(o?.from==="shop"&&own(shopItems,o.id)&&shopItems[o.id].kind==="swag")return [{from:"shop",id:o.id}];
   if(o?.from==="trail"&&Number.isInteger(o.id)&&o.id>=0&&o.id<100)return [{from:"trail",id:o.id}];
   return [];
  });
  n.hides.push({kind:h.kind,label:goodName(h.label),at:stuff.length?at:"",stuff,signed:h.signed===true});
 }
 return n;
};
const keyFor=n=>String(n||"").trim().toLowerCase();
function fromLocal(key){try{return JSON.parse(localStorage.getItem(key)||"null")}catch{return null}}
const group=(xs,max)=>[...new Set(objects(xs).filter(i=>Number.isInteger(i)&&i>=0&&i<max))];
function rewardIds(progress,owner){
 const ids=[];
 const credit=(list,prefix,max)=>group(list,max).forEach(i=>ids.push(prefix+i));
 credit(progress?.found,"a-cache-",3);
 credit(progress?.nature,"a-nature-",36);
 credit(progress?.wild,"a-wild-",4);
 credit(progress?.stars,"a-spark-",3);
 if(progress?.won===true)ids.push("a-last-0");
 [["mistwood","u"],["american","s"]].forEach(([region,abbr])=>{
  const save=fromLocal("dolphintouch-"+region+"-v1:"+encodeURIComponent(owner));
  credit(save?.seals,abbr+"-cache-",3);
  for(let i=0;i<3;i++)credit(save?.nature?.[i],abbr+"-nature-"+["a","b","c"][i]+"-",35);
 });
 return ids;
}
const validCredit=/^(?:[aus]-cache-[0-2]|[aus]-nature-(?:[abc]-)?\d{1,2}|a-wild-[0-3]|a-spark-[0-2]|a-last-0)$/;
const validEarned=k=>(validCredit.test(k)||k.startsWith("loose-")&&own(foundCoins,k.slice(6)));
const weigh=k=>k.startsWith("loose-")||k.includes("-spark-")?2:k==="a-last-0"?7:k.includes("-cache-")?4:1;
function stockBalance(data,progress,owner){
 data.earned=[...new Set([...data.earned,...rewardIds(progress,owner)])].filter(validEarned);
 return Math.max(0,data.earned.reduce((total,tag)=>total+weigh(tag),0)-data.spent);
}
const words=(tag,t,cls)=>{const n=document.createElement(tag);if(t)n.textContent=t;if(cls)n.className=cls;return n};
const btn=(t,run,cls="")=>{const b=words("button",t,cls);b.type="button";b.addEventListener("click",run);return b;};
const art={
 coin:'<circle cx="32" cy="33" r="22" fill="#8e592c"/><circle cx="31" cy="31" r="21" fill="#ffc675" stroke="#64432d" stroke-width="3"/><circle cx="31" cy="31" r="16" fill="#ce8b45" stroke="#fff0aa" stroke-width="2"/><path d="m31 17 3.8 9.5L45 31l-10.2 3.8L31 45l-3.8-10.2L17 31l10.2-4.5Z" fill="#ffe699"/><path d="M31 21v20M21 31h20" stroke="#9b623f" stroke-width="1"/>',
 tin:'<ellipse cx="32" cy="50" rx="24" ry="6" fill="#111c27"/><path d="M9 25 13 18h37l6 7v19q0 5-6 5H15q-6 0-6-5Z" fill="#568a8c" stroke="#2a4d4e" stroke-width="2"/><path d="M9 25q24 4 47 0l-5-8H14Z" fill="#99d1bd" stroke="#3f6663" stroke-width="2"/><path d="M10 30h45" stroke="#d3e9ba" stroke-width="2"/><path d="M23 38h19" stroke="#c1e2d1" stroke-width="2"/>',
 wood:'<ellipse cx="32" cy="51" rx="24" ry="6" fill="#111c27"/><path d="M14 15q17-9 36 1l5 8-4 22q-17 11-38 0l-4-22Z" fill="#9f7454" stroke="#483321" stroke-width="2"/><path d="M14 15q19-8 36 2l5 7q-20 8-46 0Z" fill="#c29a68" stroke="#533d2d" stroke-width="2"/><path d="M18 31q2 7 1 14m8-13q0 7 2 16m10-17q-4 8 0 16m6-17 3 13" fill="none" stroke="#5d4836" stroke-width="2"/><path d="M21 21q13-6 22 0" fill="none" stroke="#e9c899" stroke-width="2"/>',
 chest:'<ellipse cx="33" cy="52" rx="25" ry="6" fill="#111c27"/><path d="M9 25q1-13 12-15h23q11 4 12 15v22l-6 4H15l-6-4Z" fill="#594263" stroke="#291e30" stroke-width="2"/><path d="M9 25q2-13 12-15h23q10 3 12 15Z" fill="#905e8c"/><path d="M17 12v36m32-36v36M9 28h47" fill="none" stroke="#d8ae69" stroke-width="2"/><rect x="28" y="26" width="9" height="11" rx="2" fill="#ffe1a0"/><circle cx="32.5" cy="31" r="1.5" fill="#6d4540"/>',
 marble:'<ellipse cx="32" cy="49" rx="22" ry="7" fill="#111c27"/><circle cx="31" cy="30" r="20" fill="#3d809b" stroke="#183c58" stroke-width="2"/><path d="M16 37q8-19 31-14M17 42q14-13 31-10" stroke="#83d5cc" stroke-width="4" fill="none"/><circle cx="23" cy="21" r="5" fill="#c9f1d9"/>',
 badge:'<circle cx="31" cy="32" r="22" fill="#4d7c64" stroke="#d5be77" stroke-width="3"/><path d="M18 47q9-18 25-29m-14 15-4-10m9 5 7 1" stroke="#b3d49a" stroke-width="2" fill="none"/><g fill="#ffdc83"><circle cx="25" cy="23" r="4"/><circle cx="43" cy="18" r="4"/><circle cx="41" cy="28" r="3.5"/><circle cx="18" cy="34" r="3.5"/></g>',
 pebble:'<path d="M9 36q4-20 25-24 21 2 23 20-6 20-31 20-17-2-17-16Z" fill="#6b769a" stroke="#3b3d58" stroke-width="2"/><path d="M40 22q-15 0-15 12 2 11 14 9-17 12-22-5-4-13 23-16Z" fill="#e4e9ec"/><path d="M46 32v6m-3-3h6m-3-12v4m-2-2h4" stroke="#ebd3a1" stroke-width="1.5"/>'
};
function picture(which){
 const n=words("span",null,"shop-art");
 // SVG paths are all constant illustrations above.
 n.innerHTML='<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">'+(art[which]||art.coin)+'</svg>';
 return n;
}
const money=value=>value+" geocoin"+(value===1?"":"s");
const hideName=h=>h.label||shopItems[h.kind].name;
const whereName=k=>spaces[k]?spaces[k].place:"";
const sceneLabel=k=>spaces[k]?spaces[k].name+" · "+spaces[k].place:"";

/*
 * Context writes shop/inventory together. A method may refuse a write if the
 * explorer changed or storage is blocked. The game owns all backpack records.
 */
function mount(ctx) {
 const shop=words("dialog",null,"trail-cache-shop");shop.setAttribute("aria-labelledby","trail-shop-title");shop.id="trail-cache-shop";
 const heading=words("h2","Crossroads Cache Shop");heading.id="trail-shop-title";
 const header=words("header",null,"trail-shop-head"),closeShop=btn("Back to the trail",()=>shop.close(),"quiet");
 header.append(heading,closeShop);
 const purse=words("p",null,"trail-shop-purse"),lead=words("p","Find geocoins along the trail or earn them by recording nature finds, wildlife, and main caches. Your hides are private to this browser save.","trail-shop-lead");
 const status=words("p",null,"trail-shop-status");status.setAttribute("role","status");status.tabIndex=-1;
 const nav=words("div",null,"trail-shop-nav"),body=words("div",null,"trail-shop-body");
 const tabs=["Browse the shop","Stock and place your hides"];
 const tabButtons=tabs.map((t,i)=>btn(t,()=>{tab=i;status.textContent="";renderShop();},"quiet"));
 nav.append(...tabButtons);
 shop.append(header,purse,lead,nav,body,status);
 document.body.append(shop);
 const visitor=words("dialog",null,"trail-cache-shop trail-personal-hide");visitor.setAttribute("aria-labelledby","trail-personal-hide-title");
 document.body.append(visitor);
 let owner="",tab=0,opener,hideOpener,at="",foot,markers;
 const get=()=>read(ctx.shop());
 const update=()=>{if(at&&foot&&markers)renderScene(at,foot,markers);updatePurse();};
 function openShop(e){
  if(shop.open)return;owner=keyFor(ctx.name());tab=0;opener=e?.currentTarget||document.activeElement;
  status.textContent="";renderShop();shop.showModal();shop.scrollTop=0;closeShop.focus();
 }
 function assign(message){status.textContent=message||"";renderShop();update();status.focus({preventScroll:true});}
 function transaction(action,expected=owner){
  const result=ctx.transact(expected,(shopRaw,swaps,progress)=>{
   const saved=read(shopRaw),credit=stockBalance(saved,progress,expected);
   const msg=action(saved,swaps,credit);
   return msg.ok?{shop:saved,details:msg.details,message:msg.message}:msg;
  });
  return result||{ok:false,message:"The browser could not save this change."};
 }
 function run(action){
  const result=transaction(action);assign(result.message);return result.ok;
 }
 function buy(k) {
  const item=shopItems[k];
  run((data,swaps,credit)=>{
   if(credit<item.price)return {ok:false,message:"You need "+money(item.price-credit)+" more."};
   if(item.kind==="hide"){
    if(data.hides.some(h=>h.kind===k))return {ok:false,message:"You already own this hide."};
    data.hides.push({kind:k,label:"",at:"",stuff:[],signed:false});
   }else{
    if(data.stock[k]>=8)return {ok:false,message:"That shelf of your swag pouch is full."};
    data.stock[k]++;
   }
   data.spent+=item.price;
   return {ok:true,message:item.name+(item.kind==="hide"?" is ready to stock in your workshop.":" is in your shop swag pouch.")};
  });
 }
 function renderStore(data,credit){
  const groups=[["Cache hides","hide"],["Swag for your own hides","swag"]];
  for(const [label,kind] of groups){
   body.append(words("h3",label));
   const shelf=words("div",null,"trail-shop-shelf");
   for(const [key,item] of Object.entries(shopItems)){
    if(item.kind!==kind)continue;
    const card=words("article",null,"trail-shop-wares");
    const h=words("h4",item.name),p=words("p",item.detail),owned=kind==="hide"&&data.hides.some(d=>d.kind===key);
    const count=kind==="swag"?data.stock[key]:0;
    const add=btn(owned?"In your workshop":"Buy for "+money(item.price),()=>buy(key),"trail-shop-buy");
    add.disabled=owned||credit<item.price||count>=8;
    add.setAttribute("aria-label",owned?item.name+" in your workshop":"Buy "+item.name+" for "+money(item.price));
    card.append(picture(item.art),h,p,add);
    if(count)card.append(words("small",count+" in your shop swag pouch"));
    shelf.append(card);
   }
   body.append(shelf);
  }
 }
 function contentInfo(item){return item.from==="shop"?shopItems[item.id]:ctx.describe(item.id);}
 function openContents(list,h,editable){
  if(!h.stuff.length){list.append(words("li","Nothing inside yet."));return;}
  h.stuff.forEach((item,i)=>{
   const desc=contentInfo(item);
   if(!desc)return;
   const li=words("li",null,"trail-hide-content");
   if(desc.art)li.append(picture(desc.art));
   if(desc.image){const im=words("img");im.src=desc.image;im.alt="";li.append(im);}
   li.append(words("span",desc.name));
   if(editable){
    const back=btn("Take back",()=>run((data,swaps)=>{
     const next=data.hides.find(q=>q.kind===h.kind),held=next?.stuff[i];
     if(!next||next.at||held?.id!==item.id||held?.from!==item.from)return {ok:false,message:"That item moved. Try opening the workshop again."};
     if(held.from==="trail"){
      if(swaps.puzzleStash.length>=15)return {ok:false,message:"Your backpack swap pocket is full."};
      swaps.puzzleStash.push(held.id);
     }else{
      if(data.stock[held.id]>=8)return {ok:false,message:"Your shop swag pouch is full."};
      data.stock[held.id]++;
     }
     next.stuff.splice(i,1);
     return {ok:true,message:desc.name+" is back with you."};
    }),"quiet");
    back.setAttribute("aria-label","Take back "+desc.name);li.append(back);
   }
   list.append(li);
  });
 }
 function itemPicker(data,hide){
  const wrap=words("div",null,"trail-stock-controls"),select=words("select");
  select.setAttribute("aria-label","Choose a swap for "+hideName(hide));
  const option=(value,t)=>{const n=words("option",t);n.value=value;return n;};
  select.append(option("","Choose something to tuck inside"));
  const owned=words("optgroup");owned.label="Your shop swag";
  for(const [k,count] of Object.entries(data.stock))if(count>0)owned.append(option("shop:"+k,shopItems[k].name+" ("+count+")"));
  const swaps=words("optgroup");swaps.label="From your backpack swap pocket";
  for(const v of ctx.listSwaps())swaps.append(option("trail:"+v.slot+":"+v.id,v.name));
  if(owned.children.length)select.append(owned);
  if(swaps.children.length)select.append(swaps);
  const add=btn("Add to hide",()=>{
   const [kind,k,id]=select.value.split(":");
   if(!k)return;
   run((m,stash)=>{
    const box=m.hides.find(h=>h.kind===hide.kind);
    if(!box||box.at||box.stuff.length>=shopItems[box.kind].capacity)return {ok:false,message:"There’s no room to add that."};
    if(kind==="trail"){
     const i=Number(k),type=Number(id);
     if(stash.puzzleStash[i]!==type||ctx.isClipped(type))return {ok:false,message:"That swap moved or is clipped to your backpack. Nothing was taken."};
     stash.puzzleStash.splice(i,1);box.stuff.push({from:"trail",id:type});
    }else if(own(shopItems,k)&&shopItems[k].kind==="swag"&&m.stock[k]>0){
     m.stock[k]--;box.stuff.push({from:"shop",id:k});
    }else return {ok:false,message:"That item isn’t in the pouch."};
    return {ok:true,message:"Swag tucked into "+hideName(box)+"."};
   });
  },"trail-shop-buy");
  add.disabled=true; select.addEventListener("change",()=>{add.disabled=!select.value;});
  if(select.options.length>1)wrap.append(select,add);
  else wrap.append(words("p","No loose swaps to add yet. Buy swag or earn a few spare swaps along the way."));
  wrap.append(words("small","Your active swap and anything clipped to the backpack stay with you."));
  return wrap;
 }
 function placePicker(data,hide){
  const box=words("div",null,"trail-place-controls"),select=words("select");
  select.setAttribute("aria-label","Choose a hiding spot for "+hideName(hide));
  const stub=words("option","Choose an approved hiding spot");stub.value="";
  select.append(stub);
  for(const key of Object.keys(spaces)){
   if(data.hides.some(h=>h.at===key))continue;
   const o=words("option",sceneLabel(key));o.value=key;select.append(o);
  }
  const place=btn("Place this hide",()=>{
   const location=select.value,current=keyFor(ctx.name());
   if(!location||current!==owner)return;
   if(run(m=>{
    const h=m.hides.find(h=>h.kind===hide.kind);
    if(!h||h.at||!h.stuff.length||!own(spaces,location)||m.hides.some(q=>q.at===location))return {ok:false,message:"That spot isn’t available."};
    h.at=location;return {ok:true,message:hideName(h)+" placed at "+sceneLabel(location)+"."};
   })){shop.close();ctx.visit(location);}
  },"trail-shop-buy");
  place.disabled=true;select.addEventListener("change",()=>{place.disabled=!select.value;});
  if(select.options.length>1)box.append(select,place);
  else box.append(words("p","Your marked spots are already occupied."));
  return box;
 }
 function renderWorkshop(data) {
  body.append(words("h3","Your cache workshop"));
  if(!data.hides.length){body.append(words("p","No containers yet. Browse the shop to pick your first hide."));return;}
  for(const h of data.hides){
   const card=words("article",null,"trail-workshop-hide"),cap=shopItems[h.kind].capacity;
   const top=words("div",null,"trail-workshop-top");
   const title=words("h4",hideName(h));
   top.append(picture(shopItems[h.kind].art),title,words("span",h.stuff.length+" / "+cap+" swaps inside","trail-workshop-count"));
   const list=words("ul",null,"trail-hide-contents");
   openContents(list,h,!h.at);card.append(top,list);
   if(h.at){
    card.append(words("p","Placed at "+sceneLabel(h.at)+"."));
    card.append(btn("Visit this hide",()=>{shop.close();ctx.visit(h.at);},"trail-shop-buy"));
    card.append(btn("Bring it back to the workshop",()=>run(m=>{
     const box=m.hides.find(q=>q.kind===h.kind);if(!box||!box.at)return {ok:false,message:"This hide is already in the workshop."};
     box.at="";return {ok:true,message:"The container and all its swag are back in the workshop."};
    }),"quiet"));
   }else{
    const input=words("input"),rename=btn("Save name",()=>run(m=>{
     const k=m.hides.find(q=>q.kind===h.kind);if(!k)return {ok:false,message:"This hide isn’t available."};
     k.label=goodName(input.value);return {ok:true,message:"Hide name saved."};
    }),"quiet");
    input.value=h.label||"";input.placeholder=shopItems[h.kind].name;input.type="text";input.maxLength=32;input.setAttribute("aria-label","Name for "+shopItems[h.kind].name);
    const nameControls=words("div",null,"trail-stock-controls");nameControls.append(input,rename);card.append(nameControls);
    if(h.stuff.length<cap)card.append(itemPicker(data,h));
    if(h.stuff.length)card.append(placePicker(data,h));
    else card.append(words("small","Add at least one swap before placing this hide."));
   }
   body.append(card);
  }
 }
 function renderShop(){
  const name=keyFor(ctx.name());
  if(shop.open&&name!==owner){shop.close();return;}
  const data=get(),credit=stockBalance(data,ctx.progress(),name);
  const sc=shop.scrollTop;
  purse.replaceChildren(picture("coin"),words("strong",money(credit)+" available"));
  tabButtons.forEach((b,i)=>b.setAttribute("aria-pressed",i===tab?"true":"false"));
  body.replaceChildren();if(tab===0)renderStore(data,credit);else renderWorkshop(data);
  shop.scrollTop=sc;
 }
 shop.addEventListener("close",()=>{if(opener?.isConnected)opener.focus({preventScroll:true});opener=null;});
 function openHide(key,e){
  const src=get().hides.find(h=>h.at===key);
  if(!src||visitor.open)return;
  const expected=keyFor(ctx.name());
  hideOpener=e?.currentTarget||document.activeElement;
  visitor.replaceChildren();
  const title=words("h2",hideName(src));title.id="trail-personal-hide-title";
  const close=btn("Back to the trail",()=>visitor.close(),"quiet");
  const h=words("header",null,"trail-shop-head");h.append(title,close);
  const artBox=words("div",null,"trail-visit-art");artBox.append(picture(shopItems[src.kind].art));
  const list=words("ul",null,"trail-hide-contents");
  openContents(list,src,false);
  const note=words("p",src.signed?"Your name is already in the log.":"A little cache you stocked yourself.","trail-shop-status");
  note.setAttribute("role","status");
  const sign=btn("Sign my hide’s log",()=>{
   const r=transaction(m=>{
    const ownHide=m.hides.find(q=>q.at===key);
    if(!ownHide)return {ok:false,message:"This hide is no longer here."};
    if(ownHide.signed)return {ok:true,message:"Your name is already in the log."};
    ownHide.signed=true;return {ok:true,message:(ctx.name()||"Trail Explorer")+" signed the log."};
   },expected);
   note.textContent=r.message;
   if(r.ok){sign.hidden=true;close.focus();update();}
  },"trail-shop-buy");sign.hidden=src.signed;
  visitor.append(h,words("p",sceneLabel(key)+" · Personal virtual hide"),artBox,list,note,sign);
  visitor.showModal();close.focus();
 }
 visitor.addEventListener("close",()=>{if(hideOpener?.isConnected)hideOpener.focus({preventScroll:true});hideOpener=null;});
 function pickup(key){
  const expected=keyFor(ctx.name()),coin="loose-"+key;
  const result=transaction(m=>{
   if(!own(foundCoins,key)||m.earned.includes(coin))return {ok:false,message:"You’ve already picked up those geocoins here."};
   m.earned.push(coin);return {ok:true,message:"Two geocoins found at "+foundCoins[key].name+"."};
  },expected);
  ctx.say(result.message||"The browser couldn’t save the coin pickup.");
  if(result.ok){update();ctx.focusStage();}
 }
 function marker(target,label,pic,x,y,fn){
  const pin=btn(null,fn,"trail-shop-pin");pin.dataset.shopHook="1";pin.append(picture(pic));pin.style.left=x+"%";pin.style.top=y+"%";
  pin.setAttribute("aria-label",label);pin.title=label;target.append(pin);
 }
 function sceneAction(label,fn){
  const a=btn(label,fn,"quiet trail-shop-scene-action");a.dataset.shopHook="1";foot.append(a);
 }
 function renderScene(key,actions,pins){
  at=key;foot=actions;markers=pins;
  for(const box of [foot,markers])box.querySelectorAll("[data-shop-hook]").forEach(n=>n.remove());
  if(key==="crossing"){
   marker(markers,"Visit the Crossroads Cache Shop","chest",63,84,openShop);
   sceneAction("Visit the Crossroads Cache Shop",openShop);
  }
  const data=get(),coin=foundCoins[key],found=data.earned.includes("loose-"+key);
  if(coin&&!found){
   const grab=()=>pickup(key);
   marker(markers,"Pick up two geocoins","coin",coin.x,coin.y,grab);
   sceneAction("Pick up two geocoins",grab);
  }
  const here=data.hides.find(h=>h.at===key);
  if(here&&own(spaces,key)){
   const see=e=>openHide(key,e), where=spaces[key];
   marker(markers,"Open your hide: "+hideName(here),shopItems[here.kind].art,where.x,where.y,see);
   sceneAction("Open your hide: "+hideName(here),see);
  }
 }
 let purseLine,goBtn;
 function updatePurse(){
  if(!purseLine)return;
  const data=get(),credit=stockBalance(data,ctx.progress(),keyFor(ctx.name()));
  purseLine.textContent=money(credit)+" available"+(data.hides.length?" · "+data.hides.length+" personal "+(data.hides.length===1?"hide":"hides"):"");
 }
 function pack(anchor){
  if(!anchor||purseLine)return;
  const box=words("div",null,"trail-shop-pack-purse");
  purseLine=words("strong");goBtn=btn("Go to the cache shop",()=>ctx.visit("crossing"),"quiet");
  box.append(picture("coin"),purseLine,goBtn);anchor.after(box);
  const dialog=box.closest("dialog");
  if(dialog)new MutationObserver(()=>{if(dialog.open)updatePurse()}).observe(dialog,{attributes:true,attributeFilter:["open"]});
  updatePurse();
 }
 return {renderScene,pack,updatePurse};
}
window.TrailCacheShop={read,mount};
})();
