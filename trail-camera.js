(() => {
"use strict";
const AU="dolphintouch-little-wonders-expedition";
const prefix="dolphintouch-trail-camera-v1:";
const max=36;
const q=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
const clean=(s,n)=>String(s??"").replace(/[\u0000-\u001f\u007f]/g,"").trim().slice(0,n);
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k)||"null")??f;}catch{return f;}};
const explorer=()=>clean(read(AU,{})?.player,40).replace(/\s+/g," ");
const slot=()=>prefix+encodeURIComponent(explorer().toLowerCase());
const memory=new Map();
function photoAsset(raw){
 try{
  const base=new URL(".",location.href),u=new URL(raw,base);
  const name=u.pathname.slice(base.pathname.length);
  if(u.origin===base.origin&&u.pathname.startsWith(base.pathname)&&/^[a-z0-9-]+\.(webp|png|jpe?g)$/i.test(name)&&/^(moonlight-painted-|mistwood-walk-|us-)/.test(name))return name;
 }catch{}
 return "";
}
function normalize(v){
 const photos=(Array.isArray(v?.photos)?v.photos:[]).slice(0,max).map(p=>p&&({file:photoAsset(p.file),caption:clean(p.caption,100),region:clean(p.region,28),alt:clean(p.alt,165)})).filter(p=>p?.file);
 return {camera:v?.camera===true,photos};
}
function get(){const id=slot();return memory.get(id)||normalize(read(id,{}));}
function put(v){
 const id=slot();try{localStorage.setItem(id,JSON.stringify(v));memory.delete(id);return true;}catch{memory.set(id,v);return false;}
}
function button(label,fn,cls="quiet"){const b=el("button",label,cls);b.type="button";b.addEventListener("click",fn);return b;}
function mount(){
 const au=!!q("painted-img"),img=q(au?"painted-img":"picture"),stage=q(au?"painted-stage":"scene"),caption=q(au?"painted-badge":"fallsPlace");
 const where=au?"Australia":location.pathname.endsWith("/mistwood-expedition.html")?"United Kingdom":"USA";
 if(!img||!stage||!caption)return;
 const host=au?q("painted-foot"):q("markers");if(!host)return;
 const dialog=el("dialog",null,"trail-camera-book");dialog.id="trail-photo-scrapbook";dialog.setAttribute("aria-labelledby","trail-photo-book-title");
 const top=el("header",null,"trail-camera-book-head"),title=el("h2","Trail scrapbook");title.id="trail-photo-book-title";
 const close=button("Back to the trail",()=>dialog.close());close.autofocus=true;top.append(title,close);
 const note=el("p",null,"trail-camera-book-note"),gallery=el("div",null,"trail-camera-gallery");
 dialog.append(top,note,gallery);document.body.append(dialog);
 const toolbar=el("section",null,"trail-camera-controls");toolbar.setAttribute("aria-label","Trail camera and scrapbook");
 const stateText=el("p","","trail-camera-status");stateText.setAttribute("role","status");stateText.setAttribute("aria-live","polite");
 const take=button("Pick up the trail camera",pickup,"trail-camera-pick quiet");
 const capture=button("Take a photo",snap,"trail-camera-snap quiet");
 const book=button("Scrapbook",()=>{render();if(!dialog.open)dialog.showModal();});
 toolbar.append(take,capture,book,stateText);host.after(toolbar);
 const pin=button("",pickup,"trail-camera-pin");pin.setAttribute("aria-label","Pick up the brass trail camera");
 pin.innerHTML='<svg viewBox="0 0 88 58" aria-hidden="true"><defs><linearGradient id="trail-camera-metal" x2="0" y2="1"><stop stop-color="#efcf8f"/><stop offset="1" stop-color="#a97540"/></linearGradient></defs><path d="M12 14h14l4-7h24l5 7h15q6 0 6 6v25q0 6-6 6H12q-6 0-6-6V20q0-6 6-6Z" fill="url(#trail-camera-metal)" stroke="#ffdfaa" stroke-width="2"/><path d="M7 27h72v16H7z" fill="#584936" opacity=".7"/><circle cx="45" cy="32" r="16" fill="#a87f51" stroke="#f2cd8f" stroke-width="2"/><circle cx="45" cy="32" r="11" fill="#223047" stroke="#4f4642" stroke-width="2"/><path d="M39 27q4-5 9-2" stroke="#a9d5e7" stroke-width="2" fill="none"/><path d="M14 19h12v6H14z" fill="#414950" stroke="#f2d2a3"/></svg><span>Trail camera</span>';
 stage.append(pin);
 let lastLocation="",focusReturn;
 const file=()=>photoAsset(img.getAttribute("src"));
 const cameraSpot=()=>au&&file()==="moonlight-painted-crossing.webp";
 function update(){
  const v=get(),visible=!!file()&&!stage.closest("[hidden]")&&!!caption.textContent.trim();
  pin.hidden=take.hidden=!(visible&&cameraSpot()&&!v.camera);
  capture.hidden=!(visible&&v.camera);book.hidden=!(visible&&v.camera);
  toolbar.hidden=take.hidden&&capture.hidden&&book.hidden;
  book.textContent="Scrapbook · "+v.photos.length;
  const key=file()+":"+slot();
  if(key!==lastLocation){lastLocation=key;stateText.textContent=cameraSpot()&&!v.camera?"A little brass camera is waiting beside the path.":"";}
 }
 function pickup(){
  if(!cameraSpot()||get().camera||pin.hidden)return;
  const v=get();v.camera=true;const durable=put(v);update();
  stateText.textContent=durable?"Trail camera picked up. You can photograph painted scenes on all three maps.":"Camera picked up for this visit. This browser didn’t allow a lasting save.";
  capture.focus();
 }
 function snap(){
  const v=get(),path=file();if(!v.camera||!path||capture.hidden)return;
  const rendered=photoAsset(img.currentSrc||img.src);
  if(!img.complete||!img.naturalWidth||rendered!==path){stateText.textContent="Wait for the painting to finish loading, then try again.";return;}
  if(v.photos.some(p=>p.file===path)){stateText.textContent="That view is already in your scrapbook.";return;}
  if(v.photos.length>=max){stateText.textContent="Your scrapbook is full. Remove a photo to make room.";return;}
  v.photos.unshift({file:path,caption:clean(caption.textContent,100)||"Along the trail",alt:clean(img.alt,165),region:where});
  const durable=put(v);update();
  stateText.textContent=durable?"Photo added to your scrapbook.":"Photo added for this visit. This browser didn’t allow a lasting save.";
  if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
   const flash=el("div",null,"trail-camera-flash");flash.setAttribute("aria-hidden","true");stage.append(flash);
   const animation=flash.animate?.([{opacity:.7},{opacity:0}],{duration:410,easing:"ease-out"});
   animation?.finished?.catch(()=>{}).finally(()=>flash.remove());
   setTimeout(()=>flash.remove(),450);
  }
 }
 function render(returnIndex=-1){
  const name=explorer(),v=get();title.textContent=name?name+"’s trail scrapbook":"Trail scrapbook";
  note.textContent=v.photos.length?v.photos.length+" of "+max+" photos · Saved on this device for this explorer.":"No photos yet. Use Take a photo on any painted trail scene. Photos don’t log sightings or caches.";
  gallery.replaceChildren();
  v.photos.forEach((p,i)=>{
   const frame=el("figure",null,"trail-camera-frame"),photo=el("img"),words=el("figcaption"),remove=button("Remove",()=>{
    if(remove.dataset.confirm!=="yes"){remove.dataset.confirm="yes";remove.textContent="Confirm remove";remove.setAttribute("aria-label","Confirm removal: "+p.caption);return;}
    const now=get();const at=now.photos.findIndex(q=>q.file===p.file);if(at>=0){now.photos.splice(at,1);put(now);render(i);update();}
   });
   photo.src=p.file;photo.alt=p.alt;photo.loading="lazy";photo.decoding="async";
   words.append(el("strong",p.caption),el("span",p.region),remove);
   remove.setAttribute("aria-label","Remove photo: "+p.caption);
   frame.append(photo,words);gallery.append(frame);
  });
  if(returnIndex>=0)(gallery.querySelectorAll("button")[returnIndex]||close).focus();
 }
 book.addEventListener("click",()=>{focusReturn=book;});
 dialog.addEventListener("close",()=>{if(!focusReturn?.hidden)focusReturn?.focus({preventScroll:true});focusReturn=null;});
 const watch=new MutationObserver(update);
 watch.observe(img,{attributes:true,attributeFilter:["src"]});
 watch.observe(caption,{subtree:true,childList:true,characterData:true});
 const level=q("level");if(level)watch.observe(level,{attributes:true,attributeFilter:["hidden"]});
 window.addEventListener("storage",()=>{update();if(dialog.open)render();});
 document.addEventListener("click",()=>queueMicrotask(update),true);
 update();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();
