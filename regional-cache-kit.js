
"use strict";
window.RegionalCacheKit=function({chapter,slot,player,records,onSign}){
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
 function pack(){
  const dlg=q("regionalBackpack"),spot=q("regionalPackContents");spot.replaceChildren(el("span","Trail pocket","eyebrow"),el("h3",bag[0]),el("p","Bring this to an open cache to swap it for something someone left behind."));
  if(!dlg.open)dlg.showModal();
 }
 q("regionalPackOpen").onclick=pack;q("regionalPackClose").onclick=()=>q("regionalBackpack").close();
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
  const trade=button("Swap items",()=>{
   [bag[0],bag[i+1]]=[bag[i+1],bag[0]];
   const saved=persist();contents();status.textContent="You took "+bag[0]+" and left "+bag[i+1]+"."+(saved?"":" This browser couldn’t save the swap.");
  });
  options.append(trade,button("Leave it",()=>{status.textContent="You left "+bag[i+1]+" for the next explorer."}));
  swap.append(tray,pocket,options,status);inv.append(swap);
 }
 return {
  isOpen(i){return opened.includes(i)},
  open(i){if(!opened.includes(i)){opened.push(i);persist()}},
  draw,
 };
};
