(() => {
"use strict";
const mounts=new WeakMap();
const create=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el};
const plain=name=>String(name||"").trim().toLowerCase().slice(0,40);
function mount({stage,spots,markers,active,slot,player,button}){
 mounts.get(stage)?.();
 if(!active)return;
 const key=slot+":pineglade-cache-v1";
 const read=()=>{try{return JSON.parse(localStorage.getItem(key)||"null")}catch{return null}};
 const signed=()=>read()?.signed===true;
 const stillOwner=()=>{try{
  const value=JSON.parse(localStorage.getItem("dolphintouch-little-wonders-expedition")||"null");
  return plain(value?.player)===plain(player);
 }catch{return false}};
 const lantern=create("button","pineglade-lantern");
 lantern.type="button";lantern.setAttribute("aria-label","Turn the old brass lantern dial");lantern.setAttribute("aria-pressed","false");
 const art=create("img");art.src="us-pineglade-lantern.webp";art.alt="";lantern.append(art);
 const status=create("span","trail-moment-live");status.setAttribute("role","status");
 const turn=button("Turn the old brass lantern dial",start);
 turn.dataset.trailTone="read";
 const search=button("Look beneath the flat rock",open);
 search.dataset.trailTone="find";search.className="pineglade-search";search.hidden=!signed();
 const pin=button("⌕",open);pin.className="hotspot pineglade-cache-pin";pin.setAttribute("aria-label","Look beneath the flat rock");pin.title="Look beneath the flat rock";pin.hidden=!signed();
 pin.style.setProperty("--x","81%");pin.style.setProperty("--y","72%");
 spots.append(lantern,pin);markers.append(turn,search,status);
 const dialog=create("dialog","pineglade-cache");
 const title=create("h2",null,"The Pinecone Cache");title.id="pineglade-cache-title";dialog.setAttribute("aria-labelledby",title.id);
 const close=button("Back to the glade",()=>dialog.close());
 const shot=create("img");shot.src="us-pineglade-cache-open.webp";shot.alt="An open little cache beneath the flat slate, with a rolled paper log and a brass pinecone charm.";
 const log=create("p","pineglade-cache-log");const message=create("p");message.setAttribute("role","status");
 const sign=button("Sign the private logbook",()=>{
  if(signed()){refresh();return}
  if(!stillOwner()){message.textContent="Your explorer changed. Nothing was signed.";return}
  try{localStorage.setItem(key,JSON.stringify({signed:true,name:player||null}));}
  catch{message.textContent="This browser couldn’t sign the log or save a charm. Nothing was added.";return}
  refresh();close.focus({preventScroll:true});
  message.textContent="Brass Pinecone Charm saved in your backpack. It’s yours to keep.";
 });
 const intro=create("p",null,"The fireflies settle along the rock’s rim. A dry recess holds a tiny logbook and a brass keepsake.");
 dialog.append(title,shot,intro,log,sign,close,message);document.body.append(dialog);
 let activeScene=true,opener,timer,layer;
 dialog.addEventListener("close",()=>{if(activeScene&&opener?.isConnected)opener.focus({preventScroll:true})});
 function refresh(){
  const entry=read();log.textContent=entry?.signed===true?(entry.name?"Signed by "+entry.name:"Signed by an unnamed explorer"):"Private logbook · stays in this browser";
  sign.disabled=entry?.signed===true;sign.textContent=sign.disabled?"✓ Logbook signed":"Sign the private logbook";
 }
 function open(e){
  if(!activeScene||dialog.open)return;
  opener=e.currentTarget;message.textContent="";refresh();dialog.showModal();(sign.disabled?close:sign).focus({preventScroll:true});
 }
 function clear(){clearTimeout(timer);layer?.remove();layer=null}
 function start(){
  if(!activeScene)return;
  clear();
  stage.classList.add("pineglade-lantern-on");
  lantern.setAttribute("aria-pressed","true");
  layer=create("div","pineglade-flight");layer.setAttribute("aria-hidden","true");
  layer.append(create("span","pineglade-beam"));
  for(const [i,x,y,dx,dy] of [[0,66,62,13,10],[1,60,59,20,13],[2,69,55,12,17],[3,54,65,27,7],[4,73,57,9,14],[5,64,68,18,3],[6,77,61,5,11]]){
   const bead=create("span","pineglade-fly");for(const [k,v] of Object.entries({i,x:x+"%",y:y+"%",dx:dx+"cqw",dy:dy+"cqw"}))bead.style.setProperty("--"+k,v);layer.append(bead);
  }
  stage.append(layer);turn.textContent="Turn the lantern dial again";status.textContent="The old lamp wakes. Fireflies answer across the glade.";
  const reveal=()=>{if(!activeScene)return;stage.classList.add("pineglade-cache-revealed");search.hidden=false;pin.hidden=false;status.textContent="The fireflies light a narrow space beneath the flat rock."};
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){layer.dataset.still="true";reveal()}
  else timer=setTimeout(reveal,1550);
 }
 lantern.addEventListener("click",start);
 mounts.set(stage,()=>{activeScene=false;clear();lantern.remove();pin.remove();turn.remove();search.remove();status.remove();stage.classList.remove("pineglade-lantern-on","pineglade-cache-revealed");if(dialog.open)dialog.close();dialog.remove();mounts.delete(stage)});
}
window.PinegladeLantern={mount};
})();
