(() => {
"use strict";
const auKey="dolphintouch-little-wonders-expedition";
const namespace="dolphintouch-moonwater-photo-memory-v1:";
const route="#moonwater-photo-memory";
const scene="coast-photo-cove";
const coast="moonlight-painted-coast.webp",shore="moonlight-painted-coast-shore.webp";
const vectorNS="http://www.w3.org/2000/svg";
const keyFor=name=>encodeURIComponent(String(name??"").trim().replace(/\s+/g," ").slice(0,40).toLowerCase());
const read=key=>{try{return JSON.parse(localStorage.getItem(key)||"null")}catch{return null}};
const explorer=()=>read(auKey)?.player||"";
const eligible=file=>file===coast||file===shore;
const hasPhoto=(name=explorer())=>{
 const photos=read("dolphintouch-trail-camera-v1:"+keyFor(name))?.photos;
 return Array.isArray(photos)&&photos.slice(0,36).some(p=>eligible(p?.file));
};
const signed=name=>read(namespace+keyFor(name))===true;
const el=(tag,content,cls)=>{const n=document.createElement(tag);if(content)n.textContent=content;if(cls)n.className=cls;return n};
const svg=(tag,attr)=>{const n=document.createElementNS(vectorNS,tag);for(const [key,v] of Object.entries(attr))n.setAttribute(key,v);return n};
let rendered=0;
function waterArt(kind){
 const wide=kind===coast;
 const s=svg("svg",{class:"photo-memory-tide",viewBox:"0 0 600 400",preserveAspectRatio:"none","aria-hidden":"true"});
 const id="photo-memory-water-"+(++rendered);
 const defs=svg("defs",{}),wash=svg("linearGradient",{id,x2:"0",y2:"1"});
 for(const [offset,color,opacity] of [[0,"#30648e",0],[.45,"#3e9aae",.36],[.86,"#8fdcca",.52],[1,"#f9fcff",.6]])wash.append(svg("stop",{offset,"stop-color":color,"stop-opacity":opacity}));
 defs.append(wash);
 const swash=svg("path",{class:"photo-memory-wash",d:wide?
  "M3 106 Q117 110 198 111 T402 123 L491 133 Q444 149 362 150 T180 169 Q124 168 80 179 L0 172 Z":
  "M0 126 L216 128 Q318 133 357 155 Q373 184 314 198 Q296 204 312 216 Q335 226 274 242 Q211 257 189 281 Q153 302 82 303 Q45 303 0 324 Z",fill:"url(#"+id+")"});
 const ripple=svg("path",{class:"photo-memory-foam",d:wide?
  "M5 164 Q64 176 103 166 T180 158 Q221 159 265 149 T358 142 Q414 143 468 133":
  "M1 314 Q54 294 94 292 Q149 287 174 267 Q220 234 277 226 Q316 220 299 209 Q283 200 325 183 Q371 170 331 152",fill:"none","stroke-linecap":"round"});
 const second=svg("path",{class:"photo-memory-foam photo-memory-foam-soft",d:wide?
  "M33 141 Q99 146 171 141 T305 131 T434 125":
  "M0 277 Q117 248 165 237 T248 204 Q289 188 312 174",fill:"none","stroke-linecap":"round"});
 const glint=svg("g",{class:"photo-memory-glint",transform:wide?"translate(461 250)":"translate(430 176)"});
 glint.append(svg("rect",{x:-4,y:-1,width:14,height:5,rx:1.6,fill:"#b68b49",stroke:"#4b2d24","stroke-width":"1"}),svg("path",{d:"M0-4v12m-6-6h12",stroke:"#ffe5a4","stroke-width":"1.4","stroke-linecap":"round"}),svg("path",{d:"M-3 0l6 5m-5 0l4-6",stroke:"#fff4d7","stroke-width":".65"}));
 s.append(defs,swash,second,ripple,glint);return s;
}
function enter(fromAustralia,album){
 if(fromAustralia){
  if(!hasPhoto())return;
  album.close();
  window.dispatchEvent(new Event("moonwater-photo-memory-enter"));
 }else location.assign("trail-of-little-wonders.html"+route);
}
function decorate({photo,frame,album,au}){
 if(!eligible(photo.file))return;
 const view=frame.querySelector(".trail-camera-framing"),composition=view?.querySelector(".trail-camera-composition");
 if(!view||!composition)return;
 view.classList.add("photo-memory-print");
 view.dataset.memoryKind=photo.file===coast?"coast":"shore";
 if(photo.zoom>1.04)composition.classList.add("photo-memory-wide");
 composition.append(waterArt(photo.file));
 const press=el("button",null,"photo-memory-enter");press.type="button";
 press.setAttribute("aria-label","Step into this Moonwater Coast photo");
 const message=el("span",null,"photo-memory-caption");
 const start=el("span","The paper sea is moving…","photo-memory-first");
 const end=el("span","Step into the photo","photo-memory-last");
 message.append(start,end);message.setAttribute("aria-hidden","true");
 press.addEventListener("click",()=>enter(au,album));
 message.addEventListener("click",()=>press.click());
 view.append(press);
 frame.querySelector("figcaption")?.append(message);
}
function brassArt(){
 const s=svg("svg",{viewBox:"0 0 150 82","aria-hidden":"true"});
 const d=svg("defs",{}),g=svg("linearGradient",{id:"photo-cache-brass",x2:"0",y2:"1"});
 for(const [offset,color] of [[0,"#fff0a3"],[.24,"#bc8a45"],[.59,"#87602e"],[.86,"#d7ac64"],[1,"#4c352a"]])g.append(svg("stop",{offset,"stop-color":color}));
 d.append(g);
 s.append(d,svg("ellipse",{cx:76,cy:71,rx:63,ry:7,fill:"#030817",opacity:".62"}),
 svg("path",{d:"M23 19Q73 6 124 19L137 28V59Q134 66 124 68H27Q15 66 13 57V30Z",fill:"url(#photo-cache-brass)",stroke:"#3c2a22","stroke-width":3}),
 svg("path",{d:"M15 33Q73 40 135 32 M25 21Q74 12 123 22 M26 62H126",fill:"none",stroke:"#e7bd70","stroke-width":2,opacity:".8"}),
 svg("rect",{x:65,y:35,width:21,height:20,rx:4,fill:"#5c432b",stroke:"#f2cd7e","stroke-width":2}),
 svg("circle",{cx:75.5,cy:43,r:2.4,fill:"#f8e1a1"}),svg("path",{d:"M75.5 44v5",stroke:"#f8e1a1","stroke-width":1.8}),
 svg("path",{d:"M35 48q7-7 15 0m-16 5q8-7 19 0m46-5q8-7 16 0m-18 5q11-7 20 0",stroke:"#e8c27e",opacity:".82",fill:"none","stroke-linecap":"round"}));
 return s;
}
function mountCache({stage,markers,foot,note,name}){
 const owner=keyFor(name);
 const marker=el("button",null,"photo-memory-hide");
 marker.type="button";marker.setAttribute("aria-label","Look under the flat sandstone rock");marker.title="Look under the flat sandstone rock";
 marker.append(el("span",null,"photo-memory-latch"));markers.append(marker);
 const hint=el("button","Look for a glint under the flat rock","quiet photo-memory-hint");hint.type="button";
 foot.append(hint);
 let panel;
 hint.onclick=()=>{
  marker.classList.add("photo-memory-hint-on");
  note.textContent="Look on the right, in the dark gap just below the sandstone shelf.";
  marker.focus({preventScroll:true});
 };
 marker.onclick=()=>{
  if(panel?.isConnected){panel.querySelector("button")?.focus();return;}
  stage.classList.add("moment-view");
  stage.style.setProperty("--moment-at","76% 72%");
  stage.dataset.moment="photo-memory";
  marker.hidden=true;hint.hidden=true;
  note.textContent="A tiny brass box slides free from the dry gap.";
  panel=el("section",null,"photo-memory-cache");
  panel.setAttribute("aria-label","The Borrowed Tide Cache");
  const art=el("div",null,"photo-memory-cache-art");art.append(brassArt());
  const copy=el("div",null,"photo-memory-cache-copy");
  copy.append(el("p","MW‑07 · MINIATURE CACHE","photo-memory-cache-id"),el("h3","The Borrowed Tide Cache"));
  const logLine=el("p",signed(name)?"You’ve already signed this little logbook.":"You lift the lid. Inside is a folded logbook, dry and warm as paper left in the sun.");
  const log=el("button","Sign the logbook","cache-action");log.type="button";log.hidden=signed(name);
  const back=el("button","Tuck the box back under the rock","quiet");back.type="button";
  back.onclick=()=>{
   stage.classList.remove("moment-view");stage.removeAttribute("data-moment");
   marker.hidden=false;hint.hidden=false;panel.remove();
   note.textContent="You slide the little box back into its hiding place.";
   marker.focus({preventScroll:true});
  };
  log.onclick=()=>{
   if(owner!==keyFor(explorer())){logLine.textContent="Your explorer has changed. Reopen the photo to sign.";return;}
   try{localStorage.setItem(namespace+owner,"true")}catch{logLine.textContent="This browser couldn’t save your signature.";return;}
   log.hidden=true;
   logLine.textContent=(name||"Trail Explorer")+" signed the logbook. One little secret, kept safe from the tide.";
   back.focus();
  };
  copy.append(logLine,log,back);panel.append(art,copy);foot.append(panel);
  (log.hidden?back:log).focus({preventScroll:true});
  if(panel.getBoundingClientRect().bottom>innerHeight)panel.scrollIntoView({block:"nearest",behavior:"auto"});
 };
}
window.MoonwaterPhotoMemory={decorate,hasPhoto,mountCache,scene,route};
})();
