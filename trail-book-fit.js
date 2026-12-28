/* Fit each real leaf to the viewport. Keep original nodes and their save/paint handlers. */
(()=>{
 "use strict";
 const q=(s,root=document)=>root.querySelector(s);
 const modes=[
  ["#journal-dialog","#book-pages>.book-page","#book-prev","#book-next","#book-count"],
  ["#trailJournal",".tj-spread>.tj-page","#tj-prev","#tj-next","#tj-count"],
  ["#trail-photo-scrapbook",".trail-camera-gallery>:is(.trail-camera-leaf,.trail-chapter-divider)",".trail-camera-book-nav button:first-child",".trail-camera-book-nav button:last-child",".trail-camera-spread-count"],
  ["#mythical-journal","#journal-entries>:is(.myth-folio-leaf,.trail-chapter-divider)","#myth-page-prev","#myth-page-next","#myth-page-count"],
  ['html[data-trail-reading-frame="field"] #overlay',"#body>.paper",".folio-fit-prev",".folio-fit-next",".folio-fit-status"]
 ];
 const states=new WeakMap(), away="data-folio-fit-away";
 const covers=".tj-folio,.paper-folio,.trail-camera-folio,.myth-folio-number";
 // Split lists and groups into readable rows, but keep their surrounding parchment and headings.
 const unpack="ul,ol,details,.tj-area,.tj-check-area,.tj-side-group,.tj-card,.tj-entry-card,.tj-sighting,.wild-check-area,#wild-check-areas,#field-spotter,#field-spotter-areas,#book-sighting,#book-first-notes,#original-wild-notes,.book-sighting,.trail-field-facts,.trail-field-facts dl,.nature-records,.nature-records>li,.tj-entry-actions";
 const level=matchMedia("(max-width:720px)");
 const ios=window.visualViewport;
 let timer=0;
 function setup(mode){
  const [sel,leafSel,prevSel,nextSel,countSel]=mode,d=q(sel);
  if(!d?.open)return;
  let s=states.get(d);
  if(!s){
   s={d,leafSel,prevSel,nextSel,countSel,part:0,layouts:[],saved:new Map(),labels:new Map(),nodes:[],size:"",keys:""};
   states.set(d,s);
   d.addEventListener("close",()=>{s.part=0;restore(s);restoreLabels(s);showAll(s);s.nodes=[];});
   if(sel.includes("#overlay")){
    const nav=document.createElement("nav");nav.className="folio-fit-controls";nav.setAttribute("aria-label","Turn field journal pages");
    nav.innerHTML='<button type="button" class="folio-fit-prev quiet">‹ Previous page</button><output class="folio-fit-status" aria-live="polite"></output><button type="button" class="folio-fit-next quiet">Next page ›</button>';
    q("#body",d).before(nav);
   }
  }
  d.dataset.folioFit="";
  // Entries can be opened directly from a sighting; give those the same reader.
  measure(s);
 }
 function showAll(s){s.d.querySelectorAll("["+away+"]").forEach(n=>n.removeAttribute(away));}
 function restore(s){
  for(const [b,disabled] of s.saved)b.disabled=disabled;
  s.saved.clear();
 }
 // A physical spread can be split into several mobile pages. Do not leave
 // chapter/back-cover labels on buttons that actually turn a subpage.
 function fitLabel(s,button,active,label){
  if(!button)return;
  let old=s.labels.get(button);
  if(!active){
   if(old&&button.textContent===old.written&&button.textContent!==old.original)button.textContent=old.original;
   s.labels.delete(button);return;
  }
  if(!old||button.textContent!==old.written)old={original:button.textContent,written:label};
  s.labels.set(button,old);
  if(button.textContent!==label)button.textContent=label;
 }
 function restoreLabels(s){for(const b of [...s.labels.keys()])fitLabel(s,b,false,"");}
 function units(leaf){
  const rows=[];
  function scan(parent,wrappers){
   for(const n of parent.children){
    if(n.matches(covers)||n.hidden||getComputedStyle(n).display==="none")continue;
    if(n.matches(unpack)&&n.childElementCount>=1&&!n.matches("details:not([open])")
      && ![...n.childNodes].some(t=>t.nodeType===3&&t.textContent.trim())){
     scan(n,[...wrappers,n]);continue;
    }
    rows.push({n,wrappers});
   }
  }
  scan(leaf,[]);return rows;
 }
 function paintLeaf(leaf,rows,active){
  const used=new Set(active.flatMap(x=>[x.n,...x.wrappers]));
  const all=new Set(rows.flatMap(x=>[x.n,...x.wrappers]));
  for(const n of all)n.toggleAttribute(away,!used.has(n));
  leaf.scrollTop=0;
 }
 function budgets(s,leaves){
  const {d}=s;
  const h=ios?.height??innerHeight;
  const rect=d.getBoundingClientRect();
  const start=Math.max(0,leaves[0].getBoundingClientRect().top-rect.top);
  const reserved=d.id==="mythical-journal"?110:d.id==="trail-photo-scrapbook"?45:d.id==="overlay"?75:32;
  const height=Math.max(110,Math.floor(Math.min(h-14,d.id==="journal-dialog"&&d.offsetHeight>0?d.offsetHeight:h)-start-reserved));
  return height;
 }
 function measure(s){
  const {d}=s;
  restore(s);showAll(s);d.removeAttribute("data-folio-measured");
  let leaves=[...d.querySelectorAll(s.leafSel)].filter(n=>n.offsetWidth);
  const mobileAU=leaves.length===2&&(d.id==="journal-dialog"&&level.matches||d.id==="trailJournal"&&matchMedia("(max-width:650px)").matches);
  if(mobileAU)leaves[1].setAttribute(away,"");
  const count=q(s.countSel,d);
  const label=(count?.dataset.fitLabel!==undefined&&count.textContent===count.dataset.fitWritten)?count.dataset.fitLabel:(count?.textContent??"");
  const fieldEntry=d.id==="journal-dialog"&&d.dataset.entry==="true"?q("#book-sighting-title",d):null;
  const pictorial=d.dataset.sightingSpread==="true"||!!q(".tj-entry>.folio-art-side",d);
  const keys=(d.dataset.sightingKey??"")+"|"+(fieldEntry?.textContent??"")+"|"+label+"|"+(d.dataset.page??"")+"|"+(d.dataset.entry??"")+"|"+(d.dataset.folioView??"");
  const fresh=keys!==s.keys||leaves.some((n,i)=>n!==s.nodes[i])||leaves.length!==s.nodes.length;
  if(fresh)s.part=0;
  s.keys=keys;s.nodes=leaves;s.label=label;
  if(!leaves.length){s.layouts=[];s.steps=1;write(s);return;}
  const available=budgets(s,leaves);
  const physical=d.id==="journal-dialog"?q("#book-pages",d)?.clientHeight:0;
  const cap=physical>0?Math.min(available,physical):available;
  d.style.setProperty("--folio-height",cap+"px");
  d.style.setProperty("--folio-photo",Math.max(40,Math.min(cap*.47,250))+"px");
  s.layouts=leaves.map((leaf,i)=>{
   // In the narrow field book the two parchment sides are shown one at a time.
   if(mobileAU&&i===1){leaves[0].setAttribute(away,"");leaf.removeAttribute(away);}
   const rows=units(leaf), pages=[];
   const size=()=>Math.max(leaf.scrollHeight,leaf.getBoundingClientRect().height);
   // The Australian leaves have a fixed physical height; measure their content with natural sizing.
   leaf.style.setProperty("height","auto","important");
   leaf.style.setProperty("align-self","start","important");
   leaf.style.setProperty("max-height","none","important");
   const limit=Math.min(cap, d.id==="journal-dialog"?q("#book-pages",d).clientHeight:cap)-4;
   let part=[];
   for(const row of rows){
    if(part.length){
     paintLeaf(leaf,rows,[...part,row]);
     if(size()>limit){pages.push(part);part=[];}
    }
    part.push(row);
   }
   pages.push(part);
   return {leaf,rows,pages};
  });
  s.sequential=mobileAU;s.pictorial=pictorial;s.keepSpreadContext=(d.id==="trailJournal"&&d.dataset.folioView==="index")||(d.id==="journal-dialog"&&d.dataset.page==="0");
  s.steps=mobileAU?s.layouts.reduce((sum,p)=>sum+p.pages.length,0):Math.max(1,...s.layouts.map(p=>p.pages.length));
  let entryPart=-1, offset=0;
  if(fresh&&fieldEntry&&!s.landEnd&&!pictorial)for(const {pages} of s.layouts){
   const part=pages.findIndex(page=>page.some(({n})=>n===fieldEntry||n.contains(fieldEntry)));
   if(part>=0){entryPart=offset+part;break;}
   if(s.sequential)offset+=pages.length;
  }
  s.part=fresh&&s.landEnd?s.steps-1:entryPart>=0?entryPart:Math.min(s.part,s.steps-1);s.landEnd=false;
  draw(s);d.setAttribute("data-folio-measured","");
 }
 function write(s){
  const el=q(s.countSel,s.d);
  if(el){
   const name=s.label||"Field Journal";
   const section=name.includes(" · ")?name.split(" · ").at(-1):name;
   const shown=s.steps>1?"Page "+(s.part+1)+" of "+s.steps+(s.d.id!=="overlay"&&!matchMedia("(max-width:650px)").matches?" · "+section:""):name;
   if(el.textContent!==shown)el.textContent=shown;
   el.dataset.fitLabel=s.label;el.dataset.fitWritten=shown;
   if(s.steps>1)el.classList.add("folio-fit-furniture");else el.classList.remove("folio-fit-furniture");
  }
  const b=q(s.prevSel,s.d),n=q(s.nextSel,s.d);
  if(s.d.id==="overlay"){
   q(".folio-fit-controls",s.d).hidden=s.steps<=1;
   if(b)b.disabled=s.part===0;
   if(n)n.disabled=s.part+1>=s.steps;
  }
  fitLabel(s,b,s.part>0,"‹ Previous page");
  fitLabel(s,n,s.part+1<s.steps,"Next page ›");
  for(const [button,canTurn] of [[b,s.part>0],[n,s.part+1<s.steps]]){
   if(button?.disabled&&canTurn){s.saved.set(button,true);button.disabled=false;}
  }
 }
 function draw(s){
  restore(s);
  let part=s.part;
  for(const {leaf,rows,pages} of s.layouts){
   const page=pages[part]??(!s.sequential&&(s.keepSpreadContext||(s.pictorial&&(leaf.matches(".folio-art-side")||leaf.querySelector(".folio-art-panel"))))?pages[0]:undefined);
   leaf.toggleAttribute(away,s.sequential&&!page);
   paintLeaf(leaf,rows,page??[]);
   const mark=q(covers,leaf);if(mark)mark.toggleAttribute(away,s.steps>1);
   if(s.sequential)part-=pages.length;
  }
  write(s);
 }
 function turn(s,dir){
  if(!s?.d.open)return false;
  const target=s.part+dir;
  if(target<0||target>=s.steps){restore(s);s.landEnd=dir<0;s.part=0;return false;}
  s.part=target;draw(s);
  if(document.activeElement.closest?.("["+away+"]"))q(dir>0?s.nextSel:s.prevSel,s.d)?.focus({preventScroll:true});
  window.WildlifeCue?.play("book-paper");
  if(!matchMedia("(prefers-reduced-motion: reduce)").matches)
   for(const {leaf} of s.layouts)if(!leaf.hasAttribute(away))leaf.animate?.([{opacity:.68},{opacity:1}],{duration:200});
  return true;
 }
 document.addEventListener("click",e=>{
  const d=e.target.closest?.("dialog[data-folio-fit]"),s=d&&states.get(d);
  if(!s)return;
  const b=e.target.closest("button");
  const dir=b&&b.matches(s.prevSel)?-1:b&&b.matches(s.nextSel)?1:0;
  if(!dir)restore(s);
  if(dir&&turn(s,dir)){e.preventDefault();e.stopImmediatePropagation();}
 },true);
 document.addEventListener("keydown",e=>{
  const d=e.target.closest?.("dialog[data-folio-fit]"),s=d&&states.get(d);
  if(!s||e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.("input,select,textarea,[contenteditable]"))return;
  const dir=e.key==="ArrowLeft"?-1:e.key==="ArrowRight"?1:0;
  if(dir&&turn(s,dir)){e.preventDefault();e.stopImmediatePropagation();}
 },true);
 const run=()=>{timer=0;observer.disconnect();for(const mode of modes)setup(mode);watch();};
 function schedule(){if(!timer)timer=requestAnimationFrame(run);}
 const observeArea=".book-wrap,#tj-stage,#trail-photo-scrapbook,#mythical-journal,#overlay,.book-pagination,#tj-controls";
 const observer=new MutationObserver(records=>{
  if(records.some(({target,type})=>target instanceof Element&&(type==="attributes"&&target.tagName==="DIALOG"||target.closest(observeArea)?.closest("dialog[open]"))))schedule();
 });
 function watch(){observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["open","hidden","data-page","data-entry","data-folio-view"]});}
 document.addEventListener("DOMContentLoaded",()=>{watch();schedule();},{once:true});
 document.addEventListener("load",e=>{if(e.target.closest?.("dialog[data-folio-fit]"))schedule();},true);
 addEventListener("resize",schedule);ios?.addEventListener("resize",schedule);
 document.fonts?.ready.then(schedule);
})();
