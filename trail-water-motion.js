(() => {
  "use strict";
  // Calibrated to the original paintings: center x/y and radii as percentages
  // of the uncropped image. Small, soft overlaps follow banks and channels.
  const art = {
    "moonlight-painted-coast": {w:[[33,36,16,5],[43,69,12,12]]},
    "moonlight-painted-coast-pools": {w:[[69,42,19,4],[74,53,12,6],[53,69,12,7]]},
    "moonlight-painted-coast-banksia-rise": {w:[[19,31,11,5],[19,44,10,5]]},
    "moonlight-painted-coast-shore": {w:[[14,42,12,6],[22,51,19,7],[15,64,12,6]]},
    "moonlight-painted-coast-shelf": {w:[[20,38,19,5],[16,52,14,5]]},
    "moonlight-painted-wood-bank": {w:[[60,59,8,4],[66,70,11,6],[82,88,17,8]]},
    "moonlight-painted-wood-bridge": {w:[[16,57,5,6],[12,73,8,6]]},
    "moonlight-painted-wood-far-bank": {w:[[23,52,10,5],[22,65,8,7]]},
    "moonlight-painted-wood-hollow": {f:[[21,65,4,10]],w:[[21,83,4,16]],m:[[22,70,10,6,.12]]},
    "moonlight-painted-ridge-ledge": {m:[[47,61,24,6,.18],[53,67,25,6,.13]]},
    "mistwood-walk-arrival": {f:[[62,42,12,14]],w:[[85,70,12,6]],m:[[44,52,17,7,.17],[66,49,17,7,.11]]},
    "mistwood-walk-bank": {f:[[50,31,10,10]],w:[[18,60,12,5]],m:[[52,35,18,8,.15]]},
    "mistwood-walk-pool": {f:[[39,38,10,13]],w:[[56,66,27,8],[72,57,17,5]],m:[[46,54,15,6,.16]]},
    "mistwood-walk-ledge": {f:[[18,39,15,32]],w:[[14,82,13,8]],m:[[17,69,21,11,.23]]},
    "mistwood-walk-beck-bank": {w:[[87,65,10,6],[76,86,21,9],[43,94,10,5]]},
    "mistwood-walk-beck-spring": {f:[[42,40,8,22]],w:[[49,62,10,6],[56,80,14,9]]},
    "us-walk-savannah-0": {w:[[23,63,8,9]],m:[[22,47,17,5,.14]]},
    "us-walk-savannah-1": {w:[[27,67,25,9],[19,79,13,7]],m:[[22,52,21,6,.13]]},
    "us-walk-savannah-2": {w:[[34,45,11,5],[90,57,8,5],[91,75,8,7]]},
    "us-walk-savannah-3": {w:[[20,37,14,5],[11,49,9,6]],m:[[21,33,21,5,.10]]},
    "us-walk-savannah-4": {w:[[69,62,14,8]],m:[[70,52,13,5,.11]]},
    "us-walk-savannah-5": {w:[[59,59,16,10],[66,74,17,7]],m:[[50,53,17,5,.10]]},
    "us-walk-james-0": {w:[[33,58,15,8]],m:[[34,46,19,6,.19]]},
    "us-walk-james-1": {w:[[27,48,25,6],[35,61,19,7]],m:[[57,44,22,5,.13]]},
    "us-walk-james-2": {m:[[47,50,20,5,.14]]},
  };

  const picture = document.querySelector("#painted-stage > #painted-img, #scene > #picture");
  if (!picture || picture.parentElement.querySelector(".trail-water-motion")) return;
  const stage = picture.parentElement;
  const canvas = document.createElement("canvas");
  canvas.className = "trail-water-motion";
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
  const active = () => !document.hidden && visible && !reduce.matches && !stage.classList.contains("moment-view") && !!zones;
  const start = () => { if (!id && active()) id = requestAnimationFrame(frame); };
  const refresh = () => {
    stop(); zones = mist = null; canvas.hidden = true;
    key = new URL(picture.src, location.href).pathname.split("/").pop().replace(/\.webp$/i, "");
    const config = art[key];
    if (!config || reduce.matches || !picture.complete || !picture.naturalWidth || !stage.clientWidth || !stage.clientHeight) return;
    const width = stage.clientWidth, height = stage.clientHeight, scale = Math.min(1, 860 / width);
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
    canvas.hidden = false;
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
    const strength=(falls?4.7:2.4)*w/640, band=Math.max(5, Math.round(sh/16));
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
    if (now-previous >= 41) {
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
  picture.addEventListener("load",refresh);
  picture.addEventListener("error",()=>{stop();zones=null;canvas.hidden=true;});
  if(typeof ResizeObserver==="function") new ResizeObserver(refresh).observe(stage);
  if(typeof IntersectionObserver==="function") new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible)start();else stop();
  },{rootMargin:"30px"}).observe(stage);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else start();});
  if(reduce.addEventListener)reduce.addEventListener("change",refresh);else reduce.addListener(refresh);
  refresh();
})();
