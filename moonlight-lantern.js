
(() => {
"use strict";
// Optional lantern for the illustrated Australian trail, separate from cache progress.
const sites={
 "wood-bank":{x:76,y:66,clue:"Try the fern tips on the right bank."},
 "wood-bridge":{x:28,y:68,clue:"Try the ferns to the left of the footbridge."},
 "wood-hollow":{x:40,y:68,clue:"Try the low fern tips at the foot of the ghost gum."}
};
let carrying=false,active=null;
function css(){
 if(document.getElementById("moonlight-lantern-css"))return;
 const e=document.createElement("style");e.id="moonlight-lantern-css";
 e.textContent=`
.moon-lantern-glow{position:absolute;inset:0;z-index:2;pointer-events:none;background:radial-gradient(ellipse max(5rem,21%) max(4.5rem,25%) at var(--lantern-x,50%) var(--lantern-y,54%),#fff0a94d 0%,#e5a54335 50%,#0d1420a6 78%,#070c18bb 100%);box-shadow:inset 0 0 1.4rem #12152475}
.moon-lantern-fern{position:absolute;width:clamp(3rem,10%,7rem);transform:translate(-50%,-42%);z-index:3;pointer-events:none;color:#ffdb85;opacity:.02;filter:drop-shadow(0 0 .38rem #e9bc6e);transition:opacity .24s ease}
.moon-lantern-glow[data-lit=true] + .moon-lantern-fern{opacity:.78}
button.moon-lantern-perch{position:absolute;z-index:5;transform:translate(-50%,-50%);min-width:48px;min-height:48px;display:grid;justify-items:center;border:1px solid #ffe5a9;border-radius:52% 48% 45% 55%;padding:.3rem .5rem;background:#252b2ce3;color:#ffe9b7;box-shadow:0 0 .85rem #ffe2a0a1;cursor:pointer;touch-action:manipulation}
.moon-lantern-perch svg{width:2.1rem;height:1.48rem;margin:auto;filter:drop-shadow(0 0 4px #f8ce85);animation:moon-moth-drift 1.8s ease-in-out infinite alternate}
.moon-lantern-perch:focus-visible,.moon-lantern-controls button:focus-visible{outline:2px solid #ffe9b6;outline-offset:3px}
.moon-lantern-controls{display:grid;gap:.4rem;flex-basis:100%;padding:.57rem .7rem;border:1px solid #ecc78291;border-radius:.65rem;background:#2b303d;color:#fae5b4;min-width:0}
.moon-lantern-controls p{margin:0;font-size:.9rem;color:#f8dfad}.moon-lantern-actions{display:flex;flex-wrap:wrap;gap:.35rem}.moon-lantern-actions button{min-width:44px;min-height:44px;touch-action:manipulation}
.moon-lantern-glow[hidden],.moon-lantern-fern[hidden],.moon-lantern-perch[hidden],.moon-lantern-controls[hidden],.moon-lantern-actions>[hidden]{display:none!important}
@keyframes moon-moth-drift{from{transform:translate(-4px,2px) scaleX(.82) rotate(-7deg)}to{transform:translate(5px,-3px) rotate(5deg)}}
@media(prefers-reduced-motion:reduce){.moon-lantern-perch svg{animation:none}.moon-lantern-fern{transition:none}}
`;
 document.head.append(e);
}
const make=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;return e;};
const fern=`<svg viewBox="0 0 100 66" fill="none" aria-hidden="true"><g stroke="currentColor" stroke-width="1.15" opacity=".92"><path d="M50 61Q55 32 41 6M49 62Q39 35 14 30M51 61Q62 43 86 31"/><path d="M46 16q6 0 10 7-4 0-8-2m0 8q-11-6-12-10 7 1 13 6m1 13q6-10 14-10-4 7-14 14m0 3q-11-7-15-6 4 6 15 11m-13-3q-11 0-16-7 11-1 17 4m-9-10q-10-5-13-4m51 17q12 0 15-4-11-1-17 7m12-12q2-5 14-8-5 6-14 8"/></g></svg>`;
const moth=`<svg viewBox="0 0 64 42" aria-hidden="true"><path d="M32 16Q11 1 4 8q2 16 18 21-3 4-9 3 7 10 17 4l2-7 2 7q10 6 17-4-6 1-9-3Q58 24 60 8 53 1 32 16Z" fill="#f3cb86" stroke="#fff1c4" stroke-width="1.6"/><path d="M31 15q-9-8-10-9m12 9q9-8 10-9M32 13v23m-6-13q-7-8-15-10m27 10q7-8 15-10" stroke="#8b4c43" stroke-width="1.35" fill="none"/></svg>`;
function mount({site,stage,controls,observe,isLogged}){
 active?.cleanup();active=null;
 const target=sites[site];if(!target||!stage||!controls)return;
 css();
 const root=make("div",null,"moon-lantern-controls"),actions=make("div",null,"moon-lantern-actions"),tip=make("p");tip.setAttribute("role","status");tip.setAttribute("aria-live","polite");
 const glow=make("div",null,"moon-lantern-glow"),plant=make("div",null,"moon-lantern-fern");glow.setAttribute("aria-hidden","true");plant.setAttribute("aria-hidden","true");plant.innerHTML=fern;
 const perch=make("button",null,"moon-lantern-perch");perch.type="button";perch.setAttribute("aria-label","Observe the night moth");perch.innerHTML=moth;
 const button=(name,fn)=>{const b=make("button",name,"quiet");b.type="button";b.addEventListener("click",fn);actions.append(b);return b;};
 const take=button("Take the lantern",()=>{carrying=!carrying;update();});
 const found=button("Observe the night moth",()=>read());found.hidden=true;
 let x=49,y=50,revealed=false;
 const setMessage=s=>{if(tip.textContent!==s)tip.textContent=s};
 const title=()=>isLogged?.()?"Revisit the night moth":"Observe the night moth";
 function read(){if(carrying&&revealed)observe?.();}
 function update(){
  take.textContent=carrying?"Put down the lantern":"Take the lantern";take.setAttribute("aria-pressed",String(carrying));
  glow.hidden=plant.hidden=!carrying;
  for(const b of direction)b.hidden=!carrying;
  glow.style.setProperty("--lantern-x",x+"%");glow.style.setProperty("--lantern-y",y+"%");
  const near=carrying&&Math.hypot(x-target.x,y-target.y)<14;glow.dataset.lit=String(near);
  if(near)revealed=true;
  found.hidden=perch.hidden=!(carrying&&revealed);found.textContent=title();perch.setAttribute("aria-label",title());
  setMessage(!carrying?"An old lantern waits by the trail.":revealed?"The fern tips turn gold. A night moth drifts into the light.":target.clue+" Move the light by pointing, tapping or using the aim buttons.");
 }
 function aim(dx,dy){x=Math.max(5,Math.min(95,x+dx));y=Math.max(5,Math.min(95,y+dy));update();}
 const direction=[["←","Aim lantern left",-15,0],["↑","Aim lantern up",0,-15],["↓","Aim lantern down",0,15],["→","Aim lantern right",15,0]].map(([mark,label,dx,dy])=>{const b=button(mark,()=>aim(dx,dy));b.setAttribute("aria-label",label);return b;});
 function beam(e){
  if(!carrying||e.target.closest?.("button,a,input"))return;
  const r=stage.getBoundingClientRect();if(!r.width||!r.height)return;
  x=Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100));y=Math.max(0,Math.min(100,(e.clientY-r.top)/r.height*100));update();
 }
 function hover(e){if(e.pointerType==="mouse"||e.pointerType==="pen"||e.buttons)beam(e);}
 for(const el of [plant,perch]){el.style.left=target.x+"%";el.style.top=target.y+"%";}
 perch.addEventListener("click",read);stage.addEventListener("pointermove",hover);stage.addEventListener("pointerdown",beam);
 stage.append(glow,plant,perch);root.append(actions,tip);controls.append(root);update();
 active={cleanup(){stage.removeEventListener("pointermove",hover);stage.removeEventListener("pointerdown",beam);for(const node of [root,glow,plant,perch])node.remove();}};
}
window.MoonlightLantern=Object.freeze({mount});
})();
