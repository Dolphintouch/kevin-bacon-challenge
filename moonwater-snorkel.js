"use strict";
(() => {
 const logIds=["gear","kelp","cave","fern","ridge"], loot={
  kelp:[["kelp-token","Kelp Leaf Token","A tiny green enamel token, stamped with a curl of kelp.","kelp"]],
  cave:[["dolphin-charm","Silver Dolphin Charm","A curved silver dolphin, polished bright by the moon.","dolphin"],["blue-seaglass","Blue Sea-glass Pebble","A smooth piece of deep-blue sea glass bundled in soft cloth.","glass"],["amber-shell","Amber Shell Token","A fan-shaped token with grooves like a little sunburst.","shell"],["moon-spiral","Moon-white Spiral","A pearly keepsake copied from a spiral in the cave wall.","spiral"]],
  fern:[["fern-medallion","Fernlight Medallion","A pressed copper fern from the hollow’s letterbox.","kelp"]],
  ridge:[["ridge-lens","Stargazer’s Lens","A smoky violet glass pendant that catches pinpoints of light.","glass"]]
 };
 const gear=[["snorkel-kit","Mask & snorkel","Use it with the flippers from the shore cache.","snorkel"],["flippers-kit","Pair of flippers","Use these with the snorkel at Moonwater Shoreline.","flippers"]];
 const ids=Object.values(loot).flat().map(v=>v[0]);
 const clean=()=>({gear:0,guide:false,logs:[],kept:[]});
 function checked(x){
  const allow=(v,list)=>Array.isArray(v)?[...new Set(v.filter(i=>list.includes(i)))]:[];
  return {gear:Number.isInteger(x?.gear)&&x.gear>=0&&x.gear<=3?x.gear:0,guide:x?.guide===true,logs:allow(x?.logs,logIds),kept:allow(x?.kept,ids)};
 }
 const marine=[
  {where:"coast",view:"coast-reef-kelp",name:"Yellowtail scad",kind:"Wildlife",hint:"Watch the silver school with yellow tails",text:"A silver school turns as one, and for a moment every little yellow tail catches the light.",x:77,y:39,plate:"moonwater-paint-scad.webp",facts:["In coastal waters around southern Australia, including parts of southern Queensland.","Its forked yellow tail is a useful clue. Look for the flash of the whole school as it turns.","https://australian.museum/learn/animals/fishes/yellowtail-scad-trachurus-novaezelandiae/"]},
  {where:"coast",view:"coast-reef-kelp",name:"Eastern blue groper",kind:"Wildlife",hint:"Look for the blue fish among the rocks",text:"A big blue fish noses along the rock, broad lips almost brushing the kelp.",x:21,y:64,plate:"moonwater-paint-groper.webp",facts:["Rocky coastal reefs from southern Queensland to eastern Victoria.","Adult males can be a deep navy or bright cobalt blue. Look for thick lips and heavy scales.","https://australian.museum/learn/animals/fishes/eastern-blue-groper-achoerodus-viridis/"]},
  {where:"coast",view:"coast-reef-dolphin",name:"Bottlenose dolphin",kind:"Wildlife",hint:"Watch the dolphin beyond the channel",text:"A bottlenose dolphin glides past in open water. You stay where you are and watch it go.",x:37,y:43,plate:"moonwater-paint-dolphin.webp",facts:["Indo-Pacific bottlenose dolphins occur in many of Australia’s inshore coastal waters.","Bottlenose dolphins use clicks to sense their surroundings and help find prey.","https://www.dcceew.gov.au/environment/marine/marine-species/cetaceans/whale-dolphins-sound"]},
  {where:"coast",view:"coast-reef-whale",name:"Humpback whale",kind:"Wildlife",hint:"Look up for the humpback’s long flipper",text:"A broad shadow rises towards the surface. One long pale flipper catches the moonlight before the whale turns out to sea.",x:39,y:28,plate:"moonwater-paint-whale.webp",facts:["Humpbacks migrate along Australia’s east and west coasts between Southern Ocean feeding grounds and warmer breeding waters.","A humpback’s long pectoral flippers are a useful feature to look for.","https://www.dcceew.gov.au/environment/marine/marine-species/cetaceans/whale-and-dolphin-watching"]}
 ];
 const scenes={
  "coast-reef-kelp":{title:"Moonwater Kelp Garden",art:"reef-kelp",alt:"A silver school and a large blue fish among moonlit kelp and sandstone.",text:"The surface ripples above you. Look through the kelp, or swim along the open channel.",parent:"coast-shore",steps:[["coast-reef-dolphin","Swim along the open channel",60,52]]},
  "coast-reef-dolphin":{title:"Dolphin Run",art:"reef-dolphin",alt:"A bottlenose dolphin crosses blue water between two rocky reefs.",text:"A dolphin passes beyond the rocks, then the channel opens into deeper blue.",parent:"coast-reef-kelp",steps:[["coast-reef-whale","Look into Moonwater Bay",78,53]]},
  "coast-reef-whale":{title:"Humpback Passage",art:"reef-whale",alt:"A humpback rises into moonbeams outside a blue-lit cavern entrance.",text:"The humpback stays out in the bay. Watch where its wake catches the light.",parent:"coast-reef-dolphin",steps:[]},
  "coast-reef-cave":{title:"The Moonpool Cave",art:"reef-cave",alt:"A glowing fictional cavern with a small weatherproof tin on a dry sandstone shelf.",text:"You surface in a little pocket beneath the rock. A brass clasp on the dry shelf catches the light.",parent:"coast-reef-whale",steps:[]}
 };
 const meta={
  gear:["Driftwood Gear Cache","A weatherproof case is tucked behind a silver driftwood log. Inside are a mask, snorkel and a pair of flippers.","gear"],
  kelp:["The Kelpkeeper Micro","A little screw-top capsule sits in a crevice beside the kelp. Inside is a rolled log and a tiny green token.","kelp"],
  cave:["Moonpool Cave Bonus Cache","The brass clasp lets go. The logbook is dry, and four little treasures gleam inside.","cave"],
  fern:["Fernlight Letterbox Cache","A small copper box is fitted beneath a root. A fern is stamped into the lid, with a dry logbook and a medallion inside.","fern"],
  ridge:["Stargazer’s Stone Cache","A loose-looking stone lifts to reveal a weatherproof tin. The old logbook is tucked beside a little violet lens.","ridge"]
 };
 const closed={
  gear:["A latch catches the moonlight behind the driftwood.","A closed olive gear case behind a driftwood log."],
  kelp:["There’s a tiny screw-top capsule wedged into the pale sandstone.","A closed waterproof capsule tucked in the kelp."],
  cave:["The scallop on the lid is just visible. The brass clasp is still shut.","A closed brass-edged geocache on a dry shelf in Moonpool Cave."],
  fern:["A small copper box fits neatly beneath the fern roots.","A closed copper box with a fern stamped into the lid."],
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
  cave:["MW-03","Multi-cache final · Small","Follow the humpback’s wake from open water. Inside the game cave, look for a brass glint on the right."],
  fern:["LW-01","Traditional · Small","Follow the old root down past the ferns. The lid is the colour of wet bark."],
  ridge:["SR-01","Traditional · Micro","Look for the loose stone at the bend, where the wildflowers meet the bare rock."]
 };
 const ICONS={
  snorkel:'<path d="M11 26q16-11 32 0v19q-7 10-15 1-8 9-17-1Z" fill="#71c8c4" stroke="#2b5c68" stroke-width="4"/><path d="M29 29v13M44 34h9l5-6V12h-5" fill="none" stroke="#e4c480" stroke-width="5" stroke-linecap="round"/>',
  flippers:'<path d="M14 18h12l-3 14 6 19-17 9-7-16 6-13ZM43 14l12 4-1 15 5 18-17 8-7-16 6-13Z" fill="#539eab" stroke="#245363" stroke-width="3"/><path d="m15 37 3 14m30-14 3 13" stroke="#d1e6d1" stroke-width="2"/>',
  kelp:'<path d="M32 57q-16-23 10-45 11 17-7 30-5 4-3 15Z" fill="#59936a" stroke="#d4bd78" stroke-width="3"/><path d="M33 51q1-17 10-30" fill="none" stroke="#d2d7a2" stroke-width="2"/>',
  dolphin:'<path d="M9 40q17-5 23-17l9-3 10 4 12 2-10 6q2 12-12 15l-6 10-4-12q-11-1-15-4l-7 10 1-9-6-6Z" fill="#a9c8c7" stroke="#4c7c89" stroke-width="2"/><path d="m33 26-7-13 16 8" fill="#a9c8c7"/><circle cx="48" cy="28" r="1.5" fill="#334b5c"/>',
  glass:'<path d="m14 48-4-18 15-15 22-6 13 20-6 19-18 9Z" fill="#5482b7" stroke="#bacfe0" stroke-width="3"/><path d="m18 40 11-16 15-7" fill="none" stroke="#9fcbe2" stroke-width="3"/>',
  shell:'<path d="M34 57Q5 42 8 26q5-18 26-15 19-3 24 14 3 19-24 32Z" fill="#d99c62" stroke="#956246" stroke-width="2"/><path d="m35 53-18-30m18 30-7-38m7 38 8-38m-8 38 17-30" stroke="#ffe0a4" fill="none" stroke-width="2"/>',
  spiral:'<path d="M36 55q-26 0-27-21 0-22 24-24 23 1 24 19 0 18-18 18-15-1-15-12 0-9 9-9 8 1 8 7-1 6-6 5" fill="none" stroke="#e9ded3" stroke-width="6" stroke-linecap="round"/><path d="M36 57Q12 55 9 37" fill="none" stroke="#a9b3c9" stroke-width="2"/>',
  fern:'<path d="M8 27 14 16l35-5 13 12-9 31-39 4Z" fill="#9c623e" stroke="#dbc186" stroke-width="3"/><path d="m35 50-2-26m0 6 9-5m-9 11-10-6m11 11 11-6" stroke="#e1bb7b" stroke-width="2"/>',
  ridge:'<path d="M7 37 14 23l16-5 9-7 17 9 10 17-5 16-39 6Z" fill="#765f81" stroke="#bdb5d7" stroke-width="3"/><path d="m7 37 25 4 10-5 24 1" stroke="#d4cadd" stroke-width="2" fill="none"/>',
  cave:'<path d="M9 24l11-11 29 1 12 10v24l-10 9H19L9 47Z" fill="#438888" stroke="#b49668" stroke-width="3"/><path d="M9 32q24 5 52-1m-35 3 1 11h15l2-11" fill="none" stroke="#d7b775" stroke-width="3"/>',
  gear:'<path d="M7 22l10-8h36l10 11v23l-7 7H15l-8-7Z" fill="#678778" stroke="#b4c5a0" stroke-width="3"/><path d="M8 32h55m-38-2v11h15V30" fill="none" stroke="#e5c784" stroke-width="3"/>'
 };
 function icon(which){return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 70 70">'+ICONS[which]+'</svg>')}
 function inventory(s){
  return [...gear.filter((_,i)=>Boolean(s.gear&(1<<i))),...Object.values(loot).flat().filter(([id])=>s.kept.includes(id))].map(([k,name,description,art])=>({k:"reef:"+k,name,description,kind:"reef",image:icon(art),gear:k.endsWith("-kit")}));
 }
 function mount({get,save,visit,packChanged,player,refresh}){
  const el=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;return e};
  const button=(label,on,main=false)=>{const b=el("button",label,main?"cache-action":"quiet");b.type="button";b.onclick=on;return b};
  const pic=(src,alt,cls)=>{const i=el("img",null,cls);i.src=src;i.alt=alt;return i};
  let trigger,cached=null,busy=0,refreshGear=false,opened=false;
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
    for(const [id,name,desc,iconKey] of loot[cached]){
     const row=el("section"),label=el("div");label.append(el("strong",name),el("p",desc));
     const take=button(s.kept.includes(id)?"✓ In your backpack":"Keep "+name,()=>{
      const live=get();if(live.kept.includes(id))return;live.kept.push(id);change();
      draw(name+" is now in your backpack.");
      Array.from(content.querySelectorAll("button")).find(b=>!b.disabled&&b.textContent.startsWith("Keep "))?.focus({preventScroll:true});
     });take.disabled=s.kept.includes(id);label.append(take);row.append(pic(icon(iconKey),""),label);contents.append(row);
    }
   }else contents.append(el("p","Sign the logbook to see what you can keep."));
   const tail=el("div",null,"reef-cache-actions");tail.append(sign);
   if(cached==="cave"&&signed&&loot.cave.some(([id])=>!s.kept.includes(id)))tail.append(button("Pack all cave keepsakes",()=>{
    const live=get();live.kept=[...new Set([...live.kept,...loot.cave.map(([id])=>id)])];change();draw("All four cave keepsakes are in your backpack.");close.focus({preventScroll:true});
   },true));
   if(cached==="gear"&&s.gear===3)tail.append(button("Put on your gear and snorkel",()=>{refreshGear=false;dialog.close();visit("coast-reef-kelp");},true));
   content.replaceChildren(listing,lead,contents,tail);status.textContent=message||(signed?"Bonus find · does not change the main trail.":"Optional side cache");
  }
  function open(key,e){
   cached=key;opened=false;trigger=e?.currentTarget||document.activeElement;
   draw();if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
   content.querySelector("button")?.focus({preventScroll:true});
  }
  function cancel(stage){clearTimeout(busy);busy=0;stage.querySelectorAll(".reef-wake,.reef-shore-log").forEach(e=>e.remove());stage.removeAttribute("data-underwater");}
  function controls(at,{stage,foot,marker,control,note}){
   const s=get();
   const find=(key,label,x,y)=>{
    const run=e=>open(key,e), b=marker(label,"search",x,y,run);
    b.classList.add("reef-hide-pin");if(s.logs.includes(key))b.textContent="✓";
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
   if(at==="wood-hollow")find("fern","Search the hollow under the fern roots",64,81);
   if(at==="ridge-track")find("ridge","Search the loose stone by the track",88,79);
   if(at==="coast-reef-cave")find("cave","Inspect the Moonpool cave cache",77,54);
   if(at==="coast-reef-whale"){
    const reveal=()=>{
     const enter=()=>visit("coast-reef-cave");
     marker("Follow the glowing wake to the cave","move",78,78,enter);
     control("Follow the glowing wake to the cave",true,enter);
    };
    if(s.guide)reveal();
    else {
     const watch=control("Watch the humpback turn",false,()=>{
      if(busy)return;watch.disabled=true;
      const wake=el("div",null,"reef-wake");
      wake.setAttribute("aria-hidden","true");
      for(let i=0;i<14;i++){const bubble=el("i");bubble.style.setProperty("--x",(29+i*3.7)+"%");bubble.style.setProperty("--y",(27+i*3.7+Math.sin(i*.61)*3)+"%");bubble.style.setProperty("--delay",(i*.06)+"s");wake.append(bubble)}
      stage.append(wake);
      const found=()=>{
       busy=0;get().guide=true;change();note.textContent="The wake catches the light and points towards a glowing opening. The whale continues out to sea.";reveal();
      };
      if(matchMedia("(prefers-reduced-motion: reduce)").matches)found();else busy=setTimeout(found,1050);
     });
    }
   }
   if(at.startsWith("coast-reef-"))control("Surface at Moonwater Shoreline",false,()=>visit("coast-shore"));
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
 window.MoonwaterSnorkel={clean,checked,marine,scenes,inventory,mount,writeLog};
})();
