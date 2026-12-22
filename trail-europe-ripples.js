(() => {
  "use strict";
  // Calibrated to the original paintings: center x/y and radii as percentages
  // of the uncropped image. Small, soft overlaps follow banks and channels.
  const art = {
    "trail-exp-de-0": {w:[[73,70,13,7],[88,86,11,7]]},
    "trail-exp-de-1": {w:[[61,65,10,5],[83,72,13,7],[91,81,7,5]]},
    "trail-exp-de-2": {w:[[85,72,6,5],[88,86,10,8]]},
    "trail-exp-de-3": {f:[[61,41,4,19]],w:[[59,72,14,4],[68,82,11,5]],m:[[60,58,8,4,.10]]},
    "trail-full-de-4": {f:[[93,41,3.5,22]],w:[[88,69,6,5]]},
    "trail-full-de-5": {w:[[81,65,8,6],[82,78,12,5]]},
    "trail-exp-nl-1": {w:[[37,37,12,3],[58,46,10,3],[49,58,7,3]]},
    "trail-exp-nl-2": {w:[[27,53,11,5],[29,64,10,6],[20,76,8,5]]},
    "trail-full-nl-reedlight": {w:[[72,56,10,5],[87,67,8,5]]},
    "trail-full-nl-millbridge": {w:[[18,57,10,4],[81,72,8,6]]},
    "trail-full-nl-starfen": {w:[[74,60,13,5],[81,74,10,6],[20,54,9,4]]},
    "trail-full-nl-moonmirror": {w:[[34,53,11,4],[40,68,7,3]]},
    "trail-exp-sc-0": {w:[[17,48,9,3],[23,55,12,3]],m:[[27,43,16,3,.065]]},
    "trail-exp-sc-1": {w:[[15,57,11,7],[24,73,9,6]],m:[[47,45,15,3,.055]]},
    "trail-exp-sc-2": {f:[[29,37,4,20]],w:[[47,62,14,5],[59,73,13,4]],m:[[32,53,9,5,.08]]},
    "trail-full-sc-peatglass": {w:[[12,49,6,4],[21,60,7,3]]},
    "trail-full-sc-eagle-crown": {w:[[71,40,9,2.3]]}
  };

  const picture = document.querySelector("#scene > #art");
  if (!picture || picture.parentElement.querySelector(".europe-natural-water")) return;
  const stage = picture.parentElement;
  const canvas = document.createElement("canvas");
  canvas.className = "europe-natural-water";
  canvas.setAttribute("aria-hidden", "true");
  canvas.hidden = true;
  const cx = canvas.getContext("2d");
  if (!cx) return;
  picture.after(canvas);
  const source = document.createElement("canvas"), segment = document.createElement("canvas");
  const sc = source.getContext("2d"), sg = segment.getContext("2d");
  if (!sc || !sg) { canvas.remove(); return; }
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  let key = "", zones, mist, visible = true, id = 0, previous = 0;
  const stop = () => { if (id) cancelAnimationFrame(id); id = 0; };
  const active = () => !document.hidden && visible && !reduce.matches && !stage.classList.contains("moment-view") && !stage.dataset.archClose && !document.getElementById("glow")?.dataset.moment && !!zones;
  const start = () => { if (!id && active()) { canvas.hidden=false;id = requestAnimationFrame(frame); } };
  const refresh = () => {
    stop(); zones = mist = null; canvas.hidden = true;
    key = new URL(picture.src, location.href).pathname.split("/").pop().replace(/\.(?:webp|svg)$/i, "");
    const config = art[key];
    if (!config || reduce.matches || !picture.complete || !picture.naturalWidth || !stage.clientWidth || !stage.clientHeight) return;
    const width = stage.clientWidth, height = stage.clientHeight, scale = Math.min(1, 680 / width);
    canvas.width = source.width = Math.max(1, Math.round(width * scale));
    canvas.height = source.height = Math.max(1, Math.round(height * scale));
    const w = canvas.width, h = canvas.height;
    const fit = getComputedStyle(picture).objectFit;
    const zoom = Math.max(w / picture.naturalWidth, h / picture.naturalHeight);
    const iw = fit === "cover" ? picture.naturalWidth * zoom : w;
    const ih = fit === "cover" ? picture.naturalHeight * zoom : h;
    const dx = (w - iw) / 2, dy = (h - ih) / 2;
    if ((config.w || config.f) && picture.complete) sc.drawImage(picture, dx, dy, iw, ih);
    const map = ([x,y,rx,ry,a]) => [dx+x*iw/100,dy+y*ih/100,rx*iw/100,ry*ih/100,a];
    zones = [...(config.w||[]).map(z=>[...map(z),false]), ...(config.f||[]).map(z=>[...map(z),true])];
    mist = (config.m||[]).map(map);
    canvas.hidden = !active();
    start();
  };
  function drift(x,y,rx,ry,alpha,inner) {
    cx.save(); cx.translate(x,y); cx.scale(rx,ry);
    const gradient = cx.createRadialGradient(0,0,0,0,0,1);
    gradient.addColorStop(0,`rgba(196,221,243,${alpha})`);
    gradient.addColorStop(inner,`rgba(196,221,243,${alpha*.41})`);
    gradient.addColorStop(1,"rgba(196,221,243,0)");
    cx.fillStyle = gradient; cx.fillRect(-1,-1,2,2); cx.restore();
  }
  function refract([x,y,rx,ry,_alpha,falls], t, phase) {
    const w = canvas.width,h = canvas.height;
    const sx = Math.max(0, Math.floor(x-rx)), sy = Math.max(0, Math.floor(y-ry));
    const sw = Math.min(w,Math.ceil(x+rx))-sx, sh = Math.min(h,Math.ceil(y+ry))-sy;
    if(sw<2||sh<2) return;
    if(segment.width!==sw) segment.width=sw;
    if(segment.height!==sh) segment.height=sh;
    sg.clearRect(0,0,sw,sh); sg.globalCompositeOperation="source-over";
    const strength=(falls?2.1:1.05)*w/640, band=Math.max(5, Math.round(sh/16));
    for(let row=0;row<sh;row+=band){
      const y0=sy+row;
      const slide=Math.sin(t*(falls?3.1:1.75)-row*(falls?.11:.15)+phase)*strength;
      const slideY=Math.cos(t*(falls?5.3:1.88)-row*.14+phase)*strength*(falls?1.11:.37);
      const sampleX=Math.min(w-sw,Math.max(0,sx+slide));
      const bh=Math.min(band,sh-row), sampleY=Math.min(h-bh,Math.max(0,y0+slideY));
      sg.drawImage(source,sampleX,sampleY,sw,bh,0,row,sw,bh);
    }
    sg.save();sg.globalCompositeOperation="destination-in";
    sg.translate(x-sx,y-sy);sg.scale(rx,ry);
    const mask = sg.createRadialGradient(0,0,0,0,0,1);
    mask.addColorStop(0,"rgba(0,0,0,.86)"); mask.addColorStop(.52,"rgba(0,0,0,.69)"); mask.addColorStop(1,"transparent");
    sg.fillStyle=mask;sg.fillRect(-3,-3,6,6);sg.restore();
    cx.drawImage(segment,sx,sy);
  }
  function frame(now) {
    id = 0;
    if (!active()) return;
    // Decorative ambience is intentionally capped at 24 fps and one scene.
    if (now-previous >= 50) {
      previous = now;
      const t = now/1000, w = canvas.width,h = canvas.height;
      cx.clearRect(0,0,w,h);
      zones.forEach((zone,i)=>refract(zone,t,i*.6));
      mist.forEach(([x,y,rx,ry,a],i)=>{
        const p=t*.25+i*1.91, n=Math.sin(p);
        drift(x+rx*n*.19,y+ry*Math.sin(p*.65)*.16,rx,ry,a*(.78+.22*Math.cos(p)),.65);
        drift(x+rx*Math.sin(p*.72+1)*.24,y+ry*.18,rx*.78,ry*.65,a*.5,.60);
      });
    }
    start();
  }
  const imgObserver = new MutationObserver(refresh);
  imgObserver.observe(picture,{attributes:true,attributeFilter:["src"]});
  new MutationObserver(()=>{if(active())start();else stop();}).observe(stage,{attributes:true,attributeFilter:["class"]});
  const glow=document.getElementById("glow");if(glow)new MutationObserver(()=>{if(active()){canvas.hidden=false;start()}else{stop();canvas.hidden=true}}).observe(glow,{attributes:true,attributeFilter:["data-moment"]});
  picture.addEventListener("load",refresh);
  picture.addEventListener("error",()=>{stop();zones=null;canvas.hidden=true;});
  if(typeof ResizeObserver==="function") new ResizeObserver(refresh).observe(stage);
  if(typeof IntersectionObserver==="function") new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible){canvas.hidden=!active();start()}else{stop();canvas.hidden=true}
  },{rootMargin:"30px"}).observe(stage);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else start();});
  if(reduce.addEventListener)reduce.addEventListener("change",refresh);else reduce.addListener(refresh);
  refresh();
})();
