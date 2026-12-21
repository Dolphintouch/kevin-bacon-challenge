(() => {
"use strict";
const qs=new URLSearchParams(location.search),gate=document.querySelector("#between-maps");
if(!gate||!window.TrailTravellingTags)return;
const regions={au:"Australia",uk:"England",de:"Germany",us:"United States",nl:"Netherlands",sc:"Scotland"};
const AU="dolphintouch-little-wonders-expedition";
const read=(k)=>{try{return JSON.parse(localStorage.getItem(k)||"null");}catch{return null;}};
const owner=()=>String(read(AU)?.player||"").trim().replace(/\s+/g," ").slice(0,40).toLowerCase();
const saveKey=()=> "dolphintouch-between-maps-v1:"+encodeURIComponent(owner());
const earned=()=>read(saveKey())?.signed===true;
const postcards=Object.keys(regions).flatMap(region=>{
 const items=window.TrailTravellingTags.postcards(region);
 return items.map(p=>({...p,region}));
}).filter(p=>Number.isInteger(p.kevin)&&p.kevin>=1&&p.kevin<=6&&p.place&&/^(?:assets\/)?[a-z0-9-]+\.(?:webp|png|jpe?g)$/i.test(p.art))
 .sort((a,b)=>(b.date||0)-(a.date||0)||a.kevin-b.kevin);
const preferred=postcards.find(p=>p.region===qs.get("card-region")&&String(p.kevin)===qs.get("card-kevin")&&p.place===qs.get("card-place"));
const post=preferred||postcards[0];
if(!post)return;
const h=(tag,cls,copy)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(copy)n.textContent=copy;return n;};
const btn=(label,action,cls="between-button")=>{const b=h("button",cls,label);b.type="button";b.onclick=action;return b;};
const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const trigger=h("div","between-discovery");
const trail=h("span","between-eyebrow","✦ A mark on your postcard");
const heading=h("h2",null,"Something shines through the atlas");
const description=h("p",null,"Set your postcard from "+post.place+" against the moonlight. The little star punch lines up with something on the map.");
const status=h("p","between-completion");status.setAttribute("role","status");
const summon=btn("Hold Kevin #"+post.kevin+"’s postcard over the atlas",reveal);
trigger.append(trail,heading,description,summon,status);gate.append(trigger);gate.hidden=false;
const map=document.querySelector(".map.global");
const projection=h("div","between-projection");projection.setAttribute("aria-hidden","true");projection.hidden=true;
const card=h("div","between-postcard"),art=h("img");
art.src=post.art;art.alt="";card.append(art,h("span",null,post.place));
const ns="http://www.w3.org/2000/svg",sky=document.createElementNS(ns,"svg"),line=document.createElementNS(ns,"path"),outline=document.createElementNS(ns,"path");
sky.setAttribute("viewBox","0 0 960 430");sky.setAttribute("preserveAspectRatio","none");
const path="M 826 302 C 790 276 751 330 657 298 S 539 137 493 115";
for(const p of [outline,line]){p.setAttribute("d",path);p.setAttribute("pathLength","1");sky.append(p);}
outline.setAttribute("class","between-ray-halo");line.setAttribute("class","between-ray");
const beacon=h("span","between-atlas-beacon","✦");projection.append(sky,beacon,card);map?.append(projection);
const go=btn("Follow the moonlit trail",()=>show("ocean"));go.hidden=true;trigger.insertBefore(go,status);
function syncStatus(){status.textContent=earned()?"✓ The Cache Between Maps logbook is signed. You can visit it again.":"";}
syncStatus();
function reveal(){
 projection.hidden=false;go.hidden=false;summon.hidden=true;
 heading.textContent="A trail the atlas never showed you";
 description.textContent="Light slips through the star punch and runs from Australia towards England. Follow it without leaving your explorer save.";
 status.textContent="The hidden trail has appeared. "+(earned()?"You’ve signed this cache before.":"");
 if(!reduced())projection.animate?.([{opacity:0},{opacity:1}],{duration:600,easing:"ease-out"});
 go.focus({preventScroll:true});
 gate.scrollIntoView({block:"start",behavior:reduced()?"instant":"smooth"});
}
const dialog=h("dialog","between-dialog");
const shell=h("div","between-shell"),header=h("header","between-head"),name=h("h2",null,"The Cache Between Maps");
name.id="between-title";dialog.setAttribute("aria-labelledby",name.id);
const close=btn("Close to atlas",()=>dialog.close(),"between-close");
const visual=h("div","between-visual"),body=h("div","between-body"),sceneTitle=h("h3"),copy=h("p"),actions=h("div","between-actions");
body.append(sceneTitle,copy,actions);
header.append(name,close);shell.append(header,visual,body);dialog.append(shell);document.body.append(dialog);
dialog.addEventListener("close",()=>{visual.replaceChildren();syncStatus();go.focus({preventScroll:true});});
const source={
 ocean:["moonlight-painted-coast-headland-open-sea.webp","Moonlit open ocean far beyond the coast"],
 falls:["mistwood-falls.webp","Water tumbling over ledges into an English woodland pool"],
 roots:["between-maps-root-cache.webp","A brass-trimmed chest in a moonlit chamber beneath tangled oak roots"]
};
function sceneArt(stage){
 const img=h("img","between-scene");img.src=source[stage][0];img.alt=source[stage][1];
 if(stage==="roots")img.onerror=()=>{if(!img.src.endsWith("mistwood-hollow.webp"))img.src="mistwood-hollow.webp";};
 visual.className="between-visual between-"+stage;visual.replaceChildren(img);
}
function show(stage){
 if(!dialog.open)dialog.showModal();
 actions.replaceChildren();sceneArt(stage==="log"?"roots":stage);
 if(stage==="ocean"){
  sceneTitle.textContent="Moonwater, far offshore";
  copy.textContent="A silver wake cuts across the open sea. Look out beyond the headland.";
  const whale=h("img","between-whale");whale.src="moonlight-headland-humpback.webp";whale.alt="";whale.setAttribute("aria-hidden","true");
  const spray=h("span","between-spray");spray.setAttribute("aria-hidden","true");
  visual.append(whale,spray);
  actions.append(btn("Watch the humpback breach",()=>{
   const foam=h("span","between-whitewater");foam.setAttribute("aria-hidden","true");visual.append(foam);
   visual.classList.add("is-breaching");actions.replaceChildren();copy.textContent="The humpback comes down in a burst of white water. The splash becomes the spray of a waterfall.";
   const next=()=>{if(dialog.open&&visual.classList.contains("is-breaching"))show("falls");};
   if(reduced()){next();return;}
   const flow=foam.animate?.([{opacity:0,transform:"scale(.2)"},{opacity:0,transform:"scale(.28)",offset:.67},{opacity:1,transform:"scale(2.6)"}],{duration:2250,fill:"forwards",easing:"ease-in-out"});
   if(flow)flow.finished.then(next,()=>{});else next();
  }));
 }
 if(stage==="falls"){
  sceneTitle.textContent="England, on the other side of the splash";
  copy.textContent="The salt air gives way to the smell of wet leaves. Behind the curtain of water, old oak roots lean over a dry little passage.";
  const mist=h("span","between-falls-light");mist.setAttribute("aria-hidden","true");visual.append(mist);
  if(!reduced())visual.animate?.([{opacity:.3},{opacity:1}],{duration:620,easing:"ease-out"});
  actions.append(btn("Duck beneath the oak roots",()=>show("roots")));
 }
 if(stage==="roots"){
  sceneTitle.textContent="The room beneath the roots";
  copy.textContent="A little chest waits on the slate shelf. Its brass latch is warm where the moonlight touches it.";
  const hit=btn("Lift the brass latch",()=>show("log"),"between-hotspot");hit.title="Lift the brass latch";hit.textContent="⌕";hit.setAttribute("aria-label","Lift the brass latch on the chest");visual.append(hit);
  actions.append(btn("Open the chest",()=>show("log")),btn("Back to the waterfall",()=>show("falls"),"between-close"));
 }
 if(stage==="log"){
  sceneTitle.textContent="The secret logbook";
  copy.textContent="Inside is a little tide-mark pressed in silver. The pages smell of salt and oak.";
  const log=h("div","between-log");log.append(h("span","between-eyebrow","✦  Cache log  ✦"),h("strong",null,"The Cache Between Maps"),h("p",null,"One splash. Two shores."));
  const signed=h("p","between-log-status",earned()?"✓ Already signed in your trail save.":"Sign to stamp your trail save. Nothing is posted publicly.");
  signed.setAttribute("role","status");const seal=h("span","between-log-seal","☽");seal.setAttribute("aria-label","Moon-and-Tide seal");seal.hidden=!earned();log.append(seal,signed);visual.append(log);
  if(!earned()){
   const sign=btn("Sign the secret logbook",()=>{
    try{localStorage.setItem(saveKey(),JSON.stringify({signed:true}));if(!earned())throw Error("not saved");}
    catch{signed.textContent="This browser couldn’t save the signature. You can try again.";return;}
    signed.textContent="✓ Signed. The Moon-and-Tide seal is yours.";
    sign.hidden=true;seal.hidden=false;syncStatus();leave.focus({preventScroll:true});
   });
   actions.append(sign);
  }
  const leave=btn("Back to the atlas",()=>dialog.close());actions.append(leave);
 }
 actions.querySelector("button")?.focus({preventScroll:true});
}
})();
