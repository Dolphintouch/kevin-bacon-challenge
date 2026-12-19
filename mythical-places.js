(() => {
"use strict";
const q=id=>document.getElementById(id), read=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch{return null}};
const regions={
 au:{country:"Australia",title:"Roselight Billabong",back:"trail-of-little-wonders.html#roseglass-return",intro:"Follow a quiet bend in the billabong. At sunset, the still water catches a second sort of light."},
 uk:{country:"United Kingdom",title:"Roseglass Glen",back:"mistwood-expedition.html#roseglass-return",intro:"The old beck slips into a sheltered glen. A thin dusk hangs between the stones."},
 us:{country:"United States",title:"Rosewater Crossing",back:"starlit-american-expedition.html#roseglass-return",intro:"An old crossing in the low country lies beyond the lantern path, where the reeds are still and the shadows run deep."}
};
const params=new URLSearchParams(location.search),region=params.get("region");
const current=Object.hasOwn(regions,region)?region:"au", config=regions[current];
const auKey="dolphintouch-little-wonders-expedition",active=read(auKey);
const person=s=>String(s||"").trim().slice(0,40).toLowerCase();
const owner=person(active?.player), key="dolphintouch-mythical-journal-v1:"+encodeURIComponent(owner);
const uk=read("dolphintouch-mistwood-v1:"+encodeURIComponent(owner));
const unlocked=window.TrailReset?.access(active?.player,active,uk)??{uk:active?.won===true,us:active?.won===true&&[0,1,2].every(i=>uk?.seals?.includes(i))};
const access=r=>r==="au"||unlocked[r]===true;
const lore=window.MythicalLore||{};
const scenePlan=[[0,1,2],[3,4]],totalPerCountry=scenePlan.flat().length;
const sceneFor=i=>i>=scenePlan[1][0]?1:0;
const entry=(r,i)=>Array.isArray(lore[r]?.[i])&&typeof lore[r][i][0]==="string"?lore[r][i]:null;
const secondFallback={au:"Eucalypt Echo Pool",uk:"Roseglass Sea Arch",us:"Gloaming Lake"};
const place=(r,path)=>path===0?regions[r].title:lore.second?.[r]?.place||lore.second?.[r]?.title||secondFallback[r];
const introduction=(r,path)=>path===0?lore.intros?.[r]||regions[r].intro:lore.second?.[r]?.intro||"Follow the second path to see what else lives in the stories of this place.";
const fallbackXY=[[23,55],[51,55],[78,55],[31,55],[70,55]];
const coordinate=(row,i)=>Array.isArray(row?.[5])&&row[5].length>=2&&row[5].slice(0,2).every(Number.isFinite)?row[5]:fallbackXY[i];
function fromStore(){
 const s=read(key), finds={};
 for(const r of Object.keys(regions))finds[r]=[...new Set(Array.isArray(s?.finds?.[r])?s.finds[r].filter(j=>Number.isInteger(j)&&j>=0&&j<totalPerCountry):[])];
 return {glasses:s?.glasses===true,finds};
}
let state=fromStore(),lens=false,page=current,focusBack=null,encounter=-1,turn=0,path=params.get("scene")==="2"?1:0;
const str=(id,value)=>q(id).textContent=value;
function persist(mutate){
 if(person(read(auKey)?.player)!==owner)return "The active explorer changed. Return to the trail and reopen this area.";
 const fresh=fromStore();
 mutate(fresh);
 try{localStorage.setItem(key,JSON.stringify(fresh));state=fresh;return ""}
 catch{return "This browser couldn’t save that change. Nothing was added."}
}
function link(el,url,label){
 let safe;try{const u=new URL(url);if(u.protocol==="https:")safe=u.href}catch{}
 el.hidden=!safe;
 if(safe){el.href=safe;el.textContent=label||"Read the source";el.rel="noopener noreferrer";el.target="_blank";}
}
const make=(t,text,cls)=>{const e=document.createElement(t);if(text)e.textContent=text;if(cls)e.className=cls;return e;};
const button=(text,f)=>{const e=make("button",text);e.type="button";e.onclick=f;return e;};
const idFor=(r,kind,at=0)=>"mythical-"+r+"-"+(at===1?"2-":"")+kind+".webp";
const pathButtons=scenePlan.map((_,i)=>{
 const b=button(place(current,i),()=>follow(i));b.dataset.path=String(i);
 b.setAttribute("aria-label","Path "+(i+1)+": "+place(current,i));q("rose-paths").append(b);return b;
});
const onward=q("rose-onward");
onward.onclick=()=>follow(1-path,true);
function counts(){
 const ids=state.finds[current],here=scenePlan[path].filter(i=>ids.includes(i)).length;
 str("find-count",ids.length+" of "+totalPerCountry+" logged in "+config.country+" · "+here+" of "+scenePlan[path].length+" on this path");
}
function showPath(){
 const label=place(current,path);
 str("region-label",config.country+" · Path "+(path+1)+" of "+scenePlan.length);
 str("scene-title",label);str("scene-intro",introduction(current,path));document.title=label+" · Roseglass Trails";
 pathButtons.forEach((b,i)=>b.setAttribute("aria-current",i===path?"location":"false"));
 onward.textContent=(path===0?"Follow the trail to ":"Return to ")+place(current,1-path);
}
function follow(next,fromBottom=false){
 if(next===path||!access(current)||!scenePlan[next])return;
 path=next;showPath();paint();
 const url=new URL(location.href);
 if(path===0)url.searchParams.delete("scene");else url.searchParams.set("scene","2");
 history.replaceState(null,"",url);
 str("rose-status",lens?"Your rose glasses are still on. Look for something unfamiliar.":!state.glasses&&path===1?"The rose glasses are waiting on the first path.":"You’ve reached "+place(current,path)+".");
 if(fromBottom){const target=pathButtons[path];target.focus({preventScroll:true});target.scrollIntoView({block:"nearest"});}
 const preload=new Image();preload.src=idFor(current,lens?"plain":"revealed",path);
}
function paint(){
 const step=++turn,isOn=lens;
 const picture=q("rose-picture");
 counts();
 q("pick").hidden=state.glasses||path!==0;q("wear").hidden=!state.glasses;
 q("wear").setAttribute("aria-pressed",String(lens));str("wear",lens?"Take off the rose glasses":"Put on the rose glasses");
 q("rose-stage").classList.toggle("wearing",lens);
 picture.src=idFor(current,lens?"revealed":"plain",path);
 picture.alt=lens?"A rose-tinted illustration of "+place(current,path)+".":place(current,path)+" at dusk.";
 q("rose-markers").replaceChildren();q("sighting-controls").replaceChildren();
 if(!lens){
  if(!state.glasses&&path===0){
   const pin=button("",take);
   const glasses=make("img");glasses.src="mythical-rose-glasses.webp";glasses.alt="";pin.append(glasses);
   pin.className="rose-pin rose-pickup";pin.setAttribute("aria-label","Take the rose glasses");
   const pair=lore.pickups?.[current]||[23,76];
   pin.style.setProperty("--x",pair[0]+"%");pin.style.setProperty("--y",pair[1]+"%");q("rose-markers").append(pin);
  }
  return;
 }
 const reveal=()=>{
  if(turn!==step||!isOn||!lens||!picture.naturalWidth)return;
  scenePlan[path].forEach(i=>{
   const row=entry(current,i);if(!row)return;
   const name=row[0], logged=state.finds[current].includes(i), pin=button(logged?"✓":"✦",e=>openSighting(i,e.currentTarget));
   const [x,y]=coordinate(row,i);
   pin.className="rose-pin";pin.setAttribute("aria-label","Look closer: "+name);pin.dataset.logged=String(logged);pin.dataset.creature=String(i);
   pin.style.setProperty("--x",x+"%");pin.style.setProperty("--y",Math.min(91,y+10)+"%");q("rose-markers").append(pin);
   const action=button((logged?"✓ ":"")+"Look closer: "+name,e=>openSighting(i,e.currentTarget));
   action.dataset.creature=String(i);q("sighting-controls").append(action);
  });
 };
 picture.decode().then(reveal,()=>{if(turn===step&&lens)str("rose-status","The painted reveal couldn’t load. Take the glasses off and try again.");});
}
function take(){
 const error=persist(s=>{s.glasses=true;});
 if(error){str("rose-status",error);return;}
 paint();str("rose-status","A pair of rose glasses is now yours on every Roseglass Trail. Put them on for another look.");
 q("wear").focus({preventScroll:true});
}
q("pick").onclick=take;
q("wear").onclick=()=>{
 if(!state.glasses)return;
 lens=!lens;paint();
 str("rose-status",lens?"Look for a glint where the painting has changed.":"You’re looking at the ordinary trail again.");
};
const journal=q("mythical-journal"), detail=q("mythical-sighting");
function portrait(r,row,i){
 const frame=make("figure",null,"mythical-portrait"),pic=make("img");
 const [x,y]=coordinate(row,i);
 pic.src=idFor(r,"revealed",sceneFor(i));pic.alt="Illustrated detail: "+row[0];pic.loading="lazy";
 frame.style.setProperty("--crop-x",Math.max(10,Math.min(90,x))+"%");
 frame.style.setProperty("--crop-y",Math.max(10,Math.min(90,y))+"%");
 frame.append(pic);return frame;
}

function openSighting(i,opener){
 const row=entry(current,i);
 if(!lens||sceneFor(i)!==path||!row)return;
 encounter=i;focusBack=opener;q("sighting-portrait").replaceChildren(portrait(current,row,i));str("sighting-title",row[0]);str("sighting-description",row[1]);str("sighting-lore",row[2]);link(q("sighting-source"),row[3],row[4]);
 const saved=state.finds[current].includes(i);
 q("sighting-save").disabled=saved;str("sighting-save",saved?"✓ Logged in the Mythical Journal":"Log in the Mythical Journal");str("sighting-feedback","");
 detail.showModal();
}
detail.addEventListener("close",()=>{if(focusBack?.isConnected)focusBack.focus({preventScroll:true});encounter=-1;});
q("sighting-save").onclick=()=>{
 const i=encounter, wasPin=focusBack?.classList.contains("rose-pin");
 if(!lens||!detail.open||sceneFor(i)!==path||!entry(current,i))return;
 const error=persist(s=>{if(!s.finds[current].includes(i))s.finds[current].push(i)});
 if(error){str("sighting-feedback",error);return}
 counts();
 const pin=q("rose-markers").querySelector('[data-creature="'+i+'"]'), row=q("sighting-controls").querySelector('[data-creature="'+i+'"]');
 if(pin){pin.dataset.logged="true";pin.textContent="✓"}
 if(row)row.textContent="✓ Look closer: "+entry(current,i)[0];
 focusBack=wasPin?pin:row;
 str("sighting-feedback","Added to your separate Mythical Journal.");q("sighting-save").disabled=true;str("sighting-save","✓ Logged in the Mythical Journal");
 detail.querySelector('form button').focus({preventScroll:true});
};
function journalPage(r){
 page=r;
 for(const b of q("journal-pages").querySelectorAll("button"))b.setAttribute("aria-pressed",String(b.dataset.region===r));
 const country=regions[r].country, n=state.finds[r].length;
 str("journal-count",country+" · "+n+" of "+totalPerCountry+" logged · "+Object.values(state.finds).reduce((s,a)=>s+a.length,0)+" of "+(totalPerCountry*Object.keys(regions).length)+" worldwide");
 const list=scenePlan.map((ids,at)=>{
  const list=make("section",null,"journal-leg");
  list.append(make("h3",place(r,at),"journal-leg-title"));
  for(const i of ids){
  const row=entry(r,i), saved=state.finds[r].includes(i)&&row, card=make("article",null,"journal-entry");
  card.append(make("h4",saved?row[0]:"Undiscovered encounter"));
  if(saved){
   card.append(portrait(r,row,i),make("p",row[1]),make("p",row[2],"lore"));
   const a=make("a");link(a,row[3],row[4]);card.append(a);
  }else card.append(make("p","Look through the rose glasses and log this encounter to fill in the page."));
  list.append(card);
  }
  return list;
 });
 q("journal-entries").replaceChildren(...list);
}
for(const [r,area] of Object.entries(regions)){
 const b=button(area.country,()=>journalPage(r));b.dataset.region=r;q("journal-pages").append(b);
}
q("journal-open").onclick=()=>{state=fromStore();journalPage(page);journal.showModal();};
q("trail-back").href=config.back;q("locked-back").href=config.back;
showPath();
q("locked").hidden=access(current);q("explore").hidden=!access(current);
if(access(current)){
 if(!scenePlan[path].some(i=>entry(current,i)))str("rose-status","The local lore pages couldn’t load. You can still open your journal or return to the trail.");
 else if(!state.glasses&&path===1)str("rose-status","The rose glasses are waiting on the first path.");
 paint();
 const preload=new Image();preload.src=idFor(current,"revealed",path);
}
})();
