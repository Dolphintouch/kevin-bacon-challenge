
"use strict";
window.RegionalCacheKit=function({chapter,slot,player,records,onSign,carriedRewards,soundAllowed,fieldGear,bonusItems=[]}){
 const q=id=>document.getElementById(id),storage=slot+":cache-kit-v1";
 const kits={
  uk:[["Oak-leaf token","Dipper charm","Bluebell bookmark","Little brass star"],["Water Seal","Root Seal","Star Seal"]],
  us:[["Wooden compass token","Cypress-leaf token","Pinecone charm","Dogwood pin"],["River Postcard","Sandhills Postcard","Virginia Postcard"]]
 };

 const [tokens,rewards]=kits[chapter];
 const tiers=chapter==="uk"?[2,3,1,3]:[2,1,2,3];
 const bonusSpecs=new Map();
 for(const row of (Array.isArray(bonusItems)?bonusItems:[])){
  if(!row||!/^[a-z][a-z0-9-]{0,63}$/.test(row.key)||bonusSpecs.has(row.key)||
   typeof row.name!=="string"||!row.name.trim()||tokens.includes(row.name)||
   [...bonusSpecs.values()].some(x=>x.name===row.name)||!Number.isSafeInteger(row.points)||row.points<1||
   typeof row.art!=="string"||!/^(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:webp|png|jpe?g|svg)$/.test(row.art))continue;
  bonusSpecs.set(row.key,{key:row.key,name:row.name,points:row.points,art:row.art,initial:row.initial,rewardOnly:row.rewardOnly===true});
 }
 const machineKey=token=>token?.startsWith?.("bonus:")?token.slice(6):null;
 const known=token=>typeof token==="string"&&(tokens.includes(token)||bonusSpecs.has(machineKey(token)));
 const meta=token=>{
  const i=tokens.indexOf(token);
  if(i>=0)return {key:token,name:token,points:tiers[i],art:"regional-pack-"+chapter+"-"+i+".webp"};
  const spec=bonusSpecs.get(machineKey(token));
  if(!spec)return null;
  const {key,name,points,art}=spec;return {key,name,points,art};
 };
 const localPin=chapter==="uk"?"dipper":"dogwood",pinToken=chapter==="uk"?"Dipper charm":"Dogwood pin";
 const isLocalPin=token=>token===pinToken;
 const ownedCharms=()=>window.TrailBackpackCharms?.available(player,undefined,undefined,undefined,chapter==="uk"?packItems.some(isLocalPin):undefined,chapter==="us"?packItems.some(isLocalPin):undefined)||[...charms];
 const equippedSwap=token=>isLocalPin(token)&&Boolean(window.TrailBackpackCharms?.worn(player,ownedCharms(),localPin));
 const removeFirst=()=>chapter==="uk"?"Unclip the Dipper charm before swapping it.":"Unpin the Dogwood Pin before swapping it.";
 const nameOf=token=>meta(token)?.name||"Unknown item";
 const value=token=>meta(token)?.points||0;
 const valueText=token=>value(token)+" "+(value(token)===1?"point":"points");
 const named=token=>nameOf(token)+" · "+valueText(token);
 let data;

 try{data=JSON.parse(localStorage.getItem(storage)||"null")}catch{}
 const opened=[0,1,2].filter(i=>Array.isArray(data?.opened)&&data.opened.includes(i));
 const logs=[0,1,2].map(i=>typeof data?.logs?.[i]==="string"?data.logs[i].slice(0,40):"");

 const legacy=Array.isArray(data?.items)&&data.items.length===4&&new Set(data.items).size===4&&data.items.every(t=>tokens.includes(t))?data.items.slice():tokens.slice();
 const valid=(row,n)=>Array.isArray(row)&&row.length===n&&Array.from(row).every(known);
 const validPack=row=>Array.isArray(row)&&row.length>=3&&row.length<=9&&Array.from(row).every(known);
 const extras=chapter==="uk"?[2,0,1]:[2,3,1];
 const packItems=validPack(data?.stock?.pack)?data.stock.pack.slice():[
   legacy[0],...[1,2,3].filter(v=>v!==value(legacy[0])).map(v=>tokens[tiers.indexOf(v)])
 ];
 const caches=[0,1,2].map(i=>valid(data?.stock?.caches?.[i],2)?data.stock.caches[i].slice():[
   legacy[i+1],tokens[extras[i]]===legacy[i+1]?tokens[(extras[i]+1)%tokens.length]:tokens[extras[i]]
 ]);

 const bonusStock=Object.create(null);
 function loadBonus(saved){
  for(const [key,spec] of bonusSpecs){
   if(spec.rewardOnly)continue;
   const initial=tokens.includes(spec.initial)?spec.initial:(bonusSpecs.has(spec.initial)?"bonus:"+spec.initial:"bonus:"+key);
   bonusStock[key]=known(saved?.[key])?saved[key]:initial;
  }
 }
 loadBonus(data?.stock?.bonus);
 const charmSpecs={fox:{name:"Fox Den charm",where:"A bronze keepsake found beside the path at the little fox den in Glassroot Hollow."},
   firefly:{name:"Firefly Lantern charm",where:"A keepsake from the lights at Firefly Overlook."}};
 const nativeCharm=chapter==="uk"?"fox":"firefly";
 const validSwagKey=i=>Number.isInteger(i)&&i>=0&&i<3||typeof i==="string"&&/^match-[012]$/.test(i);
 const swagLevels=new Set(Array.isArray(data?.swagLevels)?data.swagLevels.filter(validSwagKey):[]);
 const charms=new Set(Array.isArray(data?.charms)?data.charms.filter(k=>k===nativeCharm):[]);
 let shown=-1;

 function persist(){try{localStorage.setItem(storage,JSON.stringify({opened,logs,items:legacy,charms:[...charms],swagLevels:[...swagLevels],stock:{pack:packItems,caches,bonus:bonusStock}}));return true}catch{return false}}
 function refresh(){
  let saved;
  try{saved=JSON.parse(localStorage.getItem(storage)||"null")}catch{return false}
  if(!saved)return true;
  for(const i of [0,1,2]){
   if(Array.isArray(saved.opened)&&saved.opened.includes(i)&&!opened.includes(i))opened.push(i);
   if(typeof saved.logs?.[i]==="string")logs[i]=saved.logs[i].slice(0,40);
   if(valid(saved.stock?.caches?.[i],2))caches[i]=saved.stock.caches[i].slice();
  }
  if(validPack(saved.stock?.pack))packItems.splice(0,packItems.length,...saved.stock.pack);
  if(Array.isArray(saved.swagLevels))for(const i of saved.swagLevels)if(validSwagKey(i))swagLevels.add(i);
  if(Array.isArray(saved.charms)&&saved.charms.includes(nativeCharm))charms.add(nativeCharm);
  loadBonus(saved.stock?.bonus);
  return true;
 }
 function bonusContents(key){
  if(!bonusSpecs.has(key)||bonusSpecs.get(key).rewardOnly||!refresh())return null;
  const wanted=bonusStock[key];
  return {
   item:meta(wanted),
   offers:packItems.flatMap((t,index)=>t!==wanted&&!equippedSwap(t)&&value(t)>=value(wanted)?[{index,...meta(t)}]:[])
  };
 }
 function tradeBonus(key,index,expectedName,expectedOfferName){
  const fail=reason=>({ok:false,reason});
  if(!bonusSpecs.has(key)||bonusSpecs.get(key).rewardOnly)return fail("That cache could not be found.");
  if(!refresh())return fail("This browser couldn’t read the saved backpack.");
  const wanted=bonusStock[key],offered=itemAt(packItems,index);
  if(nameOf(wanted)!==expectedName)return fail("The cache contents changed. Check what’s inside and choose again.");
  if(!offered||(expectedOfferName!==undefined&&nameOf(offered)!==expectedOfferName))return fail("Your backpack changed. Choose what to leave again.");
  if(equippedSwap(offered))return fail(removeFirst());
  if(wanted===offered)return fail("Choose a different item to leave.");
  if(value(offered)<value(wanted))return fail("Leave an item worth the same number of points or more.");
  packItems[index]=wanted;bonusStock[key]=offered;
  if(!persist()){
   packItems[index]=offered;bonusStock[key]=wanted;
   return fail("This browser couldn’t save the swap. Nothing was moved.");
  }
  if(dlg.open)displayPack();
  return {ok:true,received:nameOf(wanted),left:nameOf(offered)};
 }

 function el(tag,copy,cls){const n=document.createElement(tag);if(copy)n.textContent=copy;if(cls)n.className=cls;return n}
 function button(name,fn,cls){const n=el("button",name,cls);n.type="button";n.onclick=fn;return n}

 const dlg=q("regionalBackpack"),items=q("regionalStumpItems"),panel=q("regionalPackContents"),journal=q("regionalPackJournal"),skip=q("regionalPackSkip");
 const scene=q("regionalStump"),photo=q("regionalStumpPhoto"),clips={};
 let timer=0,closing=0,atCache=-1,selected="",packPage=0;
 const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
 function hush(){for(const a of Object.values(clips))a.pause()}
 function cue(name){
  if(!soundAllowed?.()||document.hidden)return;
  try{
   const a=clips[name]||(clips[name]=new Audio("gear-"+name+".wav?v=2"));
   a.loop=false;a.volume=.42;a.currentTime=0;void a.play().catch(()=>{});
  }catch{}
 }
 function tokenArt(token){return meta(token)?.art}

 function itemAt(list,index){return Number.isInteger(index)&&index>=0&&index<list.length?list[index]:null}
 function swapForm(i,{given=null,onDone}){
  const form=el("form",null,"fair-swap-form"),pairs=el("div",null,"fair-swap-choices");
  const advice=el("p","Leave an item worth the same or more than the one you take. Points are just for this game.","fair-swap-rule");
  function pick(label,placeholder,list,initial){
   const wrap=el("label",label),input=el("select");
   const blank=el("option",placeholder);blank.value="";input.append(blank);
   list.forEach((item,j)=>{const o=el("option",named(item));o.value=j;if(list===giveSnapshot&&equippedSwap(item)){o.disabled=true;o.textContent+=chapter==="uk"?" · Unclip first":" · Unpin first"}input.append(o)});
   input.value=Number.isInteger(initial)?String(initial):"";wrap.append(input);pairs.append(wrap);return input;
  }
  const giveSnapshot=packItems.slice(),takeSnapshot=caches[i].slice();
  const give=pick("Leave from your backpack","Choose what to leave",giveSnapshot,given);
  const take=pick("Take from the cache","Choose what to take",takeSnapshot);
  const compare=el("p",null,"fair-swap-result");compare.setAttribute("role","status");
  const confirm=el("button","Confirm swap","strong");confirm.type="submit";
  const read=input=>input.value===""?null:Number(input.value);
  function examine(){
    const g=read(give),t=read(take),offered=itemAt(giveSnapshot,g),wanted=itemAt(takeSnapshot,t);
    const full=!!(offered&&wanted),fair=full&&!equippedSwap(offered)&&value(offered)>=value(wanted)&&offered!==wanted;
    confirm.disabled=!fair;compare.dataset.fair=String(fair);
    if(!full)compare.textContent="Choose one item on each side.";
    else if(equippedSwap(offered))compare.textContent=removeFirst();
    else if(offered===wanted)compare.textContent="Those are the same item. Choose a different one.";
    else if(!fair)compare.textContent="Too low: "+valueText(offered)+" offered; "+valueText(wanted)+" needed. Pick a higher-value item to leave.";
    else compare.textContent="Leave "+valueText(offered)+" and take "+valueText(wanted)+". This swap is allowed.";
    return {g,t,offered,wanted,fair};
  }
  give.onchange=take.onchange=examine;
  form.onsubmit=event=>{
   event.preventDefault();const {g,t,offered,wanted,fair}=examine();if(!fair)return;
   if(!refresh()||equippedSwap(offered)||itemAt(packItems,g)!==offered||itemAt(caches[i],t)!==wanted){
    onDone("The items changed. Check what’s here and choose again.",g);return;
   }
   packItems[g]=wanted;caches[i][t]=offered;
   if(!persist()){
    packItems[g]=offered;caches[i][t]=wanted;
    onDone("This browser couldn’t save the swap. Nothing was moved.",g);return;
   }
   onDone("You took "+nameOf(wanted)+" and left "+nameOf(offered)+".",g);
  };
  form.append(advice,pairs,compare,confirm);examine();return form;
 }

 function displayPack(message="",focusPiece=false){
  const shared=window.TrailBackpackCharms,owned=ownedCharms();
  const portable=owned.filter(id=>id!==localPin).map(id=>{const item=shared?.items[id]||charmSpecs[id];return {key:"charm:"+id,charmId:id,kind:"keepsake",name:item.name,where:item.where,img:item.image||"regional-bonus-charm-"+id+".webp"}});
  shared?.render(scene,player,owned);
  const pieces=[...packItems.map((name,i)=>({key:"swap:"+i,kind:"swap",name,img:tokenArt(name),index:i,charmId:isLocalPin(name)?localPin:null})),
    ...portable,...(fieldGear?.()||[]).map(t=>({...t,kind:"gear"})),
    ...(carriedRewards?.()||[]).map(i=>({key:"reward:"+i,kind:"card",name:rewards[i],img:"regional-cache-"+chapter+"-"+i+".webp",area:i}))];
  function image(src,cl){const n=el("img",null,cl);n.alt="";n.src=src;n.decoding="async";return n}
  const loose=pieces.filter(t=>!t.charmId||!shared?.worn(player,owned,t.charmId));
  shared?.inUseList(panel,player,owned,id=>{selected=id===localPin?"swap:"+packItems.findIndex(isLocalPin):"charm:"+id;displayPack("",true)});
  const pageSize=dlg.dataset.pockets?Math.max(1,loose.length):6,pages=Math.max(1,Math.ceil(loose.length/pageSize));packPage=Math.min(packPage,pages-1);
  const displayed=loose.slice(packPage*pageSize,(packPage+1)*pageSize);
  scene.dataset.rows=String(Math.ceil(displayed.length/3));
  items.style.setProperty("--stump-cols",Math.min(displayed.length,4));items.style.setProperty("--stump-cols-phone",Math.min(displayed.length,3));
  items.replaceChildren(...displayed.map((t,i)=>{
   const b=button("",()=>{selected=t.key;displayPack("",true)});
   b.dataset.kind=t.kind;b.dataset.piece=t.key;b.setAttribute("aria-label","Select "+(t.kind==="swap"?nameOf(t.name):t.name));b.setAttribute("aria-pressed",String(t.key===selected));
   b.style.setProperty("--piece-delay",(.10+i*.078)+"s");b.style.setProperty("--piece-x",(-3-i*.8)+"rem");b.style.setProperty("--gather-delay",(Math.max(0,displayed.length-1-i)*.035)+"s");b.style.setProperty("--gather-x",(-4-i*1.4)+"rem");
   b.append(image(t.img),el("span",t.kind==="swap"?named(t.name):t.name,"piece-label"));return b;
  }));
  panel.replaceChildren();
  if(pages>1){const nav=el("nav",null,"stump-use-actions"),prev=button("‹ Earlier gear",()=>{packPage--;selected="";displayPack();panel.querySelector("button:not(:disabled)")?.focus({preventScroll:true})}),next=button("More gear ›",()=>{packPage++;selected="";displayPack();panel.querySelector("button:not(:disabled)")?.focus({preventScroll:true})});prev.disabled=packPage===0;next.disabled=packPage>=pages-1;nav.setAttribute("aria-label","Backpack pages");nav.append(prev,el("span","Gear page "+(packPage+1)+" / "+pages),next);panel.append(nav)}
  const pick=pieces.find(t=>t.key===selected);
  if(!pick){panel.append(el("p","Your trail gear is laid out on the stump."));return}
  const title=el("h3",pick.kind==="swap"?nameOf(pick.name):pick.name);
  panel.append(image(pick.img,"item-closeup"),title);
  const realCache=atCache>=0&&q("fallsCache").open;
  if(pick.kind==="swap"){

   const clipped=equippedSwap(pick.name);
   panel.append(el("p",valueText(pick.name)+(clipped?(chapter==="uk"?" · Unclip it before offering it at a cache.":" · Unpin it before offering it at a cache."):realCache?" · Choose what to take from this cache.":" · Bring it to an open cache to swap it.")));
   if(pick.charmId){
    const actions=el("div",null,"stump-use-actions");
    shared?.addControl(actions,{name:player,owned,id:pick.charmId,refresh:ownedCharms,update:msg=>{if(realCache)draw(atCache,(carriedRewards?.()||[]).includes(atCache));displayPack(msg,true)}});
    panel.append(actions);
   }
   if(realCache&&!clipped){panel.append(swapForm(atCache,{given:pick.index,onDone:(notice,i)=>{
     selected="swap:"+i;draw(atCache,(carriedRewards?.()||[]).includes(atCache));displayPack(notice,true);
   }}),button("Leave items as they are",()=>displayPack("You left the cache items where they were.",true)));}

  }else if(pick.kind==="gear"){
   panel.append(el("p",pick.where));
   if(pick.use)panel.append(button("Use "+pick.name,pick.use));
  }else{
   const spot=shared?.worn(player,owned,pick.charmId);
   panel.append(el("p",spot?"In use · "+spot.name+(["amethyst","dolphin"].includes(pick.charmId)?". If it’s tradeable, remove it before offering it in Map I.":"."):pick.where?pick.where+(pick.charmId==="amethyst"?" You can pin it on here, or trade it at a cache in Map I.":pick.charmId==="dolphin"?" You can clip it on here. The trade version can still be swapped in Map I.":" This charm is yours to keep, not a swap."):"A keepsake from "+records[pick.area]+". This one stays with you."));
   if(pick.charmId){
    const actions=el("div",null,"stump-use-actions");
    shared?.addControl(actions,{name:player,owned,id:pick.charmId,refresh:ownedCharms,update:msg=>displayPack(msg,true)});
    panel.append(actions);
   }
  }
  if(message){const p=el("p",message,"stump-context");p.setAttribute("role","status");panel.append(p)}
  if(focusPiece){
   const action=pick.charmId&&panel.querySelector(".trail-charm-use");
   if(action)action.focus();
   else items.querySelector('[data-piece="'+selected+'"]')?.focus({preventScroll:true});
  }
 }
 function enableItems(on){for(const n of [items,panel])n.inert=!on;if(panel.previousElementSibling?.classList.contains("trail-in-use"))panel.previousElementSibling.inert=!on}
 function finishOpening(focus=false){const onSkip=document.activeElement===skip;clearTimeout(timer);timer=0;dlg.classList.remove("opening");enableItems(true);skip.hidden=true;if(focus&&onSkip)items.querySelector("button")?.focus({preventScroll:true})}
 function closePack(){
  if(!dlg.open||closing)return;
  hush();finishOpening();dlg.scrollTop=0;
  if(reduced()){dlg.close();return}
  dlg.classList.add("closing");enableItems(false);cue("pack-fabric");
  closing=setTimeout(()=>dlg.close(),2460);
 }
 function pack(cache=-1){
  if(dlg.open)return;
  refresh();
  atCache=Number.isInteger(cache)?cache:-1;selected="";packPage=0;
  if(!photo.getAttribute("src"))photo.src=photo.dataset.src;
  displayPack();dlg.showModal();dlg.scrollTop=0;
  if(!reduced()){
   dlg.classList.add("opening");enableItems(false);skip.hidden=false;cue("pack-fabric");
   timer=setTimeout(()=>finishOpening(true),2630);
  }else finishOpening();
 }
 q("regionalPackOpen").onclick=()=>pack();q("regionalPackClose").onclick=closePack;
 skip.onclick=()=>{hush();finishOpening(true)};
 dlg.addEventListener("cancel",e=>{e.preventDefault();closePack()});
 dlg.addEventListener("close",()=>{hush();clearTimeout(timer);clearTimeout(closing);timer=closing=0;dlg.classList.remove("opening","closing");enableItems(true);skip.hidden=true});
 dlg.addEventListener("animationstart",e=>{if(e.animationName==="stump-flap-up"&&dlg.classList.contains("opening"))cue("pack-buckle")});
 dlg.addEventListener("animationend",e=>{
   if(!dlg.open)return;
   if(e.animationName==="stump-spill"&&dlg.classList.contains("opening"))cue(e.target.dataset.kind==="card"?"pack-card":"pack-swap");
   if(e.animationName==="stump-flap-down"&&dlg.classList.contains("closing"))cue("pack-buckle");
 });
 journal.onclick=()=>{if(dlg.classList.contains("closing"))return;
  const next=q("trailJournal");q("natureJournalOpen").click();
  if(next?.open)next.addEventListener("close",()=>{if(dlg.open)journal.focus({preventScroll:true})},{once:true});
 };
 function draw(i,signed){
  refresh();
  const host=q("regionalCacheInside"),open=opened.includes(i)||signed;
  host.hidden=!open;
  if(!open){host.replaceChildren();shown=-1;return}
  if(shown!==i||!host.childElementCount){
   shown=i;host.replaceChildren();
   const intro=el("div",null,"cache-inside-head"),title=el("h3","Inside the cache");
   title.id="cacheInsideTitle";title.tabIndex=-1;intro.append(title,el("p","The latch gives way. Here’s what the last explorer left inside."));
   const image=el("img",null,"cache-inside-art");image.src="regional-cache-"+chapter+"-"+i+".webp";image.alt=records[i]+": an open cache with the "+rewards[i]+" inside.";image.width=760;image.height=500;
   host.append(intro,image,el("div",null,"cache-inside-inventory"));host.lastElementChild.id="cacheInsideInventory";
  }
  const inv=q("cacheInsideInventory");inv.replaceChildren();
  inv.append(el("h4",rewards[i]),el("p",signed?"Reward collected for this trail.":"Sign the logbook to collect this reward and continue.","cache-reward-note"));
  const log=el("section",null,"cache-logbook");log.append(el("h4","Sign the logbook"));
  if(logs[i])log.append(el("p","Signed as "+logs[i]+".","cache-log-saved"));
  else {
   if(signed)log.append(el("p","You already completed this cache. You can still add your name to its logbook."));
   const row=el("form",null,"cache-sign");const label=el("label","Explorer name");label.htmlFor="cacheLogName";
   const input=el("input");input.id="cacheLogName";input.name="explorer";input.maxLength=40;input.required=true;input.autocomplete="nickname";input.value=player||"Trail Explorer";
   const sign=el("button","Sign logbook","strong");sign.type="submit";row.append(label,input,sign);
   row.onsubmit=event=>{
     event.preventDefault();const name=input.value.trim().slice(0,40);if(!name){input.focus();return}
     refresh();logs[i]=name;persist();onSign(i);draw(i,true);q("next")?.focus();
   };log.append(row);
  }
  inv.append(log);
  const swap=el("section",null,"cache-swap");swap.append(el("h4","Swap or leave"));

  function showChoices(message=""){
   const old=swap.querySelector(".fair-swap-body");if(old)old.remove();
   const body=el("div",null,"fair-swap-body");
   const feedback=el("p",message,"cache-swap-status");feedback.setAttribute("role","status");feedback.tabIndex=-1;
   const options=el("div",null,"choices fair-swap-actions");
   options.append(button("Leave items as they are",()=>{feedback.textContent="You left the cache items where they were."}),button("Open backpack",()=>pack(i)));
   body.append(swapForm(i,{onDone:note=>{showChoices(note);swap.querySelector(".cache-swap-status")?.focus({preventScroll:true})}}),options,feedback);
   swap.append(body);
  }
  showChoices();inv.append(swap);

 }
 return {
  isOpen(i){refresh();return opened.includes(i)},
  open(i){refresh();if(!opened.includes(i)){opened.push(i);persist()}},
  bonusContents,
  tradeBonus,
  hasSwag(key){return validSwagKey(key)&&refresh()&&swagLevels.has(key)},
  awardSwag(index,level,key=level){
   if(!Number.isInteger(level)||level<0||level>2||(key!==level&&key!=="match-"+level))return false;
   const matching=typeof key==="string",reward=matching?(bonusSpecs.get(key)?.rewardOnly?"bonus:"+key:null):Number.isInteger(index)?tokens[index]:null;
   if(!reward||!refresh())return false;
   if(swagLevels.has(key))return true;
   const extra=[...swagLevels].filter(k=>typeof k==="string").length;
   if(packItems.length>=6+extra+Number(matching))return false;
   packItems.push(reward);swagLevels.add(key);
   if(persist())return true;
   packItems.pop();swagLevels.delete(key);return false;
  },
  hasCharm(k){return k===nativeCharm&&refresh()&&charms.has(k)},
  keepCharm(k){if(k!==nativeCharm||!refresh()||charms.has(k))return false;charms.add(k);if(persist())return true;charms.delete(k);return false},
  draw,
 };
};
