(() => {
"use strict";
const art="mistwood-balloon-pigeon.webp";
const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
function node(tag,cls,text){
 const n=document.createElement(tag);
 if(cls)n.className=cls;
 if(text)n.textContent=text;
 return n;
}
function button(label,run,cls){
 const b=node("button",cls,label);b.type="button";b.addEventListener("click",run);return b;
}
window.MistwoodBalloon=({stage,spots,markers,slot,player,soundAllowed})=>{
 const key=slot+":balloon-pigeon-log";
 let mounted=[],timer,paperSound,memory,returnTarget,sendOff;
 let flightAnimations=[],flightSound,launchContext,lastBoard;
 function armLaunch(destination){
  if(destination!=="balloon-day"&&destination!=="balloon-sunset")return;
  lastBoard={destination,when:Date.now()};
  if(!soundAllowed())return;
  try{
   const Context=window.AudioContext||window.webkitAudioContext;
   if(!Context)return;
   launchContext ||= new Context();
   if(launchContext.state!=="running")launchContext.resume().catch(()=>{});
  }catch{}
 }
 function stopFlightSound(){
  if(!flightSound)return;
  try{flightSound.source.stop()}catch{}
  flightSound.master.disconnect();
  flightSound=null;
 }
 function playLiftoff(){
  const ctx=launchContext;
  if(!soundAllowed()||!ctx||ctx.state==="closed")return;
  try{
   const seconds=4.15, buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*seconds),ctx.sampleRate);
   const samples=buffer.getChannelData(0);
   let rumble=0;
   for(let i=0;i<samples.length;i++){
    const noise=Math.random()*2-1;
    rumble=.86*rumble+.14*noise;
    const t=i/ctx.sampleRate;
    samples[i]=(.55*noise+.78*rumble)*(.86+.09*Math.sin(t*43)+.05*Math.sin(t*91));
   }
   const source=ctx.createBufferSource(), master=ctx.createGain();
   const burner=ctx.createBiquadFilter(), wind=ctx.createBiquadFilter();
   const jetLevel=ctx.createGain(), windLevel=ctx.createGain();
   source.buffer=buffer;
   burner.type="lowpass";burner.frequency.value=1280;burner.Q.value=.32;
   wind.type="bandpass";wind.frequency.value=490;wind.Q.value=.32;
   source.connect(burner).connect(jetLevel).connect(master);
   source.connect(wind).connect(windLevel).connect(master);
   master.gain.value=.68;master.connect(ctx.destination);
   const now=ctx.currentTime+.015;
   for(const [t,v] of [[0,0],[.13,.66],[.25,.76],[.66,.74],[.86,.48],[1.02,.01],[1.23,.55],[1.61,.49],[1.81,.15],[2.03,0]])
    jetLevel.gain.linearRampToValueAtTime(v,now+t);
   for(const [t,v] of [[0,0],[.52,.015],[1.5,.13],[2.18,.20],[3.1,.12],[4.12,0]])
    windLevel.gain.linearRampToValueAtTime(v,now+t);
   flightSound={source,master};
   source.onended=()=>{if(flightSound?.source===source){master.disconnect();flightSound=null}};
   source.start(now);
  }catch{stopFlightSound()}
 }
 function animateLiftoff(){
  if(reduced())return;
  const view=stage.querySelector("#picture");
  const flare=node("i","mistwood-balloon-burner-light");
  flare.setAttribute("aria-hidden","true");
  flare.style.cssText="position:absolute;inset:0;pointer-events:none;z-index:1;background:radial-gradient(ellipse at 53% 0%,#ffd28388 0%,#e8913928 34%,transparent 69%);opacity:0";
  stage.append(flare);mounted.push(flare);
  flightAnimations=[
   flare.animate?.([{opacity:0},{opacity:.8,offset:.09},{opacity:.53,offset:.23},{opacity:0,offset:.46},{opacity:.58,offset:.61},{opacity:0}],{duration:2040}),
   view?.animate?.([
    {transform:"translate(0,-3.2%) rotate(-.55deg) scale(1.105)"},
    {transform:"translate(-.28%,-3.25%) rotate(-.68deg) scale(1.105)",offset:.14},
    {transform:"translate(.65%,-1%) rotate(.6deg) scale(1.10)",offset:.37},
    {transform:"translate(-.55%,1.9%) rotate(-.65deg) scale(1.085)",offset:.67},
    {transform:"translate(0,0) rotate(0) scale(1.04)"}
   ],{duration:3200,easing:"ease-in-out",fill:"forwards"})
  ].filter(Boolean);
  const lift=flightAnimations[1];
  if(lift&&view)lift.onfinish=()=>{
   lift.cancel();
   const sway=view.animate?.([
    {transform:"translate(0,0) rotate(0) scale(1.04)",easing:"ease-in-out"},
    {transform:"translate(.3%,-.24%) rotate(.42deg) scale(1.04)",easing:"ease-in-out"},
    {transform:"translate(0,0) rotate(0) scale(1.04)",easing:"ease-in-out"},
    {transform:"translate(-.32%,.18%) rotate(-.38deg) scale(1.04)",easing:"ease-in-out"},
    {transform:"translate(0,0) rotate(0) scale(1.04)"}
   ],{duration:8600,iterations:Infinity});
   if(sway)flightAnimations.push(sway);
  };
 }
 const motion=matchMedia("(prefers-reduced-motion: reduce)");
 motion.addEventListener?.("change",()=>{if(motion.matches)stopFlightMotion()});
 function stopFlightMotion(){for(const a of flightAnimations)a.cancel();flightAnimations=[]}

 window.MistwoodBalloon.readLocalAirMail=expected=>expected===key?record():null;
 const log=node("dialog","mistwood-pigeon-log");
 const title=node("h2",null,"The pigeon’s log sheet");
 title.id="mistwood-pigeon-title";log.setAttribute("aria-labelledby",title.id);
 const story=node("p",null,"The pigeon holds still while you slip a tiny scroll from its leg band.");
 const paper=node("div","mistwood-pigeon-paper");
 const line=node("p","mistwood-pigeon-signature");
 const notice=node("p","mistwood-pigeon-notice");notice.setAttribute("role","status");
 const close=button("Back to the basket",()=>log.close());close.autofocus=true;
 const sign=button(player?"Sign as "+player:"Sign the pigeon’s log",()=>{
  if(record())return;
  memory={name:player||"Guest explorer",date:new Date().toISOString()};
  let saved=true;
  try{localStorage.setItem(key,JSON.stringify(memory))}catch{saved=false}
  renderLog();
  notice.textContent=saved?"Signed! Watch the pigeon carry it away when you return to the basket.":"Signed for this visit. This browser couldn’t save the entry.";
  document.dispatchEvent(new Event("moonrise-airmail-earned"));
  close.focus();
 });
 const controls=node("div","mistwood-pigeon-actions");
 paper.append(node("strong",null,"Moonrise Ridge · Air Mail"),line);
 controls.append(close,sign);log.append(title,story,paper,notice,controls);document.body.append(log);
 function record(){
  if(memory)return memory;
  try{const entry=JSON.parse(localStorage.getItem(key));if(typeof entry?.name==="string"&&typeof entry.date==="string")return entry}catch{}
 }
 function renderLog(){
  const entry=record(),when=entry?new Date(entry.date):null;
  line.textContent=entry?"Signed by "+entry.name+(Number.isFinite(when?.valueOf())?" · "+when.toLocaleDateString():""):"One little signature, carried across the fells.";
  sign.hidden=!!entry;
 }
 log.addEventListener("close",()=>{
  hush();
  if(returnTarget?.isConnected){
   if(record())sendOff?.();
   else returnTarget.focus({preventScroll:true});
  }
  returnTarget=null;
 });
 function hush(){if(paperSound){paperSound.pause();paperSound=null}}
 function openLog(event){
  if(log.open)return;
  returnTarget=event.currentTarget;
  notice.textContent="";renderLog();log.showModal();
  if(soundAllowed()){
   hush();
   paperSound=new Audio("gear-book-paper.wav");paperSound.volume=.4;paperSound.play().catch(()=>{});
  }
 }
 function reset(){
  clearTimeout(timer);
  stopFlightMotion();stopFlightSound();
  returnTarget=null;sendOff=null;
  for(const n of mounted)n.remove();
  mounted=[];
  if(log.open)log.close();
  hush();
 }
 function install(scene){
  reset();
  if(scene!=="balloon-day"&&scene!=="balloon-sunset")return;
  const boarded=lastBoard?.destination===scene&&Date.now()-lastBoard.when<5000;
  lastBoard=null;
  if(boarded){animateLiftoff();playLiftoff();}
  if(scene!=="balloon-day")return;
  const pigeon=node("img","mistwood-balloon-pigeon");
  pigeon.src=art;pigeon.alt="A grey carrier pigeon with a little parchment roll on its leg";pigeon.draggable=false;
  const pin=button("✧",openLog,"hotspot mistwood-balloon-pigeon-pin");
  pin.style.setProperty("--x","91%");pin.style.setProperty("--y","68%");
  const label="Unroll the pigeon’s log sheet";
  pin.setAttribute("aria-label",label);pin.title=label;
  const read=button(label,openLog,"mistwood-balloon-read");read.dataset.trailTone="read";
  const live=node("span","mistwood-balloon-live");live.setAttribute("role","status");
  pin.hidden=read.hidden=true;
  stage.append(pigeon);spots.append(pin);markers.prepend(read);markers.append(live);
  mounted.push(pigeon,pin,read,live);
  sendOff=()=>{
   if(!pigeon.isConnected||pigeon.classList.contains("has-left"))return;
   clearTimeout(timer);
   pigeon.classList.add("has-left","mistwood-pigeon-departing");
   pin.hidden=read.hidden=true;
   const land=Array.from(markers.querySelectorAll("button")).find(b=>b.textContent==="Land at the mooring");
   land?.focus({preventScroll:true});
   live.textContent="The pigeon flies away with your scroll. Your Moonrise Air Mail postcard is in the scrapbook.";
   if(reduced())pigeon.remove();else timer=setTimeout(()=>pigeon.remove(),1550);
  };
  const reveal=()=>{
   pin.hidden=read.hidden=false;
   live.textContent="A pigeon lands on the basket. There’s a tiny paper roll on its leg.";
  };
  if(reduced())reveal();else timer=setTimeout(reveal,2550);
 }
 return {install,reset,armLaunch,toggleSound:()=>{if(!soundAllowed()){hush();stopFlightSound()}}};
};
})();
