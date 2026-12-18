
"use strict";
window.installTrailMoment=function(stage,tools,spec,onReward){
 stage.querySelector(".trail-moment-layer")?.remove();
 if(!spec)return;
 const button=document.createElement("button");button.type="button";button.className="trail-moment-button";button.textContent=spec[0];button.setAttribute("aria-pressed","false");
 const live=document.createElement("span");live.className="trail-moment-live";live.setAttribute("role","status");tools.append(button,live);
 button.onclick=()=>{
  const old=stage.querySelector(".trail-moment-layer");
  if(old){old.remove();button.textContent=spec[0];button.setAttribute("aria-pressed","false");live.textContent="";return}
  const [label,kind,line,region]=spec, d=document.createElement("div");
  d.className="trail-moment-layer tm-"+kind;d.setAttribute("aria-hidden","true");d.style.setProperty("--tm-x",region[0]+"%");d.style.setProperty("--tm-y",region[1]+"%");
  if(kind==="constellation"){
   const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 200 95");svg.classList.add("tm-sky-trace");
   const points=[[13,61],[55,44],[91,18],[133,35],[173,13],[187,47],[145,72]];
   const path=document.createElementNS(svg.namespaceURI,"path");path.setAttribute("d","M"+points.map(p=>p.join(" ")).join("L"));path.setAttribute("pathLength","1");svg.append(path);
   for(const [x,y] of points){const star=document.createElementNS(svg.namespaceURI,"circle");star.setAttribute("cx",x);star.setAttribute("cy",y);star.setAttribute("r","2.2");svg.append(star);}
   d.append(svg);
  }else if(kind==="lanterns"){
   for(let i=0;i<4;i++){const b=document.createElement("span");b.className="tm-float-lantern";b.style.setProperty("--n",i);b.append(document.createElement("i"));d.append(b)}
  }else if(kind==="ripples"){
   for(let i=0;i<4;i++){const b=document.createElement("span");b.className="tm-water-ring";b.style.setProperty("--n",i);d.append(b)}
  }else{
   const dots=(kind==="fireflies"?20:kind==="mist"?15:12);
   for(let i=0;i<dots;i++){
    const b=document.createElement("span");b.className="tm-light";
    b.style.setProperty("--n",i);b.style.setProperty("--start-x",(i*29%93-46)/1.45+"%");b.style.setProperty("--start-y",(i*17%57-28)/1.55+"%");b.style.setProperty("--drift",((i*47%150)-74)+"px");d.append(b);
   }
  }
  stage.append(d);live.textContent=line;button.textContent="Back to quiet";button.setAttribute("aria-pressed","true");
  if(kind==="fireflies"&&onReward){const grant=()=>{if(d.isConnected&&onReward())live.textContent=line+" Firefly Lantern charm saved in your backpack."};if(matchMedia("(prefers-reduced-motion: reduce)").matches)grant();else setTimeout(grant,1800)}
 };
};
