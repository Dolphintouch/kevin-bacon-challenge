/* The existing landscape supplies the movement. Never place a second cartoon
   animal above a painted-in sighting. No changes to journals, saves or hotspots. */
(()=>{"use strict";
 const active=new WeakMap(),reduced=matchMedia("(prefers-reduced-motion: reduce)");
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
 const profile=(name,mode)=>/heron|dipper|turtle|slider|frog|beetle|whirligig|coot|moorhen|mallard|oystercatcher|otter|duck|swan/i.test(name)||mode==="swim"||mode==="turtle"?"water":/eagle|peregrine|falcon/i.test(name)?"sky":/dragonfly|jewelwing|whitetail|demoiselle|moth/i.test(name)||mode==="insect"?"insect":/woodpecker|nuthatch|squirrel|jay|kingfisher|pipit|bird|wren|great tit|wagtail|blackbird|robin/i.test(name)?"branch":"ground";
 function play({stage,x,y,mode,name="",cue,sound=false,sprite,stillHere,finish}){
  if(stage)active.get(stage)?.(false);
  if(sound&&cue)window.WildlifeCue?.play(cue);
  const complete=()=>{if(stillHere?.()!==false)finish?.()};
  if(!stage||reduced.matches||!stage.animate||!stage.clientWidth){complete();return;}
  const painting=stage.querySelector("#picture,#art"),kind=profile(name,mode),layers=[],motions=[];
  const W=stage.clientWidth,H=stage.clientHeight,px=clamp(Number(x)||50,0,100),py=clamp(Number(y)||50,0,100);
  const animate=(el,frames,duration)=>motions.push(el.animate(frames,{duration,easing:"ease-in-out"}));
  let duration=650;
  const layer=(styles)=>{const el=document.createElement("span");el.className="regional-natural-sighting";el.setAttribute("aria-hidden","true");Object.assign(el.style,{position:"absolute",pointerEvents:"none",zIndex:"3",...styles});stage.append(el);layers.push(el);return el;};
  if(sprite?.isConnected&&sprite.complete&&sprite.naturalWidth){
   // A painted falcon or other existing illustrated animal moves a little,
   // instead of being removed and replaced by a vector cutout.
   const n=Math.max(1,sprite.getBoundingClientRect().width);
   duration=790;
   animate(sprite,[{translate:"0 0",rotate:"0deg"},{translate:(n*.17)+"px "+(-n*.13)+"px",rotate:"-3deg",offset:.40},{translate:(n*.05)+"px "+(-n*.06)+"px",rotate:"1deg",offset:.72},{translate:"0 0",rotate:"0deg"}],duration);
  }else if(kind==="water"){
   duration=790;
   // Water movement sits at the feet / waterline, not over the animal's face.
   const yy=clamp(py+(/heron|dipper/i.test(name)?6:2),0,96);
   const rx=clamp(W*.052,15,58),ry=clamp(H*.014,4,12);
   const ripple=layer({left:px+"%",top:yy+"%",width:rx+"px",height:ry+"px",borderRadius:"50%",border:"1px solid #bfdbd68c",boxShadow:"0 1px 1px #0b23365e",transform:"translate(-50%,-50%)",opacity:"0"});
   animate(ripple,[{opacity:0,scale:".3"},{opacity:.58,scale:".75",offset:.30},{opacity:0,scale:"1.7 1.28"}],duration);
  }else if(painting?.complete&&painting.naturalWidth){
   // A masked copy of the original scene moves softly along the reeds, bark
   // or cloud beside the sighting. It is the same painting, colour and texture.
   const r=painting.getBoundingClientRect(),s=stage.getBoundingClientRect(),style=getComputedStyle(painting);
   const ox=clamp(px+(kind==="sky"?4:kind==="branch"?-2:2),0,100);
   const oy=clamp(py+(kind==="sky"?-1:kind==="ground"?4:1),0,100);
   const dims=kind==="sky"?[14,5]:kind==="insect"?[3,4]:kind==="branch"?[4,7]:[5,6];
   const patch=layer({left:(r.left-s.left)+"px",top:(r.top-s.top)+"px",width:r.width+"px",height:r.height+"px",backgroundImage:"url("+JSON.stringify(painting.currentSrc||painting.src)+")",backgroundSize:style.objectFit==="contain"?"contain":"cover",backgroundPosition:style.objectPosition||"center",backgroundRepeat:"no-repeat",maskImage:"radial-gradient(ellipse "+dims[0]+"% "+dims[1]+"% at "+ox+"% "+oy+"%,#000 12%,#0007 58%,transparent 100%)",opacity:"0"});
   const d=clamp(W*.002,1,2.5),v=clamp(H*.002,1,2);
   animate(patch,[{translate:"0 0",opacity:0},{translate:d+"px "+(-v)+"px",opacity:.68,offset:.32},{translate:(-d*.53)+"px "+(v*.4)+"px",opacity:.40,offset:.62},{translate:"0 0",opacity:0}],duration);
  }
  let done=false,timer,observer;
  const stop=(finished=true)=>{if(done)return;done=true;clearTimeout(timer);observer?.disconnect();motions.forEach(m=>m.cancel());layers.forEach(n=>n.remove());active.delete(stage);document.removeEventListener("visibilitychange",onHidden);if(finished)complete()};
  const onHidden=()=>{if(document.hidden)stop()};
  active.set(stage,stop);
  document.addEventListener("visibilitychange",onHidden);
  if(painting&&typeof MutationObserver!=="undefined"){observer=new MutationObserver(()=>stop(false));observer.observe(painting,{attributes:true,attributeFilter:["src","srcset"]})}
  timer=setTimeout(stop,duration+35);
 }
 window.RegionalNaturalSighting={play,profile,cancel:stage=>active.get(stage)?.(false)};
})();
