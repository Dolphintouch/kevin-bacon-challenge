(() => {
"use strict";
const active=new WeakMap();
function install(stage,controls,enabled){
 active.get(stage)?.();
 if(!enabled)return;
 const b=document.createElement("button"),status=document.createElement("span");
 b.type="button";b.dataset.trailTone="read";b.textContent="Watch the moonlight on the pool";
 status.className="trail-moment-live";status.setAttribute("role","status");
 controls.append(b,status);
 let timer,layer;
 function clean(){clearTimeout(timer);layer?.remove();layer=null}
 active.set(stage,()=>{clean();b.remove();status.remove();active.delete(stage)});
 b.onclick=()=>{
  clean();
  layer=document.createElement("div");layer.className="mistwood-moonveil-light";layer.setAttribute("aria-hidden","true");
  for(let i=0;i<3;i++){const ring=document.createElement("span");ring.className="moonveil-ring";ring.style.setProperty("--i",i);layer.append(ring)}
  for(const [i,x,y] of [[0,48,56],[1,51,62],[2,62,57],[3,66,63]]){
   const light=document.createElement("span");light.className="moonveil-mote";light.style.setProperty("--i",i);light.style.setProperty("--x",x+"%");light.style.setProperty("--y",y+"%");layer.append(light);
  }
  const paused=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finish=()=>{b.textContent="Watch the pool again";status.textContent="Silver rings spread from the moon’s reflection. Four little lights hover above the water."};
  stage.append(layer);
  if(paused){layer.dataset.still="true";finish()}
  else{status.textContent="Moonlight gathers on the water.";timer=setTimeout(finish,2400)}
 };
}
window.MistwoodMoonveil={install};
})();
