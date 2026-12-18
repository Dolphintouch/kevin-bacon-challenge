(() => {
"use strict";
const AU="dolphintouch-little-wonders-expedition";
const prefix="dolphintouch-trail-camera-v1:";
const max=36;
const soundKey="dolphintouch-camera-shutter-muted-v1";
const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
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
 const credit=el("a","Shutter sound credit","trail-camera-credit");
 credit.href="https://freesound.org/people/phatcorns/sounds/250105/";credit.target="_blank";credit.rel="noopener noreferrer";
 credit.title="Camera Shutter by phatcorns (Freesound, CC0 1.0; excerpt)";
 dialog.append(top,note,gallery,credit);document.body.append(dialog);
 const shutter=new Audio("trail-camera-shutter.mp3?v=1");
 shutter.preload="auto";shutter.loop=false;shutter.volume=.6;
 let cameraMuted=read(soundKey,false)===true;
 function allowShutter(){return !cameraMuted&&q("field-effects-enabled")?.getAttribute("aria-pressed")!=="false";}
 function clickShutter(){
  if(!allowShutter()||document.hidden)return;
  try{shutter.currentTime=0;shutter.play()?.catch(()=>{});window.dispatchEvent(new CustomEvent("trail-gear-cue",{detail:{milliseconds:550}}));}catch{}
 }
 // A print can be looked at before deciding whether it goes into the scrapbook.
 const darkroom=el("dialog",null,"trail-camera-darkroom");
 darkroom.setAttribute("aria-labelledby","trail-camera-print-title");
 const shotTitle=el("h2","Your trail photo");shotTitle.id="trail-camera-print-title";
 const discard=button("Discard photo",()=>darkroom.close());discard.autofocus=true;
 const shotHead=el("header",null,"trail-camera-book-head");shotHead.append(shotTitle,discard);
 const bench=el("div",null,"trail-camera-bench");
 const spread=el("div",null,"trail-camera-spread");
 const pages=el("div",null,"trail-camera-pages");
 const left=el("div",null,"trail-camera-page");
 const journalTitle=el("strong","Trail scrapbook");
 const journalSub=el("span","Little moments along the way");
 left.append(journalTitle,journalSub);
 const right=el("div",null,"trail-camera-page");
 const pocket=el("div",null,"trail-camera-pocket");
 pocket.setAttribute("aria-hidden","true");right.append(pocket);
 pages.append(left,right);
 const leather=el("div",null,"trail-camera-leather");
 const cover=el("img");cover.src="moonlight-leather-journal.webp";cover.alt="";cover.decoding="async";
 leather.setAttribute("aria-hidden","true");leather.append(cover);
 spread.append(pages,leather);
 const loose=el("div",null,"trail-camera-loose");
 bench.append(spread,loose);
 const shotText=el("p",null,"trail-camera-shot-status");shotText.setAttribute("role","status");
 const shotControls=el("div",null,"trail-camera-shot-controls");
 const place=button("Place photo in scrapbook",filePrint,"trail-camera-place");
 const viewBook=button("View scrapbook",()=>{darkroom.close();showBook(viewBook);});
 let draft=null,openingTimer=0,photoEpoch=0;
 const toggle=button("",()=>{
  cameraMuted=!cameraMuted;try{localStorage.setItem(soundKey,JSON.stringify(cameraMuted));}catch{}
  updateShutter();
 });
 function updateShutter(){
  toggle.textContent="Shutter sound "+(allowShutter()?"on":"off");
  toggle.setAttribute("aria-pressed",String(allowShutter()));
  toggle.disabled=q("field-effects-enabled")?.getAttribute("aria-pressed")==="false";
  toggle.title=toggle.disabled?"Enable sound effects in Trail sounds first.":"Toggle the camera click without changing the trail ambience.";
 }
 shotControls.append(place,viewBook,toggle);
 darkroom.append(shotHead,bench,shotText,shotControls);document.body.append(darkroom);
 darkroom.addEventListener("close",()=>{
  clearTimeout(openingTimer);const discarded=Boolean(draft);draft=null;photoEpoch++;
  if(discarded)stateText.textContent="Photo discarded. Nothing was added.";
  if(!dialog.open&&!capture.hidden)capture.focus({preventScroll:true});
 });
 function printPicture(photo){
  const print=el("figure",null,"trail-camera-print");
  const picture=el("img");picture.src=photo.file;picture.alt=photo.alt;picture.decoding="async";
  const name=el("figcaption",photo.caption);print.append(picture,name);return print;
 }
 function showPrint(photo,existing){
  draft={photo,owner:slot()};photoEpoch++;
  shotTitle.textContent="Your trail photo";
  discard.textContent="Discard photo";
  shotText.textContent=existing?"This view is already in your scrapbook. Keep this new print instead, or discard it.":"Like this photo? Slip it into the scrapbook.";
  shotControls.classList.remove("placed");place.textContent=existing?"Replace scrapbook photo":"Place photo in scrapbook";
  place.hidden=false;place.disabled=false;viewBook.hidden=true;updateShutter();
  loose.replaceChildren(printPicture(photo));pocket.replaceChildren();
  bench.classList.remove("opening","placed");leather.hidden=reduced();
  darkroom.showModal();
  if(!reduced()){void bench.offsetWidth;bench.classList.add("opening");openingTimer=setTimeout(()=>{leather.hidden=true;},920);}
 }
 function filePrint(){
  if(!draft||!darkroom.open||place.disabled)return;
  if(draft.owner!==slot()){shotText.textContent="Your explorer changed. Close this photo and take a new one.";return;}
  const {photo}=draft,v=get(),existing=v.photos.findIndex(p=>p.file===photo.file);
  if(existing===-1&&v.photos.length>=max){shotText.textContent="Your scrapbook is full. Remove a photo before adding this one.";return;}
  place.disabled=true;
  if(existing>=0)v.photos.splice(existing,1);
  v.photos.unshift(photo);
  const durable=put(v),epoch=photoEpoch;draft=null;update();
  discard.textContent="Back to the trail";
  stateText.textContent=durable?"Photo added to your scrapbook.":"Photo added for this visit.";
  const print=loose.querySelector(".trail-camera-print"),from=print.getBoundingClientRect(),into=pocket.getBoundingClientRect();
  const placed=printPicture(photo);pocket.replaceChildren(placed);loose.classList.add("trail-camera-empty-slip");
  let move;
  if(!reduced()&&placed.animate&&from.width&&into.width){
   const to=placed.getBoundingClientRect();
   move=placed.animate([{transform:`translate(${from.left-to.left}px,${from.top-to.top}px) scale(${from.width/to.width}) rotate(6deg)`},{transform:"translate(0,0) scale(1) rotate(-2deg)"}],{duration:680,easing:"cubic-bezier(.28,.55,.34,1)"});
  }
  clearTimeout(openingTimer);leather.hidden=true;
  function finish(){
   if(!darkroom.open||draft||epoch!==photoEpoch)return;
   loose.replaceChildren();loose.classList.remove("trail-camera-empty-slip");
   bench.classList.add("placed");place.hidden=true;viewBook.hidden=false;
   discard.textContent="Back to the trail";
   shotText.textContent=durable?"Photo tucked safely into your scrapbook.":"Photo placed for this visit. This browser didn’t allow a lasting save.";
   stateText.textContent=durable?"Photo added to your scrapbook.":"Photo added for this visit.";
   viewBook.focus({preventScroll:true});
  }
  if(move)move.finished.then(finish,finish);else finish();
 }
 const toolbar=el("section",null,"trail-camera-controls");toolbar.setAttribute("aria-label","Trail camera and scrapbook");
 const stateText=el("p","","trail-camera-status");stateText.setAttribute("role","status");stateText.setAttribute("aria-live","polite");
 const take=button("Pick up the trail camera",pickup,"trail-camera-pick quiet");
 const capture=button("Take a photo",snap,"trail-camera-snap quiet");
 const book=button("Scrapbook",()=>showBook(book));
 toolbar.append(take,capture,book,stateText);host.after(toolbar);
 function showBook(opener){focusReturn=opener===viewBook?book:opener;render();if(!dialog.open)dialog.showModal();}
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
  const existing=v.photos.some(p=>p.file===path);
  if(!existing&&v.photos.length>=max){stateText.textContent="Your scrapbook is full. Remove a photo to make room.";return;}
  if(darkroom.open)return;
  clickShutter();
  const photo={file:path,caption:clean(caption.textContent,100)||"Along the trail",alt:clean(img.alt,165),region:where};
  showPrint(photo,existing);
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
