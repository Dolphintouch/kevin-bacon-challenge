/* Dolphintouch · Moments of Wonder. Optional illustrated encounters, no gate or main-save changes. */
(()=>{
"use strict";
const ROOT="assets/wonder-moments/", PREFIX="dolphintouch-wonder-moments-v1:";
const moments=[
 {id:"glade",region:"au",country:"Australia",place:"Firefly Glade",title:"The little lanterns",art:"glade.webp",alt:"Moonlit Australian ghost gums and a winding rocky path glowing with golden fireflies.",hint:"Something small is glimmering beside the path. Pause and let the forest show you a secret.",action:"Let your eyes adjust",target:"Notice the golden lights",xy:[73,44],tone:"firefly",story:"The lights begin to answer one another, from the moss at your feet to the branches overhead. For a moment, the whole forest seems to be breathing. There is no treasure to take here; the wonder itself is yours."},
 {id:"tide",region:"au",country:"Australia",place:"Moonwater Headland Lookout",title:"The ocean wears starlight",art:"au-tide.webp",alt:"A moonlit rocky Australian coast where blue luminous waves wash along the shoreline.",hint:"Stay on the high lookout. One wave seems a little brighter than the rest.",action:"Watch the next wave",target:"Watch the blue water",xy:[68,57],tone:"tide",story:"Another wave rolls in, edged with luminous blue. The sea seems to be carrying little stars to the shore. A breath of salt air, a distant swell, and a moment you will remember."},
 {id:"bluebells",region:"uk",country:"England",place:"Fern bank",title:"A wood full of morning",art:"uk-bluebells.webp",alt:"Ancient English oak woodland carpeted with bluebells in golden morning light.",hint:"A narrow sunbeam slips between the old trees. Follow it with your eyes, leaving the flowers undisturbed.",action:"Follow the sunlight",target:"Notice the light among the bluebells",xy:[57,47],tone:"sun",story:"Light travels across the ferns and catches a carpet of bluebells. The woods are a thousand shades of green, violet and gold. Everything feels newly awake, even though you have stood perfectly still."},
 {id:"fireflies",region:"us",country:"United States",place:"Cypress bend",title:"The river's secret conversation",art:"us-fireflies.webp",alt:"A twilight American forest beside a river, with golden fireflies amongst trees and reflected on water.",hint:"The twilight river is still. Wait a little; the little lights are about to appear.",action:"Wait for the fireflies",target:"Notice the light on the river",xy:[35,66],tone:"river",story:"One tiny light blinks, then another. Along the riverbank, the darkness becomes a constellation of living lanterns. Every little life has a place in this quiet world."},
 {id:"amber",region:"de",country:"Germany",place:"The Mossback Bridge",title:"The golden hush",art:"de-amber.webp",alt:"A golden autumn forest with copper beech leaves, mossy rocks and a small wooded stream.",hint:"An amber leaf drifts past the old bridge. Follow the leaf into the wooded bend.",action:"Watch the leaves dance",target:"Notice the falling leaf",xy:[62,44],tone:"leaves",story:"Gold spills through the trees as leaves sail in slow spirals toward the moss. The brook carries the reflected light downstream. Even a falling leaf has a journey."},
 {id:"silver",region:"nl",country:"Netherlands",place:"Marram Pass",title:"Where sky meets silver water",art:"nl-silver.webp",alt:"A Dutch wetland at dawn, pink and gold sky reflected in a canal, reeds and a distant windmill.",hint:"Beyond the dune grass the tide and sky are changing colour. Look across the water, not down onto the flats.",action:"Watch the first light",target:"Notice the reflection",xy:[48,60],tone:"dawn",story:"The pale sky turns rose-gold, and every ripple holds a little piece of dawn. A distant flock crosses the reedbeds. For a few moments the world is water, sky and stillness."},
 {id:"aurora",region:"sc",country:"Scotland",place:"Heather Brae",title:"The sky's quiet dancing",art:"sc-aurora.webp",alt:"An imagined Highland loch with purple heather and northern lights reflected in the water.",hint:"High above the loch, a faint ribbon of colour moves against the stars. Find a comfortable place on the path and watch.",action:"Watch the northern lights",target:"Look at the ribbon of light",xy:[50,24],tone:"aurora",story:"The sky unfolds a veil of green and violet across the silent mountains. Its colours seem to touch the loch below. There is no hurry; just you, the heather, the water and the dancing night."}
];
const $=(s,p=document)=>p.querySelector(s),el=(tag,cls,t)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(t)n.textContent=t;return n;};
const button=(t,fn,cls)=>{const n=el("button",cls,t);n.type="button";n.onclick=fn;return n};
const key=owner=>PREFIX+encodeURIComponent(String(owner||"").trim().toLowerCase().slice(0,40));
const memory=new Map();
function seen(owner){
 let list=[];try{list=JSON.parse(localStorage.getItem(key(owner))||"[]")}catch{}
 return new Set([...(Array.isArray(list)?list:[]),...(memory.get(key(owner))||[])].filter(x=>moments.some(m=>m.id===x)));
}
function keep(owner,id){const list=seen(owner);list.add(id);memory.set(key(owner),list);try{localStorage.setItem(key(owner),JSON.stringify([...list]));return true}catch{return false}}
const image=m=>{const n=el("img","ww-art");n.src=ROOT+m.art+"?v=1";n.alt=m.alt;n.draggable=false;return n};
let dialog,content,title,opener,active,stageOwner=null;
function createDialog(){
 if(dialog)return;
 dialog=el("dialog","ww-dialog");dialog.setAttribute("aria-labelledby","ww-title");
 const header=el("header","ww-header");title=el("h2","","Moments of wonder");title.id="ww-title";
 header.append(title,button("Close",()=>dialog.close(),"ww-close"));content=el("div","ww-content");dialog.append(header,content);document.body.append(dialog);
 dialog.addEventListener("close",()=>{content.replaceChildren();if(opener?.isConnected)opener.focus({preventScroll:true});opener=null;});
}
function begin(heading,from){createDialog();title.textContent=heading;content.replaceChildren();if(!dialog.open){opener=from||document.activeElement;dialog.showModal()}dialog.scrollTop=0;}
function layer(kind){
 const a=el("div","ww-effects ww-"+kind);a.setAttribute("aria-hidden","true");
 const counts={firefly:19,river:21,leaves:10,tide:5,sun:4,dawn:5,aurora:3};
 for(let i=0;i<counts[kind];i++){const part=el("i");part.style.cssText="--i:"+i+";--x:"+((i*37+13)%91+4)+"%;--y:"+((i*19+23)%57+28)+"%;--d:"+(-((i*13)%83)/10)+"s;--dx:"+((i*17)%61-30)+"px;--size:"+(i%3+2)+"px";a.append(part)}
 return a;
}
function show(m,owner,from){
 begin(m.title,from);const known=seen(owner).has(m.id);
 const caption=el("p","ww-kicker",m.country+" · "+m.place+" · An illustrated moment");
 const scene=el("div","ww-scene");scene.dataset.tone=m.tone;scene.style.setProperty("--ww-ratio",m.id==="glade"?1.5:["silver","aurora"].includes(m.id)?3:4/3);scene.append(image(m),layer(m.tone));
 const prompt=el("p","ww-hint",m.hint),target=button("✧",reveal,"ww-touch");target.setAttribute("aria-label",m.target);target.title=m.target;target.style.left=m.xy[0]+"%";target.style.top=m.xy[1]+"%";scene.append(target);
 const story=el("p","ww-story",m.story);story.hidden=true;
 const live=el("p","ww-live");live.setAttribute("role","status");
 const controls=el("div","ww-actions"),watch=button(m.action,reveal,"ww-primary"),journal=button("Wonder journal",()=>open(owner),"ww-secondary");
 controls.append(watch,journal,button("Return to trail",()=>dialog.close(),"ww-secondary"));
 content.append(caption,scene,prompt,story,live,controls,el("p","ww-credit","Original AI-assisted artwork · An imagined nature encounter, not a live sighting or a real route."));
 let revealed=false;
 function reveal(){
  if(revealed)return;revealed=true;scene.classList.add("ww-revealed");target.hidden=true;watch.hidden=true;prompt.hidden=true;story.hidden=false;
  const saved=keep(owner,m.id);live.textContent=saved?(known?"A moment already kept in your wonder journal.":"A new moment kept in your wonder journal."):"Moment remembered for this visit; browser storage is unavailable.";
  if(active?.owner===owner&&active.m?.id===m.id&&active.marker?.isConnected)active.marker.setAttribute("aria-label","Revisit "+m.title);
  journal.focus({preventScroll:true});
 }
 if(known)reveal();
}
function open(owner,from){
 begin("Your wonder journal",from);const found=seen(owner),intro=el("p","ww-kicker",found.size+" of "+moments.length+" little moments remembered · Optional discoveries, no trail progress required.");content.append(intro);
 const grid=el("div","ww-journal");
 for(const m of moments){
  const card=el("article","ww-card"),have=found.has(m.id);
  if(have)card.append(image(m));else{const ghost=el("div","ww-unseen","✧");ghost.setAttribute("aria-hidden","true");card.append(ghost)}
  const body=el("div","ww-card-body");body.append(el("p","ww-kicker",m.country),el("h3","",have?m.title:"A moment still to find"),el("p","",m.place));
  if(have)body.append(button("Revisit this moment",()=>show(m,owner),"ww-secondary"));
  else body.append(el("p","ww-hint","Look for the little golden glimmer in this place."));
  card.append(body);grid.append(card);
 }
 content.append(grid,button("Return to trail",()=>dialog.close(),"ww-secondary"));
}
function menu(owner){
 const bar=$(".trail-toolbar,#tools,#play>.tools");if(!bar)return;
 let b=$("[data-ww-journal]",bar);
 if(!b){b=button("Wonder journal",e=>open(stageOwner,e.currentTarget),"quiet ww-journal-tool");b.dataset.wwJournal="yes";bar.append(b);}
}
let lastStage=null,lastArt="",lastRegion="";
function scene(c){
 if(!c?.stage||!c.region||new URLSearchParams(location.search).has("book-chapter"))return;
 stageOwner=c.owner||"";menu(stageOwner);
 if(lastStage&&lastStage!==c.stage)lastStage.querySelector(":scope > .ww-glimmer")?.remove();
 const changed=lastStage!==c.stage||lastArt!==c.art||lastRegion!==c.region;
 lastStage=c.stage;lastArt=c.art;lastRegion=c.region;
 const m=moments.find(m=>m.region===c.region&&m.place.toLowerCase()===String(c.title).toLowerCase());
 const previous=c.stage.querySelector(":scope > .ww-glimmer");
 if(previous&&(!m||previous.dataset.wonder!==m.id||active?.owner!==stageOwner))previous.remove();
 if(changed&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
  const art=c.stage.querySelector("#painted-img,#picture,#art");
  art?.animate?.([{opacity:.78},{opacity:1}],{duration:440,easing:"ease-out"});
 }
 if(!m){active=null;return}
 if(previous?.isConnected){active={owner:stageOwner,m,marker:previous};return;}
 const cap=button("✧",e=>show(m,stageOwner,e.currentTarget),"ww-glimmer");cap.dataset.wonder=m.id;
 cap.setAttribute("aria-label",seen(stageOwner).has(m.id)?"Revisit "+m.title:"Discover a hidden moment at "+m.place);
 cap.title="A little moment of wonder";c.stage.append(cap);
 active={owner:stageOwner,m,marker:cap};
}
window.TrailSignatureWonders={scene,open};
})();
