(() => {
"use strict";
const q=id=>document.getElementById(id), read=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch{return null}};
const regions={
 au:{country:"Australia",title:"Roselight Billabong",back:"trail-of-little-wonders.html#roseglass-return",intro:"Follow a quiet bend in the billabong. At sunset, the still water catches a second sort of light."},
 uk:{country:"United Kingdom",title:"Roseglass Glen",back:"mistwood-expedition.html#roseglass-return",intro:"The old beck slips into a sheltered glen. A thin dusk hangs between the stones."},
 us:{country:"United States",title:"Rosewater Crossing",back:"starlit-american-expedition.html#roseglass-return",intro:"An old crossing in the low country lies beyond the lantern path, where the reeds are still and the shadows run deep."},
 de:{country:"Germany",title:"Roseglass Beechwood",back:"little-wonders-expansion.html?trail=de&v=roseglass-six-1",intro:"Quiet woodland paths gather stories from Germany’s fairy-tale towns."},
 nl:{country:"Netherlands",title:"Roseglass Reedbank",back:"little-wonders-expansion.html?trail=nl&v=roseglass-six-1",intro:"Look along the reeds for tales of the Dutch countryside."},
 sc:{country:"Scotland",title:"Roseglass Heather Grove",back:"little-wonders-expansion.html?trail=sc&v=roseglass-six-1",intro:"The Highlands hold stories in the shadows of the heather."}
};
const params=new URLSearchParams(location.search),region=params.get("region");
const journalChapters={au:"Australia",uk:"England",de:"Germany",us:"United States",nl:"Netherlands",sc:"Scotland"};
const requestedChapter=params.get("chapter");
const current=Object.hasOwn(regions,region)?region:"au", config=regions[current];
const crownEntry=current==="au"&&params.get("from")==="moonlit-crown";
const fromFirefly=current==="au"&&params.get("from")==="firefly-glade";
const fromPocket=params.get("from")==="book-pocket"&&window.parent!==window;
if(fromPocket)document.documentElement.classList.add("mythical-pocket-mode");
const auKey="dolphintouch-little-wonders-expedition",active=read(auKey);
const person=s=>String(s||"").trim().slice(0,40).toLowerCase();
const activeOwner=()=>person(read(auKey)?.player||read("dolphintouch-europe-preview-player-v1"));const owner=activeOwner(), key="dolphintouch-mythical-journal-v1:"+encodeURIComponent(owner);
const uk=read("dolphintouch-mistwood-v1:"+encodeURIComponent(owner));
const unlocked=window.TrailReset?.access(active?.player,active,uk)??{uk:active?.won===true,us:active?.won===true&&[0,1,2].every(i=>uk?.seals?.includes(i))};
const european=r=>["de","nl","sc"].includes(r);
const access=r=>r==="au"||european(r)||unlocked[r]===true;
const lore=window.MythicalLore||{};
const plans={
 au:[[0,1,2],[3,4],[5],[6],[7,8,9]],
 uk:[[0,1,2],[3,4],[5,6],[7,8,9]],
 us:[[0,1,2],[3,4],[5,6],[7,8,9]],
 de:[[0,1,2],[3,4],[5,6],[7,8,9]],nl:[[0,1,2],[3,4],[5,6],[7,8,9]],sc:[[0,1,2],[3],[4,5,6],[7,8,9]]
};
const mythicalDifficulty={
 au:{label:"Gentle",ms:6200,alpha:1,rest:1,hideShortcut:false},
 uk:{label:"Curious",ms:5700,alpha:.97,rest:1.06,hideShortcut:false},
 us:{label:"Searching",ms:5100,alpha:.94,rest:1.12,hideShortcut:true},
 de:{label:"Tricky",ms:4600,alpha:.91,rest:1.18,hideShortcut:true},
 nl:{label:"Elusive",ms:4000,alpha:.88,rest:1.24,hideShortcut:true},
 sc:{label:"Most elusive",ms:3500,alpha:.85,rest:1.30,hideShortcut:true}
};
const hunt=mythicalDifficulty[current];
const scenePlan=plans[current],totalPerCountry=scenePlan.flat().length;
const extraPath=(r,at)=>plans[r]?.[at]?.[0]===7;
const sceneFor=(r,i)=>plans[r].findIndex(path=>path.includes(i));
const entry=(r,i)=>Array.isArray(lore[r]?.[i])&&typeof lore[r][i][0]==="string"?lore[r][i]:null;
const legs=[null,"second","third","fourth"];
const pathFallback={
 au:[null,"Eucalypt Echo Pool","Roseglass Rainforest","Min Min Lookout"],
 uk:[null,"Roseglass Sea Arch","Roseglass Moor"],
 us:[null,"Gloaming Lake","Moonlit Marsh"]
};
const place=(r,path)=>extraPath(r,path)?lore.newTrails?.[r]?.place||"Roseglass Story Hollow":path===0?regions[r].title:lore[legs[path]]?.[r]?.place||lore[legs[path]]?.[r]?.title||pathFallback[r][path];
const introduction=(r,path)=>extraPath(r,path)?lore.newTrails?.[r]?.intro||"Look for three more visions.":path===0?lore.intros?.[r]||regions[r].intro:lore[legs[path]]?.[r]?.intro||"Follow the next path to see what else lives in the stories of this place.";
const fallbackXY=[[23,55],[51,55],[78,55],[31,55],[70,55],[35,56],[68,51]];
const coordinate=(row,i)=>Array.isArray(row?.[5])&&row[5].length>=2&&row[5].slice(0,2).every(Number.isFinite)?row[5]:fallbackXY[i];
function fromStore(){
 const s=read(key), finds={},painted={};
 for(const r of Object.keys(regions))finds[r]=[...new Set(Array.isArray(s?.finds?.[r])?s.finds[r].filter(j=>Number.isInteger(j)&&plans[r].flat().includes(j)):[])];
 for(const r of Object.keys(regions))painted[r]=[...new Set((Array.isArray(s?.painted?.[r])?s.painted[r]:[]).filter(i=>finds[r].includes(i)))];
 return {glasses:s?.glasses===true,finds,painted};
}
const requested=Number(params.get("scene"))-1;
const chapterOrder=Object.keys(journalChapters);
const firefly=window.TrailFireflyExposure;
function bookIds(r){const ids=plans[r]?.flat()||[];if(r==="au"&&firefly?.has(owner))ids.push(-1);return ids;}
const firstChapter=Object.hasOwn(journalChapters,requestedChapter)?requestedChapter:current;
let chapterDivider=false;
let state=fromStore(),lens=false,page=firstChapter,focusBack=null,encounter=-1,currentGlimpses=null,path=Number.isInteger(requested)&&scenePlan[requested]?requested:0;
const str=(id,value)=>q(id).textContent=value;
function persist(mutate){
 if(activeOwner()!==owner)return "The active explorer changed. Return to the trail and reopen this area.";
 const fresh=fromStore();
 mutate(fresh);
 try{localStorage.setItem(key,JSON.stringify(fresh));state=fresh;return ""}
 catch{return "This browser couldn’t save that change. Nothing was added."}
}
function link(el,url,label){
 let safe;try{const u=new URL(url);if(u.protocol==="https:")safe=u.href}catch{}
 el.hidden=!safe;
 if(safe){el.href=safe;el.textContent=label||"Read the source";el.rel="noopener noreferrer";el.target="_blank";}
}
const make=(t,text,cls)=>{const e=document.createElement(t);if(text)e.textContent=text;if(cls)e.className=cls;return e;};
const button=(text,f)=>{const e=make("button",text);e.type="button";e.onclick=f;return e;};
const idFor=(r,kind,at=0)=>extraPath(r,at)?"mythical-"+r+"-extra-landscape.webp":european(r)?"mythical-"+r+"-landscape-"+at+".webp":"mythical-"+r+"-"+(at>0?(at+1)+"-":"")+kind+".webp";
const pathButtons=scenePlan.map((_,i)=>{
 const b=button(place(current,i),()=>follow(i));b.dataset.path=String(i);
 b.setAttribute("aria-label","Path "+(i+1)+": "+place(current,i));q("rose-paths").append(b);return b;
});
const onward=q("rose-onward"),backPath=q("rose-back-path");
onward.onclick=()=>follow(path+1,true);backPath.onclick=()=>follow(path-1,true);
function counts(){
 const ids=state.finds[current],here=scenePlan[path].filter(i=>ids.includes(i)).length;
 str("find-count",ids.length+" of "+totalPerCountry+" logged in "+config.country+" · "+here+" of "+scenePlan[path].length+" on this path");
}
function showPath(){
 const label=place(current,path);
 str("region-label",config.country+" · Path "+(path+1)+" of "+scenePlan.length+" · "+hunt.label);
 str("scene-title",label);str("scene-intro",introduction(current,path));document.title=label+" · Roseglass Trails";
 pathButtons.forEach((b,i)=>b.setAttribute("aria-current",i===path?"location":"false"));
 onward.hidden=path===scenePlan.length-1;backPath.hidden=path===0;
 onward.textContent=onward.hidden?"":"Follow the trail to "+place(current,path+1);
 backPath.textContent=backPath.hidden?"":"Return to "+place(current,path-1);
}
function follow(next,fromBottom=false){
 if(next===path||!access(current)||!scenePlan[next])return;
 path=next;showPath();paint();
 const url=new URL(location.href);
 if(path===0)url.searchParams.delete("scene");else url.searchParams.set("scene",String(path+1));
 history.replaceState(null,"",url);
 str("rose-status",lens?"Keep still. Something may move in the shadows.":!state.glasses&&path>0?"The rose glasses are waiting on the first path.":"You’ve reached "+place(current,path)+".");
 if(fromBottom){const target=pathButtons[path];target.focus({preventScroll:true});target.scrollIntoView({block:"nearest"});}
 const preload=new Image();preload.src=idFor(current,"revealed",path);
}
const motion=matchMedia("(prefers-reduced-motion: reduce)");
const maskXY={
 au:[[9,13],[16,8],[11,15],[9,16],[12,11],[13,16],[15,8]],
 uk:[[9,14],[12,17],[10,12],[12,9],[14,13],[13,16],[13,13]],
 us:[[8,12],[11,16],[11,17],[13,9],[12,14],[13,16],[13,13]],
 de:Array.from({length:7},()=>[13,18]),nl:Array.from({length:7},()=>[13,18]),sc:Array.from({length:7},()=>[13,18])
};
function spotLabel(i){
 return state.finds[current].includes(i)?"Look closer: "+entry(current,i)[0]:"Look closer at the shadow";
}
function syncSpot(el,i){
 if(!el)return;
 const logged=state.finds[current].includes(i),label=spotLabel(i);
 el.dataset.logged=String(logged);
 if(el.classList.contains("rose-pin"))el.setAttribute("aria-label",label);
 else el.textContent=(logged?"✓ ":"")+label;
}
function glimpses(){
 const plate=q("rose-glimpse"),anchors=q("rose-markers"),controls=q("sighting-controls");
 const order=(path===0?[1,0,2]:[...scenePlan[path]].reverse()).filter(i=>entry(current,i));
 if(!order.length)return null;
 const wait=button(current==="au"?"Wait for another glimpse":"Show a hint · hold the glimpse",()=>show(true));
 wait.className="rose-wait quiet";controls.append(wait);
 const reduced=motion.matches;
 let cursor=0,timer,fade,held=false,finished=false,available=false,pin,action;
 plate.hidden=false;plate.src=idFor(current,"revealed",path);const spriteVision=extraPath(current,path),dreamVision=european(current)&&!spriteVision,vision=dreamVision||spriteVision;
 plate.classList.toggle("rose-dream-vision",dreamVision);plate.classList.toggle("rose-sprite-vision",spriteVision);
 function hide(){
  fade?.cancel();fade=null;plate.style.opacity="0";
  pin?.remove();pin=null;
 }
 function later(ms){
  clearTimeout(timer);
  if(!finished&&!held&&!document.hidden)timer=setTimeout(()=>show(false),ms);
 }
 function show(manual){
  if(finished||document.hidden)return;
  if(!manual&&(journal.open||detail.open||document.activeElement===action||document.activeElement===pin)){later(1000);return;}
  if(manual)clearTimeout(timer);
  hide();held=manual||reduced;
  const i=order[cursor++%order.length],row=entry(current,i),[x,y]=coordinate(row,i);
  const custom=lore.masks?.[current]?.[i];
  const [rx,ry]=Array.isArray(custom)&&custom.length>=2&&custom.slice(0,2).every(n=>Number.isFinite(n)&&n>=3&&n<=48)?custom:maskXY[current][i]||[13,18];
  if(vision){plate.src=paintingArt(current,i);plate.style.setProperty("--vision-x",x+"%");plate.style.setProperty("--vision-y",y+"%");if(spriteVision)plate.style.setProperty("--vision-width",(lore.extraWidths?.[current]?.[i-7]||24)+"%");}
  plate.style.setProperty("--shadow-x",x+"%");plate.style.setProperty("--shadow-y",y+"%");
  plate.style.setProperty("--shadow-w",rx+"%");plate.style.setProperty("--shadow-h",ry+"%");
  pin=button("",e=>openSighting(i,e.currentTarget));pin.className="rose-pin rose-shadow-tip";
  pin.dataset.creature=String(i);syncSpot(pin,i);
  pin.style.setProperty("--x",Math.min(92,Math.max(8,x))+"%");pin.style.setProperty("--y",Math.max(12,Math.min(88,y+7))+"%");
  anchors.append(pin);
  action?.remove();action=button("",e=>openSighting(i,e.currentTarget));
  action.dataset.creature=String(i);syncSpot(action,i);action.hidden=hunt.hideShortcut&&!held;controls.append(action);
  if(available){
   if(reduced)plate.style.opacity=vision?".86":".56";
   else if(held){
    plate.style.opacity=vision?".88":".62";
    fade=plate.animate?.([{opacity:0},{opacity:vision ? .88 : .62}],{duration:1150,easing:"ease-out"});
   }else{
    fade=plate.animate?.([{opacity:0},{opacity:(vision ? .85 : .61)*hunt.alpha,offset:.39},{opacity:(vision ? .76 : .53)*hunt.alpha,offset:.71},{opacity:0}],
     {duration:hunt.ms,easing:"ease-in-out",fill:"both"});
   }
  }
  if(manual)str("rose-status","A shadow pauses. Choose Look closer whenever you’re ready.");
  if(!held)timer=setTimeout(()=>{
   if(journal.open||detail.open||document.activeElement===action||document.activeElement===pin){
    plate.style.opacity=available?".45":"0";fade?.cancel();fade=null;held=true;return;
   }
   hide();if(hunt.hideShortcut)action?.remove();later(Math.round([1200,2350,1700][cursor%3]*hunt.rest));
  },hunt.ms+100);
 }
 function visibility(){
  if(document.hidden){
   clearTimeout(timer);
   if(!held){hide();action?.remove();action=null;}
  }else if(!held)later(1600);
 }
 document.addEventListener("visibilitychange",visibility);
 plate.decode().then(()=>{
  if(finished)return;
  available=true;
  if(held)plate.style.opacity=vision?".88":".62";
  else if(!action)later(2250);
 },()=>{
  if(!finished&&!held&&!action)later(2250);
 });
 return {
  remove(){
   finished=true;clearTimeout(timer);document.removeEventListener("visibilitychange",visibility);
   hide();plate.hidden=true;plate.removeAttribute("src");
  }
 };
}
function paint(){
 currentGlimpses?.remove();currentGlimpses=null;
 const picture=q("rose-picture");
 counts();
 q("pick").hidden=state.glasses||path!==0;q("wear").hidden=!state.glasses;
 q("wear").setAttribute("aria-pressed",String(lens));str("wear",lens?"Take off the rose glasses":"Put on the rose glasses");
 q("rose-stage").classList.toggle("wearing",lens);
 picture.src=idFor(current,"plain",path);
 picture.alt=lens?"A softly rose-tinted illustration of "+place(current,path)+".":place(current,path)+" at dusk.";
 q("rose-markers").replaceChildren();q("sighting-controls").replaceChildren();
 if(lens){if(european(current)||extraPath(current,path))for(const i of scenePlan[path]){const pre=new Image();pre.src=paintingArt(current,i);}currentGlimpses=glimpses();return;}
 if(!state.glasses&&path===0){
  const pin=button("",take);
  const glasses=make("img");glasses.src="mythical-rose-glasses.webp";glasses.alt="";pin.append(glasses);
  pin.className="rose-pin rose-pickup";pin.setAttribute("aria-label","Take the rose glasses");
  const pair=lore.pickups?.[current]||[23,76];
  pin.style.setProperty("--x",pair[0]+"%");pin.style.setProperty("--y",pair[1]+"%");q("rose-markers").append(pin);
 }
}
motion.addEventListener?.("change",()=>{if(lens&&access(current))paint()});
function take(){
 const error=persist(s=>{s.glasses=true;});
 if(error){str("rose-status",error);return;}
 paint();str("rose-status","A pair of rose glasses is now yours on every Roseglass Trail. Put them on for another look.");
 q("wear").focus({preventScroll:true});
}
q("pick").onclick=take;
q("wear").onclick=()=>{
 if(!state.glasses)return;
 lens=!lens;paint();
 str("rose-status",lens?(current==="au"?"Take your time. A shadow might pass through the scene.":"Glimpses are shorter here. Use Show a hint if you need more time."):"You’re looking at the ordinary trail again.");
};
const journal=q("mythical-journal"), detail=q("mythical-sighting");
const paintingArt=(r,i)=>"mythical-"+r+"-watercolor-"+i+".webp";
const paintLabel=(r,i)=>state.painted[r].includes(i)?"View watercolor":"Paint this sighting";
function openPainting(r,i,opener){
 state=fromStore();
 const row=entry(r,i);if(!row||!state.finds[r].includes(i))return;
 window.MythicalWatercolor?.open({name:row[0],src:paintingArt(r,i),saved:state.painted[r].includes(i),save:()=>{
  if(!fromStore().finds[r].includes(i))return "This sighting is no longer in the active journal.";
  return persist(s=>{if(s.finds[r].includes(i)&&!s.painted[r].includes(i))s.painted[r].push(i);});
 },back:()=>{
  state=fromStore();
  if(journal.open)journalPage(page);
  if(detail.open)updateSightingPaint();
  const target=opener.isConnected?opener:journal.querySelector('[data-myth-paint="'+r+':'+i+'"]');
  target?.focus({preventScroll:true});
 }});
}
function updateSightingPaint(){
 const b=q("sighting-paint"),known=state.finds[current].includes(encounter);
 b.hidden=!known;b.textContent=known?paintLabel(current,encounter):"Paint this sighting";
}
q("sighting-paint").onclick=e=>{if(detail.open)openPainting(current,encounter,e.currentTarget);};
function portrait(r,row,i){
 const frame=make("figure",null,"mythical-portrait"),pic=make("img");
 const [x,y]=coordinate(row,i);
 pic.alt=row[0]+" in watercolor";pic.loading="lazy";
 frame.classList.add("watercolor");
 pic.addEventListener("error",()=>{
  frame.classList.remove("watercolor");
  pic.alt="Illustrated detail: "+row[0];
  pic.src=idFor(r,"revealed",sceneFor(r,i));
 },{once:true});
 pic.src=paintingArt(r,i);
 frame.style.setProperty("--crop-x",Math.max(10,Math.min(90,x))+"%");
 frame.style.setProperty("--crop-y",Math.max(10,Math.min(90,y))+"%");
 frame.append(pic);return frame;
}

const printTreasureUrl=(r,i)=>Object.hasOwn(regions,r)&&Number.isInteger(i)&&i>=0&&i<10?"https://dolphintouch.github.io/fox-wisdom-oracle/mythical-creatures.html?country="+encodeURIComponent(r)+"&creature="+i:null;
function showPrintTreasure(r,i,saved,fresh=false){
 const section=q("myth-print-treasure"),url=printTreasureUrl(r,i);
 section.hidden=!saved||!url;
 if(section.hidden)return;
 str("myth-print-title",fresh?"✧ Surprise! A printable treasure!":"✧ Your printable treasure");
 link(q("myth-print-link"),url,"Open your printable treasure");
}
function openSighting(i,opener){
 const row=entry(current,i);
 if(!lens||sceneFor(current,i)!==path||!row)return;
 encounter=i;focusBack=opener;q("sighting-portrait").replaceChildren(portrait(current,row,i));str("sighting-title",row[0]);str("sighting-description",row[1]);str("sighting-lore",row[2]);link(q("sighting-source"),row[3],row[4]);
 const saved=state.finds[current].includes(i);
 q("sighting-save").disabled=saved;str("sighting-save",saved?"✓ Logged in the Mythical Journal":"Log in the Mythical Journal");str("sighting-feedback","");
 showPrintTreasure(current,i,saved);updateSightingPaint();detail.showModal();
}
detail.addEventListener("close",()=>{if(focusBack?.isConnected)focusBack.focus({preventScroll:true});encounter=-1;});
q("sighting-save").onclick=()=>{
 const i=encounter, wasPin=focusBack?.classList.contains("rose-pin"), firstDiscovery=!state.finds[current].includes(i);
 if(!lens||!detail.open||sceneFor(current,i)!==path||!entry(current,i))return;
 const error=persist(s=>{if(!s.finds[current].includes(i))s.finds[current].push(i)});
 if(error){str("sighting-feedback",error);return}
 counts();
 const pin=q("rose-markers").querySelector('[data-creature="'+i+'"]'), row=q("sighting-controls").querySelector('[data-creature="'+i+'"]');
 syncSpot(pin,i);syncSpot(row,i);
 focusBack=wasPin?pin:row;
 str("sighting-feedback","Added to your separate Mythical Journal.");q("sighting-save").disabled=true;str("sighting-save","✓ Logged in the Mythical Journal");showPrintTreasure(current,i,true,firstDiscovery);updateSightingPaint();
 detail.querySelector('form button').focus({preventScroll:true});
};
function storytellers(r){
 const box=q("journal-storytellers"),list=q("journal-storyteller-links"),records=lore.storytellers?.[r];
 const items=(Array.isArray(records)?records:[]).flatMap(row=>{
  if(!Array.isArray(row)||typeof row[0]!=="string"||!row[0].trim()||typeof row[1]!=="string"||!row[1].trim())return [];
  let url;
  try{url=new URL(row[2]);}catch{return [];}
  if(url.protocol!=="https:"||url.username||url.password)return [];
  const item=make("li"),a=make("a");
  link(a,url.href,row[0]);item.append(a,make("small",row[1]));
  return [item];
 });
 list.replaceChildren(...items);
 box.hidden=!items.length;
 if(box.dataset.region!==r||box.hidden)box.open=false;
 box.dataset.region=r;
}
const folio=q("myth-folio"),pages=q("journal-entries"),oneLeaf=matchMedia("(max-width:650px), (max-height:400px)");
const leafCount=()=>oneLeaf.matches?1:2;
let folioIndex=0,flip=null,unfoldTimer=0,storedSound=false,audio=null;
try{storedSound=sessionStorage.getItem("dolphintouch-mythical-page-sound")==="on";}catch{}
function soundPolicy(){
 if(!fromPocket)return {on:storedSound,volume:.25};
 try{
  const doc=window.parent.document;
  const main=doc.getElementById("field-sound-open"),regional=doc.getElementById("regionalSound");
  const enabled=(main||regional)?.getAttribute("aria-pressed")==="true"&&doc.getElementById("field-effects-enabled")?.getAttribute("aria-pressed")!=="false";
  const volume=Math.min(1,Math.max(0,Number(doc.getElementById("field-volume")?.value??25)/100||0));
  return {on:enabled,volume};
 }catch{return {on:false,volume:0};}
}
const soundButton=q("myth-page-sound");
soundButton.hidden=fromPocket;
function soundLabel(){
 soundButton.textContent="Page sounds "+(storedSound?"on":"off");
 soundButton.setAttribute("aria-pressed",String(storedSound));
}
soundLabel();
soundButton.onclick=()=>{storedSound=!storedSound;try{sessionStorage.setItem("dolphintouch-mythical-page-sound",storedSound?"on":"off");}catch{}soundLabel();if(storedSound)paperSound();else audio?.pause();};
function paperSound(){
 const {on,volume}=soundPolicy();
 if(!on||!volume||document.hidden)return;
 if(!audio){audio=new Audio("gear-book-paper.wav?v=2");audio.hidden=true;audio.dataset.mythPaper="";document.body.append(audio);}
 audio.volume=Math.min(1,volume*1.8);audio.currentTime=0;audio.play().catch(()=>{});
}
function pageCard(r,i,index){
 if(i===-1){
  const card=make("article",null,"myth-folio-leaf");
  card.append(make("div","Firefly Glade · Photograph","myth-folio-chapter"),make("h3",firefly.title),firefly.picture("myth-lanternwing-record"),make("p",firefly.caption),make("span",String(index+1),"myth-folio-number"));
  return card;
 }
 const row=entry(r,i),seen=state.finds[r].includes(i)&&row;
 const card=make("article",null,"myth-folio-leaf");
 card.append(make("div",place(r,sceneFor(r,i)),"myth-folio-chapter"),make("h3",seen?row[0]:"Undiscovered encounter"));
 if(seen){
  card.append(portrait(r,row,i),make("p",row[1]),make("p",row[2],"myth-folio-lore"));
  const actions=make("div",null,"actions myth-paint-card");
  const brush=button(paintLabel(r,i),e=>openPainting(r,i,e.currentTarget));brush.dataset.mythPaint=r+":"+i;
  brush.setAttribute("aria-label",paintLabel(r,i)+" · "+row[0]);actions.append(brush);
  const linkSource=make("a");link(linkSource,row[3],row[4]);actions.append(linkSource);const treasure=printTreasureUrl(r,i);if(treasure){const a=make("a",null,"myth-treasure-link");link(a,treasure,"✧ Printable treasure");a.setAttribute("aria-label","Printable treasure for "+row[0]);actions.append(a);}card.append(actions);
 }else{
  card.classList.add("myth-folio-empty");
  card.append(make("span","✧","myth-empty-mark"),make("p","This page is waiting. Put on the rose glasses and log your next sighting to fill it."));
 }
 card.append(make("span",String(index+1),"myth-folio-number"));
 return card;
}
function journalPage(r){
 if(page!==r)folioIndex=0;
 page=r;
 const country=journalChapters[r],at=chapterOrder.indexOf(r);
 const previous=q("myth-page-prev"),next=q("myth-page-next");
 next.textContent="Next page ›";previous.textContent="‹ Previous page";
 if(chapterDivider){
  const divider=window.TrailBookChapters?.divider(r)||make("h3",country);
  pages.dataset.spread="1";pages.replaceChildren(divider);
  str("journal-count",country+" · Chapter divider");str("myth-page-count","Chapter "+(at+1)+" of "+chapterOrder.length);
  previous.disabled=next.disabled=false;storytellers(r);return;
 }
 if(!Object.hasOwn(regions,r)){
  const blank=make("article",null,"myth-folio-leaf myth-folio-empty");blank.append(make("span","✧","myth-empty-mark"),make("h3",country),make("p","No mythical sightings are recorded for this trail yet."));
  pages.dataset.spread="1";pages.replaceChildren(blank);str("journal-count",country+" · A new chapter");
  str("myth-page-count","No sightings yet");previous.disabled=at===0;next.disabled=at===chapterOrder.length-1;
  if(!next.disabled)next.textContent="Next chapter ›";storytellers(r);return;
 }
 const n=state.finds[r].length;
 str("journal-count",country+" · "+n+" of "+totalPerCountry+" logged · "+Object.values(state.finds).reduce((s,a)=>s+a.length,0)+" of "+(totalPerCountry*Object.keys(regions).length)+" worldwide");
 const ids=bookIds(r),count=leafCount();
 if(r==="au"&&ids.includes(-1))q("journal-count").append(document.createTextNode(" · 1 bonus photograph"));
 folioIndex=Math.min(Math.floor(folioIndex/count)*count,Math.floor((ids.length-1)/count)*count);
 const stop=Math.min(ids.length,folioIndex+count);
 const children=ids.slice(folioIndex,stop).map((id,at)=>pageCard(r,id,folioIndex+at));
 if(children.length<count){const end=make("article",null,"myth-folio-leaf myth-folio-empty");end.setAttribute("aria-hidden","true");end.append(make("span","✧","myth-empty-mark"));children.push(end);}
 pages.dataset.spread=String(count);pages.replaceChildren(...children);
 str("myth-page-count",stop>folioIndex+1?"Pages "+(folioIndex+1)+"–"+stop+" of "+ids.length:"Page "+stop+" of "+ids.length);
 previous.disabled=folioIndex===0&&at===0;next.disabled=stop===ids.length&&at===chapterOrder.length-1;
 if(stop===ids.length&&!next.disabled)next.textContent="Next chapter ›";
 storytellers(r);
}
function clearFlip(){if(!flip)return;const f=flip;flip=null;f.animation?.cancel();f.leaf.remove();}
function turnPage(dir){
 const at=chapterOrder.indexOf(page),count=bookIds(page).length;
 const next=folioIndex+dir*leafCount();
 if(chapterDivider||next<0||next>=count){
  clearFlip();
  if(chapterDivider){
   chapterDivider=false;
   if(dir<0){page=chapterOrder[at-1];folioIndex=Math.max(0,bookIds(page).length-1);}
   else folioIndex=0;
  }else if(dir<0&&at>0){chapterDivider=true;}
  else if(dir>0&&at<chapterOrder.length-1){page=chapterOrder[at+1];chapterDivider=true;folioIndex=0;}
  else return;
  journalPage(page);paperSound();
  if(chapterDivider&&pages.firstElementChild)window.TrailBookChapters?.animateDivider(pages.firstElementChild,dir);
  return;
 }
 clearFlip();
 const leaf=!motion.matches&&folio.animate?(dir>0?pages.lastElementChild:pages.firstElementChild)?.cloneNode(true):null;
 if(leaf){
  leaf.inert=true;leaf.setAttribute("aria-hidden","true");leaf.classList.add("myth-leaf-turn",dir>0?"turn-onward":"turn-back");
  if(leafCount()===1)leaf.classList.add("turn-single");
  folio.append(leaf);
 }
 folioIndex=next;journalPage(page);paperSound();
 if(leaf){
  const animation=leaf.animate([{transform:"rotateY(0deg)",opacity:.99},{transform:"rotateY("+(dir>0?-118:118)+"deg)",opacity:0}],{duration:460,easing:"cubic-bezier(.24,.64,.42,1)"});
  flip={leaf,animation};animation.finished.catch(()=>{}).finally(()=>{leaf.remove();if(flip?.leaf===leaf)flip=null;});
 }
}
q("myth-page-prev").onclick=()=>turnPage(-1);
q("myth-page-next").onclick=()=>turnPage(1);
journal.addEventListener("keydown",e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.repeat||e.target.matches("input,textarea,select"))return;
 if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();turnPage(e.key==="ArrowLeft"?-1:1);}
});
oneLeaf.addEventListener("change",()=>{clearFlip();if(journal.open)journalPage(page);});
function openBook(){
 state=fromStore();page=firstChapter;chapterDivider=false;folioIndex=fromFirefly&&params.get("bonus")==="lanternwing"?Math.max(0,bookIds(page).indexOf(-1)):0;clearFlip();journalPage(page);
 if(journal.open)return;
 if(fromPocket)journal.show();else journal.showModal();
 if(!motion.matches){
  folio.setAttribute("data-unfolding","");
  clearTimeout(unfoldTimer);unfoldTimer=setTimeout(()=>folio.removeAttribute("data-unfolding"),860);
 }
}
q("journal-open").onclick=openBook;
journal.addEventListener("close",()=>{clearFlip();audio?.pause();clearTimeout(unfoldTimer);folio.removeAttribute("data-unfolding");});
document.addEventListener("visibilitychange",()=>{if(document.hidden)audio?.pause();});
const back=crownEntry?"trail-of-little-wonders.html?v=roseglass-nook-1#moonlit-crown":fromFirefly?"trail-of-little-wonders.html#painted-trail":config.back;
q("trail-back").href=back;q("locked-back").href=back;
if(crownEntry)q("trail-back").textContent="← Back to Moonlit Crown";
if(fromFirefly)q("trail-back").textContent="← Back to the Australian trail";
if(fromPocket){
 journal.querySelector(".journal-head form").hidden=true;
 q("journal-open").click();
 document.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&!q("mythical-studio")?.open&&!detail.open){
   e.preventDefault();window.parent.postMessage("roseglass-pocket-close",location.origin);
  }
 });
 window.parent.postMessage("roseglass-pocket-ready",location.origin);
 return;
}
showPath();
q("locked").hidden=access(current);q("explore").hidden=!access(current);
if(access(current)){
 if(!scenePlan[path].some(i=>entry(current,i)))str("rose-status","The local lore pages couldn’t load. You can still open your journal or return to the trail.");
 else if(!state.glasses&&path>0)str("rose-status","The rose glasses are waiting on the first path.");
 paint();
 const preload=new Image();preload.src=idFor(current,"revealed",path);
}
if(params.get("journal")==="open")q("journal-open").click();
})();
