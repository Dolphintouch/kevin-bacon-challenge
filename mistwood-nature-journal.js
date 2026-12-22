
"use strict";
window.TrailJournal=function({title,atlas,places,records,isLogged,onLog,where,facts,onClose,paintUrl,paintSlot,required=[],activeArea=()=>0,rewardLabel=()=>null}){
 const q=id=>document.getElementById(id), dialog=q("trailJournal"), stage=q("tj-stage"), prev=q("tj-prev"),next=q("tj-next"),index=q("tj-index-button"),nav=q("tj-controls");
 const all=records.flatMap((list,area)=>list.map((rec,j)=>({area,j,rec,key:area+":"+j})));
 const saved=()=>all.filter(e=>isLogged(e.area,e.j));

 let view="cover",picked=null,serial=0,returnFocus=null,paintingTurn=0,fieldSpotter=false,missingMode=false,filter="all";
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
    const sheet=tag("div",null,"tj-flip-leaf "+(direction<0?"tj-flip-back":"tj-flip-forward"));
    sheet.inert=true;sheet.setAttribute("aria-hidden","true");
    const front=tag("div",null,"tj-face"),back=tag("div",null,"tj-face tj-verso");front.append(leaf);sheet.append(front,back);spread.append(sheet);
    sheet.addEventListener("animationend",()=>sheet.remove(),{once:true});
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
  dialog.dataset.folioView=view;
  stage.replaceChildren();const list=saved(),pos=picked?list.findIndex(e=>e.key===picked.key):-1;
  nav.hidden=view==="cover"||view==="painting";index.hidden=view==="index"||(view==="entry"&&pos<=0);prev.disabled=false;next.disabled=false;
  if(view==="cover"){
   const c=tag("div",null,"tj-cover"),jacket=tag("div",null,"tj-jacket");const im=tag("img");im.src="moonlight-leather-journal.webp";im.alt="An old leather field journal";jacket.append(im,jacketTwine());

   const b=button("Untie & open journal",()=>{
    const n=++serial;b.disabled=true;
    if(matchMedia("(prefers-reduced-motion: reduce)").matches){change("index",null,false);return}
    jacket.classList.add("tj-untying");
    setTimeout(()=>{if(!dialog.open||n!==serial)return;jacket.classList.add("tj-cover-turn");
      setTimeout(()=>{if(dialog.open&&n===serial)change("index",null,false)},1250);
    },1570);
   },"strong");
   b.dataset.tjFocus="";c.append(tag("span",title,"tj-cover-label"),jacket,b,button("Show what I’m missing",()=>{missingMode=true;change("index",null,false)},"tj-missing-toggle"));stage.append(c);return;
  }
  if(view==="back"){
   prev.textContent=list.length?"‹ Last entry":"‹ Contents";next.disabled=!window.TrailBookChapters?.hasTurn(1);next.textContent=next.disabled?"End of journal":"Next chapter ›";q("tj-count").textContent="Back cover";
   const c=tag("div",null,"tj-cover tj-back"), emblem=tag("span","❧");emblem.setAttribute("aria-hidden","true");const h=tag("strong",title);h.dataset.tjFocus="";c.append(emblem,h);stage.append(c);return;
  }
  if(view==="painting"){paintStudio(picked);return}

  const spread=tag("div",null,"tj-spread "+(view==="entry"?"tj-entry":"tj-contents")+(motion?" tj-turn":""));
  const left=tag("section",null,"tj-page"),right=tag("section",null,"tj-page");spread.append(left,right);
  left.tabIndex=0;right.tabIndex=0;
  const pnum=pos<0?1:3+pos*2;
  left.append(tag("span","Page "+(view==="index"?1:pnum),"tj-kicker tj-folio"));
  right.append(tag("span","Page "+(view==="index"?2:pnum+1),"tj-kicker tj-folio"));
  if(view==="index"){
  const leftHead=tag("h3",missingMode?"What I’m missing":fieldSpotter?"Field spotter checklist":"Sightings checklist");
  if(view==="index")leftHead.dataset.tjFocus="";
  left.append(leftHead);
  const goalArea=picked?.area??activeArea(),goals=required[goalArea]||[];
  if(goals.length){const box=tag("section",null,"tj-goal-note");box.append(tag("strong","Required finds · "+places[goalArea]));const ul=tag("ul");for(const j of goals){const rec=records[goalArea][j];ul.append(tag("li",(isLogged(goalArea,j)?"✓ ":"○ ")+rec[3]+" · "+rec[0]));}box.append(ul);left.append(box);}
  const missing=all.filter(e=>!isLogged(e.area,e.j));
  left.append(button(missingMode?"Back to sightings checklist":"Show what I’m missing ("+missing.length+")",()=>{
   missingMode=!missingMode;render(false);focus(stage.querySelector(".tj-missing-toggle"));
  },"tj-missing-toggle"));
  if(missingMode){
   left.append(tag("p",missing.length?missing.length+" nature "+(missing.length===1?"find":"finds")+" left across Mistwood.":"All "+all.length+" nature finds are logged.","tj-tally"));
   for(const [area,place] of places.entries()){
    const entries=missing.filter(e=>e.area===area);
    if(!entries.length)continue;
    const group=tag("section",null,"tj-area"),head=tag("h4",place);
    head.append(tag("span",String(entries.length)+" left"));group.append(head);
    const names=tag("ul",null,"tj-missing-names");
    for(const e of entries){
     const row=tag("li"),location=where(e.area,e.j);
     row.append(tag("strong",e.rec[3]));
     const clues=[location?.title,e.rec[0]].filter(Boolean);
     if(clues.length)row.append(tag("small",clues.join(" · ")));
     names.append(row);
    }
    group.append(names);left.append(group);
   }
  }else{
   const checklist=all.filter(e=>fieldSpotter||e.rec[5]==="Wildlife"),
    observed=checklist.filter(e=>isLogged(e.area,e.j)).length;
   left.append(tag("p",observed+" / "+checklist.length+(fieldSpotter?" nature finds logged":" wildlife sightings logged"),"tj-tally"));
   for(const [area,place] of places.entries()){
    const entries=checklist.filter(e=>e.area===area),found=entries.filter(e=>isLogged(e.area,e.j));
    const group=tag("section",null,"tj-area"),head=tag("h4",place);
    head.append(tag("span",found.length+"/"+entries.length));group.append(head);
    if(found.length){
     const ul=tag("ul",null,"tj-area-list tj-recorded-list");
     for(const e of found){const li=tag("li");li.append(button("✓ "+e.rec[3],()=>change("entry",e),"tj-seen"));ul.append(li);}
     group.append(ul);
    }
    if(entries.length>found.length){
     const count=entries.length-found.length;
     group.append(tag("p",count+" "+(fieldSpotter?(count===1?"find":"finds"):(count===1?"wildlife sighting":"wildlife sightings"))+" still to discover","tj-unseen-count"));
    }
    left.append(group);
   }
   left.append(button(fieldSpotter?"‹ Wildlife checklist":"Open field spotter checklist ›",()=>{
    fieldSpotter=!fieldSpotter;render(false);focus(stage.querySelector(".tj-list-toggle"));
   },"tj-list-toggle"));
  }
   prev.textContent=window.TrailBookChapters?.hasTurn(-1)?"‹ Previous page":"‹ Front cover";next.textContent=list.length?"Next ›":window.TrailBookChapters?.hasTurn(1)?"Next chapter ›":"Back cover ›";q("tj-count").textContent="Pages 1–2 · "+list.length+" / "+all.length+" finds";
   right.append(tag("h3","How to use this journal"));
   right.append(tag("p","Tap a creature or a nature sparkle to open its journal entry. The checklist names the two specific finds you need for the level. Everything else is optional and can still be painted."));
   right.append(tag("p","Turn the page to browse the notes and watercolours you’ve collected."));
   if(list.length){
    const bar=tag("div",null,"tj-filter");bar.setAttribute("role","group");bar.setAttribute("aria-label","Filter field notes");
    for(const [k,l] of [["all","All notes"],["wild","Wildlife"],["other","Other nature"]]){
     const b=button(l,()=>{filter=k;render(false);stage.querySelector('[data-tj-filter="'+k+'"]')?.focus({preventScroll:true})});b.dataset.tjFilter=k;b.setAttribute("aria-pressed",String(filter===k));bar.append(b)
    }
    right.append(bar,tag("h4","Field notes"));
    const notes=tag("ul",null,"tj-notes");
    const entries=list.filter(e=>filter==="all"||(filter==="wild")=== (e.rec[5]==="Wildlife"));
    entries.forEach(e=>{const li=tag("li");li.append(button(e.rec[3],()=>change("entry",e),"tj-note-link"),tag("small",places[e.area]+" · "+e.rec[5]));if(watercolours.has(e.key))li.append(tag("span","Watercolour saved","tj-note-saved"));notes.append(li)});
    if(entries.length)right.append(notes);else right.append(tag("p","No notes in this group yet."));
   }else right.append(tag("p","The pages are still blank. Your first sighting is waiting out on the trail."));
  }else{
   prev.textContent=pos>0?"‹ Back":"‹ Contents";next.textContent=pos<0?"Next ›":pos===list.length-1?(window.TrailBookChapters?.hasTurn(1)?"Next chapter ›":"Back cover ›"):"Next ›";next.disabled=pos<0;
   q("tj-count").textContent=pos<0?"New sighting":"Pages "+pnum+"–"+(pnum+1)+" · Entry "+(pos+1)+" of "+list.length;
   const e=picked;left.classList.add("folio-art-side");right.classList.add("folio-notes-side");
   const artPanel=tag("div",null,"folio-art-panel");
   artPanel.append(tag("h3",e.rec[3]),tag("p",e.rec[5]+" · "+places[e.area],"folio-art-label"));
   right.append(tag("h3","Nature field notes"));
   const card=tag("article",null,"tj-sighting");
   if((required[e.area]||[]).includes(e.j))card.append(tag("p","Required find for this level","tj-required-mark"));
   const h=tag("h4",e.rec[3]);h.dataset.tjFocus="";card.append(h);
   if(watercolours.has(e.key)){
    const art=tag("img",null,"tj-painted-entry");art.src=paintUrl(e.area,e.j);art.alt="Watercolour of "+e.rec[3];
    const thumb=button("",()=>change("painting",e,false),"tj-thumb");thumb.setAttribute("aria-label","View or replay the watercolour of "+e.rec[3]);thumb.append(art,tag("small","Saved watercolour"));artPanel.append(thumb);
   }
   facts(card,e.area,e.j);
   if(!watercolours.has(e.key)){
    const portrait=card.querySelector("img");
    if(portrait){portrait.classList.add("folio-art-reference");artPanel.append(portrait);}
    else artPanel.append(tag("div","❧","folio-art-empty"));
    if(pos>=0)artPanel.append(tag("p","Recorded · not painted yet","folio-art-label"),button("Paint this find",()=>change("painting",e,false),"tj-log"));
    else artPanel.append(tag("p","Log your sighting to unlock the watercolour.","folio-art-label"));
   }else card.querySelector("img")?.remove();
   left.append(artPanel);
   const location=where(e.area,e.j);if(location)card.append(tag("span",location.title,"tj-kicker"));
   const actions=tag("div",null,"tj-entry-actions");
   if(pos<0){actions.append(button("Log this find",()=>{if(!isLogged(e.area,e.j))onLog(e.area,e.j);if(isLogged(e.area,e.j))change("entry",e,false)},"tj-log"))}
   else {const stamp=tag("p","Recorded in your journal.","tj-stamp");stamp.setAttribute("role","status");actions.append(stamp,button(watercolours.has(e.key)?"Replay the brush":"Paint this find",()=>change("painting",e,false),"tj-log"));const prize=rewardLabel(e.area,e.j);if(prize)actions.append(tag("p",prize,"tj-stamp"))}
   card.append(actions);right.append(card);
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

 q("natureJournalOpen").onclick=e=>{fieldSpotter=false;missingMode=false;filter="all";begin(window.TrailBookChapters?.frameMode?"index":"cover",null,e.currentTarget)};
 dialog.addEventListener("trail-last-page",()=>{const last=saved().at(-1);change(last?"entry":"index",last||null,false);});
 let swipeStart=null;
 stage.addEventListener("pointerdown",e=>{if(e.pointerType!=="touch"||e.target.closest("button,a")||!["index","entry"].includes(view))return;swipeStart={x:e.clientX,y:e.clientY}});
 stage.addEventListener("pointercancel",()=>{swipeStart=null});
 stage.addEventListener("pointerup",e=>{if(!swipeStart)return;const dx=e.clientX-swipeStart.x,dy=e.clientY-swipeStart.y;swipeStart=null;if(Math.abs(dx)<58||Math.abs(dx)<Math.abs(dy)*1.55)return;const b=dx<0?next:prev;if(!b.disabled)b.click()});

 index.onclick=()=>change("index");
 prev.onclick=()=>{const list=saved(),i=picked?list.findIndex(e=>e.key===picked.key):-1;if(view==="index"){if(!window.TrailBookChapters?.requestTurn(-1))change("cover",null,false);}else if(view==="back"&&list.length)change("entry",list.at(-1));else if(i>0)change("entry",list[i-1],true,-1);else change("index",null,true,-1)};
 next.onclick=()=>{const list=saved(),i=picked?list.findIndex(e=>e.key===picked.key):-1;if(view==="index"&&list.length)change("entry",list[0]);else if(i>=0&&i+1<list.length)change("entry",list[i+1]);else if(!window.TrailBookChapters?.requestTurn(1))change("back")};
 dialog.addEventListener("close",()=>{serial++;paintingTurn++;const target=onClose(picked?.area,picked?.j)||returnFocus;if(target?.isConnected)target.focus({preventScroll:true})});
 return {openContents(from,missing=false){fieldSpotter=false;missingMode=missing;filter="all";begin("index",null,from)},openSighting(area,j,from){const e=all.find(e=>e.area===area&&e.j===j);if(e)begin("entry",e,from)},close(){if(dialog.open)dialog.close()}};
};
