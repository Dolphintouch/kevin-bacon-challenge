(() => {
"use strict";
const AU="dolphintouch-little-wonders-expedition", UK="dolphintouch-mistwood-v1:", US="dolphintouch-american-v1:";
const get=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch{return null}};
const chapters=[
 ["Australia","trail-of-little-wonders.html","Moonlight Expedition"],
 ["United Kingdom","mistwood-expedition.html","Mistwood Expedition"],
 ["USA","starlit-american-expedition.html","Starlit American Trail"]
];
const stamps=[
 {chapter:0,title:"Ghost Gum",stop:"Lanternwood",color:"#bfdbac",mark:"M13 30C14 15 26 9 39 10C37 23 25 35 13 30ZM11 37L29 17"},
 {chapter:0,title:"Moonheart",stop:"Moonlight Chest",color:"#ffdaa1",mark:"M31 9C14 9 8 22 14 32C21 44 39 39 41 30C27 33 21 20 31 9Z"},
 {chapter:1,title:"Beck Dipper",stop:"Whispering Falls",color:"#a9e5e7",mark:"M10 29L21 23C22 13 36 12 37 21L43 23L37 26C35 36 20 38 16 31ZM7 40Q13 36 19 40T31 40T43 40"},
 {chapter:1,title:"Heather Star",stop:"Star Observatory",color:"#debdfa",mark:"M24 40V15M24 30Q9 27 12 18Q20 18 24 29M24 24Q39 22 36 12Q27 13 24 23M24 36Q40 34 39 28Q30 28 24 36"},
 {chapter:2,title:"The Music Connection",stop:"Lanterns on the Savannah",color:"#ffcb94",mark:"M18 34V15L38 10V29M18 15L38 10M18 34C18 27 6 31 7 37C8 43 18 41 18 34ZM38 29C38 22 26 26 27 32C28 38 38 36 38 29Z"},
 {chapter:2,title:"James River Star",stop:"Starlight on the James",color:"#afd7ff",mark:"M24 8L29 20L42 24L29 28L24 40L19 28L6 24L19 20Z"}
];
const journeys=["kevin-1.html","kevin-2.html","adventures.html","kevin-4.html","american-adventure.html","germany.html"];
const rowId="six-kevin-reward";
const find=(s,i)=>Array.isArray(s?.found)&&s.found.includes(i);
const seal=(s,i)=>Array.isArray(s?.seals)&&Array.from({length:i+1},(_,j)=>j).every(j=>s.seals.includes(j));
function read(){
 const au=get(AU), who=encodeURIComponent((typeof au?.player==="string"?au.player:"").trim().slice(0,40).toLowerCase());
 const uk=get(UK+who),usa=get(US+who),won=au?.won===true&&[0,1,2].every(i=>find(au,i)),ukDone=won&&seal(uk,2);
 return {name:au?.player, collected:[find(au,1),won,won&&seal(uk,0),ukDone,ukDone&&seal(usa,0),ukDone&&seal(usa,2)]};
}
const make=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e};
function tagPortrait(i,earned){
 const frame=make("span",null,"kevin-tag-portrait");frame.dataset.earned=String(earned);
 const im=make("img");im.src="kevin-passport-"+(i+1)+".webp";im.alt=i===5?"Kevin #6: The Celebrity Connection, photographed by gerd9999":"Front of Dolphintouch’s real Kevin #"+(i+1)+" Travel Bug";im.decoding="async";im.width=54;im.height=64;
 frame.append(im);
 if(!earned){const star=make("span","✧","kevin-tag-lock");star.setAttribute("aria-hidden","true");frame.append(star);}
 return frame;
}
function medallion(i,earned){
 const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
 svg.setAttribute("viewBox","0 0 48 48");svg.setAttribute("aria-hidden","true");svg.setAttribute("focusable","false");svg.setAttribute("fill","none");svg.setAttribute("stroke","currentColor");
 const p=document.createElementNS(svg.namespaceURI,"path");p.setAttribute("d",earned?stamps[i].mark:"M18 21V17a6 6 0 1 1 12 0v4M14 21h20v15H14ZM24 27v4");p.setAttribute("stroke-width","1.9");p.setAttribute("stroke-linecap","round");p.setAttribute("stroke-linejoin","round");svg.append(p);
 const icon=make("span",null,"kevin-medallion");icon.append(svg);return icon;
}
function reward(i,host){
 if(!host)return;
 if(host.id===rowId){host.replaceChildren();host.hidden=i<0;}
 if(i<0)return;
 const spec=stamps[i],row=make("div",null,"kevin-reward");row.style.setProperty("--kevin-foil",spec.color);
 const words=make("div",null,"kevin-reward-copy");
 words.append(make("small","Travel Bug stamp · added to your passport"),make("strong","Kevin #"+(i+1)+" · "+spec.title));
 if(i===0)words.append(make("span","You can still carry this Kevin onward from Cache contents."));
 row.append(tagPortrait(i,true),words);host.append(row);
}
function mount(){
 const open=document.querySelector("[data-kevin-passport]");if(!open)return;
 const style=make("style");
 style.textContent=`
 #kevin-passport-dialog{width:min(47rem,calc(100% - 1rem));max-height:calc(100dvh - 1rem);max-width:none;box-sizing:border-box;overflow:auto;color:#f8ebcb;background:radial-gradient(ellipse at 50% 0%,#34304d,#141b2d 68%);border:1px solid #9b815c;border-radius:1rem;padding:clamp(.85rem,3vw,1.6rem);box-shadow:0 18px 80px #060712}
 #kevin-passport-dialog::backdrop{background:#090a16d9;backdrop-filter:blur(5px)}
 .kevin-passport-head{display:flex;align-items:start;justify-content:space-between;gap:.65rem}.kevin-passport-head h2{margin:0;color:#ffe0a2;font:700 clamp(1.35rem,4vw,2.2rem)/1.15 Georgia,serif}
 .kevin-passport-head button{min-height:44px;flex:none}.kevin-passport-note{font-size:.93rem;margin:.7rem 0}.kevin-stage-title{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:.4rem;margin:.9rem 0 .4rem}.kevin-stage-title h3{margin:0;color:#f6dcaa;font:700 1.16rem Georgia,serif}.kevin-stage-title a{display:inline-flex;align-items:center;min-height:35px;color:#c6eddb}
 .kevin-stamps{display:grid;grid-template-columns:1fr 1fr;gap:.55rem}.kevin-stamp,.kevin-reward{display:flex;align-items:center;gap:.68rem;background:#080e1f53;border:1px solid #b795666e;border-radius:.7rem;padding:.65rem;min-width:0}.kevin-stamp[data-earned=false]{border-style:dashed;opacity:.82}
 #kevin-passport-dialog a.kevin-stamp{color:inherit;text-decoration:none;transition:border-color .16s,background-color .16s}
 #kevin-passport-dialog a.kevin-stamp:hover,#kevin-passport-dialog a.kevin-stamp:focus-visible{border-color:#ffe0a2;background-color:#3b3458;opacity:1}
 #kevin-passport-dialog a.kevin-stamp:focus-visible{outline:2px solid #ffe0a2;outline-offset:2px}
 #kevin-passport-dialog .kevin-journey-link{color:#c6eddb;text-decoration:underline;text-underline-offset:.15em;margin-top:.14rem}
 .kevin-reward{margin:.55rem 0}.kevin-medallion{flex:0 0 auto;display:grid;place-items:center;color:var(--kevin-foil,#c3b3cf);width:2.35rem;height:2.7rem;border:1px solid currentColor;border-radius:.55rem;background:linear-gradient(145deg,#ffffff16,transparent);box-shadow:inset 0 0 0 2px #14182b,0 0 .75rem #e1b67025}.kevin-medallion svg{width:1.9rem}
 .kevin-reward-copy{display:grid;gap:.12rem;min-width:0}.kevin-reward-copy strong{color:var(--kevin-foil,#f8ebcb);font-size:.96rem}.kevin-reward-copy small,.kevin-reward-copy span{font-size:.79rem;color:#e2d7e5}
 .kevin-tag-portrait{position:relative;flex:0 0 auto;display:grid;place-items:center;width:3.65rem;height:4.25rem;background:#101427;border:1px solid #a98d657a;border-radius:.48rem;overflow:hidden;box-shadow:0 2px 7px #07091186}
 .kevin-tag-portrait img{height:100%;width:100%;min-height:0;display:block;object-fit:contain}
 .kevin-tag-portrait[data-earned=true]{border-color:var(--kevin-foil,#eac68d)}
 .kevin-tag-portrait[data-earned=false] img{filter:saturate(.78)}
 .kevin-tag-lock{position:absolute;right:1px;bottom:1px;display:grid;place-items:center;padding:0 .2rem;min-width:1.1rem;height:1.16rem;border:1px solid #c5ad7c78;border-radius:.34rem;background:#151831ed;color:#ffebb2;font:700 .9rem/1 Georgia,serif}
 .kevin-constellation{margin:.8rem 0 0;color:#facd82;letter-spacing:.11em;font-weight:700}.kevin-constellation.complete{animation:kevin-glow 1.5s ease-out both}
 @keyframes kevin-glow{50%{text-shadow:0 0 14px #ffd887}100%{text-shadow:0 0 5px #ffd88785}}
 @media(max-width:450px){.kevin-stamps{grid-template-columns:1fr}.kevin-stamp{padding:.48rem}}
 @media(prefers-reduced-motion:reduce){.kevin-constellation.complete{animation:none}}
 `;
 document.head.append(style);
 const dialog=make("dialog");dialog.id="kevin-passport-dialog";dialog.setAttribute("aria-labelledby","kevin-passport-title");
 const header=make("div",null,"kevin-passport-head"),title=make("h2","Six Kevins passport"),close=make("button","Close","quiet");
 title.id="kevin-passport-title";close.type="button";close.onclick=()=>dialog.close();close.autofocus=true;header.append(title,close);
 const progress=make("p",null,"kevin-constellation");progress.setAttribute("role","status");
 const hint=make("p","Two Kevins are tucked into each map’s caches. Log a cache to earn its stamp, or tap any Kevin to read the real Travel Bug’s story in a new tab.","kevin-passport-note");
 const gallery=make("div");const note=make("p","These are in-game collectibles. All six portraits show the real Travel Bug fronts. Kevin #6 photo by Helmut (gerd9999). Finds stay in this browser and don’t change real Travel Bug logs.","kevin-passport-note");
 dialog.append(header,progress,hint,gallery,note);document.body.append(dialog);
 function render(){
  const {name,collected}=read(),n=collected.filter(Boolean).length;
  progress.textContent=collected.map(x=>x?"✦":"✧").join(" ")+" · "+n+" / 6 Kevins"+(n===6?" · Collection complete!":"");
  progress.classList.toggle("complete",n===6);
  title.textContent=name?"Six Kevins passport · "+name:"Six Kevins passport";
  gallery.replaceChildren();
  chapters.forEach(([region,url,label],c)=>{
   const bar=make("div",null,"kevin-stage-title"),h=make("h3",region),a=make("a",label+" →");a.href=url;bar.append(h,a);
   const deck=make("div",null,"kevin-stamps");
   stamps.forEach((s,i)=>{
    if(s.chapter!==c)return; const found=collected[i],card=make("a",null,"kevin-stamp");card.dataset.earned=String(found);
    card.href=journeys[i];card.target="_blank";card.rel="noopener";
    card.setAttribute("aria-label","Kevin #"+(i+1)+" · "+(found?"Found at "+s.stop:"Not found in the game")+" · Read the real Travel Bug’s journey (opens in a new tab)");
    if(found)card.style.setProperty("--kevin-foil",s.color);
    const text=make("div",null,"kevin-reward-copy");
    text.append(make("strong",found?"Kevin #"+(i+1)+" · "+s.title:"Kevin #"+(i+1)+" · Not found"),make("small",found?"Found at "+s.stop:"Hidden in a cache on this map"));
    text.append(make("small","Read the real journey ↗","kevin-journey-link"));
    card.append(tagPortrait(i,found),text);deck.append(card);
   });
   gallery.append(bar,deck);
  });
 }
 open.addEventListener("click",()=>{render();if(!dialog.open)dialog.showModal()});
}
window.KevinSix={read,reward};
document.addEventListener("DOMContentLoaded",mount,{once:true});
})();