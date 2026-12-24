/* Optional third-person illustrated woodland. Only reads a local explorer name; all mini-game saves are separate. */
(()=>{
"use strict";
const q=id=>document.getElementById(id),W=1672,H=941,SPEED=146;
const CHARACTERS=[
 {id:"pam",name:"Pam",subtitle:"The woodland shopkeeper",line:"I have a feeling a little wonder is waiting beyond the bridge."},
 {id:"hazel",name:"Hazel",subtitle:"The red squirrel",line:"Such lovely leaves! Let’s see what the path has tucked away."},
 {id:"clover",name:"Clover",subtitle:"The raccoon explorer",line:"I've brought my curiosity. The woodland is yours to explore."},
 {id:"bramble",name:"Captain Bramble",subtitle:"The barn owl balloon pilot",line:"A good adventure starts with a little walk. Ready, explorer?"}
];
// Ground coordinates are on the actual illustrated world, not real-world coordinates.
const MAP={
 spawn:[390,850],
 roads:[
  {points:[[485,900],[390,850],[297,780],[245,713],[270,655],[331,598],[400,551],[470,526],[516,503]],r:51},
  {points:[[470,526],[516,503],[576,483],[653,466],[733,451],[814,444],[878,449],[929,467]],r:20},
  {points:[[929,467],[980,491],[1040,536],[1135,562],[1250,578],[1370,564],[1470,542],[1550,500],[1612,445],[1590,392]],r:30},
  {points:[[929,467],[921,394],[958,344],[1025,303],[1120,269],[1210,253],[1290,250]],r:29},
  {points:[[400,551],[365,523],[339,500]],r:24},
  {points:[[1290,250],[1327,286],[1365,331],[1405,365]],r:21}
 ],
 clearings:[{x:1264,y:434,rx:228,ry:122},{x:1410,y:446,rx:112,ry:75}],
 landmarks:[{x:324,y:630,name:"Pam’s woodland cottage"},{x:726,y:458,name:"Lanternwood Footbridge"},{x:1280,y:437,name:"Moonheart Clearing"}],
 finds:[
  {id:"flower",x:330,y:605,name:"Gum Blossom Button",art:"trail-pam-gum-button.svg",detail:"Someone has stitched a tiny pink gum blossom into a wooden button. A woodland keepsake, waiting to be remembered."},
  {id:"owl",x:766,y:449,name:"Woodland Owl Token",art:"trail-pam-owl-bead.svg",detail:"The little owl looks as if it has been carved from an old fallen branch. It makes you smile."},
  {id:"spiral",x:1169,y:447,name:"Moonlit Spiral",art:"trail-pam-ammonite.svg",detail:"A golden spiral catches the soft moonlight against the moss. It is a pretend natural treasure, not a real fossil to collect."}
 ],
 cache:{id:"cache",x:1405,y:365,name:"Moonheart Keepsake Cache",art:"trail-first-cache-open.webp",detail:"A little tin beneath the ancient roots holds its own logbook. Leave a signature for this special woodland walk."},
 bench:{id:"bench",x:1470,y:485,name:"The quiet woodland seat",detail:"The fireflies drift between the gum trees and the stream speaks softly. Sit a while. There is nothing you need to do."}
};
// A character-specific home is an optional scene, independent of the three trail finds.
const DOOR={id:"home-door",x:339,y:500,hit:[265,340,413,545]};
const SIDE_DOOR={id:"side-door",x:1590,y:392,hit:[1508,312,1672,472]};
const HOMES={
 pam:{seatPose:[1259,629,330],seatedArt:"wander-seated-pam-v2.webp",standingSize:270,title:"Pam’s Woodland Cottage",outside:"Pam’s woodland cottage",meal:"a little sandwich and wattle-blossom tea",gift:"Wattle Heart",giftDetail:"A tiny linen heart, hand-sewn with golden wattle blossoms and gum leaves. A reminder that a little rest can be a wonder too."},
 hazel:{seatPose:[1250,654,226],title:"Hazel’s Treetop Hideaway",outside:"Hazel’s treehouse",meal:"a little nut-and-berry cake and warm herbal tea",gift:"Hazel’s Brass Acorn",giftDetail:"A tiny hand-crafted brass acorn, a home keepsake from Hazel’s cosy treehouse and a reminder to find joy in the little things."},
 clover:{seatPose:[1230,654,226],title:"Clover’s Riverside Cabin",outside:"Clover’s riverside cabin",meal:"a little berry pie and a mug of warm tea",gift:"Clover’s River Stone Pendant",giftDetail:"A smooth little river stone wrapped in fine wire by hand, a keepsake from Clover’s riverside cabin and a reminder to enjoy life at the river’s gentle pace."},
 bramble:{seatPose:[1250,654,226],title:"Captain Bramble’s Moonlit Roost",outside:"Captain Bramble’s moonlit roost",meal:"a little scone and a warm cup of berry tea",gift:"Bramble’s Moon Compass",giftDetail:"A tiny handmade brass crescent moon compass charm from Captain Bramble’s peaceful roost, for dreamers who love the night sky."}
};
const ROOM={
 spawn:[224,650],
 floor:[[30,610],[113,570],[330,570],[360,592],[600,575],[795,550],[1178,555],[1178,717],[1648,717],[1648,915],[24,915]],
 exit:{id:"home-exit",x:224,y:584,name:"The door to the woodland",hit:[100,150,345,640]},
 seat:{id:"home-seat",x:1267,y:735,name:"The little dining table",artX:1259,artY:629,hit:[1150,395,1648,735]},
 gift:{id:"home-gift",x:500,y:606,name:"A little handmade keepsake",artX:484,artY:522,artH:64,hit:[350,430,610,620]}
};
// Distinct character maps and rooms are separately described against their artwork.
const UNIQUE=window.WoodlandUniqueWorlds||{};
const mapFor=id=>UNIQUE[id]?.map||MAP;
const roomFor=id=>UNIQUE[id]?.room||ROOM;
const doorFor=id=>UNIQUE[id]?.door||DOOR;
const sideDoorFor=id=>UNIQUE[id]?.sideDoor||SIDE_DOOR;
const homeFor=id=>({...HOMES[id],...(UNIQUE[id]?.home||{})});
const SIDES={
 pam:{title:"Pam’s Golden Wattle Garden",short:"Wattle garden",find:"Golden Wattle Medallion Memory",marker:[869,220],copy:"A hand-carved wattle medallion glows above a tiny garden table. Golden flowers brighten the surrounding trees. Take a little moment to appreciate their beauty."},
 hazel:{title:"Hazel’s Treetop Trail",short:"Treetop trail",find:"Hazel’s Golden Acorn Memory",marker:[860,312],copy:"A little carved golden acorn rests on the far rail of the treehouse platform. Up among the branches, you find a quiet little corner where the forest opens into the night sky."},
 clover:{title:"Clover’s Hidden Riverside Nook",short:"Riverside nook",find:"River-glass Memory",marker:[835,284],copy:"A little blue river-glass stone glimmers on a rock beside the flowing water. Pause in this sheltered nook and remember its quiet beauty."},
 bramble:{title:"Captain Bramble’s Moonlit Lookout",short:"Moonlit lookout",find:"Golden Feather Memory",marker:[935,260],copy:"A little golden feather rests by the telescope. The stars look close enough to touch from this moonlit perch. Take a gentle memory of the night sky with you."}
};
const ABILITIES=window.WoodlandAbilities||{};
const abilityFor=id=>ABILITIES[id];
const DISPLAY={
 pam:[[484,522,64],[662,516,75],[1095,292,64]],
 hazel:[[967,377,65],[855,380,83],[1050,381,78]],
 clover:[[1195,379,62],[1090,385,82],[1260,385,78]],
 bramble:[[1141,474,60],[1068,477,73],[1213,477,70]]
};
const DISPLAY_NAMES={pam:"Little wattle birdhouse",hazel:"Acorn-shaped pottery jar",clover:"River shell on a wooden stand",bramble:"Little constellation plaque"};
const SIDE={spawn:[835,850],floor:[[650,915],[1000,915],[1120,810],[1250,700],[1250,535],[970,430],[680,430],[450,535],[450,700],[580,810]],exit:{id:"side-exit",name:"Path back to the woodland",x:835,y:865},find:{id:"side-find",name:"A quiet hidden wonder",x:835,y:455}};
function insidePolygon(x,y,poly){let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [xi,yi]=poly[i],[xj,yj]=poly[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)hit=!hit}return hit}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
function segmentDistance(x,y,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],u=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(x-a[0]-dx*u,y-a[1]-dy*u)}
function walkable(x,y,map=MAP){
 if(x<12||y<12||x>W-12||y>H-12)return false;
 if((map.holes||[]).some(poly=>insidePolygon(x,y,poly)))return false;
 if(map.floor&&insidePolygon(x,y,map.floor))return true;
 if((map.polygons||[]).some(poly=>insidePolygon(x,y,poly)))return true;
 if((map.clearings||[]).some(c=>((x-c.x)/c.rx)**2+((y-c.y)/c.ry)**2<=1))return true;
 return (map.roads||[]).some(r=>r.points.some((b,i)=>i>0&&segmentDistance(x,y,r.points[i-1],b)<=r.r));
}
const step=12,cols=Math.floor(W/step)+1,rows=Math.floor(H/step)+1;
const grids=new Map();
function gridFor(map){if(!grids.has(map))grids.set(map,Array.from({length:rows*cols},(_,i)=>walkable(i%cols*step,Math.floor(i/cols)*step,map)));return grids.get(map)}
function pointFor(id){return {x:id%cols*step,y:Math.floor(id/cols)*step}}
function lineSafe(a,b,map=MAP){const d=dist(a,b),n=Math.max(1,Math.ceil(d/0.75));for(let i=0;i<=n;i++){const t=i/n;if(!walkable(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,map))return false}return true}
function snap(x,y,limit=64,connect=false,map=MAP){
 const grid=gridFor(map);
 let best=-1,d=Infinity;const cx=Math.round(x/step),cy=Math.round(y/step),span=Math.ceil(limit/step);
 for(let yy=Math.max(0,cy-span);yy<=Math.min(rows-1,cy+span);yy++)for(let xx=Math.max(0,cx-span);xx<=Math.min(cols-1,cx+span);xx++){
  const id=yy*cols+xx;if(!grid[id])continue;const dist=Math.hypot(xx*step-x,yy*step-y);if(dist<d&&dist<=limit&&(!connect||lineSafe({x,y},{x:xx*step,y:yy*step},map))){best=id;d=dist}
 }return best;
}
function route(from,to,map=MAP){
 const grid=gridFor(map);
 const start=snap(from.x,from.y,35,true,map),end=snap(to.x,to.y,60,false,map);if(start<0||end<0)return [];
 const prev=new Int32Array(grid.length).fill(-1),queue=[start];prev[start]=start;
 for(let at=0;at<queue.length;at++){
  const n=queue[at];if(n===end)break;const x=n%cols,y=Math.floor(n/cols);
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
   const nx=x+dx,ny=y+dy;if(nx<0||nx>=cols||ny<0||ny>=rows)continue;
   const k=ny*cols+nx;if(!grid[k]||prev[k]!==-1)continue;
   if(dx&&dy&&(!grid[y*cols+nx]||!grid[ny*cols+x]))continue;
   if(!lineSafe(pointFor(n),pointFor(k),map))continue;
   prev[k]=n;queue.push(k)
  }
 }
 if(prev[end]===-1)return [];
 let list=[];for(let n=end;n!==start;n=prev[n])list.unshift(pointFor(n));
 list.unshift(pointFor(start));
 // Coalesce straight grid segments, and use the exact clicked endpoint only if safely on the path.
 // Keep the short checked grid segments so curved boundaries are never skipped.
 if(walkable(to.x,to.y,map)&&dist(pointFor(end),to)<=step*1.5&&lineSafe(pointFor(end),to,map))list.push(to);
 return list;
}
// Also used by the geometry unit test without a DOM or saved data.
window.WoodlandGeometry=Object.freeze({map:MAP,room:ROOM,door:DOOR,homes:HOMES,side:SIDE,sideDoor:SIDE_DOOR,sides:SIDES,mapFor,roomFor,doorFor,sideDoorFor,homeFor,abilityFor,walkable,route});
if(typeof document==="undefined")return;
const load=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch{return null}};
const owner=()=>String(load("dolphintouch-little-wonders-expedition")?.player||"").trim().replace(/\s+/g," ").slice(0,40).toLowerCase();
const slot="dolphintouch-woodland-wander-v1:"+encodeURIComponent(owner()),raw=load(slot)||{};
const ids=new Set(MAP.finds.map(f=>f.id)),validCharacter=id=>CHARACTERS.some(c=>c.id===id);
const characterIds=CHARACTERS.map(c=>c.id),flags=key=>Object.fromEntries(CHARACTERS.map(c=>[c.id,raw[key]?.[c.id]===true]));
const initialCharacter=validCharacter(raw.character)?raw.character:"pam";
const zoneFor=z=>z==="home"?"home":z==="side"?"side":z==="ability"?"ability":"outdoor";
const mapIn=(id,zone)=>zone==="home"?roomFor(id):zone==="side"?SIDE:zone==="ability"&&abilityFor(id)?abilityFor(id).map:mapFor(id);
function positionFor(id,p,legacy=false){
 const zone=p?.zone==="ability"&&!abilityFor(id)?"outdoor":zoneFor(p?.zone),map=mapIn(id,zone);
 // Old shared-world coordinates only belong to Pam. Secret side scenes have not moved.
 const canReuse=(!legacy||id==="pam"||zone==="side")&&Number.isFinite(p?.x)&&Number.isFinite(p?.y)&&walkable(p.x,p.y,map);
 return {zone,x:canReuse?p.x:map.spawn[0],y:canReuse?p.y:map.spawn[1]};
}
const localProgress=Object.fromEntries(characterIds.filter(c=>c!=="pam").map(id=>{
 const data=raw.worldProgress?.[id]||{},valid=new Set(mapFor(id).finds.map(f=>f.id));
 return [id,{finds:[...new Set(Array.isArray(data.finds)?data.finds.filter(f=>valid.has(f)):[])],signed:data.signed===true,signedAt:Number.isFinite(data.signedAt)?data.signedAt:0}];
}));
const positions=Object.fromEntries(characterIds.map(id=>[id,raw.worldVersion===2&&raw.positions?.[id]?positionFor(id,raw.positions[id]):id===initialCharacter?positionFor(id,raw,raw.worldVersion!==2):positionFor(id,null)]));
const initial=raw.worldVersion===2?positionFor(initialCharacter,raw):positions[initialCharacter];
const pairFlags=key=>Object.fromEntries(characterIds.map(id=>[id,Object.fromEntries(characterIds.filter(host=>host!==id).map(host=>[host,raw[key]?.[id]?.[host]===true]))]));
const displays=Object.fromEntries(characterIds.map(id=>[id,{home:raw.displays?.[id]?.home===true,ability:raw.displays?.[id]?.ability===true,friend:characterIds.includes(raw.displays?.[id]?.friend)&&raw.displays?.[id]?.friend!==id?raw.displays[id].friend:null}]));
const state={worldVersion:2,abilityFinds:flags("abilityFinds"),friendTea:pairFlags("friendTea"),friendClues:pairFlags("friendClues"),friendGifts:pairFlags("friendGifts"),displays,character:initialCharacter,x:initial.x,y:initial.y,zone:initial.zone,finds:[...new Set(Array.isArray(raw.finds)?raw.finds.filter(f=>ids.has(f)):[])],signed:raw.signed===true,signedAt:Number.isFinite(raw.signedAt)?raw.signedAt:0,homeRested:flags("homeRested"),homeGifts:flags("homeGifts"),sideFinds:flags("sideFinds"),worldProgress:localProgress,positions};
let visitHost=null,visitOrigin=null;
const worldId=()=>visitHost||state.character,visiting=()=>!!visitHost;
const inHome=()=>state.zone==="home",inSide=()=>state.zone==="side",inAbility=()=>state.zone==="ability",indoors=()=>inHome()||inSide()||inAbility();
const ability=()=>abilityFor(state.character),abilityEntry=()=>ability()?.entry;
const charBy=id=>CHARACTERS.find(c=>c.id===id)||CHARACTERS[0];
const hostName=()=>charBy(worldId()).name;
const guestApproach={pam:[1090,778],hazel:[590,740],clover:[560,716],bramble:[750,835]};
const visitTeaSpot=()=>({...roomMap().seat,x:guestApproach[worldId()][0],y:guestApproach[worldId()][1],id:"visit-tea",name:"Tea with "+hostName()});
const pair=(key)=>state[key][state.character][visitHost];
const setPair=(key)=>{state[key][state.character][visitHost]=true;dirty=true;preserve()};
const finishedFriends=id=>Object.values(state.friendGifts[id]).filter(Boolean).length;
const outsideMap=()=>mapFor(worldId()),roomMap=()=>roomFor(worldId()),door=()=>doorFor(worldId()),sideDoor=()=>sideDoorFor(worldId());
const world=()=>mapIn(worldId(),state.zone),home=()=>homeFor(worldId()),side=()=>SIDES[state.character],progress=()=>state.character==="pam"?state:state.worldProgress[state.character];
const worldName=()=>outsideMap().title||"Lanternwood";
const storePosition=()=>{if(visiting())return;state.positions[state.character]={zone:state.zone,x:state.x,y:state.y}};
let saved=!!raw.character,playing=false,selected=state.character,dirty=false,lastSave=0;
function preserve(){storePosition();try{localStorage.setItem(slot,JSON.stringify(visiting()?{...state,...visitOrigin}:state));saved=true;dirty=false}catch{q("notice").textContent="Your browser couldn't save this mini-game visit. Your main game is untouched."}}
function character(){return CHARACTERS.find(c=>c.id===state.character)||CHARACTERS[0]}
const background=new Image();background.src="wander-woodland.svg";
// New home art is loaded only for the selected character and reused for later visits.
const homeArt={},outdoorArt={},seatedArt={},giftArt={},sideArt={},abilityArt={},displayArt={};
const imageFor=(cache,id,url)=>{if(!cache[id]){const im=new Image();im.src=url;cache[id]=im}return cache[id]};
const homeImage=()=>imageFor(homeArt,worldId(),UNIQUE[worldId()]?.roomArt||"wander-home-"+worldId()+".webp");
const outdoorImage=()=>worldId()==="pam"?background:imageFor(outdoorArt,worldId(),UNIQUE[worldId()]?.worldArt||"wander-"+worldId()+"-exterior.webp");
const seatedImage=(id=state.character)=>imageFor(seatedArt,id,homeFor(id).seatedArt||"wander-seated-"+id+".webp");
const giftImage=(id=worldId())=>imageFor(giftArt,id,"wander-gift-"+id+".webp");
const abilityImage=()=>imageFor(abilityArt,state.character,ability().art);
const decorationImage=(id,type)=>imageFor(displayArt,id+":"+type,"friendship-"+type+"-"+id+".webp");
const sideImage=()=>imageFor(sideArt,state.character,"wander-explore-"+state.character+".webp");
const sheets=Object.fromEntries(CHARACTERS.map(c=>{const im=new Image();im.src="wander-"+c.id+".svg";return [c.id,im]}));
const itemArt=Object.fromEntries([...MAP.finds,...Object.values(UNIQUE).flatMap(c=>c.map.finds||[])].filter(f=>f.art).map(f=>{const im=new Image();im.src=f.art;return [f.id,im]}));
const canvas=q("world"),ctx=canvas.getContext("2d"),reduced=matchMedia("(prefers-reduced-motion: reduce)");
let frame=0,previous=0,walkPhase=0,direction="down",camera={x:0,y:0,w:W,h:H},path=[],keys=new Set(),touch=new Set(),near=null,seated=false;
const held=()=>q("detail").open||q("mapDialog").open||document.hidden;
const notice=(copy)=>{q("notice").textContent=copy||""};
function refreshCards(){
 q("characters").replaceChildren();
 for(const c of CHARACTERS){
  const b=document.createElement("button"),sprite=document.createElement("span"),name=document.createElement("strong"),small=document.createElement("small");
  b.className="character";b.type="button";b.setAttribute("aria-pressed",String(c.id===selected));sprite.className="sprite";sprite.style.backgroundImage="url(wander-"+c.id+".svg)";name.textContent=c.name;small.textContent=c.subtitle;b.append(sprite,name,small);b.onclick=()=>{selected=c.id;refreshCards();q("characters").querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});};q("characters").append(b);
 }
 q("start").textContent=saved?"Continue as "+CHARACTERS.find(c=>c.id===selected).name:"Start as "+CHARACTERS.find(c=>c.id===selected).name;
 const total=Object.values(state.worldProgress).reduce((n,p)=>n+p.finds.length,0);
 q("saveNote").textContent=(state.signed?"Your original Lanternwood cache is signed. You can keep wandering.":saved?state.finds.length+" of 3 original keepsakes found. Your original woodland progress is safe.":"Your four friends are ready to explore.")+(total?" "+total+" of 9 new regional trail keepsakes saved.":"")+(Object.values(state.homeGifts).some(Boolean)?" "+Object.values(state.homeGifts).filter(Boolean).length+" of four special home keepsakes saved.":"");
}
function begin(){
 if(selected!==state.character){storePosition();const p=positionFor(selected,state.positions[selected]);state.zone=p.zone;state.x=p.x;state.y=p.y}
 state.character=selected;seated=false;outdoorImage();homeImage();seatedImage();giftImage();sideImage();playing=true;dirty=true;preserve();q("choose").hidden=true;q("play").hidden=false;q("who").textContent="Exploring as "+character().name;notice(inHome()?"Welcome back to "+home().title+".":inSide()?"Welcome back to "+side().title+".":inAbility()?"Welcome back to "+ability().title+".":character().line);lastNear=null;path=[];keys.clear();touch.clear();resetCamera();resize();updateStatus();canvas.focus({preventScroll:true});if(!frame){previous=0;frame=requestAnimationFrame(loop)}
}
function selection(){if(visiting())endVisit(false);playing=false;seated=false;path=[];keys.clear();touch.clear();preserve();cancelAnimationFrame(frame);frame=0;pauseMusic();selected=state.character;q("play").hidden=true;q("choose").hidden=false;refreshCards();}
q("start").onclick=begin;q("change").onclick=selection;
function resize(){
 if(!playing)return;const r=canvas.getBoundingClientRect(),pixel=Math.min(2,devicePixelRatio||1);
 const w=Math.max(1,Math.round(r.width*pixel)),h=Math.max(1,Math.round(r.height*pixel));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;resetCamera()}
}
if(typeof ResizeObserver==="function")new ResizeObserver(resize).observe(canvas);window.addEventListener("resize",resize);
function resetCamera(){if(indoors()){camera={x:0,y:0,w:W,h:H};return}const aspect=canvas.width/Math.max(1,canvas.height)||1.6;let vw=Math.min(W,Math.max(780,Math.min(1120,980*aspect/1.6))),vh=vw/aspect;if(vh>H){vh=H;vw=H*aspect}camera={x:clamp(state.x-vw/2,0,Math.max(0,W-vw)),y:clamp(state.y-vh*.57,0,Math.max(0,H-vh)),w:vw,h:vh}}
function cameraFollow(dt){
 if(indoors())return;
 const targetX=clamp(state.x-camera.w/2,0,Math.max(0,W-camera.w)),targetY=clamp(state.y-camera.h*.58,0,Math.max(0,H-camera.h));
 const a=reduced.matches?1:Math.min(1,dt*5);camera.x+=(targetX-camera.x)*a;camera.y+=(targetY-camera.y)*a;
}
const controls={ArrowLeft:"left",a:"left",ArrowRight:"right",d:"right",ArrowUp:"up",w:"up",ArrowDown:"down",s:"down"};
window.addEventListener("keydown",e=>{
 if(!playing||held()||e.altKey||e.metaKey||e.ctrlKey||/INPUT|SELECT|TEXTAREA|BUTTON/.test(e.target.tagName))return;
 const k=e.key.length===1?e.key.toLowerCase():e.key,d=controls[k];
 if(d){e.preventDefault();keys.add(d);path=[]}
 else if(k==="e"||k===" "){e.preventDefault();if(!e.repeat)inspect()}
});
window.addEventListener("keyup",e=>keys.delete(controls[e.key.length===1?e.key.toLowerCase():e.key]));
for(const b of document.querySelectorAll("[data-dir]")){
 const dir=b.dataset.dir;b.addEventListener("pointerdown",e=>{e.preventDefault();b.setPointerCapture?.(e.pointerId);touch.add(dir);path=[];b.setAttribute("aria-pressed","true")});
 const end=()=>{touch.delete(dir);b.setAttribute("aria-pressed","false")};
 for(const ev of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(ev,end);
 b.addEventListener("click",e=>{if(e.detail===0){moveStep(dir,.17);updateStatus();preserve()}});
}
window.addEventListener("blur",()=>{keys.clear();touch.clear();if(playing)preserve()});
function sceneTransform(){if(!indoors())return {sx:canvas.width/camera.w,sy:canvas.height/camera.h,ox:0,oy:0};const scale=Math.min(canvas.width/W,canvas.height/H);return {sx:scale,sy:scale,ox:(canvas.width-W*scale)/2,oy:(canvas.height-H*scale)/2}}
function stroll(target){
 if(seated)stand();
 path=route(state,target,world());
 if(!path.length){notice(inHome()?"Walk along the open floor, around the furniture.":(inSide()||inAbility())?"Stay within the safe trail or clearing.":"Stay on the woodland path. Stay within the visible safe trail.");return false}
 notice(inHome()?"Strolling around the room.":inSide()?"Strolling through "+side().short.toLowerCase()+".":inAbility()?"Exploring "+ability().title+".":"Strolling along the path.");return true;
}
function isHit(p,t,defaultRadius=68){
 if(t.hit){const [l,top,r,bottom]=t.hit;return p.x>=l&&p.x<=r&&p.y>=top&&p.y<=bottom}
 return Math.hypot(p.x-(t.artX??t.x),p.y-(t.artY??t.y))<=(t.hitRadius||defaultRadius);
}
function approach(t,action,r=85){if(dist(state,t)<=r){if(seated)stand();action?.()}else stroll(t)}
canvas.addEventListener("pointerdown",e=>{
 if(!playing||held())return;const r=canvas.getBoundingClientRect(),t=sceneTransform();
 const target={x:camera.x+((e.clientX-r.left)/r.width*canvas.width-t.ox)/t.sx,y:camera.y+((e.clientY-r.top)/r.height*canvas.height-t.oy)/t.sy};
 if(inAbility()){
  const m=ability().map;
  if(isHit(target,m.exit,95))approach(m.exit,leaveAbility,95);
  else if(isHit(target,m.find,100))approach(m.find,abilityFind,98);
  else stroll(target);
 }else if(inHome()){
  const room=roomMap();
  if(visiting()){
   if(isHit(target,room.exit,95))approach(room.exit,leaveHome,85);
   else if(isHit(target,room.seat,100))approach(visitTeaSpot(),visitTea,85);
   else stroll(target);
   canvas.focus({preventScroll:true});return;
  }
  if(isHit(target,room.exit,95))approach(room.exit,leaveHome,85);
  else if(state.homeRested[state.character]&&isHit(target,room.gift,80))approach(room.gift,homeGift,105);
  else if(isHit(target,room.seat,95)){if(!seated)approach(room.seat,sit,100)}
  else stroll(target)
 }else if(inSide()){
  if(target.y>810&&Math.abs(target.x-SIDE.exit.x)<160){if(dist(state,SIDE.exit)<=90)leaveSide();else stroll(SIDE.exit)}
  else if((target.y<590&&target.y>320&&Math.abs(target.x-SIDE.find.x)<210)||Math.hypot(target.x-side().marker[0],target.y-side().marker[1])<110){if(dist(state,SIDE.find)<=100)sideFind();else stroll(SIDE.find)}
  else stroll(target)
 }else{
  const map=outsideMap(),d=door(),sd=sideDoor(),found=progress().finds;
  if(visiting()){
   if(isHit(target,d,95))approach(d,enterHome,80);
   else if(isHit(target,map.bench,90))approach(map.bench,visitMemory,85);
   else stroll(target);
   canvas.focus({preventScroll:true});return;
  }
  if(abilityEntry()&&isHit(target,abilityEntry(),45)){approach(abilityEntry(),enterAbility,78);canvas.focus({preventScroll:true});return;}
  const other=[...map.finds.filter(f=>!found.includes(f.id)),map.cache,map.bench].filter(Boolean).find(f=>isHit(target,f,55));
  if(isHit(target,sd,83))approach(sd,enterSide,72);
  else if(isHit(target,d,90))approach(d,enterHome,72);
  else if(other){if(dist(state,other)<=72){near=other;inspect()}else stroll(other)}
  else stroll(target);
 }
 canvas.focus({preventScroll:true});
});
function enterHome(){
 if(indoors()||held()||!walkable(state.x,state.y,outsideMap())||dist(state,door())>88)return;
 state.zone="home";state.x=roomMap().spawn[0];state.y=roomMap().spawn[1];seated=false;path=[];keys.clear();touch.clear();lastNear=null;direction="down";homeImage();giftImage();
 dirty=true;preserve();resetCamera();updateStatus();notice(visiting()?"Welcome! "+hostName()+" is waiting for you at the table.":"Welcome to "+home().title+". Walk over to the table when you feel like tea.");canvas.focus({preventScroll:true});
}
function leaveHome(){
 if(!inHome()||held()||dist(state,roomMap().exit)>100)return;
 state.zone="outdoor";state.x=door().x;state.y=door().y;seated=false;path=[];keys.clear();touch.clear();lastNear=null;direction="down";
 dirty=true;preserve();resetCamera();updateStatus();notice(visiting()?"Back outside "+hostName()+"’s home.":"Back on your trail.");canvas.focus({preventScroll:true});
}
function sit(){
 if(visiting()){visitTea();return;}
 if(!inHome()||held()||dist(state,roomMap().seat)>105)return;
 state.x=roomMap().seat.x;state.y=roomMap().seat.y;seated=true;path=[];keys.clear();touch.clear();lastNear=null;state.homeRested[state.character]=true;dirty=true;preserve();seatedImage();
 updateStatus();notice(character().name+" pauses for "+home().meal+". Enjoy a peaceful moment. A little handmade keepsake has caught your eye.");canvas.focus({preventScroll:true});
}
function stand(){if(!seated)return;seated=false;lastNear=null;updateStatus();notice("Whenever you’re ready, there’s more to explore.");}
function homeGift(){
 if(visiting()||!inHome()||held()||!state.homeRested[state.character]||dist(state,roomMap().gift)>110)return;
 const h=home(),id=state.character,g=state.homeGifts[id];
 details(h.gift,g?"✓ This special handmade keepsake is already yours. "+h.giftDetail:h.giftDetail,"wander-gift-"+id+".webp",g?null:{label:"Keep this special memory",run:()=>{
 if(!state.homeGifts[id]){state.homeGifts[id]=true;dirty=true;preserve()}
 q("detail").close();lastNear=null;updateStatus();notice(h.gift+" saved with your Woodland Wander home keepsakes. Your three trail finds are unchanged.");canvas.focus({preventScroll:true});
 }});
}
function enterSide(){
 if(indoors()||held()||dist(state,sideDoor())>88)return;
 state.zone="side";state.x=SIDE.spawn[0];state.y=SIDE.spawn[1];seated=false;path=[];keys.clear();touch.clear();lastNear=null;direction="up";sideImage();
 dirty=true;preserve();resetCamera();updateStatus();notice("Welcome to "+side().title+". Look for a little wonder along the path.");canvas.focus({preventScroll:true});
}
function leaveSide(){
 if(!inSide()||held()||dist(state,SIDE.exit)>105)return;
 state.zone="outdoor";state.x=sideDoor().x;state.y=sideDoor().y;path=[];keys.clear();touch.clear();lastNear=null;direction="down";
 dirty=true;preserve();resetCamera();updateStatus();notice("Back on your trail.");canvas.focus({preventScroll:true});
}
function sideFind(){
 if(!inSide()||held()||dist(state,SIDE.find)>110)return;
 const info=side(),id=state.character,found=state.sideFinds[id];
 details(info.find,found?"✓ This little memory is already recorded. "+info.copy:info.copy,"wander-explore-"+id+".webp",found?null:{label:"Remember this little wonder",run:()=>{
 if(!state.sideFinds[id]){state.sideFinds[id]=true;dirty=true;preserve()}
 q("detail").close();lastNear=null;updateStatus();notice(info.find+" recorded in your Woodland Wander memories.");canvas.focus({preventScroll:true});
 }});
}
q("sideAction").onclick=()=>{
 if(held()||inHome()||inAbility()||visiting())return;
 if(inSide()){if(dist(state,SIDE.exit)<=90)leaveSide();else{stroll(SIDE.exit);notice("Walking back to the woodland path. Choose ‘Back to woodland’ when you arrive.")}}
 else if(dist(state,sideDoor())<=72)enterSide();else{stroll(sideDoor());notice("Walking towards "+side().short.toLowerCase()+". Choose ‘Explore’ at the fork.")}
 canvas.focus({preventScroll:true});
};
q("homeAction").onclick=()=>{
 if(held()||inSide()||inAbility())return;
 if(inHome()){if(dist(state,roomMap().exit)<=85)leaveHome();else{stroll(roomMap().exit);notice("Walking towards the door. Choose ‘Back to woodland’ when you arrive.")}}
 else if(dist(state,door())<=72)enterHome();else {stroll(door());notice("Walking towards "+home().outside+". Choose ‘Enter home’ at the door.")}
 canvas.focus({preventScroll:true});
};
// The new optional adventures share the same saved explorer record, never alter main trail finds.
function transition(zone,x,y,copy){
 state.zone=zone;state.x=x;state.y=y;seated=false;path=[];keys.clear();touch.clear();lastNear=null;direction="down";
 dirty=true;preserve();resetCamera();updateStatus();notice(copy);canvas.focus({preventScroll:true});
}
function enterAbility(){
 if(visiting()||indoors()||held()||!abilityEntry()||dist(state,abilityEntry())>90)return;
 const a=ability();abilityImage();transition("ability",...a.map.spawn,a.intro);
}
function leaveAbility(){
 if(!inAbility()||held()||dist(state,ability().map.exit)>110)return;
 const e=abilityEntry();transition("outdoor",e.x,e.y,"You’re back on your own trail.");
}
function abilityFind(){
 if(!inAbility()||held()||dist(state,ability().map.find)>110)return;
 const id=state.character,a=ability(),found=state.abilityFinds[id];
 details(a.map.find.name,(found?"✓ Already discovered. ":"")+a.detail+(found?"":" A handmade "+DISPLAY_NAMES[id].toLowerCase()+" is yours to display at home."),a.art,found?null:{label:"Remember this wonder",run:()=>{
  state.abilityFinds[id]=true;dirty=true;preserve();q("detail").close();lastNear=null;updateStatus();notice("New keepsake earned! Visit your home to display it.");
 }});
}
q("abilityAction").onclick=()=>{
 if(held()||visiting()||!ability()||inHome()||inSide())return;
 if(inAbility()){const e=ability().map.exit;if(dist(state,e)<=100)leaveAbility();else{stroll(e);notice("Walk to the entrance and choose Return to trail.");}}
 else if(dist(state,abilityEntry())<=78)enterAbility();else{stroll(abilityEntry());notice("Follow the path to the place where "+character().name+" can use their special talent.");}
 canvas.focus({preventScroll:true});
};
function drawDecorations(){
 const id=worldId(),d=state.displays[id],slots=DISPLAY[id];
 const choices=[d.home&&state.homeGifts[id]?["gift",id]:null,d.ability&&state.abilityFinds[id]?["display",id]:null,d.friend&&state.friendGifts[id][d.friend]?["gift",d.friend]:null];
 choices.forEach((entry,i)=>{
  if(!entry)return;const im=decorationImage(entry[1],entry[0]),[x,y,h]=slots[i];if(!im.complete||!im.naturalWidth)return;
  const w=h*im.naturalWidth/im.naturalHeight;
  ctx.save();ctx.globalAlpha=.26;ctx.fillStyle="#241510";ctx.beginPath();ctx.ellipse(x,y,w*.48,5,0,0,Math.PI*2);ctx.fill();ctx.restore();
  ctx.drawImage(im,x-w/2,y-h,w,h);
 });
}
function optionCard(body,title,copy,art,label,action){
 const card=document.createElement("section");card.className="friend-card";
 if(art){const img=document.createElement("img");img.src=art;img.alt=title;card.append(img)}
 const content=document.createElement("div"),heading=document.createElement("h3"),p=document.createElement("p"),button=document.createElement("button");
 heading.textContent=title;p.textContent=copy;button.type="button";button.textContent=label;button.onclick=action;content.append(heading,p,button);card.append(content);body.append(card);
}
function openDecorate(){
 if(!inHome()||visiting()||held())return;
 details("Make your home your own","Choose which of your collected treasures to display on the furniture. Nothing is lost when you put it away.",null,null);
 const body=q("detailBody"),id=state.character,d=state.displays[id],toggle=(key,value)=>{d[key]=value;dirty=true;preserve();q("detail").close();lastNear=null;updateStatus();openDecorate()};
 if(state.homeGifts[id])optionCard(body,home().gift,"Your handmade home keepsake.","friendship-gift-"+id+".webp",d.home?"Put away":"Display in the room",()=>toggle("home",!d.home));
 else optionCard(body,"Your home keepsake","Have tea and find your home’s little gift first.",null,"Back to home",()=>q("detail").close());
 if(state.abilityFinds[id])optionCard(body,DISPLAY_NAMES[id],"A personal treasure from your special adventure.","friendship-display-"+id+".webp",d.ability?"Put away":"Display in the room",()=>toggle("ability",!d.ability));
 else optionCard(body,"Special adventure treasure","Discover your special talent on your own outdoor trail.",null,"Back to home",()=>q("detail").close());
 for(const host of characterIds.filter(c=>state.friendGifts[id][c]))optionCard(body,homeFor(host).gift,"A gift from "+charBy(host).name+". Choose one friendship gift for the third display spot.","friendship-gift-"+host+".webp",d.friend===host?"Put away":"Display friendship gift",()=>toggle("friend",d.friend===host?null:host));
 if(!finishedFriends(id))optionCard(body,"Friendship gifts","Visit a friend, have tea and share a memory.",null,"Back to home",()=>q("detail").close());
}
q("decorate").onclick=openDecorate;
function startVisit(host){
 if(visiting()||!validCharacter(host)||host===state.character)return;
 if(q("detail").open)q("detail").close();
 storePosition();visitOrigin={zone:state.zone,x:state.x,y:state.y};visitHost=host;outdoorImage();homeImage();seatedImage(host);
 transition("outdoor",...outsideMap().spawn,"You’ve arrived in "+hostName()+"’s world! Walk to their door for tea.");
}
function endVisit(show=true){
 if(!visiting())return;const p=visitOrigin;visitHost=null;visitOrigin=null;
 if(show)transition(p.zone,p.x,p.y,"Welcome back to your own world. Your discoveries are safe.");
 else{state.zone=p.zone;state.x=p.x;state.y=p.y;seated=false;path=[];keys.clear();touch.clear();lastNear=null;}
}
function openFriends(){
 if(held())return;
 if(visiting()){endVisit();return}
 const id=state.character,n=finishedFriends(id);
 details("A circle of woodland friends",n===3?"All three friendship gifts gathered! Your friends have shared their favourite quiet corners with you. Return any time, or read the little letter below.":"Travel as "+character().name+" to another friend’s own world. Have tea and share a tiny discovery to exchange a special gift. "+n+" of 3 friendship gifts collected.",null,null);
 const body=q("detailBody");
 for(const host of characterIds.filter(x=>x!==id)){
  const h=homeFor(host);optionCard(body,charBy(host).name,(state.friendGifts[id][host]?"✓ Friendship gift collected. ":"")+h.title,UNIQUE[host]?.roomArt||"wander-home-pam.webp","Visit "+charBy(host).name,()=>startVisit(host));
 }
 if(n===3)optionCard(body,"The Friendship Circle","Your four worlds are joined by kindness. Read the little letter from your friends.",null,"Read the friendship letter",()=>{q("detail").close();details("A little letter from your friends","Dear "+character().name+", thank you for visiting our homes and taking time to notice our favourite corners. There is a little piece of each of us in the treasures you carry. No matter which path you take, there is always a warm welcome waiting. With love, your woodland friends.",null,null)});
}
q("friends").onclick=openFriends;
q("visitActivity").onclick=()=>{if(!visiting()||held())return;if(inHome())approach(visitTeaSpot(),visitTea,85);else approach(outsideMap().bench,visitMemory,85);canvas.focus({preventScroll:true});};
function visitTea(){
 if(!visiting()||!inHome()||held()||dist(state,visitTeaSpot())>105)return;
 const host=visitHost,h=home(),name=hostName(),gift=pair("friendGifts"),found=pair("friendClues"),hadTea=pair("friendTea");
 if(gift){details("Tea with "+name,"The kettle is always warm for you. Your friendship gift is already safe at your own home. Enjoy the company and stay as long as you like.",null,null);return}
 if(found){details("A gift from "+name,"You tell "+name+" about the lovely spot you noticed. They smile and give you "+h.gift+". In return, you leave a handwritten memory of their home. A kindness shared, not a treasure taken away.","friendship-gift-"+host+".webp",{label:"Exchange gifts",run:()=>{setPair("friendGifts");q("detail").close();lastNear=null;updateStatus();notice("Friendship gift saved! Display it when you return home.");}});return}
 details("Tea with "+name,name+" offers "+h.meal+". While you chat, they tell you about "+outsideMap().bench.name+". Would you visit that spot and bring back a memory of something beautiful?",UNIQUE[host]?.roomArt||"wander-home-pam.webp",{label:hadTea?"Continue our little adventure":"Share tea and a story",run:()=>{setPair("friendTea");q("detail").close();lastNear=null;updateStatus();notice("Walk outside to the quiet seat, remember the view and come back to share it.");}});
}
function visitMemory(){
 if(!visiting()||inHome()||held()||dist(state,outsideMap().bench)>100)return;
 const b=outsideMap().bench;
 if(!pair("friendTea")){details(b.name,"A lovely quiet spot. Visit "+hostName()+" at home for tea to hear its story.",detailArt(b),null);return}
 details(b.name,b.detail+(pair("friendClues")?" Your memory is saved.":" Remember it for your friend."),detailArt(b),pair("friendClues")?null:{label:"Remember this place for my friend",run:()=>{setPair("friendClues");q("detail").close();lastNear=null;updateStatus();notice("Return to "+hostName()+"’s home to share your memory.");}});
}
function moveStep(d,dt){const v={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[d];if(v)move(v[0],v[1],dt)}
function move(dx,dy,dt){
 const m=Math.hypot(dx,dy);if(!m)return false;if(seated)stand();dx/=m;dy/=m;
 direction=Math.abs(dx)>=Math.abs(dy)?dx<0?"left":"right":dy<0?"up":"down";
 const x=state.x+dx*SPEED*dt,y=state.y+dy*SPEED*dt;let moved=false;
 if(walkable(x,y,world())){state.x=x;state.y=y;moved=true}
 else if(Math.abs(x-state.x)>.001&&walkable(x,state.y,world())){state.x=x;moved=true}
 else if(Math.abs(y-state.y)>.001&&walkable(state.x,y,world())){state.y=y;moved=true}
 if(moved)dirty=true;return moved
}
function updateWalk(dt){
 if(held())return false;
 const active=new Set([...keys,...touch]);if(active.size){path=[];return move((active.has("right")?1:0)-(active.has("left")?1:0),(active.has("down")?1:0)-(active.has("up")?1:0),dt)}
 if(!path.length)return false;
 const p=path[0],dx=p.x-state.x,dy=p.y-state.y,d=Math.hypot(dx,dy);
 if(d<=SPEED*dt){if(walkable(p.x,p.y,world())){state.x=p.x;state.y=p.y;dirty=true}path.shift();return true}
 const ok=move(dx,dy,dt);if(!ok){path=[];notice("The way becomes narrow. Tap another part of the path.")}return ok
}
function closest(){
 const targets=visiting()?(inHome()?[roomMap().exit,visitTeaSpot()]:[{...door(),name:home().outside},{...outsideMap().bench,id:"visit-memory",name:"A memory for "+hostName()}]):inAbility()?[ability().map.exit,ability().map.find]:inHome()?[roomMap().exit,roomMap().seat,...(state.homeRested[state.character]?[roomMap().gift]:[])]:inSide()?[SIDE.exit,SIDE.find]:[...outsideMap().finds.filter(f=>!progress().finds.includes(f.id)),outsideMap().cache,outsideMap().bench,{...door(),name:home().outside},{...sideDoor(),name:side().short},abilityEntry()];return targets.filter(Boolean).map(t=>({t,d:dist(state,t)})).sort((a,b)=>a.d-b.d)[0]}
let lastNear=null;
function updateStatus(){
 q("findCount").textContent=progress().finds.length+" / "+outsideMap().finds.length+(state.character==="pam"?" keepsakes":" local keepsakes");q("stamp").hidden=!progress().signed;
 q("stamp").textContent=state.character==="pam"?"✓ Cache signed":"✓ Local cache signed";
 q("legacyProgress").hidden=state.character==="pam"||(!state.finds.length&&!state.signed);
 q("legacyProgress").textContent="Original trail: "+state.finds.length+" / 3"+(state.signed?" · ✓ Signed":"");
 const gifts=Object.values(state.homeGifts).filter(Boolean).length;
 q("homeGiftCount").hidden=!gifts&&!inHome();q("homeGiftCount").textContent="Home keepsakes: "+gifts+" / 4";
 const memories=Object.values(state.sideFinds).filter(Boolean).length;q("sideFindCount").hidden=!memories&&!inSide();q("sideFindCount").textContent="Secret spots: "+memories+" / 4";q("abilityCount").hidden=!inAbility()&&!Object.values(state.abilityFinds).some(Boolean);q("abilityCount").textContent="Talents: "+Object.values(state.abilityFinds).filter(Boolean).length+" / 4";
 const area=outsideMap().landmarks.map(a=>({a,d:dist(a,state)})).sort((a,b)=>a.d-b.d)[0];
 q("world").setAttribute("aria-label",inHome()?home().title+". Walk along the floor, use arrow keys or WASD, tap a path, and press E or Inspect near the door, table or keepsake.":inSide()?side().title+". Walk the clear trail, tap to walk, and press E or Inspect near a discovery.":worldName()+". Move with arrow keys or WASD, tap a path, and press E or Inspect near a discovery.");
 q("location").textContent=inHome()?home().title:inSide()?side().title:area?.a===outsideMap().landmarks[0]?home().outside:area?.a.name||worldName();
 q("homeAction").hidden=inSide();q("sideAction").hidden=inHome();q("homeAction").textContent=inHome()?"Walk to door":"Visit home";q("sideAction").textContent=inSide()?"Walk to exit":"Explore "+side().short.toLowerCase();
 q("abilityAction").hidden=visiting()||inHome()||inSide()||!ability();
 q("abilityAction").textContent=inAbility()?"Walk to ability exit":ability()?.action||"Special ability";
 q("decorate").hidden=!inHome()||visiting();q("visitActivity").hidden=!visiting();q("visitActivity").textContent=inHome()?"Walk to tea table":"Walk to quiet spot";
 q("friends").textContent=visiting()?"Return to my own world":"Visit friends";
 q("homeAction").hidden=inSide()||inAbility();
 q("sideAction").hidden=inHome()||inAbility()||visiting();
 if(inAbility()){q("legacyProgress").hidden=true;q("homeGiftCount").hidden=true;q("sideFindCount").hidden=true;q("location").textContent=ability().title;q("world").setAttribute("aria-label",ability().title+". Walk along the safe path or choose Inspect near the discovery.");}
 if(visiting()){q("location").textContent=inHome()?home().title:"Visiting "+hostName()+" · "+worldName();q("findCount").textContent="Friendship visits: "+finishedFriends(state.character)+" / 3";q("stamp").hidden=true;q("legacyProgress").hidden=true;q("homeGiftCount").hidden=true;q("sideFindCount").hidden=true;q("abilityCount").hidden=true;}
 const close=closest();near=seated?roomMap().seat:close&&close.d<=(indoors()?100:72)?close.t:null;const next=(seated?"seated:":"")+(near?.id||"");
 if(next!==lastNear){
  lastNear=next;q("inspect").disabled=!near;
  q("inspect").textContent=seated?"Stand up":near?.id==="ability-entry"?ability().action:near?.id==="ability-exit"?"Return to trail":near?.id==="ability-find"?(state.abilityFinds[state.character]?"View discovery":"Inspect discovery"):near?.id==="visit-tea"?(pair("friendGifts")?"Share tea":pair("friendClues")?"Exchange gifts":"Share tea"):near?.id==="visit-memory"?"Remember this place":near?.id==="side-door"?"Explore":near?.id==="side-exit"?"Back to woodland":near?.id==="side-find"?(state.sideFinds[state.character]?"View memory":"Inspect wonder"):near?.id==="home-door"?"Enter home":near?.id==="home-exit"?"Back to woodland":near?.id==="home-seat"?"Sit for a bite and tea":near?.id==="home-gift"?(state.homeGifts[state.character]?"View keepsake":"Inspect keepsake"):near?.id==="cache"?(progress().signed?"Read logbook":"Inspect cache"):near?.id==="bench"?"Sit quietly":"Inspect nearby";
  q("nearby").textContent=seated?character().name+" is enjoying a little rest.":near?"Nearby: "+(near.id==="home-gift"?home().gift:near.id==="side-find"?side().find:near.name):inHome()?"Walk towards the table or door.":inAbility()?"Follow the path to the little discovery.":inSide()?"Follow the quiet path and look for a little wonder.":"Look for a little glint along the path."
 }
 q("hint").textContent=visiting()?(inHome()?"Share a peaceful cup of tea with "+hostName()+".":pair("friendTea")&&!pair("friendClues")?"Follow the trail to "+outsideMap().bench.name+".":"Visit the welcoming little home."):inAbility()?(state.abilityFinds[state.character]?"Your special discovery is saved.":"Explore using "+character().name+"’s special talent."):inHome()?seated?"Stay as long as you like.":state.homeRested[state.character]?(state.homeGifts[state.character]?"Enjoy your cosy home.":"A little handmade gift awaits in your home."):"Take a seat for a bite and a drink.":inSide()?(state.sideFinds[state.character]?"Your memory is saved. Stay as long as you like.":"Follow the path to discover a little wonder."):near?.id==="side-door"?"A new path awaits. Explore your character’s secret spot.":near?.id==="home-door"?"A welcoming little home. Open the door if you like.":progress().signed?"Wander at your own pace.":progress().finds.length===outsideMap().finds.length?"Three keepsakes found! Look for "+outsideMap().cache.name+".":near?"You’re close enough to inspect.":"Follow the path and watch for little golden glints.";
}
const sprites={down:[0,1],up:[2,3],left:[4,5],right:[6,7]};
const flies=Array.from({length:25},(_,i)=>({x:((i*137+42)%W),y:((i*97+85)%H),phase:i*.83,size:1+(i%3)*.45}));
function glowMarker(x,y,now){ctx.save();ctx.globalAlpha=.85;ctx.shadowColor="#ffd978";ctx.shadowBlur=12;ctx.fillStyle="#fff0ba";ctx.beginPath();ctx.arc(x,y,3+(reduced.matches?0:Math.sin(now*.003)),0,Math.PI*2);ctx.fill();ctx.restore()}
function drawPath(){if(path.length){ctx.save();ctx.globalAlpha=.44;ctx.strokeStyle="#f2d89c";ctx.lineWidth=1.8;ctx.setLineDash([3,9]);ctx.beginPath();ctx.moveTo(state.x,state.y);for(const p of path)ctx.lineTo(p.x,p.y);ctx.stroke();ctx.restore()}}
function drawHome(now,moving){
 const t=sceneTransform();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle="#1d1b20";ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.setTransform(t.sx,0,0,t.sy,t.ox,t.oy);const room=homeImage();
 if(room.complete&&room.naturalWidth)ctx.drawImage(room,0,0,W,H);else{ctx.fillStyle="#49382a";ctx.fillRect(0,0,W,H);ctx.fillStyle="#ffdfae";ctx.font="28px Georgia";ctx.fillText("Opening the cottage…",60,84)}
 const exit=roomMap().exit,seat=roomMap().seat,giftSpot=roomMap().gift;
 glowMarker(exit.artX??exit.x,(exit.artY??exit.y)-10,now);if(!seated){const mark=visiting()?visitTeaSpot():seat;glowMarker(mark.artX??mark.x,(mark.artY??mark.y)-10,now);}
 if(!visiting()&&state.homeRested[state.character]&&!state.homeGifts[state.character]){
  const gift=giftImage(),h=giftSpot.artH||58;if(gift.complete&&gift.naturalWidth){const w=h*gift.naturalWidth/gift.naturalHeight;ctx.drawImage(gift,giftSpot.artX-w/2,giftSpot.artY-h,w,h)}
  glowMarker(giftSpot.artX,giftSpot.artY-h*.5,now);
 }
 drawDecorations(now);
 if(visiting()){
  const host=seatedImage(visitHost);
  if(host.complete&&host.naturalWidth){const [x,y,h]=home().seatPose,w=h*host.naturalWidth/host.naturalHeight;ctx.drawImage(host,x-w/2,y-h,w,h);}
 }
 const im=sheets[state.character],size=(home().standingSize||195)+state.y/H*31;
 if(!seated){ctx.save();ctx.globalAlpha=.35;ctx.fillStyle="#3b1d13";ctx.beginPath();ctx.ellipse(state.x,state.y+1,size*.23,size*.07,0,0,Math.PI*2);ctx.fill();ctx.restore()}
 const sitting=seated?seatedImage():null;
 if(sitting?.complete&&sitting.naturalWidth){
  const [x,y,h]=home().seatPose,w=h*sitting.naturalWidth/sitting.naturalHeight;
  ctx.drawImage(sitting,x-w/2,y-h,w,h);
 }else if(im?.complete&&im.naturalWidth){
  const poses=sprites[direction],pose=poses[moving&&Math.floor(walkPhase*7)%2?1:0],cell=im.naturalWidth/4,cH=im.naturalHeight/2;
  const bob=moving&&!reduced.matches?Math.abs(Math.sin(walkPhase*7*Math.PI))*1.8:0;
  ctx.drawImage(im,(pose%4)*cell,Math.floor(pose/4)*cH,cell,cH,state.x-size/2,state.y-size*.94-bob,size,size);
 }
 if(!seated)drawPath();
}
function drawSide(now,moving){
 const t=sceneTransform();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle="#172633";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.setTransform(t.sx,0,0,t.sy,t.ox,t.oy);
 const scene=inAbility()?abilityImage():sideImage();if(scene.complete&&scene.naturalWidth)ctx.drawImage(scene,0,0,W,H);else{ctx.fillStyle="#394b42";ctx.fillRect(0,0,W,H);ctx.fillStyle="#ffdfae";ctx.font="28px Georgia";ctx.fillText("Opening the little trail…",60,84)}
 if(inAbility()){const m=ability().map;glowMarker(m.exit.x,m.exit.y-10,now);if(!state.abilityFinds[state.character])glowMarker(m.find.artX??m.find.x,m.find.artY??m.find.y,now)}
 else{glowMarker(SIDE.exit.x,SIDE.exit.y-10,now);if(!state.sideFinds[state.character])glowMarker(side().marker[0],side().marker[1],now);}
 const im=sheets[state.character],size=115+state.y/H*17;
 ctx.save();ctx.globalAlpha=.43;ctx.fillStyle="#101519";ctx.beginPath();ctx.ellipse(state.x,state.y+1,size*.22,size*.073,0,0,Math.PI*2);ctx.fill();ctx.restore();
 if(im?.complete&&im.naturalWidth){const poses=sprites[direction],pose=poses[moving&&Math.floor(walkPhase*7)%2?1:0],cell=im.naturalWidth/4,cH=im.naturalHeight/2,bob=moving&&!reduced.matches?Math.abs(Math.sin(walkPhase*7*Math.PI))*1.8:0;ctx.drawImage(im,(pose%4)*cell,Math.floor(pose/4)*cH,cell,cH,state.x-size/2,state.y-size*.94-bob,size,size)}
 drawPath();
}
function draw(now,moving){
 if(inHome()){drawHome(now,moving);return}if(inSide()||inAbility()){drawSide(now,moving);return}
 const background=outdoorImage();
 const sx=canvas.width/camera.w,sy=canvas.height/camera.h;ctx.setTransform(sx,0,0,sy,-camera.x*sx,-camera.y*sy);ctx.clearRect(camera.x,camera.y,camera.w,camera.h);
 if(background.complete&&background.naturalWidth)ctx.drawImage(background,0,0,W,H);else{ctx.fillStyle="#243b39";ctx.fillRect(0,0,W,H)}
 for(const f of flies){const x=f.x+(!reduced.matches?Math.sin(now*.0007+f.phase)*9:0),y=f.y+(!reduced.matches?Math.cos(now*.0005+f.phase)*7:0);ctx.save();ctx.globalAlpha=.25+.35*(.5+.5*Math.sin(now*.002+f.phase));ctx.shadowBlur=5;ctx.shadowColor="#ffdc70";ctx.fillStyle="#ffe49e";ctx.beginPath();ctx.arc(x,y,f.size,0,Math.PI*2);ctx.fill();ctx.restore()}
 glowMarker(door().artX??door().x,(door().artY??door().y)-10,now);
 if(visiting()){const b=outsideMap().bench;if(pair("friendTea")&&!pair("friendClues"))glowMarker(b.artX??b.x,b.artY??b.y,now);}
 else{glowMarker(sideDoor().artX??sideDoor().x,(sideDoor().artY??sideDoor().y)-10,now);const a=abilityEntry();if(a)glowMarker(a.artX??a.x,a.artY??a.y,now);}

 for(const f of outsideMap().finds)if(!visiting()&&!progress().finds.includes(f.id)){
  const pulse=reduced.matches?.7:.65+.35*Math.sin(now*.003+f.x),im=itemArt[f.id],x=f.artX??f.x,y=f.artY??f.y;ctx.save();ctx.globalAlpha=.65;ctx.shadowColor="#ffd978";ctx.shadowBlur=10*pulse;
  ctx.fillStyle="#ffe6a0";ctx.beginPath();ctx.arc(x,y-7,3.5+pulse,0,Math.PI*2);ctx.fill();ctx.restore();
  if(im?.complete&&im.naturalWidth&&!f.baked){const h=f.artH||18,w=h*im.naturalWidth/im.naturalHeight;ctx.drawImage(im,x-w/2,y-h,w,h)}
 }
 if(!visiting()&&!progress().signed){ctx.save();ctx.fillStyle="#ffe098";ctx.globalAlpha=.65+.3*Math.sin(now*.002);ctx.shadowColor="#ffdc91";ctx.shadowBlur=10;ctx.beginPath();ctx.arc(outsideMap().cache.artX??outsideMap().cache.x,(outsideMap().cache.artY??outsideMap().cache.y)-9,4,0,Math.PI*2);ctx.fill();ctx.restore()}
 const im=sheets[state.character],size=(outsideMap().spriteSize||109)+state.y/H*13;ctx.save();ctx.globalAlpha=.46;ctx.fillStyle="#101519";ctx.beginPath();ctx.ellipse(state.x,state.y+1,size*.22,size*.073,0,0,Math.PI*2);ctx.fill();ctx.restore();
 if(im?.complete&&im.naturalWidth){
  const poses=sprites[direction],pose=poses[moving&&Math.floor(walkPhase*7)%2?1:0],cell=im.naturalWidth/4,cH=im.naturalHeight/2;
  const bob=moving&&!reduced.matches?Math.abs(Math.sin(walkPhase*7*Math.PI))*1.8:0;
  ctx.drawImage(im,(pose%4)*cell,Math.floor(pose/4)*cH,cell,cH,state.x-size/2,state.y-size*.94-bob,size,size);
 }
 if(worldId()==="pam"&&state.x>535&&state.x<937&&state.y>414&&state.y<520&&background.complete&&background.naturalWidth){
  ctx.save();ctx.beginPath();
  for(const polygon of [
   [[557,487],[579,480],[590,582],[566,587]],
   [[650,467],[669,459],[680,546],[661,551]],
   [[737,438],[756,430],[768,523],[748,530]],
   [[824,426],[846,422],[854,510],[835,516]],
   [[908,423],[931,421],[941,504],[918,509]],
   [[578,495],[665,468],[748,450],[834,439],[919,438],[919,450],[836,450],[750,463],[668,482],[580,510]],
   [[581,530],[668,502],[750,485],[838,472],[919,468],[920,480],[839,485],[752,498],[670,517],[583,544]]
  ]){ctx.moveTo(polygon[0][0],polygon[0][1]);for(const [x,y] of polygon.slice(1))ctx.lineTo(x,y);ctx.closePath()}
  ctx.clip();ctx.drawImage(background,0,0,W,H);ctx.restore()
 }
 if(path.length){ctx.save();ctx.globalAlpha=.44;ctx.strokeStyle="#f2d89c";ctx.lineWidth=1.6;ctx.setLineDash([3,9]);ctx.beginPath();ctx.moveTo(state.x,state.y);for(const p of path)ctx.lineTo(p.x,p.y);ctx.stroke();ctx.restore()}
}
function loop(now){if(!playing){frame=0;return}const dt=previous?Math.min(.05,(now-previous)/1000):0;previous=now;
 const moving=updateWalk(dt);if(moving)walkPhase+=dt;else walkPhase=0;cameraFollow(dt);draw(now,moving);updateStatus();
 if(dirty&&now-lastSave>1600){lastSave=now;preserve()}frame=requestAnimationFrame(loop)
}
function details(title,copy,art,action){
 path=[];keys.clear();touch.clear();q("detailTitle").textContent=title;const body=q("detailBody");body.replaceChildren();
 if(art){const img=document.createElement("img");img.src=art;img.alt=title;body.append(img)}
 const p=document.createElement("p");p.textContent=copy;body.append(p);
 if(action){const b=document.createElement("button");b.type="button";b.className="gold";b.textContent=action.label;b.onclick=action.run;body.append(b)}
 q("detail").showModal();
}
function detailArt(t){
 if(t.art)return t.art;
 if(!t.crop)return UNIQUE[worldId()]?.worldArt||"wander-woodland.svg";
 const image=outdoorImage();
 if(!image.complete||!image.naturalWidth)return UNIQUE[worldId()]?.worldArt||"wander-woodland.svg";
 try{
  const c=document.createElement("canvas"),[x,y,w,h]=t.crop;c.width=Math.min(600,w*2);c.height=Math.round(c.width*h/w);
  c.getContext("2d").drawImage(image,x,y,w,h,0,0,c.width,c.height);
  return c.toDataURL("image/webp",.92)
 }catch{return UNIQUE[worldId()]?.worldArt||"wander-woodland.svg"}
}
function inspect(){
 if(!near||held())return;const t=near;
 if(seated){stand();return}
 if(t.id==="ability-entry"){enterAbility();return}if(t.id==="ability-exit"){leaveAbility();return}if(t.id==="ability-find"){abilityFind();return}if(t.id==="visit-tea"){visitTea();return}if(t.id==="visit-memory"){visitMemory();return}if(t.id==="side-door"){enterSide();return}if(t.id==="side-exit"){leaveSide();return}if(t.id==="side-find"){sideFind();return}if(t.id==="home-door"){enterHome();return}if(t.id==="home-exit"){leaveHome();return}if(t.id==="home-seat"){sit();return}if(t.id==="home-gift"){homeGift();return}
 if(t.id==="bench"){details(t.name,t.detail,detailArt(t),null);return}
 if(t.id==="cache"){
  if(progress().signed){details(t.name,"✓ Your logbook is signed. You earned "+(outsideMap().stampName||"the Woodland Wanderer stamp")+"! Keep exploring whenever you like.",t.art||"trail-first-cache-open.webp",null);return}
  if(progress().finds.length<outsideMap().finds.length){details(t.name,"The tiny tin carries three carved shapes. Find the three little keepsakes before you open it.","trail-first-cache-closed.webp",null);return}
  details(t.name,t.detail,t.art||"trail-first-cache-open.webp",{label:"Sign the logbook",run:()=>{if(progress().signed)return;progress().signed=true;progress().signedAt=Date.now();dirty=true;preserve();q("detail").close();updateStatus();notice("✓ "+(outsideMap().stampName||"Woodland Wanderer stamp")+" earned! Your original progress is unchanged.");canvas.focus({preventScroll:true});}});return;
 }
 details(t.name,t.detail,detailArt(t),{label:"Keep this trail memory",run:()=>{
  if(!progress().finds.includes(t.id)){progress().finds.push(t.id);dirty=true;preserve()}q("detail").close();updateStatus();notice(t.name+" recorded in your woodland mini-game.");canvas.focus({preventScroll:true});
 }})
}
q("inspect").onclick=inspect;q("detailClose").onclick=()=>q("detail").close();q("detail").addEventListener("close",()=>{keys.clear();touch.clear();updateStatus();canvas.focus({preventScroll:true})});
q("map").onclick=()=>{
 path=[];keys.clear();touch.clear();q("mapDialog").showModal();const map=q("overview"),mc=map.getContext("2d");map.width=W;map.height=H;
 const background=inHome()?homeImage():inSide()?sideImage():inAbility()?abilityImage():outdoorImage();q("mapTitle").textContent=inHome()?home().title+" · room map":inSide()?side().title+" · trail map":inAbility()?ability().title+" · trail map":worldName()+" · trail map";
 q("mapNote").textContent=visiting()?"Walk to the home for tea or visit the quiet seat to remember the place for your friend.":inAbility()?"Follow the illuminated path to your special discovery, then return to the entrance.":inHome()?(roomMap().mapNote||"Follow the open floor to the door, table or a special keepsake. The gift appears after a rest."):inSide()?"Follow the quiet path towards the little wonder. The entrance takes you back to your trail.":(outsideMap().mapNote||"Follow the woodland path to the bridge and clearing. Gold lights mark the three keepsakes you still need and the ways to your home and secret trail.");
 if(background.complete&&background.naturalWidth)mc.drawImage(background,0,0,W,H);
 const points=visiting()?(inHome()?[roomMap().exit,visitTeaSpot()]:[door(),outsideMap().bench]):inAbility()?[ability().map.exit,ability().map.find]:inHome()?[roomMap().exit,roomMap().seat,...(state.homeRested[state.character]&&!state.homeGifts[state.character]?[roomMap().gift]:[])]:inSide()?[SIDE.exit,...(!state.sideFinds[state.character]?[SIDE.find]:[])]:[...outsideMap().finds.filter(f=>!progress().finds.includes(f.id)),door(),sideDoor(),abilityEntry(),outsideMap().cache].filter(Boolean);
 mc.fillStyle="#ffe1a0";for(const f of points){mc.beginPath();mc.arc(f.artX??f.x,f.artY??f.y,9,0,Math.PI*2);mc.fill()}
 mc.fillStyle="#8df0ce";mc.strokeStyle="#153d36";mc.lineWidth=3;mc.beginPath();mc.arc(state.x,state.y,14,0,Math.PI*2);mc.fill();mc.stroke();
 mc.font="bold 21px system-ui";mc.fillText("You are here",state.x+18,state.y-16);
};q("mapClose").onclick=()=>q("mapDialog").close();q("mapDialog").addEventListener("close",()=>canvas.focus({preventScroll:true}));
let audio=null,music=false;
function pauseMusic(){if(audio)audio.pause();music=false;q("sound").setAttribute("aria-pressed","false");q("sound").textContent="♫ Music off"}
q("sound").onclick=async()=>{if(music){pauseMusic();return}try{audio??=new Audio("charted-horizons.mp3");audio.loop=true;audio.volume=.12;await audio.play();music=true;q("sound").setAttribute("aria-pressed","true");q("sound").textContent="♫ Music on"}catch{notice("Music couldn't start. You can still explore.")}};
document.addEventListener("visibilitychange",()=>{if(document.hidden){keys.clear();touch.clear();if(playing)preserve();audio?.pause()}else if(music)audio?.play().catch(()=>pauseMusic())});
window.addEventListener("pagehide",()=>{if(playing)preserve();audio?.pause()});refreshCards();
})();
