/* Backpack view only: original items, actions and save handlers stay in place. */
(()=>{
 "use strict";
 const specs=[
  ["gear","Main gear",".stump-scene"],["books","Books",".book-pocket"],
  ["hides","Hide supplies",".trail-pack-hide-pocket"],["shop","Shop pouch",".trail-pack-shop-pouch:not(.trail-pack-hide-pocket,.trail-patch-roll)"],
  ["patches","Patch roll",".trail-patch-roll"],["keepsakes","Trail keepsakes",".trail-full-keepsake-pocket"],["clipped","Clipped on",".trail-in-use"],
  ["travel","Travellers",".trail-traveller-pack"],["seasonal","Seasonal travellers",".season-collection"],
  ["winter","Christmas goodies",".xmas-goodies"],["christmas","Christmas pocket",".sleigh-pocket"],
  ["log","Journey log",".pack-ledger-tog"],["styles","Backpack styles",".trail-pack-style-menu"]
 ];
 const hidden=(n,state)=>{if(n.hidden!==state)n.hidden=state;};
 const make=(name,label,cls)=>{const n=document.createElement(name);if(label)n.textContent=label;if(cls)n.className=cls;return n;};
 const toggle=(label,fn)=>{const b=make("button",label,"quiet");b.type="button";b.addEventListener("click",fn);return b;};
 const short=matchMedia("(max-height:530px)"),narrow=matchMedia("(max-width:560px)");
 const reduce=matchMedia("(prefers-reduced-motion:reduce)");
 function install(pack){
  if(pack.dataset.pockets)return;
  const head=pack.querySelector(".stump-head"),scene=pack.querySelector(".stump-scene"),slots=scene?.querySelector(".stump-items");
  const detail=pack.querySelector("#stump-use,#regionalPackContents");
  if(!head||!scene||!slots||!detail)return;
  let active="gear",page=0,last="",queued=false,spill=false,styleWasOpen=false,lastOpen=false;
  const items=new Map();
  const nav=make("nav",null,"pack-pocket-tabs");nav.setAttribute("aria-label","Open a backpack pocket");
  const foot=make("div",null,"pack-pocket-pages");
  const live=make("output",null,"pack-pocket-page-label");live.setAttribute("aria-live","polite");
  const previous=toggle("‹ Previous",()=>{page--;spill=true;draw()});
  const next=toggle("Next ›",()=>{page++;spill=true;draw()});
  const back=toggle("‹ Back to gear",()=>{select("gear");items.get("gear")?.button.focus()});
  foot.append(previous,live,next,back);pack.append(nav,foot);
  const log=pack.querySelector(".pack-ledger-tog");if(log)pack.append(log);
 const keepsakes=make("details",null,"trail-full-keepsake-pocket");
 const keepsakeHead=make("summary","Trail keepsakes"),keepsakeNote=make("p","Treasures from your signed caches travel with you."),keepsakeList=make("ul",null,"trail-pouch-grid");
 keepsakes.append(keepsakeHead,keepsakeNote,keepsakeList);keepsakes.hidden=true;pack.append(keepsakes);
 const read=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch{return null}};
 let keepsakeStamp="";
 const refreshKeepsakes=()=>{
  const player=read("dolphintouch-little-wonders-expedition")?.player||read("dolphintouch-europe-preview-player-v1")||"";
  const slug=encodeURIComponent(String(player).trim().slice(0,40).toLowerCase()),earned=[];
  for(const region of ["de","nl","sc"]){const cfg=window.TrailExpansionData?.[region],state=read("dolphintouch-europe-preview-v1:"+region+":"+slug);if(!cfg||!state)continue;
   if(state.signature)earned.push({name:cfg.reward,place:cfg.country+" · "+cfg.cacheName});
   for(const l of cfg.levels||[])if(state.levelLogs?.[l.id]?.signature)earned.push({name:l.reward,place:cfg.country+" · "+l.name,art:l.openArt});
  }
  const stamp=JSON.stringify(earned);if(stamp===keepsakeStamp)return;keepsakeStamp=stamp;keepsakes.hidden=!earned.length;
  keepsakeList.replaceChildren();for(const reward of earned){const li=make("li",null,"card");if(reward.art){const image=make("img");image.src=reward.art;image.alt="Cache contents";li.append(image)}const desc=make("div");desc.append(make("strong",reward.name),make("small",reward.place));li.append(desc);keepsakeList.append(li);}
 };
 refreshKeepsakes();

  const pocketHot=toggle("Books",()=>{select("books");items.get("books")?.button.focus()});pocketHot.classList.add("pack-book-hit");
  pocketHot.setAttribute("aria-label","Open the backpack’s book pocket");
  scene.append(pocketHot);
  pack.dataset.pockets="ready";
  function find(selector){return pack.querySelector(selector.split(",").map(s=>s.trim()).filter(Boolean).join(","));}
  function select(id){
   if(id!=="styles"&&active==="styles")pack.querySelector(".trail-pack-style-toggle")?.click();
   active=id;page=0;spill=true;draw();
  }
  function listFor(id,panel){
   if(id==="gear")return [...slots.children].filter(n=>n.matches("button"));
   if(["hides","shop","patches","winter","log","keepsakes"].includes(id))return [...(panel.querySelector(".trail-pouch-grid,.trail-patch-catalog,.pack-ledger,:scope > ul")?.children??[])];
   if(id==="seasonal")return [...(panel.querySelector(".season-collection-list")?.children??[])];
   if(id==="christmas")return [...(panel.querySelector(".sleigh-pocket-items")?.children??[])];
   if(id==="travel")return [...panel.querySelectorAll(":scope > .trail-traveller-line")];
   return [];
  }
  function animation(rows){
   if(reduce.matches)return;
   rows.slice(0,12).forEach((r,i)=>r.animate?.([
    {opacity:.15,transform:"translate("+Math.max(-105,(-20-i*8))+"px,-29px) rotate(-7deg) scale(.88)"},
    {opacity:1,transform:"translate(0,4px) rotate(2deg)"},
    {opacity:1,transform:"none"}
   ],{duration:470,delay:Math.min(i,8)*32,easing:"ease-out",fill:"backwards"}));
  }
  function draw(){
   queued=false;
   if(pack.open!==lastOpen){lastOpen=pack.open;if(lastOpen)refreshKeepsakes();if(lastOpen&&detail.querySelector("h3,h4,button")&&[...slots.children].some(b=>b.getAttribute("aria-pressed")==="true"))active="detail";}
   for(const [id,label,selector] of specs){
    let panel=find(selector);
    if(!panel&&(id==="christmas"||id==="seasonal")){
     const title=id==="christmas"?"Christmas pocket":"Seasonal Travel Bugs";
     panel=[...pack.querySelectorAll(":scope > details")].find(d=>d.querySelector(":scope > summary")?.textContent.includes(title));
    }
    const cached=items.get(id);
    if(!panel){cached?.button.remove();items.delete(id);continue;}
    let button=cached?.button;
    if(!button){button=toggle(label,()=>select(id));nav.append(button);}
    items.set(id,{panel,button});
    if(id!=="styles"&&id!=="gear"){
     panel.dataset.packPanel=id;
     hidden(button,panel.hidden);
    }else if(id==="styles"){panel.dataset.packPanel=id;hidden(button,true);}
   }
   const style=items.get("styles")?.panel,styleOpen=Boolean(style&&!style.hidden);
   if(styleOpen!==styleWasOpen){styleWasOpen=styleOpen;if(styleOpen)active="styles";else if(active==="styles")active="gear";page=0;}
   if(items.get(active)?.button.hidden&&active!=="styles")active="gear";
   const state=items.get(active);
   if(!state&&active!=="detail")active="gear";
   if(active==="detail"&&!detail.querySelector("h3,h4,button"))active="gear";
   if(last!==active){last=active;page=0;}
   pack.dataset.packPocket=active;
   for(const [id,{panel,button}] of items){
    const chosen=active===id;
    button.setAttribute("aria-pressed",String(chosen));
    if(id!=="gear"){
     panel.toggleAttribute("data-pack-visible",chosen);
     if(chosen&&panel.tagName==="DETAILS"&&!panel.open)panel.open=true;
     if(panel.tagName==="DETAILS")panel.querySelector(":scope > summary")?.setAttribute("tabindex","-1");
    }
   }
   pack.querySelectorAll("[data-pack-page-off]").forEach(n=>n.removeAttribute("data-pack-page-off"));
   const panel=items.get(active)?.panel;
   const rows=panel?listFor(active,panel):[];
   let span=active==="gear"?(short.matches?(narrow.matches?3:5):narrow.matches?6:12):active==="patches"?2:active==="travel"?1:short.matches?2:narrow.matches?3:6;
   if(active==="patches"&&!panel.querySelector(".trail-patch-editor")?.hidden)span=1;
   const count=Math.max(1,Math.ceil(rows.length/span));
   page=Math.min(count-1,Math.max(0,page));
   const visible=rows.slice(page*span,(page+1)*span);
   rows.forEach((n,i)=>{
    const hide=i<page*span||i>=(page+1)*span;
    n.toggleAttribute("data-pack-page-off",hide);
    if(active==="travel"&&n.nextElementSibling?.matches(".trail-traveller-log"))n.nextElementSibling.toggleAttribute("data-pack-page-off",hide);
   });
   const cols=Math.max(1,Math.min(visible.length||1,narrow.matches?3:6));slots.style.setProperty("--pack-pocket-cols",String(cols));
   const pageText=count>1?"Page "+(page+1)+" of "+count:"";
   if(live.textContent!==pageText)live.textContent=pageText;
   hidden(previous,count<=1);hidden(next,count<=1);previous.disabled=page===0;next.disabled=page+1>=count;
   hidden(back,active!=="detail");
   if(spill){spill=false;animation(visible.length?visible:active==="books"?[...panel.querySelectorAll(".book-pocket-choice")]:panel&&active!=="gear"?[panel]:[]);}
  }
  function schedule(){if(!queued){queued=true;queueMicrotask(draw);}}
  pack.addEventListener("click",e=>{
   if(e.target.closest(".trail-pack-style-toggle"))return;
   if(e.target.closest(".stump-items button,.trail-in-use button")){
    setTimeout(()=>{if(detail.querySelector("h3,h4,button")){select("detail");detail.querySelector("h3,h4,[tabindex]")?.focus({preventScroll:true});}});
   }
  },true);
  pack.addEventListener("close",()=>{active="gear";page=0;last="";lastOpen=false;});
  new MutationObserver(schedule).observe(pack,{childList:true,subtree:true,attributes:true,attributeFilter:["open","hidden"]});
  narrow.addEventListener("change",schedule);short.addEventListener("change",schedule);
  draw();
 }
 document.addEventListener("DOMContentLoaded",()=>document.querySelectorAll("#stump-dialog,#regionalBackpack").forEach(install),{once:true});
})();
