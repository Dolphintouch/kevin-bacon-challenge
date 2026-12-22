(() => {
"use strict";
const q=id=>document.getElementById(id),dlg=q("mythical-studio"),cv=q("myth-paint-paper");
if(!dlg||!cv)return;
const output=cv.getContext("2d"),mask=document.createElement("canvas"),ink=document.createElement("canvas");
const stencil=mask.getContext("2d"),pigment=ink.getContext("2d");
const next=q("myth-paint-next"),finish=q("myth-paint-save"),again=q("myth-paint-again"),status=q("myth-paint-status");
let session=null,epoch=0,frame=0;
const motion=matchMedia("(prefers-reduced-motion: reduce)");
const order=[4,1,3,5,7,0,2,6,8];
next.textContent="Paint this sighting";
finish.textContent="Retry saving watercolor";
again.textContent="Replay the brush";
const instruction=dlg.querySelector(".myth-paint-instruction");
if(instruction)instruction.textContent="Watch the brush gently reveal your watercolor. It saves beside the sighting automatically.";
function render(){
 const s=session;if(!s?.img)return;
 const w=cv.width,h=cv.height;
 output.clearRect(0,0,w,h);
 output.drawImage(s.paper,0,0);
 if(s.complete){output.drawImage(s.img,0,0,w,h);return;}
 pigment.clearRect(0,0,w,h);pigment.globalCompositeOperation="source-over";
 pigment.drawImage(s.img,0,0,w,h);
 pigment.globalCompositeOperation="destination-in";pigment.drawImage(mask,0,0);
 pigment.globalCompositeOperation="source-over";output.drawImage(ink,0,0);
}
function say(){
 const s=session;if(!s?.img)return;
 next.hidden=s.complete||s.painting;finish.hidden=!s.complete||s.saved||!s.saveError;again.hidden=!s.complete;
 cv.toggleAttribute("data-finished",s.complete);
 cv.toggleAttribute("data-painting",s.painting);
 cv.style.touchAction="manipulation";cv.style.cursor="default";
 status.textContent=s.painting?"The colour is gently spreading across the paper…":s.complete?(s.saved?"Saved beside this sighting.":s.saveError||"The watercolor is ready."):"Tap once to watch your watercolor appear.";
}
function dab(x,y,radius){
 const g=stencil.createRadialGradient(x,y,0,x,y,radius);
 g.addColorStop(0,"#000");g.addColorStop(.66,"#000");g.addColorStop(.86,"#000a");g.addColorStop(1,"#0000");
 stencil.fillStyle=g;stencil.fillRect(x-radius,y-radius,radius*2,radius*2);
}
function showSection(i,progress=1){
 const w=cv.width,h=cv.height,x=(i%3+.5)*w/3,y=(Math.floor(i/3)+.5)*h/3;
 dab(x,y,Math.max(1,Math.hypot(w/3,h/3)*.76*progress));
}
function savePainting(s){
 if(!s.saved){
  try{
   const error=s.save();
   if(error)s.saveError=error;else{s.saved=true;s.saveError=null;}
  }catch{s.saveError="The watercolor couldn’t save. You can retry without repainting.";}
 }
 say();
}
function finishPainting(s){
 if(session!==s||!dlg.open)return;
 if(frame){cancelAnimationFrame(frame);frame=0;}
 s.complete=true;s.painting=false;
 render();savePainting(s);
}
function startPainting(){
 const s=session;if(!s?.img||s.painting||!dlg.open)return;
 stencil.clearRect(0,0,cv.width,cv.height);
 s.complete=false;s.painting=true;s.saveError=null;
 next.disabled=false;finish.disabled=false;
 say();render();
 if(motion.matches){finishPainting(s);return;}
 const duration=2700;
 let started=null;
 function animate(time){
  frame=0;
  if(session!==s||!dlg.open||!s.painting)return;
  if(started===null)started=time;
  const progress=Math.min(1,(time-started)/duration);
  if(progress>=1||motion.matches){finishPainting(s);return;}
  stencil.clearRect(0,0,cv.width,cv.height);
  // Soft overlapping washes open in sequence, with a brief blend rather than hard sections.
  for(let n=0;n<order.length;n++){
   const t=Math.max(0,Math.min(1,progress*(order.length+1)-n));
   if(t>0)showSection(order[n],Math.sin(t*Math.PI/2));
  }
  render();
  frame=requestAnimationFrame(animate);
 }
 frame=requestAnimationFrame(animate);
}
next.addEventListener("click",startPainting);
finish.addEventListener("click",()=>{const s=session;if(s?.complete&&!s.saved)savePainting(s);});
again.addEventListener("click",startPainting);
q("myth-paint-close").addEventListener("click",()=>dlg.close());
dlg.addEventListener("close",()=>{
 const old=session;session=null;epoch++;
 if(frame){cancelAnimationFrame(frame);frame=0;}
 old?.back?.();
});
window.MythicalWatercolor={open({name,src,saved,save,back}){
 if(dlg.open)return;
 const generation=++epoch,s={img:null,complete:false,painting:false,saveError:null,saved,save,back};
 session=s;next.hidden=false;next.disabled=true;finish.hidden=true;again.hidden=true;
 cv.hidden=true;cv.removeAttribute("data-finished");
 q("myth-paint-title").textContent=name+" · Watercolor";
 cv.setAttribute("aria-label","Watercolor of "+name);
 status.textContent="Laying out the watercolor paper…";
 dlg.showModal();q("myth-paint-close").focus({preventScroll:true});
 if(!output||!stencil||!pigment){status.textContent="This browser couldn’t open the watercolor studio.";return;}
 const image=new Image();
 image.onload=()=>{
  if(session!==s||generation!==epoch||!dlg.open)return;
  const ratio=image.naturalWidth/image.naturalHeight;
  cv.width=mask.width=ink.width=720;cv.height=mask.height=ink.height=Math.round(720/Math.max(.67,Math.min(1.95,ratio)));
  cv.style.setProperty("--paper-ratio",String(cv.width/cv.height));
  const paper=document.createElement("canvas");paper.width=cv.width;paper.height=cv.height;
  const guide=paper.getContext("2d");
  guide.fillStyle="#f3e8d1";guide.fillRect(0,0,paper.width,paper.height);
  guide.globalAlpha=.26;guide.filter="grayscale(1)";guide.drawImage(image,0,0,paper.width,paper.height);
  s.img=image;s.paper=paper;s.complete=saved;
  cv.hidden=false;next.disabled=false;finish.disabled=false;say();render();
  if(!saved)startPainting();
 };
 image.onerror=()=>{if(session===s)status.textContent="The watercolor couldn’t load. Close it and try again.";};
 image.src=src;
}};
})();
