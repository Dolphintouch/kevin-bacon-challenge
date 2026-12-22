(() => {
"use strict";
const el=(t,text,cls)=>{const e=document.createElement(t);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const button=(title,fn)=>{const b=el("button",title);b.type="button";b.onclick=fn;return b};
const narration=[
  "A hermit crab carries a sand-coloured shell. There’s an empty sea-green shell just ahead.",
  "It shuffles nearer, feeling round the rim with one claw.",
  "It leaves its own shell beside a stone and slips across to the sea-green one.",
  "The new shell fits, but it wobbles when the crab takes a few steps.",
  "Not quite right. The crab leaves the green shell and scoots back.",
  "It tucks itself into its old shell and settles. Sometimes your own little home is the best fit."
];
const durations=[1520,1840,1630,2100,1420];
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
let dialog,lens,world,caption,close,lower,play,next,photo,stage,opener,phase=0,clock=0;
function stop(){clearTimeout(clock);clock=0;world?.removeAttribute("data-running");}
function show(i){phase=i;world.dataset.phase=String(i);caption.textContent=narration[i];next.textContent=i===5?"Watch again":"Next moment";}
function run(i){
  stop();show(i);
  if(i===5){play.textContent="Watch again";return}
  world.setAttribute("data-running","");play.textContent="Pause";
  clock=setTimeout(()=>{if(dialog.open)run(i+1);else stop()},durations[i]);
}
function lowerGlass(){
  window.TrailMagnifier?.takeOut(undefined,false);
  dialog.setAttribute("data-lowered","");lower.hidden=true;play.hidden=reduced.matches;next.hidden=!reduced.matches;photo.hidden=false;
  if(reduced.matches){show(0);next.focus()}else{run(0);play.focus()}
}
function snap(){
  stop();play.textContent=phase===5?"Watch again":"Resume";
  const detail={phase,opener:photo,error:"The camera isn’t ready. Try again from this rock pool."};
  stage?.dispatchEvent(new CustomEvent("rockpool-camera-shutter",{detail}));
  if(detail.error)caption.textContent=detail.error;
}
function build(){
  if(dialog)return;
  dialog=el("dialog",null,"trail-rockpool-dialog");dialog.setAttribute("aria-labelledby","trail-rockpool-title");
  const head=el("header"),title=el("h2","A tiny world in the rock pool");title.id="trail-rockpool-title";
  close=button("Back to the pools",()=>dialog.close());head.append(title,close);
  const intro=el("p","The pool looks still. Lower your brass magnifying glass and see what’s moving in the shallows.","trail-rockpool-intro");
  lens=el("div",null,"trail-rockpool-lens");lens.setAttribute("aria-hidden","true");world=el("div",null,"trail-rockpool-world");world.dataset.phase="0";
  for(const [file,cls] of [["crab","crab"],["shell","shell trail-rockpool-original"],["shell-sea","shell trail-rockpool-new"]]){
    const img=el("img",null,"trail-rockpool-"+cls);img.alt="";img.src="trail-rockpool-"+file+".svg?v=painted-1";img.draggable=false;world.append(img);
  }
  lens.append(world);
  caption=el("p","A little shell nudges against a pebble.","trail-rockpool-caption");caption.setAttribute("role","status");caption.setAttribute("aria-atomic","true");
  const controls=el("div",null,"trail-rockpool-controls");
  lower=button("Lower the magnifying glass",lowerGlass);
  play=button("Watch again",()=>{if(clock){stop();play.textContent="Resume";return}run(phase===5?0:phase)});
  next=button("Next moment",()=>show(phase===5?0:phase+1));
  photo=button("Photograph the hermit crab",snap);
  controls.append(lower,play,next,photo);dialog.append(head,intro,lens,caption,controls);document.body.append(dialog);
  dialog.addEventListener("close",()=>{stop();if(opener?.isConnected)opener.focus({preventScroll:true});stage=null;opener=null;});
  reduced.addEventListener?.("change",()=>{if(!dialog.open||!dialog.hasAttribute("data-lowered"))return;stop();play.hidden=reduced.matches;next.hidden=!reduced.matches;play.textContent=phase===5?"Watch again":"Resume"});
}
function open(event,sourceStage){
  build();if(dialog.open)return;
  stage=sourceStage;opener=event?.currentTarget||document.activeElement;
  dialog.removeAttribute("data-lowered");show(0);caption.textContent="A little shell nudges against a pebble.";
  lower.hidden=false;play.hidden=next.hidden=photo.hidden=true;dialog.showModal();lower.focus({preventScroll:true});
}
function mount({stage,control,marker}){
  const label="Look closer at the little rock pool";
  const look=e=>open(e,stage);
  if(marker)marker(label,"search",39,87,look);
  control(label,false,look);
}
window.TrailRockpool={mount};
})();
