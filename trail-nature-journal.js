
"use strict";
window.TrailJournal=function({title,atlas,places,records,isLogged,onLog,where,facts,onClose}){
 const q=id=>document.getElementById(id), dialog=q("trailJournal"), stage=q("tj-stage"), prev=q("tj-prev"),next=q("tj-next"),index=q("tj-index-button"),nav=q("tj-controls");
 const all=records.flatMap((list,area)=>list.map((rec,j)=>({area,j,rec,key:area+":"+j})));
 const saved=()=>all.filter(e=>isLogged(e.area,e.j));
 let view="cover",picked=null,serial=0,returnFocus=null;
 function tag(name,copy,cls){const n=document.createElement(name);if(copy)n.textContent=copy;if(cls)n.className=cls;return n}
 function button(copy,fn,cls){const b=tag("button",copy,cls);b.type="button";b.addEventListener("click",fn);return b;}
 function photo(host,file,alt){if(!file)return;const n=tag("img",null,"tj-place-photo");n.src=file;n.alt=alt;host.append(n)}
 function focus(n){if(n){n.tabIndex=n.tabIndex<0?-1:n.tabIndex;n.focus({preventScroll:true})}}
 function change(to,entry=null,motion=true){view=to;picked=entry;render(motion);dialog.scrollTop=0;focus(stage.querySelector("[data-tj-focus]"))}
 function render(motion=false){
  stage.replaceChildren();const list=saved(),pos=picked?list.findIndex(e=>e.key===picked.key):-1;
  nav.hidden=view==="cover";index.hidden=view==="index"||(view==="entry"&&pos<=0);prev.disabled=false;next.disabled=false;
  if(view==="cover"){
   const c=tag("div",null,"tj-cover");const im=tag("img");im.src="moonlight-leather-journal.webp";im.alt="An old leather field journal";
   const b=button("Untie & open journal",()=>{const n=++serial;b.disabled=true;if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&im.animate){im.animate([{transform:"rotateY(0)",opacity:1},{transform:"rotateY(-30deg)",opacity:.35}],{duration:630,easing:"ease-in-out",fill:"forwards"});setTimeout(()=>{if(dialog.open&&n===serial)change("index")},630)}else change("index")},"strong");
   b.dataset.tjFocus="";c.append(im,b);stage.append(c);return;
  }
  if(view==="back"){
   prev.textContent=list.length?"‹ Last entry":"‹ Contents";next.disabled=true;next.textContent="End of journal";q("tj-count").textContent="Back cover";
   const c=tag("div",null,"tj-cover tj-back"), emblem=tag("span","❧");emblem.setAttribute("aria-hidden","true");const h=tag("strong",title);h.dataset.tjFocus="";c.append(emblem,h);stage.append(c);return;
  }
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
   if(location){photo(left,location.file,"Painted trail view: "+location.title);left.append(tag("p",location.title,"tj-kicker"));}
   const stamp=tag("p",pos<0?"":"Recorded in your journal.","tj-stamp");stamp.setAttribute("role","status");
   if(pos<0){left.append(button("Log this find",()=>{if(!isLogged(e.area,e.j))onLog(e.area,e.j);if(isLogged(e.area,e.j))change("entry",e,false)},"tj-log"))}else left.append(stamp);
   right.append(tag("h4","Field notes"));facts(right,e.area,e.j);
  }
  stage.append(spread);
 }
 function begin(to,e,from){
  serial++;returnFocus=from||document.activeElement;view=to;picked=e;render(false);
  if(!dialog.open)dialog.showModal();dialog.scrollTop=0;focus(stage.querySelector("[data-tj-focus]"));
 }
 q("trailJournalTitle").textContent=title;q("tj-close").onclick=()=>dialog.close();
 q("natureJournalOpen").onclick=e=>begin("cover",null,e.currentTarget);
 index.onclick=()=>change("index");
 prev.onclick=()=>{const list=saved(),i=picked?list.findIndex(e=>e.key===picked.key):-1;if(view==="index")change("cover",null,false);else if(view==="back"&&list.length)change("entry",list.at(-1));else if(i>0)change("entry",list[i-1]);else change("index")};
 next.onclick=()=>{const list=saved(),i=picked?list.findIndex(e=>e.key===picked.key):-1;if(view==="index"&&list.length)change("entry",list[0]);else if(i>=0&&i+1<list.length)change("entry",list[i+1]);else change("back")};
 dialog.addEventListener("close",()=>{serial++;const target=onClose(picked?.area,picked?.j)||returnFocus;if(target?.isConnected)target.focus({preventScroll:true})});
 return {openSighting(area,j,from){const e=all.find(e=>e.area===area&&e.j===j);if(e)begin("entry",e,from)},close(){if(dialog.open)dialog.close()}};
};
