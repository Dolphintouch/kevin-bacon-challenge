/* The little kindness trail. Optional fiction, private per explorer, no coins or required tasks. */
(()=>{"use strict";
const PREFIX="dolphintouch-little-kindness-v1:";
const tales={
 au:{place:"Lanternwood Creek Bank",guide:"Pam",country:"Australia",action:"Gather a stray ribbon from the path",before:"A loose ribbon has caught on a root beside the creek. You could tuck it away to leave the woodland as you found it.",after:"You put the ribbon in your rubbish pocket. The creek is a little tidier. You can come back whenever you like.",revisit:"The path is clear again. Warm light dapples the roots where the ribbon caught, and the creek sounds peaceful.",wonder:"A few glints of golden light drift across the shallow water.",tone:"gold",welcome:"The creek is one of my favourite places to sit. Follow the water a little farther and see what the old gum has been hiding.",thanks:"Thank you for leaving the creek a little better than you found it. Such a small act can make a big difference."},
 uk:{place:"Fern bank",guide:"Hazel",country:"England",action:"Bring a fallen waymark back to the path edge",before:"A small waymark has fallen beside the ferns. It belongs on its old wooden post, where the next traveller can see it.",after:"You set the little waymark back in its place. Someone walking this way will know where the path leads.",revisit:"The waymark stands straight beside the ferns. A fine veil of spray rises from the beck in the moonlight.",wonder:"Silver mist catches the light above the stream.",tone:"silver",welcome:"There is a wonderful view from the pool. You needn't hurry to find the next cache; stop to hear the waterfall.",thanks:"I noticed the waymark is standing again. Thank you for thinking of the explorer who will come after you."},
 us:{place:"Willow Inlet",guide:"Clover",country:"United States",action:"Pick up a scrap of paper by the river",before:"A stray scrap of paper rests near the willow roots, on the dry bank. You can take it with you, away from the water.",after:"You tuck the scrap away. The sheltered inlet is left undisturbed.",revisit:"The willow brushes the clear bank again. Pale reflected light trembles on the surface.",wonder:"The moonlight gathers into delicate green and silver reflections beneath the willow.",tone:"green",welcome:"The river has a quiet rhythm all its own. The willow branches hide lovely little pockets of water farther along.",thanks:"Thank you for caring for the inlet. The next traveller can stop there and enjoy its quiet too."},
 de:{place:"The Mossback Bridge",guide:"The mill keeper",country:"Germany",action:"Return a lost wooden badge",before:"A small wooden badge with the mill keeper’s initials lies on the dry bridge approach. There is a little lost-and-found hook beside the path.",after:"You hang the badge on the lost-and-found hook. Its owner can find it when they come this way.",revisit:"The badge is gone from the hook. The mill keeper left a note of thanks in your backpack. A warm reflection dances along the stones.",wonder:"A little copper-coloured light gleams on the water beneath the old arch.",tone:"gold",welcome:"Follow the millrace from the bridge to the old wheel. The river and the lanterns are worth a moment of your time.",thanks:"That was my little wooden badge! Thank you for leaving it where I could find it. It was made for me by someone very dear."},
 nl:{place:"Marram Pass",guide:"The tidekeeper",country:"Netherlands",action:"Collect a loose paper scrap from the sandy path",before:"A loose scrap lies on the path, safely away from the dune plants. You could carry it with you so the wind does not take it into the sea.",after:"You lift the scrap and leave the dunes undisturbed. The path is clear for the next traveller.",revisit:"The sandy path looks clear. A little soft silver light spreads along the horizon.",wonder:"The setting light turns the edge of the distant tidal water rose-gold.",tone:"rose",welcome:"The tide changes the view every time you return. At the lookout, stay on the dry bank and watch the water.",thanks:"Thank you for keeping our sandy paths clean, and for leaving the marram grass to protect the dunes."},
 sc:{place:"Heather Brae",guide:"The loch keeper",country:"Scotland",action:"Leave a friendly note in the trail box",before:"The fictional trail has a little note box by the cairns. You could leave a simple greeting: ‘May you find something lovely today.’",after:"You fold the greeting into the fictional trail box for the next character who passes. No name or message is sent online.",revisit:"There is a small reply in your own Trail letters. A soft bank of mist catches the moonlight over the loch.",wonder:"Moonlit mist gathers in the valley, pale lavender against the distant hills.",tone:"violet",welcome:"The loch is at its loveliest when you stop to listen. Follow the cairns to the old crossing whenever you are ready.",thanks:"Your kind words brightened my walk along the loch. I hope the trail brings you many beautiful little moments too."}
};
// A second visit opens a quiet scene. No clock, score, currency or quest gate.
const returnWonders={
 au:{place:"Moonwater Headland Lookout",title:"A silver ribbon on the sea",action:"Watch the moonlight on the water",text:"The little waves catch the moon one by one. For a while, they seem to make a ribbon of silver all the way to the horizon.",kind:"water",x:31,y:63,w:18,h:38,color:"#b7d9ff"},
 uk:{place:"Moonbow Lookout",title:"Where the waterfall meets the evening",action:"Watch for a little moonbow",text:"A faint band of colour begins to appear in the waterfall spray. The evening light turns the mist into a tiny rainbow, then lets it go.",kind:"bow",x:64,y:47,w:27,h:40,color:"#d5d3ff"},
 us:{place:"Willowglass Pool",title:"A little gathering of fireflies",action:"Sit quietly by the willowglass pool",text:"As the water settles, tiny lights wander out among the reeds. They gather and drift apart, as though the pool has borrowed a handful of stars.",kind:"flies",x:52,y:69,w:41,h:30,color:"#ffe6a1"},
 de:{place:"Lanternwood Millstream",title:"Lanternlight in the autumn leaves",action:"Watch the lanternlit leaves",text:"A little breeze runs through the copper canopy. Warm fragments of lanternlight drift across the leaves and the old path before the woods settle again.",kind:"leaves",x:35,y:40,w:56,h:53,color:"#ffd39a"},
 nl:{place:"Silverwater Garden",title:"A garden of reflected stars",action:"Watch the silver reflections",text:"The water in the garden is barely moving. For a moment, the moon catches the tiniest ripples and the canal seems to hold a garden of stars.",kind:"water",x:35,y:66,w:30,h:39,color:"#d3e6fc"},
 sc:{place:"Stonewake Crossing",title:"A veil of light beneath the bridge",action:"Watch the moonlit mist",text:"The old stone arch stands quietly above the loch. A sliver of pale mist slips beneath it, catching the moonlight before fading over the water.",kind:"mist",x:70,y:54,w:39,h:28,color:"#d9d0ff"}
};
const isFrame=new URLSearchParams(location.search).has("book-chapter");
const norm=s=>encodeURIComponent(String(s||"").trim().slice(0,40).toLowerCase());
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch{return null}};
const blank=()=>({last:"",entries:{},wonders:{}});
function clean(x){const o=blank();if(!x||typeof x!=="object")return o;o.last=typeof x.last==="string"?x.last.slice(0,180):"";for(const id of Object.keys(tales)){let e=x.entries?.[id];if(!e||typeof e!=="object")continue;o.entries[id]={visits:Math.max(0,Math.min(3,Number.isInteger(e.visits)?e.visits:0)),kind:[0,1,2].includes(e.kind)?e.kind:0};}for(const id of Object.keys(returnWonders)){const count=x.wonders?.[id];if(Number.isInteger(count)&&count>0)o.wonders[id]=Math.min(2,count)}return o}
function data(owner){return clean(read(PREFIX+norm(owner)))}
function persist(owner,s){try{localStorage.setItem(PREFIX+norm(owner),JSON.stringify(s));return true}catch{return false}}
function arrival(s,region,title){const key=region+":"+title,t=tales[region];if(s.last===key)return false;s.last=key;if(t&&t.place===title){let e=s.entries[region]||{visits:0,kind:0};e={...e,visits:Math.min(3,e.visits+1),kind:e.kind===1?2:e.kind};s.entries[region]=e;}if(returnWonders[region]?.place===title)s.wonders[region]=Math.min(2,(s.wonders[region]||0)+1);return true}
let activeOwner=null,activeRegion=null;
function defaultOwner(){if(location.pathname.endsWith("little-wonders-expansion.html")&&activeOwner!==null)return activeOwner;const au=read("dolphintouch-little-wonders-expedition")?.player;return au||(isFrame?read("dolphintouch-europe-preview-player-v1"):"")||""}
const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const button=(label,fn)=>{const b=make("button",label,"quiet");b.type="button";b.addEventListener("click",fn);return b};
const tint={gold:"rgba(255,220,143,.28)",silver:"rgba(205,229,255,.26)",green:"rgba(169,238,199,.23)",rose:"rgba(255,185,201,.24)",violet:"rgba(212,195,255,.24)"};
const style=make("style",undefined);style.textContent=`
.kindness-dialog{color:#312b24;background:linear-gradient(105deg,#efe0b9,#fff4d7 47%,#eee0b9);border:1px solid #ab9063;border-radius:16px;padding:clamp(.8rem,2.8vw,1.35rem);width:min(37rem,calc(100vw - 1.3rem));max-height:calc(100dvh - 1rem);box-sizing:border-box;overflow:auto;box-shadow:0 24px 95px #050711bf;font:400 1rem/1.45 Georgia,serif}
.kindness-dialog::backdrop{background:#090c19cd;backdrop-filter:blur(3px)}
.kindness-dialog>header{display:flex;gap:.5rem;justify-content:space-between;align-items:center;margin:0 0 .55rem;border:0;padding:0;background:none}
.kindness-dialog h2{margin:0;font:700 clamp(1.4rem,5vw,2rem)/1.15 Georgia,serif;color:#493a2d}
.kindness-dialog p{margin:.5rem 0;color:#3c332d;font-size:clamp(.92rem,2.7vw,1.08rem)}
.kindness-dialog button{min-height:42px;padding:.45rem .7rem;background:#26384a;color:#fff1d5;border:1px solid #7b725d;border-radius:.5rem;font:600 .88rem/1.2 system-ui,sans-serif}
.kindness-dialog button:disabled{opacity:.45}
.kindness-dialog button:focus-visible{outline:3px solid #866339;outline-offset:2px}
.kindness-dialog .kindness-scene{position:relative;aspect-ratio:1.72;overflow:hidden;border-radius:.55rem;border:1px solid #a99475;background:#182436;max-height:34dvh}
.kindness-scene img{width:100%;height:100%;object-fit:contain;display:block}
.kindness-glow{position:absolute;inset:0;pointer-events:none;z-index:1;border-radius:inherit;background:radial-gradient(ellipse at 58% 62%,var(--kindness-tint),transparent 52%);mix-blend-mode:screen;animation:kindness-breathe 8s ease-in-out infinite alternate}
@keyframes kindness-breathe{from{opacity:.45}to{opacity:1}}
.kindness-dialog .kindness-note{border-top:1px solid #b7a17a;padding-top:.5rem;font-style:italic}
.kindness-letter{min-height:clamp(9rem,28dvh,15rem);padding:.7rem clamp(.6rem,3vw,1.5rem);border:1px solid #ad976f;border-radius:.6rem;background:repeating-linear-gradient(0deg,transparent 0,transparent 29px,#ae956321 30px),linear-gradient(125deg,#fff5dd,#ead9b1);box-shadow:inset 0 0 20px #b99d6c24;color:#523c29}
.kindness-letter h3{margin:0;color:#49382a;font:italic 600 clamp(1.2rem,4vw,1.65rem) Georgia,serif}
.kindness-letter .letter-signature{font-style:italic;font-size:1.2rem;margin-top:.8rem;text-align:right}
.kindness-nav{display:flex;align-items:center;justify-content:space-between;gap:.35rem;margin-top:.65rem;flex-wrap:wrap;color:#584936;font:600 .85rem system-ui,sans-serif}
.kindness-action{border-color:#b59a70!important;color:#ffe5ad!important}
/* Fine light and mist are part of the existing painting rather than a new flat icon. */
.return-wonder{position:absolute;left:var(--wx);top:var(--wy);width:var(--ww);height:var(--wh);transform:translate(-50%,-50%);pointer-events:none;z-index:2;isolation:isolate;overflow:visible;mix-blend-mode:screen;opacity:.78}
.return-wonder i{position:absolute;display:block;pointer-events:none}
.return-wonder[data-kind="water"] i{height:.9%;width:var(--size);left:var(--px);top:var(--py);background:linear-gradient(90deg,transparent,var(--wonder-color),transparent);border-radius:50%;filter:blur(.65px);animation:return-shimmer 6s ease-in-out infinite;animation-delay:var(--delay)}
.return-wonder[data-kind="flies"] i{left:var(--px);top:var(--py);width:clamp(2px,.58vw,5px);height:clamp(2px,.58vw,5px);border-radius:50%;background:radial-gradient(circle,#fffbe5 5%,var(--wonder-color) 40%,transparent 75%);box-shadow:0 0 7px var(--wonder-color);animation:return-firefly 8s ease-in-out infinite;animation-delay:var(--delay)}
.return-wonder[data-kind="leaves"] i{width:var(--size);height:12%;left:var(--px);top:var(--py);background:radial-gradient(ellipse,var(--wonder-color) 0,transparent 70%);filter:blur(1.4px);animation:return-dapple 7s ease-in-out infinite;animation-delay:var(--delay)}
.return-wonder[data-kind="bow"]{background:radial-gradient(ellipse at 50% 82%,transparent 47%,#9bafff00 51%,#b8b3ff60 53%,#aaddd961 55%,#ffddab61 57%,#f9aab451 59%,transparent 64%);filter:blur(2px);mask-image:radial-gradient(ellipse at 58% 43%,#000 24%,transparent 78%);animation:return-bow 10s ease-in-out infinite}
.return-wonder[data-kind="mist"] i{height:19%;width:var(--size);left:var(--px);top:var(--py);background:radial-gradient(ellipse,var(--wonder-color) 0,transparent 70%);filter:blur(5px);animation:return-mist 11s ease-in-out infinite;animation-delay:var(--delay)}
.return-wonder[data-focused]{opacity:1}
.kindness-dialog .return-wonder-scene{aspect-ratio:3/2;max-height:none;width:min(100%,63dvh);margin-inline:auto}
.return-wonder-action{border-color:#c8ad78!important;color:#f9e4ad!important}
@keyframes return-shimmer{0%,100%{opacity:.1;scale:.62 1}35%{opacity:.66;scale:1 1}65%{opacity:.27;scale:.78 1}}
@keyframes return-firefly{0%,100%{opacity:.1;transform:translate(0,0)}25%{opacity:.75;transform:translate(3px,-6px)}50%{opacity:.18;transform:translate(9px,-3px)}75%{opacity:.63;transform:translate(-4px,-7px)}}
@keyframes return-dapple{0%,100%{opacity:.06;transform:translate(0,0)}45%{opacity:.50;transform:translate(5px,2px)}75%{opacity:.19;transform:translate(-2px,5px)}}
@keyframes return-bow{0%,100%{opacity:.14}50%{opacity:.72}}
@keyframes return-mist{0%,100%{opacity:.08;transform:translate(-8%,0)}50%{opacity:.50;transform:translate(9%,-7%)}}
@media(prefers-reduced-motion:reduce){.kindness-glow,.return-wonder,.return-wonder i{animation:none!important}.return-wonder i{opacity:.35}.return-wonder[data-kind="bow"]{opacity:.42}}
@media(max-height:500px){.kindness-dialog .kindness-scene{max-height:27dvh}.kindness-dialog{padding:.6rem}.kindness-letter{min-height:0}.kindness-dialog p{margin:.25rem 0}}
`;document.head.append(style);
function glow(at,t){const g=make("span",undefined,"kindness-glow");g.style.setProperty("--kindness-tint",tint[t.tone]);g.setAttribute("aria-hidden","true");at.append(g);return g}
function modal(title,opener){if(document.querySelector(".kindness-dialog[open]"))return null;const d=make("dialog",undefined,"kindness-dialog"),head=make("header"),h=make("h2",title),close=button("Back",()=>d.close());head.append(h,close);d.append(head);d.setAttribute("aria-label",title);document.body.append(d);d.addEventListener("close",()=>{d.remove();if(opener?.isConnected)opener.focus({preventScroll:true})},{once:true});return{d,h,show:()=>{d.showModal();close.focus({preventScroll:true})}}}
function scenePanel(t,region,owner,art,opener,mode,stage){const m=modal(mode==="wonder"?"A little moment of wonder":"A little act of kindness",opener);if(!m)return;const box=make("div",undefined,"kindness-scene"),im=make("img");im.src=art;im.alt=t.place;box.append(im);m.d.append(box);const p=make("p"),status=make("p",undefined,"kindness-note");status.setAttribute("role","status");m.d.append(p);let s=data(owner),e=s.entries[region]||{visits:0,kind:0};
 if(mode==="wonder"){glow(box,t);p.textContent=t.wonder+" Stay a little while if you wish."}
 else if(e.kind===2){glow(box,t);p.textContent=t.revisit+" A new thank-you is waiting in your backpack’s Trail letters."}
 else if(e.kind===1){p.textContent=t.after+" When you return another time, look around again."}
 else {p.textContent=t.before;const b=button(t.action,()=>{s=data(owner);e=s.entries[region]||{visits:1,kind:0};if(e.kind)return;e.kind=1;s.entries[region]=e;if(!persist(owner,s)){status.textContent="The browser couldn't save that kindness just now. Please try again.";return}p.textContent=t.after;b.remove();if(opener?.isConnected)opener.textContent="Remember your little kindness";status.textContent="There is no score or reward to chase. Your kindness is part of your own journey.";});m.d.append(b)}
 m.d.append(status);m.show();
}
function wonderLayer(stage,w,focused=false){
 const layer=make("span",undefined,"return-wonder");layer.setAttribute("aria-hidden","true");layer.dataset.kind=w.kind;if(focused)layer.dataset.focused="";
 for(const [k,v] of [["--wx",w.x+"%"],["--wy",w.y+"%"],["--ww",w.w+"%"],["--wh",w.h+"%"],["--wonder-color",w.color]])layer.style.setProperty(k,v);
 const coords=w.kind==="water"?[[18,14,20],[32,24,25],[21,36,13],[51,48,32],[33,58,26],[44,72,37],[14,86,22]]:w.kind==="flies"?[[15,38,9],[27,18,12],[43,58,8],[62,27,15],[77,46,9],[35,77,16]]:w.kind==="mist"?[[10,28,72],[23,48,75],[8,67,58]]:[[15,14,15],[33,29,18],[55,17,16],[21,58,22],[47,72,18],[66,46,17]];
 if(w.kind!=="bow")coords.forEach(([x,y,size],i)=>{const n=make("i");n.style.setProperty("--px",x+"%");n.style.setProperty("--py",y+"%");n.style.setProperty("--size",size+"%");n.style.setProperty("--delay",(-i*1.13)+"s");layer.append(n);});
 stage.append(layer);return layer;
}
function openReturnWonder(w,art,opener){
 const m=modal(w.title,opener);if(!m)return;
 const box=make("div",undefined,"kindness-scene return-wonder-scene"),im=make("img");im.src=art;im.alt=w.place;box.append(im);wonderLayer(box,w,true);
 m.d.append(box,make("p",w.text),make("p","Stay a little while if you like. This moment will be here whenever you return.","kindness-note"));m.show();
}
function scene({region,title,owner,stage,controls,art}){if(isFrame)return;activeOwner=owner||"";activeRegion=region;const t=tales[region];if(!stage||!controls)return;
 const sceneInfo={region,title,owner:activeOwner,stage,controls,art};
 for(const feature of ["TrailMicroWorlds","TrailNightSky","TrailWeatherWonders"]){try{window[feature]?.scene?.(sceneInfo)}catch(error){console.warn("An optional trail wonder could not open.",feature,error)}}
 stage.querySelectorAll(":scope > .kindness-glow,:scope > .return-wonder").forEach(n=>n.remove());const s=data(activeOwner);const changed=arrival(s,region,title);if(changed&&!persist(activeOwner,s))return;
 const w=returnWonders[region];if(w?.place===title&&s.wonders[region]>=2){wonderLayer(stage,w);if(!controls.querySelector(".return-wonder-action")){const b=button(w.action,()=>openReturnWonder(w,art,b));b.classList.add("return-wonder-action");controls.append(b)}}
 if(!t||t.place!==title)return;
 const e=s.entries[region]||{visits:1,kind:0},player=activeOwner;
 const add=(label,mode)=>{const b=button(label,()=>scenePanel(t,region,player,art,b,mode,stage));b.classList.add("kindness-action");controls.append(b);return b};
 if(e.visits>=2){glow(stage,t);add("Notice the changing light","wonder")}
 add(e.kind===2?"See what your kindness changed":e.kind===1?"Remember your little kindness":"A little act of kindness","kind");
}
function letters(owner){const s=data(owner),list=[];for(const [id,t] of Object.entries(tales)){const e=s.entries[id];if(e?.visits)list.push({title:"A note from "+t.guide,from:t.guide,place:t.country+" · "+t.place,body:t.welcome});if(e?.kind===2)list.push({title:"Thank you, explorer",from:t.guide,place:t.country+" · "+t.place,body:t.thanks});}return list}
function openLetters(owner=defaultOwner(),opener){const m=modal("Trail letters",opener);if(!m)return;const entries=letters(owner);let at=0;
 const paper=make("article",undefined,"kindness-letter"),nav=make("nav",undefined,"kindness-nav"),count=make("span"),previous=button("‹ Previous",()=>{at--;draw()}),next=button("Next ›",()=>{at++;draw()});nav.setAttribute("aria-label","Turn letters");nav.append(previous,count,next);m.d.append(paper,nav);count.setAttribute("aria-live","polite");
 function draw(){if(!entries.length){paper.replaceChildren(make("h3","A pocket for little letters"),make("p","As you explore new places and leave small acts of kindness, notes may find their way into your backpack. Nothing is timed or missable."));nav.hidden=true;return}const e=entries[Math.min(entries.length-1,Math.max(0,at))];paper.replaceChildren(make("h3",e.title),make("p",e.place,"kindness-note"),make("p","Dear explorer,"),make("p",e.body),make("p","With warm wishes, "+e.from,"letter-signature"));count.textContent=(at+1)+" / "+entries.length;previous.disabled=at===0;next.disabled=at===entries.length-1}draw();m.show();
}
function packButton(){const n=letters(defaultOwner()).length,label=n?"Trail letters · "+n:"Trail letters";for(const nav of document.querySelectorAll(".pack-pocket-tabs")){let b=nav.querySelector("[data-kindness-letters]");if(!b){b=button(label,()=>openLetters(defaultOwner(),b));b.dataset.kindnessLetters="";nav.append(b)}else if(b.textContent!==label)b.textContent=label;}}
function additionalBooks(){
 for(const pocket of document.querySelectorAll(".book-pocket")){
  if(pocket.querySelector(".trail-new-journal-buttons"))continue;
  const row=make("div",undefined,"trail-new-journal-buttons");
  const add=(name,module)=>{if(!window[module]?.open)return;const b=button(name,()=>window[module].open(defaultOwner(),b,activeRegion||new URLSearchParams(location.search).get('reading-region')||undefined));row.append(b)};
  add("✧ Night Sky Journal","TrailNightSky");
  add("⌕ Tiny Worlds Notebook","TrailMicroWorlds");
  if(row.childElementCount)pocket.append(row);
 }
}
function install(){const refresh=()=>{packButton();additionalBooks()};refresh();const obs=new MutationObserver(refresh);obs.observe(document.body,{childList:true,subtree:true})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",install,{once:true});else install();
window.TrailKindness={scene,openLetters};
})();
