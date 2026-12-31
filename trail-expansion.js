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
let key="", cfg=null, data=null, slot="", scene=0, activeMoment="", opener=null, sequence=[], expansionJournal=null;
const el=(tag,label,cls)=>{let n=document.createElement(tag);if(label!=null)n.textContent=label;if(cls)n.className=cls;return n};
const btn=(label,fn,cls)=>{const b=el("button",label,cls);b.type="button";b.onclick=fn;return b};
const picture=(src,alt)=>{const n=el("img");n.src=src;n.alt=alt||"";n.loading="lazy";return n};
const unique=list=>Array.from(new Set(list));
const catalog=()=>cfg.scenes.flatMap((s,i)=>s.finds.map(f=>({...f,at:i})));
const cacheIndex=()=>cfg.scenes.findIndex(s=>Array.isArray(s.hideXY));
const scenic=()=>scene>=cacheIndex();
const levelList=()=>[{n:0,id:"first-trail",name:cfg.cacheName,scene:cacheIndex(),required:cfg.required,clueIndices:cfg.scenes.map((s,i)=>s.clue&&!s.level?i:-1).filter(i=>i>=0),reward:cfg.reward},...(cfg.levels||[]).map((l,i)=>({...l,n:i+1}))];
const levelAt=(i=scene)=>levelList().find(l=>l.n===(cfg.scenes[i]?.level||0))||levelList()[0];
const levelSigned=l=>l.n===0?data.signature:data.levelLogs?.[l.id]?.signature||"";
const canEnter=i=>levelList().filter(l=>l.n<levelAt(i).n).every(l=>!!levelSigned(l));
const requiredAll=()=>unique(levelList().flatMap(l=>l.required));
const completedTrail=()=>levelList().length>=3&&levelList().every(l=>!!levelSigned(l));
const crop=(n,lo,hi,f)=>typeof n==="number"&&Number.isFinite(n)?Math.max(lo,Math.min(hi,n)):f;
const validMoment=k=>["tide","river","mist","otter","moonfall","silverwater","moonbow","stonearch"].includes(k);
function normalize(raw){
 const ids=new Set(catalog().map(f=>f.id)), max=cfg.scenes.length-1;
 const a=Array.isArray(raw?.seen)?raw.seen.filter(x=>ids.has(x)):[];
 const clues=Array.isArray(raw?.clues)?raw.clues.filter(i=>Number.isInteger(i)&&i>=0&&i<=max&&cfg.scenes[i]?.clue):[];
 const photos=Array.isArray(raw?.photos)?raw.photos.filter(p=>p&&Number.isInteger(p.at)&&p.at>=0&&p.at<=max&&Number.isFinite(p.when)).slice(-36).map(p=>({at:p.at,when:p.when,moment:validMoment(p.moment)?p.moment:"",nature55:p.nature55===true,zoom:crop(p.zoom,1,3,1),x:crop(p.x,0,100,50),y:crop(p.y,0,100,50)})):[];
 const past=Array.isArray(raw?.visited)?raw.visited.filter(i=>Number.isInteger(i)&&i>=0&&i<=max):[];
 const visited=unique([0,...(raw?.far?[1]:[]),...past,...photos.map(p=>p.at),...(Number.isInteger(raw?.at)&&raw.at>=0&&raw.at<=max?[raw.at]:[])]);
 const magic={revealed:raw?.magic?.revealed===true,signature:typeof raw?.magic?.signature==="string"?raw.magic.signature.trim().slice(0,40):""};
 const levelLogs={};for(const l of cfg.levels||[]){const old=raw?.levelLogs?.[l.id];if(typeof old?.signature==="string"&&old.signature.trim())levelLogs[l.id]={signature:old.signature.trim().slice(0,40),when:Number.isFinite(old.when)?old.when:0};}
 return {seen:unique(a),clues:unique(clues),photos,visited,magic,levelLogs,at:Number.isInteger(raw?.at)&&raw.at>=0&&raw.at<=max?raw.at:0,far:raw?.far===true,signature:typeof raw?.signature==="string"?raw.signature.trim().slice(0,40):""};
}
function store(){
 if(!save(slot,data))stat("This browser couldn’t save the change. It is still available for this visit.");
}
let fitFrame=0;
function fitTrail(){
 if(typeof requestAnimationFrame!=="function")return;
 cancelAnimationFrame(fitFrame);fitFrame=requestAnimationFrame(()=>{
  const art=q("scene");if(!art)return;
  art.style.removeProperty("--preview-fit-width");
  if(!matchMedia("(min-width:620px) and (min-height:530px) and (orientation:landscape)").matches||q("play").hidden)return;
  const rect=art.getBoundingClientRect(),max=Math.max(0,document.documentElement.scrollHeight-window.innerHeight);
  const available=rect.height-max;
  if(max>0&&available>=125)art.style.setProperty("--preview-fit-width",Math.floor((available-2)*1.5)+"px");
 });
}
window.addEventListener("resize",fitTrail);
function stat(message){q("status").textContent=message||"";fitTrail()}
function stats(){
 if(!cfg)return;
 const l=levelAt(),found=l.required.filter(id=>data.seen.includes(id)).length,read=l.clueIndices.filter(i=>data.clues.includes(i)).length,levels=levelList();
 q("progress").textContent=(levels.length>1?"Level "+(l.n+1)+"/"+levels.length+" · ":"")+found+"/"+l.required.length+" required nature finds · "+read+"/"+l.clueIndices.length+" clues"+(levelSigned(l)?" · ✓ Cache logged":"")+(data.magic?.signature?" · ✓ Hidden sanctuary logged":"")+" · "+levels.filter(x=>levelSigned(x)).length+"/"+levels.length+" main caches";
 q("scrapbook").textContent="▧ Scrapbook · "+(data.photos.length+(window.TrailReality?.photos(key)?.length||0));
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
 if(details.open)close();expansionJournal?.close();
 key=id;cfg=all[id];
 slot="dolphintouch-europe-preview-v1:"+id+":"+encodeURIComponent(player.trim().toLowerCase());
 data=normalize(get(slot));scene=canEnter(data.at)?data.at:0;activeMoment="";sequence=[];mountExpansionJournal();
 if(writeUrl){const u=new URL(location.href);u.searchParams.set("trail",id);history.replaceState(null,"",u)}
 document.title=cfg.title+" · The Trail of Little Wonders";
 if(/^#[a-f0-9]{6}$/i.test(cfg.palette||""))document.documentElement.style.setProperty("--accent",cfg.palette);
 const intro=q("intro");intro.replaceChildren(el("span",cfg.country+" · "+cfg.subtitle,"eyebrow"),el("h1",cfg.title),el("p",cfg.intro));
 for(const button of q("country").children)button.setAttribute("aria-current",String(button.dataset.country===id));
 q("play").hidden=false;stat("");draw(move);
}
function nav(to,{skipSave=false}={}){
 if(!cfg.scenes[to])return;
 if(!canEnter(to)){const prior=levelList().find(l=>l.n<levelAt(to).n&&!levelSigned(l));stat("Complete "+prior.name+" to open this next stretch. Your earlier discoveries are safe.");return;}
 if(details.open)close();scene=to;activeMoment="";
 data.at=to;if(to>0)data.far=true;if(!data.visited.includes(to))data.visited.push(to);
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
 q("hotspots").append(p);return p;
}
// Quiet country themes: opt in once, keep listening while exploring.
const countryThemes={
 sc:{name:"Mist Over the Glen",file:"scotland-mist-over-the-glen.mp3"},
 nl:{name:"A New Path",file:"netherlands-a-new-path.mp3"},
 de:{name:"Wandering Through Wonder",file:"germany-wandering-through-wonder.mp3"}
};
const themePreference="dolphintouch-scenic-music";
let themeWanted=false;
try{themeWanted=sessionStorage.getItem(themePreference)==="yes"}catch{}
let themeAudio=null,themeKey="",themeButton=null,themeRun=0,themeContext=null,themeGain=null,themePending=false,themeBlocked=false,themePauseTimer=0,themeSwitchTimer=0;
const themeEligible=()=>!!countryThemes[key]&&!(window.parent!==window&&new URLSearchParams(location.search).has("book-chapter"));
const otherTheme=()=>!!document.querySelector('.trail-map-music-toggle[aria-pressed="true"],.trail-shop-music button[aria-pressed="true"],.trail-backpack-music-toggle[aria-pressed="true"]');
function themeLabel(){
 if(!themeButton)return;
 const on=themeWanted&&!themeBlocked;
 if(themeButton.getAttribute("aria-pressed")!==String(on)){
  themeButton.setAttribute("aria-pressed",String(on));
  themeButton.textContent=on?"♫ Scenic music on":"♫ Scenic music off";
 }
}
function themeRamp(v,t){
 if(!themeAudio)return;
 if(themeContext&&themeGain){
  const now=themeContext.currentTime,g=themeGain.gain;
  if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(now);else{g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);}
  g.linearRampToValueAtTime(v,now+t);
 }else themeAudio.volume=v;
}
function pauseTheme(immediate=false){
 if(!themeAudio||(!themePending&&themeAudio.paused&&!themePauseTimer))return;
 if(themePauseTimer&&!immediate)return;
 clearTimeout(themePauseTimer);themePauseTimer=0;
 const audio=themeAudio,run=++themeRun;themePending=false;
 themeRamp(0,immediate?0:.43);
 const end=()=>{if(run===themeRun){audio.pause();themePauseTimer=0;}};
 if(immediate||!themeGain)end();else themePauseTimer=setTimeout(end,450);
}
function syncTheme(){
 themeLabel();
 if(!themeWanted||themeBlocked||!themeEligible()||document.hidden||otherTheme()){pauseTheme(document.hidden||!themeWanted);return;}
 if(themeAudio&&themeKey!==key){
  if(themeSwitchTimer)return;
  pauseTheme();themeSwitchTimer=setTimeout(()=>{themeSwitchTimer=0;
   if(themeAudio&&themeKey!==key){pauseTheme(true);try{themeContext?.close().catch(()=>{});}catch{}themeAudio=null;themeContext=null;themeGain=null;}
   syncTheme();
  },470);return;
 }
 if(themePauseTimer){clearTimeout(themePauseTimer);themePauseTimer=0;if(!themeAudio.paused){themeRamp(.30,.85);return;}}
 if(themePending||themeAudio&&!themeAudio.paused)return;
 if(!themeAudio){
  themeKey=key;themeAudio=new Audio(countryThemes[key].file);themeAudio.loop=true;themeAudio.preload="none";themeAudio.volume=0;
  try{
   const C=window.AudioContext||window.webkitAudioContext;
   if(C){themeContext=new C();themeGain=themeContext.createGain();themeGain.gain.value=0;
    themeContext.createMediaElementSource(themeAudio).connect(themeGain).connect(themeContext.destination);themeAudio.volume=1;}
  }catch{themeGain=null;}
 }
 const a=themeAudio,run=++themeRun;
 themePending=true;themeContext?.resume().catch(()=>{});themeRamp(.30,1.8);
 a.play().then(()=>{
  if(run!==themeRun){if(a!==themeAudio||!themeWanted||document.hidden||otherTheme())a.pause();return;}
  themePending=false;
  if(!themeWanted||document.hidden||otherTheme())pauseTheme();
 }).catch(()=>{
  if(run===themeRun){themePending=false;themeBlocked=true;themeLabel();stat("Tap Scenic music to start playback.");}
 });
}
function toggleTheme(){
 themeWanted=themeBlocked||!themeWanted;themeBlocked=false;
 try{sessionStorage.setItem(themePreference,themeWanted?"yes":"no")}catch{}
 syncTheme();
}
function drawTheme(){
 themeButton?.remove();themeButton=null;
 if(!themeEligible()){pauseTheme();return;}
 themeButton=btn("♫ Scenic music off",toggleTheme);
 themeButton.title=countryThemes[key].name+" · Dolphintouch, made with Treblo";
 q("actions").append(themeButton);
 syncTheme();
}
document.addEventListener("visibilitychange",syncTheme);
window.addEventListener("pagehide",()=>{clearTimeout(themeSwitchTimer);pauseTheme(true)});
// Ordinary clues, journals, camera and backpack never switch music off.
// The separately selected map/shop soundtrack temporarily takes precedence.
new MutationObserver(syncTheme).observe(document.body,{subtree:true,attributes:true,attributeFilter:["open","aria-pressed"]});
function draw(move=false){
 window.RegionalNaturalSighting?.cancel(q("scene"));
 const f=cfg.scenes[scene];
 q("sceneName").textContent=f.name;
 q("caption").textContent=f.caption;
 q("art").src=f.art;q("art").alt=f.alt;
 q("hotspots").replaceChildren();q("actions").replaceChildren();
 q("scene").querySelector(".exp-visible-hide")?.remove();
 window.TrailNature55?.render(q("scene"),f.finds);
 if(scene===cacheIndex()&&window.TrailPreviewCacheArt?.[key]){const positions={de:[70,86,5.5],nl:[69,86,6],sc:[69,88,6]},[x,y,w]=positions[key]; const im=picture(window.TrailPreviewCacheArt[key],"");im.className="exp-visible-hide";im.style.cssText="left:"+x+"%;top:"+y+"%;width:"+w+"%";q("scene").append(im);}
 const glow=q("glow");delete glow.dataset.moment;
 if(f.magic){const [x,y,w,h]=f.magic.water;glow.style.setProperty("--mx",x+"%");glow.style.setProperty("--my",y+"%");glow.style.setProperty("--mw",w+"%");glow.style.setProperty("--mh",h+"%");}
 if(activeMoment)glow.dataset.moment=activeMoment;
 window.TrailRegionalShops?.render({region:key,area:0,stop:scene,spots:q("hotspots"),controls:q("actions"),player});
 if(scene===0){action(f.onward||"Follow the trail","↑",()=>nav(1),f.onwardXY,"on");action("✿ Roseglass Trail · Discover the legends","✿",()=>location.assign("mythical-places.html?region="+key+"&v=six-roseglass-1"));const pos={de:[88,58],nl:[60,82],sc:[12,62]}[key];if(pos)window.TrailRoseglassSigns?.mark(q("hotspots"),key,...pos);}
 else {const back=f.backTo??0;action("Back to "+cfg.scenes[back].name,"↶",()=>nav(back),f.returnXY,"back");}
 if(scene>0&&f.onward&&cfg.scenes[f.onwardTo??scene+1]){const target=f.onwardTo??scene+1,allowed=canEnter(target);action(allowed?f.onward:"Explore onward · previous cache needed",allowed?"↑":"◇",()=>{if(allowed)nav(target);else{const prior=levelList().find(l=>l.n<levelAt(target).n&&!levelSigned(l));stat("First sign "+prior.name+". You can return to it using the local map.");}},f.onwardXY,allowed?"on":"clue");}
 if(f.side&&!f.magic)action("Sit beside the millstream","✦",()=>stat("The lantern dances in the water as the gentle stream slips past."));
 if(f.magic){
  const m=f.magic;action(activeMoment===m.id?m.replay:m.label,"✦",()=>magicMoment(m),m.xy,"visit");
  if(data.magic.revealed)action(data.magic.signature?"Revisit "+m.name:"Search the hidden nook","⌕",source=>magicCache(m,source),m.hideXY,"visit");
 }
 if(f.clue){
  const read=data.clues.includes(scene);
  action(read?"Reread: "+f.clue.label:f.clue.label,read?"✓":"◇",source=>clue(source),f.clue.xy,read?"found":"clue");
 }
 for(const found of f.finds){
  const logged=data.seen.includes(found.id);
  const marker=point((logged?"Recorded: ":"Look closely: ")+found.name,logged?"✓":"✦",found.xy,logged?"found":"nature",source=>sighting(found,source));marker.dataset.expFind=found.id;marker.dataset.pointType="nature";if(found.type==="Wildlife")marker.dataset.realWildlife=found.name;if(found.type==="Wildlife")window.TrailWildlifeAlignment?.mark(marker,logged?"✓":"✦");
 }
 const l=levelAt();
 if(l.n>0&&scene===l.scene){
  if(l.visibleHide?.art){const sprite=picture(l.visibleHide.art,"");sprite.className="exp-visible-hide";const [x,y]=l.visibleHide.xy;sprite.style.cssText="left:"+x+"%;top:"+y+"%;width:"+l.visibleHide.width+"%;filter:brightness(.78) drop-shadow(1px 2px 2px #10111b)";q("scene").append(sprite);}
  action(levelSigned(l)?"Revisit "+l.name:"Search for "+l.name,"⌕",source=>extendedCache(l,source),l.hideXY,"visit");
 }
 if(scene===cacheIndex()){
  action(data.signature?"Revisit "+cfg.cacheName:"Search for "+cfg.cacheName,"⌕",source=>cache(source),f.hideXY,"visit");
 }
 if(cfg.moment?.enhanced&&window.TrailExpansionMoments)window.TrailExpansionMoments.draw({key,slot,player,cfg:{...cfg,scenes:cfg.scenes.slice(0,cacheIndex()+1)},scene,action,stat,sheet,source:q("scene"),body:dialogBody,redraw:()=>draw(false),extension:f.extension&&cfg.scenes[scene+1]?{...f.extension,go:()=>nav(scene+1)}:null});
 else if(scene===cacheIndex()&&cfg.moment)action(cfg.moment.label,"✦",()=>moment());
 window.TrailLochOtter?.draw({key:q("scene").dataset.archClose?"":key,cfg,scene,action,stat,source:q("scene"),art:q("art"),photo:q("photo")});
 if(window.TrailMagnifier?.isReady())action("Use magnifying glass","⌕",source=>useMagnifier(source),null,"visit");
 if(completedTrail())action("View your "+cfg.country+" explorer certificate","✦",source=>certificate(source),null,"visit");
 window.TrailKindness?.scene({region:key,title:f.name,owner:player,stage:q("scene"),controls:q("actions"),art:q("art").getAttribute("src")});
 window.TrailLivingWorld?.scene({region:key,title:f.name,owner:player,stage:q("scene"),controls:q("actions"),art:q("art").getAttribute("src")});
 window.TrailSignatureWonders?.scene({region:key,title:f.name,owner:player,stage:q("scene"),controls:q("actions"),art:q("art").getAttribute("src")});
 window.TrailFossilJournal?.scene({region:key,title:f.name,owner:player,stage:q("scene"),controls:q("actions"),art:q("art").getAttribute("src")});
 window.TrailArtistFolios?.scene({region:key,title:f.name,owner:player,stage:q("scene"),controls:q("actions"),art:q("art").getAttribute("src")});
 window.TrailWoodlandStationery?.scene({region:key,title:f.name,owner:player,stage:q("scene"),controls:q("actions"),art:q("art").getAttribute("src")});
 drawTheme();
 stats();fitTrail();
 if(move){q("sceneName").focus({preventScroll:true});q("sceneName").scrollIntoView({block:"nearest"});}
}
const magnifierCoordinates={
 de:{dipper:[70,67],fern:[15,81],sorrel:[11,67],"fire-salamander":[90,85]},
 nl:{marram:[42,51],bindweed:[15,77],oystercatcher:[68,48],cockle:[15,82],kingfisher:[18,65]},
 sc:{"bell-heather":[24,75],"red-deer":[88,33],coot:[29,59],"red-squirrel":[85,21]}
};
function equipPreviewMagnifier(source){
 window.TrailMagnifier?.takeOut(null,false);
 if(![...q("actions").children].some(b=>b.textContent==="Use magnifying glass"))action("Use magnifying glass","⌕",btn=>useMagnifier(btn),null,"visit");
 fitTrail();useMagnifier(source);
}
function useMagnifier(source){
 const f=cfg.scenes[scene],image=q("art");
 const targets=q("scene").dataset.archClose?[]:f.finds.map(found=>{
  const xy=found.subjectXY||magnifierCoordinates[key]?.[found.id]||found.xy;
  return {x:xy[0]/100,y:xy[1]/100,name:found.name,note:found.detail,open:()=>sighting(found,q("pack"))};
 });
 window.TrailMagnifier?.openScene({image,title:q("sceneName").textContent,targets,opener:source,natureFinds:q("scene").dataset.archClose?[]:f.finds});
}
function magicMoment(m){
 activeMoment=m.id;data.magic.revealed=true;store();draw(false);
 stat(m.text);
 q("sceneName").focus({preventScroll:true});
}
function magicCache(m,source,opened=false){
 sheet(m.name,source);
 const signed=!!data.magic.signature,open=opened||signed,art=window.TrailMagicalArt?.[key+":"+(open?"open":"closed")];
 if(art){const image=picture(art,open?"Opened cache with folded logbook and keepsake":"A small concealed cache container");image.className="exp-cache-picture";dialogBody.append(image);}
 const book=el("section",null,"paper");dialogBody.append(book);
 if(signed){book.append(el("h3","✓ Found it"),el("p","Signed by "+data.magic.signature),el("p",m.keepsake+" · A memory of this hidden place."),btn("Back to the trail",close));window.TrailSharedKevins?.cache(book.lastElementChild,key,"magic",true);window.TrailEuropeSwaps?.render(book,{region:key,id:"magic",player});return;}
 if(!open){book.append(el("p","A little dry container is tucked into a sheltered nook. It feels safe from the weather."),btn("Open the cache",()=>magicCache(m,source,true),"primary"),btn("Back to the trail",close));return;}
 book.append(el("h3","Inside the little hide"),el("p","A tiny logbook and "+m.keepsake.toLowerCase()+" rest inside. Leave a name in the virtual logbook."));const form=el("form"),input=el("input");
 input.id="magic-signature";input.maxLength=40;input.required=true;input.value=player;input.autocomplete="off";
 const label=el("label","Explorer name");label.htmlFor=input.id;const sign=el("button","Sign the logbook","primary");sign.type="submit";
 form.append(label,input,sign);book.append(form);
 form.onsubmit=e=>{e.preventDefault();const name=input.value.trim().slice(0,40);if(!name)return;data.magic.signature=name;store();stats();magicCache(m,source,true);};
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
const natureArt={
 de:{dipper:"trail-journal-uk-0-0.webp",sorrel:"trail-journal-uk-0-1.webp",fern:"trail-journal-de-fern.webp"},
 nl:{marram:"trail-journal-nl-marram.webp",bindweed:"trail-journal-nl-bindweed.webp",oystercatcher:"trail-journal-nl-oystercatcher.webp",cockle:"trail-journal-nl-cockle.webp"},
 sc:{"bell-heather":"trail-journal-sc-bell-heather.webp","red-deer":"trail-journal-sc-red-deer.webp",coot:"trail-journal-sc-coot.webp"}
};
function journalFind(area,j){return cfg.scenes[area]?.finds[j]}
function journalPicture(area,j){const find=journalFind(area,j),id=find?.id;return find?.paint||window.TrailMagicalArt?.[key+":"+id]||window.TrailPreviewPaint?.[key+":"+id]||natureArt[key]?.[id]}
function mountExpansionJournal(){
 if(!window.TrailJournal)return;
 const tmpl=q("exp-journal-template");if(!tmpl)return;
 q("trailJournal")?.remove();document.body.append(tmpl.content.cloneNode(true));
 const required=cfg.scenes.map(s=>s.finds.map((f,i)=>requiredAll().includes(f.id)?i:-1).filter(i=>i>=0));
 expansionJournal=window.TrailJournal({
  title:cfg.country+" nature journal",places:cfg.scenes.map(s=>s.name),
  records:cfg.scenes.map(s=>s.finds.map(f=>[f.hint,"","",f.name,f.detail,f.type])),
  required,activeArea:()=>scene,
  isLogged:(area,j)=>data.seen.includes(journalFind(area,j)?.id),
  onLog:(area,j)=>{
   const f=journalFind(area,j);if(!f||data.seen.includes(f.id))return;
   data.seen.push(f.id);store();stats();
   const m=[...q("hotspots").children].find(n=>n.dataset.expFind===f.id);
   if(m){m.textContent="✓";m.dataset.kind="found";m.setAttribute("aria-label","Recorded: "+f.name);m.title="Recorded: "+f.name;}
  },
  where:(area,j)=>({title:cfg.scenes[area].name}),
  facts:(host,area,j)=>{
   const f=journalFind(area,j),im=el("img",null,"tj-place-photo");im.src=journalPicture(area,j);im.alt="Field study of "+f.name;host.append(im);
   const note=el("p"),label=el("strong","What you saw: ");note.append(label,document.createTextNode(f.detail));host.append(note);
   const place=el("p"),where=el("strong","Found along the trail: ");place.append(where,document.createTextNode(cfg.scenes[area].name));host.append(place);
   if(f.source&&/^https:\/\//.test(f.source)){const guide=el("a","Read more in the field guide ↗");guide.href=f.source;guide.target="_blank";guide.rel="noopener noreferrer";host.append(guide);}
  },
  onClose:(area,j)=>[...q("hotspots").children].find(n=>n.dataset.expFind===journalFind(area,j)?.id)||null,
  paintUrl:journalPicture,paintSlot:slot+":paintings-v1"
 });
}
function sighting(f,source){
 const j=cfg.scenes[scene].finds.findIndex(x=>x.id===f.id);
 if(j<0||!expansionJournal)return;
 const place=scene,country=key,stage=q("scene"),motion=window.RegionalNaturalSighting;
 motion?.cancel(stage);
 const stillHere=()=>scene===place&&key===country&&!document.querySelector("dialog[open]")&&(!source||source.isConnected);
 const open=()=>expansionJournal.openSighting(place,j,source);
 if(f.type==="Wildlife"&&Array.isArray(f.xy)&&motion){motion.play({stage,x:f.xy[0],y:f.xy[1],name:f.name,sprite:[...stage.querySelectorAll(".trail-nature55-layer img")].find(im=>im.dataset.alignedArt===f.id),stillHere,finish:open});return;}
 open();
}
function journal(source,missing=false){
 if(details.open)close();
 expansionJournal?.openContents(source,missing);
}
function mapOpen(source,choice=levelAt().n){
 sheet(cfg.country+" trail map",source);
 const base=el("div",null,"stump"),roll=el("section",null,"map-roll"),list=el("ul",null,"cozy-list");
 const atlas=el("a","↶ World Atlas");atlas.href="world-trail-atlas.html";
 roll.append(atlas,el("h3",cfg.title),el("p","Choose a place you’ve reached, or explore onward from the trailhead."));
 const levels=levelList();
 if(levels.length>1){const tabs=el("div",null,"actions");tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Map levels");
  for(const l of levels){const label="Level "+(l.n+1)+" · "+(levelSigned(l)?"✓ Signed":canEnter(l.scene)?"Open":"Locked"),b=btn(label,()=>mapOpen(source,l.n));b.setAttribute("aria-pressed",String(l.n===choice));tabs.append(b);}
  roll.append(tabs);
 }
 cfg.scenes.forEach((s,i)=>{
  if(levelAt(i).n!==choice)return;
  const li=el("li",null,"card"),b=btn(s.name,()=>nav(i));b.disabled=!data.visited.includes(i)||!canEnter(i);
  li.append(picture(s.art,s.alt),b,el("p",i===scene?"You are here.":!canEnter(i)?"Complete the earlier cache to unlock.":b.disabled?"Follow the trail to discover this spot.":i===0?"Trailhead":"Level "+(levelAt(i).n+1)));list.append(li);
 });
 window.TrailRoseglassSigns?.map(roll,key);roll.append(list);base.append(roll);dialogBody.append(base);
}
function gpsOpen(source){
 sheet("Trail GPS",source);
 const receiver=el("div",null,"receiver"),display=el("div",null,"screen");
 const next=levelAt().clueIndices.find(i=>!data.clues.includes(i))??-1;
 const here=cfg.scenes[scene];
 receiver.append(el("p","WILDERNESS RECEIVER · VIRTUAL GRID","eyebrow"),display);
 display.append(el("h3",here.name),el("p","Your position · "+(scene===0?"B2":scene===1?"D4":scene===2?"E5":scene===3?"F6":String.fromCharCode(71+scene-4)+String(scene+3))),el("p",next<0?"✓ All cache clues recorded":"Next unread clue · "+cfg.scenes[next].name));
 if(next<0)receiver.append(btn("Open field journal",()=>journal(source)));
 else if(next===scene)receiver.append(btn("Inspect the clue here",()=>clue(source),"primary"));
 else if(data.visited.includes(next))receiver.append(btn("Walk to the known clue site",()=>nav(next),"primary"));
 else receiver.append(btn("Return to the path and explore onward",close,"primary"));
 dialogBody.append(receiver);
}
function cachePicture(open){const name={de:"germany",nl:"netherlands",sc:"scotland"}[key],src=window.TrailPreviewCacheArt?.[name+"-"+(open?"open":"closed")];if(!src)return;const im=picture(src,open?"Open cache with logbook and reward":"The hidden cache container");im.className="exp-cache-picture";dialogBody.append(im);}
function cache(source,keep=false){
 sheet(cfg.cacheName,source);cachePicture(!!data.signature);
 const card=el("section",null,"riddle"), complete=cfg.required.every(id=>data.seen.includes(id)), clues=levelList()[0].clueIndices.every(i=>data.clues.includes(i));
 if(data.signature){
  card.append(el("p","✓ Found it · Log signed by "+data.signature),el("h3",cfg.reward),el("p","Kept in this trail’s collection."));
  if(data.photos.length)card.append(btn("Replay this trail’s photos",e=>window.TrailBookChapters?.open("film",key,e.currentTarget)));
  else card.append(el("p","Take a few photos along the trail to make your scrapbook replay."));
  window.TrailEuropeSwaps?.render(card,{region:key,id:"first-trail",player});const back=btn("Back to the trail",close);dialogBody.append(card,back);window.TrailTravellingTags?.cache(back,key,0,true);return;
 }
 card.append(el("p","A little hide sits where the trail clues lead. "+cfg.lockPrompt));
 if(!complete||!clues){
  if(!complete)card.append(el("p","Still needed: "+catalog().filter(f=>cfg.required.includes(f.id)&&!data.seen.includes(f.id)).map(f=>f.name).join(", ")+"."));
  if(!clues)card.append(el("p","Unread clue: "+levelList()[0].clueIndices.filter(i=>!data.clues.includes(i)).map(i=>cfg.scenes[i].name).join(", ")+"."));
  card.append(btn("Check field journal",()=>journal(source)));}
 else{
  if(!keep)sequence=[];
  const row=el("p",sequence.length?sequence.join(" → "):"Choose the symbols in order.","lock-row");
  const options=el("div",null,"actions"), tools=el("div",null,"actions");
  const reply=el("p");reply.setAttribute("role","status");
  cfg.words.forEach(w=>{const b=btn(w,()=>{if(!sequence.includes(w)&&sequence.length<cfg.answer.length){sequence.push(w);cache(source,true);}});b.disabled=sequence.includes(w);options.append(b)});
  const tryLock=btn("Try the lock",()=>{
   if(sequence.join("|")!==cfg.answer.join("|")){reply.textContent="Not quite. Reread the clues or try a hint.";return;}
   sheet(cfg.cacheName,source);cachePicture(true);
   const book=el("section",null,"paper"), form=el("form"), input=el("input");
   input.maxLength=40;input.required=true;input.id="trail-signature";input.value=player;input.autocomplete="off";
   const label=el("label","Explorer name");label.htmlFor=input.id;
   const sign=el("button","Sign the logbook","primary");sign.type="submit";
   book.append(el("h3","The latch clicks open"),el("p","A folded log and "+cfg.reward+" are tucked inside."),form);form.append(label,input,sign);
   form.onsubmit=e=>{e.preventDefault();const sig=input.value.trim().slice(0,40);if(!sig)return;data.signature=sig;store();draw(false);cache(source);};
   dialogBody.append(book);
  },"primary");tryLock.disabled=sequence.length!==cfg.answer.length;
  tools.append(btn("Clear",()=>{sequence=[];cache(source,true)}),tryLock,btn("Hint",()=>{reply.textContent=cfg.hint}));
  card.append(row,options,tools,reply);
 }
 dialogBody.append(card);
}
function extendedCache(l,source,chosen=[],unlocked=false){
 sheet(l.name,source);
 const signed=levelSigned(l);
 const opened=!!signed||unlocked;
 const art=opened?l.openArt:l.closedArt;
 if(art){const image=picture(art,opened?"Opened cache showing logbook and keepsake":"The concealed cache container");image.className="exp-cache-picture";dialogBody.append(image);}
 const card=el("section",null,"riddle");dialogBody.append(card);
 if(signed){
  card.append(el("h3","✓ Found it"),el("p","Log signed by "+signed),el("p",l.reward+" · In your trail keepsakes."));
  window.TrailEuropeSwaps?.render(card,{region:key,id:l.id,player});
  if(completedTrail())card.append(btn("View explorer certificate",()=>certificate(source),"primary"));
  const forward=cfg.scenes[l.scene]?.onwardTo??l.scene+1;
  if(cfg.scenes[forward]&&canEnter(forward))card.append(btn("Continue the adventure",()=>nav(forward),"primary"));
  const back=btn("Back to the trail",()=>{close();draw(false);});card.append(back);window.TrailSharedKevins?.cache(back,key,l.id,true);
  return;
 }
 if(!opened){
  const missing=l.required.filter(id=>!data.seen.includes(id)),unread=l.clueIndices.filter(i=>!data.clues.includes(i));
  card.append(el("p",l.lockPrompt||"The cache opens when the trail symbols are arranged correctly."));
  if(missing.length||unread.length){
   if(missing.length)card.append(el("p","Required nature finds still needed: "+catalog().filter(f=>missing.includes(f.id)).map(f=>f.name).join(", ")+"."));
   if(unread.length)card.append(el("p","Unread clue: "+unread.map(i=>cfg.scenes[i].name).join(", ")+"."));
   card.append(btn("Check field journal",()=>journal(source)),btn("Back to the trail",close));return;
  }
  const row=el("p",chosen.length?chosen.join(" → "):"Choose the symbols in order.","lock-row");
  const options=el("div",null,"actions"),tools=el("div",null,"actions"),reply=el("p");reply.setAttribute("role","status");
  for(const word of l.words){const b=btn(word,()=>extendedCache(l,source,[...chosen,word]));b.disabled=chosen.includes(word)||chosen.length>=l.answer.length;options.append(b);}
  const attempt=btn("Try the lock",()=>{if(chosen.join("|")!==l.answer.join("|")){reply.textContent="Not quite. Reread the waymarks or try the hint.";return;}extendedCache(l,source,chosen,true);},"primary");attempt.disabled=chosen.length!==l.answer.length;
  tools.append(btn("Clear",()=>extendedCache(l,source)),attempt,btn("Hint",()=>{reply.textContent=l.hint}),btn("Back to the trail",close));
  card.append(row,options,tools,reply);return;
 }
 const form=el("form"),input=el("input");input.maxLength=40;input.required=true;input.id="full-cache-signature";input.value=player;input.autocomplete="off";
 const label=el("label","Explorer name");label.htmlFor=input.id;const sign=el("button","Sign the logbook","primary");sign.type="submit";
 card.append(el("h3","The latch opens"),el("p","Inside is a logbook and "+l.reward+". Sign your name to remember the find."),form);form.append(label,input,sign);
 form.onsubmit=e=>{e.preventDefault();const signature=input.value.trim().slice(0,40);if(!signature)return;data.levelLogs??={};data.levelLogs[l.id]={signature,when:Date.now()};store();draw(false);extendedCache(l,source);};
}
function keepsakes(source){
 sheet("Your trail keepsakes",source);
 const list=el("ul",null,"cozy-list");
 for(const l of levelList().filter(x=>levelSigned(x))){const li=el("li",null,"card");if(l.openArt)li.append(picture(l.openArt,"Cache contents"));li.append(el("h3",l.reward),el("p",l.name+" · signed by "+levelSigned(l)));list.append(li);}
 dialogBody.append(list,btn("Back to the trail",close));
 if(completedTrail())dialogBody.append(btn("View explorer certificate",()=>certificate(source),"primary"));
}
function certificate(source){
 if(!completedTrail()){stat("Sign all three main caches to earn this country certificate.");return;}
 sheet(cfg.country+" explorer certificate",source);
 const card=el("article",null,"paper exp-certificate");
 card.style.cssText="border:double 5px #a47f46;padding:clamp(1rem,4vw,2.6rem);text-align:center;max-width:660px;margin:auto;background:#f6e5bc;color:#49351e";
 card.append(el("p","DOLPHINTOUCH · THE TRAIL OF LITTLE WONDERS","eyebrow"),el("h2","Certificate of exploration"),el("h3",cfg.title),el("p","Presented to"),el("h2",player||levelSigned(levelList().at(-1))||"Explorer"),el("p","For finding and signing all three main caches and discovering the wonders of "+cfg.country+"."));
 for(const l of levelList())card.append(el("p","✓ "+l.name));
 card.append(el("p","Keep exploring. Little wonders are everywhere."));
 dialogBody.append(card,btn("Back to the trail",close));
}

function album(source){
 if(window.TrailBookChapters){window.TrailBookChapters.open("scrapbook",key,source);return;}
 sheet("Scrapbook",source);
 const paper=el("div",null,"paper album");
 const refs=window.TrailReality?.photos(key)||[];
 if(!data.photos.length&&!refs.length)paper.append(el("p","No trail photos yet."));
 const list=el("ul",null,"cozy-list");
 for(const p of refs){const li=el("li",null,"card");li.append(picture(p.file,p.alt),el("h3",p.caption),window.TrailReality.credit(p.realKey));list.append(li);}
 for(const p of [...data.photos].reverse()){
  const f=cfg.scenes[p.at],li=el("li",null,"card");
  li.append(picture(f.art,f.alt),el("h3",f.name));
  if(p.moment)li.append(el("p",cfg.moment?.text||""));
  list.append(li);
 }
 paper.append(list);dialogBody.append(paper);
}
function pack(source){
 if(initialPlayer===player||!player){
  sheet("Your travelling backpack",source);
  const iframe=el("iframe",null,"exp-shared-pack");iframe.title="Your complete shared backpack";iframe.referrerPolicy="same-origin";
  const note=el("p","Opening your shared gear, charms, patches and books…","exp-gear-loading");
  const trailTools=el("div",null,"actions exp-gear-tools");
  if(data.signature)trailTools.append(el("span","This trail: "+cfg.reward));
  if(levelList().some(l=>l.n&&levelSigned(l)))trailTools.append(btn("Trail keepsakes",e=>{details.addEventListener("close",()=>keepsakes(q("pack")),{once:true});close();}));
  if(data.magic.signature)trailTools.append(el("span","✓ "+cfg.scenes.find(s=>s.magic)?.magic?.keepsake+" · hidden sanctuary logged"));
  if(window.TrailRegionalShops?.hasWorkshop(player))trailTools.append(btn("Place a hide in "+cfg.country,e=>window.TrailRegionalShops.openWorkshop(key,player,e)));
  dialogBody.append(note,iframe,trailTools);details.classList.add("exp-pack-overlay");
  const listener=e=>{if(e.origin!==location.origin||e.source!==iframe.contentWindow)return;
   if(e.data==="trail-shared-pack-ready"){note.hidden=true;iframe.hidden=false;}
   if(e.data==="trail-shared-pack-close")close();
   if(e.data?.type==="trail-shared-pack-tool"&&e.data.tool==="magnifier"){const activate=()=>equipPreviewMagnifier(q("pack"));if(details.open){details.addEventListener("close",activate,{once:true});close();}else activate();}
  };
  const cleanup=()=>{window.removeEventListener("message",listener);details.classList.remove("exp-pack-overlay");iframe.remove();};
  details.addEventListener("close",cleanup,{once:true});
  window.addEventListener("message",listener);
  iframe.hidden=true;iframe.src="trail-of-little-wonders.html?book-chapter=backpack&reading-region="+key+"&v=three-wonders-2";
  setTimeout(()=>{if(iframe.isConnected&&iframe.hidden){note.textContent="The backpack is taking a moment to load.";iframe.hidden=false;}},6500);
  return;
 }
 sheet("Your trail backpack",source);
 dialogBody.append(el("div",null,"pack-paper"));
 const options=el("div",null,"actions");
 options.append(btn("Trail letters",e=>window.TrailKindness?.openLetters(player,e.currentTarget)));if(window.TrailNightSky?.open)options.append(btn("Night Sky Journal",e=>window.TrailNightSky.open(player,e.currentTarget,key)));if(window.TrailMicroWorlds?.open)options.append(btn("Tiny Worlds Notebook",e=>window.TrailMicroWorlds.open(player,e.currentTarget,key)));
 options.append(btn("Use brass magnifying glass",()=>{details.addEventListener("close",()=>equipPreviewMagnifier(q("pack")),{once:true});close();}));
 options.append(btn("Open Field Journal",e=>window.TrailBookChapters?window.TrailBookChapters.open("field",key,e.currentTarget):journal(source)),btn("Open Scrapbook",e=>album(e.currentTarget)),btn("Open Mythical Journal",e=>window.TrailBookChapters?.open("mythical",key,e.currentTarget)));
 const travellers=el("section",null,"trail-traveller-pack");dialogBody.append(travellers);window.TrailTravellingTags?.renderBackpack(travellers);
 if(window.TrailRegionalShops?.hasWorkshop(player)){
  options.append(btn("Open the cache workshop",e=>window.TrailRegionalShops.openWorkshop(key,player,e)));
 }else{
  const start=el("a","Start a Map I game to use the cache workshop");start.href="trail-of-little-wonders.html";options.append(start);
 }
 if(levelList().some(l=>l.n&&levelSigned(l)))options.append(btn("Trail keepsakes",()=>keepsakes(source)));
 dialogBody.append(options,el("p",data.signature?"In your backpack: "+cfg.reward+".":"No cache keepsake from this trail yet."));
 if(!initialPlayer&&!player){
  const f=el("form"),i=el("input");i.id="newName";i.maxLength=40;i.required=true;
  const label=el("label","Optional explorer name for a separate save");label.htmlFor=i.id;
  const send=el("button","Start named save");send.type="submit";
  f.append(label,i,send);f.onsubmit=e=>{e.preventDefault();const n=i.value.trim().slice(0,40);if(!n)return;if(!save(playerKey,n))return;player=n;setCountry(key);};
  dialogBody.append(f,el("p","You can keep playing without naming this save. Naming opens a separate explorer slot."));
 }
}
// On narrow illustrated scenes, adjacent 44px hit areas can overlap. Keep the
// authored art and marker centers in place; route a genuine pointer click to
// the nearest overlapping center. Keyboard and programmatic clicks are unchanged.
q("scene").addEventListener("click",e=>{
 if(!e.isTrusted||!e.detail||!(e.target instanceof Element))return;
 const root=q("scene"),target=e.target.closest("button"),selector="#hotspots button, :scope > button.artist-folio-token";
 const eligible=[...root.querySelectorAll(selector)];
 if(!target||!eligible.includes(target))return;
 const candidates=eligible.filter(b=>{
  if(b.disabled||b.hidden||b.closest("[hidden]"))return false;
  const style=getComputedStyle(b),r=b.getBoundingClientRect();
  return style.visibility==="visible"&&style.display!=="none"&&style.pointerEvents!=="none"&&r.width>0&&r.height>0&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
 }).map(b=>{const r=b.getBoundingClientRect();return {b,d:(e.clientX-r.left-r.width/2)**2+(e.clientY-r.top-r.height/2)**2}});
 if(candidates.length<2)return;
 const original=candidates.find(c=>c.b===target);
 if(!original)return;
 const nearest=candidates.reduce((a,b)=>b.d<a.d?b:a,original);
 if(nearest.b!==target&&nearest.d+1<original.d){e.preventDefault();e.stopImmediatePropagation();nearest.b.click();}
},true);
q("map").onclick=e=>mapOpen(e.currentTarget);
q("gps").onclick=e=>gpsOpen(e.currentTarget);
q("journal").onclick=e=>journal(e.currentTarget);
q("pack").onclick=e=>pack(e.currentTarget);
q("scrapbook").onclick=e=>album(e.currentTarget);
function openCamera(source){
 if(data.photos.length>=36){stat("This chapter is full. Your existing photos are safe.");return;}
 const snapshot={country:key,at:scene,name:q("sceneName").textContent,art:q("art").getAttribute("src"),alt:q("art").alt,zoom:1,x:50,y:50};
 const photoMoment=()=>q("scene").dataset.archClose?"stonearch":cfg.scenes[scene].magic?activeMoment:window.TrailLochOtter?.photoMoment()||activeMoment;
 snapshot.moment=photoMoment();
 const cameraTitle=()=>"Brass trail camera";
 function header(name){sheet(name,source);}
 function back(){
  header(cameraTitle());
  const camera=picture("trail-camera-rear.webp","Back of your brass camera");
  camera.style.cssText="display:block;width:min(100%,440px);max-height:42dvh;object-fit:contain;margin:auto";
  const look=btn("Look through viewfinder",finder,"action-next");
  const eyepiece=btn("",finder);eyepiece.setAttribute("aria-label","Look through the camera eyepiece");eyepiece.style.cssText="display:block;padding:0;background:transparent;border:0;margin:auto";eyepiece.append(camera);
  dialogBody.append(eyepiece,el("p","Bring your camera to your eye and frame the view."),look,btn("Lower camera",close));
 }
 let frame,shotImage;
 function artwork(){
  const f=el("figure",null,"exp-camera-frame");f.style.cssText="position:relative;overflow:hidden;margin:.35rem auto;max-width:100%;width:min(100%,640px);aspect-ratio:3/2;max-height:48dvh;border:9px solid #3a3026;border-radius:1rem;background:#182032";
  const composition=el("div",null,"trail-camera-composition");composition.style.cssText="position:relative;width:100%;height:100%";
  const im=picture(snapshot.art,snapshot.alt);im.style.cssText="display:block;width:100%;height:100%;object-fit:cover";composition.append(im);if(snapshot.moment!=="stonearch")window.TrailNature55?.render(composition,cfg.scenes[snapshot.at].finds);f.append(composition);shotImage=composition;shotImage.style.transform="scale("+snapshot.zoom+")";shotImage.style.transformOrigin=snapshot.x+"% "+snapshot.y+"%";
  if(snapshot.moment==="otter")window.TrailLochOtter?.decoratePrint?.(f,{file:snapshot.art,moment:"otter"});return f;
 }
 function finder(){
  header("Camera viewfinder");
  frame=artwork();
  const reticle=el("span","+");reticle.setAttribute("aria-hidden","true");reticle.style.cssText="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);color:#fff9;font-size:2rem;pointer-events:none";frame.append(reticle);
  const row=el("div",null,"actions");
  const zoom=el("input");zoom.type="range";zoom.min="1";zoom.max="3";zoom.step=".25";zoom.value=String(snapshot.zoom);zoom.setAttribute("aria-label","Camera zoom");
  const label=el("span",snapshot.zoom+"×");
  const refHint=el("p","Zoom and centre a wildlife glint for a real reference photograph, or take a painted scene photo.");
  const shutterBtn=btn("Press shutter",shutter,"action-next");
  const refresh=()=>{shotImage.style.transform="scale("+snapshot.zoom+")";shotImage.style.transformOrigin=snapshot.x+"% "+snapshot.y+"%";label.textContent=snapshot.zoom+"×";snapshot.realTarget=window.TrailReality?.targetAt(q("scene"),snapshot.zoom,snapshot.x,snapshot.y);shutterBtn.textContent=snapshot.realTarget?"Press shutter · "+snapshot.realTarget:"Press shutter";refHint.textContent=snapshot.realTarget?"Wildlife in focus. Capture a credited real reference photograph of "+snapshot.realTarget+".":"Zoom and centre a wildlife glint for a real reference photograph, or take a painted scene photo.";};
  zoom.oninput=()=>{snapshot.zoom=Number(zoom.value);if(snapshot.zoom===1)snapshot.x=snapshot.y=50;refresh()};
  const aim=(dx,dy)=>{if(snapshot.zoom===1)return;snapshot.x=Math.max(0,Math.min(100,snapshot.x+dx));snapshot.y=Math.max(0,Math.min(100,snapshot.y+dy));refresh()};
  const arrows=el("div",null,"actions");
  for(const [icon,name,x,y] of [["←","Aim left",-15,0],["↑","Aim up",0,-15],["↓","Aim down",0,15],["→","Aim right",15,0]]){const b=btn(icon,()=>aim(x,y));b.setAttribute("aria-label",name);arrows.append(b)}
  row.append(el("span","Zoom"),zoom,label);
  dialogBody.append(frame,el("p",snapshot.name),row,arrows,refHint,shutterBtn,btn("View camera back",back));refresh();
 }
 function shutter(){
  if(snapshot.country!==key||snapshot.at!==scene){close();return;}
  snapshot.moment=snapshot.moment||photoMoment();
  try{if(get("dolphintouch-camera-shutter-muted-v1")!==true){const click=new Audio("trail-camera-shutter.mp3?v=1");click.volume=.35;click.play().catch(()=>{})}}catch{}
  if(snapshot.realTarget){const target=snapshot.realTarget;close();window.TrailReality.open(target,source,{capture:true,country:key});return;}
  header("Your trail photo");
  dialogBody.append(artwork(),el("p",snapshot.name),el("p","Would you like to keep this print in your scrapbook?"),btn("Place photo in scrapbook",keep,"action-next"),btn("Discard photo",close));
 }
 function keep(){
  if(snapshot.country!==key||snapshot.at!==scene||data.photos.length>=36){close();return}
  data.photos.push({at:snapshot.at,when:Date.now(),moment:snapshot.moment||"",nature55:true,zoom:snapshot.zoom,x:snapshot.x,y:snapshot.y});store();stats();close();
  stat("Photo added to the scrapbook.");
 }
 back();
}
q("photo").onclick=e=>openCamera(e.currentTarget);
document.addEventListener("trail-real-photo-saved",()=>{if(cfg)stats();});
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
