(() => {
"use strict";
// Short, illustrative movement cues, not species recordings.
const key="dolphintouch-wildlife-sound-v1",levelKey=key+"-level";
const read=(k,f)=>{try{return sessionStorage.getItem(k)??f}catch{return f}};
const save=(k,v)=>{try{sessionStorage.setItem(k,String(v))}catch{}};
const q=id=>document.getElementById(id);
const kinds=new Set(["owl","flutter","scurry","splash","rustle","chirp","pack-fabric","pack-buckle","pack-card","pack-tag","pack-swap","pack-book","book-paper","book-cover"]);
let soundContext=null,noiseBuffer=null,last=-10,lastPack=-10;
const volume=()=>{
 const raw=Number(q("field-volume")?.value??read(levelKey,"25"));
 return Number.isFinite(raw)?Math.max(0,Math.min(1,raw/100)):.25;
};
function allowed(){
 const main=q("field-sound-open");
 return main?main.getAttribute("aria-pressed")==="true":read(key,"off")==="on";
}
function air(to,at,len,hz,peak){
 const c=soundContext;
 if(!noiseBuffer){
  noiseBuffer=c.createBuffer(1,Math.ceil(c.sampleRate*.65),c.sampleRate);
  const d=noiseBuffer.getChannelData(0);let n=0;
  for(let i=0;i<d.length;i++){n=.59*n+.41*(Math.random()*2-1);d[i]=n;}
 }
 const osc=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
 osc.buffer=noiseBuffer;f.type="bandpass";f.frequency.value=hz;f.Q.value=.68;
 g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(peak,at+.018);g.gain.exponentialRampToValueAtTime(.0001,at+len);
 osc.connect(f).connect(g).connect(to);
 osc.start(at);osc.stop(at+len+.01);
}
function whistle(to,at,len,lo,hi,peak,type="sine"){
 const c=soundContext,o=c.createOscillator(),g=c.createGain();o.type=type;
 o.frequency.setValueAtTime(lo,at);o.frequency.exponentialRampToValueAtTime(hi,at+len*.75);
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(peak,at+.018);g.gain.exponentialRampToValueAtTime(.0001,at+len);
 o.connect(g).connect(to);o.start(at);o.stop(at+len+.01);
}
function play(name,override){
 if(!kinds.has(name)||!(typeof override==="boolean"?override:allowed())||document.hidden||volume()===0)return false;
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio)return false;
 try{
  soundContext??=new Audio();
  const c=soundContext,t=c.currentTime+.013;
  if(name.startsWith("pack-")||name.startsWith("book-")){if(t-lastPack<.024)return false;lastPack=t;}else{if(t-last<.16)return false;last=t;}
  if(c.state==="suspended")c.resume().catch(()=>{});
  const gain=c.createGain();gain.gain.value=volume()*.74;gain.connect(c.destination);
  if(name==="book-paper"){
   air(gain,t,.14,1550,.21);air(gain,t+.072,.18,965,.16);air(gain,t+.19,.11,560,.085);
  }else if(name==="book-cover"){
   air(gain,t,.18,850,.22);air(gain,t+.13,.13,380,.15);
  }else if(name==="pack-fabric"){
   air(gain,t,.20,670,.28);air(gain,t+.095,.28,530,.22);
  }else if(name==="pack-buckle"){
   air(gain,t,.075,1680,.32);whistle(gain,t+.014,.095,1330,610,.085,"triangle");
  }else if(name==="pack-card"){
   air(gain,t,.062,1120,.17);air(gain,t+.024,.085,650,.15);
  }else if(name==="pack-tag"){
   air(gain,t,.074,740,.29);whistle(gain,t+.013,.108,1290,1030,.072);
  }else if(name==="pack-swap"){
   air(gain,t,.085,520,.36);whistle(gain,t,.068,410,182,.08,"triangle");
  }else if(name==="pack-book"){
   air(gain,t,.14,330,.38);air(gain,t+.019,.097,620,.21);whistle(gain,t,.083,155,80,.094);
  }else if(name==="flutter"||name==="owl"){
   const f=name==="owl"?540:880;
   air(gain,t,.155,f,.42);air(gain,t+.13,.195,f*1.14,.35);air(gain,t+.26,.19,f*.77,.19);
  }else if(name==="scurry"){
   [0,.081,.16,.29].forEach((d,i)=>air(gain,t+d,.096,1350-i*120,.27-i*.04));
  }else if(name==="splash"){
   air(gain,t,.25,1140,.49);air(gain,t+.12,.35,610,.19);
   whistle(gain,t+.035,.116,740,405,.08);whistle(gain,t+.145,.105,510,290,.052);
  }else if(name==="chirp"){
   whistle(gain,t,.14,1190,1770,.18);whistle(gain,t+.15,.115,1810,1330,.14);air(gain,t+.17,.17,800,.16);
  }else{
   air(gain,t,.19,1350,.28);air(gain,t+.13,.23,800,.20);
  }
  setTimeout(()=>gain.disconnect(),900);
  return true;
 }catch{return false}
}
window.WildlifeCue=Object.freeze({play});
document.addEventListener("DOMContentLoaded",()=>{
 const main=q("field-sound-open");
 if(main){
  const sync=()=>save(key,main.getAttribute("aria-pressed")==="true"?"on":"off");
  new MutationObserver(sync).observe(main,{attributes:true,attributeFilter:["aria-pressed"]});
  q("field-volume")?.addEventListener("input",e=>save(levelKey,e.target.value));
  const pack=q("stump-dialog");
  if(pack){
   document.addEventListener("click",e=>{if(e.target.closest?.("#pack-jump,#open-stump-from-pack,#pack-from-cache"))play("pack-fabric");},true);
   pack.addEventListener("animationstart",e=>{
    if(e.animationName==="stump-flap-down")play("pack-fabric");
    if(e.animationName==="stump-flap-up")play("pack-buckle");
    if(e.animationName==="stump-journal-land")setTimeout(()=>{if(pack.open&&pack.classList.contains("opening"))play("pack-book");},631);
   });
   pack.addEventListener("animationend",e=>{
    if(e.animationName==="stump-spill"&&pack.classList.contains("opening")){
     const kind=e.target.dataset?.kind;play(kind==="card"?"pack-card":kind==="tag"?"pack-tag":"pack-swap");
    }
    if(e.animationName==="stump-flap-down"&&pack.classList.contains("closing"))play("pack-buckle");
   });
  }
  return;
 }
 const bar=document.querySelector('[aria-label="Collectibles"]');
 if(!bar)return;
 const b=document.createElement("button");b.type="button";b.className="quiet";
 const label=()=>{const on=allowed();b.setAttribute("aria-pressed",String(on));b.textContent=on?"Wildlife sounds on":"Wildlife sounds off";};
 b.addEventListener("click",()=>{save(key,allowed()?"off":"on");label();});
 label();bar.append(b);
},{once:true});
})();