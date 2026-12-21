/* Opening greetings and quiet idle motion for the illustrated shopkeepers. Original shop art remains the fallback. */
(() => {
"use strict";
const keepers={
 "pam-trail-guide.webp":{head:[735,306,166,120],greet:[-1,.2],eyes:[[692,327,18,18,"#725947","#33291f"],[795,310,16,17,"#715744","#33271f"]]},
 "pam-trail-guide-wattle.svg":{head:[735,306,166,120],greet:[-1,.2],eyes:[[692,327,18,18,"#725947","#33291f"],[795,310,16,17,"#715744","#33271f"]]},
 "crossroads-possum-shop.webp":{head:[735,306,166,120],paw:[844,567,54,49],greet:[-1,1],eyes:[[692,328,17,18,"#6f5848","#33291f"],[795,311,16,17,"#6c5548","#33271f"]]},
 "crossroads-pam-shop.webp":{head:[735,306,166,120],paw:[844,567,54,49],greet:[-1,1],eyes:[[692,328,17,18,"#6f5848","#33291f"],[795,311,16,17,"#6c5548","#33271f"]]},
 "mistwood-squirrel-shop.webp":{head:[800,357,122,119],paw:[848,502,46,38],greet:[1,.83],eyes:[[764,364,15,16,"#9b6137","#453021"],[843,351,14,16,"#a46b3c","#422a1d"]]},
 "mistwood-hazel-shop.webp":{head:[800,357,122,119],paw:[848,502,46,38],greet:[1,.83],eyes:[[764,364,15,16,"#9b6137","#453021"],[843,351,14,16,"#a46b3c","#422a1d"]]},
 "american-raccoon-shop.webp":{head:[722,315,171,119],paw:[781,542,56,49],greet:[1,1.07],eyes:[[680,309,18,18,"#58463e","#28201b"],[775,336,18,18,"#594438","#271d19"]]},
 "american-clover-shop.webp":{head:[722,315,171,119],paw:[781,542,56,49],greet:[1,1.07],eyes:[[680,309,18,18,"#58463e","#28201b"],[775,336,18,18,"#594438","#271d19"]]},
};
function mount(dialog,img){
 const key=img?.getAttribute("src")?.split("/").pop()?.split("?")[0], cfg=keepers[key];if(!cfg)return;
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
 const guide=img.hasAttribute("data-pam-portrait");
 const [cx,cy,rx,ry]=cfg.head;
 const x0=cx-rx,y0=cy-ry,w=rx*2,h=ry*2;
 let timer=0,raf=0,canvas,ctx,brush,basePixels,result;
 let paw=null,pawWasMoving=false,elapsed=0;
 const pulse=(time,at,duration)=>{
  const p=(time-at)/duration;
  return p<=0||p>=1?0:Math.sin(Math.PI*p)**2;
 };
 function makePatch([x,y,rx,ry]){
  const w=rx*2,h=ry*2,surface=document.createElement("canvas");
  surface.width=w;surface.height=h;
  const input=surface.getContext("2d",{willReadFrequently:true});if(!input)return null;
  input.drawImage(img,x-rx,y-ry,w,h,0,0,w,h);
  return {x:x-rx,y:y-ry,w,h,rx,ry,base:input.getImageData(0,0,w,h),frame:ctx.createImageData(w,h)};
 }
 function hide(){clearTimeout(timer);cancelAnimationFrame(raf);timer=raf=0;if(canvas)canvas.hidden=true;}
 function active(){return dialog.open&&!document.hidden&&!reduced.matches;}
 function setup(){
  if(canvas)return true;
  if(!img.complete||img.naturalWidth!==1200||img.naturalHeight!==800)return false;
  const overlay=document.createElement("canvas"), source=document.createElement("canvas");
  overlay.width=1200;overlay.height=800;source.width=w;source.height=h;
  const out=overlay.getContext("2d"), input=source.getContext("2d",{willReadFrequently:true});
  if(!out||!input)return false;
  canvas=overlay;ctx=out;brush=input;
  brush.drawImage(img,x0,y0,w,h,0,0,w,h);
  basePixels=brush.getImageData(0,0,w,h);result=ctx.createImageData(w,h);paw=cfg.paw?makePatch(cfg.paw):null;
  canvas.hidden=true;canvas.setAttribute("aria-hidden","true");
  Object.assign(canvas.style,{position:"absolute",inset:"0 auto auto 0",width:"100%",pointerEvents:"none"});
  img.after(canvas);
  const size=()=>{canvas.style.height=img.getBoundingClientRect().height+"px";const style=getComputedStyle(img);canvas.style.objectFit=style.objectFit;canvas.style.objectPosition=style.objectPosition;};
  const observer=new ResizeObserver(size);observer.observe(img);size();
  return true;
 }
 function eyelid(x,y,rx,ry,fur,line,phase){
  if(!phase)return;
  const lid=y+ry*(1.12*phase-1);
  const floor=y+ry*(1-.88*phase);
  brush.save();
  brush.beginPath();brush.ellipse(x,y,rx,ry,0,0,Math.PI*2);brush.clip();
  const fill=brush.createLinearGradient(x,y-ry,x,y+ry);
  fill.addColorStop(0,fur);fill.addColorStop(1,line);
  brush.globalAlpha=1;
  brush.fillStyle=fill;
  const upperMask=new Path2D();
  upperMask.moveTo(x-rx,y-ry-1);upperMask.lineTo(x+rx,y-ry-1);
  upperMask.lineTo(x+rx,lid);upperMask.quadraticCurveTo(x,lid+4*phase,x-rx,lid);upperMask.closePath();
  brush.save();brush.clip(upperMask);
  brush.fillRect(x-rx,y-ry,rx*2,ry*2);
  brush.globalAlpha=.78;
  brush.drawImage(img,x-rx,y-ry-10,rx*2,10,x-rx,y-ry,rx*2,Math.max(1,lid-y+ry+7));
  brush.restore();
  brush.save();
  brush.beginPath();brush.moveTo(x-rx,y+ry+1);brush.lineTo(x+rx,y+ry+1);
  brush.lineTo(x+rx,floor);brush.quadraticCurveTo(x,floor+4*phase,x-rx,floor);
  brush.closePath();brush.clip();
  brush.fillStyle=fur;brush.fillRect(x-rx,y-ry,rx*2,ry*2);
  brush.globalAlpha=.78;
  brush.drawImage(img,x-rx,y+ry+2,rx*2,10,x-rx,floor,rx*2,Math.max(1,y+ry-floor));
  brush.restore();
  brush.strokeStyle=line;brush.lineWidth=2*phase;
  brush.beginPath();brush.moveTo(x-rx,lid);brush.quadraticCurveTo(x,lid+4*phase,x+rx,lid);brush.stroke();
  brush.restore();
 }
 function warp(src,dx,dy,patch){
  const {w,h,rx,ry,x,y,frame}=patch;
  const data=src.data,out=frame.data;
  out.set(data);
  // Only the oval around the face changes; the scenery stays as painted.
  for(let y=1;y<h-1;y++){
   const ny=(y-ry)/ry;
   for(let x=1;x<w-1;x++){
    const nx=(x-rx)/rx,f=Math.max(0,1-nx*nx-ny*ny)**2;
    if(f<.006)continue;
    const sx=Math.min(w-1.01,Math.max(0,x-f*(dx-ny*.33*dx)));
    const sy=Math.min(h-1.01,Math.max(0,y-f*(dy+nx*.39*dx)));
    const ix=Math.floor(sx),iy=Math.floor(sy),u=sx-ix,v=sy-iy;
    const j=(w*y+x)*4,k=(w*iy+ix)*4,m=k+w*4;
    for(let c=0;c<3;c++)out[j+c]=((1-u)*data[k+c]+u*data[k+c+4])*(1-v)+((1-u)*data[m+c]+u*data[m+c+4])*v;
   }
  }
  ctx.putImageData(frame,x,y);
 }
 function render(time){
  const offset=(cx%19)*.059;
  const beat=(time+offset)%8.7;
  // Mostly quiet breathing, with a slightly bigger head tilt before the blink.
  const tilt=beat>4.6&&beat<7.5?Math.sin(Math.PI*(beat-4.6)/2.9)**2:0;
  const [side,strength]=cfg.greet;
  // One deliberate greeting per counter visit. A small anticipatory lift followed
  // by a nod and blink keeps it distinct from the quieter idle loop.
  const hello=pulse(time,.17,1.11), rise=pulse(time,.05,.43), settle=pulse(time,.91,.79);
  const lid=Math.max(pulse(time,.59,.32),pulse(beat,1.65,.3),pulse(beat,6.12,.31),pulse(beat,6.61,.25)*.82);
  let src=basePixels;
  if(lid>.005){
   brush.drawImage(img,x0,y0,w,h,0,0,w,h);
   brush.save();brush.translate(-x0,-y0);
   for(const eye of cfg.eyes)eyelid(...eye,lid);
   brush.restore();
   src=brush.getImageData(0,0,w,h);
  }
  const dx=2.95*Math.sin(time*1.95+offset)+1.05*Math.sin(time*.96+offset)+4.5*tilt;
  const dy=1.85*Math.sin(time*2.01+offset)+.74*Math.cos(time*3.18+offset)-1.9*tilt;
  const pawLift=pulse(time,.36,.92);
  if(!guide&&paw&&pawLift>.005){
   // Lift the visible paw a little without pulling it off the counter.
   warp(paw.base,3.5*pawLift+2.3*Math.sin(time*13)*pawLift,-8*pawLift,paw);
   pawWasMoving=true;
  }else if(pawWasMoving&&paw){
   ctx.clearRect(paw.x,paw.y,paw.w,paw.h);
   pawWasMoving=false;
  }
  warp(src,dx+side*9*strength*hello,dy+strength*(17*hello-4*rise-3*settle),{w,h,rx,ry,x:x0,y:y0,frame:result});
 }
 function play(){
  if(!active())return;
  if(!setup()){if(!img.complete)timer=setTimeout(play,175);return;}
  canvas.hidden=false;
  const resume=elapsed;
  let start=-1,last=-Infinity;
  function tick(now){
   if(!active()){hide();return;}
   if(start<0)start=now;
   if(now-last>=33){last=now;elapsed=resume+(now-start)/1000;render(elapsed);}
   raf=requestAnimationFrame(tick);
  }
  raf=requestAnimationFrame(tick);
 }
 function changed(){hide();if(active())timer=setTimeout(play,90);}
 new MutationObserver(()=>{elapsed=0;changed();}).observe(dialog,{attributes:true,attributeFilter:["open"]});
 reduced.addEventListener?.("change",changed);document.addEventListener("visibilitychange",changed);
 dialog.addEventListener("close",hide);changed();
}
window.TrailShopkeeperMotion=Object.freeze({mount});
})();


