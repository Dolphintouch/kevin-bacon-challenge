
"use strict";
window.TrailJournal=function({title,atlas,places,records,isLogged,onLog,where,facts,onClose,paintUrl,paintSlot}){
 const q=id=>document.getElementById(id), dialog=q("trailJournal"), stage=q("tj-stage"), prev=q("tj-prev"),next=q("tj-next"),index=q("tj-index-button"),nav=q("tj-controls");
 const all=records.flatMap((list,area)=>list.map((rec,j)=>({area,j,rec,key:area+":"+j})));
 const saved=()=>all.filter(e=>isLogged(e.area,e.j));

 let view="cover",picked=null,serial=0,returnFocus=null,paintingTurn=0;
 const watercolours=new Set();
 try{const list=JSON.parse(localStorage.getItem(paintSlot)||"[]");if(Array.isArray(list))list.forEach(k=>{if(all.some(e=>e.key===k))watercolours.add(k)})}catch{}
 function savePaint(e){watercolours.add(e.key);try{localStorage.setItem(paintSlot,JSON.stringify([...watercolours]));return true}catch{return false}}

 function tag(name,copy,cls){const n=document.createElement(name);if(copy)n.textContent=copy;if(cls)n.className=cls;return n}
 function button(copy,fn,cls){const b=tag("button",copy,cls);b.type="button";b.addEventListener("click",fn);return b;}
 function photo(host,file,alt){if(!file)return;const n=tag("img",null,"tj-place-photo");n.src=file;n.alt=alt;host.append(n)}
 function focus(n){if(n){n.tabIndex=n.tabIndex<0?-1:n.tabIndex;n.focus({preventScroll:true})}}
 
 function change(to,entry=null,motion=true,direction=1){
  const animate=motion&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
  const old=animate?stage.querySelector(direction<0?".tj-page:first-child":".tj-page:last-child"):null;
  const leaf=old?.cloneNode(true);
  paintingTurn++;view=to;picked=entry;render(false);dialog.scrollTop=0;
  if(leaf){
   const spread=stage.querySelector(".tj-spread");if(spread){
    leaf.inert=true;leaf.setAttribute("aria-hidden","true");leaf.querySelectorAll("[id]").forEach(n=>n.removeAttribute("id"));
    leaf.classList.add("tj-flip-leaf",direction<0?"tj-flip-back":"tj-flip-forward");spread.append(leaf);
    leaf.addEventListener("animationend",()=>leaf.remove(),{once:true});
   }
  }
  focus(stage.querySelector("[data-tj-focus]"));
 }
 function jacketTwine(){
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 260 340");svg.setAttribute("aria-hidden","true");svg.classList.add("tj-twine");
  const path="M12 182 Q79 179 120 177 Q141 177 147 162 Q155 149 163 154 Q180 163 163 173 Q154 178 137 175 Q123 165 110 157 Q97 152 89 162 Q83 171 98 178 Q111 184 130 177 Q183 182 247 188 M129 176 Q139 190 134 214 M126 177 Q117 197 100 208";
  for(const [colour,width] of [["#594027",6.2],["#d0a971",3.4]]){
   const p=document.createElementNS(svg.namespaceURI,"path");
   p.setAttribute("d",path);p.setAttribute("pathLength","1");p.setAttribute("fill","none");p.setAttribute("stroke-linecap","round");
   p.setAttribute("stroke",colour);p.setAttribute("stroke-width",width);svg.append(p);
  }
  return svg;
 }
 function render(motion=false){
  stage.replaceChildren();const list=saved(),pos=picked?list.findIndex(e=>e.key===picked.key):-1;
  nav.hidden=view==="cover"||view==="painting";index.hidden=view==="index"||(view==="entry"&&pos<=0);prev.disabled=false;next.disabled=false;
  if(view==="cover"){
   const c=tag("div",null,"tj-cover"),jacket=tag("div",null,"tj-jacket");const im=tag("img");im.src="moonlight-leather-journal.webp";im.alt="An old leather field journal";jacket.append(im,jacketTwine());

   const b=button("Untie & open journal",()=>{
    const n=++serial;b.disabled=true;
    if(matchMedia("(prefers-reduced-motion: reduce)").matches){change("index",null,false);return}
    jacket.classList.add("tj-untying");
    setTimeout(()=>{if(!dialog.open||n!==serial)return;jacket.classList.add("tj-cover-turn");
      setTimeout(()=>{if(dialog.open&&n===serial)change("index",null,false)},620);
    },1180);
   },"strong");
   b.dataset.tjFocus="";c.append(tag("span",title,"tj-cover-label"),jacket,b);stage.append(c);return;
  }
  if(view==="back"){
   prev.textContent=list.length?"‹ Last entry":"‹ Contents";next.disabled=true;next.textContent="End of journal";q("tj-count").textContent="Back cover";
   const c=tag("div",null,"tj-cover tj-back"), emblem=tag("span","❧");emblem.setAttribute("aria-hidden","true");const h=tag("strong",title);h.dataset.tjFocus="";c.append(emblem,h);stage.append(c);return;
  }
  if(view==="painting"){paintStudio(picked);return}
  const spread=tag("div",null,"tj-spread"+(motion?" tj-turn":""));
  const left=tag("section",null,"tj-page"),right=tag("section",null,"tj-page");spread.append(left,right);
  if(view==="index"){
   prev.textContent="‹ Front cover";next.textContent=list.length?"First entry ›":"Back cover ›";q("tj-count").textContent=list.length+" / "+all.length+" finds logged";
   left.append(tag("span",title,"tj-kicker"));const h=tag("h3","Little things along the trail");h.dataset.tjFocus="";left.append(h);
   photo(left,atlas,"Illustrated expedition landscape");
   left.append(tag("p","Tap a little sparkle as you walk. Your nature finds go here, separate from the clues that open caches."));
   right.append(tag("h4","Sightings so far"));const row=tag("div",null,"tj-index");right.append(row);
   if(!list.length)row.append(tag("p","The pages are still blank. Your first sighting is waiting out on the trail."));
   list.forEach(e=>row.append(button(e.rec[3]+" · "+places[e.area],()=>change("entry",e))));
  }else{
   prev.textContent=pos>0?"‹ Previous":"‹ Contents";next.textContent=pos<0?"Next ›":pos===list.length-1?"Back cover ›":"Next ›";next.disabled=pos<0;
   q("tj-count").textContent=pos<0?"New sighting":"Entry "+(pos+1)+" of "+list.length;
   const e=picked;left.append(tag("span",places[e.area]+" · "+e.rec[5],"tj-kicker"));
   const h=tag("h3",e.rec[3]);h.dataset.tjFocus="";left.append(h);
   const location=where(e.area,e.j);

   if(watercolours.has(e.key)){const art=tag("img",null,"tj-painted-entry");art.src=paintUrl(e.area,e.j);art.alt="Watercolour of "+e.rec[3];left.append(art)}
   else if(location)photo(left,location.file,"Painted trail view: "+location.title);
   if(location)left.append(tag("p",location.title,"tj-kicker"));

   const stamp=tag("p",pos<0?"":"Recorded in your journal.","tj-stamp");stamp.setAttribute("role","status");
   if(pos<0){left.append(button("Log this find",()=>{if(!isLogged(e.area,e.j))onLog(e.area,e.j);if(isLogged(e.area,e.j))change("entry",e,false)},"tj-log"))}else {
    left.append(stamp,button(watercolours.has(e.key)?"Replay the brush":"Paint this find",()=>change("painting",e,false),"tj-log"));
   }
   right.append(tag("h4","Field notes"));facts(right,e.area,e.j);
  }
  stage.append(spread);
 }

 function paintStudio(e){
  const ticket=++paintingTurn;
  const panel=tag("section",null,"tj-paint-panel"),head=tag("div",null,"tj-bar");
  const h=tag("h3",e.rec[3]+" · Watercolour");h.dataset.tjFocus="";
  const back=button("Back to entry",()=>change("entry",e,false));head.append(h,back);
  const canvas=tag("div",null,"tj-paint-paper"),img=tag("img",null,"tj-painted-reveal");
  img.alt="Watercolour of "+e.rec[3];img.hidden=true;
  const brush=tag("span",null,"tj-brush");brush.setAttribute("aria-hidden","true");brush.hidden=true;
  const status=tag("p","Watch the brush reveal a watercolour of your find.","tj-paint-status");status.setAttribute("role","status");
  canvas.append(img,brush);panel.append(head,canvas,status);stage.append(panel);
  const visible=()=>dialog.open&&view==="painting"&&ticket===paintingTurn&&e===picked;
  function finish(){if(!visible())return;brush.hidden=true;canvas.classList.remove("tj-painting");img.hidden=false;
    const persisted=savePaint(e);
    status.textContent=persisted?"Watercolour saved on this journal page.":"Watercolour added for this visit. This browser couldn’t save it.";
    panel.append(button("Replay the brush",()=>change("painting",e,false)));
  }
  img.addEventListener("load",()=>{
    if(!visible())return;
    img.hidden=false;if(matchMedia("(prefers-reduced-motion: reduce)").matches){finish();return}
    brush.hidden=false;canvas.classList.add("tj-painting");
    img.addEventListener("animationend",finish,{once:true});
    setTimeout(()=>{if(canvas.classList.contains("tj-painting"))finish()},2950);
  },{once:true});
  img.addEventListener("error",()=>{if(visible()){status.textContent="This watercolour didn’t load. Your sighting is still saved.";panel.append(button("Try again",()=>change("painting",e,false)))}},{once:true});
  img.src=paintUrl(e.area,e.j);
 }
 function begin(to,e,from){

  serial++;returnFocus=from||document.activeElement;view=to;picked=e;render(false);
  if(!dialog.open)dialog.showModal();dialog.scrollTop=0;focus(stage.querySelector("[data-tj-focus]"));
 }
 q("trailJournalTitle").textContent=title;q("tj-close").onclick=()=>dialog.close();
 q("natureJournalOpen").onclick=e=>begin("cover",null,e.currentTarget);
 index.onclick=()=>change("index");
 prev.onclick=()=>{const list=saved(),i=picked?list.findIndex(e=>e.key===picked.key):-1;if(view==="index")change("cover",null,false);else if(view==="back"&&list.length)change("entry",list.at(-1));else if(i>0)change("entry",list[i-1],true,-1);else change("index",null,true,-1)};
 next.onclick=()=>{const list=saved(),i=picked?list.findIndex(e=>e.key===picked.key):-1;if(view==="index"&&list.length)change("entry",list[0]);else if(i>=0&&i+1<list.length)change("entry",list[i+1]);else change("back")};
 dialog.addEventListener("close",()=>{serial++;paintingTurn++;const target=onClose(picked?.area,picked?.j)||returnFocus;if(target?.isConnected)target.focus({preventScroll:true})});
 return {openSighting(area,j,from){const e=all.find(e=>e.area===area&&e.j===j);if(e)begin("entry",e,from)},close(){if(dialog.open)dialog.close()}};
};
