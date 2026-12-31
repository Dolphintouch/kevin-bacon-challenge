/* One travel library: each chapter uses the existing region's save and book viewer. */
(() => {
 "use strict";
 const chapters=[["au","Australia","trail-of-little-wonders.html"],["uk","England","mistwood-expedition.html"],["de","Germany","little-wonders-expansion.html"],["us","United States","starlit-american-expedition.html"],["nl","Netherlands","little-wonders-expansion.html"],["sc","Scotland","little-wonders-expansion.html"]];
 const params=new URLSearchParams(location.search), file=location.pathname.split("/").pop();
 const mapKey=file==="mistwood-expedition.html"?"uk":file==="starlit-american-expedition.html"?"us":file==="little-wonders-expansion.html"?(params.get("trail")||"nl"):"au";
 const frameMode=window.parent!==window&&["field","scrapbook"].includes(params.get("book-chapter"));
 const q=id=>document.getElementById(id);
 function el(tag,txt,cls){const e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;return e}
 const titles={field:"Field Journal",scrapbook:"Scrapbook",film:"Scrapbook",mythical:"Mythical Journal"};

 const keys=chapters.map(row=>row[0]);
 const artwork={
  au:["lanternwood-secret-creek.webp","Lanternwood & Moonwater Coast","Where lantern light meets the sea","✦"],
  uk:["mistwood-falls.webp","Mistwood Expedition","Through the falls and into the oakwood","❧"],
  de:["assets/trail-exp-de-0.webp","The Mill at Hazelbrook","Along the millstream","❦"],
  us:["us-savannah.webp","Starlit American Trail","Where the cypresses meet","✷"],
  nl:["assets/trail-exp-nl-0.webp","Where the Tide Leaves Silver","Across the silver sandbar","≈"],
  sc:["assets/trail-exp-sc-0.webp","Hush of Heatherloch","Through the heather and mist","✧"]
 };
 function divider(key){
  const i=keys.indexOf(key),[image,label,line,mark]=artwork[key],leaf=el("article",null,"trail-chapter-divider");
  const pic=el("img");pic.src=image;pic.alt="";pic.draggable=false;
  leaf.append(el("span","✧  Chapter "+(i+1)+" of "+keys.length+"  ✧","trail-chapter-kicker"),el("h3",chapters[i][1]),el("p",label,"trail-chapter-subtitle"),pic,el("p",line,"trail-chapter-motto"),el("span",mark,"trail-chapter-mark"));
  return leaf;
 }
 function animateDivider(leaf,dir=1){
  if(!matchMedia("(prefers-reduced-motion: reduce)").matches)leaf.animate?.([
   {transform:"perspective(900px) rotateY("+(-dir*24)+"deg)",opacity:.35},
   {transform:"perspective(900px) rotateY(0)",opacity:1}
  ],{duration:390,easing:"ease-out"});
 }

 function chapterHref(book,key,edge="start"){
  const page=chapters.find(c=>c[0]===key)[2];
  if(book==="mythical")return "mythical-places.html?region=au&chapter="+key+"&from=book-pocket&journal=open&v=six-roseglass-1";
  if(book==="scrapbook"||book==="film")return "trail-of-little-wonders.html?book-chapter=scrapbook&reading-region="+key+(book==="film"?"&reading-mode=film":"")+"&v=full-trails-1";
  return page+"?book-chapter=field&reading-region="+key+"&book-edge="+edge+(page==="little-wonders-expansion.html"?"&trail="+key:"")+"&v=full-trails-1";
 }
 let reader,screen,loading,dividerArea,headTitle,chapterSelect,focusBack,timer,bookKind,keyAt,dividerOpen,loadToken;
 function initReader(){
  if(reader)return;
  reader=el("dialog",null,"trail-chapter-reader");reader.id="trail-chapter-reader";
  const head=el("header",null,"trail-chapter-head");headTitle=el("h2");headTitle.id="trail-reader-title";
  reader.setAttribute("aria-labelledby",headTitle.id);
  const close=el("button","Close book");close.type="button";close.onclick=()=>reader.close();chapterSelect=el("select",null,"trail-chapter-page-select");chapterSelect.setAttribute("aria-label","Jump to a chapter in this book");
  for(const [key,label] of chapters){const option=el("option",label);option.value=key;chapterSelect.append(option);}
  chapterSelect.onchange=()=>{if(bookKind==="field"&&keys.includes(chapterSelect.value))showChapter(chapterSelect.value,"start");};
  head.append(headTitle,chapterSelect,close);
  dividerArea=el("section",null,"trail-chapter-transition");dividerArea.hidden=true;
  screen=el("iframe");screen.referrerPolicy="same-origin";screen.hidden=true;
  loading=el("p","Opening this page…","trail-chapter-status");loading.setAttribute("role","status");
  reader.append(head,dividerArea,loading,screen);document.body.append(reader);
  reader.addEventListener("close",()=>{clearTimeout(timer);screen.removeAttribute("src");screen.hidden=true;focusBack?.focus({preventScroll:true})});
  reader.addEventListener("keydown",e=>{
   if(!dividerOpen||e.altKey||e.ctrlKey||e.metaKey)return;
   if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();throughDivider(e.key==="ArrowRight"?1:-1);}
  });
  window.addEventListener("message",e=>{
   if(!reader.open||e.origin!==location.origin||e.source!==screen.contentWindow||dividerOpen)return;
   if(e.data==="roseglass-pocket-ready"||e.data==="trail-book-chapter-ready"){clearTimeout(timer);loading.hidden=true;screen.hidden=false;}
   if(e.data==="roseglass-pocket-close"||e.data==="trail-book-chapter-close")reader.close();
   if(bookKind==="field"&&e.data?.type==="trail-field-turn"&&e.data.key===keyAt&&[-1,1].includes(e.data.dir)){
    const next=keys[keys.indexOf(keyAt)+1];
    if(e.data.dir===1&&next)showDivider(next,1);
    else if(e.data.dir===-1&&keyAt!=="au")showDivider(keyAt,-1);
   }
  });
 }
 function showDivider(key,dir){
  keyAt=key;chapterSelect.value=key;dividerOpen=true;clearTimeout(timer);screen.hidden=true;screen.removeAttribute("src");loading.hidden=true;
  const leaf=divider(key),nav=el("nav",null,"trail-divider-nav"),prev=el("button","‹ Previous page"),next=el("button","Next page ›");
  prev.type=next.type="button";prev.onclick=()=>throughDivider(-1);next.onclick=()=>throughDivider(1);
  nav.setAttribute("aria-label","Turn chapter divider");nav.append(prev,next);dividerArea.replaceChildren(leaf,nav);dividerArea.hidden=false;
  animateDivider(leaf,dir);(dir>0?next:prev).focus({preventScroll:true});
 }
 function throughDivider(dir){
  if(dir>0)showChapter(keyAt,"start");
  else showChapter(keys[keys.indexOf(keyAt)-1],"end");
 }
 function showChapter(key,edge="start"){
  keyAt=key;chapterSelect.value=key;dividerOpen=false;dividerArea.hidden=true;
  screen.title=titles[bookKind]+" · "+chapters.find(c=>c[0]===key)[1];
  screen.hidden=true;loading.hidden=false;loading.textContent="Opening this page…";clearTimeout(timer);
  const token=loadToken={};
  screen.src=chapterHref(bookKind,key,edge);
  timer=setTimeout(()=>{
   if(!reader.open||loading.hidden||loadToken!==token)return;
   loading.replaceChildren(document.createTextNode("This page is taking a while. "));
   const retry=el("button","Try again");retry.type="button";retry.onclick=()=>showChapter(key,edge);loading.append(retry);
  },12000);
 }
 function load(book,key,source){
  if(frameMode||!titles[book])return;
  initReader();bookKind=book;
  if(!reader.open)focusBack=source||document.activeElement;
  headTitle.textContent=titles[book];
  showChapter((book==="film"||book==="scrapbook")&&keys.includes(key)?key:"au");
  if(!reader.open)reader.showModal();
 }
 function hasTurn(direction){return frameMode&&params.get("book-chapter")==="field"&&Boolean(keys[keys.indexOf(mapKey)+direction]);}
 function requestTurn(direction){
  if(!hasTurn(direction))return false;
  window.parent.postMessage({type:"trail-field-turn",dir:direction,key:mapKey},location.origin);
  return true;
 }
 function addTurnNav(book,edgeOnly=false){
  const nav=el("nav",null,"trail-field-chapter-turns");nav.setAttribute("aria-label","Turn field journal pages");
  const button=(label,dir)=>{const b=el("button",label);b.type="button";b.onclick=()=>requestTurn(dir);return b};
  if(hasTurn(-1))nav.append(button("‹ Previous page",-1));
  if(!edgeOnly&&hasTurn(1))nav.append(button("Next page ›",1));
  if(!nav.childElementCount)return;
  if(edgeOnly)nav.classList.add("on-field-cover");
  book.append(nav);
 }
 function keepOnly(book){
  if(!frameMode||!book)return;
  document.documentElement.dataset.trailReadingFrame=params.get("book-chapter");
  book.classList.add("trail-reading-content");book.addEventListener("cancel",e=>{
   e.preventDefault();window.parent.postMessage("trail-book-chapter-close",location.origin);
  });
  window.parent.postMessage("trail-book-chapter-ready",location.origin);
 }
 function enableFrame(){
  if(!frameMode)return;
  const isScrap=params.get("book-chapter")==="scrapbook";
  const dialog=q(isScrap?"trail-photo-scrapbook":mapKey==="au"?"journal-dialog":"trailJournal");
  const open=isScrap?[...document.querySelectorAll(".trail-camera-controls button")].find(b=>b.textContent.trim().startsWith("Scrapbook")):
   q(mapKey==="au"?"journal-jump":file==="little-wonders-expansion.html"?"journal":"natureJournalOpen");
  if(!dialog||!open)return;
  document.documentElement.dataset.trailReadingFrame=params.get("book-chapter");
  if(open.disabled){
   const msg=el("dialog",null,"trail-reading-content"),heading=el("h2","Chapter not opened yet");
   msg.append(heading,el("p","This trail’s notes will appear here when you unlock its map."));
   addTurnNav(msg);document.body.append(msg);msg.showModal();keepOnly(msg);return;
  }
  open.click();
  if(dialog.open){
   keepOnly(dialog);
   if(!isScrap){
    if(mapKey!=="au")addTurnNav(dialog,true);
    if(params.get("book-edge")==="end")dialog.dispatchEvent(new Event("trail-last-page"));
   }
   if(isScrap&&params.get("reading-mode")==="film")window.TrailScrapbook?.openFilm(params.get("reading-region"),open);
  }
 }
 function boot(){
  if(frameMode){enableFrame();return;}
  document.addEventListener("click",e=>{
   const button=e.target.closest?.("#journal-jump,#journal-sidebar,#natureJournalOpen,#journal");
   if(!button||button.disabled)return;
   if(button.id==="journal"&&file!=="little-wonders-expansion.html")return;
   e.preventDefault();e.stopImmediatePropagation();load("field",mapKey,button);
  },true);
 }
 const noTabs=()=>{};
 window.TrailBookChapters={fieldTabs:noTabs,hideNativeTabs:noTabs,open:load,frameMode,divider,animateDivider,hasTurn,requestTurn};
 document.addEventListener("DOMContentLoaded",boot,{once:true});
})();
