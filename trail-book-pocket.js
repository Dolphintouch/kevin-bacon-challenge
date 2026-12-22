(() => {
 "use strict";
 const pocket=document.querySelector(".book-pocket"),pack=pocket?.closest("dialog");
 if(!pack)return;
 const buttons=[...pocket.querySelectorAll("button[data-pocket-dialog]")],help=pocket.querySelector("#book-pocket-help");
 const intro=help.textContent;
 let raised=null;
 const mythical=pocket.querySelector("#pack-mythical-journal");
 if(mythical){
  const journal=document.createElement("dialog");
  journal.id="pocket-mythical-dialog";journal.className="pocket-mythical-dialog";
  journal.setAttribute("aria-labelledby","pocket-mythical-title");
  const head=document.createElement("header"),title=document.createElement("h2"),close=document.createElement("button");
  title.id="pocket-mythical-title";title.textContent="Mythical Journal";close.type="button";close.className="quiet";close.textContent="Back to backpack";
  close.onclick=()=>journal.close();
  head.append(title,close);
  const frame=document.createElement("iframe"),status=document.createElement("div");
  frame.title="Mythical Journal and watercolor studio";
  frame.referrerPolicy="same-origin";
  status.setAttribute("role","status");status.className="pocket-mythical-loading";status.textContent="Opening the journal…";
  const file=location.pathname.split("/").pop();
  const region=file==="mistwood-expedition.html"?"uk":file==="starlit-american-expedition.html"?"us":"au";
  const journalURL="mythical-places.html?region="+region+"&from=book-pocket&journal=open&v=auto-paint-1";
  const body=document.createElement("div");body.className="pocket-mythical-page";body.append(frame,status);
  const full=document.createElement("a");full.href="mythical-places.html?region="+region+"&journal=open&v=auto-paint-1";full.textContent="Open the full journal in a new tab";full.target="_blank";full.rel="noopener";
  full.hidden=true;full.style.marginBlockStart=".5rem";
  const loadingText=document.createElement("span");loadingText.textContent="Opening the journal…";
  status.replaceChildren(loadingText,full);
  journal.append(head,body);document.body.append(journal);
  let loadingTimer=0;
  mythical.addEventListener("click",()=>{
   if(journal.open)return;
   status.hidden=false;full.hidden=true;loadingText.textContent="Opening the journal…";frame.hidden=true;frame.src=journalURL;
   clearTimeout(loadingTimer);loadingTimer=setTimeout(()=>{if(journal.open&&!status.hidden){loadingText.textContent="The journal is taking a while.";full.hidden=false;}},8500);
   journal.showModal();close.focus({preventScroll:true});
  });
  journal.addEventListener("close",()=>{clearTimeout(loadingTimer);frame.removeAttribute("src");frame.hidden=true;status.hidden=false;});
  window.addEventListener("message",e=>{
   if(!journal.open||e.origin!==location.origin||e.source!==frame.contentWindow)return;
   if(e.data==="roseglass-pocket-ready"){clearTimeout(loadingTimer);frame.hidden=false;status.hidden=true;}
   if(e.data==="roseglass-pocket-close")journal.close();
  });
 }
 function select(next){
  raised=next;
  for(const b of buttons)b.setAttribute("aria-pressed",String(b===next));
  help.textContent=next ? next.querySelector(".book-pocket-label").textContent+" is lifted. Tap it again to open." : intro;
 }
 pocket.addEventListener("click",event=>{
  const button=event.target.closest("button[data-pocket-dialog]");
  if(!button)return;
  if(!pack.open||pack.classList.contains("closing")){
   event.preventDefault();event.stopPropagation();return;
  }
  if(raised!==button){
   event.preventDefault();event.stopPropagation();select(button);return;
  }
  const book=document.getElementById(button.dataset.pocketDialog);
  if(!book)return;
  if(["journal-dialog","trailJournal"].includes(book.id)&&window.TrailBookChapters&&!window.TrailBookChapters.frameMode){
   event.preventDefault();event.stopPropagation();select(null);window.TrailBookChapters.open("field","au",button);return;
  }
  book.classList.add("from-book-pocket");
  queueMicrotask(()=>{
   select(null);
   if(!book.open){book.classList.remove("from-book-pocket");return;}
   book.addEventListener("close",()=>{
    book.classList.remove("from-book-pocket");
    if(pack.open&&!pack.classList.contains("closing"))button.focus({preventScroll:true});
   },{once:true});
  });
 },true);
 pack.addEventListener("close",()=>select(null));
})();
