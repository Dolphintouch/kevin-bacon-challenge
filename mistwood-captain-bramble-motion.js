(() => {
"use strict";
const title="Captain Bramble";
const quote="“Mind the basket. The wind’s in a good mood today.”";
const motion=matchMedia("(prefers-reduced-motion: reduce)");
const reduced=()=>motion.matches;
const flights=new Set(["balloon-day","balloon-sunset"]);
const active=new WeakMap();
function node(tag,cls,content){
 const n=document.createElement(tag);
 n.className=cls;
 if(content)n.textContent=content;
 return n;
}
function button(label,cls,action){
 const b=node("button",cls,label);
 b.type="button";b.addEventListener("click",action);return b;
}
function reset(stage){
 const scene=active.get(stage);if(!scene)return;
 clearTimeout(scene.timer);scene.nod?.cancel();scene.idle?.cancel();motion.removeEventListener?.("change",scene.updateMotion);scene.mounted.forEach(n=>n.remove());active.delete(stage);
}
function install(stage,controls,stop){
 const carry=active.get(stage)?.carry;
 reset(stage);
 if(stop!=="balloon-mooring"&&carry!==stop)return;
 const speech=node("p","mistwood-captain-speech");
 speech.setAttribute("role","status");
 controls.after(speech);
 const scene={speech,mounted:[speech]};active.set(stage,scene);
 if(carry===stop){greet(scene);return;}
 const art=node("img","mistwood-captain-art");
 art.alt="A barn owl in a wool scarf, with brass goggles pushed up on his forehead.";
 art.src="mistwood-captain-bramble.webp";art.draggable=false;
 const talk=()=>greet(scene);
 const figure=button("", "mistwood-captain-figure",talk);
 figure.setAttribute("aria-label","Greet Captain Bramble");figure.title="Greet Captain Bramble";
 figure.append(art,node("span","mistwood-captain-label",title));
 const option=button("Meet Captain Bramble","mistwood-captain-option",talk);
 option.dataset.trailTone="read";
 stage.append(figure);controls.append(option);
 scene.art=art;scene.mounted.push(figure,option);
 // Use the parent’s independent rotate/scale properties; the greeting nod
 // on the painted owl can play without interrupting this little perch motion.
 figure.style.transformOrigin="50% 88%";
 scene.updateMotion=()=>{
  scene.idle?.cancel();
  if(reduced())return;
  scene.idle=figure.animate?.([
   {rotate:"0deg",scale:"1 1",offset:0,easing:"ease-in-out"},
   {rotate:"-.7deg",scale:"1.005 1.013",offset:.19,easing:"ease-in-out"},
   {rotate:"0deg",scale:"1 1",offset:.38,easing:"ease-in-out"},
   {rotate:"1.7deg",scale:"1.008 1.01",offset:.55,easing:"ease-in-out"},
   {rotate:"1.5deg",scale:"1 1.004",offset:.70,easing:"ease-in-out"},
   {rotate:"0deg",scale:"1 1",offset:.84,easing:"ease-in-out"},
   {rotate:"0deg",scale:"1 1",offset:1}
  ],{duration:10300,iterations:Infinity});
 };
 motion.addEventListener?.("change",scene.updateMotion);
 scene.updateMotion();
}
function greet(scene){
 if(!scene.speech.hasChildNodes()){
  scene.speech.append(node("strong","mistwood-captain-speaker",title),document.createTextNode(" "+quote));
 }
 if(scene.art&&!reduced()){
  scene.nod?.cancel();
  scene.nod=scene.art.animate?.([
   {transform:"scale(1) rotate(0deg)"},
   {transform:"scale(1.016,1.023) rotate(-2deg)",offset:.23},
   {transform:"scale(1.029,.96) rotate(4deg)",offset:.58},
   {transform:"scale(1.007,1.009) rotate(-.8deg)",offset:.82},
   {transform:"scale(1) rotate(0deg)"}
  ],{duration:570,easing:"ease-in-out"});
 }
}
function board(stage,key,go){
 const scene=active.get(stage);
 if(!scene?.art||!flights.has(key))return false;
 if(scene.timer!=null)return true;
 greet(scene);
 const depart=()=>{
  scene.carry=key;go();
 };
 if(reduced())depart();else scene.timer=setTimeout(depart,630);
 return true;
}
window.MistwoodCaptainBramble={install,reset,board};
})();
