/* Optional first Kevin journey; uses the same private traveller and scrapbook as later maps. */
(() => {
 "use strict";
 const creek="Creek Bank Letterbox", destination="cache:au:5";
 const prefix="dolphintouch-creek-bank-letterbox-v1:";
 const owner=value=>String(value||"").trim().replace(/\s+/g," ").slice(0,40).toLowerCase();
 const key=player=>prefix+encodeURIComponent(owner(player));
 const tag=()=>window.TrailTravellingTags;
 const signed=player=>{try{return !!JSON.parse(localStorage.getItem(key(player))||"null")?.signedAt;}catch{return false;}};
 const el=(name,copy,cls)=>{const n=document.createElement(name);if(copy)n.textContent=copy;if(cls)n.className=cls;return n;};
 const button=(copy,action,cls="quiet")=>{const b=el("button",copy,cls);b.type="button";b.addEventListener("click",action);return b;};
 let scene, active;
 const fromFirefly=()=>tag()?.earlyKevinState();
 function offer(player,click){
  tag()?.offerEarlyKevin(player,click.currentTarget);
 }
 function addOffer(event){
  const {player,cache,actions}=event.detail||{};
  if(cache!=="firefly-hollow"||!actions?.isConnected||
    actions.querySelector("[data-early-kevin-offer]")||!fromFirefly()?.available)return;
  const b=button("Look at Kevin #1’s tag",e=>offer(player,e));b.dataset.earlyKevinOffer="";
  actions.append(b);
 }
 function openCreek(opener,getPlayer){
  if(active?.open)return;
  const player=getPlayer(), who=owner(player), b=el("dialog",null,"trail-traveller-dialog early-kevin-creek");
  active=b;
  const top=el("header",null,"trail-traveller-head"), title=el("h2",creek);title.id="early-kevin-creek-title";
  const close=button("Back to the creek",()=>b.close());close.autofocus=true;top.append(title,close);
  const detail=el("p","A little wooden box sits snug beneath a mossy ledge, safely above the waterline.");
  const log=el("p"), status=el("p",null,"trail-traveller-note");status.setAttribute("role","status");
  const actions=el("div",null,"early-kevin-actions"), holder=el("div"), anchor=el("span");anchor.hidden=true;holder.append(anchor);
  b.setAttribute("aria-labelledby",title.id);
  b.append(top,detail,log,holder,status,actions);
  function view(){
   const hasLog=signed(player), data=fromFirefly();
   log.textContent=hasLog?(String(player||"").trim()||"Guest explorer")+" signed this logbook.":"Sign the logbook before leaving a traveller here.";
   actions.replaceChildren();
   if(!hasLog)actions.append(button("Sign the Creek Bank logbook",()=>{
    if(owner(getPlayer())!==who){status.textContent="Your explorer changed. Open the logbook again.";return;}
    try{localStorage.setItem(key(player),JSON.stringify({signedAt:Date.now()}));}
    catch{status.textContent="This browser couldn’t save the logbook.";return;}
    view();(holder.querySelector("button")||close).focus();
   },"cache-action"));
   if(hasLog&&data?.leftPostcard)actions.append(button("Read Kevin’s postcard",()=>{
    const read=()=>document.dispatchEvent(new CustomEvent("trail-open-kevin-postcard",{detail:{kevin:1,place:creek,opener}}));
    b.addEventListener("close",read,{once:true});b.close();
   },"cache-action"));
   tag()?.cache(anchor,"au",5,hasLog,{only:"kevin1"});
  }
  const moved=e=>{
   if(e.detail?.kevin===1&&e.detail?.dest===destination){
    status.textContent="Kevin #1 is tucked safely in the letterbox. A postcard from this stop is in your scrapbook.";
    view();queueMicrotask(()=>actions.querySelector("button")?.focus({preventScroll:true}));
   }
  };
  document.addEventListener("trail-traveller-moved",moved);
  b.addEventListener("close",()=>{
   document.removeEventListener("trail-traveller-moved",moved);b.remove();active=null;
   if(opener?.isConnected)opener.focus({preventScroll:true});
  },{once:true});
  document.body.append(b);view();b.showModal();
 }
 function refresh(){
  if(!scene)return;
  const {stop,foot,player}=scene;
  foot.querySelectorAll("[data-early-kevin-scene]").forEach(n=>n.remove());
  const state=fromFirefly();if(!state)return;
  let control;
  if(stop==="crossing"&&window.TrailFirstCache?.signed(player())&&state.available)control=button("Look at Kevin #1’s tag in Firefly Hollow",e=>offer(player(),e));
  if(stop==="wood-bank"&&(state.carrying||state.atCreek||signed(player())))control=button("Inspect the Creek Bank Letterbox",e=>openCreek(e.currentTarget,player));
  if(control){control.dataset.earlyKevinScene="";foot.append(control);}
  if(state.carrying&&["crossing","wood","wood-bank"].includes(stop)){
   const words={crossing:"Kevin #1 is riding in your backpack. Follow the creek toward Lanternwood.",wood:"Follow the creek bank to find a place for Kevin #1.", "wood-bank":"The Creek Bank Letterbox is waiting. Sign its logbook before leaving Kevin #1."};
   const hint=el("p",words[stop],"early-kevin-hint");hint.dataset.earlyKevinScene="";foot.append(hint);
  }
 }
 window.addEventListener("trail-first-cache-signed",e=>{addOffer(e);refresh();});
 window.addEventListener("trail-first-cache-logbook",addOffer);
 document.addEventListener("trail-traveller-moved",e=>{
  if(e.detail?.kevin!==1)return;
  document.querySelectorAll("[data-early-kevin-offer]").forEach(n=>n.remove());
  if(!active?.open)refresh();
 });
 window.TrailEarlyKevin={mount(spec){scene=spec;refresh();}};
})();
