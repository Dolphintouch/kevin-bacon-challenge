(() => {
"use strict";
const stops={
 tide:{tab:"Moonlit beach",name:"Tide wish",note:"Leave a few words on the sand if you like, then watch the water carry them away.",action:"Send it with the tide",alt:"A moonlit beach with a low wave and pale sand."},
 ferns:{tab:"Fern hollow",name:"Breeze in the ferns",note:"Take a moment among the broad ferns and let a little breeze stir the hollow.",action:"Let the breeze through",alt:"A leafy moonlit hollow with ferns in the foreground."},
 pool:{tab:"Freshwater pool",name:"Moon over a freshwater pool",note:"Touch the pool or use the button below and watch the moonlight spread in rings.",action:"Send a ripple",alt:"An enclosed freshwater pool reflecting moonlight between mossy banks."}
};
const q=id=>document.getElementById(id),make=(tag,cls)=>{const n=document.createElement(tag);if(cls)n.className=cls;return n};
const stage=q("stage"),picture=q("scene"),effects=q("effects"),input=q("wish"),sand=q("sand"),act=q("act");
const motion=matchMedia("(prefers-reduced-motion: reduce)"),ns="http://www.w3.org/2000/svg";
let current="tide",generation=0,plate=0;
const status=t=>q("result").textContent=t;
const file=k=>"natural-magic-"+k+".webp";
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function settle(el,frames,options){
 if(motion.matches||!el.animate)return Promise.resolve();
 return el.animate(frames,options).finished.catch(()=>{});
}
function clear(){
 generation++;
 stage.getAnimations?.({subtree:true}).forEach(a=>a.cancel());
 effects.replaceChildren();sand.style.opacity="";
 return generation;
}
function drawWords(){
 const value=input.value.trim().slice(0,55);
 sand.textContent=value;sand.hidden=!value||current!=="tide";
}
input.addEventListener("input",()=>{
 if(current==="tide"){clear();drawWords();status("");}
});
function show(key){
 if(!Object.hasOwn(stops,key))return;
 clear();current=key;stage.dataset.scene=key;status("");
 q("wish-controls").hidden=key!=="tide";q("pool-touch").hidden=key!=="pool";drawWords();
 const data=stops[key],token=++plate;
 q("place").textContent=data.name;q("place-note").textContent=data.note;act.textContent=data.action;
 for(const b of q("stops").children)b.setAttribute("aria-current",b.dataset.stop===key?"location":"false");
 // The themed CSS background remains usable if the decorative plate is unavailable.
 picture.hidden=true;picture.alt=data.alt;
 const art=new Image();art.src=file(key);
 art.decode().then(()=>{
  if(token===plate){picture.src=art.src;picture.hidden=false;}
 },()=>{if(token===plate){picture.hidden=true;picture.removeAttribute("src");}});
}
function point(cls,x,y){
 const n=make("span",cls);n.style.left=x+"%";n.style.top=y+"%";effects.append(n);return n;
}
function wave(){
 const n=document.createElementNS(ns,"svg");
 n.setAttribute("class","tide-water");n.setAttribute("viewBox","0 0 1000 330");n.setAttribute("preserveAspectRatio","none");
 const p=document.createElementNS(ns,"path");
 p.setAttribute("d","M0 69 C120 100 200 59 284 53 S485 99 566 76 715 40 807 63 941 72 1000 45 V330H0Z");
 p.setAttribute("fill","#82bcca");p.setAttribute("fill-opacity",".53");p.setAttribute("stroke","#d5f1ed");p.setAttribute("stroke-opacity",".7");p.setAttribute("stroke-width","2");
 const q2=document.createElementNS(ns,"path");
 q2.setAttribute("d","M0 106 C118 132 205 80 287 78 S476 123 574 105 717 62 803 88 925 102 1000 70");
 q2.setAttribute("fill","none");q2.setAttribute("stroke","#f2e7d0");q2.setAttribute("stroke-opacity",".54");q2.setAttribute("stroke-width","1.4");
 n.append(p,q2);effects.append(n);return n;
}
async function tide(){
 const token=clear(),water=wave();
 drawWords();
 const golden=Array.from({length:22},(_,i)=>point("fleck",34+(i*29%35),75+(i*13%18)/4));
 const noMotion=motion.matches;
 status(noMotion?"The tide has carried the wish away.":"The tide is sweeping the sand.");
 input.value="";
 const shown=settle(water,[{transform:"translateY(-17%) rotate(-7deg)",opacity:0},{transform:"translateY(-47%) rotate(-7deg)",opacity:.73,offset:.46},{transform:"translateY(11%) rotate(-7deg)",opacity:0}],{duration:2600,easing:"ease-in-out",fill:"both"});
 if(!sand.hidden)settle(sand,[{opacity:1},{opacity:.88,offset:.33},{opacity:0,filter:"blur(2px)"},{opacity:0}],{duration:1700,easing:"ease-in",fill:"both"});
 for(const [i,n] of golden.entries()){
  const drift=(i*13%73)-24, rise=-(14+i*19%111);
  if(noMotion){n.style.transform="translate("+drift/2+"px,"+rise/3+"px)";n.style.opacity=String(.34+(i%5)*.11);}
  else settle(n,[{opacity:0},{opacity:i%3?1:.65,offset:.45},{transform:"translate("+drift+"px,"+rise+"px) scale(.45)",opacity:0}],{duration:1470+i*23,delay:470+i*22,easing:"ease-out",fill:"both"});
 }
 await shown;
 if(token!==generation)return;
 sand.textContent="";sand.hidden=true;
 if(!noMotion){water.remove();status("The water pulls back, leaving the sand clear.");}
}
async function ferns(){
 const token=clear(),noMotion=motion.matches;
 if(!picture.hidden&&!noMotion)for(const right of [false,true]){
  const fern=make("img","fern-layer"+(right?" right":""));fern.alt="";fern.src=picture.src;effects.append(fern);
  settle(fern,[{transform:"rotate(0deg)"},{transform:"rotate("+(right?-.68:.82)+"deg)",offset:.43},{transform:"rotate("+(right?.21:-.24)+"deg)",offset:.74},{transform:"rotate(0deg)"}],{duration:2850,easing:"ease-in-out"});
 }
 const lights=Array.from({length:16},(_,i)=>point("mote",28+(i*47%61),36+(i*23%32)));
 status(noMotion?"A little light hangs between the ferns.":"A soft breeze bends the ferns.");
 if(noMotion){lights.forEach((n,i)=>n.style.opacity=String(.28+(i%5)*.12));return;}
 await Promise.all(lights.map((n,i)=>settle(n,[{opacity:0},{opacity:.68,offset:.51},{transform:"translate("+(13+i*17%55)+"px,-"+(12+i*9%55)+"px)",opacity:0}],{duration:1900+i*63,easing:"ease-in-out",fill:"both"})));
 if(token===generation){effects.replaceChildren();status("The hollow settles again.");}
}
async function pool(x=65.5,y=61){
 const token=clear(),noMotion=motion.matches;
 const rings=Array.from({length:4},()=>point("pool-ring",x,y));
 status(noMotion?"Rings of moonlight rest on the pool.":"A ripple spreads through the moonlight.");
 if(noMotion){
  rings.forEach((n,i)=>{n.style.transform="translate(-50%,-50%) scale("+(.38+i*.29)+")";n.style.opacity=String(.68-i*.11);});
  return;
 }
 await Promise.all(rings.map((n,i)=>settle(n,[{transform:"translate(-50%,-50%) scale(.13)",opacity:.76},{transform:"translate(-50%,-50%) scale(1.72)",opacity:0}],{duration:2050,delay:i*220,easing:"ease-out",fill:"both"})));
 if(token===generation){effects.replaceChildren();status("The moon comes back together in the still water.");}
}
q("pool-touch").addEventListener("click",e=>{
 if(current!=="pool")return;
 const rect=stage.getBoundingClientRect();
 if(e.detail&&rect.width&&rect.height)pool(clamp((e.clientX-rect.left)/rect.width*100,12,88),clamp((e.clientY-rect.top)/rect.height*100,40,85));
 else pool();
});
act.addEventListener("click",()=>({tide,ferns,pool})[current]());
for(const [key,data] of Object.entries(stops)){
 const b=make("button");b.type="button";b.dataset.stop=key;b.textContent=data.tab;
 b.addEventListener("click",()=>{if(current!==key)show(key);});q("stops").append(b);
}
motion.addEventListener?.("change",()=>{clear();drawWords();status("");});
window.addEventListener("pagehide",()=>{clear();input.value="";drawWords();status("");});
show("tide");
})();
