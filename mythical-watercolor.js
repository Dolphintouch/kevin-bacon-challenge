(() => {
"use strict";
const q=id=>document.getElementById(id),dlg=q("mythical-studio"),cv=q("myth-paint-paper");
if(!dlg||!cv)return;
const output=cv.getContext("2d"),mask=document.createElement("canvas"),ink=document.createElement("canvas");
const stencil=mask.getContext("2d"),pigment=ink.getContext("2d");
const next=q("myth-paint-next"),finish=q("myth-paint-save"),again=q("myth-paint-again"),status=q("myth-paint-status");
let session=null,epoch=0,frame=0;
const zones=9;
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
function requestRender(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;render();});}
function say(){
 const s=session;if(!s?.img)return;
 const painted=s.cells.size;
 next.hidden=s.complete;finish.hidden=!s.complete||s.saved;again.hidden=!s.complete||!s.saved;
 cv.toggleAttribute("data-finished",s.complete);
 status.textContent=s.complete?(s.saved?"Saved beside this sighting.":"The watercolor is ready. Keep it in your journal."):`${painted} of ${zones} areas painted`;
}
function resetPaper(){
 const s=session;if(!s?.img)return;
 stencil.clearRect(0,0,cv.width,cv.height);
 s.cells.clear();s.complete=false;s.pointer=null;
 next.disabled=false;finish.disabled=false;
 say();render();
}
function dab(x,y,radius){
 const g=stencil.createRadialGradient(x,y,0,x,y,radius);
 g.addColorStop(0,"#000");g.addColorStop(.66,"#000");g.addColorStop(.86,"#000a");g.addColorStop(1,"#0000");
 stencil.fillStyle=g;stencil.fillRect(x-radius,y-radius,radius*2,radius*2);
}
function section(i){
 const s=session;if(!s?.img||s.complete||s.cells.has(i))return;
 const w=cv.width,h=cv.height,x=(i%3+.5)*w/3,y=(Math.floor(i/3)+.5)*h/3;
 dab(x,y,Math.hypot(w/3,h/3)*.69);
 s.cells.add(i);
 s.complete=s.cells.size===zones;
 say();requestRender();
}
function stroke(e){
 const s=session;if(!s?.img||s.complete)return;
 const box=cv.getBoundingClientRect();
 if(!box.width||!box.height)return;
 const u=Math.max(0,Math.min(.999,(e.clientX-box.left)/box.width)),v=Math.max(0,Math.min(.999,(e.clientY-box.top)/box.height));
 const x=u*cv.width,y=v*cv.height;
 const from=s.previous||{x,y};
 const dx=x-from.x,dy=y-from.y,n=Math.min(26,Math.max(1,Math.ceil(Math.hypot(dx,dy)/24)));
 for(let k=1;k<=n&&!s.complete;k++){
  const bx=from.x+dx*k/n,by=from.y+dy*k/n;
  section(Math.min(2,Math.max(0,Math.floor(by/cv.height*3)))*3+Math.min(2,Math.max(0,Math.floor(bx/cv.width*3))));
  if(!s.complete)dab(bx,by,Math.min(cv.width,cv.height)*.15);
 }
 s.previous={x,y};requestRender();
}
cv.addEventListener("pointerdown",e=>{
 const s=session;if(!s?.img||s.complete||s.pointer!=null||e.button!==0)return;
 s.pointer=e.pointerId;s.previous=null;cv.setPointerCapture(e.pointerId);stroke(e);
});
cv.addEventListener("pointermove",e=>{if(session?.pointer===e.pointerId)stroke(e);});
for(const name of ["pointerup","pointercancel","lostpointercapture"])cv.addEventListener(name,e=>{
 if(session?.pointer===e.pointerId){session.pointer=null;session.previous=null;}
});
next.addEventListener("click",()=>{
 const s=session;if(!s?.img||s.complete)return;
 const order=[4,1,3,5,7,0,2,6,8],id=order.find(i=>!s.cells.has(i));
 if(id!==undefined)section(id);
 if(s.complete)finish.hidden?again.focus({preventScroll:true}):finish.focus({preventScroll:true});
});
finish.addEventListener("click",()=>{
 const s=session;if(!s?.complete||s.saved)return;
 const error=s.save();
 if(error){status.textContent=error;return;}
 s.saved=true;say();again.focus({preventScroll:true});
});
again.addEventListener("click",()=>{resetPaper();next.focus({preventScroll:true});});
q("myth-paint-close").addEventListener("click",()=>dlg.close());
dlg.addEventListener("close",()=>{
 const old=session;session=null;epoch++;
 if(frame){cancelAnimationFrame(frame);frame=0;}
 old?.back?.();
});
window.MythicalWatercolor={open({name,src,saved,save,back}){
 if(dlg.open)return;
 const generation=++epoch,s={img:null,cells:new Set(),complete:false,pointer:null,saved,save,back};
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
  if(saved)for(let i=0;i<zones;i++)s.cells.add(i);
  cv.hidden=false;next.disabled=false;finish.disabled=false;say();render();
 };
 image.onerror=()=>{if(session===s)status.textContent="The watercolor couldn’t load. Close it and try again.";};
 image.src=src;
}};
})();
