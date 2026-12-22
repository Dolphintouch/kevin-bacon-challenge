/* The community editions have one server-owned copy each. Personal travellers are unchanged. */
(()=>{
 "use strict";
 const API="https://lanternwood-trail-lobby.gleamingknoll128.chatgpt.site/api/community-kevins";
 const ROOT="dolphintouch-community-kevin-v1:", AU="dolphintouch-little-wonders-expedition";
 const REGIONS={au:"Australia",uk:"England",us:"United States",de:"Germany",nl:"Netherlands",sc:"Scotland"};
 const NAMES={"de:0":"The Millstone Hide","de:magic":"Moonfall Grotto Letterbox","de:de-lantern-step":"The Lantern Steps Hide","de:de-quartz-chest":"The Moonstone Ridge Chest","nl:magic":"Silverwater Garden Hide","nl:moment":"The Oystercatcher Hide","nl:full-nl-mill":"The Millkeeper’s Cache","nl:full-nl-fen":"The Fenkeeper’s Cache","sc:magic":"Moonbow Lochan Hide","sc:moment":"The Lantern Arch Hide","sc:rowan-gate-cache":"The Rowan Gate Tin","sc:eagle-crown-cache":"The Eagle’s Crown Tin"};
 const el=(tag,label,cls)=>{const e=document.createElement(tag);if(label!=null)e.textContent=label;if(cls)e.className=cls;return e};
 const button=(label,action)=>{const b=el("button",label,"trail-community-button");b.type="button";b.onclick=action;return b};
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const slug=v=>String(v||"").trim().replace(/\s+/g," ").slice(0,40).toLowerCase();
 function profile(){try{const p=JSON.parse(localStorage.getItem(AU)||"null")?.player;return slug(p||JSON.parse(localStorage.getItem("dolphintouch-europe-preview-player-v1")||"null"))}catch{return ""}}
 function secret(create=false){
  try{let k=localStorage.getItem(ROOT+encodeURIComponent(profile()))||"";
   if(/^[a-f0-9]{64}$/.test(k))return k;
   if(!create)return "";
   k=Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,"0")).join("");
   localStorage.setItem(ROOT+encodeURIComponent(profile()),k);
   return k;
  }catch{return ""}
 }
 async function request(body){
  const key=secret(),headers={...key?{"X-Kevin-Key":key}:{}};
  if(body)headers["Content-Type"]="application/json";
  if(body&&!key)throw new Error("Join the shared travel bugs first.");
  const r=await fetch(API+(body?"/move":""),{method:body?"POST":"GET",headers,body:body&&JSON.stringify(body),credentials:"omit",cache:"no-store"});
  let data;try{data=await r.json()}catch{throw new Error("The shared travel ledger is temporarily unavailable. Your solo game is safe.")}
  if(!r.ok)throw Object.assign(new Error(data.error||"The ledger could not be reached."),{status:r.status});
  if(!Array.isArray(data.tags)||!data.caches)throw new Error("The shared travel ledger is unavailable.");
  return data;
 }
 const communityName=t=>"Community Kevin #"+t.id;
 const picture=t=>{const img=el("img",null,"trail-community-tag");img.src="kevin-passport-"+t.id+".webp";img.alt=communityName(t);img.loading="lazy";return img};
 const place=(data,c)=>c?((NAMES[c]||data.caches[c]||"Trail cache")+" · "+(REGIONS[c.split(":")[0]]||"Trail")):"On the trail";
 const location=(data,t)=>t.mine?"In your travelling backpack":t.carriedBy?"Being carried by "+t.carriedBy:"Waiting at "+place(data,t.cache);
 const privacy="These six are shared virtual travellers, separate from your own Kevins and the real-world travel bugs. Only anonymous explorer labels, fictional cache locations and journey times appear in the public book. One traveller at a time; after seven days undropped, it returns to its last cache.";
 let serial=0;
 function historyText(data,event){
  const day=new Intl.DateTimeFormat(undefined,{dateStyle:"medium"}).format(new Date(event.at));
  return (event.action==="pick"?"Collected by "+event.alias:event.action==="drop"?"Left by "+event.alias:"Returned to the last cache")+" · "+place(data,event.cache)+" · "+day;
 }
 function openLedger(opener){
  const dialog=el("dialog",null,"trail-community-dialog");dialog.setAttribute("aria-label","Community Kevin journey book");
  const head=el("header",null,"trail-community-head");head.append(el("h2","Community Kevin journey book"),button("Close book",()=>dialog.close()));
  const body=el("section",null,"trail-community-paper");dialog.append(head,body);document.body.append(dialog);
  dialog.addEventListener("close",()=>{dialog.remove();if(opener?.isConnected)opener.focus({preventScroll:true})},{once:true});
  dialog.showModal();let data=null,which=0,page=0;
  const show=()=>{
   const t=data.tags[which];body.replaceChildren(el("p","Six travellers, one shared world.","trail-community-kicker"));
   const nav=el("div",null,"trail-community-nav"),prev=button("‹ Previous Kevin",()=>{which--;page=0;show()}),next=button("Next Kevin ›",()=>{which++;page=0;show()});
   prev.disabled=which===0;next.disabled=which===data.tags.length-1;nav.append(prev,el("strong",(which+1)+" / "+data.tags.length),next);
   const hero=el("div",null,"trail-community-line"),info=el("div");info.append(el("h3",communityName(t)),el("p",location(data,t)));if(t.carriedBy)info.append(el("small","Last stop: "+place(data,t.lastCache)));
   hero.append(picture(t),info);body.append(nav,hero);
   const history=[...t.history].reverse(),pages=Math.max(1,Math.ceil(history.length/4)),list=el("ol",null,"trail-community-log");
   if(!history.length)list.append(el("li","The journey is waiting to begin."));
   for(const event of history.slice(page*4,page*4+4))list.append(el("li",historyText(data,event)));
   body.append(el("h3","Journey notes"),list);
   if(pages>1){const p=button("‹ Newer",()=>{page--;show()}),n=button("Older ›",()=>{page++;show()});p.disabled=page===0;n.disabled=page>=pages-1;const controls=el("div",null,"trail-community-nav");controls.append(p,el("small","Page "+(page+1)+" of "+pages),n);body.append(controls)}
   const refresh=button("Refresh journeys",load);body.append(refresh,el("small",privacy));
  };
  async function load(){body.replaceChildren(el("p","Opening the shared journey book…"));try{data=await request();if(!dialog.open)return;which=Math.min(which,data.tags.length-1);show()}catch(e){body.replaceChildren(el("p",e.message),button("Try again",load))}}
  load();
 }
 const panels=new WeakMap(), packPanels=new WeakMap();
 function cache(anchor,region,area,signed){
  if(!anchor)return;let panel=panels.get(anchor);
  if(!signed){if(panel){panel.hidden=true;panel.open=false;panel.dataset.cache=""}return}
  const id=region+":"+area;
  if(!panel){panel=el("details",null,"trail-community-cache");const summary=el("summary","Community Kevins · shared travel bugs"),body=el("div",null,"trail-community-body");panel.append(summary,body);anchor.before(panel);panels.set(anchor,panel);panel._body=body;panel.addEventListener("toggle",()=>{if(panel.open&&!panel.hidden)refresh(panel)})}
  if(!panel.isConnected&&anchor.parentNode)anchor.before(panel);panel.hidden=false;if(panel.dataset.cache!==id){panel.dataset.cache=id;panel.open=false;panel._body.replaceChildren()}
 }
 async function refresh(panel,message=""){
  const cache=panel.dataset.cache,body=panel._body,owner=profile(),job=++serial;panel._job=job;body.replaceChildren(el("p","Checking the shared ledger…"));
  try{
   const data=await request();if(panel._job!==job||panel.dataset.cache!==cache||profile()!==owner||!panel.isConnected)return;
   if(!own(data.caches,cache)){body.replaceChildren(el("p","This particular hide is not part of the shared journey."));return;}
   body.replaceChildren(el("p","One shared copy of each Community Kevin travels from explorer to explorer. Your personal tags stay separate."));
   const available=data.tags.filter(t=>t.cache===cache||t.mine);
   if(!secret()){
    body.append(el("p",privacy),button("Join shared travel bugs",()=>{if(!secret(true)){body.append(el("p","This browser could not save your explorer key."));return}refresh(panel,"You've joined the shared journey.")}));
   }
   const notice=el("p",message);notice.setAttribute("role","status");
   if(!available.length)body.append(el("p","No community Kevin is here or in your backpack right now. Check the journey book to see where they are."));
   else {
    const choose=el("select"),label=el("label","Traveller at this hide"),card=el("div",null,"trail-community-line");label.append(choose);
    for(const t of available){const o=el("option",communityName(t)+(t.mine?" · carrying":" · inside this cache"));o.value=String(t.id);choose.append(o)}
    const draw=()=>{const t=available.find(x=>x.id===Number(choose.value))||available[0];const info=el("div");info.append(el("strong",communityName(t)),el("small",location(data,t)));card.replaceChildren(picture(t),info);
     if(!secret())return;
     const act=button(t.mine?"Leave Kevin in this cache":"Pick up Kevin",async()=>{
      if(owner!==profile()||cache!==panel.dataset.cache){refresh(panel,"Your trail changed. Choose again.");return}
      act.disabled=true;choose.disabled=true;notice.textContent="Updating the shared ledger…";
      try{await request({id:t.id,cache,action:t.mine?"drop":"pick",version:t.version});refresh(panel,t.mine?"Kevin is now waiting for another explorer.":"Kevin is in your travelling backpack.");document.dispatchEvent(new CustomEvent("trail-community-kevin-moved"))}catch(e){refresh(panel,e.message)}
     });info.append(act);
    };
    body.append(label,card);choose.onchange=draw;draw();
   }
   body.append(button("Open journey book",e=>openLedger(e.currentTarget)),button("Refresh",()=>refresh(panel)),notice);
  }catch(e){if(panel._job===job)body.replaceChildren(el("p",e.message),button("Try again",()=>refresh(panel)))}
 }
 function backpack(panel){
  if(packPanels.has(panel))return packPanels.get(panel);
  const details=el("details",null,"trail-community-pack");details.append(el("summary","Community Kevins · shared travellers"));const body=el("div",null,"trail-community-body");details.append(body);packPanels.set(panel,details);
  const refresh=async()=>{body.replaceChildren(el("p","Checking your shared travel tags…"));try{const data=await request();if(!details.isConnected)return;body.replaceChildren();const ownTag=data.tags.find(t=>t.mine);if(ownTag){const row=el("div",null,"trail-community-line"),info=el("div");info.append(el("strong",communityName(ownTag)),el("p","Carrying · leave in any signed community cache"));row.append(picture(ownTag),info);body.append(row)}else body.append(el("p","You're not carrying a community Kevin. Find one in a signed cache."));if(!secret())body.append(button("Join shared travel bugs",()=>{if(secret(true))refresh();else body.append(el("p","Could not save your explorer key."))}));body.append(button("Open journey book",e=>openLedger(e.currentTarget)),button("Refresh",refresh),el("small",privacy))}catch(e){body.replaceChildren(el("p",e.message),button("Try again",refresh))}};
  details.addEventListener("toggle",()=>{if(details.open)refresh()});document.addEventListener("trail-community-kevin-moved",()=>{if(details.isConnected&&details.open)refresh()});
  return details;
 }
 function mountAtlas(){const host=document.querySelector("#community-kevin-atlas");if(host)host.append(button("Community Kevin journey book",e=>openLedger(e.currentTarget)))}
 window.TrailSharedKevins=Object.freeze({cache,backpack,openLedger});
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mountAtlas,{once:true});else mountAtlas();
})();
