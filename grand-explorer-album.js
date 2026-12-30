/* Read-only awards derived from the current explorer’s actual journal records. */
((root)=>{
"use strict";
const AU="dolphintouch-little-wonders-expedition",EU="dolphintouch-europe-preview-player-v1";
const regions=[
 ["au","Australia","I","Lanternwood & Moonwater Coast","moonlight-painted-coast-headland-open-sea.webp","Where the lantern light meets the sea","trail-of-little-wonders.html#painted-trail","world",[89,74]],
 ["uk","England","II","Mistwood Expedition","mistwood-falls.webp","Through the falls and into the oakwood","mistwood-expedition.html?local-map=1","europe",[23,53]],
 ["de","Germany","III","The Mill at Hazelbrook","assets/trail-exp-de-1.webp","Along the millstream under copper beeches","little-wonders-expansion.html?trail=de&local-map=1","europe",[81,67]],
 ["us","United States","IV","Starlit American Trail","us-savannah.webp","Where the cypresses meet the river","starlit-american-expedition.html?local-map=1","world",[26.5,31]],
 ["nl","Netherlands","V","Where the Tide Leaves Silver","assets/trail-exp-nl-1.webp","Across the silver sandbar","little-wonders-expansion.html?trail=nl&local-map=1","europe",[64,46]],
 ["sc","Scotland","VI","The Hush of Heatherloch","assets/trail-exp-sc-1.webp","Through the heather and the lifting mist","little-wonders-expansion.html?trail=sc&local-map=1","europe",[23,31]]
].map(([id,name,num,title,art,motto,trail,map,xy])=>({id,name,num,title,art,motto,trail,map,xy}));
const books=[["nature","Nature",55],["mythical","Mythical",10],["herbs","Herbs",10],["crystals","Crystals",10]];
const goal=85, arr=a=>Array.isArray(a)?a:[], read=(store,key)=>{try{return JSON.parse(store.getItem(key)||"null")}catch{return null}};
const trim=s=>typeof s==="string"?s.trim().slice(0,40):"";
const clean=s=>typeof s==="string"?s.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,"").trim().replace(/\s+/g," ").slice(0,40):"";
const owner=s=>encodeURIComponent(s.toLowerCase());
const ints=(a,n)=>new Set(arr(a).filter(i=>Number.isInteger(i)&&i>=0&&i<n)).size;
function matches(found,ids,goal){
 const set=new Set(ids);
 return set.size===goal&&ids.every(s=>typeof s==="string"&&s.length)?new Set(arr(found).filter(s=>set.has(s))).size:null;
}
function snapshot(store,source={}){
 const main=read(store,AU)||{}, euro=read(store,EU), name=trim(main.player);
 const baseOwner=owner(name),euroOwner=owner(name||trim(euro)), fieldOwner=owner(clean(main.player||euro));
 const mythical=read(store,"dolphintouch-mythical-journal-v1:"+euroOwner)||{},field=read(store,"dolphintouch-field-books-v1:"+fieldOwner)||{};
 const nature={au:ints(main.nature,51)+ints(main.wild,4)};
 // These row extents are the three nature catalogues in the England and US trail pages.
 for(const [id,prefix] of [["uk","dolphintouch-mistwood-v1:"],["us","dolphintouch-american-v1:"]]){
  const data=read(store,prefix+baseOwner);
  nature[id]=[19,18,18].reduce((n,max,i)=>n+ints(data?.nature?.[i],max),0);
 }
 for(const id of ["de","nl","sc"]){
  const ids=arr(source.TrailExpansionData?.[id]?.scenes).flatMap(s=>arr(s?.finds).map(f=>f?.id));
  nature[id]=matches(read(store,"dolphintouch-europe-preview-v1:"+id+":"+euroOwner)?.seen,ids,55);
 }
 const all=Object.fromEntries(regions.map(({id})=>{
  const lore=arr(source.MythicalLore?.[id]);
  const validLore=lore.length===10&&Array.from({length:10},(_,i)=>Array.isArray(lore[i])&&typeof lore[i][0]==="string").every(Boolean);
  const tally={nature:nature[id],mythical:validLore?ints(mythical.finds?.[id],10):null,
   herbs:matches(field.found,arr(source.DolphintouchHerbs?.[id]).map(f=>f?.id),10),
   crystals:matches(field.found,arr(source.DolphintouchCrystals?.[id]).map(f=>f?.id),10)};
  const bonus={herbs:matches(field.found,arr(source.DolphintouchHerbsVol2?.[id]).map(f=>f?.id),10),crystals:matches(field.found,arr(source.DolphintouchCrystalsVol2?.[id]).map(f=>f?.id),10)};
  return [id,{tally,bonus,count:books.reduce((n,[k])=>n+(tally[k]??0),0),complete:books.every(([k,,n])=>tally[k]===n),unavailable:books.some(([k])=>tally[k]===null)}];
 }));
 return {name:clean(main.player)||clean(euro),all};
}
if(typeof module==="object"&&module.exports){module.exports={snapshot,regions,books};return;}
const $=id=>document.getElementById(id), mk=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};
const button=(text,fn,cls)=>{const b=mk("button",cls,text);b.type="button";b.addEventListener("click",fn);return b;};
const link=(text,url)=>{const a=mk("a","",text);a.href=url;return a;};
const regionBy=id=>regions.find(r=>r.id===id), dialog=$("awardDialog");
const bookLink=(r,b)=>b==="nature"?r.trail:b==="mythical"?"mythical-places.html?region="+r.id+"&chapter="+r.id+"&journal=open":"field-books.html?region="+r.id+"&book="+b;
const art=r=>{const i=mk("img");i.src=r.art;i.alt="An illustrated landscape from "+r.title;i.width=1200;i.height=800;i.decoding="async";return i;};
let data,selected,awardKind="",opener=null;
function getSnapshot(){try{return snapshot(root.localStorage,root)}catch{return snapshot(null,root)}}
function init(){
 for(const r of regions){
  const pin=button("",()=>select(r.id,true),"pin");
  pin.dataset.country=r.id;pin.append(mk("span"));pin.style.setProperty("--x",r.xy[0]+"%");pin.style.setProperty("--y",r.xy[1]+"%");
  $(r.map+"Pins").append(pin);
  const stamp=button("",()=>select(r.id,true),"stamp");
  stamp.dataset.country=r.id;stamp.append(mk("span","stamp-number"),mk("strong","stamp-country",r.name),mk("span","stamp-count"));$("stamps").append(stamp);
 }
 const e=button("",()=>{const pin=$("europePins").querySelector("button");pin.focus();},"pin map-europe");
 e.setAttribute("aria-label","Find the four European trails on the inset");e.style.setProperty("--x","51.8%");e.style.setProperty("--y","24.6%");e.append(mk("span","","Europe"));$("worldPins").append(e);
}
function controls(){
 for(const r of regions){
  const rec=data.all[r.id],badge=r.num+(rec.complete?" ✓":"");
  for(const node of document.querySelectorAll("[data-country='"+r.id+"']")){
   node.dataset.state=rec.complete?"complete":rec.count?"visited":"waiting";
   node.setAttribute("aria-label",r.name+(rec.complete?", complete":", "+rec.count+" of "+goal+" discoveries logged"));
   node.setAttribute("aria-pressed",String(selected===r.id));
   if(node.classList.contains("pin"))node.firstElementChild.textContent=badge;
   else{node.firstElementChild.textContent="MAP "+badge;node.lastElementChild.textContent=rec.complete?"Complete":rec.unavailable?rec.count+" recorded":rec.count+" / "+goal+" logged";}
  }
 }
 const values=Object.values(data.all);
 $("overall").replaceChildren(mk("span","",values.filter(x=>x.complete).length+" of 6 country stamps earned"),mk("span","",values.reduce((n,x)=>n+x.count,0)+" of 510 original discoveries logged"),mk("span","",values.reduce((n,x)=>n+(x.bonus?.herbs??0)+(x.bonus?.crystals??0),0)+" of 120 optional Volume II discoveries"));
}
function country(){
 const r=regionBy(selected),rec=data.all[r.id],fig=mk("figure","country-illustration"),caption=mk("figcaption"),body=mk("div","book-spread");
 caption.append(mk("strong","",r.title),mk("span","","Plate "+r.num));fig.append(art(r),caption);
 const title=mk("h2","",r.name);title.id="countryTitle";title.tabIndex=-1;
 body.append(mk("p","kicker","Country "+r.num+" · "+(rec.complete?"Stamp earned":rec.count?"Trail under way":"Waiting to be explored")),title,mk("p","",r.motto+"."));
 const counts=mk("ul","book-counts");
 for(const [key,name,max] of books){
  const n=rec.tally[key],row=mk("li",n===max?"book-ready":""),h=mk("h3");
  h.append(link(name,bookLink(r,key)));row.append(h,mk("p","",n===null?"Total unavailable":n+" of "+max+" logged"+(n===max?" ✓":"")));
  if(n!==null){const p=mk("progress");p.value=n;p.max=max;p.setAttribute("aria-label",name+" discoveries logged");row.append(p);}
  counts.append(row);
 }
 body.append(counts);
 if(rec.bonus?.herbs!==null&&rec.bonus?.crystals!==null){const extra=mk("div","awards");extra.append(mk("h3","","Volume II · Further naturalist discoveries"),mk("p","",rec.bonus.herbs+" / 10 extra herbs · "+rec.bonus.crystals+" / 10 extra minerals"+(rec.bonus.herbs===10&&rec.bonus.crystals===10?" · Complete ✧":"")));const actions=mk("div","award-buttons");actions.append(link("Herbalist Volume II","field-books.html?region="+r.id+"&book=herbs&volume=2"),link("Mineral Volume II","field-books.html?region="+r.id+"&book=crystals&volume=2"));extra.append(actions,mk("p","","These optional discoveries do not change your original certificate or country stamp."));body.append(extra);}

 const awards=mk("div","awards");awards.append(mk("h3","",rec.complete?"Your explorer awards":"The country’s keepsake"));
 if(rec.complete){
  const actions=mk("div","award-buttons");
  actions.append(button("View certificate",e=>openAward("certificate",e.currentTarget)),button("View illustrated keepsake",e=>openAward("keepsake",e.currentTarget)));
  awards.append(mk("p","","All four original books are complete. Your certificate and illustrated keepsake are ready."),actions);
 }else awards.append(mk("p","",rec.unavailable?"Some book data couldn’t load. Your saved discoveries are safe. Reopen the album to check again.":"Log all 85 discoveries to earn this country’s certificate and illustrated keepsake."));
 body.append(awards);$("country").replaceChildren(fig,body);
}
function select(id,focus){
 if(!regionBy(id))return;
 selected=id;controls();country();
 if(focus){$("countryTitle").focus({preventScroll:true});$("country").scrollIntoView({block:"start"});
  try{const u=new URL(location.href);u.searchParams.set("country",id);history.replaceState(null,"",u)}catch{}
 }
}
function openAward(kind,trigger){
 data=getSnapshot();if(!data.all[selected].complete){controls();country();return;}
 awardKind=kind;opener=trigger;$("showName").checked=false;$("personalise").hidden=!data.name;
 $("awardTitle").textContent=kind==="certificate"?"Explorer certificate":"Illustrated keepsake";
 award();dialog.showModal();$("closeAward").focus();
}
function award(){
 const r=regionBy(selected),cert=awardKind==="certificate",personal=$("showName").checked?data.name:"";
 const page=mk("article","printable"),pic=art(r);pic.className="award-landscape";
 page.append(mk("p","kicker","Dolphintouch · The Trail of Little Wonders"),mk("span","seal",r.num),mk("h3","",cert?"Certificate of Exploration":r.title),mk("p","award-country",cert?r.name:"A keepsake from "+r.name));
 if(personal)page.append(mk("p","award-person",cert?"Presented to "+personal:"From the travels of "+personal));
 if(cert)page.append(mk("p","award-line","For completing the four original field books on this trail."));
 page.append(pic);if(!cert)page.append(mk("p","award-line",r.motto+"."));
 const totals=mk("p","award-totals");for(const [,name,n] of books)totals.append(mk("span","",n+" "+name.toLowerCase()));
 page.append(totals,mk("p","award-credit","Grand Explorer’s Album · 85 discoveries recorded · Dolphintouch"));$("awardPrint").replaceChildren(page);
}
$("closeAward").onclick=()=>dialog.close();$("showName").onchange=award;
$("printAward").onclick=()=>{
 const before=data;data=getSnapshot();
 if(!data.all[selected].complete){dialog.close();controls();country();return;}
 if(before.name!==data.name){$("showName").checked=false;$("personalise").hidden=!data.name;}
 award();
 const img=$("awardPrint").querySelector("img");const print=()=>{if(dialog.open)root.print();};
 if(img?.decode)img.decode().then(print,print);else print();
};
dialog.addEventListener("close",()=>{opener?.focus({preventScroll:true});opener=null;awardKind="";});
function sync(){
 const before=data;data=getSnapshot();
 if(!selected){
  const request=new URLSearchParams(location.search).get("country");
  selected=regionBy(request)?.id||[...regions].sort((a,b)=>data.all[b.id].count-data.all[a.id].count)[0].id;
 }
 if(!before||JSON.stringify(before)!==JSON.stringify(data)){
  if(dialog.open&&(!data.all[selected].complete||before?.name!==data.name))dialog.close();
  controls();country();
 }
}
init();sync();
root.addEventListener("storage",sync);root.addEventListener("pageshow",sync);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)sync();});
})(typeof window==="undefined"?globalThis:window);
