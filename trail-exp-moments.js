/* Optional interactive discoveries for the European preview trails. */
(() => {
"use strict";
const cache=new Map();
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
const read=slot=>{
 if(cache.has(slot))return cache.get(slot);
 let saved={};try{saved=JSON.parse(localStorage.getItem(slot+":discovery")||"{}")||{};}catch{}
 const data={open:saved.open===true,walked:saved.walked===true,found:saved.found===true};
 cache.set(slot,data);return data;
};
const save=(slot,state)=>{try{localStorage.setItem(slot+":discovery",JSON.stringify({open:state.open,walked:state.walked,found:state.found}));}catch{}};
const reduce=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
function millSound(){
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
  const ctx=new Audio();ctx.resume().catch(()=>{});
  const t=ctx.currentTime,mix=ctx.createGain();mix.gain.value=.32;mix.connect(ctx.destination);
  for(let i=0;i<4;i++){
   const time=t+.1+i*.29,osc=ctx.createOscillator(),gain=ctx.createGain();
   osc.type="triangle";osc.frequency.setValueAtTime(102-i*6,time);osc.frequency.exponentialRampToValueAtTime(46,time+.19);
   gain.gain.setValueAtTime(.001,time);gain.gain.exponentialRampToValueAtTime(.11,time+.038);gain.gain.exponentialRampToValueAtTime(.001,time+.22);
   osc.connect(gain);gain.connect(mix);osc.start(time);osc.stop(time+.24);
  }
  setTimeout(()=>ctx.close().catch(()=>{}),2100);
 }catch{}
}
function visual(host,key,state,replay=false){
 host.querySelector(":scope > .exp-discovery")?.remove();
 if(!state.open&&key!=="sc")return;
 const panel=el("div","exp-discovery exp-discovery-"+key);panel.setAttribute("aria-hidden","true");
 if(state.open)panel.classList.add("is-open");
 if(replay&&!reduce())panel.classList.add("is-reveal");
 if(state.walked)panel.classList.add("is-walked");
 if(state.found)panel.classList.add("is-found");
 for(const cls of key==="nl"?["tidal-veil","silver-bar","bird-tracks","hide-glint"]:
    key==="de"?["wheel-rim","race-rush","lantern-trail","hide-glint"]:
    ["mist-left","mist-right","lantern-spill","stepping-stones","hide-glint"]){
  const part=el("span",cls);
  if(cls==="bird-tracks"||cls==="stepping-stones")for(let j=0;j<6;j++){const mark=el("i");mark.style.setProperty("--step",j);part.append(mark);}
  panel.append(part);
 }
 if(state.walked&&key!=="de"&&window.TrailPreviewCacheArt?.[key+"-optional"]){const [x,y,w]=key==="nl"?[93,74,4.5]:[84,31,2.8];const im=el("img","exp-visible-hide");im.src=window.TrailPreviewCacheArt[key+"-optional"];im.alt="";im.style.cssText="left:"+x+"%;top:"+y+"%;width:"+w+"%";panel.append(im);}
 host.append(panel);
}
function draw(c){
 const {key,slot,cfg,scene,action,stat,sheet,source,body,redraw}=c,m=cfg.moment;
 source.querySelector(":scope > .exp-discovery")?.remove();
 delete source.dataset.archClose;
 if(!m?.enhanced||scene!==cfg.scenes.length-1)return;
 const state=read(slot), focusAction=label=>[...document.querySelectorAll("#actions button")].find(n=>n.textContent===label)?.focus({preventScroll:true});
 const say=(message,label)=>{save(slot,state);redraw();stat(message);if(label)focusAction(label);};
 const closeArch=key==="sc"&&state.walked&&!!m.arrivedArt;
 if(closeArch){
   source.dataset.archClose="true";
   const art=source.querySelector("#art");art.src=m.arrivedArt;art.alt=m.arrivedAlt||"The old stone arch";
   source.querySelector(":scope > .exp-visible-hide")?.remove();
   if(m.arrivedTinXY&&window.TrailPreviewCacheArt?.["sc-optional"]){const [x,y,w]=m.arrivedTinXY;const im=el("img","exp-visible-hide");im.src=window.TrailPreviewCacheArt["sc-optional"];im.alt="";im.style.cssText="left:"+x+"%;top:"+y+"%;width:"+w+"%;filter:brightness(.85) drop-shadow(1px 2px 2px #080c0da8)";source.append(im);}
   source.querySelector("#hotspots")?.replaceChildren();
   document.getElementById("actions")?.replaceChildren();
 }else visual(source,key,state,state.replay===true);
 state.replay=false;
 const spot=(opener)=>{
  sheet(m.hide,opener);
  const box=el("section","exp-discovery-note");
  const k=key==="nl"?"netherlands-oystercatcher":key==="sc"?"scotland-lantern-arch":"",src=window.TrailPreviewCacheArt?.[k+"-"+(state.found?"open":"closed")];const art=src?el("img","exp-cache-picture"):el("div","exp-discovery-closeup closeup-"+key);if(src){art.src=src;art.alt=state.found?"Opened optional cache with log":"Optional cache container";}else art.setAttribute("aria-hidden","true");
  box.append(art,el("h3",null,m.object),el("p",null,m.discovery));
  if(!state.found&&key!=="de"){
   const log=el("button","primary","Log this optional hide");log.type="button";
   log.onclick=()=>{state.found=true;state.notice=m.logged;say(m.logged,m.revisit);spot(document.querySelector("#actions button:last-child")||opener);};
   box.append(log);
  } else if(state.found)box.append(el("p","exp-discovery-mark",m.logged));
  if(state.found&&key!=="de"){window.TrailSharedKevins?.cache(box.lastElementChild,key,"moment",true);window.TrailEuropeSwaps?.render(box,{region:key,id:"moment",player:c.player});}
  body.append(box);
 };
 const activate=()=>{
  state.open=true;state.replay=true;state.notice=m.text;
  if(key==="de")millSound();
  say(m.text,key==="de"?m.inspect:m.walk);
  source.scrollIntoView({block:"nearest"});
 };
 if(!closeArch)action(state.open?m.replay:m.label,"✦",activate,null,"visit");
 if(!state.open)return;
 if(state.notice)stat(state.notice);
 if(state.walked&&key!=="de"){
  const heading=document.getElementById("sceneName"),caption=document.getElementById("caption");
  if(heading)heading.textContent=m.waypoint;if(caption)caption.textContent=m.arrived;
 }
 if(key==="de"){action(m.inspect,"◇",spot,m.inspectXY,"clue");return;}
 if(!state.walked)action(m.walk,"↑",()=>{
  state.walked=true;state.notice=m.arrived;say(m.arrived,state.found?m.revisit:m.inspect);
  if(!reduce())source.querySelector("#art")?.animate?.([{transform:"scale(1.04)",filter:"brightness(1.12)"},{transform:"none",filter:"none"}],{duration:570,easing:"ease-out"});
  source.scrollIntoView({block:"nearest"});
 },m.walkXY,"on");
 else {
  action(state.found?m.revisit:m.inspect,"⌕",spot,closeArch?m.arrivedInspectXY:m.inspectXY,"visit");
  if(c.extension)action(c.extension.label,"↑",c.extension.go,closeArch?m.arrivedPathXY:c.extension.xy,"on");
  action(m.back,"↶",()=>{state.walked=false;state.notice=m.text;say(m.text,m.walk);},closeArch?m.arrivedReturnXY:null,"back");
 }
}
window.TrailExpansionMoments={draw};
})();
