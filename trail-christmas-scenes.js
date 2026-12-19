(() => {
"use strict";
const CHRISTMAS_FROM=Date.parse("2026-12-19T00:00:00+10:00");
const SLEIGH_END=Date.parse("2026-12-26T00:00:00+10:00");
const sleighTime=()=>isOpen()&&Date.now()<SLEIGH_END;
const CHRISTMAS_END=Date.parse("2026-12-27T00:00:00+10:00");
const progress="dolphintouch-little-wonders-expedition";
const prefix="dolphintouch-christmas-goodies-v1:";
const pics={
 au:{label:"Australia",name:"Christmas at Moonwater Beach",file:"christmas-moonwater-beach.webp",alt:"A warm Queensland beach at sunset, with driftwood, a picnic shelter wrapped in warm lights and a low sandstone slab.",
  lead:"It’s still warm after sunset. The lanterns are on, the tide is going out, and three little caches are tucked away.",
  hides:[
   {id:"au-log",x:21,y:73,name:"The Driftwood Cache",hint:"Look into the hollow driftwood at the left of the boardwalk.",format:"tin",items:["Seashell Star","Gumnut Bauble"]},
   {id:"au-table",x:79,y:59,name:"The Picnic Shelter Cache",hint:"Look under the bench beneath the fairy lights.",format:"box",items:["Summer Christmas Postcard","Pandanus Ribbon"]},
   {id:"au-rock",x:72,y:79,name:"The Warm Sandstone Cache",hint:"There’s a tiny dry gap beneath the flat sandstone on the right.",format:"tube",items:["Moonwater Sand Dollar","Golden Tide Bell"]}
  ]},
 uk:{label:"United Kingdom",name:"Christmas in Snowfall Hollow",file:"christmas-mistwood-snow.webp",alt:"A wintry Lake District scene with glowing cottage lanterns, snow and a quiet trail.",
  lead:"Snow muffles your steps. Follow the warm lights and look for three hides that have stayed dry and snug.",
  hides:[
   {id:"uk-wall",x:20.5,y:87.5,name:"The Fellside Cache",hint:"Check behind the leaning slate at the foot of the dry-stone wall.",format:"tin",items:["Frosted Rowan Sprig","Copper Robin"]},
   {id:"uk-porch",x:45.3,y:66.7,name:"The Cottage Lantern Cache",hint:"Look behind the chopping block near the cottage log pile.",format:"box",items:["Holly Lantern","Snowfall Cottage Postcard"]},
   {id:"uk-post",x:83.2,y:78.3,name:"The Snowy Trail Cache",hint:"Look by the inside edge of the old gatepost.",format:"tube",items:["Silver Snowflake","Little Fell Bell"]}
  ]},
 us:{label:"USA",name:"Christmas on the James River",file:"christmas-james-river-snow.webp",alt:"A snow-covered Virginia riverside at blue hour with a warmly lit wooden covered bridge.",
  lead:"Ice glints by the riverbank. Warm lights lead to the covered bridge and three Christmas hides.",
  hides:[
   {id:"us-post",x:19,y:76,name:"The River Trail Cache",hint:"Look under the driftwood from the bank.",format:"tube",items:["Cardinal Feather","Winter River Postcard"]},
   {id:"us-bridge",x:42.5,y:78,name:"The Covered Bridge Cache",hint:"Check the base of the wooden approach rail.",format:"box",items:["Covered Bridge Ornament","Frosted Acorn"]},
   {id:"us-log",x:87.8,y:73.3,name:"The Pine-snow Cache",hint:"Look beneath the hollow sycamore root on the right.",format:"tin",items:["Pinecone Bell","Starlit Snow Globe"]}
  ]}
};
const catalog=Object.values(pics).flatMap(p=>p.hides.map(h=>({...h,region:p.label})));
const isOpen=()=>Date.now()>=CHRISTMAS_FROM&&Date.now()<CHRISTMAS_END;
const make=(tag,value,cls)=>{const n=document.createElement(tag);if(value)n.textContent=value;if(cls)n.className=cls;return n};
const button=(text,action,cls)=>{const b=make("button",text,cls);b.type="button";b.addEventListener("click",action);return b};
const userKey=()=>{let name="";try{name=JSON.parse(localStorage.getItem(progress)||"null")?.player||""}catch{}return prefix+encodeURIComponent(String(name).trim().replace(/\s+/g," ").slice(0,40).toLowerCase());};
const ids=(key=userKey())=>{try{const v=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(v)?[...new Set(v.filter(id=>catalog.some(h=>h.id===id)))]:[]}catch{return []}};
let mount,invite,trail,stage,markers,legend,result,headline,bodyText,tabs,headerCount,art,theme,selected,dialogOpen=false,deadline,sleigh,sleighButton;
let stamp=0;
const packs=new WeakMap();
const containerArt={tube:"christmas-cache-tube.webp",tin:"christmas-cache-tin.webp",box:"christmas-cache-box.webp"};
const goodieArt=new Map([
 ["Moonwater Sand Dollar","christmas-goodie-sand-dollar.webp"],
 ["Golden Tide Bell","christmas-goodie-tide-bell.webp"]
]);
function gameImage(file,cls){
 const img=make("img",null,cls);img.alt="";img.decoding="async";img.draggable=false;
 img.src=file;return img;
}
function goodie(name,tag){
 const item=make(tag,null,"xmas-goodie");
 const file=goodieArt.get(name);
 if(file){
  item.classList.add("xmas-goodie-illustrated");
  const img=gameImage(file,"xmas-goodie-image");
  img.addEventListener("error",()=>{img.remove();item.classList.remove("xmas-goodie-illustrated")},{once:true});
  item.append(img);
 }
 item.append(make("span",name,"xmas-goodie-name"));return item;
}
const here=()=>location.pathname.endsWith("mistwood-expedition.html")?"uk":location.pathname.endsWith("starlit-american-expedition.html")?"us":"au";
function packView(pack){
 if(!pack.open)return;
 let detail=packs.get(pack);const mine=new Set(ids());
 const list=catalog.filter(h=>mine.has(h.id));
 if(!list.length){if(detail)detail.hidden=true;return;}
 if(!detail){
  detail=make("details",null,"xmas-goodies");detail.append(make("summary"),make("ul"));
  pack.querySelector(".stump-scene")?.after(detail);packs.set(pack,detail);
 }
 detail.hidden=false;const key=list.map(x=>x.id).join(",");
 if(detail.dataset.entries===key)return;
 detail.dataset.entries=key;detail.firstElementChild.textContent="Christmas goodies · "+list.length*2;
 detail.lastElementChild.replaceChildren(...list.map(h=>{
  const l=make("li");
  if(h.items.some(name=>goodieArt.has(name))){
   const tray=make("div",null,"xmas-goodies-tray");
   tray.append(...h.items.map(name=>goodie(name,"div")));
   l.append(tray);
  }else l.append(make("strong",h.items.join(" + ")));
  l.append(make("small",h.region+" · "+h.name));return l;
 }));
}
function hideArt(h){
 const id="gift-hide-"+(++stamp);
 const box=make("span",null,"xmas-hide-art");box.setAttribute("aria-hidden","true");
 const v=h.format==="tube"?
  '<path d="M23 32q0-13 12-13h55q10 0 10 13v18q0 12-10 12H35Q23 62 23 50Z" fill="url(#'+id+')" stroke="#4d4a49" stroke-width="2"/><path d="M84 20v41m7-40v40M33 28h45m-45 27h45" stroke="#e7d7a3" fill="none"/><path d="M101 30q24-12 22 11-4 14-22 7" fill="none" stroke="#c5a46e" stroke-width="4"/>' : h.format==="box"?
  '<path d="M17 30 31 16h76l16 12v31l-11 10H28L17 58Z" fill="url(#'+id+')" stroke="#4f3128" stroke-width="2.5"/><path d="M18 29h104m-97 9h91m-84 22h77" stroke="#edd59f" fill="none"/><path d="M68 31h13v20H68Z" fill="#e1ad6d" stroke="#4f342b" stroke-width="2"/><path d="M72 40h5" stroke="#5b3731" stroke-width="2"/>' :
  '<ellipse cx="70" cy="30" rx="50" ry="16" fill="#e6c584" stroke="#514435" stroke-width="2"/><path d="M20 30C20 49 20 60 26 64q43 14 87 0 8-4 7-34-8 14-50 14-42 0-50-14Z" fill="url(#'+id+')" stroke="#514435" stroke-width="2"/><path d="M30 50q39 11 80 0M54 30q16-10 32 0-16 8-32 0Z" fill="none" stroke="#efdaa7" stroke-width="1.7"/>';
 box.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 85"><defs><linearGradient id="'+id+'" x2="85%" y2="100%"><stop stop-color="#eaca87"/><stop offset=".34" stop-color="#a87856"/><stop offset="1" stop-color="#654e58"/></linearGradient></defs><ellipse cx="70" cy="74" rx="52" ry="6" fill="#100a20" opacity=".55"/>'+v+'</svg>';
 const file=containerArt[h.format];
 if(file){
  const img=gameImage(file,"xmas-cache-image");img.hidden=true;
  img.addEventListener("load",()=>{if(img.naturalWidth){img.hidden=false;box.querySelector("svg")?.remove()}},{once:true});
  img.addEventListener("error",()=>img.remove(),{once:true});
  box.append(img);
 }
 return box;
}
const close=()=>{if(!trail)return;dialogOpen=false;sleigh?.hide();trail.hidden=true;result.replaceChildren();invite?.focus({preventScroll:true});};
function build(){
 if(trail)return;
 trail=make("section",null,"xmas-bonus-trail");trail.id="christmas-bonus-trail";trail.hidden=true;trail.setAttribute("aria-labelledby","xmas-bonus-title");
 const row=make("header",null,"xmas-bonus-head");
 const cap=make("div");
 headline=make("h2");headline.id="xmas-bonus-title";headline.tabIndex=-1;
 cap.append(make("p","A Christmas side trail · Until 26 December, Brisbane time","xmas-kicker"),headline);
 row.append(cap,button("Return to the trail",close,"xmas-return"));
 tabs=make("nav",null,"xmas-region-tabs");tabs.setAttribute("aria-label","Christmas scenes");
 for(const [key,p] of Object.entries(pics)){
  const n=button(p.label,()=>show(key),"xmas-region-tab");
  n.dataset.region=key;tabs.append(n);
 }
 bodyText=make("p",null,"xmas-bonus-lead");
 stage=make("div",null,"xmas-bonus-stage");
 art=make("img");art.alt="";art.loading="eager";
 markers=make("div",null,"xmas-bonus-spots");stage.append(art,markers);
 headerCount=make("p",null,"xmas-bonus-count");headerCount.setAttribute("aria-live","polite");
 const hints=make("details",null,"xmas-bonus-hints");
 hints.append(make("summary","Hints for the three hides"));
 legend=make("div",null,"xmas-hint-options");hints.append(legend);
 result=make("div",null,"xmas-bonus-result");
 sleighButton=button("Play Santa’s Sleigh Catch",()=>sleigh?.show(theme),"sleigh-open");
 sleighButton.hidden=!sleighTime();
 trail.append(row,tabs,sleighButton,bodyText,stage,headerCount,hints,result);
 sleigh=window.TrailSantaSleigh?.mount({parent:sleighButton,isAvailable:sleighTime,onBack:()=>sleighButton.focus({preventScroll:true})});
 if(!sleigh)sleighButton.hidden=true;
 mount.after(trail);
}
function inspect(h){
 if(!isOpen()||!dialogOpen){tick();return;}
 selected=h.id;
 const who=userKey(),taken=ids(who).includes(h.id);
 const panel=make("section",null,"xmas-cache-card"),copy=make("div");
 const title=make("h3",h.name);
 const status=make("p",taken?"✓ Already logged. Your goodies are in your backpack.":"Inside are two small Christmas surprises. Both are yours to keep.");
 status.setAttribute("role","status");
 const gifts=make("ul",null,"xmas-cache-gifts");
 gifts.append(...h.items.map(name=>goodie(name,"li")));
 const take=button("Sign and keep both goodies",()=>{
  if(!isOpen()){tick();return;}
  if(who!==userKey()){status.textContent="Your explorer changed. Reopen this cache to claim it.";return;}
  const previous=ids(who);
  if(!previous.includes(h.id))try{localStorage.setItem(who,JSON.stringify([...previous,h.id]));}catch{status.textContent="This browser couldn’t save your finds. Try again before the Christmas trail closes.";return;}
  take.hidden=true;status.textContent="✓ Signed. Both goodies are in Backpack → Christmas goodies.";
  drawHides();
  document.querySelectorAll("#stump-dialog,#regionalBackpack").forEach(packView);
  back.focus();
 },"xmas-take");
 take.hidden=taken;
 const back=button("Put the hide back",()=>{selected=null;result.replaceChildren();markers.querySelector('[data-hide="'+h.id+'"]')?.focus({preventScroll:true});},"xmas-return");
 copy.append(title,status,gifts,take,back);panel.append(hideArt(h),copy);result.replaceChildren(panel);
 (taken?back:take).focus({preventScroll:true});panel.scrollIntoView({block:"nearest",behavior:"auto"});
}
function drawHides(){
 const p=pics[theme],claimed=new Set(ids());
 headerCount.textContent=p.hides.filter(h=>claimed.has(h.id)).length+" / "+p.hides.length+" Christmas caches found";
 markers.replaceChildren();legend.replaceChildren();
 const lit=window.TrailSleighLoot?.lanternOn()?p.hides.find(h=>!claimed.has(h.id)):null;
 if(lit)legend.append(make("p","Your Christmas lantern is lighting one unfound hide.","xmas-lantern-note"));
 for(const h of p.hides){
  const done=claimed.has(h.id),spot=button(done?"✓":"",()=>inspect(h),"xmas-hide-spot");
  spot.dataset.hide=h.id;spot.dataset.done=String(done);
  if(lit?.id===h.id)spot.dataset.lanternHint="true";
  spot.setAttribute("aria-label",done?"Revisit "+h.name:h.hint);spot.style.left=h.x+"%";spot.style.top=h.y+"%";
  if(!done)spot.append(make("span",null,"xmas-hide-thread"));
  markers.append(spot);
  legend.append(button(done?"✓ "+h.name:h.hint,()=>inspect(h),"xmas-hint-action"));
 }
}
function show(key){
 if(!isOpen()){tick();return;}
 build();sleigh?.hide();theme=key;dialogOpen=true;selected=null;
 const p=pics[key];trail.dataset.region=key;trail.hidden=false;
 headline.textContent=p.name;bodyText.textContent=p.lead;art.src=p.file;art.alt=p.alt;
 for(const n of tabs.children)n.setAttribute("aria-pressed",String(n.dataset.region===key));
 result.replaceChildren();drawHides();
 headline.focus({preventScroll:true});trail.scrollIntoView({block:"start",behavior:"auto"});
}
function tick(){
 if(!mount)return;
 if(!isOpen()){
  if(dialogOpen)close();
  invite?.remove();invite=null;
 }else if(!invite){
  invite=button("Explore the Christmas bonus trails",()=>show(here()),"xmas-entry");
  mount.append(invite);
 }
 clearTimeout(deadline);
 if(sleighButton){sleighButton.hidden=!sleighTime()||!sleigh;if(sleighButton.hidden)sleigh?.hide();}
 const now=Date.now(),next=[CHRISTMAS_FROM,SLEIGH_END,CHRISTMAS_END].filter(t=>t>now).sort((a,b)=>a-b)[0];
 if(next)deadline=setTimeout(tick,Math.min(next-now+35,2147483647));
}
function boot(){
 const toolbar=document.querySelector(".trail-toolbar,#tools");if(!toolbar)return;
 mount=make("div",null,"xmas-bonus-mount");toolbar.after(mount);
 for(const pack of document.querySelectorAll("#stump-dialog,#regionalBackpack"))
  new MutationObserver(()=>packView(pack)).observe(pack,{attributes:true,attributeFilter:["open"]});
 tick();
 document.addEventListener("sleigh-present-options",()=>{if(dialogOpen)drawHides()});
 window.addEventListener("pageshow",tick);
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)tick()});
 window.addEventListener("storage",e=>{if(e.key===null||e.key===progress||e.key?.startsWith(prefix)){if(dialogOpen){if(e.key===progress){close();return;}drawHides();if(selected){const old=pics[theme].hides.find(h=>h.id===selected);if(old)inspect(old);}}document.querySelectorAll("#stump-dialog,#regionalBackpack").forEach(packView);}});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();

