(() => {
"use strict";
const AU="dolphintouch-little-wonders-expedition";
const prefix="dolphintouch-trail-camera-v1:";
const max=36;
const soundKey="dolphintouch-camera-shutter-muted-v1";
const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const q=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
const clean=(s,n)=>String(s??"").replace(/[\u0000-\u001f\u007f]/g,"").trim().slice(0,n);
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k)||"null")??f;}catch{return f;}};
const explorer=()=>clean(read(AU,{})?.player,40).replace(/\s+/g," ");
const slot=()=>prefix+encodeURIComponent(explorer().toLowerCase());
const memory=new Map();
const chapters=[
 ["au","Australia"],["uk","England"],["de","Germany"],
 ["us","United States"],["nl","Netherlands"],["sc","Scotland"]
];
const previewChapters=new Set(["de","nl","sc"]);
const chapterNames=new Map(chapters);
function originalPhotoChapter(photo){
 if(/^mistwood-/i.test(photo.file))return "uk";
 if(/^us-/i.test(photo.file))return "us";
 return "au";
}
const displayPhoto=file=>/^moonlight-painted-rockpool-print-[0-5]\.webp$/.test(file)?file.replace(/\.webp$/,".svg?v=painted-1"):file;
function previewPhotos(chapter){
 if(!previewChapters.has(chapter))return [];
 const cfg=window.TrailExpansionData?.[chapter];
 if(!Array.isArray(cfg?.scenes))return [];
 // Match the preview game's explorer rule exactly; don't search other named saves.
 const original=read(AU,{})?.player;
 const main=typeof original==="string"?original.trim().slice(0,40):"";
 const saved=read("dolphintouch-europe-preview-player-v1","");
 const name=main||(typeof saved==="string"?saved.slice(0,40):"");
 const slot="dolphintouch-europe-preview-v1:"+chapter+":"+encodeURIComponent(name.trim().toLowerCase());
 const photos=read(slot,{})?.photos;
 if(!Array.isArray(photos))return [];
 return photos.slice(-36).reverse().flatMap(p=>{
  const view={zoom:bounded(p?.zoom,1,3,1),x:bounded(p?.x,0,100,50),y:bounded(p?.y,0,100,50)};
  const scene=Number.isInteger(p?.at)?cfg.scenes[p.at]:null;
  if(chapter==="sc"&&p?.moment==="stonearch"&&p.at===1&&cfg.moment?.arrivedArt==="assets/trail-exp-sc-arch.svg")return [{file:cfg.moment.arrivedArt,caption:"Under the Stonewake Arch",alt:cfg.moment.arrivedAlt,region:chapterNames.get(chapter),...view,preview:true}];
  if(!scene||!(/^assets\/[a-z0-9-]+\.(?:webp|png|jpe?g)$/i.test(scene.art)||/^assets\/(?:trail-exp-(?:de-[23]|nl-2|sc-2)|trail-full-(?:de|nl|sc)-[a-z0-9-]+)\.svg$/.test(scene.art)))return [];
  return [{file:scene.art,caption:clean(scene.name+(p.moment==="moonfall"?" · Moonlit falls":p.moment==="silverwater"?" · Silver moon-path":p.moment==="moonbow"?" · Moonbow":""),100),alt:clean(scene.alt,165),region:chapterNames.get(chapter),...view,preview:true,nature55Finds:p.nature55===true?scene.finds:null,...(chapter==="sc"&&p.moment==="otter"?{moment:"otter"}:{})}];
 });
}
function photosForChapter(chapter){
 return [...(window.TrailReality?.photos(chapter)||[]),...(previewChapters.has(chapter)?previewPhotos(chapter):get().photos.filter(p=>originalPhotoChapter(p)===chapter))];
}
function chapterPostcards(chapter){
 const entries=window.TrailTravellingTags?.postcards?.(chapter)||[];
 const seen=new Set();
 const postcards=(Array.isArray(entries)?entries:[]).flatMap(raw=>{
  const kevin=raw?.kevin,place=clean(raw?.place,100),art=typeof raw?.art==="string"?raw.art:"",date=new Date(raw?.date||0);
  if(!Number.isInteger(kevin)||kevin<1||kevin>6||!place||seen.has(kevin+":"+place))return [];
  seen.add(kevin+":"+place);
  return [{kevin,place,region:chapterNames.get(chapter),mapKey:chapter,art:/^(?:assets\/)?[a-z0-9-]+\.(?:webp|png|jpe?g)$/i.test(art)?art:"",date:raw?.date>0&&Number.isFinite(date.valueOf())?date:null}];
 });
 if(previewChapters.has(chapter)){
  const cfg=window.TrailExpansionData?.[chapter],original=read(AU,{})?.player;
  const name=typeof original==="string"&&original.trim()?original.trim().slice(0,40):String(read("dolphintouch-europe-preview-player-v1","")||"").slice(0,40);
  const state=read("dolphintouch-europe-preview-v1:"+chapter+":"+encodeURIComponent(name.trim().toLowerCase()),{});
  if(cfg&&state?.signature){const scene=cfg.scenes?.find(s=>Array.isArray(s.hideXY));if(scene)postcards.push({cacheReward:true,title:cfg.reward,place:cfg.cacheName,region:chapterNames.get(chapter),art:scene.art});}
  for(const l of cfg?.levels||[]){const log=state?.levelLogs?.[l.id],scene=cfg.scenes?.[l.scene];if(log?.signature&&scene){const date=Number.isFinite(log.when)&&log.when>0?new Date(log.when):null;postcards.push({cacheReward:true,title:l.reward,place:l.name,region:chapterNames.get(chapter),art:scene.art,date});}}
 }
 return postcards;
}
function photoAsset(raw){
 try{
  const base=new URL(".",location.href),u=new URL(raw,base);
  const name=u.pathname.slice(base.pathname.length);
  if(u.origin===base.origin&&u.pathname.startsWith(base.pathname)&&/^[a-z0-9-]+\.(webp|png|jpe?g)$/i.test(name)&&(/^(moonlight-painted-|mistwood-walk-|us-)/.test(name)||/^mistwood-balloon-(mooring|day|sunset|golden)\.webp$/.test(name)))return name;
 }catch{}
 return "";
}
const bounded=(v,min,max,fallback)=>Number.isFinite(v)?Math.min(max,Math.max(min,v)):fallback;
const headlandFile="moonlight-painted-coast-headland-open-sea.webp",riverFile="moonlight-painted-wood-dragonfly-bend.webp";
const shotMode=p=>p?.file===headlandFile&&["lookout","binoculars"].includes(p.shot)?p.shot:"";
const validPhotoId=id=>typeof id==="string"&&/^(print-[a-z0-9-]{1,68}|legacy-[0-9]{1,3})$/.test(id)?id:"";
function printId(photos){
 const seen=new Set(photos.map(p=>p.id));
 let id;
 do {id="print-"+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+"-"+Math.random().toString(36).slice(2));}while(seen.has(id));
 return id;
}
const cameraTitle=p=>p.caption+(shotMode(p)==="binoculars"?" · Binoculars":shotMode(p)==="lookout"?" · Whale sighting":"");
const marineSubjects={
 whale:{file:"moonwater-humpback-swimmer.webp",name:"Humpback whale",posedFile:"moonwater-humpback-reef-poses.webp",scene:"moonlight-painted-reef-whale-arch.webp"},
 dolphin:{file:"moonwater-dolphin-swimmer.webp",name:"Bottlenose dolphin",posedFile:"moonwater-dolphin-reef-poses.webp",scene:"moonlight-painted-reef-whale-hall.webp"}
};
const landSubjects={
 shelfstump:{file:"mistwood-turkey-tail-stump.webp",name:"Mossy oak stump with turkey tail fungus",match:/^mistwood-walk-hollow-shelf\.webp$/},
 coppicewren:{file:"mistwood-wild-coppice-wren.webp",name:"Eurasian wren",match:/^mistwood-walk-hollow-coppice-rail\.webp$/},
 mistwoodsquirrel:{file:"mistwood-wild-red-squirrel.webp",name:"Red squirrel",match:/^mistwood-walk-hollow-arrival\.webp$/},
 moonbow:{file:"mistwood-moonbow-light.svg",name:"Moonbow",match:/^mistwood-walk-moonbow-lookout\.webp$/},
 riverfish:{file:"moonlight-river-jumping-fish.webp",name:"Freshwater fish",match:/^moonlight-painted-wood-dragonfly-bend\.webp$/},
 riverdragonfly:{file:"moonlight-river-dragonfly.webp",name:"Dragonfly",match:/^moonlight-painted-wood-dragonfly-bend\.webp$/},
 // Retain the old subject keys and art for photographs already in a scrapbook.
 riverduskWake:{file:"au-river-surface-ring.svg",name:"",match:/^moonlight-painted-wood-dragonfly-bend\.webp$/},
 riverduskFish:{file:"au-river-dusk-fish.webp",name:"Freshwater fish",match:/^moonlight-painted-wood-dragonfly-bend\.webp$/},
 riverduskFly:{file:"au-river-dusk-fly.webp",name:"Dragonfly",match:/^moonlight-painted-wood-dragonfly-bend\.webp$/},
 riverduskReed:{file:"au-river-front-reed.webp",name:"",match:/^moonlight-painted-wood-dragonfly-bend\.webp$/},
 humpback:{file:"moonlight-headland-humpback.webp",name:"Humpback whale",match:/^moonlight-painted-coast-headland-open-sea\.webp$/},
 pigeon:{file:"mistwood-balloon-pigeon.webp",name:"Carrier pigeon",match:/^mistwood-balloon-day\.webp$/},
 kangaroo:{file:"moonlight-nature-kangaroo.webp",name:"Eastern grey kangaroo",match:/^moonlight-painted-crossing\.webp$/},
 glider:{file:"moonlight-nature-glider.webp",name:"Sugar glider",match:/^moonlight-painted-glade(?:-owl|-empty)?\.webp$/},
 crab:{file:"moonlight-nature-crab.webp",name:"Moonpool shore crab",match:/^moonlight-painted-coast/},
 frog:{file:"moonlight-nature-frog.webp",name:"Lanternwood tree frog",match:/^moonlight-painted-wood/},
 moth:{file:"moonlight-nature-moth.webp",name:"Silvermoth",match:/^moonlight-painted-ridge/},
 gecko:{file:"moonlight-nature-gecko.webp",name:"Ridge gecko",match:/^moonlight-painted-ridge/},
 falcon:{file:"mistwood-peregrine-flight.webp",name:"Peregrine falcon",match:/^mistwood-walk-stars-/},
 mistwoodwagtail:{file:"mistwood-wild-wagtail.webp",name:"Grey wagtail",match:/^mistwood-walk-pool\.webp$/},
 mistwoodfrog:{file:"mistwood-wild-frog.webp",name:"Common frog",match:/^mistwood-walk-beck-bank\.webp$/},
 mistwooddemoiselle:{file:"mistwood-wild-demoiselle.webp",name:"Beautiful demoiselle",match:/^mistwood-walk-beck-bank\.webp$/},
 mistwoodvole:{file:"mistwood-wild-vole.webp",name:"Water vole",match:/^mistwood-walk-beck-bank\.webp$/},
 mistwoodwoodlice:{file:"mistwood-wild-woodlice.webp",name:"Woodlice",match:/^mistwood-walk-beck-spring\.webp$/}

};
const animalArt={...marineSubjects,...landSubjects};
// Painted animals are tied to their artwork, not to a nearby journal marker.
const paintedAnimals={
 "moonlight-painted-glade-owl":[["Barn owl",79,40]],
 "moonlight-painted-glade":[["Barn owl",83,30]],
 "moonlight-painted-crossing":[["Lantern Fox",72,55]],
 "moonlight-painted-coast-pools":[["Sea star",55,76]],
 "moonlight-painted-reef-kelp":[["Eastern blue groper",22,65],["Yellowtail scad",80,39]],
 "moonlight-painted-reef-dolphin":[["Bottlenose dolphin",42,43]],
 "moonlight-painted-reef-whale":[["Humpback whale",40,30]],
 "mistwood-walk-bank":[["White-throated dipper",12,61]],
 "mistwood-walk-hollow-fox-den":[["Red fox kits",66,54]],
 "us-walk-savannah-1":[["Great blue heron",43,58]],
 "us-walk-sandhills-2":[["Red-cockaded woodpecker",29,34]],
 "us-walk-james-1":[["Bald eagle",87,8]]
};
function gamePlace(p){
 const file=p.file,scene=p.caption||"Along the trail";
 const area=file.startsWith("moonlight-painted-reef-")?"Moonwater Reef":
 /moonlight-painted-(coast|secret-cove)/.test(file)?"Moonwater Coast":
 file.startsWith("moonlight-painted-wood")?"Lanternwood":
 file.startsWith("moonlight-painted-ridge")?"Starlight Ridge":
 file.startsWith("mistwood-balloon-")?"Moonrise Ridge":
 file.startsWith("mistwood-walk-")?(file.includes("-hollow-")?"Glassroot Hollow":file.includes("-stars-")?"Star Observatory":"Whispering Falls"):
 file.startsWith("us-walk-")?(file.includes("-savannah-")?"Lanterns on the Savannah":file.includes("-sandhills-")?"Longleaf Lanterns":"Starlight on the James"):"";
 const region=p.region||(file.startsWith("moonlight-")?"Australia":file.startsWith("mistwood-")?"United Kingdom":"USA");
 return [...new Set([area,region].filter(v=>v&&v!==scene))].join(" · ");
}
function animalNames(p){
 const f=p.file.replace(/\.webp$/,""),centered=(x,y,pad=0)=>{
  const z=bounded(p.zoom,1,3,1),left=bounded(p.x,0,100,50)*(1-1/z),top=bounded(p.y,0,100,50)*(1-1/z),span=100/z;
  return x>=left-pad&&x<=left+span+pad&&y>=top&&y<=top+span;
 };
 const natural=(paintedAnimals[f]||[]).filter(([,x,y])=>centered(x,y)).map(([name])=>name);
 for(const value of [p.subject,...(p.land||[])]){
  const a=validSubject(value,p.file);
  if(a&&animalArt[a.kind].name&&centered(a.x,a.y,Math.min(a.width*.24,12)))natural.push(animalArt[a.kind].name);
 }
 return [...new Set(natural)];
}
function photoCaption(p){
 const box=el("figcaption",null,"trail-camera-caption");
 if(p.realReference){box.append(el("strong",p.caption),window.TrailReality.credit(p.realKey));return box;}
 box.append(el("strong",cameraTitle(p)||"Along the trail"),el("span",gamePlace(p),"trail-camera-caption-place"));
 const animals=p.moment==="otter"?["Eurasian otter"]:animalNames(p);
 if(animals.length)box.append(el("span","In the photo: "+animals.join(", "),"trail-camera-caption-animal"));
 return box;
}
function validSubject(value,scene){
 if(!value||!Object.hasOwn(animalArt,value.kind))return null;
 const art=animalArt[value.kind];
 if(art.scene?art.scene!==scene:!art.match.test(scene))return null;
 if(![value.x,value.y,value.width,value.angle,value.opacity].every(Number.isFinite))return null;
 return {kind:value.kind,x:bounded(value.x,-100,200,50),y:bounded(value.y,-100,200,50),width:bounded(value.width,1,150,30),angle:bounded(value.angle,-180,180,0),opacity:bounded(value.opacity,0,1,1),...(art.posedFile&&[0,25,50,75,100].includes(value.reefPose)?{reefPose:value.reefPose}:{})};
}
function setFrame(frame,p){
 frame.style.setProperty("--shot-zoom",bounded(p.zoom,1,3,1));
 frame.style.setProperty("--shot-x",bounded(p.x,0,100,50)+"%");
 frame.style.setProperty("--shot-y",bounded(p.y,0,100,50)+"%");
}
function framedImage(picture,photo){
 const frame=el("div",null,"trail-camera-framing");
 if(photo.realReference){frame.classList.add("trail-camera-real-reference");frame.append(picture);return frame;}
 const composition=el("div",null,"trail-camera-composition");
 composition.append(picture);if(photo.nature55Finds)window.TrailNature55?.render(composition,photo.nature55Finds);frame.append(composition);
 setFrame(frame,photo);showSubject(frame,photo);return frame;
}
function showSubject(frame,photo){
 const composition=frame.firstElementChild;
 composition.querySelectorAll(".trail-camera-subject").forEach(s=>s.remove());
 for(const value of [photo.subject,...(photo.land||[])]){
 const p=validSubject(value,photo.file);
 if(!p)continue;
 const subject=el("img",null,"trail-camera-subject");
 subject.src=animalArt[p.kind].file;subject.alt=animalArt[p.kind].name;subject.draggable=false;
 subject.style.left=p.x+"%";subject.style.top=p.y+"%";subject.style.width=p.width+"%";
 if(p.reefPose!==undefined){
  subject.src=animalArt[p.kind].posedFile;
  subject.style.aspectRatio="3 / 1";subject.style.objectFit="cover";subject.style.objectPosition=p.reefPose+"% center";subject.style.filter="none";
 }
 subject.style.opacity=p.opacity;subject.style.transform="translate(-50%,-50%) rotate("+p.angle+"deg)";
 composition.append(subject);
 }
}
function sampleLayer(layer,bounds,kind,scene){
 if(!layer||layer.classList.contains("has-left")||!layer.offsetWidth||!layer.offsetHeight||!layer.complete||!layer.naturalWidth)return null;
 const style=getComputedStyle(layer),opacity=Number(style.opacity);
 if(style.visibility!=="visible"||style.display==="none"||opacity<.08)return null;
 const box=layer.getBoundingClientRect();
 if(!box.width||!box.height||box.right<=bounds.left||box.left>=bounds.right||box.bottom<=bounds.top||box.top>=bounds.bottom)return null;
 const matrix=new DOMMatrixReadOnly(style.transform==="none"?undefined:style.transform);
 return validSubject({kind,x:(box.left+box.width/2-bounds.left)/bounds.width*100,y:(box.top+box.height/2-bounds.top)/bounds.height*100,width:layer.offsetWidth*Math.hypot(matrix.a,matrix.b)/bounds.width*100,angle:Math.atan2(matrix.b,matrix.a)*180/Math.PI,opacity},scene);
}
function sampleLand(stage,background,scene){
 const bounds=background.getBoundingClientRect();
 if(!bounds.width||!bounds.height)return [];
 const result=[];
 for(const [kind,cfg] of Object.entries(landSubjects)){
  if(!cfg.match.test(scene))continue;
  const layer=stage.querySelector("img[src='"+cfg.file+"']");
  const subject=sampleLayer(layer,bounds,kind,scene);
  if(subject)result.push(subject);
 }
 return result;
}
function sampleSubject(stage,background,scene){
 const bounds=background.getBoundingClientRect();
 if(!bounds.width||!bounds.height)return null;
 for(const [kind,cfg] of Object.entries(marineSubjects)){
  if(cfg.scene!==scene)continue;
  const layer=stage.querySelector(".reef-swimmer-"+kind);
  const subject=sampleLayer(layer,bounds,kind,scene);
  if(subject&&layer.hasAttribute("data-reef-pose")){
   const x=parseFloat(getComputedStyle(layer).objectPosition);
   subject.reefPose=Number.isFinite(x)?25*Math.max(0,Math.min(4,Math.round(x/25))):50;
  }
  return subject;
 }
 return null;
}
function normalize(v){
 const ids=new Set();
 const photos=(Array.isArray(v?.photos)?v.photos:[]).slice(0,max).map((p,index)=>{
  if(!p)return null;
  const file=photoAsset(p.file),subject=validSubject(p.subject,file);
  const land=(Array.isArray(p.land)?p.land:[]).slice(0,Object.keys(landSubjects).length).filter(v=>v&&Object.hasOwn(landSubjects,v.kind)).map(v=>validSubject(v,file)).filter(Boolean);
  let id=validPhotoId(p.id);
  if(!id||ids.has(id))id="legacy-"+index;
  while(ids.has(id))id=printId([...ids].map(id=>({id})));
  ids.add(id);
  return {id,file,caption:clean(p.caption,100),region:clean(p.region,28),alt:clean(p.alt,165),zoom:bounded(p.zoom,1,3,1),x:bounded(p.x,0,100,50),y:bounded(p.y,0,100,50),...(subject?{subject}:{}),...(land.length?{land}:{}),...(shotMode(p)&&land.some(a=>a.kind==="humpback")?{shot:shotMode(p)}:{})};
 }).filter(p=>p?.file);
 return {camera:v?.camera===true||photos.length>0,photos};
}
function get(){const id=slot();return memory.get(id)||normalize(read(id,{}));}
function airMail(){
 const raw=read(AU,{})?.player,name=typeof raw==="string"?raw.trim().slice(0,40):"";
 const key="dolphintouch-mistwood-v1:"+encodeURIComponent(name.toLowerCase())+":balloon-pigeon-log";
 const entry=window.MistwoodBalloon?.readLocalAirMail?.(key)||read(key,null);
 if(typeof entry?.name!=="string"||typeof entry.date!=="string")return null;
 const recipient=clean(entry.name,40),date=new Date(entry.date);
 return recipient&&Number.isFinite(date.valueOf())?{recipient,date}:null;
}
function airMailCard(post){
 const card=el("article",null,"trail-airmail-card");
 card.setAttribute("aria-label","Moonrise Air Mail postcard");
 const illustration=el("img",null,"trail-airmail-print");illustration.src="mistwood-balloon-day.webp";
 illustration.alt="A print of the fells and tarn from the Moonrise Ridge balloon.";illustration.decoding="async";
 const back=el("div",null,"trail-airmail-back"), stamp=el("span", "✦", "trail-airmail-stamp");stamp.setAttribute("aria-hidden","true");
 const head=el("h3","Moonrise Air Mail");
 const greeting=el("p",null,"trail-airmail-recipient");
 greeting.append(el("span","Delivered to"),el("strong",post.recipient));
 const message=el("p","Carried by pigeon from the basket above Moonrise Ridge.","trail-airmail-message");
 const time=el("time",post.date.toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"}),"trail-airmail-date");time.dateTime=post.date.toISOString();
 back.append(stamp,head,greeting,message,time);card.append(illustration,back);return card;
}
function cacheRewardPostcard(post){
 const card=el("article",null,"trail-airmail-card");card.setAttribute("aria-label",post.title+" earned postcard");
 const print=el("img",null,"trail-airmail-print");print.src=post.art;print.alt="Illustrated view of "+post.place;print.decoding="async";
 const back=el("div",null,"trail-airmail-back"),stamp=el("span","✦","trail-airmail-stamp");stamp.setAttribute("aria-hidden","true");
 back.append(stamp,el("h3",post.title),el("p",post.place,"trail-airmail-recipient"),el("p","Earned by signing this cache · "+post.region,"trail-airmail-message"));
 if(post.date){const time=el("time",post.date.toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"}),"trail-airmail-date");time.dateTime=post.date.toISOString();back.append(time);}
 card.append(print,back);return card;
}
function kevinPostcard(post){
 const card=el("article",null,"trail-airmail-card trail-kevin-postcard");
 card.setAttribute("aria-label","Kevin #"+post.kevin+" postcard from "+post.place);
 const illustration=post.art?el("img",null,"trail-airmail-print"):el("div","✦","trail-airmail-print");
 if(post.art){illustration.src=post.art;illustration.alt="Illustrated view of "+post.place;illustration.decoding="async";}
 else illustration.setAttribute("aria-hidden","true");
 const back=el("div",null,"trail-airmail-back"),stamp=el("span","✦","trail-airmail-stamp");
 stamp.setAttribute("aria-hidden","true");
 back.append(stamp,el("h3","Kevin #"+post.kevin+" checked in"),el("p",post.place,"trail-airmail-recipient"),el("p","Left at a signed hide · "+post.region,"trail-airmail-message"));
 if(post.date){const time=el("time",post.date.toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"}),"trail-airmail-date");time.dateTime=post.date.toISOString();back.append(time);}
 const punch=el("span","✦","trail-atlas-punch");punch.setAttribute("aria-hidden","true");
 const link=el("a","Take this postcard to the World Atlas","trail-postcard-atlas");
 const url=new URL("world-trail-atlas.html",location.href);
 url.search=new URLSearchParams({v:"moon-post-1","card-region":post.mapKey,"card-kevin":String(post.kevin),"card-place":post.place});
 url.hash="between-maps";link.href=url.href;link.target="_top";
 back.append(punch,link);
 card.append(illustration,back);return card;
}
function put(v){
 const id=slot();try{localStorage.setItem(id,JSON.stringify(v));memory.delete(id);return true;}catch{memory.set(id,v);return false;}
}
function button(label,fn,cls="quiet"){const b=el("button",label,cls);b.type="button";b.addEventListener("click",fn);return b;}
function filmChapter(requested){
 if(requested!=null)return chapterNames.has(requested)?requested:null;
 const p=new URLSearchParams(location.search);
 if(p.get("book-chapter")==="scrapbook"&&chapterNames.has(p.get("reading-region")))return p.get("reading-region");
 if(location.pathname.endsWith("/mistwood-expedition.html"))return "uk";
 if(location.pathname.endsWith("/starlit-american-expedition.html"))return "us";
 if(location.pathname.endsWith("/little-wonders-expansion.html")&&previewChapters.has(p.get("trail")))return p.get("trail");
 return "au";
}
function mapCompleted(chapter){
 const original=read(AU,{});
 if(chapter==="au")return original?.won===true;
 const name=typeof original?.player==="string"?original.player.trim().slice(0,40):"";
 if(chapter==="uk"||chapter==="us"){
  const slot=(chapter==="uk"?"dolphintouch-mistwood-v1:":"dolphintouch-american-v1:")+encodeURIComponent(name.toLowerCase());
  const seals=read(slot,{})?.seals;
  return Array.isArray(seals)&&[0,1,2].every(i=>seals.includes(i));
 }
 if(!previewChapters.has(chapter))return false;
 const alternate=read("dolphintouch-europe-preview-player-v1","");
 const owner=name||(typeof alternate==="string"?alternate.slice(0,40):"");
 return !!read("dolphintouch-europe-preview-v1:"+chapter+":"+encodeURIComponent(owner.trim().toLowerCase()),{})?.signature;
}
function hasFilm(requested){
 const chapter=filmChapter(requested);
 return !!chapter&&mapCompleted(chapter)&&photosForChapter(chapter).length>0;
}
function filmPaperSound(){
 if(reduced()||document.hidden)return;
 const field=q("field-sound-open"),regional=q("regionalSound");
 const choice=field||regional;
 if(choice&&choice.getAttribute("aria-pressed")!=="true")return;
 if(field&&q("field-effects-enabled")?.getAttribute("aria-pressed")==="false")return;
 window.WildlifeCue?.playGear?.("book-paper",choice?true:undefined,true)?.catch?.(()=>{});
}
function openFilm(requested,opener){
 const chapter=filmChapter(requested);
 if(!chapter||!mapCompleted(chapter))return false;
 const photos=photosForChapter(chapter).slice().reverse();
 if(!photos.length)return false;
 if(q("trail-scrapbook-film")?.open)return true;
 const wrapper=el("dialog",null,"trail-scrapbook-film");
 wrapper.id="trail-scrapbook-film";wrapper.setAttribute("aria-labelledby","trail-film-title");
 const title=el("h2",chapterNames.get(chapter)+" trail film");title.id="trail-film-title";
 const shown=el("div",null,"trail-film-shown"),count=el("p",null,"trail-film-progress");count.setAttribute("aria-live","polite");
 const heading=el("header",null,"trail-film-head");
 const close=button("Close film",()=>wrapper.close());close.autofocus=true;heading.append(title,close);
 const controls=el("nav",null,"trail-film-controls");controls.setAttribute("aria-label","Trail film controls");
 let playing=!reduced(),finished=false,at=0,timer=0;
 const previous=button("‹ Previous",()=>manual(-1)),next=button("Next ›",()=>manual(1)),toggle=button("",()=>{if(playing){stop();status();return;}if(finished){at=0;finished=false;draw(false);}playing=true;status();schedule();});
 controls.append(previous,toggle,next);
 function stop(){clearTimeout(timer);timer=0;playing=false;}
 function status(){
  toggle.textContent=playing?"Pause":finished?"Play again":"Play";
  previous.disabled=at===0;next.disabled=at===photos.length-1;
  count.textContent=(at+1)+" of "+photos.length+(finished?" · End of film":!playing?" · Paused":"");
 }
 function schedule(){
  clearTimeout(timer);if(!playing||!wrapper.open||document.hidden)return;
  timer=setTimeout(()=>{
   if(at===photos.length-1){finished=true;stop();status();return;}
   at++;draw(true);schedule();
  },4600);
 }
 function manual(by){
  const side=at+by;if(side<0||side>=photos.length)return;
  stop();finished=false;at=side;draw(true);
 }
 function draw(paper){
  const p=photos[at],figure=el("figure",null,"trail-film-print"),pic=el("img");
  pic.src=displayPhoto(p.file);pic.alt=p.alt||p.caption||"A saved trail photo";pic.decoding="async";
  const frame=framedImage(pic,p);
  if(p.moment==="otter")window.TrailLochOtter?.decoratePrint?.(frame,p);
  figure.append(frame,photoCaption(p));shown.replaceChildren(figure);
  if(paper){filmPaperSound();if(!reduced())figure.animate?.([{opacity:.46,transform:"translateY(.45rem) rotate(-.65deg)"},{opacity:1,transform:"translateY(0) rotate(0deg)"}],{duration:430,easing:"ease-out"});}
  status();
 }
 function background(){if(document.hidden&&playing){stop();status();}}
 wrapper.addEventListener("keydown",e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.target.closest?.("select,input,textarea,[contenteditable]"))return;
  if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();manual(e.key==="ArrowRight"?1:-1);}
 });
 wrapper.append(heading,shown,count,controls,el("p","From your saved scrapbook photos. It plays here only.","trail-film-note"));
 const returnTo=opener?.isConnected?opener:document.activeElement;
 wrapper.addEventListener("close",()=>{stop();document.removeEventListener("visibilitychange",background);wrapper.remove();if(returnTo?.isConnected&&!returnTo.hidden)returnTo.focus({preventScroll:true});},{once:true});
 document.body.append(wrapper);draw(false);wrapper.showModal();
 document.addEventListener("visibilitychange",background);schedule();return true;
}
window.TrailScrapbook={hasFilm,openFilm};
function mount(){
 const au=!!q("painted-img"),img=q(au?"painted-img":"picture"),stage=q(au?"painted-stage":"scene"),caption=q(au?"painted-badge":"fallsPlace");
 const where=au?"Australia":location.pathname.endsWith("/mistwood-expedition.html")?"United Kingdom":"USA";
 if(!img||!stage||!caption)return;
 const host=au?q("painted-foot"):q("markers");if(!host)return;
 const dialog=el("dialog",null,"trail-camera-book");dialog.id="trail-photo-scrapbook";dialog.setAttribute("aria-labelledby","trail-photo-book-title");
 const top=el("header",null,"trail-camera-book-head"),title=el("h2","Trail scrapbook");title.id="trail-photo-book-title";
 const close=button("Back to the trail",()=>dialog.close());close.autofocus=true;top.append(title,close);
 const note=el("p",null,"trail-camera-book-note"),gallery=el("div",null,"trail-camera-gallery");
 const params=new URLSearchParams(location.search);
 const requested=chapterNames.has(params.get("reading-region"))?params.get("reading-region"):"au";
 let chapter=requested,chapterDivider=false;
 const chapterOrder=chapters.map(([key])=>key);
 function chapterContent(){
  const post=chapter==="uk"?airMail():null;
  const photos=photosForChapter(chapter),cards=chapterPostcards(chapter);
  return {photos,post,cards,total:photos.length+Number(!!post)+cards.length};
 }
 const smallBook=matchMedia("(max-width: 570px)");
 const spreadStatus=el("output",null,"trail-camera-spread-count");
 spreadStatus.setAttribute("aria-live","polite");
 const watchFilm=button("Watch trail film",()=>openFilm(chapter,watchFilm));
 const previous=button("‹ Previous page",()=>turn(-1));
 const next=button("Next page ›",()=>turn(1));
 const bookNav=el("nav",null,"trail-camera-book-nav");bookNav.setAttribute("aria-label","Turn scrapbook pages");
 bookNav.append(previous,spreadStatus,next);
 let pageIndex=0,leafMotion;
 const credit=el("a","Shutter sound credit","trail-camera-credit");
 credit.href="https://freesound.org/people/phatcorns/sounds/250105/";credit.target="_blank";credit.rel="noopener noreferrer";
 credit.title="Camera Shutter by phatcorns (Freesound, CC0 1.0; excerpt)";
 dialog.append(top,watchFilm,note,gallery,bookNav,credit);document.body.append(dialog);
 const shutter=new Audio("trail-camera-shutter.mp3?v=1");
 shutter.preload="auto";shutter.loop=false;shutter.volume=.6;
 let cameraMuted=read(soundKey,false)===true;
 function allowShutter(){return !cameraMuted&&q("field-effects-enabled")?.getAttribute("aria-pressed")!=="false";}
 function clickShutter(){
  if(!allowShutter()||document.hidden)return;
  try{shutter.currentTime=0;shutter.play()?.catch(()=>{});window.dispatchEvent(new CustomEvent("trail-gear-cue",{detail:{milliseconds:550}}));}catch{}
 }
 // A print can be looked at before deciding whether it goes into the scrapbook.
 const darkroom=el("dialog",null,"trail-camera-darkroom");
 darkroom.setAttribute("aria-labelledby","trail-camera-print-title");
 const shotTitle=el("h2","Your trail photo");shotTitle.id="trail-camera-print-title";
 const discard=button("Discard photo",()=>darkroom.close());discard.autofocus=true;
 const shotHead=el("header",null,"trail-camera-book-head");shotHead.append(shotTitle,discard);
 const bench=el("div",null,"trail-camera-bench");
 const spread=el("div",null,"trail-camera-spread");
 const pages=el("div",null,"trail-camera-pages");
 const left=el("div",null,"trail-camera-page");
 const journalTitle=el("strong","Trail scrapbook");
 const journalSub=el("span","Little moments along the way");
 left.append(journalTitle,journalSub);
 const right=el("div",null,"trail-camera-page");
 const pocket=el("div",null,"trail-camera-pocket");
 pocket.setAttribute("aria-hidden","true");right.append(pocket);
 pages.append(left,right);
 const leather=el("div",null,"trail-camera-leather");
 const cover=el("img");cover.src="moonlight-leather-journal.webp";cover.alt="";cover.decoding="async";
 leather.setAttribute("aria-hidden","true");leather.append(cover);
 spread.append(pages,leather);
 const loose=el("div",null,"trail-camera-loose");
 bench.append(spread,loose);
 const shotText=el("p",null,"trail-camera-shot-status");shotText.setAttribute("role","status");
 const shotControls=el("div",null,"trail-camera-shot-controls");
 const place=button("Place photo in scrapbook",filePrint,"trail-camera-place");
 const viewBook=button("View scrapbook",()=>{darkroom.close();showBook(viewBook);});
 let draft=null,openingTimer=0,photoEpoch=0,shutterReturn;
 const toggle=button("",()=>{
  cameraMuted=!cameraMuted;try{localStorage.setItem(soundKey,JSON.stringify(cameraMuted));}catch{}
  updateShutter();
 });
 function updateShutter(){
  toggle.textContent="Shutter sound "+(allowShutter()?"on":"off");
  toggle.setAttribute("aria-pressed",String(allowShutter()));
  toggle.disabled=q("field-effects-enabled")?.getAttribute("aria-pressed")==="false";
  toggle.title=toggle.disabled?"Enable sound effects in Trail sounds first.":"Toggle the camera click without changing the trail ambience.";
 }
 shotControls.append(place,viewBook,toggle);
 darkroom.append(shotHead,bench,shotText,shotControls);document.body.append(darkroom);
 darkroom.addEventListener("close",()=>{
  clearTimeout(openingTimer);const discarded=Boolean(draft);draft=null;photoEpoch++;
  if(discarded)stateText.textContent="Photo discarded. Nothing was added.";
  const returnTo=shutterReturn;shutterReturn=null;
  if(!dialog.open){if(returnTo?.isConnected&&!returnTo.hidden)returnTo.focus({preventScroll:true});else if(!capture.hidden)capture.focus({preventScroll:true});}
 });
 function printPicture(photo){
  const print=el("figure",null,"trail-camera-print");
  const picture=el("img");picture.src=displayPhoto(photo.file);picture.alt=photo.alt;picture.decoding="async";
  print.append(framedImage(picture,photo),photoCaption(photo));return print;
 }
 function showPrint(photo){
  draft={photo,owner:slot()};photoEpoch++;
  shotTitle.textContent="Your trail photo";
  discard.textContent="Discard photo";
  shotText.textContent="Like this photo? Slip a new print into your scrapbook.";
  shotControls.classList.remove("placed");place.textContent="Place photo in scrapbook";
  place.hidden=false;place.disabled=false;viewBook.hidden=true;updateShutter();
  loose.replaceChildren(printPicture(photo));pocket.replaceChildren();
  bench.classList.remove("opening","placed");leather.hidden=reduced();
  darkroom.showModal();
  if(!reduced()){void bench.offsetWidth;bench.classList.add("opening");openingTimer=setTimeout(()=>{leather.hidden=true;},920);}
 }
 function filePrint(){
  if(!draft||!darkroom.open||place.disabled)return;
  if(draft.owner!==slot()){shotText.textContent="Your explorer changed. Close this photo and take a new one.";return;}
  const {photo}=draft,v=get();
  if(v.photos.length>=max){shotText.textContent="Your scrapbook is full. Remove a photo before adding this one.";return;}
  place.disabled=true;
  v.photos.unshift({...photo,id:printId(v.photos)});
  const durable=put(v),epoch=photoEpoch;draft=null;update();
  discard.textContent="Back to the trail";
  stateText.textContent=durable?"Photo added to your scrapbook.":"Photo added for this visit.";
  const print=loose.querySelector(".trail-camera-print"),from=print.getBoundingClientRect(),into=pocket.getBoundingClientRect();
  const placed=printPicture(photo);tapeCorners(placed.firstElementChild);pocket.replaceChildren(placed);loose.classList.add("trail-camera-empty-slip");
  let move;
  if(!reduced()&&placed.animate&&from.width&&into.width){
   const to=placed.getBoundingClientRect();
   move=placed.animate([{transform:`translate(${from.left-to.left}px,${from.top-to.top}px) scale(${from.width/to.width}) rotate(6deg)`},{transform:"translate(0,0) scale(1) rotate(-2deg)"}],{duration:680,easing:"cubic-bezier(.28,.55,.34,1)"});
  }
  clearTimeout(openingTimer);leather.hidden=true;
  function finish(){
   if(!darkroom.open||draft||epoch!==photoEpoch)return;
   loose.replaceChildren();loose.classList.remove("trail-camera-empty-slip");
   bench.classList.add("placed");place.hidden=true;viewBook.hidden=false;
   discard.textContent="Back to the trail";
   shotText.textContent=durable?"Photo tucked safely into your scrapbook.":"Photo placed for this visit. This browser didn’t allow a lasting save.";
   stateText.textContent=durable?"Photo added to your scrapbook.":"Photo added for this visit.";
   viewBook.focus({preventScroll:true});
  }
  if(move)move.finished.then(finish,finish);else finish();
 }
 const toolbar=el("section",null,"trail-camera-controls");toolbar.setAttribute("aria-label","Camera and scrapbook");
 const stateText=el("p","","trail-camera-status");stateText.setAttribute("role","status");stateText.setAttribute("aria-live","polite");
 const take=button("Pick up the camera",pickup,"trail-camera-pick quiet");
 const capture=button("Take a photo",()=>snap(capture),"trail-camera-snap quiet");
 const book=button("Scrapbook",()=>showBook(book));
 toolbar.append(take,capture,book,stateText);host.after(toolbar);
 const pack=q(au?"stump-dialog":"regionalBackpack"),packHead=pack?.querySelector(".stump-head"),packGear=el("div",null,"trail-camera-pack");
 packGear.setAttribute("role","group");packGear.setAttribute("aria-label","Camera gear");
 const packArt=el("img");packArt.alt="";packArt.src="trail-camera-brass.webp";packArt.loading="lazy";
 const packHint=el("span");
 const packCamera=button("Use camera",()=>snap(packCamera));
 const pocketBook=q("pack-scrapbook");
 if(pocketBook)pocketBook.addEventListener("click",()=>showBook(pocketBook));
 if(packHead){packGear.append(packArt,packHint,packCamera);packHead.after(packGear);}
 function showBook(opener,postcard=null,region=null){
  focusReturn=opener===viewBook?book:opener;chapter=chapterNames.has(region)?region:requested;chapterDivider=false;pageIndex=0;
  if(postcard&&chapterNames.has(postcard.region)){
   chapter=postcard.region;
   const {photos,post,cards}=chapterContent();
   const at=cards.findIndex(card=>card.kevin===postcard.kevin&&card.place===postcard.place);
   if(at>=0)pageIndex=photos.length+Number(!!post)+at;
  }
  render();
  if(!dialog.open)dialog.showModal();
 }
 window.TrailScrapbook.openChapter=(region,opener)=>showBook(opener,null,region);
 if(au)document.addEventListener("trail-open-kevin-postcard",e=>{
  const {kevin,place,opener}=e.detail||{};
  if(!Number.isInteger(kevin)||typeof place!=="string")return;
  showBook(opener,{region:"au",kevin,place});
 });
 const pin=button("",pickup,"trail-camera-pin");pin.setAttribute("aria-label","Pick up the brass camera");
 const cameraArt=el("img",null,"trail-camera-art");
 cameraArt.alt="";cameraArt.src="trail-camera-brass.webp";cameraArt.draggable=false;
 pin.append(cameraArt,el("span","Camera"));
 stage.append(pin);
 let lastLocation="",focusReturn;
 const file=()=>photoAsset(img.getAttribute("src"));
 const cameraSpot=()=>au&&file()==="moonlight-painted-crossing.webp";
 function riverCheck(){
  if(!au||file()!==riverFile)return "Return to Dragonfly Bend to take a wildlife photo.";
  if(!get().camera)return "Pick up the brass camera at Where the Paths Meet.";
  if(darkroom.open||finder.open)return "Close the camera before taking another photo.";
  if(get().photos.length>=max)return "Your scrapbook is full. Remove a photo to make room.";
  return "";
 }
 stage.addEventListener("river-camera-check",e=>{
  if(!e.detail)return;
  e.detail.error=riverCheck();e.detail.ready=!e.detail.error;
 });
 stage.addEventListener("river-camera-shutter",e=>{
  const d=e.detail;if(!d)return;
  d.error=riverCheck();if(d.error)return;
  const land=sampleLand(stage,img,riverFile);
  if(!land.some(a=>a.kind==="riverduskFish")){
   d.error="That fish slipped back underwater. Try taking another photo.";return;
  }
  if(!land.some(a=>a.kind==="riverduskFly")){
   d.error="The dragonfly was out of the frame. Try taking another photo.";return;
  }
  const photo={file:riverFile,caption:clean(caption.textContent,100),region:where,
   alt:"A freshwater fish jumps while a dragonfly moves among the reeds at Dragonfly Bend.",land,zoom:1,x:50,y:50};
  shutterReturn=d.opener;clickShutter();showPrint(photo);
 });
 stage.addEventListener("rockpool-camera-shutter",e=>{
  const d=e.detail;if(!d)return;
  if(!au||file()!=="moonlight-painted-coast-pools.webp"||!Number.isInteger(d.phase)||d.phase<0||d.phase>5){d.error="Return to the rock pool to photograph the hermit crab.";return;}
  if(!get().camera){d.error="Pick up the brass camera at Where the Paths Meet, then come back to the pool.";return;}
  if(darkroom.open||finder.open){d.error="Close the camera before taking another photo.";return;}
  if(get().photos.length>=max){d.error="Your scrapbook is full. Remove a photo to make room.";return;}
  const labels=["In its sandy shell","Inspecting the green shell","Between two shells","Trying on the green shell","Going back to its own shell","Back in its sandy shell"];
  const photo={file:"moonlight-painted-rockpool-print-"+d.phase+".webp",caption:"Hermit crab at Tidal Rock Pools · "+labels[d.phase],region:where,
   alt:"A close-up of a hermit crab in a moonlit rock pool. "+labels[d.phase]+".",zoom:1,x:50,y:50};
  d.error="";shutterReturn=d.opener;clickShutter();showPrint(photo);
 });
 function headlandCheck(mode) {
  if(!au||file()!==headlandFile||!["lookout","binoculars"].includes(mode))return "Return to Moonwater Headland to take a whale photo.";
  if(!get().camera)return "Pick up the brass camera at Where the Paths Meet.";
  if(darkroom.open||finder.open)return "Close the camera before taking another photo.";
  if(get().photos.length>=max)return "Your scrapbook is full. Remove a photo to make room.";
  return "";
 }
 stage.addEventListener("headland-camera-check",e=>{
  if(!e.detail)return;
  e.detail.error=headlandCheck(e.detail.mode);e.detail.ready=!e.detail.error;
 });
 stage.addEventListener("headland-camera-shutter",e=>{
  const d=e.detail;if(!d)return;
  d.error=headlandCheck(d.mode);if(d.error)return;
  const crop=d.mode==="binoculars",bg=d.bg,whale=d.whale;
  if(!bg?.isConnected||!whale?.isConnected||photoAsset(bg.currentSrc||bg.src)!==headlandFile||
   !whale.matches("img.headland-breach[src='moonlight-headland-humpback.webp']")){
   d.error="The whale slipped under. Try taking another photo.";return;
  }
  const subject=sampleLayer(whale,bg.getBoundingClientRect(),"humpback",headlandFile);
  if(!subject){d.error="The whale slipped under. Try taking another photo.";return;}
  if(window.TrailReality?.has("Humpback whale")){clickShutter();window.TrailReality.open("Humpback whale",d.opener,{capture:true,country:"au"});return;}
  const photo={file:headlandFile,shot:d.mode,caption:clean(caption.textContent,100),region:where,
   alt:"A humpback breaches offshore in moonlit water.",land:[subject],zoom:crop?3:1,
   x:crop?bounded((subject.x-100/6)*1.5,0,100,50):50,y:crop?bounded((subject.y-100/6)*1.5,0,100,50):50};
  shutterReturn=d.opener;clickShutter();showPrint(photo);
 });
 function update(){
  const v=get(),post=airMail(),visible=!!file()&&!stage.closest("[hidden]")&&!!caption.textContent.trim();
  pin.hidden=take.hidden=!(visible&&cameraSpot()&&!v.camera);
  capture.hidden=!(visible&&v.camera);book.hidden=!(visible&&(v.camera||post||chapters.some(([c])=>window.TrailReality?.photos(c)?.length)));
  toolbar.hidden=take.hidden&&capture.hidden&&book.hidden;
  book.textContent="Scrapbook · "+(v.photos.length+chapters.reduce((n,[c])=>n+(window.TrailReality?.photos(c)?.length||0),0));
  packCamera.hidden=!v.camera||!visible;
   packHint.textContent=v.camera?(visible?"Brass camera":"Brass camera · Open a painted trail scene to take a photo."):"Camera · Look at Where the Paths Meet on Map I.";
  packArt.hidden=!v.camera;
  const key=file()+":"+slot();
  if(key!==lastLocation){lastLocation=key;stateText.textContent=cameraSpot()&&!v.camera?"A little brass camera is waiting beside the path.":"";}
 }
 function pickup(){
  if(!cameraSpot()||get().camera||pin.hidden)return;
  const v=get();v.camera=true;const durable=put(v);update();
  stateText.textContent=durable?"Camera picked up. You can photograph painted scenes on all six maps.":"Camera picked up for this visit. This browser didn’t allow a lasting save.";
  capture.focus();
 }
 const finder=el("dialog",null,"trail-camera-finder");
 finder.setAttribute("aria-labelledby","trail-camera-finder-title");
 const finderHead=el("header",null,"trail-camera-book-head");
 const finderTitle=el("h2","Camera");finderTitle.id="trail-camera-finder-title";
 const lowerCamera=button("Lower camera",()=>finder.close());
 finderHead.append(finderTitle,lowerCamera);
 const backView=el("div",null,"trail-camera-back-view");
 const cameraBack=button("",lookThrough,"trail-camera-back-art");
 cameraBack.setAttribute("aria-label","Look through the camera eyepiece");
 const backArt=el("img");backArt.src="trail-camera-rear.webp";backArt.alt="";
 cameraBack.append(backArt);
 const backHelp=el("p","Bring the eyepiece up to frame your trail photo.");
 const look=button("Look through viewfinder",lookThrough,"trail-camera-place");
 backView.append(cameraBack,backHelp,look);
 const eyeView=el("section",null,"trail-camera-eye");
 const lens=el("div",null,"trail-camera-lens");
 const finderPhoto=el("img");
 const sceneFrame=framedImage(finderPhoto,{});
 const reticle=el("div",null,"trail-camera-reticle");reticle.setAttribute("aria-hidden","true");
 lens.append(sceneFrame,reticle);
 const sceneName=el("p",null,"trail-camera-finder-caption");
 const wildlifeHint=el("p",null,"trail-camera-wildlife-hint");
 const controls=el("div",null,"trail-camera-finder-controls");
 const shutterButton=button("Press shutter",takeShot,"trail-camera-place");
 const zoom=el("input");zoom.type="range";zoom.id="trail-camera-zoom";zoom.min="1";zoom.max="3";zoom.step="0.25";zoom.value="1";
 const zoomText=el("output","1×");zoomText.setAttribute("for",zoom.id);
 const zoomLabel=el("label","Zoom");zoomLabel.htmlFor=zoom.id;
 const zoomControls=el("div",null,"trail-camera-zoom");
 zoomControls.append(zoomLabel,zoom,zoomText);
 const pan=el("div",null,"trail-camera-pan");pan.setAttribute("role","group");pan.setAttribute("aria-label","Aim the viewfinder");
 const arrows=[["←","Aim left",-15,0],["↑","Aim up",0,-15],["↓","Aim down",0,15],["→","Aim right",15,0]].map(([icon,name,dx,dy])=>{
  const b=button(icon,()=>aim(dx,dy));b.setAttribute("aria-label",name);pan.append(b);return b;
 });
 const seeBack=button("View camera back",()=>{
  eyeView.hidden=true;backView.hidden=false;look.focus({preventScroll:true});
 });
 controls.append(zoomControls,pan,shutterButton,seeBack);
 eyeView.append(lens,sceneName,wildlifeHint,controls);finder.append(finderHead,backView,eyeView);document.body.append(finder);
 let aiming=null,shiftToPrint=false;
 zoom.addEventListener("input",()=>{
  if(!aiming)return;
  aiming.photo.zoom=bounded(Number(zoom.value),1,3,1);
  if(aiming.photo.zoom===1){aiming.photo.x=50;aiming.photo.y=50;}
  refreshFinder();
 });
 function aim(dx,dy){
  if(!aiming||aiming.photo.zoom<=1)return;
  const p=aiming.photo;
  p.x=bounded(p.x+dx,0,100,50);p.y=bounded(p.y+dy,0,100,50);
  refreshFinder();
 }
 function refreshFinder(){
  const p=aiming.photo;
  setFrame(sceneFrame,p);
  zoomText.value=p.zoom+"×";zoom.setAttribute("aria-valuetext",p.zoom+" times");
  arrows.forEach(b=>{b.disabled=p.zoom===1;});
  sceneName.textContent=p.caption+" · "+p.zoom+"×";
  const focused=window.TrailReality?.targetAt(stage,p.zoom,p.x,p.y);
  aiming.realTarget=focused;
  shutterButton.textContent=focused?"Press shutter · "+focused:"Press shutter";
  wildlifeHint.textContent=focused?"Wildlife in focus. Capture a credited real reference photograph of "+focused+".":"Zoom and centre a wildlife glint for a real reference photograph, or take a painted scene photo.";
  wildlifeHint.hidden=false;
 }
 function lookThrough(){
  if(!finder.open||!aiming)return;
  backView.hidden=true;eyeView.hidden=false;
  zoom.focus({preventScroll:true});
 }
 finder.addEventListener("close",()=>{
  if(finder.open)return;
  aiming=null;
  if(!shiftToPrint&&!finderOpener?.hidden)finderOpener?.focus({preventScroll:true});
  shiftToPrint=false;
 });
 let finderOpener;
 function snap(opener){
  const v=get(),path=file();
  if(!v.camera||!path||capture.hidden||finder.open||darkroom.open)return;
  const rendered=photoAsset(img.currentSrc||img.src);
  if(!img.complete||!img.naturalWidth||rendered!==path){stateText.textContent="Wait for the painting to finish loading, then try again.";return;}
  if(v.photos.length>=max){stateText.textContent="Your scrapbook is full. Remove a photo to make room.";return;}
  const dawn=where==="USA"?window.TrailHeronDawn?.photo?.():null;
  const dawnFile=photoAsset(dawn?.file||"");
  aiming={owner:slot(),photo:{file:dawnFile||path,caption:clean(dawnFile?dawn.caption:caption.textContent,100)||"Along the trail",alt:clean(dawnFile?dawn.alt:img.alt,165),region:where,zoom:1,x:50,y:50}};
  const subject=au&&!dawnFile?sampleSubject(stage,img,path):null;
  if(subject)aiming.photo.subject=subject;
  const land=dawnFile?[]:sampleLand(stage,img,path);if(land.length)aiming.photo.land=land;
  showSubject(sceneFrame,aiming.photo);
  wildlifeHint.textContent=!subject&&path===marineSubjects.whale.scene?"The humpback has passed. For a whale photo, lower the camera and return to Humpback Passage from Dolphin Run.":"";
  wildlifeHint.hidden=!wildlifeHint.textContent;
  finderPhoto.alt=aiming.photo.alt;finderPhoto.src=displayPhoto(aiming.photo.file);zoom.value="1";refreshFinder();
  backView.hidden=false;eyeView.hidden=true;finderOpener=opener;
  finder.showModal();look.focus({preventScroll:true});
 }
 function takeShot(){
  if(!finder.open||eyeView.hidden||!aiming||darkroom.open)return;
  const {photo,owner}=aiming;
  if(owner!==slot()){finder.close();stateText.textContent="Your explorer changed. Open the camera again.";return;}
  if(get().photos.length>=max){finder.close();stateText.textContent="Your scrapbook is full. Remove a photo to make room.";return;}
  if(aiming.realTarget){
   const target=aiming.realTarget;clickShutter();shiftToPrint=true;finder.close();
   window.TrailReality.open(target,finderOpener,{capture:true,country:au?"au":where==="USA"?"us":"uk"});return;
  }
  clickShutter();shiftToPrint=true;finder.close();showPrint(photo);
  if(!reduced()){
   const flash=el("div",null,"trail-camera-flash");flash.setAttribute("aria-hidden","true");darkroom.append(flash);
   const animation=flash.animate?.([{opacity:.64},{opacity:0}],{duration:340,easing:"ease-out"});
   animation?.finished?.catch(()=>{}).finally(()=>flash.remove());
   setTimeout(()=>flash.remove(),400);
  }
 }
 function tapeCorners(frame){
  const mount=el("div",null,"trail-camera-mount");frame.replaceWith(mount);mount.append(frame);
  for(const corner of ["tl","tr","bl","br"]){
   const tape=el("span",null,"trail-camera-tape tape-"+corner);tape.setAttribute("aria-hidden","true");mount.append(tape);
  }
  return mount;
 }
 function widthInPages(){return smallBook.matches?1:2;}
 function turn(direction){
  const step=widthInPages(),target=pageIndex+direction*step,at=chapterOrder.indexOf(chapter);
  if(chapterDivider){
   if(direction<0){chapter=chapterOrder[at-1];pageIndex=Math.max(0,chapterContent().total-1);}
   else pageIndex=0;
   chapterDivider=false;
  }else if(target<0){
   if(at===0)return;
   chapterDivider=true;
  }else if(target>=chapterContent().total){
   if(at===chapterOrder.length-1)return;
   chapter=chapterOrder[at+1];chapterDivider=true;pageIndex=0;
  }else pageIndex=target;
  const sound=q("regionalSound");
  if(!sound||sound.getAttribute("aria-pressed")==="true"){
   window.WildlifeCue?.playGear?.("book-paper",sound?true:undefined,true);
  }
  render();
  if(chapterDivider){const leaf=gallery.firstElementChild;if(leaf)window.TrailBookChapters?.animateDivider(leaf,direction);}
  if(!chapterDivider&&!reduced()){
   const leaf=gallery.children[direction>0?0:gallery.children.length-1]; 
   if(leaf?.animate){
    leaf.style.transformOrigin=direction>0?"right center":"left center";
    leafMotion=leaf.animate([
      {transform:"perspective(950px) rotateY("+(direction>0?54:-54)+"deg)",filter:"brightness(.72)"},
      {transform:"perspective(950px) rotateY(0deg)",filter:"brightness(1)"}
    ],{duration:440,easing:"cubic-bezier(.2,.58,.28,1)"});
   }
  }
  if(document.activeElement===next&&next.disabled)previous.focus({preventScroll:true});
  if(document.activeElement===previous&&previous.disabled)next.focus({preventScroll:true});
 }
 function render(returnIndex=-1){
  leafMotion?.cancel();
  const name=explorer(),{photos,post,cards,total}=chapterContent(),step=widthInPages(),photoCount=photos.length,offset=Number(!!post),postCount=offset+cards.length;
  const at=chapterOrder.indexOf(chapter);
  watchFilm.hidden=chapterDivider||!hasFilm(chapter);
  pageIndex=Math.max(0,Math.min(Math.floor(pageIndex/step)*step,Math.floor((total-1)/step)*step));
  title.textContent=name?name+"’s trail scrapbook":"Trail scrapbook";
  note.textContent=chapterNames.get(chapter)+" · "+(photoCount?photoCount+(photoCount===1?" photo":" photos"):(postCount?"No photos in this chapter yet":"No photos here yet. Use Take a photo on that trail."))+(postCount?" · "+postCount+(postCount===1?" postcard":" postcards"):"");
  if(chapterDivider){
   const leaf=window.TrailBookChapters?.divider(chapter)||el("p",chapterNames.get(chapter),"trail-camera-leaf");
   gallery.replaceChildren(leaf);note.textContent=chapterNames.get(chapter)+" · Chapter divider";
   spreadStatus.textContent="Chapter "+(at+1)+" of "+chapterOrder.length;
   previous.disabled=next.disabled=false;previous.textContent="‹ Previous page";next.textContent="Next page ›";
   return;
  }
  const end=Math.min(total,pageIndex+step);
  const range=end>pageIndex+1?(pageIndex+1)+"–"+end:String(end);
  const label=total?(end>pageIndex+1?"Pages ":"Page ")+range+" / "+total:"No pages yet";
  if(spreadStatus.textContent!==label)spreadStatus.textContent=label;
  previous.disabled=pageIndex===0&&at===0;next.disabled=end>=total&&at===chapterOrder.length-1;
  previous.textContent="‹ Previous page";next.textContent=end>=total&&at<chapterOrder.length-1?"Next chapter ›":"Next page ›";
  gallery.replaceChildren();
  for(let i=pageIndex;i<pageIndex+step;i++){
   const leaf=el("div",null,"trail-camera-leaf"),p=photos[i-offset];
   gallery.append(leaf);
   if(post&&i===0){leaf.classList.add("trail-airmail-leaf");leaf.append(airMailCard(post),el("span",String(i+1),"trail-camera-folio"));continue;}
   const card=cards[i-offset-photos.length];
   if(card){leaf.classList.add("trail-airmail-leaf");leaf.append(card.cacheReward?cacheRewardPostcard(card):kevinPostcard(card),el("span",String(i+1),"trail-camera-folio"));continue;}
   if(!p){leaf.append(el("p",total?"Room for another adventure.":"Memories from the trail","trail-camera-leaf-note"));continue;}
   const frame=el("figure",null,"trail-camera-frame"),photo=el("img"),words=photoCaption(p),remove=p.preview?null:button("Remove photo",()=>{
    if(remove.dataset.confirm!=="yes"){remove.dataset.confirm="yes";remove.textContent="Confirm remove";remove.setAttribute("aria-label","Confirm removal: "+cameraTitle(p)+", page "+(i+1));return;}
    if(p.realReference){if(window.TrailReality.remove(p.realRegion,p.id)){render(i);update();}return;}
    const now=get();const at=now.photos.findIndex(q=>q.id===p.id);if(at>=0){now.photos.splice(at,1);put(now);render(i);update();}
   });
   photo.src=displayPhoto(p.file);photo.alt=p.alt;photo.decoding="async";
   if(remove)remove.setAttribute("aria-label","Remove photo: "+cameraTitle(p)+", page "+(i+1));
   frame.append(framedImage(photo,p),words);
   if(p.moment==="otter")window.TrailLochOtter?.decoratePrint?.(frame.firstElementChild,p);
   tapeCorners(frame.firstElementChild);
   leaf.append(frame);if(remove)leaf.append(remove);leaf.append(el("span",String(i+1),"trail-camera-folio"));
   if(!p.realReference)window.MoonwaterPhotoMemory?.decorate({photo:p,frame,album:dialog,au});
  }
  if(returnIndex>=0){
   const removals=gallery.querySelectorAll("button");
   (removals[Math.min(Math.max(0,returnIndex-Math.max(offset,pageIndex)),removals.length-1)]||close).focus({preventScroll:true});
  }
 }
 smallBook.addEventListener("change",()=>{if(dialog.open)render();});
 dialog.addEventListener("keydown",e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.target.closest?.("select,input,textarea,[contenteditable]"))return;
  if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();turn(e.key==="ArrowLeft"?-1:1);}
 });
 dialog.addEventListener("close",()=>{leafMotion?.cancel();if(!focusReturn?.hidden)focusReturn?.focus({preventScroll:true});focusReturn=null;});
 const watch=new MutationObserver(update);
 watch.observe(img,{attributes:true,attributeFilter:["src"]});
 watch.observe(caption,{subtree:true,childList:true,characterData:true});
 const level=q("level");if(level)watch.observe(level,{attributes:true,attributeFilter:["hidden"]});
 window.addEventListener("storage",()=>{update();if(dialog.open)render();});
 document.addEventListener("trail-real-photo-saved",()=>{update();if(dialog.open)render();});
 document.addEventListener("moonrise-airmail-earned",()=>{update();if(dialog.open)render();});
 document.addEventListener("trail-kevin-postcard-earned",()=>{if(dialog.open)render();});
 document.addEventListener("click",()=>queueMicrotask(update),true);
 update();
 if(params.get("open-reference-album")==="1"&&chapterNames.has(params.get("reading-region")))queueMicrotask(()=>showBook(book,null,params.get("reading-region")));
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();
