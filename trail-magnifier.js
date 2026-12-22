(() => {
"use strict";
const name="Brass magnifying glass", art="trail-magnifier.svg?v=painted-1";
const owner=()=>{try{return String(JSON.parse(localStorage.getItem("dolphintouch-little-wonders-expedition")||"{}").player||"").trim().toLowerCase()}catch{return ""}};
const key=()=> "dolphintouch-magnifier-ready:"+encodeURIComponent(owner());
const sharedFrame=()=>window.parent!==window&&new URLSearchParams(location.search).get("book-chapter")==="backpack";
let inHand=null, current=null, dialog, frame, glass, source, report, etched, controls, heading, instructions, inspectButton, sceneContext=null, lensStatus="", x=.5,y=.48;
const create=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const button=(text,click)=>{const b=create("button",text);b.type="button";b.onclick=click;return b;};
const ready=()=>{try{return inHand===key()||sessionStorage.getItem(key())==="1"}catch{return inHand===key()}};
function notify(text){
 let live=document.querySelector(".trail-magnifier-toast");
 if(!live){live=create("p",null,"trail-magnifier-toast");live.setAttribute("role","status");document.body.append(live)}
 live.textContent=text;live.hidden=false;clearTimeout(live.expiry);live.expiry=setTimeout(()=>{live.hidden=true},5200);
}
function equip(after,announce=true){
 inHand=key();try{sessionStorage.setItem(inHand,"1")}catch{}
 if(typeof after==="function")after();
 if(sharedFrame()&&announce){window.parent.postMessage({type:"trail-shared-pack-tool",tool:"magnifier"},location.origin);return;}
 current?.head?.classList.add("mag-ready");
 if(announce)notify("Magnifying glass in hand. On Map II, try its marker at The fallen oak in Glassroot Hollow.");
}
const where=sharedFrame()?"Take it out to explore your current trail painting. Drag or tap to move the lens, and look for tiny nature details.":"Take it out, then look for the magnifying-glass marker at The fallen oak in Glassroot Hollow (Map II).";
function item(after){return {key:"gear:magnifier",name,img:art,where,use:()=>equip(after)}}
function auItem(after){return {k:"gear:magnifier",kind:"magnifier",name,image:art,description:where,use:()=>equip(after)}}
const clamp=(n,min=.08,max=.92)=>Math.min(max,Math.max(min,n));
function showNature(findings){
 window.TrailNature55?.render(frame,findings);
 glass.style.zIndex='2';
 glass.querySelector(':scope > .trail-mag-zoom-nature')?.remove();
 if(!Array.isArray(findings)||!findings.some(f=>f.sceneArt))return;
 const zoom=create('div',null,'trail-mag-zoom-nature');zoom.style.cssText='position:absolute;pointer-events:none';
 glass.append(zoom);window.TrailNature55?.render(zoom,findings);
}
function paint(){
 if(!dialog?.open)return;
 const w=frame.clientWidth,h=frame.clientHeight,r=glass.clientWidth/2;
 glass.style.left=x*100+"%";glass.style.top=y*100+"%";
 glass.style.backgroundSize=(w*2.8)+"px "+(h*2.8)+"px";
 glass.style.backgroundPosition=(r-x*w*2.8)+"px "+(r-y*h*2.8)+"px";
 const extra=glass.querySelector(':scope > .trail-mag-zoom-nature');if(extra){extra.style.width=(w*2.8)+'px';extra.style.height=(h*2.8)+'px';extra.style.left=(r-x*w*2.8)+'px';extra.style.top=(r-y*h*2.8)+'px';}
 if(sceneContext){
  etched.hidden=true;
  const targets=sceneContext.targets||[];
  const near=targets.map(t=>({t,d:Math.hypot((x-t.x)*1.15,y-t.y)})).filter(o=>o.d<.12).sort((a,b)=>a.d-b.d)[0]?.t;
  sceneContext.found=near||null;
  inspectButton.hidden=!near||typeof near.open!=="function";
  const next=near?(near.name+" · "+(near.note||"Look carefully at this detail.")):"Move the glass across the picture. Look for wildlife, leaves and tiny details near the path.";
  if(next!==lensStatus){lensStatus=next;report.textContent=next;}
  return;
 }
 const acorn=Math.hypot((x-.427)*1.1,y-.547)<.087;
 const fungus=Math.hypot((x-.626)*1.1,y-.745)<.092;
 etched.hidden=!acorn;etched.style.left=(r+(.427-x)*w*2.8)+"px";etched.style.top=(r+(.547-y)*h*2.8)+"px";
 const next=acorn?"A scratched arrow on the acorn cap points towards the hollow under the old oak.":fungus?"At the bark’s edge, the turkey-tail fungus has thin rings of different colours. Your nature journal is separate.":"Nothing etched here. Sweep the glass over the log, or use the arrow keys.";
 if(next!==lensStatus){lensStatus=next;report.textContent=next}
}
function build(){
 if(dialog)return;
 dialog=create("dialog",null,"trail-magnifier-dialog");dialog.setAttribute("aria-labelledby","trail-magnifier-title");
 const header=create("header");heading=create("h2","A closer look at the fallen oak");heading.id="trail-magnifier-title";
 const close=button("Back to the trail",()=>dialog.close());header.append(heading,close);
 frame=create("div",null,"trail-magnifier-frame");frame.tabIndex=0;frame.setAttribute("aria-label","Painted oak. Drag, tap, or use your arrow keys to move the glass.");
 source=create("img");source.alt="The fallen oak beside a creek, with acorns on moss and ringed fungi on the bark.";source.draggable=false;
 glass=create("div",null,"trail-magnifier-lens");glass.setAttribute("aria-hidden","true");etched=create("span","➜","trail-magnifier-etch");glass.append(etched);frame.append(source,glass);
 report=create("p",null,"trail-magnifier-report");report.setAttribute("role","status");
 controls=create("div",null,"trail-magnifier-controls");
 const aim=(a,b)=>{x=clamp(a);y=clamp(b);paint()};
 inspectButton=button("Open this nature-journal entry",()=>{
  const t=sceneContext?.found;if(!t?.open)return;
  dialog._trailOpener=null;dialog.addEventListener("close",()=>t.open(),{once:true});dialog.close();
 });
 instructions=create("p","Move the brass glass around the picture. The closer view may reveal a small trail clue.");
 dialog.append(header,instructions,frame,report,controls);document.body.append(dialog);
 let dragging=null;
 function point(e){const r=frame.getBoundingClientRect();aim((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)}
 frame.addEventListener("pointerdown",e=>{if(!e.isPrimary||e.button!==0)return;dragging=e.pointerId;frame.setPointerCapture?.(dragging);point(e)});
 frame.addEventListener("pointermove",e=>{if(dragging===e.pointerId)point(e)});
 for(const n of ["pointerup","pointercancel","lostpointercapture"])frame.addEventListener(n,e=>{if(dragging===e.pointerId)dragging=null});
 frame.addEventListener("keydown",e=>{const step={ArrowLeft:[-.04,0],ArrowRight:[.04,0],ArrowUp:[0,-.04],ArrowDown:[0,.04]}[e.key];if(!step)return;e.preventDefault();aim(x+step[0],y+step[1])});
 frame.addEventListener("resize",paint);new ResizeObserver(paint).observe(frame);
 dialog.addEventListener("close",()=>{dragging=null;sceneContext=null;const opener=dialog._trailOpener;dialog._trailOpener=null;if(opener?.isConnected)opener.focus({preventScroll:true});});
}
function open(e){
 if(!ready()){notify("Take the brass magnifying glass out from Backpack → Main gear first.");return}
 if(!current?.image||!current.image.naturalWidth){notify("The trail painting hasn’t loaded yet. Try the glass again when you can see the oak.");return}
 build();if(dialog.open)return;
 sceneContext=null;showNature([]);heading.textContent="A closer look at the fallen oak";instructions.textContent="Move the brass glass around the picture. The closer view may reveal a small trail clue.";
 frame.setAttribute("aria-label","Painted oak. Drag, tap, or use arrow keys to move the glass.");
 source.alt="The fallen oak beside a creek, with acorns on moss and ringed fungi on the bark.";
 const aim=(a,b)=>{x=clamp(a);y=clamp(b);paint()};
 controls.replaceChildren(button("Look near the moss and acorns",()=>aim(.427,.547)),button("Look along the bark’s edge",()=>aim(.626,.745)));
 const url=current.image.currentSrc||current.image.src;
 source.src=url;glass.style.backgroundImage="url("+JSON.stringify(url)+")";dialog._trailOpener=e.currentTarget;
 x=.56;y=.42;lensStatus="";dialog.showModal();frame.focus({preventScroll:true});paint();
}
function openScene({image,title,targets=[],opener,natureFinds=[]}={}){
 if(!image||!image.naturalWidth){notify("The trail painting is still loading. Try your magnifying glass again in a moment.");return false;}
 build();if(dialog.open)return false;
 equip(null,false);
 sceneContext={targets:Array.isArray(targets)?targets:[],found:null};showNature(natureFinds);
 heading.textContent="A closer look · "+(title||"The trail");
 instructions.textContent="Sweep the brass glass over the painting. Drag, tap, or move with the arrow keys.";
 frame.setAttribute("aria-label","Trail painting. Drag, tap or use your arrow keys to move the magnifying glass.");
 source.alt=image.alt||"The current trail painting";
 const centre=button("Centre the glass",()=>{x=.5;y=.5;paint()});
 inspectButton.hidden=true;controls.replaceChildren(centre,inspectButton);
 const url=image.currentSrc||image.src;source.src=url;glass.style.backgroundImage="url("+JSON.stringify(url)+")";
 dialog._trailOpener=opener||document.activeElement;x=.5;y=.5;lensStatus="";
 dialog.showModal();frame.focus({preventScroll:true});paint();return true;
}
function mount({stage,image,markers,controls,active}){
 if(current){
  if(dialog?.open){dialog._trailOpener=null;dialog.close();}
  current.head?.remove();current.control?.remove();current=null;
 }
 if(!active||!stage||!image||!markers||!controls)return;
 const label="Inspect the fallen oak with your magnifying glass",head=button("",open),control=button(label,open);
 head.className="hotspot trail-magnifier-spot";head.classList.toggle("mag-ready",ready());
 head.setAttribute("aria-label",label);head.title=label;
 const thumb=create("img");thumb.src=art;thumb.alt="";head.append(thumb);
 head.style.setProperty("--x","34%");head.style.setProperty("--y","51%");
 control.dataset.trailTone="read";markers.append(head);controls.append(control);
 current={image,head,control};
}
window.TrailMagnifier={mount,item,auItem,isReady:ready,takeOut:equip,openScene};
})();
