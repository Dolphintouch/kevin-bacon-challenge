/* A brief, local illustrated shopkeeper motion. Original shop art remains the fallback. */
(() => {
"use strict";
const keepers={
 "crossroads-possum-shop.webp":{head:[735,306,166,120],eyes:[[692,328,17,18,"#6f5848","#33291f"],[795,311,16,17,"#6c5548","#33271f"]]},
 "mistwood-squirrel-shop.webp":{head:[800,357,122,119],eyes:[[764,364,15,16,"#9b6137","#453021"],[843,351,14,16,"#a46b3c","#422a1d"]]},
 "american-raccoon-shop.webp":{head:[722,315,171,119],eyes:[[680,309,18,18,"#58463e","#28201b"],[775,336,18,18,"#594438","#271d19"]]},
};
function mount(dialog,img){
 const key=img?.getAttribute("src")?.split("/").pop()?.split("?")[0], cfg=keepers[key];if(!cfg)return;
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
 let timer=0,raf=0,canvas,ctx,frame,brush,observer;
 function hide(){clearTimeout(timer);cancelAnimationFrame(raf);timer=raf=0;if(canvas)canvas.hidden=true;}
 function active(){return dialog.open&&!document.hidden&&!reduced.matches;}
 function setup(){
  if(canvas)return true;
  if(!img.complete||img.naturalWidth!==1200||img.naturalHeight!==800)return false;
  const overlay=document.createElement("canvas"), source=document.createElement("canvas");
  overlay.width=source.width=1200;overlay.height=source.height=800;
  const out=overlay.getContext("2d",{willReadFrequently:true}), input=source.getContext("2d",{willReadFrequently:true});
  if(!out||!input)return false;
  canvas=overlay;ctx=out;frame=source;brush=input;
  canvas.hidden=true;canvas.setAttribute("aria-hidden","true");
  Object.assign(canvas.style,{position:"absolute",inset:"0 auto auto 0",width:"100%",pointerEvents:"none"});
  img.after(canvas);
  const size=()=>{canvas.style.height=img.getBoundingClientRect().height+"px";const style=getComputedStyle(img);canvas.style.objectFit=style.objectFit;canvas.style.objectPosition=style.objectPosition;};
  observer=new ResizeObserver(size);observer.observe(img);size();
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
 function lean(amount){
  const [cx,cy,rx,ry]=cfg.head;
  const x0=Math.floor(cx-rx),y0=Math.floor(cy-ry),w=rx*2,h=ry*2;
  const src=brush.getImageData(x0,y0,w,h),result=ctx.createImageData(w,h);
  result.data.set(src.data);
  for(let y=1;y<h-1;y++){
   const ny=(y-ry)/ry;
   for(let x=2;x<w-2;x++){
    const nx=(x-rx)/rx, f=Math.max(0,1-nx*nx-ny*ny)**2;
    if(f<.006)continue;
    const sx=Math.min(w-1.01,Math.max(0,x-amount*f*(1-ny*.45)));
    const ix=Math.floor(sx),p=sx-ix,j=(w*y+x)*4,k=(w*y+ix)*4;
    for(let c=0;c<3;c++)result.data[j+c]=src.data[k+c]*(1-p)+src.data[k+c+4]*p;
   }
  }
  ctx.putImageData(result,x0,y0);
 }
 function render(t){
  const a=Math.max(0,Math.min(1,(t-.18)/.18));
  const b=Math.max(0,Math.min(1,(.61-t)/.15));
  const close=Math.min(a,b);const lid=close*close*(3-2*close);
  brush.drawImage(img,0,0);
  for(const eye of cfg.eyes)eyelid(...eye,lid);
  ctx.drawImage(frame,0,0);
  const sway=4.2*Math.sin(Math.PI*t)**2*Math.cos(t*Math.PI/2);
  if(sway>.1)lean(sway);
 }
 function play(){
  if(!active())return;
  if(!setup()){if(!img.complete)timer=setTimeout(play,250);return;}
  canvas.hidden=false;
  let start=-1,last=-1;
  function tick(now){
   if(!active()){hide();return;}
   if(start<0){start=now;render(0);}
   const t=(now-start)/960;
   if(t>=1){canvas.hidden=true;raf=0;if(active())timer=setTimeout(play,7750);return;}
   if(now-last>=32){last=now;render(t);}
   raf=requestAnimationFrame(tick);
  }
  raf=requestAnimationFrame(tick);
 }
 function changed(){hide();if(active())timer=setTimeout(play,330);}
 new MutationObserver(changed).observe(dialog,{attributes:true,attributeFilter:["open"]});
 reduced.addEventListener?.("change",changed);document.addEventListener("visibilitychange",changed);
 dialog.addEventListener("close",hide);changed();
}
window.TrailShopkeeperMotion=Object.freeze({mount});
})();

