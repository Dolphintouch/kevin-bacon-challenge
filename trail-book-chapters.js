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
 function selectChapter(current,onChange){
  const label=el("label",null,"trail-chapter-label"),caption=el("span","All 6 map chapters"),select=el("select");
  for(const [key,country] of chapters){const option=el("option",String(chapters.findIndex(a=>a[0]===key)+1)+". "+country);option.value=key;select.append(option);}
  select.value=current;select.setAttribute("aria-label","Choose one of the six map chapters");select.addEventListener("change",()=>onChange(select.value));label.append(caption,select);return label;
 }
 function monthlessHref(book,k){
  const [key,,page]=chapters.find(c=>c[0]===k);
  if(book==="mythical"){
   const original=["au","uk","us"].includes(key);
   return "mythical-places.html?region="+(original?key:"au")+"&chapter="+key+"&from=book-pocket&journal=open&v=all-chapters-1";
  }
  if(book==="scrapbook"||book==="film")return "trail-of-little-wonders.html?book-chapter=scrapbook&reading-region="+key+(book==="film"?"&reading-mode=film":"")+"&v=all-chapters-1";
  return page+"?book-chapter=field"+(page==="little-wonders-expansion.html"?"&trail="+key:"")+"&v=all-chapters-1";
 }
 let reader,screen,loading,chapterBar,focusBack,timer,bookKind;
 function initReader(){
  if(reader)return;
  reader=el("dialog",null,"trail-chapter-reader");reader.id="trail-chapter-reader";
  const head=el("header",null,"trail-chapter-head");const title=el("h2");title.id="trail-reader-title";
  reader.setAttribute("aria-labelledby",title.id);
  const close=el("button","Close book");close.type="button";close.onclick=()=>reader.close();
  head.append(title,close);chapterBar=el("div",null,"trail-chapter-tabs");screen=el("iframe");
  screen.referrerPolicy="same-origin";screen.hidden=true;
  loading=el("p","Opening this chapter…","trail-chapter-status");loading.setAttribute("role","status");
  reader.append(head,chapterBar,loading,screen);document.body.append(reader);
  reader.addEventListener("close",()=>{clearTimeout(timer);screen.removeAttribute("src");screen.hidden=true;focusBack?.focus({preventScroll:true})});
  window.addEventListener("message",e=>{
   if(!reader.open||e.origin!==location.origin||e.source!==screen.contentWindow)return;
   const validReady=(bookKind==="mythical"&&e.data==="roseglass-pocket-ready")||(bookKind!=="mythical"&&e.data==="trail-book-chapter-ready");
   const validClose=(bookKind==="mythical"&&e.data==="roseglass-pocket-close")||(bookKind!=="mythical"&&e.data==="trail-book-chapter-close");
   if(validReady){clearTimeout(timer);loading.hidden=true;screen.hidden=false;}
   if(validClose)reader.close();
  });
 }
 function load(book,key,source){
  if(frameMode||!chapters.some(c=>c[0]===key))return;
  initReader();bookKind=book;
  if(!reader.open)focusBack=source||document.activeElement;
  q("trail-reader-title").textContent=titles[book];screen.title=titles[book]+" chapter";
  chapterBar.replaceChildren();chapterBar.hidden=book!=="field";
  if(book==="field")chapterBar.append(selectChapter(key,k=>load(book,k)),el("p","You’re reading another chapter without leaving your trail.","trail-chapter-help"));
  screen.hidden=true;loading.hidden=false;loading.textContent="Opening this chapter…";
  clearTimeout(timer);
  screen.src=monthlessHref(book,key);
  if(!reader.open)reader.showModal();
  timer=setTimeout(()=>{
   if(!reader.open||loading.hidden)return;
   loading.replaceChildren(document.createTextNode("This chapter is taking a while. "));
   const retry=el("button","Try again");retry.type="button";retry.onclick=()=>load(book,key);loading.append(retry);
  },12000);
 }
 function fieldTabs(book,head,key=mapKey){
  if(!book||!head||frameMode)return;
  const target=book.querySelector(".trail-native-chapters");
  if(target?.dataset.chapter===key){target.hidden=false;return;}
  const nav=el("div",null,"trail-native-chapters");nav.dataset.chapter=key;
  nav.append(selectChapter(key,k=>load("field",k,nav.querySelector("select"))),el("p","Your earlier field notes stay in this book. Choose a map to read its chapter.","trail-chapter-help"));
  nav.querySelector("select").addEventListener("change",e=>{e.target.value=key;});
  if(target)target.replaceWith(nav);else head.after(nav);
 }
 function hideNativeTabs(book){const bar=book?.querySelector(".trail-native-chapters");if(bar)bar.hidden=true;}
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
  const dialog=q(isScrap?"trail-photo-scrapbook":mapKey==="au"?"journal-dialog":file==="little-wonders-expansion.html"?"overlay":"trailJournal");
  const open=isScrap?[...document.querySelectorAll(".trail-camera-controls button")].find(b=>b.textContent.trim().startsWith("Scrapbook")):
   q(mapKey==="au"?"journal-jump":file==="little-wonders-expansion.html"?"journal":"natureJournalOpen");
  if(!dialog||!open)return;
  document.documentElement.dataset.trailReadingFrame=params.get("book-chapter");
  if(open.disabled){
   const msg=el("dialog",null,"trail-reading-content"),heading=el("h2","Chapter not opened yet");
   msg.append(heading,el("p","This trail’s notes will appear here when you unlock its map."));
   document.body.append(msg);msg.showModal();keepOnly(msg);return;
  }
  open.click();
  if(dialog.open){
   keepOnly(dialog);
   if(isScrap&&params.get("reading-mode")==="film")window.TrailScrapbook?.openFilm(params.get("reading-region"),open);
  }
 }
 function boot(){
  if(frameMode){enableFrame();return;}
  const au=q("journal-dialog"),regional=q("trailJournal");
  if(au)fieldTabs(au,au.querySelector(".book-title"));
  if(regional)fieldTabs(regional,q("trailJournalTitle")?.parentElement);
 }
 window.TrailBookChapters={fieldTabs,hideNativeTabs,open:load,frameMode};
 document.addEventListener("DOMContentLoaded",boot,{once:true});
})();
