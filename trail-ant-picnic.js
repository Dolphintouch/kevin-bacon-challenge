/* Optional Lanternwood picnic. Keepsake lives in one independent local slot per explorer. */
(() => {
"use strict";
const key = owner => "dolphintouch:au:ant-picnic:v1:"+encodeURIComponent(String(owner ?? ""));
const item = Object.freeze({
 k:"picnic:seed-charm",kind:"reef",name:"Lanternwood Seed Charm",
 image:"trail-ant-seed.svg?v=painted-1",description:"A tiny brass seed the ants uncovered during your Lanternwood picnic. A keepsake, not a swap."
});
function hasCharm(owner){
 try{return localStorage.getItem(key(owner))==="1";}catch{return false;}
}
function auItem(owner){return hasCharm(owner)?item:null;}
function node(tag,cls,copy){
 const el=document.createElement(tag);
 if(cls)el.className=cls;
 if(copy)el.textContent=copy;
 return el;
}
function button(copy,cls,click){
 const el=node("button",cls,copy);el.type="button";el.addEventListener("click",click);return el;
}
function open({opener,getPlayer=()=>"",getProvisions=()=>({}),takeMagnifier,onClaim}={}){
 if(document.getElementById("trail-ant-picnic")?.open)return;
 const owner=getPlayer(),supplies=getProvisions()||{};
 const dialog=node("dialog","trail-ant-picnic");dialog.id="trail-ant-picnic";
 dialog.setAttribute("aria-labelledby","trail-ant-picnic-title");
 const heading=node("h2",null,"A picnic by Lanternwood Creek");heading.id="trail-ant-picnic-title";
 const close=button("Back to the trail","quiet",()=>dialog.close());close.autofocus=true;
 const top=node("div","picnic-top");top.append(heading,close);
 const scene=node("div","picnic-scene");scene.setAttribute("aria-hidden","true");
 const stump=node("div","picnic-stump"),cloth=node("div","picnic-cloth");
 if(supplies.sandwich)cloth.append(node("i","picnic-bread"));
 if(supplies.water)cloth.append(node("i","picnic-water"));
 stump.append(cloth,node("span","picnic-crumb"));
 for(const key of ["rug","tea","biscuits","basket","fruit","crackers"])if(supplies[key]){
  const prop=node("img","pam-picnic-extra pam-picnic-"+key);prop.alt="";prop.src="trail-pam-"+key+".svg";prop.draggable=false;stump.append(prop);
 }
 const lens=node("div","picnic-lens");lens.hidden=true;
 const view=node("div","picnic-glass"), magnified=node("i","picnic-close-crumb"), seed=node("img","picnic-discovered");
 seed.alt="";seed.src=item.image;seed.hidden=true;
 view.append(magnified,seed);
 for(let i=0;i<5;i++){
  const ant=node("span","picnic-ant");ant.style.setProperty("--ant",String(i));view.append(ant);
 }
 lens.append(view);stump.append(lens);scene.append(stump);
 const lunch=supplies.sandwich&&supplies.water?"Your sandwich and bottle of water are on the stump.":
  supplies.sandwich?"Your sandwich is resting on the picnic cloth.":
  supplies.water?"Your bottle of water is beside you. There’s a spare crumb on the cloth.":
  "There’s a cloth on the stump and a spare crumb from a pretend sandwich.";
 const extras=[supplies.rug?"handmade rug":null,supplies.tea?"tea flask":null,supplies.biscuits?"biscuit tin":null,supplies.basket?"picnic basket":null,supplies.fruit?"fresh fruit":null,supplies.crackers?"cheese and cracker board":null].filter(Boolean);
 const status=node("p","picnic-status","The creek goes quiet. "+lunch+(extras.length?" Your "+extras.join(", ")+" "+(extras.length===1?"rests":"rest")+" beside you.":""));status.setAttribute("role","status");
 const actions=node("div","picnic-actions");
 const note=node("p","picnic-note","Just a pretend picnic. Out on real trails, leave wildlife to find its own food.");
 let stage="rest",timer=0;
 const crumb=button("Leave a crumb","cache-action",()=>{
  if(stage!=="rest")return;
  stage="crumb";scene.dataset.crumb="";crumb.hidden=true;inspect.hidden=false;
  status.textContent="The crumb lands beside a crack in the wood. There’s something small moving near it.";
  inspect.focus();
 });
 const inspect=button("Look through the magnifier","cache-action",()=>{
  if(stage!=="crumb")return;
  stage="look";inspect.disabled=true;
  try{takeMagnifier?.();}catch{/* The picnic can still use its displayed spare lens. */}
  lens.hidden=false;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  status.textContent=reduced?"Several ants gather beside the crumb.":"Tiny ants hurry along the grain and tug at the crumb.";
  const reveal=()=>{
   if(!dialog.open||stage!=="look")return;
   stage="clue";seed.hidden=false;scene.dataset.found="";inspect.hidden=true;
   if(hasCharm(owner)){
    status.textContent="The ants clear away the crumb. The little seed glints again; you already have your keepsake.";
    close.focus();
   }else{
    status.textContent="The ants move the crumb, and a tiny brass seed catches the light in the crack.";
    keep.hidden=false;keep.focus();
   }
  };
  if(reduced)reveal();else timer=window.setTimeout(reveal,2250);
 });
 inspect.hidden=true;
 const keep=button("Keep the Seed Charm","cache-action",()=>{
  if(stage!=="clue")return;
  if(getPlayer()!==owner){status.textContent="Your explorer changed. Reopen the picnic to keep the charm.";return;}
  try{localStorage.setItem(key(owner),"1");}
  catch{status.textContent="This browser couldn’t save the charm. You can try again or return to the trail.";return;}
  stage="kept";keep.hidden=true;status.textContent="Lanternwood Seed Charm tucked into your backpack.";
  close.focus();onClaim?.(item);
 });
 keep.hidden=true;
 actions.append(crumb,inspect,keep);
 dialog.append(top,scene,status,actions,note);document.body.append(dialog);
 dialog.addEventListener("close",()=>{
  window.clearTimeout(timer);dialog.remove();
  if(opener?.isConnected)opener.focus({preventScroll:true});
 },{once:true});
 dialog.showModal();
}
function openSunset({opener,getProvisions=()=>({})}={}){
 if(document.getElementById("trail-sunset-picnic")?.open)return;
 const provisions=getProvisions()||{};
 const dialog=node("dialog","trail-ant-picnic trail-sunset-picnic");
 dialog.id="trail-sunset-picnic";dialog.setAttribute("aria-labelledby","trail-sunset-title");
 const title=node("h2",null,"A sunset picnic at Moonwater Headland");title.id="trail-sunset-title";
 const exit=button("Back to the headland","quiet",()=>dialog.close());exit.autofocus=true;
 const top=node("div","picnic-top");top.append(title,exit);
 const picture=node("figure","sunset-picnic-view"),painting=node("img","sunset-picnic-art");
 painting.src="moonwater-sunset-picnic.webp";
 painting.alt="From a grassy lookout, sunset paints a gold path across the open sea.";
 painting.width=1200;painting.height=800;
 const glint=node("span","sunset-water-glint");glint.setAttribute("aria-hidden","true");
 picture.append(painting,glint);
 const prose=node("p","sunset-picnic-copy","The last light turns the water gold. There’s nowhere you have to be for a moment.");
 dialog.append(top,picture,prose);
 if(Object.keys(provisions).some(k=>provisions[k]===true)){
  const supplies=node("ul","sunset-picnic-supplies");
  supplies.setAttribute("aria-label","Your picnic supplies");
  for(const [key,name] of [["sandwich","Packed sandwich"],["water","Bottle of water"],["tea","Tea flask and enamel cup"],["rug","Handmade picnic rug"],["biscuits","Tin of oat biscuits"],["basket","Woven picnic basket"],["fruit","Fresh picnic fruit"],["crackers","Cheese and cracker board"]]){
   if(!provisions[key])continue;
   const item=node("li"),img=node("img");
   img.alt="";img.src=key==="sandwich"?"trail-picnic-sandwich.webp":key==="water"?"trail-picnic-water.webp":"trail-pam-"+key+".svg";
   item.append(img,node("span",null,name));supplies.append(item);
  }
  dialog.append(supplies);
 }else dialog.append(node("p","picnic-note","You’re welcome to just sit and watch. There’s nothing you need to bring."));
 document.body.append(dialog);
 dialog.addEventListener("close",()=>{dialog.remove();if(opener?.isConnected)opener.focus({preventScroll:true});},{once:true});
 dialog.showModal();
}
window.TrailAntPicnic=Object.freeze({open,openSunset,hasCharm,auItem});
})();

