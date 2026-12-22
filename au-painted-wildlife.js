(() => {
 "use strict";
 // Keep the painted animal itself. Animate just its little movement or the
 // leaves/water beside it, rather than substituting a cartoon double.
 const active=new WeakMap(), motion=matchMedia("(prefers-reduced-motion: reduce)");
 const cancel=stage=>active.get(stage)?.(false);
 function play({stage,x,y,mode,cue,name="",sprite,stillHere,finish}){
   cancel(stage);
   window.WildlifeCue?.play(cue);
   if(motion.matches||!stage?.animate||!stage.clientWidth){
     if(stillHere?.()!==false)finish?.();
     return;
   }
   const anims=[],layers=[];
   const kind=name.toLowerCase();
   const img=stage.querySelector("#painted-img");
   const layer=(tag,style)=>{
     const item=document.createElement(tag);
     item.className="au-sighting-moment";item.setAttribute("aria-hidden","true");
     Object.assign(item.style,{position:"absolute",pointerEvents:"none",zIndex:"2",...style});
     stage.append(item);layers.push(item);return item;
   };
   const run=(el,frames,opts)=>anims.push(el.animate(frames,opts));
   let ms=780;
   if(sprite?.isConnected && sprite.complete && sprite.naturalWidth){
     // The native sprite stays the same size and uses its existing painted color.
     // Movement is only a fraction of a body length, with no oversize actor.
     if(/frog/.test(kind)){
       ms=700;
       run(sprite,[{translate:"0 0",rotate:"0deg"},{translate:"0 0",rotate:"-2deg",offset:.19},{translate:"1px -4px",rotate:"-6deg",offset:.39},{translate:"3px 0",rotate:"2deg",offset:.62},{translate:"0 0",rotate:"0deg"}],{duration:ms,easing:"ease-in-out"});
     }else if(/moth/.test(kind)){
       ms=880;
       run(sprite,[{translate:"0 0",rotate:"0deg"},{translate:"-3px -3px",rotate:"-9deg",offset:.21},{translate:"-1px -5px",rotate:"4deg",offset:.35},{translate:"2px -2px",rotate:"-4deg",offset:.61},{translate:"0 0",rotate:"0deg"}],{duration:ms,easing:"ease-in-out"});
     }else{
       ms=800;
       run(sprite,[{rotate:"0deg"},{rotate:"-2deg",offset:.27},{rotate:".7deg",offset:.60},{rotate:"0deg"}],{duration:ms,easing:"ease-in-out"});
     }
   }else if(/owl/.test(kind)&&img?.src.includes("glade-owl")){
     // Small eyelids exactly over the eyes of the existing painted owl.
     ms=980;
     const W=img.offsetWidth,H=img.offsetHeight;
     for (const [ex,ey,rw,rh] of [[76.61,29.26,0.57,0.96],[77.72,29.42,.83,.90]]){
       const blink=layer("span",{left:(img.offsetLeft+W*ex/100)+"px",top:(img.offsetTop+H*ey/100)+"px",width:(W*rw/100)+"px",height:(H*rh/100)+"px",borderRadius:"50%",background:"radial-gradient(ellipse,#aa9984 28%,#ac9d8dc9 62%,#c0b19c00 82%)",transformOrigin:"center top",opacity:"0"});
       run(blink,[{scale:"1 0.1",opacity:0,offset:0},{scale:"1 0.1",opacity:0,offset:.21},{scale:"1 1",opacity:1,offset:.35},{scale:"1 0.1",opacity:0,offset:.53},{opacity:0}],{duration:ms,easing:"linear"});
     }
   }else if(/turtle/.test(kind)){
     ms=900;
     const ripple=layer("span",{left:x+"%",top:y+"%",width:"8%",height:"2.2%",borderRadius:"50%",border:"1px solid #a9dfdf85",opacity:"0"});
     run(ripple,[{transform:"translate(-50%,-50%) scale(.55)",opacity:0},{transform:"translate(-50%,-50%) scale(.85)",opacity:.55,offset:.30},{transform:"translate(-50%,-50%) scale(1.5,1.2)",opacity:0}],{duration:ms,easing:"ease-out"});
   }else if(img?.complete&&img.naturalWidth){
     // A short localized movement of the existing foliage/ground texture at
     // a painted-in animal, never a second animal or a graphic pasted on top.
     ms=780;
     const copy=layer("span",{left:img.offsetLeft+"px",top:img.offsetTop+"px",width:img.offsetWidth+"px",height:img.offsetHeight+"px",backgroundImage:"url("+JSON.stringify(img.currentSrc)+")",backgroundSize:"100% 100%",maskImage:"radial-gradient(ellipse 8% 9% at "+Math.min(94,x+3)+"% "+Math.min(94,y+4)+"%, #000 15%, #0007 50%, transparent 95%)",opacity:"0"});
     run(copy,[{translate:"0 0",opacity:0},{translate:"1.5px -1px",opacity:.75,offset:.25},{translate:"-.8px .5px",opacity:.5,offset:.56},{translate:"0 0",opacity:0}],{duration:ms,easing:"ease-in-out"});
   }
   let done=false;
   const stop=(complete=true)=>{
     if(done)return;done=true;clearTimeout(timer);
     anims.forEach(a=>a.cancel());layers.forEach(el=>el.remove());active.delete(stage);
     document.removeEventListener("visibilitychange",onHidden);
     if(complete&&stillHere?.()!==false)finish?.();
   };
   const onHidden=()=>{if(document.hidden)stop()};
   const timer=setTimeout(stop,ms+30);active.set(stage,stop);
   document.addEventListener("visibilitychange",onHidden);
 }
 window.AuPaintedWildlife={play,cancel};
})();
