/* Sorting Through Treasures — Dolphintouch, made with Treblo. */
(()=>{
"use strict";
if(window.parent!==window&&new URLSearchParams(location.search).has("book-chapter"))return;
function mount(){
 const q=id=>document.getElementById(id);
 const pack=q("stump-dialog")||q("regionalBackpack"),overlay=q("overlay"),title=q("overlayTitle");
 if(!pack&&!overlay)return;
 const pref="dolphintouch-backpack-music";
 let wanted=null;try{const v=sessionStorage.getItem(pref);if(v==="yes"||v==="no")wanted=v==="yes"}catch{}
 const master=()=>q("field-sound-open")||q("regionalSound");
 const defaultOn=()=>{try{return master()?.getAttribute("aria-pressed")==="true"||sessionStorage.getItem("dolphintouch-scenic-music")==="yes"}catch{return false}};
 const active=()=>!!(pack?.open||q("trail-pack-inspect")?.open||overlay?.open&&/^Your (travelling|trail) backpack$/.test(title?.textContent||""));
 const buttons=[];
 let audio,ctx,gain,run=0,timer=0,playing=false,blocked=false,wasActive=false;
 function control(host){
  if(!host||host.querySelector(".trail-backpack-music-toggle"))return;
  const b=document.createElement("button");b.type="button";b.className="quiet trail-backpack-music-toggle";b.textContent="♫ Backpack music off";b.setAttribute("aria-pressed","false");b.title="Sorting Through Treasures · Dolphintouch, made with Treblo";b.style.minHeight="42px";b.onclick=()=>{
   wanted=blocked||!playing;blocked=false;try{sessionStorage.setItem(pref,wanted?"yes":"no")}catch{}sync();
  };host.append(b);buttons.push(b);
 }
 function labels(){
  for(const b of buttons){
   const on=playing&&!blocked;
   if(b.getAttribute("aria-pressed")!==String(on)){b.setAttribute("aria-pressed",String(on));b.textContent=on?"♫ Backpack music on":"♫ Backpack music off"}
   if(overlay&&b.closest("#overlay")&&b.hidden===active())b.hidden=!active();
  }
 }
 function ramp(v,t){
  if(!audio)return;
  if(gain&&ctx){const g=gain.gain,n=ctx.currentTime;if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(n);else{g.cancelScheduledValues(n);g.setValueAtTime(g.value,n)}g.linearRampToValueAtTime(v,n+t)}else audio.volume=v;
 }
 function stop(now=false){
  if(!playing&&(!audio||audio.paused))return;
  if(!playing&&timer&&!now)return;
  const token=++run;clearTimeout(timer);playing=false;labels();ramp(0,now?0:.38);
  const finish=()=>{if(token===run){audio?.pause();timer=0}};
  if(now||!gain)finish();else timer=setTimeout(finish,400);
 }
 function start(){
  if(playing||!active()||document.hidden||blocked)return;
  clearTimeout(timer);timer=0;const token=++run;
  if(!audio){
   audio=new Audio("sorting-through-treasures.mp3");audio.loop=true;audio.preload="none";audio.volume=0;
   try{const C=window.AudioContext||window.webkitAudioContext;if(C){ctx=new C();gain=ctx.createGain();gain.gain.value=0;ctx.createMediaElementSource(audio).connect(gain).connect(ctx.destination);audio.volume=1}}catch{gain=null}
  }
  playing=true;labels();ctx?.resume().catch(()=>{});ramp(.42,1.5);
  audio.play().then(()=>{if(token!==run&&!playing)audio.pause()}).catch(()=>{if(token===run){blocked=true;stop(true);labels()}});
 }
 function sync(){
  if(!wasActive&&active())blocked=false;
  wasActive=active();
  control(pack?.querySelector(".stump-head"));control(q("trail-pack-inspect")?.querySelector("header"));control(overlay?.querySelector(".dialogHead"));
  if(!active()||document.hidden||!(wanted??defaultOn()))stop(document.hidden);
  else start();
  labels();
 }
 const observer=new MutationObserver(sync);observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:["open","aria-pressed"]});
 if(title)observer.observe(title,{childList:true,characterData:true,subtree:true});
 document.addEventListener("visibilitychange",sync);window.addEventListener("pagehide",()=>stop(true));
 sync();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();
