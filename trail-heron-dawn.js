/* A replayable, optional first-light moment. No nature, cache or save mutations. */
(() => {
"use strict";
const backdrop="us-heron-first-light-backdrop.webp",sprite="us-heron-first-light-heron.webp",print="us-heron-first-light-print.webp";
const description="A painted great blue heron wades through dawn-pink water beside the cypresses at Cypress Bend.";
const make=(tag,cls)=>{const e=document.createElement(tag);if(cls)e.className=cls;return e;};
const picture=(file,cls)=>{const e=make("img",cls);e.alt="";e.draggable=false;e.src=file;return e;};
let current;
function photo(){
 if(!current?.ready||!current.panel.isConnected||current.panel.closest("[hidden]"))return null;
 return {file:print,caption:"First Light at Cypress Bend",alt:description};
}
function draw({stage,spots,markers,action,active}){
 current=null;
 if(!active||!stage||!spots||!markers||typeof action!=="function")return;
 const pane=make("div","trail-heron-dawn");pane.setAttribute("aria-hidden","true");spots.prepend(pane);
 const image=picture(backdrop,"trail-dawn-painted"),bird=picture(sprite,"trail-dawn-bird"),wash=make("span","trail-dawn-ripples");
 pane.append(image,wash,bird);
 const state={panel:pane,ready:false,epoch:0};current=state;
 const status=make("p","trail-dawn-status");status.setAttribute("role","status");status.hidden=true;
 const load=(im)=>im.complete?(im.naturalWidth?Promise.resolve():Promise.reject()):new Promise((ok,fail)=>{
  im.addEventListener("load",ok,{once:true});im.addEventListener("error",fail,{once:true});
 });
 const run=()=>{
  const epoch=++state.epoch;state.ready=false;pane.classList.remove("dawn-awake");
  status.hidden=false;status.textContent="Look where the moonlight lies on the water…";
  const p=picture(print,""); 
  Promise.all([load(image),load(bird),load(p)]).then(()=>{
   if(current!==state||state.epoch!==epoch||!pane.isConnected)return;
   const finish=()=>{
    if(current!==state||state.epoch!==epoch||!pane.isConnected)return;state.ready=true;
    status.textContent="The water turns rose-pink as the great blue heron steps out from the reeds. You can take a photo now.";
    if(button)button.textContent="Watch first light again";
   };
   void pane.offsetWidth;pane.classList.add("dawn-awake");
   if(matchMedia("(prefers-reduced-motion: reduce)").matches)finish();else setTimeout(finish,4300);
   stage.scrollIntoView({block:"nearest"});
  }).catch(()=>{if(current===state&&state.epoch===epoch)status.textContent="The dawn painting couldn’t load. You can try again.";});
 };
 const button=action("Wait for first light at Cypress Bend","✦",run);
 markers.append(status);
}
window.TrailHeronDawn={draw,photo};
})();