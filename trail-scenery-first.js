/* Five visible tools; original buttons are moved, never cloned or bypassed. */
(()=>{
"use strict";
const root=document.documentElement;
if(new URLSearchParams(location.search).has("book-chapter"))return;
function mount(){
 const au=!!document.getElementById("painted-stage"),exp=!!document.getElementById("play"),q=id=>document.getElementById(id);
 const bar=document.querySelector(au?".trail-toolbar":exp?"#play>.tools":"#tools");if(!bar)return;
 const regional=!au&&!exp,make=(tag,cls,txt)=>{const e=document.createElement(tag);e.className=cls||"";if(txt)e.textContent=txt;return e;};
 let on=false,pending=false,links=new Map(),labels=new Map(),lastControl=null;
 const ownToggle=!regional,menu=regional?q("regionalMoreToggle"):make("button","quiet scenery-menu-button","Menu");
 const panel=regional?q("regionalMore"):make("div","scenery-menu-panel");
 if(!menu||!panel)return;
 if(ownToggle){menu.type="button";menu.id="scenery-menu-toggle";menu.setAttribute("aria-controls","scenery-menu-panel");panel.id="scenery-menu-panel";menu.hidden=panel.hidden=true;bar.append(menu,panel);}
 const menuLabel=menu.textContent;
 const hint=make("button","quiet scenery-camera-help","Camera");hint.type="button";hint.hidden=true;hint.setAttribute("aria-label","Camera: where to find the brass camera");bar.append(hint);
 const cameraDialog=make("dialog","scenery-camera-dialog");
 cameraDialog.setAttribute("aria-labelledby","scenery-camera-title");
 const title=make("h2","","Your brass camera");title.id="scenery-camera-title";
 const message=make("p","","You’ll find the brass camera beside the path at Where the Paths Meet on Map I (Australia). Tap the camera or choose Pick up camera when you reach that spot. Once you’ve collected it, this Camera shortcut lets you take photos. You can also find the camera in your backpack.");
 const close=make("button","","Back to the trail");close.type="button";close.onclick=()=>cameraDialog.close();
 cameraDialog.append(title,message,close);document.body.append(cameraDialog);
 hint.onclick=()=>{lastControl=hint;cameraDialog.showModal()};cameraDialog.addEventListener("close",()=>lastControl?.focus({preventScroll:true}));
 function marked(n,slot){if(!n)return;n.dataset.scenerySlot=slot;return n;}
 function label(n,text){if(!n)return;if(!labels.has(n))labels.set(n,{html:n.innerHTML,aria:n.getAttribute("aria-label")});if(n.textContent!==text)n.textContent=text;}
 function move(n,parent){if(!n||n.parentElement===parent)return;
  if(!links.has(n)){const anchor=document.createComment("scenery-tool-home");n.before(anchor);links.set(n,anchor);}
  parent.append(n);
 }
 function opened(){return menu.getAttribute("aria-expanded")==="true";}
 function setOpen(value){if(regional){if(opened()!==value)menu.click();}else{menu.setAttribute("aria-expanded",String(value));panel.hidden=!value;}panel.classList.toggle("scenery-is-open",value);}
 if(ownToggle){menu.setAttribute("aria-expanded","false");menu.onclick=()=>setOpen(!opened());}
 else menu.addEventListener("click",()=>{if(on)panel.classList.toggle("scenery-is-open",opened())});
 document.addEventListener("pointerdown",e=>{if(on&&opened()&&!bar.contains(e.target))setOpen(false)});
 document.addEventListener("keydown",e=>{if(on&&opened()&&e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();setOpen(false);menu.focus({preventScroll:true});}},true);
 panel.addEventListener("click",e=>{if(on&&e.target.closest("button,a")&&!e.target.closest("summary"))queueMicrotask(()=>{if(on)setOpen(false)});});
 function restore(){
  if(!on)return;setOpen(false);on=false;delete bar.dataset.sceneryToolbar;
  // Restore the exact original DOM nodes (including the regional menu and camera tools).
  for(const [n,a] of [...links].reverse()){delete n.dataset.scenerySlot;if(a.parentNode)a.replaceWith(n);else if(n.isConnected)n.remove();}
  links.clear();for(const [n,d] of labels){n.innerHTML=d.html;d.aria===null?n.removeAttribute("aria-label"):n.setAttribute("aria-label",d.aria);}labels.clear();
  for(const n of bar.querySelectorAll("[data-scenery-slot]"))n.removeAttribute("data-scenery-slot");
  delete hint.dataset.scenerySlot;hint.hidden=true;panel.classList.remove("scenery-menu-panel","scenery-is-open");
  menu.textContent=menuLabel;delete menu.dataset.scenerySlot;
  if(ownToggle){menu.hidden=panel.hidden=true;}
 }
 function sync(){
  // Some scene tips are regenerated on every path; discard only stale move anchors.
  for(const [n,a] of links)if(!n.isConnected){a.remove();links.delete(n);labels.delete(n);}
  const wanted=au?root.dataset.trailFit==="yes"&&root.dataset.trailEntrance==="entered":!!root.dataset.compactRegion;
  if(!wanted){restore();return;}
  if(!on){on=true;bar.dataset.sceneryToolbar="yes";panel.classList.add("scenery-menu-panel");menu.hidden=false;setOpen(false);menu.textContent="Menu";marked(menu,"menu");}
  const map=marked(q(au?"map-jump":"map"),"map"),pack=marked(q(au?"pack-jump":exp?"pack":"regionalPackOpen"),"pack"),optics=marked(bar.querySelector(".trail-optics-open"),"binoculars");
  if(map){move(map,bar);if(exp)label(map,"Map");}
  if(pack){move(pack,bar);if(exp)label(pack,"Backpack");}
  if(optics)move(optics,bar);
  const capture=exp?q("photo"):document.querySelector(".trail-camera-snap"),pickup=!exp&&document.querySelector(".trail-camera-pick");
  const ready=capture&&!capture.hidden&&!capture.disabled;
  const available=pickup&&!pickup.hidden&&!pickup.disabled;
  if(capture){marked(capture,"camera");move(capture,bar);label(capture,"Camera");capture.setAttribute("aria-label","Camera: take a photo");}
  if(pickup){marked(pickup,"camera");move(pickup,bar);label(pickup,"Pick up camera");pickup.setAttribute("aria-label","Pick up the brass camera");}
  // There is one active camera shortcut, and a non-owning player's help button cannot take photos.
  marked(hint,"camera");const hideHint=!!(ready||available);if(hint.hidden!==hideHint)hint.hidden=hideHint;
  // Camera's original scrapbook shortcut remains accessible alongside all other extras.
  const scrapbook=exp?q("scrapbook"):[...document.querySelectorAll(".trail-camera-controls button")].find(b=>b.textContent.trim().startsWith("Scrapbook"));
  if(scrapbook)move(scrapbook,panel);
  const pamTip=au&&q("trail-first-pam-nudge");if(pamTip)move(pamTip,panel);
  const primaries=new Set([map,pack,optics,capture,pickup,hint,menu,panel]);
  for(const child of [...bar.children])if(!primaries.has(child))move(child,panel);
  // DOM reading order and visual order agree for keyboard and touch users.
  const order=[map,optics,capture,pickup,hint,pack,menu,panel].filter(n=>n?.parentElement===bar);
  const actual=[...bar.children].filter(n=>order.includes(n));
  if(actual.some((n,i)=>n!==order[i])){
   for(const n of order){
    if(!links.has(n)&&n!==hint&&(!ownToggle||n!==menu&&n!==panel)){const a=document.createComment("scenery-tool-home");n.before(a);links.set(n,a);}
    bar.append(n);
   }
  }
 }
 function schedule(){if(!pending){pending=true;queueMicrotask(()=>{pending=false;sync()})}}
 new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:["data-trail-fit","data-trail-entrance","data-compact-region"]});
 new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["hidden","disabled"]});
 sync();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();
