(() => {
"use strict";
// Short, illustrative movement cues, not species recordings.
const key="dolphintouch-wildlife-sound-v1",levelKey=key+"-level";
const read=(k,f)=>{try{return sessionStorage.getItem(k)??f}catch{return f}};
const save=(k,v)=>{try{sessionStorage.setItem(k,String(v))}catch{}};
const q=id=>document.getElementById(id);
const kinds=new Set(["owl","flutter","scurry","splash","rustle","chirp","pack-fabric","pack-buckle","pack-card","pack-tag","pack-swap","pack-book","book-paper","book-cover","book-twine"]);
const creatureScores={"barn-owl":[["a",0,0.16,510,0.39],["a",0.12,0.19,710,0.31],["a",0.26,0.22,530,0.22]],"lantern-fox":[["a",0,0.13,420,0.33],["a",0.108,0.15,890,0.24],["a",0.19,0.21,1240,0.23],["a",0.34,0.14,710,0.14]],"sea-turtle":[["a",0,0.18,650,0.34],["w",0.05,0.12,520,330,0.07],["a",0.125,0.31,385,0.27]],"wallaby":[["a",0,0.09,410,0.34],["a",0.18,0.1,365,0.3],["a",0.36,0.13,330,0.25],["w",0.18,0.07,148,84,0.1]],"sugar-glider":[["a",0,0.1,1450,0.22],["a",0.1,0.16,990,0.25],["a",0.23,0.24,710,0.12]],"shore-crab":[["a",0,0.055,1460,0.29],["a",0.064,0.052,1790,0.21],["a",0.127,0.071,1520,0.2],["a",0.205,0.088,1170,0.15]],"sea-star":[["a",0,0.34,405,0.13],["w",0.12,0.08,370,270,0.033]],"tree-frog":[["w",0,0.13,393,260,0.22,"triangle"],["a",0.019,0.11,725,0.2],["w",0.18,0.13,405,277,0.16,"triangle"],["a",0.34,0.12,840,0.14]],"fireflies":[["w",0,0.09,1740,1820,0.055],["w",0.2,0.05,2020,1890,0.038]],"silvermoth":[["a",0,0.075,1830,0.13],["a",0.068,0.065,1420,0.125],["a",0.132,0.09,1770,0.1],["a",0.219,0.106,1310,0.064]],"ridge-gecko":[["a",0,0.085,2010,0.19],["a",0.061,0.07,1470,0.15],["a",0.12,0.07,1680,0.166],["a",0.18,0.14,1010,0.13]],"dipper":[["w",0,0.08,1780,2230,0.17],["w",0.091,0.09,2210,1590,0.16],["a",0.045,0.22,790,0.18]],"red-squirrel":[["a",0,0.11,1740,0.35],["a",0.1,0.09,2170,0.26],["a",0.17,0.11,1320,0.24],["a",0.271,0.13,935,0.15]],"peregrine":[["w",0,0.105,1500,1110,0.19,"triangle"],["w",0.147,0.107,1470,1080,0.16,"triangle"],["a",0.15,0.28,620,0.23]],"blue-heron":[["a",0,0.17,405,0.36],["w",0.025,0.14,285,162,0.15,"triangle"],["a",0.17,0.19,540,0.28]],"red-cockaded-woodpecker":[["a",0,0.043,1170,0.42],["a",0.069,0.044,1230,0.36],["a",0.13,0.048,1130,0.32],["a",0.188,0.055,1000,0.23],["w",0.23,0.13,1870,1490,0.12]],"bald-eagle":[["w",0,0.125,2020,1440,0.17],["w",0.15,0.12,1800,1310,0.15],["w",0.28,0.08,1510,1250,0.12],["a",0.13,0.3,510,0.19]]};
let soundContext=null,noiseBuffer=null,last=-10,lastPack=-10,resuming=null;
const volume=()=>{
 const raw=Number(q("field-volume")?.value??read(levelKey,"25"));
 return Number.isFinite(raw)?Math.max(0,Math.min(1,raw/100)):.25;
};
function allowed(){
 const main=q("field-sound-open");
 return main?main.getAttribute("aria-pressed")==="true"&&q("field-effects-enabled")?.getAttribute("aria-pressed")!=="false":read(key,"off")==="on";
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
const gearClips=new Map(),lastGear=new Map(),activeWild=new Set();
let soundGeneration=0;
const gearNames=new Set(["pack-fabric","pack-buckle","pack-card","pack-tag","pack-swap","pack-book","book-paper","book-cover","book-twine"]);
function clipFor(name){
 if(!gearClips.has(name)){
  const clip=new Audio("gear-"+name+".wav?v=2");
  clip.preload="auto";clip.loop=false;clip.hidden=true;clip.id="gear-clip-"+name;clip.setAttribute("aria-hidden","true");
  document.body.appendChild(clip);
  gearClips.set(name,clip);
 }
 return gearClips.get(name);
}
function clipVolume(){return Math.min(1,volume()*2.05);}
function playGear(name,override,preview=false){
 if(!preview&&!(name.startsWith("book-")?q("journal-dialog")?.open:q("stump-dialog")?.open))return Promise.resolve(false);
 if(!gearNames.has(name)||!(typeof override==="boolean"?override:allowed())||document.hidden||volume()===0)return Promise.resolve(false);
 try{
  const now=performance.now();if(!preview&&now-(lastGear.get(name)??-9999)<135)return Promise.resolve(false);
  lastGear.set(name,now);
  const clip=clipFor(name);
  clip.volume=clipVolume();
  clip.currentTime=0;
  window.dispatchEvent(new CustomEvent("trail-gear-cue",{detail:{milliseconds:520}}));
  return Promise.resolve(clip.play()).then(()=>true,()=>false);
 }catch{return Promise.resolve(false);}
}
function stop(prefix){
 for(const [name,clip] of gearClips){if(!prefix||name.startsWith(prefix)){clip.pause();lastGear.delete(name);}}
 if(!prefix||prefix==="wild"){soundGeneration++;for(const g of activeWild)g.disconnect();activeWild.clear();}
}
function syncGearClips(){
 if(!allowed()||document.hidden||volume()===0)stop();
 for(const clip of gearClips.values())clip.volume=clipVolume();
}
function play(name,override){
 if((!kinds.has(name)&&!Object.hasOwn(creatureScores,name))||!(typeof override==="boolean"?override:allowed())||document.hidden||volume()===0)return false;
 if(gearNames.has(name)){void playGear(name,override);return true;}
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio)return false;
 try{
  soundContext??=new Audio();
  const c=soundContext,generation=soundGeneration,gear=name.startsWith("pack-")||name.startsWith("book-");
  const start=()=>{
  if(generation!==soundGeneration||!(typeof override==="boolean"?override:allowed())||document.hidden||volume()===0)return;
  const t=c.currentTime+.015;
  if(name.startsWith("pack-")||name.startsWith("book-")){if(t-lastPack<.024)return false;lastPack=t;}else{if(t-last<.16)return false;last=t;}
  const gain=c.createGain();gain.gain.value=volume()*(gear?1.68:.74);gain.connect(c.destination);activeWild.add(gain);
  if(gear)window.dispatchEvent(new CustomEvent("trail-gear-cue",{detail:{milliseconds:500}}));
  if(Object.hasOwn(creatureScores,name)){
   for(const [kind,dt,...args] of creatureScores[name]){
    (kind==="a"?air:whistle)(gain,t+dt,...args);
   }
  }else if(name==="book-paper"){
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
  setTimeout(()=>{if(activeWild.delete(gain))gain.disconnect();},1100);
  };
  if(c.state!=="running"){
   // Safari and some suspended tabs need the click to resume Web Audio before its clock can advance.
   if(!resuming)resuming=Promise.resolve(c.resume()).finally(()=>{resuming=null});
   resuming.then(start).catch(()=>{});
  }else start();
  return true;
 }catch{return false}
}
function prime(){
 if(q("field-sound-open")&&allowed()){for(const name of ["book-paper","pack-card","pack-tag","pack-swap","pack-book"])clipFor(name);}
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio||!allowed())return;
 try{soundContext??=new Audio();if(soundContext.state!=="running"&&!resuming)resuming=Promise.resolve(soundContext.resume()).catch(()=>{}).finally(()=>{resuming=null});}catch{}
}
window.WildlifeCue=Object.freeze({play,prime,playGear,stop});
document.addEventListener("DOMContentLoaded",()=>{
 const main=q("field-sound-open");
 if(main){
  const sync=()=>{save(key,main.getAttribute("aria-pressed")==="true"?"on":"off");syncGearClips();};
  new MutationObserver(sync).observe(main,{attributes:true,attributeFilter:["aria-pressed"]});
  q("field-volume")?.addEventListener("input",e=>{save(levelKey,e.target.value);syncGearClips();});
  document.addEventListener("visibilitychange",syncGearClips);
  q("journal-dialog")?.addEventListener("close",()=>stop("book-"));
  q("field-sound")?.addEventListener("close",()=>{if(!q("journal-dialog")?.open)stop("book-");if(!q("stump-dialog")?.open)stop("pack-");});
  const pack=q("stump-dialog");
  if(pack){
   pack.addEventListener("close",()=>stop("pack-"));
   pack.addEventListener("animationstart",e=>{
    if((e.animationName==="stump-tip-in"&&pack.classList.contains("opening"))||(e.animationName==="stump-flap-down"&&pack.classList.contains("closing")))play("pack-fabric");
    if(e.animationName==="stump-flap-up"&&pack.classList.contains("opening"))play("pack-buckle");
    if(e.animationName==="stump-journal-land")setTimeout(()=>{if(pack.open&&pack.classList.contains("opening"))play("pack-book");},610);
   });
   pack.addEventListener("animationend",e=>{
    if(e.animationName==="stump-spill"&&pack.open&&!pack.classList.contains("closing")){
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