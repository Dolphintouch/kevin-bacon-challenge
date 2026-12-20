(() => {
"use strict";
const NS="http://www.w3.org/2000/svg";
const bound=(v,a,b)=>Math.min(b,Math.max(a,v));
const target=68;
const el=(tag,copy,klass)=>{
 const n=document.createElement(tag);if(copy)n.textContent=copy;if(klass)n.className=klass;return n;
};
const svg=(tag,attrs={})=>{const node=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);return node};
const sheet=el("style");
sheet.textContent=
'#starlight-scope{width:min(44rem,calc(100% - 1.1rem));max-height:calc(100dvh - 1rem);margin:auto;padding:clamp(.7rem,2vw,1.15rem);box-sizing:border-box;border:1px solid #c3a16c;border-radius:1rem;color:#f8e5c1;background:radial-gradient(ellipse at 30% 0%,#25264b,#10192b 75%);box-shadow:0 20px 75px #050813c9;text-align:center;overflow:auto}'
+'#starlight-scope::backdrop{background:#050916dd;backdrop-filter:blur(5px)}'
+'.scope-head{display:flex;align-items:center;justify-content:space-between;gap:.45rem;text-align:left}.scope-head h2{font:700 clamp(1.3rem,4vw,2.1rem)/1.12 Georgia,serif;color:#ffe0a3;margin:0}.scope-sub{font-size:.91rem;line-height:1.35;margin:.45rem 0 .6rem;color:#e4dcf2}'
+'.scope-lens{position:relative;overflow:hidden;width:min(100%,45vh,26rem);aspect-ratio:1;margin:auto;border-radius:50%;border:clamp(5px,1.45vw,13px) solid #98794d;background:#07142b;box-shadow:0 0 0 2px #e9cc8c,0 0 0 5px #2a251f,inset 0 0 25px #051120,0 8px 32px #000a;touch-action:none;cursor:grab}'
+'.scope-lens.is-turning{cursor:grabbing}.scope-lens>svg{width:100%;height:100%;display:block}.scope-lens:after{position:absolute;inset:0;border-radius:inherit;pointer-events:none;content:"";box-shadow:inset 0 0 36px 12px #000b,inset 0 0 0 1px #b3d6eb5c;background:radial-gradient(circle at 36% 25%,#e2f3ff18,transparent 30%)}'
+'.scope-reticle{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;color:#eadb9888;font-size:1.7rem;font-weight:300}.scope-controls{display:flex;justify-content:center;align-items:center;gap:.55rem;margin:.65rem 0 .25rem;flex-wrap:wrap}.scope-controls input{accent-color:#f0cf83;width:clamp(6rem,42%,13rem);min-height:44px;margin:0}.scope-controls button,.scope-head button,.scope-log{min-height:44px}.scope-bearing{display:block;font-variant-numeric:tabular-nums;font-size:.82rem;color:#d5c6df}.scope-status{margin:.45rem 0;color:#e8eed1;min-height:1.3em}.scope-log[hidden]{display:none}.scope-comet{opacity:0}.scope-lens.scope-caught .scope-comet{opacity:1}.scope-lens.scope-caught .scope-tail{animation:scope-streak .88s ease-out both;stroke-dasharray:1;stroke-dashoffset:0}.scope-lens.scope-caught .scope-head-star{animation:scope-spark .88s ease-out both;transform-box:fill-box;transform-origin:center}'
+'@keyframes scope-streak{from{stroke-dashoffset:1;opacity:0}18%{opacity:1}to{stroke-dashoffset:0;opacity:.88}}@keyframes scope-spark{0%,70%{opacity:0;transform:scale(.35)}92%{opacity:1;transform:scale(1.22)}100%{opacity:1;transform:scale(1)}}'
+'@media(prefers-reduced-motion:reduce){.scope-lens .scope-tail,.scope-lens .scope-head-star{animation:none!important}}';
function mount(){
 if(document.getElementById("starlight-scope"))return;
 document.head.append(sheet);
 const dlg=el("dialog");dlg.id="starlight-scope";
 dlg.setAttribute("aria-labelledby","scope-heading");dlg.setAttribute("aria-describedby","scope-help");
 const heading=el("h2","The Starlight Telescope"),back=el("button","Lower telescope","quiet");heading.id="scope-heading";
 back.type="button";back.autofocus=true;
 const bar=el("div",null,"scope-head");bar.append(heading,back);
 const help=el("p","Drag across the lens or turn the brass dial. Sweep towards the faint light in the east.","scope-sub");help.id="scope-help";
 const lens=el("div",null,"scope-lens");lens.setAttribute("aria-hidden","true");
 const sky=svg("svg",{viewBox:"0 0 500 500",preserveAspectRatio:"xMidYMid slice",focusable:"false"});
 const defs=svg("defs");
 defs.innerHTML='<linearGradient id="scope-night" x2=".1" y2="1"><stop stop-color="#08152e"/><stop offset=".55" stop-color="#192c55"/><stop offset="1" stop-color="#515482"/></linearGradient><radialGradient id="scope-mist"><stop stop-color="#bad7ee" stop-opacity=".65"/><stop offset=".45" stop-color="#8a88d0" stop-opacity=".45"/><stop offset="1" stop-color="#7069be" stop-opacity="0"/></radialGradient><linearGradient id="scope-tail-light" x1="0" y1="0" x2="1" y2=".8"><stop stop-color="#7cb9f6" stop-opacity="0"/><stop offset=".54" stop-color="#ace0fd" stop-opacity=".8"/><stop offset="1" stop-color="#fff3be"/></linearGradient>';
 const starfield=svg("g");
 starfield.append(svg("rect",{width:900,height:500,fill:"url(#scope-night)"}));
 for(const [x,y,rx,ry,angle,op] of [[169,140,250,49,-29,.55],[405,199,299,74,-30,.78],[620,171,233,55,-21,.63],[695,224,240,28,-31,.44],[301,223,302,25,-18,.35]]){
  starfield.append(svg("ellipse",{cx:x,cy:y,rx,ry,transform:"rotate("+angle+" "+x+" "+y+")",fill:"url(#scope-mist)",opacity:op}));
 }
 let seed=176611;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<360;i++){const x=rnd()*900,y=18+rnd()*398,r=rnd();starfield.append(svg("circle",{cx:x.toFixed(2),cy:y.toFixed(2),r:(.35+r*r*1.35).toFixed(2),fill:i%7===0?"#ffd9a8":"#e3f4ff",opacity:(.35+r*.62).toFixed(2)}))}
 const star=(x,y,r,fill,klass)=>svg("path",{d:"M"+x+" "+(y-r)+"q1 "+(r-1)+" "+r+" "+r+"q-"+(r-1)+" 1 -"+r+" "+r+"q-1 -"+(r-1)+" -"+r+" -"+r+"q"+(r-1)+" -1 "+r+" -"+r+"Z",fill,class:klass||""});
 [[92,127,5],[244,84,7],[367,194,4],[466,95,7],[523,151,6],[735,104,8],[812,237,5]].forEach(([x,y,r])=>starfield.append(star(x,y,r,"#e7f1ff")));
 starfield.append(svg("path",{d:"M0 454 48 431 87 438 124 414 153 427 190 397 246 428 280 401 328 440 374 419 425 447 475 409 517 427 563 389 606 426 657 408 709 436 770 403 823 434 867 412 900 435V500H0Z",fill:"#101b38"}));
 starfield.append(svg("path",{d:"M0 475 95 454 160 461 217 444 276 475 343 461 404 476 495 461 584 473 681 453 770 469 852 447 900 463V500H0Z",fill:"#0a142d"}));
 const comet=svg("g",{class:"scope-comet"});
 comet.append(svg("path",{d:"M420 119Q476 139 529 197",pathLength:1,stroke:"url(#scope-tail-light)","stroke-width":3.4,fill:"none","stroke-linecap":"round",class:"scope-tail"}),star(529,197,9,"#fff4ce","scope-head-star"));
 starfield.append(comet);sky.append(defs,starfield);lens.append(sky,el("span","⊕","scope-reticle"));
 const controls=el("div",null,"scope-controls"),west=el("button","← West","quiet"),east=el("button","East →","quiet"),dial=el("input"),bearing=el("output",null,"scope-bearing");
 west.type=east.type="button";dial.type="range";dial.min="0";dial.max="100";dial.step="1";dial.setAttribute("aria-label","Turn the telescope from west to east");bearing.setAttribute("aria-hidden","true");controls.append(west,dial,east);
 const status=el("p",null,"scope-status");status.setAttribute("role","status");
 const note=el("button","Sketch this sighting in your journal","cache-action scope-log");note.type="button";note.hidden=true;
 dlg.append(bar,help,lens,controls,bearing,status,note);document.body.append(dlg);
 let turn=24,caught=false,drag=null,finish=null,returnTo=null;
 function aim(next,canCatch=true){
  turn=bound(Math.round(next),0,100);dial.value=turn;
  starfield.setAttribute("transform","translate("+(-4*turn)+" 0)");bearing.textContent=turn<43?"WEST · "+(270+Math.round(turn*.44))+"°":turn<55?"NORTH · 000°":"EAST · "+String(Math.round((turn-52)*1.75)).padStart(3,"0")+"°";
  west.disabled=turn===0;east.disabled=turn===100;
  if(canCatch&&!caught&&Math.abs(turn-target)<=8){
   caught=true;lens.classList.add("scope-caught");note.hidden=false;
   status.textContent="A shooting star! Its silver trail is still visible.";
  }
  if(caught){if(turn<45||turn>92)status.textContent="You can still sketch the shooting star you spotted.";else status.textContent="A shooting star! Its silver trail is still visible.";}
 }
 function step(delta){
  const next=bound(turn+delta,0,100);
  aim(!caught&&Math.min(turn,next)<target&&Math.max(turn,next)>target?target:next);
 }
 west.onclick=()=>step(-8);east.onclick=()=>step(8);
 dial.addEventListener("input",()=>{const next=Number(dial.value);if(!caught&&Math.min(turn,next)<target&&Math.max(turn,next)>target)aim(target);else aim(next)});
 lens.addEventListener("pointerdown",e=>{if(e.button!==0||drag)return;drag={id:e.pointerId,start:e.clientX,value:turn};lens.setPointerCapture?.(e.pointerId);lens.classList.add("is-turning")});
 lens.addEventListener("pointermove",e=>{if(!drag||drag.id!==e.pointerId)return;const next=drag.value+(drag.start-e.clientX)/Math.max(140,lens.clientWidth)*100;if(!caught&&Math.min(turn,next)<target&&Math.max(turn,next)>target)aim(target);else aim(next)});
 function stopDrag(){drag=null;lens.classList.remove("is-turning")}
 lens.addEventListener("pointerup",stopDrag);lens.addEventListener("pointercancel",stopDrag);lens.addEventListener("lostpointercapture",stopDrag);
 back.onclick=()=>dlg.close();
 dlg.addEventListener("close",()=>{stopDrag();if(returnTo?.isConnected)returnTo.focus({preventScroll:true});returnTo=null});
 note.onclick=()=>{const complete=finish;returnTo=null;dlg.close();complete?.()};
 window.openStarlightScope=({logged,onSight,trigger}={})=>{
  returnTo=trigger||document.activeElement;finish=onSight;caught=Boolean(logged);
  lens.classList.toggle("scope-caught",caught);note.hidden=!caught;note.textContent=logged?"Revisit this journal sighting":"Sketch this sighting in your journal";
  status.textContent=logged?"You’ve already recorded this shooting star.":"Look to the east, between the brighter stars.";
  aim(logged?target:24,false);if(!dlg.open)dlg.showModal();
 };
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();