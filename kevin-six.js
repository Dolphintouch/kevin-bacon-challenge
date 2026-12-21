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
 const uk=get(UK+who),usa=get(US+who),won=au?.won===true&&[0,1,2].every(i=>find(au,i)),access=window.TrailReset?.access(au?.player,au,uk)??{uk:won,us:won&&seal(uk,2)},ukDone=access.uk&&seal(uk,2);
 return {name:au?.player, collected:[find(au,1),won,access.uk&&seal(uk,0),ukDone,access.us&&seal(usa,0),access.us&&seal(usa,2)]};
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
 words.append(make("span","Look under Travellers at this cache to carry or leave a Kevin."));
 row.append(tagPortrait(i,true),words);host.append(row);
}

function constellationScene(postcard=false){
 const svg=(tag,attrs={})=>{const e=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));return e;};
 const label=(parent,txt,x,y,attrs={})=>{const e=svg("text",{x,y,"text-anchor":"middle",fill:"#fff0cb",...attrs});e.textContent=txt;parent.append(e);return e;};
 const sky=svg("svg",{viewBox:"0 0 800 480",width:"800",height:"480",role:"img",class:"kevin-night-sky","aria-label":"Six stamps illuminate a route from Australia through the United Kingdom to the USA."});
 const defs=svg("defs");const grad=svg("linearGradient",{id:"kevin-night-ink",x2:"0",y2:"1"});grad.append(svg("stop",{"stop-color":"#111831"}),svg("stop",{offset:"1","stop-color":"#302656"}));defs.append(grad);sky.append(defs);
 sky.append(svg("rect",{width:800,height:480,rx:18,fill:"url(#kevin-night-ink)"}),svg("rect",{x:13,y:13,width:774,height:454,rx:13,fill:"none",stroke:"#d9bb80","stroke-opacity":.74}));
 for(let i=0;i<97;i++){const x=23+(i*137.9)%754,y=24+(i*i*13.47)%421;sky.append(svg("circle",{cx:x,cy:y,r:(i%7===0?2.3:.85),fill:i%3===0?"#b9d8ff":"#ffe1a4",opacity:(.22+i%6*.11).toFixed(2)}));}
 label(sky,"SIX KEVINS PASSPORT",400,56,{"font-family":"Georgia,serif","font-size":25,"letter-spacing":4});
 label(sky,"The Trail of Little Wonders",400,89,{"font-family":"Georgia,serif","font-size":18,fill:"#c7dded"});
 const outline=svg("g",{fill:"#506383",stroke:"#a0afca","stroke-width":1.15,opacity:.52});
 const lands=["M76 192l24-19 30 2 27-25 50 8 27 20-15 22-24 6-21 24-16-13-9 7-15-21-30-2-17 11Z","M171 239l20-10 26 13 17 23-14 34-12 38-19-18-4-32-13-10Z","M389 180l20-21 33 4 21-17 71-8 42 12 30 1 18 24-33 18-21 36-29-9-18-17-24 22-17-14-5-18-13 12-24-18-17 12Z","M394 212l43-7 34 22-17 35-8 37-21-2-14-36-22-20Z","M606 269l22-20 36-9 34 26-3 27-23 14-29-12-18 11-21-12Z","M362 170l5-16 7 4 4 13-13 7Z"];
 for(const d of lands)outline.append(svg("path",{d}));sky.append(outline);
 const route=svg("path",{d:"M651 275Q570 111 374 176Q259 77 165 195",fill:"none",stroke:"#ffd489","stroke-width":3.2,"stroke-linecap":"round",pathLength:100,class:"kevin-sky-route"});
 sky.append(svg("path",{d:route.getAttribute("d"),fill:"none",stroke:"#d1bfea","stroke-width":1.6,"stroke-dasharray":"3 8",opacity:.63}),route);
 [[651,275,"Australia",320],[374,176,"United Kingdom",210],[165,195,"USA",236]].forEach(([x,y,name,ly],i)=>{
  const g=svg("g",{class:"kevin-sky-port",style:"--kevin-delay:"+(1.06+i*.27)+"s"});
  g.append(svg("circle",{cx:x,cy:y,r:14,fill:"#ffd98f",opacity:.25}),svg("circle",{cx:x,cy:y,r:5.5,fill:"#fff1c1",stroke:"#fff6d3","stroke-width":1.5}));
  label(g,name,x,ly,{"font-family":"system-ui,sans-serif","font-size":17,"font-weight":700,"paint-order":"stroke",stroke:"#141b30","stroke-width":3});sky.append(g);
 });
 const poses=[[625,356],[678,356],[345,260],[399,260],[138,287],[192,287]];
 stamps.forEach(({color,mark},i)=>{
  const [x,y]=poses[i],g=svg("g",{transform:"translate("+x+" "+y+")"});
  const stamp=svg("g",{class:"kevin-sky-stamp",style:"--kevin-delay:"+(.08+i*.105)+"s"});
  stamp.append(svg("circle",{cx:0,cy:0,r:23,fill:"#1a2037",stroke:color,"stroke-width":2}),svg("path",{d:mark,transform:"translate(-13 -13) scale(.54)",fill:"none",stroke:color,"stroke-width":2.6,"stroke-linecap":"round","stroke-linejoin":"round"}));
  label(stamp,String(i+1),0,38,{"font-family":"Georgia,serif","font-size":15,fill:color});g.append(stamp);sky.append(g);
 });
 label(sky,"Australia  →  United Kingdom  →  USA",400,422,{"font-family":"system-ui,sans-serif","font-size":18});
 label(sky,postcard?"All six found · Dolphintouch":"All six found",400,447,{"font-family":"Georgia,serif","font-size":15,fill:"#b6cccb"});
 return sky;
}
function skyFinale(){
 const panel=make("section",null,"kevin-sky-finale");panel.setAttribute("aria-label","All six stamps collected");
 const h=make("h3","Six stamps, one sky"), words=make("p","Your stamps light a path from Australia to the United Kingdom and on to the USA.");
 const art=make("div",null,"kevin-sky-art");art.append(constellationScene());
 const actions=make("div",null,"kevin-sky-actions"), replay=make("button","Replay the sky","quiet"), download=make("button","Save postcard","quiet"),status=make("p",null,"kevin-postcard-status");status.setAttribute("role","status");
 replay.type=download.type="button";
 const draw=()=>{if(matchMedia("(prefers-reduced-motion: reduce)").matches){replay.hidden=true;return;}art.classList.remove("kevin-sky-animate");void art.offsetWidth;art.classList.add("kevin-sky-animate")};
 replay.onclick=draw;
 download.onclick=()=>{
  try{
   const svg=constellationScene(true),xml=new XMLSerializer().serializeToString(svg);
   const url=URL.createObjectURL(new Blob([xml],{type:"image/svg+xml;charset=utf-8"}));
   const image=new Image();
   image.onload=()=>{
    try{
     const canvas=document.createElement("canvas");canvas.width=1600;canvas.height=960;
     const ctx=canvas.getContext("2d");if(!ctx)throw Error("missing canvas");
     ctx.drawImage(image,0,0,1600,960);
     const anchor=make("a");anchor.href=canvas.toDataURL("image/png");anchor.download="Six-Kevins-Starlight-Postcard.png";document.body.append(anchor);anchor.click();anchor.remove();status.textContent="Postcard ready in your downloads.";
    }catch{offerSVG(xml);}finally{URL.revokeObjectURL(url);}
   };
   image.onerror=()=>{URL.revokeObjectURL(url);offerSVG(xml);};image.src=url;
  }catch{status.textContent="Couldn’t save this postcard. Try again in another browser.";}
 };
 function offerSVG(xml){
  const a=make("a","Download the postcard as SVG");const u=URL.createObjectURL(new Blob([xml],{type:"image/svg+xml;charset=utf-8"}));a.href=u;a.download="Six-Kevins-Starlight-Postcard.svg";status.replaceChildren(a);a.onclick=()=>setTimeout(()=>URL.revokeObjectURL(u),2000);
 }
 actions.append(download,replay);panel.append(h,words,art,actions,status);return {panel,draw};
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

 .kevin-sky-finale{margin:1rem 0;padding:.78rem;border:1px solid #b69b688a;border-radius:.82rem;background:#20263f}
 .kevin-sky-finale h3{margin:.12rem 0;color:#ffe4b0;font:700 1.35rem Georgia,serif}.kevin-sky-finale p{margin:.45rem 0;color:#ebe6da;font-size:.9rem}
 .kevin-sky-art{overflow:hidden}.kevin-night-sky{display:block;width:100%;height:auto;border-radius:.6rem}.kevin-sky-actions{display:flex;flex-wrap:wrap;gap:.4rem;margin-top:.55rem}.kevin-sky-actions button,.kevin-postcard-status a{min-height:44px}
 .kevin-sky-animate .kevin-sky-stamp{animation:kevin-stamp-rise .82s var(--kevin-delay) cubic-bezier(.2,.75,.29,1) both}
 .kevin-sky-animate .kevin-sky-route{animation:kevin-route-sky 1.18s 1.06s ease-in-out both}
 .kevin-sky-animate .kevin-sky-port{animation:kevin-sky-port .48s var(--kevin-delay) ease-out both}
 @keyframes kevin-stamp-rise{from{opacity:0;transform:translateY(122px) scale(.5)}to{opacity:1;transform:none}}
 @keyframes kevin-route-sky{from{stroke-dasharray:0 100}to{stroke-dasharray:100 0}}
 @keyframes kevin-sky-port{from{opacity:.32}to{opacity:1}}
 @media(prefers-reduced-motion:reduce){.kevin-sky-animate :is(.kevin-sky-stamp,.kevin-sky-route,.kevin-sky-port){animation:none}}
 @media(max-width:450px){.kevin-stamps{grid-template-columns:1fr}.kevin-stamp{padding:.48rem}}
 @media(prefers-reduced-motion:reduce){.kevin-constellation.complete{animation:none}}
 `;
 document.head.append(style);
 const dialog=make("dialog");dialog.id="kevin-passport-dialog";dialog.setAttribute("aria-labelledby","kevin-passport-title");
 const header=make("div",null,"kevin-passport-head"),title=make("h2","Six Kevins passport"),close=make("button","Close","quiet");
 title.id="kevin-passport-title";close.type="button";close.onclick=()=>dialog.close();close.autofocus=true;header.append(title,close);
 const progress=make("p",null,"kevin-constellation");progress.setAttribute("role","status");
 const hint=make("p","Two Kevins start in the caches on each of the three original maps. Sign a logbook to earn its stamp. You can also carry the virtual tag and leave it in another signed hide. Tap a portrait for the real Travel Bug’s story.","kevin-passport-note");
 const award=make("div"),gallery=make("div");const note=make("p","These are in-game collectibles. All six portraits show the real Travel Bug fronts. Kevin #6 photo by Helmut (gerd9999). Finds stay in this browser and don’t change real Travel Bug logs.","kevin-passport-note");
 dialog.append(header,progress,award,hint,gallery,note);document.body.append(dialog);
 let cueFinale=null;
 function render(){
  const {name,collected}=read(),n=collected.filter(Boolean).length;
  progress.textContent=collected.map(x=>x?"✦":"✧").join(" ")+" · "+n+" / 6 Kevins"+(n===6?" · Collection complete!":"");
  progress.classList.toggle("complete",n===6);
  title.textContent=name?"Six Kevins passport · "+name:"Six Kevins passport";
  award.replaceChildren();cueFinale=null;
  if(n===6){const finale=skyFinale();award.append(finale.panel);cueFinale=finale.draw;}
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
 open.addEventListener("click",()=>{render();if(!dialog.open)dialog.showModal();cueFinale?.()});
}
window.KevinSix={read,reward};
document.addEventListener("DOMContentLoaded",mount,{once:true});
})();