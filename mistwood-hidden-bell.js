/* Optional Whispering Falls discovery. Never changes seals, journal finds or the main cache. */
(() => {
"use strict";
const cache=new Map();
const node=(tag,cls,text)=>{
 const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;
};
const read=slot=>{
 const id=slot+":hidden-bell-v1";if(cache.has(id))return cache.get(id);
 let raw={};try{raw=JSON.parse(localStorage.getItem(id)||"{}")||{};}catch{}
 const state={heard:raw.heard===true||raw.found===true,found:raw.found===true};
 cache.set(id,state);return state;
};
const save=(slot,state)=>{try{localStorage.setItem(slot+":hidden-bell-v1",JSON.stringify(state));return true;}catch{return false;}};
function ringOnce(){
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
  const ctx=new Audio();ctx.resume().catch(()=>{});
  const t=ctx.currentTime,out=ctx.createGain();out.gain.value=.28;out.connect(ctx.destination);
  for(const [freq,volume] of [[294,.10],[441,.045],[702,.022],[997,.012]]){
   const tone=ctx.createOscillator(),env=ctx.createGain();
   tone.frequency.value=freq;
   env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(volume,t+.025);
   env.gain.exponentialRampToValueAtTime(.0001,t+1.65);
   tone.connect(env);env.connect(out);tone.start(t);tone.stop(t+1.7);
  }
  setTimeout(()=>ctx.close().catch(()=>{}),2250);
 }catch{}
}
function open(slot,state,soundAllowed){
 if(document.getElementById("hidden-bell-dialog")?.open)return;
 const source=document.activeElement;
 const d=node("dialog","hidden-bell-dialog");d.id="hidden-bell-dialog";d.setAttribute("aria-labelledby","hidden-bell-title");
 const top=node("header","hidden-bell-header"),title=node("h2",null,"The Echo Bell Cache");title.id="hidden-bell-title";
 const close=node("button",null,"Back to the falls");close.type="button";close.autofocus=true;close.onclick=()=>d.close();top.append(title,close);
 const closeup=node("div","hidden-bell-alcove"),art=node("img");
 art.alt="The waterfall pours beside a mossy, recessed slate ledge.";art.src="mistwood-walk-ledge.webp";
 const bell=node("span","hidden-bell-brass");bell.setAttribute("aria-hidden","true");closeup.append(art,bell);
 const description=node("p",null,"Behind a fringe of fern, an old brass bell hangs from a crack in the slate. In a dry lip of stone below it, there’s a little tin wrapped in oilskin.");
 const status=node("p","hidden-bell-log");status.setAttribute("role","status");
 const log=node("button",null,"Sign the Echo Bell log");log.type="button";
 function refresh(){log.hidden=state.found;if(state.found)status.textContent="✓ Optional hide logged: The Echo Bell Cache.";}
 log.onclick=()=>{state.found=true;if(!save(slot,state)){state.found=false;status.textContent="This browser couldn’t save the log. Your other trail progress is unchanged.";return;}refresh();if(soundAllowed?.())ringOnce();close.focus({preventScroll:true});};
 d.append(top,closeup,description,status,log);refresh();
 d.addEventListener("close",()=>{d.remove();if(source?.isConnected)source.focus({preventScroll:true});},{once:true});
 document.body.append(d);d.showModal();
}
function draw({key,area,slot,spots,markers,action,walk,soundAllowed}){
 if(area!==0||(key!=="arrival"&&key!=="ledge")||!spots||!markers||!action)return;
 const state=read(slot);
 if(key==="ledge"){
  if(state.heard)action(state.found?"Revisit the Echo Bell Cache":"Search the small slate recess","⌕",()=>open(slot,state,soundAllowed),48,63);
  return;
 }
 const ripple=node("span","hidden-bell-ripple");ripple.setAttribute("aria-hidden","true");
 for(let i=0;i<3;i++)ripple.append(node("i"));
 spots.prepend(ripple);
 const note=node("p","hidden-bell-note");note.setAttribute("role","status");note.hidden=true;
 let routeAdded=false;
 const addRoute=()=>{
  if(routeAdded)return;
  routeAdded=true;action("Follow the ripple along the bank behind the waterfall","↑",()=>walk("ledge"),65,51,undefined,"onward");
 };
 const listen=()=>{
  const audible=!!soundAllowed?.();
  state.heard=true;save(slot,state);
  if(audible)ringOnce();
  ripple.getAnimations?.({subtree:true}).forEach(a=>a.cancel());
  ripple.classList.remove("bell-reveal");void ripple.offsetWidth;ripple.classList.add("bell-reveal");
  note.hidden=false;
  note.textContent=audible?"A far-off bell rings once. In the same beat, three silver rings spread out in the branch leading to the waterfall.":"Three silver rings spread out in the branch leading to the waterfall. Follow the bank to see what made them.";
  addRoute();
 };
 action("Pause at the fork: watch for ripples","◎",listen,62,68);
 markers.append(note);
 if(state.heard){note.hidden=false;note.textContent="The silver rings point toward the waterfall.";addRoute();}
}
window.MistwoodHiddenBell={draw};
})();