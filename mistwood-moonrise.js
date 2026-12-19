(() => {
"use strict";
const layerClass="mistwood-moonrise-layer";
const scenes=new WeakMap();
const div=cls=>{const n=document.createElement("div");n.className=cls;return n};
function install(stage,controls,active){
 if(!stage||!controls)return;
 scenes.get(stage)?.cancel();
 if(!active)return;
 const button=document.createElement("button");
 button.type="button";button.className="trail-moment-button";
 button.textContent="Watch the moonlit sky";button.dataset.trailTone="read";
 const live=document.createElement("span");live.className="trail-moment-live";live.setAttribute("role","status");
 controls.append(button,live);
 let timer,layer;
 const clean=()=>{clearTimeout(timer);layer?.remove();layer=null;};
 const finish=()=>{if(!layer?.isConnected)return;layer.dataset.revealed="true";button.textContent="Watch again";live.textContent="A shooting star crosses the sky, and its light flashes in the little pool."};
 scenes.set(stage,{cancel:()=>{clean();button.remove();live.remove();scenes.delete(stage)}});
 button.addEventListener("click",()=>{
  clean();
  layer=div(layerClass);layer.setAttribute("aria-hidden","true");
  const mist=div("moonrise-mist"),meteor=div("moonrise-meteor"),reflection=div("moonrise-reflection");
  layer.append(mist,meteor,reflection);
  stage.append(layer);
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  live.textContent=reduced?"":"Moonlight brightens the mist.";
  if(reduced){layer.dataset.still="true";finish();}
  else{button.textContent="Restart the sky watch";timer=setTimeout(finish,3200);}
 });
}
window.MistwoodMoonrise={install};
})();
