(()=>{"use strict";
const PREFIX="dolphintouch-micro-worlds-v1:";
const records={
 au:{country:"Australia",scene:"Fernlight Hollow",title:"A tiny jumper among the leaves",name:"Springtails",asset:"micro-world-au-springtails.webp",alt:"A painterly close-up of tiny springtails with six legs on damp leaf litter.",hint:"The fallen leaves look very still, but something smaller than a grain of rice is moving.",note:"Springtails are usually just a few millimetres long. Many leap using a little forked springing organ tucked beneath the body. They feed on tiny fungi, microbes and decaying matter, helping to recycle the leaf litter.",source:"Australian Museum · What do springtails look like?",url:"https://australian.museum/learn/species-identification/ask-an-expert/what-do-springtails-look-like/"},
 uk:{country:"England",scene:"Fern bank",title:"The fern's secret golden dots",name:"Fern sori",asset:"micro-world-uk-fern-sori.webp",alt:"A richly painted underside of a green fern frond with golden-brown clusters of sori.",hint:"A frond curves over the quiet bank. Look closely beneath the green leaflets.",note:"Those rusty little clusters are called sori. A fern's spores develop in tiny spore cases grouped into sori, often on the underside of its fronds. The spores can be carried away by the wind; ferns have no flowers or seeds.",source:"Woodland Trust · Scaly male fern",url:"https://www.woodlandtrust.org.uk/trees-woods-and-wildlife/plants/ferns/scaly-male-fern/"},
 de:{country:"Germany",scene:"The Mossback Bridge",title:"A world inside a drop of water",name:"Tardigrades",asset:"micro-world-de-water-bear.webp",alt:"An artistic microscope-scale illustration of a plump water bear with tiny legs among wet moss.",hint:"A cushion of moss holds a film of water. Its inhabitants are much too small to see clearly with an ordinary glass.",note:"Tardigrades, nicknamed water bears, have eight stubby legs and live in thin films of water in habitats such as wet moss. They are usually microscopic, so this painting imagines what a much stronger microscope might reveal. Some survive drying out by entering a resting state.",source:"Natural History Museum · Life in soil",url:"https://www.nhm.ac.uk/discover/life-in-soil.html"},
 us:{country:"United States",scene:"Old woodpecker tree",title:"A little partnership on bark",name:"Lichen",asset:"micro-world-us-lichen.webp",alt:"Silver-green leafy lichen lobes forming a miniature landscape on weathered pine bark.",hint:"The tree's bark has a patch of delicate silver-green shapes. Look closer at the pattern.",note:"A lichen brings a fungus together with an alga or a photosynthetic bacterium, sometimes both. The fungus forms much of its shelter; its light-capturing partner makes sugars. Lichens can form soft, leafy patches on bark and rocks.",source:"US Forest Service · Lichens and forest health",url:"https://www.srs.fs.usda.gov/pubs/gtr/gtr_srs198/gtr_srs198.pdf#page=105"},
 nl:{country:"Netherlands",scene:"Silverwater Garden",title:"Someone skating on silver water",name:"Water strider",asset:"micro-world-nl-water-strider.webp",alt:"A slender water strider with long splayed middle and back legs, tiny dimples and ripples on a canal surface.",hint:"Tiny dimples appear on the canal's surface, then slip from one reflection to the next.",note:"Water striders skim across water because their legs spread their weight and tiny water-repelling hairs help keep them dry. The surface tension of water supports them. Their long middle legs stroke the surface while the hind legs help steer.",source:"University of Maine Cooperative Extension · Water Striders",url:"https://extension.umaine.edu/home-and-garden-ipm/fact-sheets/common-name-listing/water-striders/"},
 sc:{country:"Scotland",scene:"Peatglass Moor",title:"The bog's little water keeper",name:"Sphagnum moss",asset:"micro-world-sc-sphagnum.webp",alt:"A miniature landscape of rounded green and amber sphagnum moss heads holding droplets between tiny stems.",hint:"From the boardwalk, the bog looks like a carpet of tiny emerald and amber stars.",note:"Sphagnum moss absorbs and holds a remarkable amount of water, helping peatlands stay wet. Its decaying remains gradually form peat, storing carbon over long periods. These wonderfully small plants help shape whole Scottish landscapes.",source:"NatureScot · Lowland wetland",url:"https://www.nature.scot/landscapes-and-habitats/habitat-types/lochs-rivers-and-wetlands/lowland-wetland"}
};
const keys=Object.keys(records);
const norm=s=>encodeURIComponent(String(s||"").trim().slice(0,40).toLowerCase());
const storeKey=owner=>PREFIX+norm(owner);
const volatile=new Map();
function fresh(owner){
 const key=storeKey(owner),s=new Set(volatile.get(key)||[]);
 try{const r=JSON.parse(localStorage.getItem(key)||"[]");if(Array.isArray(r))for(const k of r)if(keys.includes(k))s.add(k);}catch{}
 return s;
}
function record(owner,region){
 const set=fresh(owner);
 if(set.has(region))return;
 set.add(region);volatile.set(storeKey(owner),set);
 try{localStorage.setItem(storeKey(owner),JSON.stringify([...set]));}catch{}
}
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
const button=(text,handler,cls)=>{const e=make("button",cls,text);e.type="button";e.addEventListener("click",handler);return e};
let panel,body,heading,opener,resizeCleanup,activeOwner="",selectedCountry="au";
function modal(){
 if(panel)return;
 panel=make("dialog","micro-wonder-dialog");
 panel.setAttribute("aria-labelledby","micro-wonder-title");
 const head=make("header","micro-wonder-header");
 heading=make("h2","","Hidden world beneath our feet");heading.id="micro-wonder-title";
 head.append(heading,button("Close",()=>panel.close(),"micro-close"));
 body=make("div","micro-wonder-body");panel.append(head,body);document.body.append(panel);
 panel.addEventListener("close",()=>{const returnTo=opener;opener=null;if(resizeCleanup)resizeCleanup();resizeCleanup=null;body.replaceChildren();if(returnTo?.isConnected)returnTo.focus({preventScroll:true});});
}
function start(title,from){
 modal();if(resizeCleanup)resizeCleanup();resizeCleanup=null;heading.textContent=title;body.replaceChildren();if(!panel.open){opener=from||document.activeElement;panel.showModal();}
}
function image(r){
 const im=make("img","micro-illustration");im.src=r.asset+"?v=1";im.alt=r.alt;im.width=720;im.height=720;im.draggable=false;return im;
}
function source(r){
 const a=make("a","micro-source",r.source);a.href=r.url;a.target="_blank";a.rel="noopener noreferrer";return a;
}
function renderDiscovery(region,owner,from,known=false){
 const r=records[region];if(!r)return;
 selectedCountry=region;start("Hidden world beneath our feet",from);
 const location=make("p","micro-place",r.country+" · "+r.scene);
 const title=make("h3","micro-title",r.title),hint=make("p","micro-hint",r.hint);
 const grid=make("div","micro-layout"),picture=make("div","micro-picture"),im=image(r);
 const lens=make("span","micro-lens");lens.setAttribute("aria-hidden","true");lens.style.backgroundImage="url("+JSON.stringify(r.asset+"?v=1")+")";
 picture.tabIndex=0;picture.setAttribute("role","group");picture.setAttribute("aria-label","Magnifying glass illustration. Drag or tap, or move the lens with the arrow keys.");
 picture.append(im,lens);
 const side=make("div","micro-side"),instructions=make("p","micro-instructions","Drag or tap to move the brass lens, or use the arrow keys. You can also reveal the full illustration with one tap.");
 const fact=make("section","micro-fact"),subtitle=make("h4","micro-name",r.name);
 const para=make("p","micro-description",r.note),label=make("p","micro-caption","Illustrated close-up · imagined in the game. Look gently and leave the real habitat undisturbed.");
 fact.append(subtitle,para,label,source(r));fact.hidden=true;
 const actions=make("div","micro-actions");
 const live=make("p","micro-live");live.setAttribute("role","status");
 let x=.5,y=.5,seen=known||fresh(owner).has(region),full=known,drag=null;
 const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
 function paint(){
  const w=picture.clientWidth,h=picture.clientHeight,v=lens.clientWidth;
  if(!w||!h||!v)return;
  x=clamp(x,v/2/w,1-v/2/w);y=clamp(y,v/2/h,1-v/2/h);
  lens.style.left=x*100+"%";lens.style.top=y*100+"%";
  const scale=1.55;lens.style.backgroundSize=w*scale+"px "+h*scale+"px";
  lens.style.backgroundPosition=(v/2-x*w*scale)+"px "+(v/2-y*h*scale)+"px";
 }
 function reveal(){
  if(!seen){record(owner,region);seen=true;live.textContent="A small discovery, kept in your tiny worlds notebook.";}
  fact.hidden=false;hint.hidden=true;instructions.textContent="Keep exploring through the glass, or enjoy the full painting.";
 }
 function sync(){picture.classList.toggle("micro-full",full);lens.hidden=full;toggle.textContent=full?"Use the lens again":"Reveal full illustration";if(!full)requestAnimationFrame(paint);}
 const toggle=button(full?"Use the lens again":"Reveal full illustration",()=>{full=!full;if(full)reveal();sync();},"micro-reveal");
 const journalLink=button("Tiny worlds notebook",()=>renderNotebook(owner,null,region));
 actions.append(toggle,journalLink);
 side.append(location,title,hint,instructions,fact,actions,live);grid.append(picture,side);body.append(grid);
 if(seen)reveal();sync();if(!full)requestAnimationFrame(paint);
 function aim(e){
  const b=picture.getBoundingClientRect();if(!b.width||!b.height)return;
  x=(e.clientX-b.left)/b.width;y=(e.clientY-b.top)/b.height;
  if(full){full=false;sync();}
  reveal();paint();
 }
 picture.addEventListener("pointerdown",e=>{if(e.isPrimary===false||(e.pointerType==="mouse"&&e.button!==0))return;drag=e.pointerId;try{picture.setPointerCapture?.(drag)}catch{}aim(e)});
 picture.addEventListener("pointermove",e=>{if(drag===e.pointerId)aim(e)});
 for(const n of ["pointerup","pointercancel","lostpointercapture"])picture.addEventListener(n,e=>{if(drag===e.pointerId)drag=null});
 picture.addEventListener("keydown",e=>{
  const step={ArrowLeft:[-.06,0],ArrowRight:[.06,0],ArrowUp:[0,-.06],ArrowDown:[0,.06]}[e.key];
  if(!step&&e.key!=="Enter"&&e.key!==" ")return;e.preventDefault();
  if(step){if(full){full=false;sync();}x+=step[0];y+=step[1];reveal();paint();}
  else{full=true;reveal();sync();}
 });
 if(im.complete)requestAnimationFrame(paint);else im.addEventListener("load",paint,{once:true});
 const redraw=()=>{if(picture.isConnected)paint();};window.addEventListener("resize",redraw);
 resizeCleanup=()=>window.removeEventListener("resize",redraw);
}
function renderNotebook(owner,from,preferred){
 const seen=fresh(owner);let region=keys.includes(preferred)?preferred:(keys.includes(selectedCountry)?selectedCountry:keys[0]);
 if(!preferred&&!seen.has(region)){region=[...seen][0]||region;}
 selectedCountry=region;start("Tiny worlds notebook",from);
 body.append(make("p","micro-notebook-intro","Small discoveries from all six countries. Keep what you notice, at your own pace."));
 const tabs=make("nav","micro-countries");tabs.setAttribute("aria-label","Tiny world chapters");
 for(const k of keys){const b=button(records[k].country,()=>renderNotebook(owner,null,k));b.setAttribute("aria-pressed",String(k===region));tabs.append(b);}body.append(tabs);
 const r=records[region],entry=make("section","micro-note-page"),text=make("div","micro-note-text");
 text.append(make("p","micro-place",r.country+" · "+r.scene));
 if(seen.has(region)){
  text.append(make("h3","micro-title",r.name),make("p","micro-description",r.note),source(r),button("Revisit illustration",()=>renderDiscovery(region,owner,null,true)));
  entry.append(image(r),text);
 }else{
  const flourish=make("div","micro-book-empty","✧");flourish.setAttribute("aria-hidden","true");
  text.append(make("h3","micro-title","A little space for wonder"),make("p","micro-description","This page is waiting for a quiet discovery. Look for the magnifying-glass invitation at "+r.scene+". There is no hurry."));
  entry.append(flourish,text);
 }
 body.append(entry);
}
function scene({region,title,owner,stage,controls,art}={}){
 if(!controls)return;activeOwner=owner||"";
 controls.querySelectorAll(":scope > .micro-wonder-action").forEach(n=>n.remove());
 const r=records[region];if(!r||title!==r.scene||!stage)return;
 const actual=activeOwner,known=fresh(actual).has(region);
 const b=button(known?"🔎 Revisit this tiny world":"🔎 Look closely · a tiny world",()=>{renderDiscovery(region,actual,b);panel.addEventListener("close",()=>{if(b.isConnected&&fresh(actual).has(region))b.textContent="🔎 Revisit this tiny world";},{once:true});},"micro-wonder-action");
 b.dataset.trailTone="read";b.title="Use the brass magnifying glass to explore a miniature habitat";
 controls.append(b);
}
function open(owner,from,region){renderNotebook(owner??activeOwner,from,region);}
window.TrailMicroWorlds=Object.freeze({scene,open});
})();