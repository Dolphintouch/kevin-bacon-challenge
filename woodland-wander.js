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
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
function segmentDistance(x,y,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],u=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(x-a[0]-dx*u,y-a[1]-dy*u)}
function walkable(x,y){
 if(x<12||y<12||x>W-12||y>H-12)return false;
 if(MAP.clearings.some(c=>((x-c.x)/c.rx)**2+((y-c.y)/c.ry)**2<=1))return true;
 return MAP.roads.some(r=>r.points.some((b,i)=>i>0&&segmentDistance(x,y,r.points[i-1],b)<=r.r));
}
const step=12,cols=Math.floor(W/step)+1,rows=Math.floor(H/step)+1;
const grid=Array.from({length:rows*cols},(_,i)=>walkable(i%cols*step,Math.floor(i/cols)*step));
function pointFor(id){return {x:id%cols*step,y:Math.floor(id/cols)*step}}
function lineSafe(a,b){const d=dist(a,b),n=Math.max(1,Math.ceil(d/2));for(let i=0;i<=n;i++){const t=i/n;if(!walkable(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t))return false}return true}
function snap(x,y,limit=64,connect=false){
 let best=-1,d=Infinity;const cx=Math.round(x/step),cy=Math.round(y/step),span=Math.ceil(limit/step);
 for(let yy=Math.max(0,cy-span);yy<=Math.min(rows-1,cy+span);yy++)for(let xx=Math.max(0,cx-span);xx<=Math.min(cols-1,cx+span);xx++){
  const id=yy*cols+xx;if(!grid[id])continue;const dist=Math.hypot(xx*step-x,yy*step-y);if(dist<d&&dist<=limit&&(!connect||lineSafe({x,y},{x:xx*step,y:yy*step}))){best=id;d=dist}
 }return best;
}
function route(from,to){
 const start=snap(from.x,from.y,35,true),end=snap(to.x,to.y,60);if(start<0||end<0)return [];
 const prev=new Int32Array(grid.length).fill(-1),queue=[start];prev[start]=start;
 for(let at=0;at<queue.length;at++){
  const n=queue[at];if(n===end)break;const x=n%cols,y=Math.floor(n/cols);
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
   const nx=x+dx,ny=y+dy;if(nx<0||nx>=cols||ny<0||ny>=rows)continue;
   const k=ny*cols+nx;if(!grid[k]||prev[k]!==-1)continue;
   if(dx&&dy&&(!grid[y*cols+nx]||!grid[ny*cols+x]))continue;
   if(!lineSafe(pointFor(n),pointFor(k)))continue;
   prev[k]=n;queue.push(k)
  }
 }
 if(prev[end]===-1)return [];
 let list=[];for(let n=end;n!==start;n=prev[n])list.unshift(pointFor(n));
 list.unshift(pointFor(start));
 // Coalesce straight grid segments, and use the exact clicked endpoint only if safely on the path.
 list=list.filter((p,i,a)=>i===0||i===a.length-1||Math.abs((p.x-a[i-1].x)*(a[i+1].y-p.y)-(p.y-a[i-1].y)*(a[i+1].x-p.x))>0);
 if(walkable(to.x,to.y)&&dist(pointFor(end),to)<=step*1.5&&lineSafe(pointFor(end),to))list.push(to);
 return list;
}
// Also used by the geometry unit test without a DOM or saved data.
window.WoodlandGeometry=Object.freeze({map:MAP,walkable,route});
if(typeof document==="undefined")return;
const load=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch{return null}};
const owner=()=>String(load("dolphintouch-little-wonders-expedition")?.player||"").trim().replace(/\s+/g," ").slice(0,40).toLowerCase();
const slot="dolphintouch-woodland-wander-v1:"+encodeURIComponent(owner()),raw=load(slot)||{};
const ids=new Set(MAP.finds.map(f=>f.id)),validCharacter=id=>CHARACTERS.some(c=>c.id===id);
const state={character:validCharacter(raw.character)?raw.character:"pam",x:Number.isFinite(raw.x)&&walkable(raw.x,raw.y)?raw.x:MAP.spawn[0],y:Number.isFinite(raw.y)&&walkable(raw.x,raw.y)?raw.y:MAP.spawn[1],finds:[...new Set(Array.isArray(raw.finds)?raw.finds.filter(f=>ids.has(f)):[])],signed:raw.signed===true,signedAt:Number.isFinite(raw.signedAt)?raw.signedAt:0};
let saved=!!raw.character,playing=false,selected=state.character,dirty=false,lastSave=0;
function preserve(){try{localStorage.setItem(slot,JSON.stringify(state));saved=true;dirty=false}catch{q("notice").textContent="Your browser couldn't save this mini-game visit. Your main game is untouched."}}
function character(){return CHARACTERS.find(c=>c.id===state.character)||CHARACTERS[0]}
const background=new Image();background.src="wander-woodland.svg";
const sheets=Object.fromEntries(CHARACTERS.map(c=>{const im=new Image();im.src="wander-"+c.id+".svg";return [c.id,im]}));
const itemArt=Object.fromEntries(MAP.finds.map(f=>{const im=new Image();im.src=f.art;return [f.id,im]}));
const canvas=q("world"),ctx=canvas.getContext("2d"),reduced=matchMedia("(prefers-reduced-motion: reduce)");
let frame=0,previous=0,walkPhase=0,direction="down",camera={x:0,y:0,w:W,h:H},path=[],keys=new Set(),touch=new Set(),near=null;
const held=()=>q("detail").open||q("mapDialog").open||document.hidden;
const notice=(copy)=>{q("notice").textContent=copy||""};
function refreshCards(){
 q("characters").replaceChildren();
 for(const c of CHARACTERS){
  const b=document.createElement("button"),sprite=document.createElement("span"),name=document.createElement("strong"),small=document.createElement("small");
  b.className="character";b.type="button";b.setAttribute("aria-pressed",String(c.id===selected));sprite.className="sprite";sprite.style.backgroundImage="url(wander-"+c.id+".svg)";name.textContent=c.name;small.textContent=c.subtitle;b.append(sprite,name,small);b.onclick=()=>{selected=c.id;refreshCards();q("characters").querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});};q("characters").append(b);
 }
 q("start").textContent=saved&&state.finds.length?"Continue as "+CHARACTERS.find(c=>c.id===selected).name:"Start as "+CHARACTERS.find(c=>c.id===selected).name;
 q("saveNote").textContent=state.signed?"Your woodland cache is signed. You can keep wandering.":saved?state.finds.length+" of 3 keepsakes found. Your woodland progress is safe.":"Your four friends are ready to explore.";
}
function begin(){
 state.character=selected;playing=true;dirty=true;preserve();q("choose").hidden=true;q("play").hidden=false;q("who").textContent="Exploring as "+character().name;notice(character().line);path=[];keys.clear();touch.clear();resetCamera();resize();updateStatus();canvas.focus({preventScroll:true});if(!frame){previous=0;frame=requestAnimationFrame(loop)}
}
function selection(){playing=false;path=[];keys.clear();touch.clear();preserve();cancelAnimationFrame(frame);frame=0;pauseMusic();selected=state.character;q("play").hidden=true;q("choose").hidden=false;refreshCards();}
q("start").onclick=begin;q("change").onclick=selection;
function resize(){
 if(!playing)return;const r=canvas.getBoundingClientRect(),pixel=Math.min(2,devicePixelRatio||1);
 const w=Math.max(1,Math.round(r.width*pixel)),h=Math.max(1,Math.round(r.height*pixel));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;resetCamera()}
}
if(typeof ResizeObserver==="function")new ResizeObserver(resize).observe(canvas);window.addEventListener("resize",resize);
function resetCamera(){const aspect=canvas.width/Math.max(1,canvas.height)||1.6;let vw=Math.min(W,Math.max(780,Math.min(1120,980*aspect/1.6))),vh=vw/aspect;if(vh>H){vh=H;vw=H*aspect}camera={x:clamp(state.x-vw/2,0,Math.max(0,W-vw)),y:clamp(state.y-vh*.57,0,Math.max(0,H-vh)),w:vw,h:vh}}
function cameraFollow(dt){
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
canvas.addEventListener("pointerdown",e=>{
 if(!playing||held())return;const r=canvas.getBoundingClientRect();const target={x:camera.x+(e.clientX-r.left)/r.width*camera.w,y:camera.y+(e.clientY-r.top)/r.height*camera.h};
 path=route(state,target);if(!path.length)notice("Stay on the woodland path. The creek and dense undergrowth aren't walkable.");else notice("Strolling along the path.");canvas.focus({preventScroll:true});
});
function moveStep(d,dt){const v={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[d];if(v)move(v[0],v[1],dt)}
function move(dx,dy,dt){
 const m=Math.hypot(dx,dy);if(!m)return false;dx/=m;dy/=m;
 direction=Math.abs(dx)>=Math.abs(dy)?dx<0?"left":"right":dy<0?"up":"down";
 const x=state.x+dx*SPEED*dt,y=state.y+dy*SPEED*dt;let moved=false;
 if(walkable(x,y)){state.x=x;state.y=y;moved=true}
 else if(Math.abs(x-state.x)>.001&&walkable(x,state.y)){state.x=x;moved=true}
 else if(Math.abs(y-state.y)>.001&&walkable(state.x,y)){state.y=y;moved=true}
 if(moved)dirty=true;return moved
}
function updateWalk(dt){
 if(held())return false;
 const active=new Set([...keys,...touch]);if(active.size){path=[];return move((active.has("right")?1:0)-(active.has("left")?1:0),(active.has("down")?1:0)-(active.has("up")?1:0),dt)}
 if(!path.length)return false;
 const p=path[0],dx=p.x-state.x,dy=p.y-state.y,d=Math.hypot(dx,dy);
 if(d<=SPEED*dt){if(walkable(p.x,p.y)){state.x=p.x;state.y=p.y;dirty=true}path.shift();return true}
 const ok=move(dx,dy,dt);if(!ok){path=[];notice("The way becomes narrow. Tap another part of the path.")}return ok
}
function closest(){const targets=[...MAP.finds.filter(f=>!state.finds.includes(f.id)),MAP.cache,MAP.bench];return targets.map(t=>({t,d:dist(state,t)})).sort((a,b)=>a.d-b.d)[0]}
let lastNear="";
function updateStatus(){
 q("findCount").textContent=state.finds.length+" / "+MAP.finds.length+" keepsakes";q("stamp").hidden=!state.signed;
 const area=MAP.landmarks.map(a=>({a,d:dist(a,state)})).sort((a,b)=>a.d-b.d)[0];q("location").textContent=area?.a.name||"Lanternwood";
 const close=closest();near=close&&close.d<=62?close.t:null;const next=near?.id||"";
 if(next!==lastNear){lastNear=next;q("inspect").disabled=!near;q("inspect").textContent=near?.id==="cache"?(state.signed?"Read logbook":"Inspect cache"):near?.id==="bench"?"Sit quietly":near?"Inspect nearby":"Inspect nearby";q("nearby").textContent=near?"Nearby: "+near.name:"Look for a little glint along the path."}
 q("hint").textContent=state.signed?"Wander at your own pace.":state.finds.length===MAP.finds.length?"Three keepsakes found! Search the old hollow stump.":near?"You’re close enough to inspect.":"Follow the path and watch for little golden glints.";
}
const sprites={down:[0,1],up:[2,3],left:[4,5],right:[6,7]};
const flies=Array.from({length:25},(_,i)=>({x:((i*137+42)%W),y:((i*97+85)%H),phase:i*.83,size:1+(i%3)*.45}));
function draw(now,moving){
 const sx=canvas.width/camera.w,sy=canvas.height/camera.h;ctx.setTransform(sx,0,0,sy,-camera.x*sx,-camera.y*sy);ctx.clearRect(camera.x,camera.y,camera.w,camera.h);
 if(background.complete&&background.naturalWidth)ctx.drawImage(background,0,0,W,H);else{ctx.fillStyle="#243b39";ctx.fillRect(0,0,W,H)}
 for(const f of flies){const x=f.x+(!reduced.matches?Math.sin(now*.0007+f.phase)*9:0),y=f.y+(!reduced.matches?Math.cos(now*.0005+f.phase)*7:0);ctx.save();ctx.globalAlpha=.25+.35*(.5+.5*Math.sin(now*.002+f.phase));ctx.shadowBlur=5;ctx.shadowColor="#ffdc70";ctx.fillStyle="#ffe49e";ctx.beginPath();ctx.arc(x,y,f.size,0,Math.PI*2);ctx.fill();ctx.restore()}
 for(const f of MAP.finds)if(!state.finds.includes(f.id)){
  const pulse=reduced.matches?.7:.65+.35*Math.sin(now*.003+f.x),im=itemArt[f.id];ctx.save();ctx.globalAlpha=.65;ctx.shadowColor="#ffd978";ctx.shadowBlur=10*pulse;
  ctx.fillStyle="#ffe6a0";ctx.beginPath();ctx.arc(f.x,f.y-7,3.5+pulse,0,Math.PI*2);ctx.fill();ctx.restore();
  if(im?.complete&&im.naturalWidth){const h=18,w=h*im.naturalWidth/im.naturalHeight;ctx.drawImage(im,f.x-w/2,f.y-h,w,h)}
 }
 if(!state.signed){ctx.save();ctx.fillStyle="#ffe098";ctx.globalAlpha=.65+.3*Math.sin(now*.002);ctx.shadowColor="#ffdc91";ctx.shadowBlur=10;ctx.beginPath();ctx.arc(MAP.cache.x,MAP.cache.y-9,4,0,Math.PI*2);ctx.fill();ctx.restore()}
 const im=sheets[state.character],size=109+state.y/H*13;ctx.save();ctx.globalAlpha=.46;ctx.fillStyle="#101519";ctx.beginPath();ctx.ellipse(state.x,state.y+1,size*.22,size*.073,0,0,Math.PI*2);ctx.fill();ctx.restore();
 if(im?.complete&&im.naturalWidth){
  const poses=sprites[direction],pose=poses[moving&&Math.floor(walkPhase*7)%2?1:0],cell=im.naturalWidth/4,cH=im.naturalHeight/2;
  const bob=moving&&!reduced.matches?Math.abs(Math.sin(walkPhase*7*Math.PI))*1.8:0;
  ctx.drawImage(im,(pose%4)*cell,Math.floor(pose/4)*cH,cell,cH,state.x-size/2,state.y-size*.94-bob,size,size);
 }
 if(state.x>535&&state.x<937&&state.y>414&&state.y<520&&background.complete&&background.naturalWidth){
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
function inspect(){
 if(!near||held())return;const t=near;
 if(t.id==="bench"){details(t.name,t.detail,null,null);return}
 if(t.id==="cache"){
  if(state.signed){details(t.name,"✓ Your logbook is signed. You earned the Woodland Wanderer stamp! Keep exploring whenever you like.",t.art,null);return}
  if(state.finds.length<MAP.finds.length){details(t.name,"The tiny tin carries three carved shapes. Find the three little keepsakes before you open it.","trail-first-cache-closed.webp",null);return}
  details(t.name,t.detail,t.art,{label:"Sign the logbook",run:()=>{if(state.signed)return;state.signed=true;state.signedAt=Date.now();dirty=true;preserve();q("detail").close();updateStatus();notice("✓ Woodland Wanderer stamp earned! Your main trails are unchanged.");canvas.focus({preventScroll:true});}});return;
 }
 details(t.name,t.detail,t.art,{label:"Keep this trail memory",run:()=>{
  if(!state.finds.includes(t.id)){state.finds.push(t.id);dirty=true;preserve()}q("detail").close();updateStatus();notice(t.name+" recorded in your woodland mini-game.");canvas.focus({preventScroll:true});
 }})
}
q("inspect").onclick=inspect;q("detailClose").onclick=()=>q("detail").close();q("detail").addEventListener("close",()=>{keys.clear();touch.clear();updateStatus();canvas.focus({preventScroll:true})});
q("map").onclick=()=>{
 path=[];keys.clear();touch.clear();q("mapDialog").showModal();const map=q("overview"),mc=map.getContext("2d");map.width=W;map.height=H;
 if(background.complete&&background.naturalWidth)mc.drawImage(background,0,0,W,H);
 mc.fillStyle="#ffe1a0";for(const f of MAP.finds.filter(f=>!state.finds.includes(f.id))){mc.beginPath();mc.arc(f.x,f.y,9,0,Math.PI*2);mc.fill()}
 mc.fillStyle="#8df0ce";mc.strokeStyle="#153d36";mc.lineWidth=3;mc.beginPath();mc.arc(state.x,state.y,14,0,Math.PI*2);mc.fill();mc.stroke();
 mc.font="bold 21px system-ui";mc.fillText("You are here",state.x+18,state.y-16);
};q("mapClose").onclick=()=>q("mapDialog").close();q("mapDialog").addEventListener("close",()=>canvas.focus({preventScroll:true}));
let audio=null,music=false;
function pauseMusic(){if(audio)audio.pause();music=false;q("sound").setAttribute("aria-pressed","false");q("sound").textContent="♫ Music off"}
q("sound").onclick=async()=>{if(music){pauseMusic();return}try{audio??=new Audio("charted-horizons.mp3");audio.loop=true;audio.volume=.12;await audio.play();music=true;q("sound").setAttribute("aria-pressed","true");q("sound").textContent="♫ Music on"}catch{notice("Music couldn't start. You can still explore.")}};
document.addEventListener("visibilitychange",()=>{if(document.hidden){keys.clear();touch.clear();if(playing)preserve();audio?.pause()}else if(music)audio?.play().catch(()=>pauseMusic())});
window.addEventListener("pagehide",()=>{if(playing)preserve();audio?.pause()});refreshCards();
})();
