/* A free seasonal dexterity game. No effect on caches, coins or inventory. */
(() => {
"use strict";
const ROUND_SECONDS=35;
const userSave="dolphintouch-little-wonders-expedition";
const bestKey=()=>{
 let name="";
 try {name=JSON.parse(localStorage.getItem(userSave)||"null")?.player||"";}catch{}
 return "dolphintouch-sleigh-catch-best-v1:"+encodeURIComponent(String(name).trim().replace(/\s+/g," ").slice(0,40).toLowerCase());
};
function best(key=bestKey()){
 try{return Math.min(90,Math.max(0,Number(localStorage.getItem(key))||0))}catch{return 0}
}
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n};
const button=(label,fn,cls)=>{const n=el("button",label,cls);n.type="button";n.addEventListener("click",fn);return n};
const colours=[
 ["#bc315d","#ffdb82","#ee6688"],["#288b76","#ffefb7","#6bcfb6"],
 ["#7257b1","#e7c4ff","#a682df"],["#2d78a8","#fff0ab","#75cbe9"],
 ["#c8753d","#fff3c5","#ffb77e"]
];
const sleighArt='<svg viewBox="0 0 145 87" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="santa-red" x2="15%" y2="100%"><stop stop-color="#f47470"/><stop offset=".48" stop-color="#c83b52"/><stop offset="1" stop-color="#771e43"/></linearGradient><linearGradient id="santa-gold" x2="0%" y2="100%"><stop stop-color="#ffe9a4"/><stop offset="1" stop-color="#b97f43"/></linearGradient></defs><path d="M13 79h105q18-1 23-14" fill="none" stroke="#361e30" stroke-width="7" stroke-linecap="round"/><path d="M13 76h104q18-1 23-14M35 62l-7 14m73-14 7 14" fill="none" stroke="url(#santa-gold)" stroke-width="4.7" stroke-linecap="round"/><path d="M31 54q8-16 23-17l20 5 11 17z" fill="#9d654d" stroke="#673949" stroke-width="2"/><path d="M55 54q0-21 15-26 11-4 23 8l5 20Z" fill="url(#santa-red)" stroke="#792b48" stroke-width="2"/><circle cx="81" cy="25" r="11.5" fill="#f9bb91"/><path d="M70 27q2 8 13 7l8-7q2 13-10 15-9 0-13-8Z" fill="#fff3dc"/><path d="M69 19q4-16 18-13 5 1 10 11l-8-1-2 7Z" fill="url(#santa-red)" stroke="#842d47" stroke-width="2"/><path d="M68 21q13-4 23 2" fill="none" stroke="#fff3de" stroke-linecap="round" stroke-width="4.2"/><circle cx="97" cy="17" r="4.2" fill="#fff3de"/><circle cx="84" cy="26" r="1.15" fill="#413046"/><path d="M87 34q4 2 1 4" fill="none" stroke="#8b5860" stroke-width="1.2"/><path d="M82 44q13-3 23-2" stroke="#9f3350" stroke-width="7.5" stroke-linecap="round"/><path d="M103 42l7 0" stroke="#fff3df" stroke-linecap="round" stroke-width="5.3"/><path d="M13 36q8 0 10 9 4 11 18 11h68q12 0 21-15l8 1q-4 29-27 30H38q-19 0-27-15Z" fill="url(#santa-red)" stroke="#622143" stroke-width="2.5"/><path d="M14 38q7 0 9 8 5 13 18 13h68q14 0 24-16" fill="none" stroke="url(#santa-gold)" stroke-linecap="round" stroke-width="3"/><path d="M46 64q8-4 17 0m12 0q9-4 17 0" stroke="#efbc7e" fill="none" stroke-linecap="round" stroke-width="1.4"/><path d="m68 61 1 3 4 1-4 1-1 3-1-3-4-1 4-1Z" fill="#ffe1a2"/></svg>';
const artFiles={au:"christmas-sleigh-au.webp",winter:"christmas-sleigh-winter.webp",santa:"christmas-sleigh-santa.webp",gifts:[1,2,3].map(i=>"christmas-sleigh-gift-"+i+".webp")};
const sprite=(file,host,kind,ready)=>{
 const img=el("img",null,kind);img.alt="";img.setAttribute("aria-hidden","true");img.decoding="async";
 img.addEventListener("load",()=>{if(img.naturalWidth){host.dataset[ready]="true";img.hidden=false;}});
 img.addEventListener("error",()=>{delete host.dataset[ready];img.hidden=true;});
 img.hidden=true;if(file)img.src=file;return img;
};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function mount({parent,isAvailable,onBack}){
 if(!parent)return null;
 const panel=el("section",null,"sleigh-catch");panel.hidden=true;
 panel.setAttribute("aria-labelledby","sleigh-catch-title");
 const top=el("header",null,"sleigh-catch-top"),title=el("h2","Santa’s Sleigh Catch");
 title.id="sleigh-catch-title";title.tabIndex=-1;
 const close=button("Back to the Christmas trail",()=>{hide();onBack?.();},"sleigh-back");
 top.append(title,close);
 const how=el("p","Drag Santa’s sleigh, use the arrow keys, or hold ◀ and ▶. Catch as many presents as you can in 35 seconds. Missed presents don’t cost points.","sleigh-how");
 const hud=el("div",null,"sleigh-hud");
 const tally=el("span"),time=el("span"),record=el("span");hud.append(tally,time,record);
 const field=el("div",null,"sleigh-field");field.tabIndex=0;
 field.setAttribute("aria-label","Sleigh playfield. Use the left and right arrow keys to catch presents.");
 const moon=el("span",null,"sleigh-moon"),sky=el("div",null,"sleigh-stars");
 moon.setAttribute("aria-hidden","true");sky.setAttribute("aria-hidden","true");
 for(let i=0;i<33;i++){
  const dot=el("i");dot.style.left=((i*29+7)%97)+"%";dot.style.top=((i*17+3)%73)+"%";
  dot.style.opacity=String(.34+(i%4)*.16);if(i%8===0)dot.className="sleigh-big-star";sky.append(dot);
 }
 const horizon=el("div",null,"sleigh-horizon");horizon.setAttribute("aria-hidden","true");
 horizon.innerHTML='<svg viewBox="0 0 700 158" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 128Q64 83 110 107t88-19q40-22 82 14t91-11q67-14 112 15t109-7q53-30 108 9v50H0z" fill="#b2b7d2" opacity=".33"/><path d="M0 128 26 108l24 11 23-30 21 22 31-47 30 47 14-16 12 22 43-20 25 19 12-11 28 18q58-20 110-3l16-10 35 16 37-31 11 11 18-29 17 23 22-46 23 38 18-16 22 30 45-13v57H0z" fill="#273249"/><path d="M0 148q113-17 248-4 122 13 219-2t233 1v15H0Z" fill="#0f1d3e"/></svg>';
 const flakes=el("div",null,"sleigh-gifts");flakes.setAttribute("aria-hidden","true");
 const sled=el("div",null,"sleigh-figure");sled.innerHTML=sleighArt;sled.setAttribute("aria-hidden","true");
 const backdrop=sprite(null,field,"sleigh-painted-sky","paintedSky");
 const santa=sprite(artFiles.santa,sled,"sleigh-painted-santa","paintedSanta");sled.append(santa);
 field.append(moon,sky,horizon,backdrop,flakes,sled);
 const warmed=new Set();
 function warm(file){if(warmed.has(file))return;warmed.add(file);const img=new Image();img.src=file;}
 artFiles.gifts.forEach(warm);

 const controls=el("div",null,"sleigh-controls"),move=el("div",null,"sleigh-steering");
 const left=button("◀ Left",()=>{}),right=button("Right ▶",()=>{});
 move.append(left,right);move.setAttribute("aria-label","Steer the sleigh");
 const start=button("Start catching",begin,"sleigh-start");
 const pause=button("Pause",togglePause,"sleigh-pause");pause.hidden=true;
 const easy=button("Gentle mode off",()=>{
  gentle=!gentle;easy.textContent="Gentle mode "+(gentle?"on":"off");easy.setAttribute("aria-pressed",String(gentle));
 },"sleigh-gentle");
 let gentle=matchMedia("(prefers-reduced-motion: reduce)").matches;
 if(gentle)easy.textContent="Gentle mode on";
 easy.setAttribute("aria-pressed",String(gentle));easy.title="Slower, fewer falling presents";
 controls.append(move,start,pause,easy);
 const status=el("p","Ready when you are.","sleigh-message");status.setAttribute("role","status");
 panel.append(top,how,hud,field,controls,status);parent.after(panel);
 const prizes=button("Open presents",e=>window.TrailSleighLoot?.open(e.currentTarget),"sleigh-prizes");prizes.hidden=true;controls.append(prizes);
 let prizeOwner="",prizeFailed=0;
 let running="idle",raf=0,previous=0,elapsed=0,gifts=[],score=0,pos=.5,nextSpawn=0,keyHeld=0,buttonHeld=0,drag=null,owner="",lastTally=-1,lastTime=-1;
 function stats(force=false){
  const left=Math.ceil(Math.max(0,ROUND_SECONDS-elapsed));
  if(lastTally!==score||force){tally.textContent="Presents: "+score;lastTally=score;}
  if(lastTime!==left||force){time.textContent=left+" sec";lastTime=left;}
  if(force)record.textContent="Best: "+best(owner||bestKey());
 }
 function setPosition(p){pos=clamp(p,.103,.897);sled.style.left=(100*pos)+"%";}
 function show(region){
  if(!isAvailable())return;
  panel.dataset.region=region;panel.hidden=false;
  const scene=region==="au"?artFiles.au:artFiles.winter;
  if(backdrop.getAttribute("src")!==scene){delete field.dataset.paintedSky;backdrop.hidden=true;backdrop.src=scene;}

  stats(true);title.focus({preventScroll:true});panel.scrollIntoView({block:"nearest",behavior:"auto"});
 }
 function hide(){
  if(running==="playing"||running==="paused")reset();
  panel.hidden=true;
 }
 function reset(){
  cancelAnimationFrame(raf);running="idle";previous=elapsed=score=0;keyHeld=buttonHeld=0;drag=null;gifts=[];flakes.replaceChildren();panel.dataset.flight="idle";setPosition(.5);stats(true);
  prizeFailed=0;prizes.hidden=true;pause.hidden=true;start.hidden=false;start.textContent="Start catching";easy.disabled=false;status.textContent="Ready when you are.";
 }
 function begin(){
  if(!isAvailable())return hide();
  reset();running="playing";panel.dataset.flight="playing";owner=bestKey();prizeOwner=window.TrailSleighLoot?.owner();nextSpawn=.2;start.hidden=true;pause.hidden=false;pause.textContent="Pause";easy.disabled=true;
  status.textContent="Presents are falling. Steer under them!";
  stats(true);field.focus({preventScroll:true});raf=requestAnimationFrame(frame);
 }
 function togglePause(){
  if(running==="playing")pauseRound();
  else if(running==="paused"&&isAvailable()){
   running="playing";panel.dataset.flight="playing";previous=0;pause.textContent="Pause";status.textContent="Back in the sky!";
   field.focus({preventScroll:true});raf=requestAnimationFrame(frame);
  }
 }
 function pauseRound(){
  cancelAnimationFrame(raf);running="paused";panel.dataset.flight="paused";previous=0;keyHeld=buttonHeld=0;drag=null;
  pause.textContent="Resume";status.textContent="Paused. Your presents are right where you left them.";
 }
 function finish(){
  running="finished";panel.dataset.flight="finished";flakes.replaceChildren();gifts=[];keyHeld=buttonHeld=0;drag=null;
  let saved=false,high=score>best(owner);
  if(high&&owner===bestKey())try{localStorage.setItem(owner,String(score));saved=true}catch{}
  stats(true);pause.hidden=true;start.hidden=false;start.textContent="Play again";easy.disabled=false;
  status.textContent=(score===1?"You caught 1 present.":"You caught "+score+" presents.")+(saved?" New personal best!":"");
  const count=window.TrailSleighLoot?.pending();
  prizes.hidden=!count;
  status.textContent+=(count?" There "+(count===1?"is 1 wrapped present":"are "+count+" wrapped presents")+" waiting in your Christmas pocket.":"")+(window.TrailSleighLoot?.complete()?" Your Christmas collection is complete. Extra catches count towards your sleigh score.":"")+(prizeFailed?" Some parcels couldn’t be saved. Your score still counts.":"");
  if(panel.contains(document.activeElement))(prizes.hidden?start:prizes).focus({preventScroll:true});
 }
 function spawn(){
  const x=.09+Math.random()*.82,i=Math.floor(Math.random()*colours.length),p=colours[i];
  const gift=el("span",null,"sleigh-present");gift.style.left=x*100+"%";
  gift.style.setProperty("--wrap",p[0]);gift.style.setProperty("--ribbon",p[1]);gift.style.setProperty("--gleam",p[2]);
  gift.append(el("i"),el("b"),el("em"),sprite(artFiles.gifts[i%artFiles.gifts.length],gift,"sleigh-painted-gift","paintedGift"));flakes.append(gift);
  gifts.push({x,y:-.07,node:gift,checked:false,speed:(gentle?.228:.285)+Math.random()*(gentle?.025:.078)});
 }
 function frame(now){
  if(running!=="playing")return;
  if(!isAvailable()){hide();return;}
  const dt=previous?Math.min(.055,(now-previous)/1000):0;
  previous=now;elapsed+=dt;
  if(elapsed>=ROUND_SECONDS){elapsed=ROUND_SECONDS;finish();return;}
  const dir=keyHeld||buttonHeld;
  if(dir)setPosition(pos+dt*dir*.68);
  if(elapsed>=nextSpawn){
   spawn();
   nextSpawn+=gentle?1.12:Math.max(.52,.91-elapsed*.009);
  }
  for(const item of gifts){
   item.y+=item.speed*dt;
   if(!item.checked&&item.y>=.818){
    item.checked=true;
    if(Math.abs(item.x-pos)<=.119){item.catch=true;score++;item.node.remove();if(window.TrailSleighLoot&&!window.TrailSleighLoot.addCatch(prizeOwner))prizeFailed++;}
   }
   if(item.catch||item.y>1.12){item.node.remove();item.expired=true;continue;}
   item.node.style.top=item.y*100+"%";
  }
  gifts=gifts.filter(x=>!x.expired);
  stats();raf=requestAnimationFrame(frame);
 }
 function aim(event){const box=field.getBoundingClientRect();if(box.width)setPosition((event.clientX-box.left)/box.width);}
 field.addEventListener("pointerdown",event=>{
  if(running!=="playing"||!event.isPrimary)return;
  drag=event.pointerId;
  field.setPointerCapture?.(drag);aim(event);
 });
 field.addEventListener("pointermove",event=>{if(drag===event.pointerId&&running==="playing")aim(event);});
 for(const event of ["pointerup","pointercancel","lostpointercapture"])field.addEventListener(event,e=>{if(e.pointerId===drag)drag=null;});
 function hold(b,dir){
  b.addEventListener("pointerdown",e=>{
   if(running!=="playing")return;
   buttonHeld=dir;b.setPointerCapture?.(e.pointerId);setPosition(pos+dir*.045);
  });
  for(const n of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(n,()=>{buttonHeld=0;});
  b.addEventListener("click",e=>{if(!e.detail&&running==="playing")setPosition(pos+dir*.08);});
 }
 hold(left,-1);hold(right,1);
 panel.addEventListener("keydown",e=>{
  if(!["ArrowLeft","ArrowRight"].includes(e.key)||running!=="playing")return;
  e.preventDefault();keyHeld=e.key==="ArrowLeft"?-1:1;
  if(!e.repeat)setPosition(pos+keyHeld*.038);
 });
 window.addEventListener("keyup",e=>{if(e.key==="ArrowLeft"&&keyHeld===-1||e.key==="ArrowRight"&&keyHeld===1)keyHeld=0;});
 window.addEventListener("blur",()=>{if(running==="playing")pauseRound();});
 document.addEventListener("visibilitychange",()=>{if(document.hidden&&running==="playing")pauseRound();});
 setPosition(.5);stats(true);
 return {show,hide};
}
window.TrailSantaSleigh={mount};
})();

