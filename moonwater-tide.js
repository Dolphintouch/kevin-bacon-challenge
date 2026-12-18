
(() => {
"use strict";
// Procedural swash in the coordinate system of the painted 3:2 shoreline.
// No audio or timers outside this brief one-shot reveal.
const ns="http://www.w3.org/2000/svg", active=new WeakMap();
const coast=[[-18,395],[9,382],[35,370],[62,358],[92,352],[123,336],[154,326],[184,319],[211,310],[247,304],[275,296],[309,291],[337,286],[365,279],[388,271],[397,265],[384,257],[361,251],[352,245],[370,236],[387,229],[407,219],[420,211],[425,205],[420,200],[399,195],[380,190]];
const curve=(points,start=true)=>{
 let d=(start?"M":"L")+points[0][0].toFixed(1)+","+points[0][1].toFixed(1);
 for(let i=1;i<points.length-1;i++){const p=points[i],q=points[i+1];d+=" Q"+p[0].toFixed(1)+","+p[1].toFixed(1)+" "+((p[0]+q[0])/2).toFixed(1)+","+((p[1]+q[1])/2).toFixed(1);}
 const p=points.at(-1);return d+" L"+p[0].toFixed(1)+","+p[1].toFixed(1);
};
function svgNode(tag,attrs={}){
 const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));return e;
}
const stops=(id,values,attrs={})=>{
 const gradient=svgNode("linearGradient",{id,...attrs});for(const [offset,color,opacity] of values)gradient.append(svgNode("stop",{offset,"stop-color":color,"stop-opacity":opacity}));return gradient;
};
let serial=0;
function make(stage){
 active.get(stage)?.();
 const id="tide-"+(++serial);
 const scene=svgNode("svg",{viewBox:"0 0 750 500",preserveAspectRatio:"none","aria-hidden":"true",focusable:"false",class:"moonwater-tide"});
 Object.assign(scene.style,{position:"absolute",inset:"0",width:"100%",height:"100%",overflow:"hidden",pointerEvents:"none",zIndex:"1"});
 const defs=svgNode("defs");
 const sand=stops(id+"-sand",[[0,"#4d495c",.39],[.27,"#656078",.51],[.58,"#786678",.37],[.86,"#6b5f70",.32],[1,"#584959",.09]],{x1:"10%",y1:"70%",x2:"79%",y2:"32%"});
 const flood=stops(id+"-sea",[[0,"#8faec6",.39],[.52,"#658ca8",.33],[1,"#d1c5d4",.08]],{x1:"2%",y1:"20%",x2:"80%",y2:"70%"});
 const foam=stops(id+"-foam",[[0,"#c0cee8",.78],[.42,"#fff0df",.94],[.75,"#d5dce2",.83],[1,"#e8e5e0",0]],{x1:"1%",x2:"100%"});
 const clip=svgNode("clipPath",{id:id+"-clip"}),shape=svgNode("path");clip.append(shape);
 defs.append(sand,flood,foam,clip);scene.append(defs);
 const wet=svgNode("path"),edgeShadow=svgNode("path",{fill:"none",stroke:"#536785","stroke-width":4,opacity:.17,"stroke-linecap":"round"});
 const edgeBody=svgNode("path",{fill:"none",stroke:"#d5dcea","stroke-width":2,opacity:.28,"stroke-linecap":"butt","stroke-dasharray":"5 8 1 7 12 6 4 16 2 7 9 4"});
 const edge=svgNode("path",{fill:"none",stroke:"url(#"+id+"-foam)","stroke-width":1.35,"stroke-linecap":"butt","stroke-linejoin":"round","stroke-dasharray":"12 4 3 8 17 3 3 9 1 6"});
 const traces=svgNode("g",{"clip-path":"url(#"+id+"-clip)"});
 const specks=[];
 for(let i=0;i<70;i++){
  const x=(i*77.93)%465,y=185+(i*i*41.81)%228;
  const e=svgNode("ellipse",{cx:x,cy:y,rx:i%8===0?3.4:1.1+(i%5)*.37,ry:.44+(i%4)*.17,fill:i%7===0?"#ece1cc":"#b9bfd3",opacity:.25+(i%4)*.07});
  traces.append(e);specks.push(e);
 }
 const shimmer=[];
 for(let i=0;i<11;i++){const y=207+i*14,x=173+Math.sin(i*1.84)*13,w=5+(i%5)*3;
  const e=svgNode("path",{d:"M"+x+","+y+" Q"+(x+w/2)+","+(y-1)+" "+(x+w)+","+y,stroke:"#fff1c8","stroke-width":i%3===0?1.5:1,"stroke-linecap":"round",opacity:.5});traces.append(e);shimmer.push(e);}
 scene.append(wet,traces,edgeShadow,edgeBody,edge);stage.append(scene);
 let frameId=0,live=true;
 const clear=()=>{if(!live)return;live=false;if(frameId)cancelAnimationFrame(frameId);scene.remove();if(active.get(stage)===clear)active.delete(stage);};
 active.set(stage,clear);
 function draw(delta,clock=0,isStill=false){
  if(!live)return;
  const pts=coast.map(([x,y],i)=>{
   const taper=Math.pow(Math.max(0,1-i/(coast.length-1)),.52),near=.88*taper+.12;
   const irregular=Math.sin(i*.92+clock*2.35)*.9+Math.sin(i*.53+clock*1.64)*1.08;
   const movement=delta*near+(isStill?0:irregular*taper*2.08);
   return [x+movement*.92,y+movement*.58];
  });
  const line=curve(pts),band=line+curve([...coast].reverse(),false)+" Z";
  shape.setAttribute("d",band);wet.setAttribute("d",band);wet.setAttribute("fill","url(#"+id+(delta<0?"-sand":"-sea")+")");
  wet.setAttribute("opacity",Math.min(1,Math.abs(delta)/12));
  for(const e of [edgeShadow,edgeBody,edge])e.setAttribute("d",line);
  edge.setAttribute("stroke-dashoffset",isStill?0:-(clock*5.3)%24);
  edgeBody.setAttribute("stroke-dashoffset",isStill?0:(clock*3.4)%30);
  edge.setAttribute("opacity",isStill?.22:.63+Math.sin(clock*1.4)*.15);
  edgeBody.setAttribute("opacity",isStill?.11:.23+Math.sin(clock*1.25)*.12);
  shimmer.forEach((n,i)=>n.setAttribute("opacity",isStill?.27:.24+Math.max(0,Math.sin(clock*3.3+i*.7))*.5));
  traces.setAttribute("opacity",delta<0?Math.min(.85,-delta/18):.38);
 }
 return {draw,clear,get live(){return live;},frame(id){frameId=id;}};
}
const points=[[0,0],[.13,17],[.31,-25],[.44,-13],[.57,10],[.74,-30],[.86,-24],[1,-51]];
function amplitude(progress){
 for(let i=1;i<points.length;i++){
  if(progress>points[i][0])continue;const [start,x]=points[i-1],[end,y]=points[i],u=(progress-start)/(end-start);
  return x+(y-x)*(u*u*(3-2*u));
 }
 return -51;
}
function settle({stage}={}){
 if(!stage)return ()=>{};
 const layer=make(stage);layer.draw(-51,0,true);return layer.clear;
}
function play({stage,onReveal}={}){
 if(!stage){onReveal?.();return ()=>{};}
 const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
 if(reduced||typeof requestAnimationFrame!=="function"){const cleanup=settle({stage});onReveal?.();return cleanup;}
 const layer=make(stage),duration=4750;
 let start;
 function step(ms){
  if(!layer.live)return;
  start??=ms;const elapsed=ms-start,p=Math.min(1,elapsed/duration);
  layer.draw(amplitude(p),elapsed/1000,p===1);
  if(p<1)layer.frame(requestAnimationFrame(step));else onReveal?.();
 }
 layer.draw(0,0);
 layer.frame(requestAnimationFrame(step));return layer.clear;
}
window.MoonwaterTide=Object.freeze({play,settle});
})();

