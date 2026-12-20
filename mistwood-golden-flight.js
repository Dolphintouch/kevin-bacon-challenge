(() => {
"use strict";
const dayEnd="mistwood-balloon-sunset.webp", golden="mistwood-balloon-golden.webp";
const goldenAlt="From the balloon basket, wild geese lift above wide golden ripples on a Lake District tarn at sunset.";
const stillAlt="A rose-gold sunset over mountains and a winding tarn, seen from inside a wicker balloon basket.";
const title="Above Moonrise Ridge · Sunset";
const ns="http://www.w3.org/2000/svg";
let teardown=()=>{};
function make(tag,attrs={},parent,svg=false){
 const n=svg?document.createElementNS(ns,tag):document.createElement(tag);
 for(const [key,value] of Object.entries(attrs))n.setAttribute(key,value);
 parent?.append(n);
 return n;
}
function effects(stage){
 const fx=make("div",{class:"golden-flight-fx","aria-hidden":"true"},stage);
 const svg=make("svg",{viewBox:"0 0 1000 667",preserveAspectRatio:"none",focusable:"false"},fx,true);
 const shadow=make("g",{class:"golden-shadow"},svg,true);
 make("path",{d:"M-45 -5C-38 -30 12 -39 36 -20C50 -7 31 13 15 18L9 27L-1 29L-6 24L-8 20C-32 20 -51 13 -45 -5Z"},shadow,true);
 const rings=make("g",{class:"golden-rings"},svg,true);
 for(const [i,c] of [[0,0],[1,1],[2,2],[3,3]]){
  const ripple=make("ellipse",{cx:536+i*10,cy:345-i*5,rx:33+i*6,ry:6+i*1.5},rings,true);
  ripple.style.setProperty("--step",c);
 }
 const flock=make("g",{class:"golden-flock"},svg,true);
 for(const [i,[x,y,s]] of [[0,[0,0,.95]],[1,[31,-9,.81]],[2,[-26,4,1.1]],[3,[-51,15,.86]],[4,[47,2,.7]],[5,[9,10,.89]],[6,[-30,19,.69]],[7,[-8,20,.72]]]){
  const goose=make("g",{transform:`translate(${x} ${y}) scale(${s})`},flock,true);
  const wings=make("path",{class:"golden-wings",d:"M0 0 Q-3 -2 -11 -8 Q-10 -2 -6 2L-1 3 Q1 4 10 11 Q9 5 5 1Z"},goose,true);
  wings.style.setProperty("--wing",i);
  make("path",{d:"M-10 4 Q-6 2 -3 0 Q0 -2 8 -2L15 -4L17 -3L14 -1L7 1Q4 4-3 5Z"},goose,true);
 }
 make("i",{class:"golden-mist golden-mist-near"},fx);
 make("i",{class:"golden-mist golden-mist-far"},fx);
 return fx;
}
function install(stage,markers,scene){
 teardown();
 if(scene!=="balloon-sunset")return;
 const photo=stage.querySelector("#picture"), label=document.getElementById("fallsPlace");
 const motion=matchMedia("(prefers-reduced-motion: reduce)");
 const note=make("span",{class:"golden-flight-message",role:"status"},markers);
 const watch=make("button",{type:"button",class:"golden-flight-watch","data-trail-tone":"read"},null);
 watch.textContent="Watch the lake turn to gold";markers.prepend(watch);
 const preload=new Image();preload.src=golden;
 let disposed=false, active=false, launchTimer, finishTimer, layer;
 function say(text){note.textContent=text}
 function showStill(){
  if(disposed)return;
  active=false;layer?.remove();layer=null;
  const available=preload.complete&&preload.naturalWidth;
  if(available){
   photo.src=golden;photo.alt=goldenAlt;
   label.textContent="The Lake Turns to Gold";
   if(!motion.matches)photo.animate?.([{filter:"brightness(.91)"},{filter:"brightness(1)"}],{duration:450,easing:"ease-out"});
   say("The geese lift from the tarn, leaving gold ripples. Take a photo to keep this view.");
  }else{
   say("The lake catches the last light. Your trail camera can still save the sunset.");
  }
  watch.textContent="Watch the golden lake again";watch.removeAttribute("aria-disabled");
 }
 function run(){
  if(disposed||active)return;
  clearTimeout(launchTimer);
  active=true;watch.setAttribute("aria-disabled","true");
  photo.src=dayEnd;photo.alt=stillAlt;label.textContent=title;
  if(motion.matches){showStill();return;}
  say("The balloon slips through a ribbon of mist.");
  layer=effects(stage);
  finishTimer=setTimeout(showStill,7160);
 }
 watch.addEventListener("click",run);
 function changed(){
  if(active&&motion.matches){clearTimeout(finishTimer);showStill();}
 }
 motion.addEventListener?.("change",changed);
 if(motion.matches){
  if(preload.complete)run();else preload.addEventListener("load",run,{once:true});
 }else launchTimer=setTimeout(run,1350);
 teardown=()=>{
  disposed=true;clearTimeout(launchTimer);clearTimeout(finishTimer);
  preload.removeEventListener("load",run);motion.removeEventListener?.("change",changed);
  layer?.remove();watch.remove();note.remove();teardown=()=>{};
 };
}
window.MistwoodGoldenFlight={install,reset:()=>teardown()};
})();
