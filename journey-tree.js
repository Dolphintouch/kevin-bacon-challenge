/* Read-only living memory tree. Does not modify any game save or share player data. */
(function(root){
"use strict";
const AU="dolphintouch-little-wonders-expedition";
const regions=[
 {id:"au",name:"Australia",x:20,y:43,colour:"#e9cb83",track:"whispers-of-the-ancient-grove.mp3",trackName:"Whispers of the Ancient Grove",caption:"The golden woodland branch"},
 {id:"uk",name:"England",x:25,y:21,colour:"#c4d6a4",track:"lantern-lit-cottage.mp3",trackName:"Lantern-Lit Cottage",caption:"The silver oak branch"},
 {id:"de",name:"Germany",x:48,y:12,colour:"#eacb89",track:"germany-wandering-through-wonder.mp3",trackName:"Wandering Through Wonder",caption:"The amber beech branch"},
 {id:"us",name:"United States",x:74,y:24,colour:"#d0c3f1",track:"charted-horizons.mp3",trackName:"Charted Horizons",caption:"The starlit woodland branch"},
 {id:"nl",name:"Netherlands",x:84,y:44,colour:"#91d7c4",track:"netherlands-a-new-path.mp3",trackName:"A New Path",caption:"The silver-water branch"},
 {id:"sc",name:"Scotland",x:58,y:35,colour:"#d9b4e7",track:"scotland-mist-over-the-glen.mp3",trackName:"Mist Over the Glen",caption:"The violet heather branch"}
];
const homeNames={au:["Moonwater Coast","Lanternwood","Starlight Ridge","Moonlight Chest","Firefly Hollow","Creek Bank Letterbox"],uk:["Whispering Falls","Glassroot Hollow","Star Observatory"],us:["Lanterns on the Savannah","Longleaf Lanterns","Starlight on the James"],de:["The Mill at Hazelbrook"],nl:["Where the Tide Leaves Silver"],sc:["The Hush of Heatherloch"]};
const homeArt={au:["moonlight-painted-coast.webp","moonlight-painted-wood.webp","moonlight-painted-ridge.webp","moonlight-painted-moonheart.webp","moonlight-painted-crossing.webp","moonlight-painted-wood-bank.webp"],uk:["mistwood-falls.webp","mistwood-hollow.webp","mistwood-observatory.webp"],us:["us-savannah.webp","us-sandhills.webp","us-james.webp"],de:["assets/trail-exp-de-1.webp"],nl:["assets/trail-exp-nl-1.webp"],sc:["assets/trail-exp-sc-1.webp"]};
const previews=new Set(["de","nl","sc"]),regionMap=new Map(regions.map(r=>[r.id,r]));
const fallbackArt={de:{dipper:"trail-journal-uk-0-0.webp",sorrel:"trail-journal-uk-0-1.webp",fern:"trail-journal-de-fern.webp"},nl:{marram:"trail-journal-nl-marram.webp",bindweed:"trail-journal-nl-bindweed.webp",oystercatcher:"trail-journal-nl-oystercatcher.webp",cockle:"trail-journal-nl-cockle.webp"},sc:{"bell-heather":"trail-journal-sc-bell-heather.webp","red-deer":"trail-journal-sc-red-deer.webp",coot:"trail-journal-sc-coot.webp"}};
const arr=v=>Array.isArray(v)?v:[],str=(v,n=120)=>typeof v==="string"?v.replace(/[\u0000-\u001f\u007f]/g,"").trim().slice(0,n):"";
const bounded=(v,lo,hi,f)=>Number.isFinite(v)?Math.max(lo,Math.min(hi,v)):f;
const read=(store,key,f=null)=>{try{const raw=store.getItem(key);return raw==null?f:(JSON.parse(raw)??f)}catch{return f}};
const own=(a,k)=>a!=null&&typeof a==="object"&&Object.hasOwn(a,k);
function localArt(src){
 if(typeof src!=="string")return "";
 return /^(?:assets\/)?[a-z0-9][a-z0-9_-]*\.(?:svg|webp|png|jpe?g)(?:\?v=[a-z0-9_-]+)?$/i.test(src)||/^data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(src)?src:"";
}
function photoRegion(file){return /^mistwood-/i.test(file)?"uk":/^us-/i.test(file)?"us":/^moonlight-painted-/i.test(file)?"au":"";}
function location(code){const m=/^cache:(au|uk|de|us|nl|sc):(\d)$/.exec(code||"");if(!m)return null;let i=+m[2],region=m[1];return homeNames[region]?.[i]?{region,place:homeNames[region][i],art:homeArt[region][i]}:null;}
function readTree(store,configs={},paintings={},magic={},previewPaint={}){
 const a=read(store,AU,{}),name=str(a?.player,40),owner=encodeURIComponent(name.replace(/\s+/g," ").toLowerCase());
 const previewName=name||str(read(store,"dolphintouch-europe-preview-player-v1",""),40);
 const pOwner=encodeURIComponent(previewName.toLowerCase());
 const out=Object.fromEntries(regions.map(r=>[r.id,{photos:[],paintings:[],travels:[],awake:false,finds:0,caches:0}]));
 const au=out.au;au.finds=new Set([...arr(a?.nature).map(n=>"n:"+n),...arr(a?.wild).map(n=>"w:"+n)]).size;au.caches=arr(a?.found).length+(a?.won?1:0)+(a?.firstCache?.signed?1:0);au.awake=Boolean(a?.stop||a?.phase==="walk"||au.finds||au.caches||read(store,"dolphintouch-trail-entrance-stop-v1:"+owner)?.stop);
 function addPainting(region,key,record){if(!record?.name||!localArt(record.src))return;const r=out[region];if(!r.paintings.some(p=>p.key===key))r.paintings.push({key,name:record.name,src:record.src,index:bounded(record.index,0,100,0),cols:bounded(record.cols,1,10,1),rows:bounded(record.rows,1,10,1)});}
 for(const key of arr(a?.paintings))if(typeof key==="string"&&own(paintings.au,key))addPainting("au",key,paintings.au[key]);
 for(const [id,prefix] of [["uk","dolphintouch-mistwood-v1:"],["us","dolphintouch-american-v1:"]]){
  const key=prefix+owner,state=read(store,key,{}),r=out[id];r.finds=arr(state?.nature).reduce((n,x)=>n+arr(x).length,0);r.caches=arr(state?.seals).length;r.awake=!!(r.caches||r.finds||state?.position||state?.place||arr(state?.clues).some(x=>arr(x).length));
  for(const pk of arr(read(store,key+":watercolours",[])))if(typeof pk==="string"&&own(paintings[id],pk))addPainting(id,pk,paintings[id][pk]);
 }
 for(const p of arr(read(store,"dolphintouch-trail-camera-v1:"+owner,{})?.photos).slice(0,100)){
  if(!p||!localArt(p.file)||!photoRegion(p.file))continue;
  const region=photoRegion(p.file),file=/^moonlight-painted-rockpool-print-[0-5]\.webp$/.test(p.file)?p.file.replace(/\.webp$/,".svg?v=painted-1"):p.file;
  out[region].photos.push({file,caption:str(p.caption)||"Along the trail",alt:str(p.alt,180),zoom:bounded(p.zoom,1,3,1),x:bounded(p.x,0,100,50),y:bounded(p.y,0,100,50),subject:p.subject,land:arr(p.land).slice(0,15),shot:p.shot});
 }
 for(const id of previews){
  const cfg=configs[id];if(!cfg||!Array.isArray(cfg.scenes))continue;
  const key="dolphintouch-europe-preview-v1:"+id+":"+pOwner,state=read(store,key,{}),r=out[id];
  r.finds=arr(state?.seen).length;r.caches=(state?.signature?1:0)+Object.values(state?.levelLogs||{}).filter(v=>v?.signature).length+(state?.magic?.signature?1:0);
  r.awake=!!(r.finds||r.caches||arr(state?.visited).length||arr(state?.clues).length||state?.far);
  for(const p of arr(state?.photos).slice(-36).reverse()){
   const scene=Number.isInteger(p?.at)?cfg.scenes[p.at]:null;if(!scene)continue;
   const arch=id==="sc"&&p.moment==="stonearch"&&p.at===1,art=arch?cfg.moment?.arrivedArt:scene.art;
   if(!localArt(art))continue;
   r.photos.push({file:art,caption:arch?"Under the Stonewake Arch":scene.name,alt:arch?cfg.moment?.arrivedAlt:scene.alt,zoom:bounded(p.zoom,1,3,1),x:bounded(p.x,0,100,50),y:bounded(p.y,0,100,50),nature55Finds:!arch&&p.nature55===true?scene.finds:null,moment:p.moment});
  }
  for(const pk of arr(read(store,key+":paintings-v1",[]))){
   if(typeof pk!=="string"||!/^\d+:\d+$/.test(pk))continue;const [area,j]=pk.split(":").map(Number),f=cfg.scenes[area]?.finds?.[j];
   if(!f)continue;const src=f.paint||magic[id+":"+f.id]||previewPaint[id+":"+f.id]||fallbackArt[id]?.[f.id];addPainting(id,pk,{name:f.name,src,cols:1,rows:1,index:0});
  }
 }
 const threads=[];const travellers=read(store,"dolphintouch-permanent-travellers-v1:"+owner,{});
 for(let k=1;k<=6;k++){
  const tag=travellers?.["kevin"+k];let trail=arr(tag?.trail);if(!tag&&k===1)trail=arr(a?.tags?.[0]?.log).map(v=>["cache:au:"+v.at,v.action]);
  const events=[];for(const row of trail.slice(-30)){
   if(!Array.isArray(row)||!["pick","drop"].includes(row[1]))continue;const loc=location(row[0]);if(!loc)continue;const event={...loc,kevin:k,action:row[1],kind:"journey"};events.push(event);out[loc.region].travels.push(event);
  }
  // Older saves retain postcard destinations even when their travel history was shortened.
  for(const at of Object.keys(tag?.notes||{})){const loc=location(at);if(loc&&!events.some(e=>e.place===loc.place&&e.action==="drop"))out[loc.region].travels.push({...loc,kevin:k,action:"drop",kind:"journey"});}
  for(let i=1;i<events.length;i++)if(events[i-1].region!==events[i].region)threads.push({from:events[i-1].region,to:events[i].region,kevin:k});
 }
 for(const [id,r] of Object.entries(out))r.awake||=!!(r.photos.length||r.paintings.length||r.travels.length);
 return {branches:out,threads,owner};
}
const api={readTree,regions,localArt};if(typeof module==="object"&&module.exports){module.exports=api;return;}root.JourneyTree=api;

const $=id=>document.getElementById(id),el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};
let data,selected="",currentKind="",currentItems=[],index=0,opener=null,sitting=false;
const labels={photos:"Memory leaves",paintings:"Watercolour blossoms",travels:"Kevin’s golden threads"};
const longCopy={photos:"A photo you chose to keep in your scrapbook. Return whenever you like.",paintings:"A watercolour you painted and saved in your nature journal.",travels:"Your virtual Kevin's record of a real in-game pickup or drop."};
const counts=r=>r.photos.length+r.paintings.length+r.travels.length;
function load(){data=readTree(localStorage,root.TrailExpansionData,root.JourneyTreePaintings,root.TrailMagicalArt,root.TrailPreviewPaint);if(!selected)selected=regions.find(r=>data.branches[r.id].awake)?.id||"au";draw();}
function draw(){
 const awake=regions.filter(r=>data.branches[r.id].awake);
 $("growthText").textContent=awake.length+" of 6 branches awake";
 const total=regions.reduce((n,r)=>n+counts(data.branches[r.id]),0);
 $("growthTotal").textContent=total+" "+(total===1?"memory":"memories");
 $("growthBar").style.width=(awake.length/6*100)+"%";
 const branchHost=$("branchButtons"),lightHost=$("treeLights");branchHost.replaceChildren();lightHost.replaceChildren();
 for(const [i,r] of regions.entries()){
  const b=data.branches[r.id],button=el("button","branch"+(b.awake?" awake":""));button.type="button";button.dataset.region=r.id;
  button.style.left=r.x+"%";button.style.top=r.y+"%";button.setAttribute("aria-label",r.name+" branch, "+(b.awake?"awake":"waiting")+", "+counts(b)+" memories");button.setAttribute("aria-pressed",String(selected===r.id));
  const token=el("span","bud",b.paintings.length?"✿":b.photos.length?"❧":b.awake?"✧":"·");token.setAttribute("aria-hidden","true");token.dataset.memory=b.photos.length&&b.paintings.length?"both":b.paintings.length?"flower":b.photos.length?"photo":"";
  const name=el("span","branch-label",r.name);button.append(token,name);button.onclick=()=>{if(sitting)toggleSit(false);select(r.id,true)};branchHost.append(button);
  if(b.awake){const n=Math.min(18,4+Math.round(Math.sqrt(b.finds+b.caches+b.photos.length+b.paintings.length+b.travels.length)*2));for(let j=0;j<n;j++){const p=el("i","lightlet"+(j<b.paintings.length?" blossom":j<b.paintings.length+b.travels.length?" kevin":""));p.style.left=bounded(r.x+Math.cos(j*2.39+i)*Math.min(12,1.4+j*.55),5,95,50)+"%";p.style.top=bounded(r.y+Math.sin(j*2.39+i)*Math.min(6,1+j*.35),4,60,50)+"%";p.style.setProperty("--delay",(-j*.72)+"s");p.style.setProperty("--duration",(5+(j%5))+"s");lightHost.append(p);}}
 }
 const ns="http://www.w3.org/2000/svg",paths=$("journeyPaths");paths.replaceChildren();const edges=new Set();
 for(const t of data.threads){const edge=[t.from,t.to].sort().join(":");if(edges.has(edge))continue;edges.add(edge);const from=regionMap.get(t.from),to=regionMap.get(t.to);if(!from||!to)continue;const p=document.createElementNS(ns,"path");p.setAttribute("d",`M ${from.x} ${from.y} Q 51 57 ${to.x} ${to.y}`);paths.append(p);}
 for(const r of awake){const b=data.branches[r.id];if(!b.travels.length)continue;const p=document.createElementNS(ns,"path");p.setAttribute("d",`M 53 72 Q 52 48 ${r.x} ${r.y}`);p.style.opacity=".4";paths.append(p);}
 select(selected,false);
}
function select(id,focus){if(!regionMap.has(id))return;selected=id;const r=regionMap.get(id),b=data.branches[id];for(const e of document.querySelectorAll(".branch"))e.setAttribute("aria-pressed",String(e.dataset.region===id));
 $("branchEyebrow").textContent=r.caption;$("branchName").textContent=r.name;
 $("branchMessage").textContent=b.awake?(counts(b)?`This branch remembers your ${b.finds} nature ${b.finds===1?"find":"finds"} and ${b.caches} ${b.caches===1?"cache":"caches"}. Every memory you keep adds a little more light.`:"Your travels have begun here. Take a photograph, paint a nature find, or carry a Kevin to give this branch a memory."):"This branch is sleeping. It will wake when you start exploring this country.";
 $("photoCount").textContent=b.photos.length;$("paintingCount").textContent=b.paintings.length;$("travelCount").textContent=b.travels.length;
 $("quietNote").textContent=b.awake?"Nothing is used up here. These are the memories already saved in your game.":"You can return to the World Atlas whenever you're ready to explore.";
 if(focus)$("sceneHint").textContent=r.name+" · "+(b.awake?counts(b)+" saved "+(counts(b)===1?"memory":"memories"):"Waiting to awaken");
}
function broken(img){img.addEventListener("error",()=>{const p=el("p","", "This illustration is not available just now. Your memory remains in the journal.");img.replaceWith(p);},{once:true})}
function photoView(p){
 const frame=el("div","memory-frame"),composition=el("div","memory-composition"),img=el("img","memory-base");img.src=p.file;img.alt=p.alt||p.caption;broken(img);composition.append(img);
 composition.style.transform=`scale(${p.zoom})`;composition.style.transformOrigin=`${p.x}% ${p.y}%`;
 if(p.nature55Finds)root.TrailNature55?.render?.(composition,p.nature55Finds);
 const subjects=root.JourneyTreePaintings?.subjects||{};
 for(const v of [p.subject,...arr(p.land)]){const subject=subjects[v?.kind];if(!subject||!localArt(subject.src)||![v.x,v.y,v.width,v.angle,v.opacity].every(Number.isFinite))continue;
  const m=el("img","memory-subject");m.src=subject.src;m.alt=subject.name||"";m.style.left=bounded(v.x,-100,200,50)+"%";m.style.top=bounded(v.y,-100,200,50)+"%";m.style.width=bounded(v.width,1,150,30)+"%";m.style.opacity=bounded(v.opacity,0,1,1);m.style.transform=`translate(-50%,-50%) rotate(${bounded(v.angle,-180,180,0)}deg)`;
  if(subject.posed&&[0,25,50,75,100].includes(v.reefPose)){m.src=subject.posed;m.style.aspectRatio="3/1";m.style.objectFit="cover";m.style.objectPosition=v.reefPose+"% center";}
  composition.append(m);
 }
 frame.append(composition);return frame;
}
function paintView(p){const frame=el("div","memory-frame paint");if(p.cols===1&&p.rows===1){const img=el("img");img.src=p.src;img.alt="Watercolour of "+p.name;broken(img);frame.append(img);}else{
 const plate=el("div","plate");plate.setAttribute("role","img");plate.setAttribute("aria-label","Watercolour of "+p.name);
 const x=p.cols>1?100*(p.index%p.cols)/(p.cols-1):50,y=p.rows>1?100*Math.floor(p.index/p.cols)/(p.rows-1):50;
 plate.style.backgroundImage='url("'+p.src+'")';plate.style.backgroundPosition=x+"% "+y+"%";plate.style.backgroundSize=p.cols*100+"% "+p.rows*100+"%";
 // Background-image box needs the actual width of its square frame.
 frame.style.display="block";frame.append(plate);
 }return frame;}
function travelView(p){const card=el("article","travel-card"),star=el("span","gold","✧");star.setAttribute("aria-hidden","true");const title=el("h3","", "Kevin #"+p.kevin),msg=el("p","",p.action==="pick"?"Picked up at "+p.place:"Left for another leg of the journey at "+p.place);card.append(star,title,msg);if(localArt(p.art)){const img=el("img");img.src=p.art;img.alt=p.place;broken(img);card.append(img);}card.append(el("p","","A virtual Travel Bug memory from your own adventure."));return card;}
function viewMemory(){const r=regionMap.get(selected),body=$("memoryBody");body.replaceChildren();$("memoryKind").textContent=r.name+" · "+labels[currentKind];
 const p=currentItems[index];if(!p){$("memoryTitle").textContent="A memory waiting to bloom";const e=el("div","empty-memory");e.append(el("strong","","None here yet"),el("p","",currentKind==="photos"?"Take a photo and place it in your scrapbook on this trail.":currentKind==="paintings"?"Log a nature find and paint its watercolour on this trail.":"Pick up or leave one of the virtual Kevins in a signed cache."));body.append(e);$("memoryPosition").textContent="No saved memories";}else{
 $("memoryTitle").textContent=currentKind==="photos"?p.caption:currentKind==="paintings"?p.name:"Kevin #"+p.kevin+" · "+p.place;
 body.append(currentKind==="photos"?photoView(p):currentKind==="paintings"?paintView(p):travelView(p),el("p","",longCopy[currentKind]));$("memoryPosition").textContent=(index+1)+" of "+currentItems.length;
 }
 $("prevMemory").disabled=index<=0;$("nextMemory").disabled=index>=currentItems.length-1;
}
function openMemory(kind){currentKind=kind;currentItems=data.branches[selected][kind];index=0;opener=document.activeElement;viewMemory();$("memoryDialog").showModal();$("closeMemory").focus();}
$("openPhotos").onclick=()=>openMemory("photos");$("openPaintings").onclick=()=>openMemory("paintings");$("openTravels").onclick=()=>openMemory("travels");$("closeMemory").onclick=()=>$("memoryDialog").close();$("memoryDialog").addEventListener("close",()=>opener?.focus({preventScroll:true}));$("prevMemory").onclick=()=>{if(index>0){index--;viewMemory()}};$("nextMemory").onclick=()=>{if(index+1<currentItems.length){index++;viewMemory()}};$("memoryDialog").addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){const next=index+(e.key==="ArrowRight"?1:-1);if(next>=0&&next<currentItems.length){index=next;viewMemory();e.preventDefault()}}});
function toggleSit(on=!sitting){sitting=on;$("layout").classList.toggle("sitting",on);$("sit").setAttribute("aria-pressed",String(on));$("sit").textContent=on?"Stand up":"Sit beneath the tree";$("sceneHint").textContent=on?"Rest awhile. Every light is a little piece of your journey.":"Choose a little light among the branches.";}
$("sit").onclick=()=>toggleSit();
let playing=false,audio=null,fadeTimer=0,cycleTimer=0,run=0,playlist=[],musicAt=0;
const safeVolume=.105;
function stopMusic(){playing=false;++run;clearInterval(fadeTimer);clearTimeout(cycleTimer);if(audio){audio.pause();audio=null;}$("music").textContent="♫ Music off";$("music").setAttribute("aria-pressed","false");$("musicStatus").textContent="The clearing is quiet. Your memories are always here.";}
function fade(media,from,to,ms,token,done){clearInterval(fadeTimer);const start=performance.now();media.volume=from;fadeTimer=setInterval(()=>{if(token!==run){clearInterval(fadeTimer);return;}const f=Math.min(1,(performance.now()-start)/ms);media.volume=from+(to-from)*f;if(f===1){clearInterval(fadeTimer);done?.()}},40);}
function cue(token){if(token!==run||!playing)return;const r=playlist[musicAt%playlist.length];if(!audio)audio=new Audio();audio.src=r.track;audio.loop=true;audio.volume=0;audio.play().then(()=>{if(token!==run)return;fade(audio,0,safeVolume,1700,token);$("musicStatus").textContent="Softly playing "+r.trackName+" · "+r.name+". Music by Dolphintouch.";if(playlist.length>1)cycleTimer=setTimeout(()=>{if(!playing||token!==run)return;fade(audio,audio.volume,0,1800,token,()=>{musicAt++;cue(token);});},35000);}).catch(()=>{if(token===run){stopMusic();$("musicStatus").textContent="Music could not start. Tap the music button to try again.";}});}
$("music").onclick=()=>{if(playing){stopMusic();return;}playlist=regions.filter(r=>data.branches[r.id].awake);if(!playlist.length)playlist=[regions[0]];musicAt=Math.max(0,playlist.findIndex(r=>r.id===selected));playing=true;const token=++run;$("music").textContent="♫ Music on";$("music").setAttribute("aria-pressed","true");cue(token);};
root.addEventListener("pagehide",stopMusic);document.addEventListener("visibilitychange",()=>{if(!document.hidden)load();else if(playing)stopMusic()});
root.addEventListener("storage",()=>{if(!document.hidden)load()});load();
})(typeof window!=="undefined"?window:globalThis);
