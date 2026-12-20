(() => {
"use strict";
const items=[
 {id:"lantern",name:"Christmas Trail Lantern",use:"Light the next unfound hide in each Christmas bonus trail."},
 {id:"bell",name:"Sleigh Bell Charm",use:"Clip the brass bell to your backpack, just like your other travel charms."},
 {id:"ribbon",name:"Wayfinder Ribbon",use:"Give the walk arrows a gold outline on the regular trails. It won’t reveal a cache or a puzzle answer."}
];
const owner=()=>{try{return JSON.parse(localStorage.getItem("dolphintouch-little-wonders-expedition")||"null")?.player||""}catch{return ""}};
const suffix=name=>encodeURIComponent(String(name??"").trim().replace(/\s+/g," ").slice(0,40).toLowerCase());
const key=name=>"dolphintouch-sleigh-presents-v1:"+suffix(name);
const clean=n=>Number.isSafeInteger(n)&&n>=0?n:0;
function state(name=owner()){
 try{const s=JSON.parse(localStorage.getItem(key(name))||"null"),caught=clean(s?.caught),opened=Math.min(caught,clean(s?.opened));
  return {caught,opened,lantern:s?.lantern===true,ribbon:s?.ribbon===true};
 }catch{return {caught:0,opened:0,lantern:false,ribbon:false}}
}
function change(name,apply){
 if(suffix(name)!==suffix(owner()))return false;
 try{
  const s=state(name);if(apply(s)===false)return false;
  localStorage.setItem(key(name),JSON.stringify(s));return true;
 }catch{return false}
}
const count=(s,i)=>Math.floor((s.opened+items.length-1-i)/items.length);
const pending=s=>s.caught-s.opened;
const unlocked=(id,name=owner())=>{const i=items.findIndex(e=>e.id===id);return i>=0&&count(state(name),i)>0};
const lanternOn=()=>unlocked("lantern")&&state().lantern;
const addCatch=name=>change(name,s=>{if(s.caught>=Number.MAX_SAFE_INTEGER)return false;s.caught++});
const routeGlow=()=>document.documentElement.classList.toggle("sleigh-wayfinder-on",unlocked("ribbon")&&state().ribbon);
const create=(tag,val,cls)=>{const n=document.createElement(tag);if(val)n.textContent=val;if(cls)n.className=cls;return n};
const button=(label,run)=>{const n=create("button",label);n.type="button";n.onclick=run;return n};
const img=(src,cls)=>{const n=create("img",null,cls);n.src=src;n.alt="";n.decoding="async";return n};
const prize=id=>"christmas-sleigh-prize-"+id+".webp";
const boxes=new WeakMap();let view,previous;
function resync(){
 routeGlow();document.querySelectorAll("#stump-dialog,#regionalBackpack").forEach(p=>renderPocket(p));
 document.dispatchEvent(new Event("sleigh-present-options"));
}
function renderPocket(pack){
 if(!pack.open)return;
 const stump=pack.querySelector(".stump-scene");if(!stump)return;
 const name=owner(),s=state(name);
 let view=boxes.get(pack);
 if(!view){
  const details=create("details",null,"sleigh-pocket"),summary=create("summary"),body=create("div",null,"sleigh-pocket-items"),note=create("p",null,"sleigh-pocket-note");
  note.setAttribute("role","status");details.append(summary,body,note);stump.after(details);
  view={details,summary,body,note};boxes.set(pack,view);
 }
 const {details,summary,body,note}=view;
 summary.textContent="Christmas pocket"+(pending(s)?" · "+pending(s)+" wrapped":"");
 body.replaceChildren();
 if(pending(s))body.append(button("Open presents",()=>{pack.close();open(document.getElementById(pack.id==="stump-dialog"?"pack-jump":"regionalPackOpen"));}));
 if(!s.opened&&!pending(s)){body.append(create("p","Presents you catch in Santa’s Sleigh Catch will wait here to be opened."));return}
 for(const [i,item] of items.entries()){
  const n=count(s,i);if(!n)continue;
  const card=create("article",null,"sleigh-pocket-item"),copy=create("div"),title=create("h3",item.name);
  copy.append(title,create("p",item.use));
  if(n>1)copy.append(create("small",n+" found · reusable"));
  if(item.id==="bell"){
   const kit=window.TrailBackpackCharms;
   if(kit?.addControl){
    const refresh=()=>suffix(owner())===suffix(name)?kit.available(name):[];
    kit.addControl(copy,{name,owned:refresh(),id:"sleigh-bell",refresh,update:message=>{
     kit.render(stump,name,refresh());renderPocket(pack);note.textContent=message;
     body.querySelector(".trail-charm-use")?.focus({preventScroll:true});
    }});
   }
  }else if(item.id==="lantern"){
   const entry=document.querySelector(".xmas-entry");
   const enable=button(s.lantern?"Turn off the Christmas lantern":"Use the Christmas lantern",()=>{
    if(!change(name,x=>{x.lantern=!x.lantern})){note.textContent="This browser couldn’t save the lantern setting.";return;}
    resync();
    if(!s.lantern){const trail=document.querySelector(".xmas-entry");if(trail){pack.close();trail.click();return;}}
    note.textContent=s.lantern?"Christmas lantern turned off.":"Lantern on. It will pick out an unfound hide when the Christmas trails are open.";
    body.querySelector('[data-sleigh-use="lantern"]')?.focus({preventScroll:true});
   });
   enable.dataset.sleighUse="lantern";enable.setAttribute("aria-pressed",String(s.lantern));copy.append(enable);
   if(s.lantern&&entry)copy.append(button("Take the lantern to the Christmas trail",()=>{pack.close();entry.click()}));
  }else{
   const use=button(s.ribbon?"Turn off the path glow":"Use the Wayfinder Ribbon",()=>{
    if(!change(name,x=>{x.ribbon=!x.ribbon})){note.textContent="This browser couldn’t save the ribbon setting.";return;}
    resync();note.textContent=s.ribbon?"Walk arrows are back to normal.":"Walk arrows on the regular trail now have a gold outline.";
    body.querySelector('[data-sleigh-use="ribbon"]')?.focus({preventScroll:true});
   });use.dataset.sleighUse="ribbon";use.setAttribute("aria-pressed",String(s.ribbon));copy.append(use);
  }
  card.append(img(prize(item.id),"sleigh-gift-prize"),copy);body.append(card);
 }
}
function build(){
 if(view)return view;
 const d=create("dialog",null,"sleigh-unpack"),h=create("h2","Open presents");h.id="sleigh-unpack-title";d.setAttribute("aria-labelledby",h.id);
 const queue=create("p",null,"sleigh-unpack-queue"),art=create("div",null,"sleigh-unpack-art"),note=create("p",null,"sleigh-unpack-note");note.setAttribute("role","status");
 const action=button("Unwrap the next present",unwrap),close=button("Close presents",()=>d.close());close.autofocus=true;
 d.append(h,queue,art,note,action,close);document.body.append(d);
 d.addEventListener("close",()=>{if(previous?.isConnected)previous.focus({preventScroll:true});previous=null;});
 view={d,queue,art,note,action,close,owner:"",last:null};return view;
}
function draw(){
 const {queue,art,note,action,last}=view,s=state(view.owner),left=pending(s),item=last===null?null:items[last];
 if(!item)art.replaceChildren();
 queue.textContent=left?left+(left===1?" present waiting to open":" presents waiting to open"):"No unopened presents";
 action.disabled=!left;
 if(item){const prizeArt=img(prize(item.id),"sleigh-gift-prize");art.replaceChildren(prizeArt);art.className="sleigh-unpack-art just-opened";note.textContent="You found the "+item.name+". "+item.use;}
 else if(left){art.className="sleigh-unpack-art";art.replaceChildren(img("christmas-sleigh-gift-"+(s.opened%items.length+1)+".webp"));note.textContent="Open one wrapped present at a time. Your finds go in your Christmas pocket.";}
 else note.textContent="Catch presents in Santa’s Sleigh Catch. Your opened gifts stay in your backpack.";
}
function unwrap(){
 const name=view.owner;view.last=null;
 let i;
 if(!change(name,s=>{if(!pending(s))return false;i=s.opened%items.length;s.opened++;})){
  view.note.textContent="No present was opened. If you still have a parcel, check your explorer and try again.";return;
 }
 view.last=i;draw();resync();
 if(!pending(state(name)))view.close.focus({preventScroll:true});
}
function open(opener){
 const v=build();if(v.d.open)return;
 previous=opener;v.owner=owner();v.last=null;draw();v.d.showModal();
}
function boot(){
 const init=pack=>new MutationObserver(()=>renderPocket(pack)).observe(pack,{attributes:true,attributeFilter:["open"]});
 document.querySelectorAll("#stump-dialog,#regionalBackpack").forEach(init);routeGlow();
}
window.TrailSleighLoot={addCatch,open,pending:name=>pending(state(name)),unlocked,lanternOn,owner,profileChanged:resync};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
 window.addEventListener("storage",e=>{if(e.key===null||e.key===key(owner())||e.key==="dolphintouch-little-wonders-expedition")resync()});
})();
