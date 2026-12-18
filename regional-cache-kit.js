
"use strict";
window.RegionalCacheKit=function({chapter,slot,player,records,onSign,carriedRewards,soundAllowed}){
 const q=id=>document.getElementById(id),storage=slot+":cache-kit-v1";
 const kits={
  uk:[["Oak-leaf token","Dipper charm","Bluebell bookmark","Little brass star"],["Water Seal","Root Seal","Star Seal"]],
  us:[["Wooden compass token","Cypress-leaf token","Pinecone charm","Dogwood pin"],["River Postcard","Sandhills Postcard","Virginia Postcard"]]
 };
 const [tokens,rewards]=kits[chapter];let data;
 try{data=JSON.parse(localStorage.getItem(storage)||"null")}catch{}
 const opened=[0,1,2].filter(i=>Array.isArray(data?.opened)&&data.opened.includes(i));
 const logs=[0,1,2].map(i=>typeof data?.logs?.[i]==="string"?data.logs[i].slice(0,40):"");
 const bag=Array.isArray(data?.items)&&data.items.length===4&&new Set(data.items).size===4&&data.items.every(t=>tokens.includes(t))?data.items.slice():tokens.slice();
 let shown=-1;
 function persist(){try{localStorage.setItem(storage,JSON.stringify({opened,logs,items:bag}));return true}catch{return false}}
 function el(tag,copy,cls){const n=document.createElement(tag);if(copy)n.textContent=copy;if(cls)n.className=cls;return n}
 function button(name,fn,cls){const n=el("button",name,cls);n.type="button";n.onclick=fn;return n}

 const dlg=q("regionalBackpack"),items=q("regionalStumpItems"),panel=q("regionalPackContents"),journal=q("regionalPackJournal"),skip=q("regionalPackSkip");
 const scene=q("regionalStump"),photo=q("regionalStumpPhoto"),clips={};
 let timer=0,closing=0,atCache=-1,selected="";
 const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
 function hush(){for(const a of Object.values(clips))a.pause()}
 function cue(name){
  if(!soundAllowed?.()||document.hidden)return;
  try{
   const a=clips[name]||(clips[name]=new Audio("gear-"+name+".wav?v=2"));
   a.loop=false;a.volume=.42;a.currentTime=0;void a.play().catch(()=>{});
  }catch{}
 }
 function tokenArt(token){return "regional-pack-"+chapter+"-"+tokens.indexOf(token)+".webp"}
 function exchange(i){
  [bag[0],bag[i+1]]=[bag[i+1],bag[0]];
  return "You took "+bag[0]+" and left "+bag[i+1]+"."+(persist()?"":" This browser couldn’t save the swap.");
 }
 function displayPack(message="",focusPiece=false){
  const pieces=[{key:"swap",kind:"swap",name:bag[0],img:tokenArt(bag[0])},
    ...(carriedRewards?.()||[]).map(i=>({key:"reward:"+i,kind:"card",name:rewards[i],img:"regional-cache-"+chapter+"-"+i+".webp",area:i}))];
  function image(src,cl){const n=el("img",null,cl);n.alt="";n.src=src;n.decoding="async";return n}
  scene.dataset.rows=String(Math.ceil(pieces.length/3));
  items.style.setProperty("--stump-cols",Math.min(pieces.length,4));items.style.setProperty("--stump-cols-phone",Math.min(pieces.length,3));
  items.replaceChildren(...pieces.map((t,i)=>{
   const b=button("",()=>{selected=t.key;displayPack("",true)});
   b.dataset.kind=t.kind;b.dataset.piece=t.key;b.setAttribute("aria-label","Select "+t.name);b.setAttribute("aria-pressed",String(t.key===selected));
   b.style.setProperty("--piece-delay",(.10+i*.078)+"s");b.style.setProperty("--piece-x",(-3-i*.8)+"rem");b.style.setProperty("--gather-delay",(Math.max(0,pieces.length-1-i)*.035)+"s");b.style.setProperty("--gather-x",(-4-i*1.4)+"rem");
   b.append(image(t.img),el("span",t.name,"piece-label"));return b;
  }));
  panel.replaceChildren();
  const pick=pieces.find(t=>t.key===selected);
  if(!pick){panel.append(el("p","Your trail gear is laid out on the stump."));return}
  const title=el("h3",pick.name);
  panel.append(image(pick.img,"item-closeup"),title);
  const realCache=atCache>=0&&q("fallsCache").open;
  if(pick.kind==="swap"){
   panel.append(el("p",realCache?"In the cache: "+bag[atCache+1]+".":"Bring this to an open cache to swap it."));
   if(realCache){const actions=el("div",null,"stump-use-actions");
    actions.append(button("Swap items",()=>{
      const notice=exchange(atCache);draw(atCache,(carriedRewards?.()||[]).includes(atCache));displayPack(notice,true);
    },"strong"),button("Leave it",()=>{displayPack("You left "+bag[atCache+1]+" for the next explorer.",true)}));panel.append(actions);
   }
  }else panel.append(el("p","A keepsake from "+records[pick.area]+". This one stays with you."));
  if(message){const p=el("p",message,"stump-context");p.setAttribute("role","status");panel.append(p)}
  if(focusPiece)items.querySelector('[data-piece="'+selected+'"]')?.focus({preventScroll:true});
 }
 function enableItems(on){for(const n of [items,panel,journal])n.inert=!on}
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
  atCache=Number.isInteger(cache)?cache:-1;selected="";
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
   if(e.animationName==="stump-journal-land"&&dlg.classList.contains("opening"))cue("pack-book");
   if(e.animationName==="stump-flap-down"&&dlg.classList.contains("closing"))cue("pack-buckle");
 });
 journal.onclick=()=>{if(journal.inert)return;
  const next=q("trailJournal");q("natureJournalOpen").click();
  if(next?.open)next.addEventListener("close",()=>{if(dlg.open)journal.focus({preventScroll:true})},{once:true});
 };
 function draw(i,signed){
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
     logs[i]=name;persist();onSign(i);draw(i,true);q("next")?.focus();
   };log.append(row);
  }
  inv.append(log);
  const swap=el("section",null,"cache-swap");swap.append(el("h4","Swap or leave"));
  const tray=el("p"),pocket=el("p"),status=el("p",null,"cache-swap-status");status.setAttribute("role","status");
  function contents(){tray.textContent="In the cache: "+bag[i+1];pocket.textContent="In your backpack: "+bag[0]}
  contents();
  const options=el("div",null,"choices");
  const trade=button("Swap items",()=>{status.textContent=exchange(i);contents()});
  options.append(trade,button("Leave it",()=>{status.textContent="You left "+bag[i+1]+" for the next explorer."}),button("Open backpack",()=>pack(i)));
  swap.append(tray,pocket,options,status);inv.append(swap);
 }
 return {
  isOpen(i){return opened.includes(i)},
  open(i){if(!opened.includes(i)){opened.push(i);persist()}},
  draw,
 };
};
