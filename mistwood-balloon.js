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
  returnTarget=null;sendOff=null;
  for(const n of mounted)n.remove();
  mounted=[];
  if(log.open)log.close();
  hush();
 }
 function install(scene){
  reset();
  if(scene!=="balloon-day"&&scene!=="balloon-sunset")return;
  if(!reduced())stage.querySelector("#picture")?.animate?.([
   {transform:"translateY(-4%) scale(1.10)"},{transform:"translateY(0) scale(1)"}
  ],{duration:1250,easing:"cubic-bezier(.15,.5,.3,1)"});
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
 return {install,reset,toggleSound:()=>{if(!soundAllowed())hush()}};
};
})();
