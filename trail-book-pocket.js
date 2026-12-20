(() => {
 "use strict";
 const pocket=document.querySelector(".book-pocket"),pack=pocket?.closest("dialog");
 if(!pack)return;
 const buttons=[...pocket.querySelectorAll("button[data-pocket-dialog]")],help=pocket.querySelector("#book-pocket-help");
 const intro=help.textContent;
 let raised=null;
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
