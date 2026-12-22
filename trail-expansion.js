(() => {
"use strict";
const all=window.TrailExpansionData||{}, tools=["map","gps","journal","pack","photo","scrapbook"];
const order=["nl","de","sc"], q=id=>document.getElementById(id), details=q("overlay"), dialogBody=q("body");
const get=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch{return null}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const old=get("dolphintouch-little-wonders-expedition");
const initialPlayer=typeof old?.player==="string"?old.player.trim().slice(0,40):"";
const playerKey="dolphintouch-europe-preview-player-v1";
let player=initialPlayer||(typeof get(playerKey)==="string"?get(playerKey).slice(0,40):"");
let key="", cfg=null, data=null, slot="", scene=0, activeMoment="", opener=null, sequence=[];
const el=(tag,label,cls)=>{let n=document.createElement(tag);if(label!=null)n.textContent=label;if(cls)n.className=cls;return n};
const btn=(label,fn,cls)=>{const b=el("button",label,cls);b.type="button";b.onclick=fn;return b};
const picture=(src,alt)=>{const n=el("img");n.src=src;n.alt=alt||"";n.loading="lazy";return n};
const unique=list=>Array.from(new Set(list));
const catalog=()=>cfg.scenes.flatMap((s,i)=>s.finds.map(f=>({...f,at:i})));
const validMoment=k=>["tide","river","mist","otter"].includes(k);
function normalize(raw){
 const ids=new Set(catalog().map(f=>f.id)), max=cfg.scenes.length-1;
 const a=Array.isArray(raw?.seen)?raw.seen.filter(x=>ids.has(x)):[];
 const clues=Array.isArray(raw?.clues)?raw.clues.filter(i=>Number.isInteger(i)&&i>=0&&i<=max):[];
 const photos=Array.isArray(raw?.photos)?raw.photos.filter(p=>p&&Number.isInteger(p.at)&&p.at>=0&&p.at<=max&&Number.isFinite(p.when)).slice(-20).map(p=>({at:p.at,when:p.when,moment:validMoment(p.moment)?p.moment:""})):[];
 return {seen:unique(a),clues:unique(clues),photos,at:Number.isInteger(raw?.at)&&raw.at>=0&&raw.at<=max?raw.at:0,far:raw?.far===true,signature:typeof raw?.signature==="string"?raw.signature.trim().slice(0,40):""};
}
function store(){
 if(!save(slot,data))stat("This browser couldn’t save the change. It is still available for this visit.");
}
function stat(message){q("status").textContent=message||""}
function stats(){
 if(!cfg)return;
 const found=cfg.required.filter(id=>data.seen.includes(id)).length;
 q("progress").textContent=found+"/"+cfg.required.length+" required nature finds · "+data.clues.length+"/"+cfg.scenes.length+" clues"+(data.signature?" · ✓ Cache logged":"");
 q("scrapbook").textContent="▧ Scrapbook · "+data.photos.length;
}
function sheet(title,source){
 q("overlayTitle").textContent=title;dialogBody.replaceChildren();window.TrailBookChapters?.hideNativeTabs(details);
 if(!details.open){opener=source||document.activeElement;details.showModal();}
 details.scrollTop=0;
}
function close(){if(details.open)details.close()}
q("close").onclick=close;
details.addEventListener("close",()=>{if(opener?.isConnected)opener.focus({preventScroll:true});opener=null});
function setCountry(id,{move=false,writeUrl=true}={}){
 if(!order.includes(id)||!all[id])return;
 if(details.open)close();
 key=id;cfg=all[id];
 slot="dolphintouch-europe-preview-v1:"+id+":"+encodeURIComponent(player.trim().toLowerCase());
 data=normalize(get(slot));scene=data.at;activeMoment="";sequence=[];
 if(writeUrl){const u=new URL(location.href);u.searchParams.set("trail",id);history.replaceState(null,"",u)}
 document.title=cfg.title+" · The Trail of Little Wonders";
 if(/^#[a-f0-9]{6}$/i.test(cfg.palette||""))document.documentElement.style.setProperty("--accent",cfg.palette);
 const intro=q("intro");intro.replaceChildren(el("span",cfg.country+" · "+cfg.subtitle,"eyebrow"),el("h1",cfg.title),el("p",cfg.intro));
 for(const button of q("country").children)button.setAttribute("aria-current",String(button.dataset.country===id));
 q("play").hidden=false;stat("");draw(move);
}
function nav(to,{skipSave=false}={}){
 if(!cfg.scenes[to])return;
 if(details.open)close();scene=to;activeMoment="";
 data.at=to;if(to>0)data.far=true;
 if(!skipSave)store();
 stat("");draw(true);
}
function action(label,icon,run,xy=null,kind=""){
 const b=btn(label,()=>run(b),kind==="on"?"action-next":kind==="back"?"action-back":"");
 q("actions").append(b);
 if(Array.isArray(xy)){
  const pin=btn(icon,()=>run(pin));pin.setAttribute("aria-label",label);pin.title=label;pin.dataset.kind=kind;
  pin.style.setProperty("--x",Math.max(6,Math.min(94,xy[0]))+"%");
  pin.style.setProperty("--y",Math.max(7,Math.min(92,xy[1]))+"%");
  q("hotspots").append(pin);
 }
}
function point(label,icon,xy,kind,run){
 const p=btn(icon,()=>run(p));p.setAttribute("aria-label",label);p.title=label;p.dataset.kind=kind;
 p.style.setProperty("--x",Math.max(6,Math.min(94,xy[0]))+"%");
 p.style.setProperty("--y",Math.max(7,Math.min(92,xy[1]))+"%");
 q("hotspots").append(p);
}
// Gentle, opt-in regional music at each second scenic stop.
const countryThemes={
 sc:{name:"Mist Over the Glen",file:"scotland-mist-over-the-glen.mp3"},
 nl:{name:"A New Path",file:"netherlands-a-new-path.mp3"},
 de:{name:"Wandering Through Wonder",file:"germany-wandering-through-wonder.mp3"}
};
let themeAudio=null,themeKey="",themeButton=null,themeRun=0,themeContext=null,themeGain=null,themeTimer=0;
function themeLabel(playing){
 if(!themeButton)return;
 themeButton.setAttribute("aria-pressed",String(playing));
 themeButton.textContent=playing?"♫ Scenic music on":"♫ Scenic music off";
}
function themeRamp(v,t){
 if(!themeAudio)return;
 if(themeContext&&themeGain){
  const now=themeContext.currentTime,g=themeGain.gain;
  if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(now);else{g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);}
  g.linearRampToValueAtTime(v,now+t);
 }else themeAudio.volume=v;
}
function stopTheme(immediate=false){
 const a=themeAudio,run=++themeRun;clearTimeout(themeTimer);themeLabel(false);
 if(!a)return;
 themeRamp(0,immediate?0:.26);
 const pause=()=>{if(run===themeRun)a.pause();};
 if(immediate||!themeGain)pause();else themeTimer=setTimeout(pause,280);
}
const themeModal=()=>!!document.querySelector("dialog[open]");
function toggleTheme(){
 if(!countryThemes[key]||scene!==cfg.scenes.length-1||document.hidden||themeModal())return;
 if(themeAudio&&!themeAudio.paused){stopTheme(true);return;}
 clearTimeout(themeTimer);const run=++themeRun;
 if(!themeAudio||themeKey!==key){
  if(themeAudio)themeAudio.pause();
  try{themeContext?.close().catch(()=>{});}catch{}
  themeContext=null;themeGain=null;
  themeKey=key;themeAudio=new Audio(countryThemes[key].file);themeAudio.loop=true;themeAudio.preload="none";themeAudio.volume=0;
  try{
   const C=window.AudioContext||window.webkitAudioContext;
   if(C){themeContext=new C();themeGain=themeContext.createGain();themeGain.gain.value=0;
    themeContext.createMediaElementSource(themeAudio).connect(themeGain).connect(themeContext.destination);themeAudio.volume=1;}
  }catch{themeGain=null;}
 }
 const a=themeAudio;
 themeContext?.resume().catch(()=>{});themeRamp(.55,1.8);themeLabel(true);
 a.play().then(()=>{if(a!==themeAudio||themeKey!==key||document.hidden||themeModal()||scene!==cfg.scenes.length-1||themeButton?.getAttribute("aria-pressed")!=="true")a.pause();}).catch(()=>{if(run===themeRun){themeLabel(false);stat("Music couldn't play. Tap the music button to try again.");}});
}
function drawTheme(){
 const selected=countryThemes[key],eligible=!!selected&&scene===cfg.scenes.length-1&&!(window.parent!==window&&new URLSearchParams(location.search).has("book-chapter"));
 if(!eligible||themeKey&&themeKey!==key)stopTheme(true);
 themeButton?.remove();themeButton=null;
 if(!eligible)return;
 themeButton=btn("♫ Scenic music off",toggleTheme);
 themeButton.title=selected.name+" · Dolphintouch, made with Treblo";
 q("actions").append(themeButton);
 themeLabel(!!themeAudio&&!themeAudio.paused&&themeKey===key);
}
document.addEventListener("visibilitychange",()=>{if(document.hidden)stopTheme(true);});
window.addEventListener("pagehide",()=>stopTheme(true));
new MutationObserver(()=>{if(themeAudio&&!themeAudio.paused&&themeModal())stopTheme(true);}).observe(document.body,{subtree:true,attributes:true,attributeFilter:["open"]});
function draw(move=false){
 const f=cfg.scenes[scene];
 q("sceneName").textContent=f.name;
 q("caption").textContent=f.caption;
 q("art").src=f.art;q("art").alt=f.alt;
 q("hotspots").replaceChildren();q("actions").replaceChildren();
 const glow=q("glow");delete glow.dataset.moment;
 if(activeMoment)glow.dataset.moment=activeMoment;
 window.TrailRegionalShops?.render({region:key,area:0,stop:scene,spots:q("hotspots"),controls:q("actions"),player});
 if(scene===0)action(f.onward||"Follow the trail","↑",()=>nav(1),f.onwardXY,"on");
 else action("Back to "+cfg.scenes[0].name,"↶",()=>nav(0),f.returnXY,"back");
 if(f.clue){
  const read=data.clues.includes(scene);
  action(read?"Reread: "+f.clue.label:f.clue.label,read?"✓":"◇",source=>clue(source),f.clue.xy,read?"found":"clue");
 }
 for(const found of f.finds){
  const logged=data.seen.includes(found.id);
  point((logged?"Recorded: ":"Look closely: ")+found.name,logged?"✓":"✦",found.xy,logged?"found":"nature",source=>sighting(found,source));
 }
 if(scene===cfg.scenes.length-1){
  action(data.signature?"Revisit "+cfg.cacheName:"Search for "+cfg.cacheName,"⌕",source=>cache(source),f.hideXY,"visit");
 }
 if(cfg.moment?.enhanced&&window.TrailExpansionMoments)window.TrailExpansionMoments.draw({key,slot,cfg,scene,action,stat,sheet,source:q("scene"),body:dialogBody,redraw:()=>draw(false)});
 else if(scene===cfg.scenes.length-1&&cfg.moment)action(cfg.moment.label,"✦",()=>moment());
 window.TrailLochOtter?.draw({key,cfg,scene,action,stat,source:q("scene"),art:q("art"),photo:q("photo")});
 drawTheme();
 stats();
 if(move){q("sceneName").focus({preventScroll:true});q("sceneName").scrollIntoView({block:"nearest"});}
}
function moment(){
 if(!cfg.moment||!validMoment(cfg.moment.kind))return;
 activeMoment=cfg.moment.kind;
 const glow=q("glow");delete glow.dataset.moment;void glow.offsetWidth;glow.dataset.moment=activeMoment;
 stat(cfg.moment.text);q("scene").scrollIntoView({block:"nearest"});
}
function clue(source){
 const f=cfg.scenes[scene].clue;if(!f)return;
 const before=data.clues.includes(scene);
 if(!before){data.clues.push(scene);store();stats();source.textContent=source.parentElement===q("hotspots")?"✓":"Reread: "+f.label;}
 sheet(f.label,source);
 const paper=el("div",null,"paper");paper.append(el("p",f.text),el("p","✓ Clue copied into your field journal."));
 dialogBody.append(paper,btn("Back to the trail",close,"primary"));
}
function sighting(f,source){
 sheet(f.name,source);
 const paper=el("div",null,"paper");paper.append(el("p",f.type+" · "+cfg.scenes[scene].name,"eyebrow"),el("p",f.detail));
 if(f.source&&/^https:\/\//.test(f.source)){const guide=el("a","Read more in the field guide");guide.href=f.source;guide.target="_blank";guide.rel="noopener";paper.append(guide);}
 if(cfg.required.includes(f.id))paper.append(el("p","Required nature find for this stretch."));
 if(data.seen.includes(f.id))paper.append(el("p","✓ Already logged."));
 else paper.append(btn("Log this find",()=>{
   if(!data.seen.includes(f.id)){data.seen.push(f.id);store();stats();}
   if(source?.isConnected){source.textContent="✓";source.dataset.kind="found";source.setAttribute("aria-label","Recorded: "+f.name);}
   sighting(f,source);
 },"primary"));
 dialogBody.append(paper,btn("Back to the trail",close));
}
function journal(source,missing=false){
 sheet(missing?"What I’m missing":"Field Journal",source);window.TrailBookChapters?.fieldTabs(details,details.querySelector(".dialogHead"),key);
 const paper=el("section",null,"paper"), list=el("ul",null,"cozy-list");
 const labels=cfg.required.map(id=>catalog().find(x=>x.id===id)).filter(Boolean);
 paper.append(el("h3","Required nature finds"));
 for(const e of labels)paper.append(el("p",(data.seen.includes(e.id)?"✓ Logged: ":"Still needed: ")+e.name+" · "+cfg.scenes[e.at].name));
 paper.append(btn(missing?"Back to logged sightings":"Show what I’m missing",()=>journal(source,!missing)));
 const items=catalog().filter(f=>data.seen.includes(f.id)!==missing);
 if(!items.length)paper.append(el("p",missing?"Every nature find on this stretch is logged.":"Nothing recorded yet. Tap a sparkle in the scene to start."));
 for(const f of items){
  const row=el("li",null,"card");row.append(el("h3",f.name),el("p",cfg.scenes[f.at].name+" · "+f.type),el("p",missing?f.hint:f.detail));list.append(row);
 }
 paper.append(list,el("h3","Cache clues"));
 cfg.scenes.forEach((s,i)=>paper.append(el("p",data.clues.includes(i)?"✓ "+s.clue.text:"Not read yet · "+s.name)));
 dialogBody.append(paper);
}
function mapOpen(source){
 sheet(cfg.country+" trail map",source);
 const base=el("div",null,"stump"),roll=el("section",null,"map-roll"),list=el("ul",null,"cozy-list");
 const atlas=el("a","↶ World Atlas");atlas.href="world-trail-atlas.html";
 roll.append(atlas,el("h3",cfg.title),el("p","Choose a place you’ve reached, or explore onward from the trailhead."));
 cfg.scenes.forEach((s,i)=>{
  const li=el("li",null,"card");
  const b=btn(s.name,()=>nav(i));b.disabled=i>0&&!data.far&&scene===0;
  li.append(picture(s.art,s.alt),b,el("p",i===scene?"You are here.":b.disabled?"Follow the trail to discover this spot.":i===0?"Trailhead":"Also on this stretch"));list.append(li);
 });
 roll.append(list);base.append(roll);dialogBody.append(base);
}
function gpsOpen(source){
 sheet("Trail GPS",source);
 const receiver=el("div",null,"receiver"),display=el("div",null,"screen");
 const next=cfg.scenes.findIndex((s,i)=>s.clue&&!data.clues.includes(i));
 const here=cfg.scenes[scene];
 receiver.append(el("p","WILDERNESS RECEIVER · VIRTUAL GRID","eyebrow"),display);
 display.append(el("h3",here.name),el("p","Your position · "+(scene===0?"B2":"D4")),el("p",next<0?"✓ All cache clues recorded":"Next unread clue · "+cfg.scenes[next].name));
 if(next<0)receiver.append(btn("Open field journal",()=>journal(source)));
 else if(next===scene)receiver.append(btn("Inspect the clue here",()=>clue(source),"primary"));
 else receiver.append(btn(next===0?"↶ Walk back to the trailhead":"↑ Follow the trail",()=>nav(next),"primary"));
 dialogBody.append(receiver);
}
function cache(source,keep=false){
 sheet(cfg.cacheName,source);
 const card=el("section",null,"riddle"), complete=cfg.required.every(id=>data.seen.includes(id)), clues=cfg.scenes.every((s,i)=>!s.clue||data.clues.includes(i));
 if(data.signature){
  card.append(el("p","✓ Found it · Log signed by "+data.signature),el("h3",cfg.reward),el("p","Kept in this trail’s collection."));
  if(data.photos.length)card.append(btn("Replay this trail’s photos",e=>window.TrailBookChapters?.open("film",key,e.currentTarget)));
  else card.append(el("p","Take a few photos along the trail to make your scrapbook replay."));
  const back=btn("Back to the trail",close);dialogBody.append(card,back);window.TrailTravellingTags?.cache(back,key,0,true);return;
 }
 card.append(el("p","A little hide sits where the trail clues lead. "+cfg.lockPrompt));
 if(!complete||!clues){
  if(!complete)card.append(el("p","Still needed: "+catalog().filter(f=>cfg.required.includes(f.id)&&!data.seen.includes(f.id)).map(f=>f.name).join(", ")+"."));
  if(!clues)card.append(el("p","Unread clue: "+cfg.scenes.filter((s,i)=>s.clue&&!data.clues.includes(i)).map(s=>s.name).join(", ")+"."));
  card.append(btn("Check field journal",()=>journal(source)));}
 else{
  if(!keep)sequence=[];
  const row=el("p",sequence.length?sequence.join(" → "):"Choose the symbols in order.","lock-row");
  const options=el("div",null,"actions"), tools=el("div",null,"actions");
  const reply=el("p");reply.setAttribute("role","status");
  cfg.words.forEach(w=>{const b=btn(w,()=>{if(!sequence.includes(w)&&sequence.length<cfg.answer.length){sequence.push(w);cache(source,true);}});b.disabled=sequence.includes(w);options.append(b)});
  const tryLock=btn("Try the lock",()=>{
   if(sequence.join("|")!==cfg.answer.join("|")){reply.textContent="Not quite. Reread the clues or try a hint.";return;}
   sheet(cfg.cacheName,source);
   const book=el("section",null,"paper"), form=el("form"), input=el("input");
   input.maxLength=40;input.required=true;input.id="trail-signature";input.value=player;input.autocomplete="off";
   const label=el("label","Explorer name");label.htmlFor=input.id;
   const sign=el("button","Sign the logbook","primary");sign.type="submit";
   book.append(el("h3","The latch clicks open"),el("p","A folded log and "+cfg.reward+" are tucked inside."),form);form.append(label,input,sign);
   form.onsubmit=e=>{e.preventDefault();const sig=input.value.trim().slice(0,40);if(!sig)return;data.signature=sig;store();stats();cache(source);};
   dialogBody.append(book);
  },"primary");tryLock.disabled=sequence.length!==cfg.answer.length;
  tools.append(btn("Clear",()=>{sequence=[];cache(source,true)}),tryLock,btn("Hint",()=>{reply.textContent=cfg.hint}));
  card.append(row,options,tools,reply);
 }
 dialogBody.append(card);
}
function album(source){
 if(window.TrailBookChapters){window.TrailBookChapters.open("scrapbook",key,source);return;}
 sheet("Scrapbook",source);
 const paper=el("div",null,"paper album");
 if(!data.photos.length)paper.append(el("p","No trail photos yet."));
 const list=el("ul",null,"cozy-list");
 for(const p of [...data.photos].reverse()){
  const f=cfg.scenes[p.at],li=el("li",null,"card");
  li.append(picture(f.art,f.alt),el("h3",f.name));
  if(p.moment)li.append(el("p",cfg.moment?.text||""));
  list.append(li);
 }
 paper.append(list);dialogBody.append(paper);
}
function pack(source){
 sheet("Your trail backpack",source);
 dialogBody.append(el("div",null,"pack-paper"));
 const options=el("div",null,"actions");
 options.append(btn("Open Field Journal",e=>window.TrailBookChapters?window.TrailBookChapters.open("field","au",e.currentTarget):journal(source)),btn("Open Scrapbook",e=>album(e.currentTarget)),btn("Open Mythical Journal",e=>window.TrailBookChapters?.open("mythical",key,e.currentTarget)));
 const travellers=el("section",null,"trail-traveller-pack");dialogBody.append(travellers);window.TrailTravellingTags?.renderBackpack(travellers);
 if(window.TrailRegionalShops?.hasWorkshop(player)){
  options.append(btn("Open the cache workshop",e=>window.TrailRegionalShops.openWorkshop(key,player,e)));
 }else{
  const start=el("a","Start a Map I game to use the cache workshop");start.href="trail-of-little-wonders.html";options.append(start);
 }
 dialogBody.append(options,el("p",data.signature?"In your backpack: "+cfg.reward+".":"No cache keepsake from this trail yet."));
 if(!initialPlayer&&!player){
  const f=el("form"),i=el("input");i.id="newName";i.maxLength=40;i.required=true;
  const label=el("label","Optional explorer name for a separate save");label.htmlFor=i.id;
  const send=el("button","Start named save");send.type="submit";
  f.append(label,i,send);f.onsubmit=e=>{e.preventDefault();const n=i.value.trim().slice(0,40);if(!n)return;if(!save(playerKey,n))return;player=n;setCountry(key);};
  dialogBody.append(f,el("p","You can keep playing without naming this save. Naming opens a separate explorer slot."));
 }
}
q("map").onclick=e=>mapOpen(e.currentTarget);
q("gps").onclick=e=>gpsOpen(e.currentTarget);
q("journal").onclick=e=>journal(e.currentTarget);
q("pack").onclick=e=>pack(e.currentTarget);
q("scrapbook").onclick=e=>album(e.currentTarget);
q("photo").onclick=()=>{
 data.photos.push({at:scene,when:Date.now(),moment:window.TrailLochOtter?.photoMoment()||activeMoment});data.photos=data.photos.slice(-20);store();stats();
 const art=q("art");art.classList.remove("capture");void art.offsetWidth;art.classList.add("capture");
 stat("Photo added to the scrapbook.");
};
const countries=q("country");
for(const id of order){
 if(!all[id])continue;
 const d=all[id],b=btn(d.emoji+" "+d.country,()=>setCountry(id,{move:true}));b.dataset.country=id;countries.append(b);
}
const params=new URLSearchParams(location.search),entry=params.get("trail"),fromAtlas=params.get("local-map")==="1";
const start=order.includes(entry)&&all[entry]?entry:order.find(id=>all[id]);
if(start){
 setCountry(start,{writeUrl:!!entry});
 const placed=window.TrailCacheShop?.regionalHideArrival(start,location.hash);
 if(Number.isInteger(placed)&&cfg.scenes[placed]){
  history.replaceState(null,"",location.pathname+location.search);nav(placed);q("scene").scrollIntoView({block:"start"});
 }else if(fromAtlas){countries.hidden=true;mapOpen(q("map"));}
}
else q("intro").append(el("p","No preview trails are available yet."));
})();