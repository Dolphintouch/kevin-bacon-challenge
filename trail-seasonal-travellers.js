/* Limited-time in-game travellers. Dates are Brisbane time; keepsakes do not expire. */
(() => {
 "use strict";
 const saveKey="dolphintouch-little-wonders-expedition";
 const prefix="dolphintouch-seasonal-travellers-v1:";
 const dates=[
  {id:"christmas-bell",theme:"christmas",title:"The Christmas Bell",event:"Christmas lantern hunt",year:"2026",
   start:"2026-12-19T00:00:00+10:00",end:"2026-12-27T00:00:00+10:00",dates:"Until 26 December · Brisbane time",
   site:"wood-bridge",place:"Lanternwood Footbridge",x:82,y:60,
   hint:"Cross the old footbridge in Lanternwood. Look for a red ribbon tied to the rail.",
   tap:"Look at the red ribbon",story:"Someone tied a tiny brass bell to the rail with a faded red ribbon. It’s quiet now, but you can imagine it ringing for each traveller who crosses.",
   record:"Found on the old Lanternwood footbridge."},
  {id:"first-light",theme:"newyear",title:"The First Light Traveller",event:"New Year starlight hunt",year:"2027",
   start:"2026-12-31T00:00:00+10:00",end:"2027-01-08T00:00:00+10:00",dates:"31 December to 7 January · Brisbane time",
   site:"ridge-ledge",place:"Starlight Viewfinder Ledge",x:82,y:79,
   hint:"Climb to the viewfinder at Starlight Ridge. A tiny star glints among the stones below it.",
   tap:"Look for the little star",story:"A silver comet streaks across the midnight-blue tag. On its reverse is a little sunrise: a reminder that there’s always another trail to try.",
   record:"Found beneath the viewfinder at Starlight Ridge."}
 ].map(t=>({...t,from:Date.parse(t.start),until:Date.parse(t.end)}));
 const active=()=>dates.find(t=>t.from<=Date.now()&&Date.now()<t.until);
 const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt)n.textContent=txt;if(cls)n.className=cls;return n};
 const btn=(txt,run,cls)=>{const n=el("button",txt,cls);n.type="button";n.addEventListener("click",run);return n};
 const owner=n=>encodeURIComponent(String(n??"").trim().replace(/\s+/g," ").slice(0,40).toLowerCase());
 const explorer=()=>{try{return JSON.parse(localStorage.getItem(saveKey)||"{}")?.player||""}catch{return ""}};
 const foundBy=who=>{try{const list=JSON.parse(localStorage.getItem(prefix+owner(who))||"[]");return Array.isArray(list)?list.filter(id=>dates.some(t=>t.id===id)):[]}catch{return []}};
 const has=(t,name=explorer())=>foundBy(name).includes(t.id);
 let serial=0,scene=null,banner=null,last="",boundary=0;
 const tagsvg=(t)=>{
  const n=el("span",null,"season-tag-art");n.setAttribute("aria-hidden","true");
  const id="st-traveller-art-"+ ++serial,red=t.theme==="christmas";
  const center=red?
  '<path d="M37 70q0-11 8-15 8 4 8 15 1 8 5 11H32q5-4 5-11Z" fill="#efbc59" stroke="#8b5b29" stroke-width="2"/><path d="M41 83q4 8 9 0" fill="#fbe79b"/><path d="M45 54q-12-14-19-5 9 7 19 5Zm0 0q11-14 19-6-8 8-19 6Z" fill="#77b395" stroke="#36644d" stroke-width="1.5"/><circle cx="45" cy="52" r="4" fill="#c64057"/><path d="M21 34l2 7 7 2-7 2-2 7-2-7-7-2 7-2zM66 58l1 5 5 1-5 1-1 5-1-5-5-1 5-1z" fill="#fae6bf" opacity=".72"/><path d="M17 98Q40 84 69 96" fill="none" stroke="#fbdea5" stroke-opacity=".67" stroke-width="1.4"/>' :
  '<path d="M28 79q26-18 31-28M23 65q19-4 34-14M40 85q11-18 19-31" fill="none" stroke="#aeefff" stroke-width="2.3" stroke-linecap="round"/><path d="M60 39l2.8 8.3 9.2.5-7.1 5.5 2.2 8.8-7.1-5-7.3 5 2.5-8.8-6.9-5.5 8.7-.5z" fill="#fff4bd" stroke="#d0b6ef" stroke-width="1.5"/><path d="M16 98q34-14 55-5" fill="none" stroke="#ce97e0" stroke-width="2.5"/><path d="M45 93a8 8 0 0 1 14-2" fill="#ffcf93"/><circle cx="25" cy="46" r="2" fill="#fef7e1"/><circle cx="73" cy="71" r="1.8" fill="#9de9e0"/>';
  n.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 116"><defs><linearGradient id="'+id+'" x2="100%" y2="100%"><stop stop-color="'+(red?"#913f52":"#213d78")+'"/><stop offset=".55" stop-color="'+(red?"#59283e":"#433361")+'"/><stop offset="1" stop-color="'+(red?"#3e2b3f":"#1f425b")+'"/></linearGradient></defs><path d="M38 11a7 7 0 1 1 14 0v12H38Z" fill="none" stroke="#d8b477" stroke-width="4"/><path d="M34 14h22l20 15v69q0 10-10 10H24q-10 0-10-10V29Z" fill="url(#'+id+')" stroke="'+(red?"#ecc080":"#d6c6ee")+'" stroke-width="2.8"/><path d="M34 20h22l13 11v64q0 7-6 7H27q-6 0-6-7V31Z" fill="none" stroke="#ffe5b0" stroke-opacity=".35"/><circle cx="45" cy="27" r="3.1" fill="#162331" stroke="#ffe1a0"/>'+center+'</svg>';
  return n;
 };
 const tagArt=t=>{
  if(t.theme!=="christmas")return tagsvg(t);
  const holder=el("span",null,"season-tag-art season-christmas-real-tag");
  holder.setAttribute("aria-hidden","true");
  const art=el("img");
  art.src="christmas-bell-travel-bug.webp";art.alt="";art.decoding="async";
  art.addEventListener("error",()=>holder.replaceChildren(tagsvg(t)),{once:true});
  holder.append(art);
  return holder;
 };
 const theme=(node,t)=>{node.dataset.season=t.theme;return node};
 const packEls=()=>Array.from(document.querySelectorAll("#stump-dialog,#regionalBackpack"));
 const inserted=new WeakMap();
 function updatePack(pack){
  if(!pack.open)return;
  let box=inserted.get(pack);const records=dates.filter(t=>has(t));
  if(!records.length){if(box)box.hidden=true;return;}
  if(!box){
   box=el("details",null,"season-collection");
   box.append(el("summary","Seasonal Travel Bugs"),el("div",null,"season-collection-list"));
   pack.querySelector(".stump-scene")?.after(box);inserted.set(pack,box);
  }
  box.hidden=false;const fingerprint=records.map(t=>t.id).join(",");
  if(box.dataset.records===fingerprint)return;
  box.dataset.records=fingerprint;
  const list=box.lastElementChild;
  list.replaceChildren(...records.map(t=>{
   const card=theme(el("article",null,"season-diary-card"),t);
   const words=el("div");
   words.append(el("strong",t.title),el("small",t.year+" keepsake · "+t.record));
   card.append(tagArt(t),words);return card;
  }));
 }
 function cleanScene(){
  if(!scene)return;
  for(const node of scene.nodes||[])node.remove();
  scene.nodes=[];scene.rendered="";
 }
 function renderScene(){
  if(!scene)return;
  const t=active();
  const done=t&&has(t,scene.player());
  const stamp=t&&t.site===scene.site?t.id+":"+String(done):"";
  if(scene.rendered===stamp)return;
  cleanScene();scene.rendered=stamp;
  if(!stamp||!t)return;
  const christmasEntry=()=>document.querySelector(".xmas-entry");
  const openChristmas=()=>{
   const entry=christmasEntry();
   if(entry&&!entry.disabled)entry.click();
  };
  function ribbonArt(marker){
   const ribbon=el("img",null,"season-ribbon-art");
   ribbon.src="christmas-bell-ribbon.webp";ribbon.alt="";ribbon.decoding="async";
   ribbon.addEventListener("error",()=>marker.replaceChildren(el("span",null,"season-glint")),{once:true});
   marker.append(ribbon);
  }
  if(done){
   if(t.theme==="christmas"){
    const entry=christmasEntry(),label="Open the Christmas bonus trails";
    const ribbon=theme(entry?btn("",openChristmas,"season-hunt-marker"):el("span",null,"season-hunt-marker"),t);
    if(entry){ribbon.setAttribute("aria-label",label);ribbon.title=label;}
    else{ribbon.dataset.decorative="true";ribbon.setAttribute("aria-hidden","true");}
    ribbon.style.left=t.x+"%";ribbon.style.top=t.y+"%";
    ribbonArt(ribbon);scene.markers.append(ribbon);scene.nodes.push(ribbon);
    if(entry){const shortcut=theme(btn(label,openChristmas,"quiet season-inspect"),t);scene.foot.append(shortcut);scene.nodes.push(shortcut);}
   }
   return;
  }
  const [x,y]=[t.x,t.y],key=owner(scene.player());
  const marker=theme(btn("",()=>{if(t.theme==="christmas"&&has(t,scene?.player()))openChristmas();else inspect();},"season-hunt-marker"),t);
  marker.style.left=x+"%";marker.style.top=y+"%";marker.setAttribute("aria-label",t.tap);
  marker.title=t.tap;
  if(t.theme==="christmas"){
   const ribbon=el("img",null,"season-ribbon-art");
   ribbon.src="christmas-bell-ribbon.webp";ribbon.alt="";ribbon.decoding="async";
   ribbon.addEventListener("error",()=>marker.replaceChildren(el("span",null,"season-glint")),{once:true});
   marker.append(ribbon);
  }else marker.append(el("span",null,"season-glint"));
  const clue=theme(btn(t.tap,inspect,"quiet season-inspect"),t);
  scene.markers.append(marker);scene.foot.append(clue);scene.nodes.push(marker,clue);
  let panel;
  function inspect(){
   if(!scene||scene.site!==t.site||active()?.id!==t.id||owner(scene.player())!==key){tick();return;}
   if(panel?.isConnected){panel.querySelector("button")?.focus();return;}
   panel=theme(el("section",null,"season-inspection"),t);
   const words=el("div");
   const heading=el("h3",t.title);
   const badge=el("p",t.event+" · "+t.year,"season-kicker");
   const status=el("p",t.story,"season-description");status.setAttribute("role","status");
   const claim=btn("Add this Travel Bug to my backpack",()=>{
    if(active()?.id!==t.id||!scene||owner(scene.player())!==key){tick();return;}
    const name=scene.player(),list=foundBy(name);
    if(!list.includes(t.id))try{localStorage.setItem(prefix+key,JSON.stringify([...list,t.id]));}catch{status.textContent="This browser couldn’t save this Travel Bug. Try again before the hunt ends.";return;}
    clue.hidden=claim.hidden=true;
    if(t.theme==="christmas"&&christmasEntry()){marker.setAttribute("aria-label","Open the Christmas bonus trails");marker.title="Open the Christmas bonus trails";}
    else marker.hidden=true;
    status.textContent=t.title+" is in your backpack under Seasonal Travel Bugs. You can keep it after the hunt ends.";
    packEls().forEach(updatePack);
    refreshBanner();
    close.focus();
   },"season-claim");
   const close=btn("Back to the trail",()=>{
    panel.remove();if(has(t,scene.player())){scene.rendered="";renderScene();}else marker.focus({preventScroll:true});
   },"quiet");
   words.append(badge,heading,status,claim);
   if(t.theme==="christmas"&&christmasEntry())words.append(btn("Open the Christmas bonus trails",openChristmas,"quiet"));
   words.append(close);
   panel.append(tagArt(t),words);
   scene.foot.append(panel);scene.nodes.push(panel);
   claim.focus({preventScroll:true});panel.scrollIntoView({block:"nearest",behavior:"auto"});
  }
 }
 function refreshBanner(){
  const host=document.querySelector("#painted-trail .painted-intro");
  if(!host)return;
  const t=active();
  if(!t){banner?.remove();banner=null;return;}
  const stamp=t.id+":"+String(has(t))+":"+owner(explorer());
  if(banner?.dataset.event===stamp)return;
  const previous=banner;
  banner=theme(el("aside",null,"season-event-banner"),t);
  banner.dataset.event=stamp;banner.setAttribute("aria-label",t.event);
  const mark=tagArt(t),words=el("div");
  words.append(el("strong",t.event),el("small",t.dates));
  if(has(t))words.append(el("p","✓ Traveller found. Your tag is in the backpack."));
  else{
   const hint=el("details",null,"season-event-hint");
   hint.append(el("summary","Read the trail clue"),el("p",t.hint));
   words.append(hint);
  }
  banner.append(mark,words);
  if(previous?.isConnected)previous.replaceWith(banner);else host.after(banner);
 }
 function tick(){
  const t=active()?.id||"";
  if(t!==last){last=t;refreshBanner();renderScene();}
  clearTimeout(boundary);
  const now=Date.now();
  const next=dates.flatMap(t=>[t.from,t.until]).filter(x=>x>now).sort((a,b)=>a-b)[0];
  if(next)boundary=setTimeout(tick,Math.min(next-now+30,2147483647));
  packEls().forEach(updatePack);
 }
 function mount(config){
  cleanScene();scene={...config,nodes:[],rendered:""};
  refreshBanner();renderScene();tick();
 }
 const init=()=>{
  for(const pack of packEls())new MutationObserver(()=>updatePack(pack)).observe(pack,{attributes:true,attributeFilter:["open"]});
  refreshBanner();tick();
  document.addEventListener("visibilitychange",()=>{if(!document.hidden){refreshBanner();tick()}});
  window.addEventListener("storage",event=>{
   if(event.key===null||event.key===saveKey||event.key.startsWith(prefix)){
    refreshBanner();
    if(scene){scene.rendered="";renderScene();}
    tick();
   }
  });
 };
 window.TrailSeasonalTravellers={mount};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});
 else init();
})();

