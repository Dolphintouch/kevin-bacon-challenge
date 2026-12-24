"use strict";
(() => {
 const swimmerArt={whale:"moonwater-humpback-reef-poses.webp",dolphin:"moonwater-dolphin-reef-poses.webp"};
 const logIds=["gear","kelp","cave","fern","ridge","dingo"], loot={
  kelp:[["kelp-token","Kelp Leaf Token","A tiny green enamel token, stamped with a curl of kelp.","kelp-token"]],
  cave:[["dolphin-charm","Silver Dolphin Charm","A curved silver dolphin, polished bright by the moon.","dolphin"],["blue-seaglass","Blue Sea-glass Pebble","A smooth piece of deep-blue sea glass, frosted by the sea.","glass"],["amber-shell","Amber Shell Token","An amber token with a tiny scallop shell set inside.","shell"],["moon-spiral","Moon-white Spiral","A pearly keepsake copied from a spiral in the cave wall.","spiral"]],
  fern:[["fern-medallion","Fernlight Medallion","A copper medallion with a fern pressed into its face.","fern-medallion"]],
  ridge:[["ridge-lens","Stargazer’s Lens","A smoky violet glass pendant that catches pinpoints of light.","ridge-lens"]]
 };
 const gear=[["snorkel-kit","Mask & snorkel","Use it with the flippers from the shore cache.","snorkel"],["flippers-kit","Pair of flippers","Use these with the snorkel at Moonwater Shoreline.","flippers"]];
 const gearLoot=Object.values(loot).flat();
 const ids=gearLoot.map(v=>v[0]), points=[1,3,2,2,3,2,3];
 const swags=()=>gearLoot.map(([legacy,name,description,art],i)=>({id:i+5,legacy,name,text:description,alt:name,points:points[i],src:icon(art)}));
 function defaultSwag(log,legacy){
  return (loot[log]||[]).filter(item=>!legacy.includes(item[0])).map(item=>ids.indexOf(item[0])+5);
 }
 function readBonus(data,len){
  const clean={};
  for(const k of Object.keys(loot)){
   const a=data?.[k];if(Array.isArray(a)&&a.length<=loot[k].length&&a.every(i=>Number.isInteger(i)&&i>=0&&i<len))clean[k]=a.slice();
  }
  return clean;
 }
 const clean=()=>({gear:0,guide:false,dolphin:false,logs:[],kept:[]});
 function checked(x){
  const allow=(v,list)=>Array.isArray(v)?[...new Set(v.filter(i=>list.includes(i)))]:[];
  return {gear:Number.isInteger(x?.gear)&&x.gear>=0&&x.gear<=3?x.gear:0,guide:x?.guide===true,dolphin:x?.dolphin===true,logs:allow(x?.logs,logIds),kept:allow(x?.kept,ids)};
 }
 const marine=[
  {where:"coast",view:"coast-reef-kelp",name:"Yellowtail scad",kind:"Wildlife",hint:"Watch the silver school with yellow tails",text:"A silver school turns as one, and for a moment every little yellow tail catches the light.",x:77,y:39,plate:"moonwater-paint-scad.webp",facts:["In coastal waters around southern Australia, including parts of southern Queensland.","Its forked yellow tail is a useful clue. Look for the flash of the whole school as it turns.","https://australian.museum/learn/animals/fishes/yellowtail-scad-trachurus-novaezelandiae/"]},
  {where:"coast",view:"coast-reef-kelp",name:"Eastern blue groper",kind:"Wildlife",hint:"Look for the blue fish among the rocks",text:"A big blue fish noses along the rock, broad lips almost brushing the kelp.",x:21,y:64,plate:"moonwater-paint-groper.webp",facts:["Rocky coastal reefs from southern Queensland to eastern Victoria.","Adult males can be a deep navy or bright cobalt blue. Look for thick lips and heavy scales.","https://australian.museum/learn/animals/fishes/eastern-blue-groper-achoerodus-viridis/"]},
  {where:"coast",view:"coast-reef-dolphin",name:"Bottlenose dolphin",kind:"Wildlife",hint:"Watch the dolphin beyond the channel",text:"A bottlenose dolphin glides past in open water. You stay where you are and watch it go.",x:37,y:43,plate:"moonwater-paint-dolphin.webp",facts:["Indo-Pacific bottlenose dolphins occur in many of Australia’s inshore coastal waters.","Bottlenose dolphins use clicks to sense their surroundings and help find prey.","https://www.dcceew.gov.au/environment/marine/marine-species/cetaceans/whale-dolphins-sound"]},
  {where:"coast",view:"coast-reef-whale",name:"Humpback whale",kind:"Wildlife",hint:"Look up for the humpback’s long flipper",text:"A humpback hangs in the blue beneath a moonbeam. One long, pale flipper catches the light as the whale gently rocks.",x:28,y:33,plate:"moonwater-paint-whale.webp",facts:["Humpbacks migrate along Australia’s east and west coasts between Southern Ocean feeding grounds and warmer breeding waters.","A humpback’s long pectoral flippers are a useful feature to look for.","https://www.dcceew.gov.au/environment/marine/marine-species/cetaceans/whale-and-dolphin-watching"]}
 ];
 const scenes={
  "coast-reef-kelp":{title:"Moonwater Kelp Garden",art:"reef-kelp",alt:"A silver school and a large blue fish among moonlit kelp and sandstone.",text:"The surface ripples above you. Look through the kelp, or swim along the open channel.",parent:"coast-shore",steps:[["coast-reef-dolphin","Swim along the open channel",60,52]]},
  "coast-reef-dolphin":{title:"Dolphin Run",art:"reef-dolphin",alt:"A bottlenose dolphin crosses blue water between two rocky reefs.",text:"A dolphin passes beyond the rocks, then the channel opens into deeper blue.",parent:"coast-reef-kelp",steps:[["coast-reef-whale","Look into Moonwater Bay",78,53]]},
  "coast-reef-whale":{title:"Humpback Passage",art:"reef-whale-arch",alt:"A huge moonlit arch opens into a wide blue chamber in the sea cliff.",text:"A humpback drifts beside the arch, its long fins rocking gently. Watch it swim when you’re ready to follow.",parent:"coast-reef-dolphin",steps:[]},
  "coast-reef-hall":{title:"The Whale’s Sea Arch",art:"reef-whale-hall",alt:"A vast, blue, flooded chamber lies below a smaller opening high in the stone.",text:"The humpback keeps to the lower passage. Near the roof, the dolphin is blowing rings towards a smaller opening.",parent:"coast-reef-whale",steps:[]},
  "coast-reef-cave":{title:"The Moonpool Cave",art:"reef-cave",alt:"A glowing fictional cavern with a small weatherproof tin on a dry sandstone shelf.",text:"You surface in a little pocket above the whale’s passage. A brass clasp on the dry shelf catches the light.",parent:"coast-reef-hall",steps:[]}
 };
 const meta={
  gear:["Driftwood Gear Cache","A weatherproof case is tucked behind a silver driftwood log. Inside are a mask, snorkel and a pair of flippers.","gear"],
  kelp:["The Kelpkeeper Micro","A little screw-top capsule sits in a crevice beside the kelp. Inside is a rolled log and a compartment for a swap.","kelp"],
  cave:["Moonpool Cave Bonus Cache","The brass clasp lets go over a dry logbook and a compartment for swaps.","cave"],
  fern:["Fernlight Letterbox Cache","A small copper box is fitted beneath a root. A fern is stamped into the lid, with room for a logbook and a swap inside.","fern"],
  dingo:["The Sleeping Dingo Cache","A rolled logbook hides beneath the painted dingo. Sign it, then tuck it back without waking the sleeper.","dingo"],
  ridge:["Stargazer’s Stone Cache","A loose-looking stone lifts to reveal a weatherproof tin. Behind the stone there’s room for a dry little logbook and a swap.","ridge"]
 };
 const closed={
  gear:["A latch catches the moonlight behind the driftwood.","A closed olive gear case behind a driftwood log."],
  kelp:["There’s a tiny screw-top capsule wedged into the pale sandstone.","A closed waterproof capsule tucked in the kelp."],
  cave:["The scallop on the lid is just visible. The brass clasp is still shut.","A closed brass-edged geocache on a dry shelf in Moonpool Cave."],
  fern:["A small copper box fits neatly beneath the fern roots.","A closed copper box with a fern stamped into the lid."],
  dingo:["Something russet is curled up on the bark. Look closer: this little dingo is painted, and its stump is the hide.","Dolphintouch’s hand-painted sleeping dingo on its textured stump."],
  ridge:["Under the loose stone there’s a small tin with a tightly fitted lid.","A closed violet tin tucked under the sandstone."]
 };
 const openAlt={
  gear:"An open gear case with mask, snorkel, flippers and a paper log.",
  kelp:"The unscrewed capsule beside its waterproof log and green kelp token.",
  cave:"An open tin with a paper logbook, dolphin charm, sea glass and shell tokens.",
  fern:"An open copper box with a dry paper log and a fern medallion.",
  ridge:"An open tin beside the narrow paper log and smoky violet pendant."
 };
 const field={
  gear:["MW-01","Traditional · Small","Look where the dune grass meets driftwood. The case is tucked low, on the dry side."],
  kelp:["MW-02","Traditional · Micro","The kelp fronds hide the opening, but the capsule rests against pale sandstone near the bottom of the scene."],
  cave:["MW-03","Multi-cache final · Small","Watch the humpback enter the lower arch, then follow the dolphin’s rings upward. Inside the game cave, look for a brass glint on the right."],
  fern:["LW-01","Traditional · Small","Follow the old root down past the ferns. The lid is the colour of wet bark."],
  dingo:["LW-02","Traditional · Micro","Look on the mossy stones just above the creek, left of the lantern-lit path. This sleeper never moves."],
  ridge:["SR-01","Traditional · Micro","Look for the loose stone at the bend, where the wildflowers meet the bare rock."]
 };
 // The gear, journal inventory and fair-swap screens share the same painted item files.
 function icon(which){return "moonwater-item-"+which+"-painted.webp"}
 function inventory(s){
  return [...gear.filter((_,i)=>Boolean(s.gear&(1<<i))),...Object.values(loot).flat().filter(([id])=>s.kept.includes(id))].map(([k,name,description,art])=>({k:"reef:"+k,name,description,kind:"reef",image:icon(art),gear:k.endsWith("-kit")}));
 }
 function mount({get,save,visit,packChanged,player,refresh,trade}){
  const el=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;return e};
  const button=(label,on,main=false)=>{const b=el("button",label,main?"cache-action":"quiet");b.type="button";b.onclick=on;return b};
  const pic=(src,alt,cls)=>{const i=el("img",null,cls);i.src=src;i.alt=alt;return i};
  let trigger,cached=null,busy=0,refreshGear=false,opened=false;
  let callKind=null,callAudio=null;
  const soundOn=()=>!document.getElementById("map-dialog")?.open&&document.getElementById("field-sound-open")?.getAttribute("aria-pressed")==="true"&&
   document.getElementById("field-effects-enabled")?.getAttribute("aria-pressed")!=="false";
  const level=()=>Math.max(0,Math.min(1,Number(document.getElementById("field-volume")?.value??25)/100||0));
  // Separately controlled, very quiet music bed; NOAA calls remain independent.
  let oceanAudio=null,oceanContext=null,oceanGain=null,oceanButton=null,oceanActive=false,oceanWanted=true,oceanRun=0,oceanTimer=0;
  try{oceanWanted=sessionStorage.getItem("dolphintouch-ocean-music")!=="no"}catch{}
  const oceanMaster=()=>!document.getElementById("map-dialog")?.open&&!document.querySelector('.trail-backpack-music-toggle[aria-pressed="true"],.trail-shop-music button[aria-pressed="true"],.pam-glade-music-toggle[aria-pressed="true"]')&&document.documentElement.dataset.trailEntrance!=="welcome"&&!(window.parent!==window&&new URLSearchParams(location.search).has("book-chapter"))&&document.getElementById("field-sound-open")?.getAttribute("aria-pressed")==="true";
  const oceanLevel=()=>level()*.27;
  function oceanRamp(v,seconds){
   if(!oceanAudio)return;
   if(oceanGain&&oceanContext){
    const t=oceanContext.currentTime,g=oceanGain.gain;
    if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(t);else{g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);}
    g.linearRampToValueAtTime(v,t+seconds);
   }else oceanAudio.volume=v;
  }
  function oceanLabel(playing){
   if(!oceanButton||oceanButton.getAttribute("aria-pressed")===String(playing))return;
   oceanButton.textContent=playing?"♫ Ocean music on":"♫ Ocean music off";
   oceanButton.setAttribute("aria-pressed",String(playing));
  }
  function oceanStop(immediate=false,rewind=false){
   if(oceanTimer&&!immediate)return;
   if(!oceanTimer&&oceanAudio?.paused&&!immediate){oceanLabel(false);return;}
   const run=++oceanRun;clearTimeout(oceanTimer);oceanTimer=0;
   oceanLabel(false);
   if(!oceanAudio)return;
   oceanRamp(0,immediate?0:.3);
   const stop=()=>{if(run!==oceanRun)return;oceanAudio.pause();oceanTimer=0;if(rewind)try{oceanAudio.currentTime=0}catch{}};
   if(immediate||!oceanGain)stop();else oceanTimer=setTimeout(stop,320);
  }
  function syncOcean(){
   if(!oceanActive||!oceanWanted||!oceanMaster()||document.hidden||!level()){oceanStop(document.hidden||!oceanWanted||!level()||document.getElementById("field-sound-open")?.getAttribute("aria-pressed")!=="true");return;}
   clearTimeout(oceanTimer);oceanTimer=0;const run=++oceanRun;
   if(!oceanAudio){
    oceanAudio=new Audio("ocean-serenity.mp3");oceanAudio.preload="none";oceanAudio.loop=true;oceanAudio.volume=0;
    try{
     const C=window.AudioContext||window.webkitAudioContext;
     if(C){oceanContext=new C();oceanGain=oceanContext.createGain();oceanGain.gain.value=0;
      oceanContext.createMediaElementSource(oceanAudio).connect(oceanGain).connect(oceanContext.destination);oceanAudio.volume=1;}
    }catch{oceanGain=null;}
   }
   oceanContext?.resume().catch(()=>{});oceanRamp(oceanLevel(),oceanAudio.paused?1.5:.15);
   oceanLabel(true);
   if(oceanAudio.paused)oceanAudio.play().then(()=>{if(!oceanActive||!oceanWanted||!oceanMaster()||document.hidden||!level())oceanAudio.pause();}).catch(()=>{if(run===oceanRun)oceanLabel(false);});
  }
  function leaveOcean(){
   oceanActive=false;oceanButton=null;
   // go() immediately mounts the next reef room; don't restart music there.
   queueMicrotask(()=>{if(!oceanActive)oceanStop(false,false);});
  }
  window.addEventListener("pagehide",()=>oceanStop(true,true));
  function stopCall(){if(callAudio){callAudio.pause();callAudio.remove();callAudio=null;}callKind=null;}
  function syncCall(){
   if(!callAudio)return;
   callAudio.volume=level()*.92;
   if(!soundOn()||document.hidden||!level())callAudio.pause();
  }
  function listen(kind,note,asked=false){
   if(kind!==callKind||document.hidden)return;
   if(!soundOn()||!level()){
    if(asked)note.textContent="Turn on Sound at the top and enable sound effects to listen.";
    return;
   }
   if(!callAudio){
    callAudio=new Audio(kind==="whale"?"moonwater-humpback-calls.mp3":"moonwater-dolphin-calls.mp3");
    callAudio.hidden=true;callAudio.dataset.reefCall=kind;callAudio.preload="auto";
    callAudio.setAttribute("aria-hidden","true");document.body.append(callAudio);
   }
   syncCall();
   if(asked||callAudio.paused) {
    const playing=callAudio;
    playing.currentTime=0;
    playing.play().catch(()=>{if(asked&&playing===callAudio&&soundOn())note.textContent="The recording couldn’t play. Tap Listen to try again.";});
    if(asked)note.textContent=kind==="whale"?"Listen for the humpback’s low, drawn-out notes.":"Listen for the dolphin’s whistles and clicks.";
   }
  }
  document.addEventListener("visibilitychange",()=>{syncCall();syncOcean();});
  const bindSound=()=>{
   const observer=new MutationObserver(()=>{syncCall();syncOcean();});
   observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:["aria-pressed"]});
   for(const id of ["field-sound-open","field-effects-enabled"]){
    const b=document.getElementById(id);if(b)observer.observe(b,{attributes:true,attributeFilter:["aria-pressed"]});
   }
   document.getElementById("field-volume")?.addEventListener("input",()=>{syncCall();syncOcean();});
   const map=document.getElementById("map-dialog");if(map)observer.observe(map,{attributes:true,attributeFilter:["open"]});
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bindSound,{once:true});else bindSound();
  const dialog=el("dialog",null,"reef-cache-dialog"),heading=el("h2","Bonus cache"),close=button("Back to the trail",()=>dialog.close());
  dialog.id="reef-cache-dialog";heading.id="reef-cache-heading";dialog.setAttribute("aria-labelledby",heading.id);
  const header=el("div",null,"reef-cache-head"),content=el("div"),status=el("p",null,"reef-cache-status");status.setAttribute("role","status");
  header.append(heading,close);dialog.append(header,content,status);document.body.append(dialog);
  dialog.addEventListener("close",()=>{
   if(refreshGear){refreshGear=false;refresh();}
   if(trigger?.isConnected)trigger.focus({preventScroll:true});
  });
  const change=()=>{save();packChanged();};
  function draw(message=""){
   const c=meta[cached],info=field[cached];if(!c)return;
   dialog.dataset.cache=cached;dialog.dataset.stage=opened?"inside":"closed";
   const s=get(),signed=s.logs.includes(cached);heading.textContent=c[0];
   const listing=el("p",info[0]+" · "+info[1],"reef-cache-listing");
   if(!opened){
    if(cached==="dingo"){
     const face=pic("dingo-face.webp",closed.dingo[1],"reef-cache-art dingo-cache-photo");
     const caption=el("p","Hand-painted and photographed by Dolphintouch. ","dingo-cache-credit");
     const maker=el("a","See the real stump hide at Just Geocaching ↗");
     maker.href="https://justgeocaching.com/products/fox-diorama-geocache-hidden-screw-top-stump-container";
     maker.target="_blank";maker.rel="noopener noreferrer";caption.append(maker);
     let other=false;
     const turn=button("See the other side",()=>{
      other=!other;face.src=other?"dingo-back.webp":"dingo-face.webp";
      face.alt=other?"The other side of the sleeping dingo and painted bark hide.":closed.dingo[1];
      turn.textContent=other?"Back to the first view":"See the other side";
     });
     const lift=button("Twist open the stump lid",()=>{
      opened=true;draw();content.querySelector(".reef-cache-actions button:not(:disabled)")?.focus({preventScroll:true});
     },true);
     const actions=el("div",null,"reef-cache-actions");actions.append(turn,lift);
     content.replaceChildren(listing,face,el("p",closed.dingo[0]),caption,actions);
     status.textContent=signed?"Previously logged · look inside again any time.":"Found the painted hide.";
     return;
    }
    const [copy,alt]=closed[cached],image=pic("moonwater-close-"+cached+".webp",alt,"reef-cache-art");
    const lead=el("div",null,"reef-cache-lead");lead.append(image,el("p",copy));
    const lift=button(cached==="kelp"?"Unscrew the lid":"Open the cache",()=>{
     opened=true;draw();
     const first=content.querySelector("button:not(:disabled)");(first||close).focus({preventScroll:true});
     dialog.scrollTop=0;
    },true);
    const tail=el("div",null,"reef-cache-actions");tail.append(lift);
    content.replaceChildren(listing,lead,tail);status.textContent=signed?"Previously logged · you can open it again.":"Container found · open it to look inside.";
    return;
   }
   if(cached==="dingo"){
    const log=el("div",null,"dingo-cache-log"),title=el("strong","Sleeping Dingo Logbook");
    const line=el("p",signed?"✓ "+(player()||"Trail explorer")+" · Found it":"Your name goes on the next line.");
    log.append(title,line);
    const sign=button(signed?"✓ Logbook signed":"Sign the logbook",()=>{
     const live=get();if(live.logs.includes("dingo"))return;
     live.logs.push("dingo");
     if(save()===false){live.logs.pop();status.textContent="Your browser couldn’t save the log. Try again.";return;}
     packChanged();
     document.querySelector("[data-dingo-pin]")?.replaceChildren("✓");
     draw("Found it! Signed as "+(player()||"Trail explorer")+".");close.focus({preventScroll:true});
    },true);sign.disabled=signed;
    const tail=el("div",null,"reef-cache-actions");tail.append(sign,button("Look at the painted hide again",()=>{opened=false;draw();content.querySelector("button")?.focus();}));
    content.replaceChildren(listing,el("p",meta.dingo[1]),log,tail);
    status.textContent=message||(signed?"Already logged · optional side cache.":"Just a logbook in this one. No swap needed.");
    return;
   }
   const image=pic(cached==="cave"?"moonwater-cache-open.webp":"moonwater-inside-"+cached+".webp",openAlt[cached],"reef-cache-art");
   const lead=el("div",null,"reef-cache-lead");lead.append(image,el("p",c[1]));
   const contents=el("div",null,"reef-cache-goodies");
   const sign=button(signed?"✓ Logbook signed":"Sign logbook",()=>{
    const live=get();if(live.logs.includes(cached))return;
    live.logs.push(cached);change();draw("Found it! "+(player()?"Signed as "+player()+".":"Signed in your local logbook."));close.focus({preventScroll:true});
   },true);sign.disabled=signed;
   if(cached==="gear"){
    gear.forEach(([,name,desc,iconKey],i)=>{
     const row=el("section");const label=el("div");label.append(el("strong",name),el("p",desc));
     const take=button(s.gear&(1<<i)?"✓ In your backpack":"Take "+name,()=>{
      const live=get();live.gear|=1<<i;refreshGear=live.gear===3;change();draw(name+" packed.");close.focus({preventScroll:true});
     });
     take.disabled=Boolean(s.gear&(1<<i));label.append(take);row.append(pic(icon(iconKey),""),label);contents.append(row);
    });
   }else if(signed){
    const {takes,offers,worn=[]}=trade.contents(cached);
    if(!takes.length)contents.append(el("p","Nothing to swap in this cache. Your log is still signed."));
    else{
     contents.classList.add("reef-fair-swap");
     const lead=el("p","Take one item, leave one worth the same or more. Signing the log doesn’t require a swap.");
     const take=el("select"), offer=el("select");take.id="reef-swap-take";offer.id="reef-swap-offer";
     const label=(title,select)=>{const l=el("label",title);l.append(select);return l};
     const option=(value,title,disabled=false)=>{const o=el("option",title);o.value=value;o.disabled=disabled;return o;};
     take.append(option("","Choose what to take"),...takes.map(x=>option(String(x.slot),x.name+" · "+x.points+" pts")));
     const hint=el("p",null,"reef-swap-hint");hint.setAttribute("role","status");
     const preview=el("div",null,"reef-swap-preview");
     const confirm=button("Confirm swap",()=>{
      const a=takes.find(x=>String(x.slot)===take.value),b=offers.find(x=>String(x.slot)===offer.value);
      if(!a||!b)return;
      const result=trade.commit(cached,a,b);
      draw(result);close.focus({preventScroll:true});
     },true);
     function update(reset=false){
      const t=takes.find(x=>String(x.slot)===take.value),prev=offer.value;
      offer.replaceChildren(option("","Choose what to leave"),...offers.map(x=>option(String(x.slot),x.name+" · "+x.points+" pts",!!t&&(x.points<t.points||x.id===t.id))));
      if(!reset&&Array.from(offer.options).some(o=>o.value===prev&&!o.disabled))offer.value=prev;
      const o=offers.find(x=>String(x.slot)===offer.value);
      confirm.disabled=!t||!o||o.points<t.points||o.id===t.id;
      hint.textContent=t?(offers.some(o=>o.points>=t.points&&o.id!==t.id)?"Leave an item worth at least "+t.points+" points.":"Nothing in your backpack matches this value yet."):"Choose a piece of swag to see what you can leave.";
      preview.replaceChildren();
      for(const [prefix,x] of [["Take",t],["Leave",o]])if(x){const b=el("div");b.append(pic(x.src,""),el("span",prefix+" · "+x.name));preview.append(b);}
     }
     take.onchange=()=>update(true);offer.onchange=()=>update();update();
     contents.append(lead,label("Take from this cache",take),label("Leave from your backpack",offer),preview,hint,confirm);
     if(worn.length){
      const area=el("div");area.append(el("p","On your backpack · In use. Remove an item first if you want to offer it. No swap happens yet."));
      for(const x of worn)area.append(button(x.action+" "+x.name,()=>{
       const keep=take.value;
       draw(trade.removeWear(x.id));
       const next=content.querySelector("#reef-swap-take");if(next){next.value=keep;next.onchange();next.focus();}
      }));
      contents.append(area);
     }
    }
   }else contents.append(el("p","Sign the logbook to see the swag you can swap."));
   const tail=el("div",null,"reef-cache-actions");tail.append(sign);
   if(cached==="gear"&&s.gear===3)tail.append(button("Put on your gear and snorkel",()=>{refreshGear=false;dialog.close();visit("coast-reef-kelp");},true));
   content.replaceChildren(listing,lead,contents,tail);status.textContent=message||(signed?"Bonus find · does not change the main trail.":"Optional side cache");
  }
  function open(key,e){
   cached=key;opened=false;trigger=e?.currentTarget||document.activeElement;
   draw();if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
   content.querySelector("button")?.focus({preventScroll:true});
  }
  function cancel(stage){clearTimeout(busy);busy=0;leaveOcean();stopCall();stage.querySelectorAll(".reef-wake,.reef-shore-log,.reef-swimmer,.dingo-trail-hide").forEach(e=>e.remove());stage.removeAttribute("data-underwater");}
  function controls(at,{stage,foot,marker,control,note}){
   const s=get();
   if(at.startsWith("coast-reef-")){
    oceanActive=true;
    oceanButton=control("♫ Ocean music off",false,()=>{
     if(!oceanMaster()){note.textContent="Enable Sound at the top to hear Ocean Serenity.";return;}
     oceanWanted=!(oceanAudio&&!oceanAudio.paused&&oceanWanted);try{sessionStorage.setItem("dolphintouch-ocean-music",oceanWanted?"yes":"no")}catch{}syncOcean();
    });
    oceanButton.title="Ocean Serenity · generated with Treblo · very soft music";
    syncOcean();
   }
   const find=(key,label,x,y)=>{
    const run=e=>open(key,e), b=marker(label,"search",x,y,run);
    b.classList.add("reef-hide-pin");if(key==="dingo")b.dataset.dingoPin="";if(s.logs.includes(key))b.textContent="✓";
    control("Hint · "+field[key][0],false,()=>{note.textContent=field[key][2];});
    control(label,false,run);
   };
   if(at.startsWith("coast-reef-"))stage.dataset.underwater=at.endsWith("cave")?"cave":"water";
   if(at==="coast-shore"){
    stage.insertAdjacentHTML("beforeend",'<svg viewBox="0 0 126 56" class="reef-shore-log" aria-hidden="true"><defs><linearGradient id="mw-driftwood" x2="0" y2="1"><stop stop-color="#d8c4ad"/><stop offset=".65" stop-color="#9b7963"/><stop offset="1" stop-color="#664d43"/></linearGradient></defs><path d="M2 38 21 29l16-10 9 3 15-12 9 1 9-8 8 4 2 10 32-3 3 9-15 14-26 7-19-2-24 10-29 1Z" fill="url(#mw-driftwood)" stroke="#654b41" stroke-width="2"/><path d="M15 42q27-7 39-16l15-7 10 1-5 7 30-4 11-4M18 47q24-3 37-12l24-7m-9 12 20-2 20-10" fill="none" stroke="#734f45" stroke-width="1.5" opacity=".85"/></svg>');
    find("gear",s.logs.includes("gear")?"Revisit the driftwood gear cache":"Search the driftwood gear cache",78,80);
    if(s.gear===3)control("Snorkel into Moonwater Reef",true,()=>visit("coast-reef-kelp"));
   }
   if(at==="coast-reef-kelp")find("kelp","Search the tiny kelp hide",41,82);
   if(at==="wood-hollow"){
    find("fern","Search the hollow under the fern roots",64,81);
    const dingo=pic("dingo-face.webp","","dingo-trail-hide");
    dingo.setAttribute("aria-hidden","true");stage.append(dingo);
    find("dingo","Inspect the sleeping dingo",39,75);
   }
   if(at==="ridge-track")find("ridge","Search the loose stone by the track",88,79);
   if(at==="coast-reef-cave")find("cave","Inspect the Moonpool cave cache",77,54);
   const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
   function swimmer(type){
    const image=pic(swimmerArt[type],"","reef-swimmer reef-swimmer-"+type+" is-drifting");
    image.dataset.reefPose="";image.loading="eager";image.decoding="async";
    image.setAttribute("aria-hidden","true");stage.append(image);return image;
   }
   function follow(label,x,y,where){const go=()=>visit(where);marker(label,"move",x,y,go);control(label,true,go);}
   function rings(up){
    stage.querySelector(".reef-wake")?.remove();
    const wake=el("div",null,"reef-wake "+(up?"dolphin-rings":"whale-wake"));
    wake.setAttribute("aria-hidden","true");
    for(let i=0;i<(up?7:13);i++){
     const bubble=el("i");bubble.style.setProperty("--x",(up?33+i*7.2:16+i*4.9)+"%");bubble.style.setProperty("--y",(up?70-i*6.2:40+i*2.1)+"%");
     bubble.style.setProperty("--delay",(i*(up?.13:.10))+"s");wake.append(bubble);
    }
    stage.append(wake);
   }
   const kind=at==="coast-reef-dolphin"||at==="coast-reef-hall"?"dolphin":at==="coast-reef-whale"?"whale":null;
   if(kind)callKind=kind;
   if(at==="coast-reef-dolphin"){
    control("Listen to the dolphin",false,()=>listen("dolphin",note,true));
    listen("dolphin",note);
   }
   if(at==="coast-reef-whale"){
    const creature=swimmer("whale");
    listen("whale",note);
    const route=()=>follow("Swim into the wide sea arch",79,66,"coast-reef-hall");
    if(s.guide)route();
    const watch=control(s.guide?"Replay the humpback’s swim":"Watch the humpback swim into the arch",false,()=>{
     if(busy)return;watch.disabled=true;
     const pose=creature.classList.contains("is-drifting")?getComputedStyle(creature).transform:"";
     creature.style.setProperty("--reef-launch",pose||"translate(-50%,-50%) rotate(-3deg)");
     creature.classList.remove("is-swimming","has-left","is-drifting");void creature.getBoundingClientRect();rings(false);creature.classList.add("is-swimming");
     listen("whale",note);
     note.textContent="The humpback sweeps its tail and eases through the lower arch.";
     const found=()=>{busy=0;creature.classList.remove("is-swimming");creature.classList.toggle("has-left",!still);if(still)creature.classList.add("is-drifting");watch.disabled=false;watch.textContent="Replay the humpback’s swim";
      if(!get().guide){get().guide=true;change();route();}
      note.textContent=still?"The passage through the wide arch is open.":"The humpback disappears into the wide chamber. You can follow through the arch.";
     };
     if(still)found();else busy=setTimeout(found,3900);
    });
    control("Listen to the humpback",false,()=>listen("whale",note,true));
   }
   if(at==="coast-reef-hall"){
    const creature=swimmer("dolphin");
    listen("dolphin",note);
    const route=()=>follow("Follow the bubble rings up to Moonpool Cave",80,27,"coast-reef-cave");
    const ready=()=>get().dolphin||get().logs.includes("cave");
    if(ready())route();
    const watch=control(get().dolphin?"Replay the dolphin’s bubble rings":"Watch the dolphin blow bubble rings",false,()=>{
     if(busy)return;watch.disabled=true;
     const pose=getComputedStyle(creature).transform;
     creature.style.setProperty("--reef-launch",pose==="none"?"translate(-50%,-50%) rotate(-3deg)":pose);
     creature.classList.remove("is-swimming","has-left","is-drifting");void creature.getBoundingClientRect();rings(true);creature.classList.add("is-swimming");
     listen("dolphin",note);
     note.textContent="The dolphin sends a string of shimmering rings up towards the roof.";
     const found=()=>{busy=0;creature.classList.toggle("has-left",!still);creature.classList.remove("is-swimming");if(still)creature.classList.add("is-drifting");watch.disabled=false;watch.textContent="Replay the dolphin’s bubble rings";
      const already=ready();if(!get().dolphin){get().dolphin=true;change();}if(!already)route();
      note.textContent="The rings drift through a light-filled opening above the whale’s route. The cache cave is up there.";
     };
     if(still)found();else busy=setTimeout(found,1850);
    });
   }
   if(kind){
    const credits=el("a","Sound: NOAA Fisheries","reef-sound-credit");
    credits.href="https://www.fisheries.noaa.gov/national/science-data/sounds-ocean-mammals";
    credits.title="Bottlenose dolphin and humpback whale recordings, NOAA Fisheries Passive Acoustics Group; edited excerpts.";
    credits.target="_blank";credits.rel="noopener noreferrer";foot.append(credits);
   }
   if(at.startsWith("coast-reef-")){
    const music=el("small","Music: Ocean Serenity · Dolphintouch, made with Treblo","reef-sound-credit");foot.append(music);
    control("Surface at Moonwater Shoreline",false,()=>visit("coast-shore"));
   }
  }
  return {controls,cancel};
 }
 function writeLog(host,s){
  if(!host)return;
  host.replaceChildren();
  const label=document.createElement("summary");label.textContent="Bonus cache log · "+s.logs.length+" / "+logIds.length;host.append(label);
  const list=document.createElement("ul");
  if(!s.logs.length){const li=document.createElement("li");li.textContent="Bonus caches appear here after you sign their logbooks.";list.append(li);}
  for(const k of s.logs){const li=document.createElement("li");li.textContent="✓ "+field[k][0]+" · "+meta[k][0];list.append(li);}
  host.append(list);
 }
 window.MoonwaterSnorkel={clean,checked,marine,scenes,inventory,mount,writeLog,swags,defaultSwag,readBonus};
})();
