/* One extra-soft theme for the atlas and each open regional map, never the trails. */
(()=>{
"use strict";
function mount(){
 if(new URLSearchParams(location.search).has("book-chapter"))return;
 const q=id=>document.getElementById(id),world=document.querySelector(".map.global"),au=q("map-dialog"),regional=q("atlasView"),preview=q("overlay")&&q("country")?q("overlay"):null;
 const host=world?document.querySelector("main .intro"):au?au.querySelector(".map-dialog-head"):regional||preview?.querySelector(".dialogHead");
 if(!host)return;
 const button=document.createElement("button");button.type="button";button.className="quiet trail-map-music-toggle";button.textContent="♫ Map music off";button.setAttribute("aria-pressed","false");button.title="Charted Horizons · Dolphintouch, made with Treblo";button.style.minHeight="42px";button.style.margin=".25rem";
 if(regional)host.prepend(button);else host.append(button);
 const master=()=>q("field-sound-open")||q("regionalSound");
 const masterOn=()=>master()?.getAttribute("aria-pressed")==="true";
 const inMap=()=>world?true:au?au.open:regional?!regional.hidden:preview?.open&&/trail map$/i.test(q("overlayTitle")?.textContent||"");
 const noOther=()=>!Array.from(document.querySelectorAll("dialog[open]")).some(x=>x!==au&&x!==preview&&!/^map/i.test(x.id));
 const allowed=()=>inMap()&&!document.hidden&&noOther();
 let wanted=null,lastMaster=masterOn(),wasMap=false,audio=null,ctx=null,gain=null,epoch=0,timer=0,active=false,blocked=false;
 try{const val=sessionStorage.getItem("dolphintouch-map-music");if(val==="yes"||val==="no")wanted=val==="yes";}catch{}
 function label(value){const v=String(value);if(button.getAttribute("aria-pressed")!==v){button.textContent=value?"♫ Map music on":"♫ Map music off";button.setAttribute("aria-pressed",v)}}
 function volume(){const n=q("field-volume")?.value;return .32*(n===undefined?1:Math.min(1,Math.max(0,Number(n)/100||0)))}
 function ramp(v,t){if(!audio)return;if(gain&&ctx){const g=gain.gain,now=ctx.currentTime;if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(now);else{g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);}g.linearRampToValueAtTime(v,now+t);}else audio.volume=v}
 function stop(immediately=false){if(!active&&timer&&!immediately)return;const run=++epoch;clearTimeout(timer);timer=0;active=false;label(false);if(!audio)return;ramp(0,immediately?0:.45);
 const finish=()=>{if(run===epoch){audio.pause();timer=0}};if(immediately||!gain)finish();else timer=setTimeout(finish,465)}
 function start(){
  if(!allowed()||!volume())return;
  if(active&&!audio?.paused){ramp(volume(),.1);return}
  clearTimeout(timer);timer=0;const run=++epoch;blocked=false;
  if(!audio){audio=new Audio("charted-horizons.mp3");audio.loop=true;audio.preload="none";audio.volume=0;try{const C=window.AudioContext||window.webkitAudioContext;if(C){ctx=new C();gain=ctx.createGain();gain.gain.value=0;ctx.createMediaElementSource(audio).connect(gain).connect(ctx.destination);audio.volume=1}}catch{gain=null}}
  ctx?.resume().catch(()=>{});active=true;label(true);ramp(volume(),1.3);
  audio.play().then(()=>{if(!active||!allowed())audio.pause()}).catch(()=>{if(run===epoch){active=false;blocked=true;label(false)}});
 }
 function sync(){
  const visible=inMap();if(visible&&!wasMap)blocked=false;wasMap=visible;
  const enabled=masterOn();if(lastMaster&&!enabled){wanted=false;try{sessionStorage.setItem("dolphintouch-map-music","no")}catch{}}lastMaster=enabled;
  if(button.hidden===inMap())button.hidden=!inMap();
  let scenic=false;try{scenic=sessionStorage.getItem("dolphintouch-scenic-music")==="yes"}catch{}
  if(!allowed()||!volume()||!(wanted===true||wanted===null&&(enabled||scenic))){if(active||audio&&!audio.paused)stop(document.hidden||wanted===false||!volume());return;}
  // Do not retry a browser-blocked autoplay on every mutation.
  if(!blocked)start();
 }
 button.onclick=()=>{wanted=!active;try{sessionStorage.setItem("dolphintouch-map-music",wanted?"yes":"no")}catch{};if(wanted){blocked=false;start()}else stop()};
 const observer=new MutationObserver(sync);observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:["open","hidden","aria-pressed"]});
 if(preview&&q("overlayTitle"))observer.observe(q("overlayTitle"),{childList:true,characterData:true,subtree:true});
 document.addEventListener("visibilitychange",sync);q("field-volume")?.addEventListener("input",()=>{if(active)ramp(volume(),.15);sync()});window.addEventListener("pagehide",()=>stop(true));
 sync();
}
document.addEventListener("DOMContentLoaded",mount,{once:true});
})();
