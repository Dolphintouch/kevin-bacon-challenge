
"use strict";
window.TrailJournal=function({title,atlas,places,records,isLogged,onLog,where,facts,onClose,paintUrl,paintSlot,required=[],activeArea=()=>0,rewardLabel=()=>null}){
 const q=id=>document.getElementById(id), dialog=q("trailJournal"), stage=q("tj-stage"), prev=q("tj-prev"),next=q("tj-next"),index=q("tj-index-button"),nav=q("tj-controls");
 const all=records.flatMap((list,area)=>list.map((rec,j)=>({area,j,rec,key:area+":"+j})));
 const saved=()=>all.filter(e=>isLogged(e.area,e.j));

 let view="cover",picked=null,serial=0,returnFocus=null,paintingTurn=0,fieldSpotter=false,missingMode=false,filter="all",missingPage=0;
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
  nav.hidden=view==="cover"||view==="painting";index.hidden=view==="index"&&!missingMode;prev.disabled=false;next.disabled=false;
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
   b.dataset.tjFocus="";c.append(tag("span",title,"tj-cover-label"),jacket,b,button("Show what I’m missing",()=>{missingMode=true;missingPage=0;change("index",null,false)},"tj-missing-toggle"));stage.append(c);return;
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
   const missing=all.filter(e=>!isLogged(e.area,e.j)), goalArea=activeArea(),goals=required[goalArea]||[];
   const leftHead=tag("h3",missingMode?"What I’m missing":"Sightings checklist");leftHead.dataset.tjFocus="";left.append(leftHead);
   if(missingMode){
    // This is an optional directory, not part of the normal turn-through.
    // Six compact rows per spread, with the locations and clues still visible.
    const chunk=6, pages=Math.max(1,Math.ceil(missing.length/chunk));missingPage=Math.max(0,Math.min(pages-1,missingPage));
    const piece=missing.slice(missingPage*chunk,(missingPage+1)*chunk);
    left.append(tag("p",missing.length?missing.length+" discoveries left in this chapter.":"Every nature find in this chapter is logged.","tj-tally"));
    right.append(tag("h3","Where to look"));
    const renderMissing=(host,rows)=>{
     const ul=tag("ul",null,"tj-missing-names tj-short-missing");
     for(const e of rows){const li=tag("li"),loc=where(e.area,e.j);li.append(tag("strong",e.rec[3]));const hints=[places[e.area],loc?.title,e.rec[0]].filter(Boolean);if(hints.length)li.append(tag("small",hints.join(" · ")));ul.append(li);}
     if(rows.length)host.append(ul);
    };
    renderMissing(left,piece.slice(0,Math.ceil(piece.length/2)));
    renderMissing(right,piece.slice(Math.ceil(piece.length/2)));
    if(piece.length<2)right.append(tag("p",piece.length?"Use the clue beside your remaining find.":"You’ve completed the checklist!"));
    right.append(button("Back to journal",()=>{missingMode=false;missingPage=0;change("index",null,false)},"tj-missing-toggle"));
    prev.textContent=missingPage?"‹ Earlier finds":"‹ Contents";
    next.textContent=missingPage+1<pages?"More missing finds ›":"Back to journal ›";
    q("tj-count").textContent="Missing finds · "+(missingPage+1)+" / "+pages;
   }else{
    left.append(tag("p",list.length+" / "+all.length+" nature finds recorded","tj-tally"));
    if(goals.length){const box=tag("section",null,"tj-goal-note");box.append(tag("strong","Required finds · "+places[goalArea]));const ul=tag("ul");for(const j of goals){const rec=records[goalArea][j];if(rec)ul.append(tag("li",(isLogged(goalArea,j)?"✓ ":"○ ")+rec[3]));}box.append(ul);left.append(box);}
    const areaList=tag("ul",null,"tj-summary-list");
    for(const [area,place] of places.entries()){const entries=all.filter(e=>e.area===area);if(entries.length)areaList.append(tag("li",place+" · "+entries.filter(e=>isLogged(e.area,e.j)).length+" / "+entries.length));}
    left.append(areaList,button("Show what I’m missing ("+missing.length+")",()=>{missingMode=true;missingPage=0;change("index",null,false)},"tj-missing-toggle"));
    right.append(tag("h3","Your illustrated field notes"));
    if(list.length){
     right.append(button("Open first recorded find ›",()=>change("entry",list[0]),"tj-log"));
     const label=tag("label","Jump straight to a recorded find","tj-jump-label");label.htmlFor="tj-jump-record";
     const jump=tag("select",null,"tj-jump-record");jump.id="tj-jump-record";jump.setAttribute("aria-label","Jump to a recorded find");
     const placeholder=tag("option","Choose a sighting…");placeholder.value="";jump.append(placeholder);
     for(const e of list){const option=tag("option",e.rec[3]+" · "+places[e.area]);option.value=e.key;jump.append(option);}
     jump.addEventListener("change",()=>{const e=list.find(x=>x.key===jump.value);if(e)change("entry",e);});right.append(label,jump);
     right.append(tag("p","Each recorded sighting has its watercolour on one leaf and its notes on the other. Turn Next to begin.","tj-index-tip"));
    }else right.append(tag("p","Your first sighting is waiting out on the trail. Log a find and watch its watercolour appear here."));
    prev.textContent=window.TrailBookChapters?.hasTurn(-1)?"‹ Previous chapter":"‹ Front cover";
    next.textContent=list.length?"Next ›":window.TrailBookChapters?.hasTurn(1)?"Next chapter ›":"Back cover ›";
    q("tj-count").textContent="Contents · "+list.length+" / "+all.length+" finds";
   }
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
   const actions=tag("div",null,"tj-entry-actions");if(e.rec[5]==="Wildlife"){const real=window.TrailReality?.button(e.rec[3]);if(real)actions.append(real);}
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

 q("natureJournalOpen").onclick=e=>{fieldSpotter=false;missingMode=false;missingPage=0;filter="all";begin(window.TrailBookChapters?.frameMode?"index":"cover",null,e.currentTarget)};
 dialog.addEventListener("trail-last-page",()=>{const last=saved().at(-1);change(last?"entry":"index",last||null,false);});
 let swipeStart=null;
 stage.addEventListener("pointerdown",e=>{if(e.pointerType!=="touch"||e.target.closest("button,a")||!["index","entry"].includes(view))return;swipeStart={x:e.clientX,y:e.clientY}});
 stage.addEventListener("pointercancel",()=>{swipeStart=null});
 stage.addEventListener("pointerup",e=>{if(!swipeStart)return;const dx=e.clientX-swipeStart.x,dy=e.clientY-swipeStart.y;swipeStart=null;if(Math.abs(dx)<58||Math.abs(dx)<Math.abs(dy)*1.55)return;const b=dx<0?next:prev;if(!b.disabled)b.click()});

 index.onclick=()=>{missingMode=false;missingPage=0;change("index")};
 prev.onclick=()=>{const list=saved(),i=picked?list.findIndex(e=>e.key===picked.key):-1;if(view==="index"){if(missingMode){if(missingPage>0){missingPage--;change("index",null,true,-1);}else{missingMode=false;change("index",null,true,-1);}return;}if(!window.TrailBookChapters?.requestTurn(-1))change("cover",null,false);}else if(view==="back"&&list.length)change("entry",list.at(-1));else if(i>0)change("entry",list[i-1],true,-1);else change("index",null,true,-1)};
 next.onclick=()=>{const list=saved(),i=picked?list.findIndex(e=>e.key===picked.key):-1;if(view==="index"&&missingMode){const max=Math.max(1,Math.ceil(all.filter(e=>!isLogged(e.area,e.j)).length/6));if(missingPage+1<max){missingPage++;change("index",null,true);}else{missingMode=false;missingPage=0;change("index",null,false);}return;}if(view==="index"&&list.length)change("entry",list[0]);else if(i>=0&&i+1<list.length)change("entry",list[i+1]);else if(!window.TrailBookChapters?.requestTurn(1))change("back")};
 dialog.addEventListener("close",()=>{serial++;paintingTurn++;const target=onClose(picked?.area,picked?.j)||returnFocus;if(target?.isConnected)target.focus({preventScroll:true})});
 return {openContents(from,missing=false){fieldSpotter=false;missingMode=missing;missingPage=0;filter="all";begin("index",null,from)},openSighting(area,j,from){const e=all.find(e=>e.area===area&&e.j===j);if(e)begin("entry",e,from)},close(){if(dialog.open)dialog.close()}};
};
