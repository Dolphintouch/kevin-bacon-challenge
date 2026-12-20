"use strict";
// Move only the open-water part of the existing painting. Both views use
// the same clock and source coordinates, so raising binoculars keeps the swell.
window.startMoonwaterSwell = (host, art, binoculars = false) => {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", {alpha:true});
  if (!ctx || !("IntersectionObserver" in window)) return () => {};
  canvas.className = "headland-sea";
  if(binoculars)canvas.style.filter="brightness(1.06)";
  canvas.setAttribute("aria-hidden", "true");
  art.after(canvas);
  let frame = 0, last = 0, inView = false, stopped = false;
  const ease = (x) => {x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
  const conditions = () => !stopped && inView && !motion.matches && !document.hidden;
  function run() {
    if (conditions() && !frame) frame = requestAnimationFrame(draw);
    else if (!conditions()) {
      cancelAnimationFrame(frame);frame=0;canvas.hidden=true;
    }
  }
  function draw(time) {
    frame = 0;
    if (!conditions()) return;
    frame = requestAnimationFrame(draw);
    if (time-last<39 || !art.naturalWidth || !host.clientWidth || !host.clientHeight) return;
    last = time;
    if(!binoculars&&document.querySelector(".trail-optics[open]"))return;
    const cssW=host.clientWidth, cssH=host.clientHeight;
    const pixel=Math.min(1,840/cssW);
    const cw=Math.round(cssW*pixel),ch=Math.round(cssH*pixel);
    if (canvas.width!==cw) canvas.width=cw;
    if (canvas.height!==ch) canvas.height=ch;
    let x=0,y=0,w=cssW,h=cssH;
    const iw=art.naturalWidth,ih=art.naturalHeight;
    if (binoculars) {
      x=parseFloat(art.style.left)||0;y=parseFloat(art.style.top)||0;w=parseFloat(art.style.width);h=parseFloat(art.style.height);
    } else {
      // Match the scene image's centered object-fit:cover.
      const cover=Math.max(w/iw,h/ih);
      w=iw*cover;h=ih*cover;x=(cssW-w)/2;y=(cssH-h)/2;
    }
    if (!(w>0&&h>0)) return;
    x*=pixel;y*=pixel;w*=pixel;h*=pixel;
    ctx.clearRect(0,0,cw,ch);
    const t=time/1000;
    const start=Math.max(0,Math.floor(y+h*.32));
    const end=Math.min(ch,Math.ceil(y+h*.68));
    if (end<=start) {canvas.hidden=true;return;}
    const step=3;
    for(let row=start;row<end;row+=step) {
      const v=(row+1-y)/h, depth=ease((v-.32)/.36);
      // Fade to the untouched horizon and stay well above the rocky foreground.
      const mask=ease((v-.32)/.045)*ease((.68-v)/.08);
      if(mask<=0) continue;
      const dy=mask*(.00085+.0039*depth)*(Math.sin(v*112-t*2.05)+.3*Math.sin(v*181-t*2.8));
      const dx=mask*(.001+.0022*depth)*Math.sin(v*87-t*1.65);
      const width=Math.min(cw,w), u=(Math.max(0,-x)/w+.0045+dx);
      const scale=1-.009;
      ctx.globalAlpha=mask;
      ctx.drawImage(art, u*iw, (v-1/h+dy)*ih, width*iw/w*scale, step*ih/h, Math.max(0,x),row,width,step);
    }
    ctx.globalAlpha=1;
    canvas.hidden=false;
  }
  const observer=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;run();});
  observer.observe(host);
  document.addEventListener("visibilitychange",run);
  motion.addEventListener("change",run);
  return () => {
    stopped=true;run();observer.disconnect();document.removeEventListener("visibilitychange",run);motion.removeEventListener("change",run);canvas.remove();
  };
};
