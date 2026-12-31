(() => {
 "use strict";
 const q=id=>document.getElementById(id), keys=["au","uk","us","de","nl","sc"],params=new URLSearchParams(location.search);
 const regions={
  au:{name:"Australia",herbs:[["The banksia rise","moonlight-painted-coast-banksia-rise.webp"],["The sheltered gum grove","moonlight-painted-wood-hollow.webp"]],crystals:[["The sandstone shelf","moonlight-painted-coast-shelf.webp"],["The starlit ridge","moonlight-painted-ridge-ledge.webp"]]},
  uk:{name:"England",herbs:[["The fern-lined beck","mistwood-walk-beck-bank.webp"],["The old woodland coppice","mistwood-walk-hollow-clearing.webp"]],crystals:[["The rocky ledge","mistwood-walk-ledge.webp"],["The sky-lit crag","mistwood-walk-stars-crag.webp"]]},
  us:{name:"United States",herbs:[["The Savannah woodland","us-walk-savannah-0.webp"],["The Virginia river path","us-walk-james-1.webp"]],crystals:[["The sandhill trail","us-walk-sandhills-3.webp"],["Near the James","us-walk-james-4.webp"]]},
  de:{name:"Germany",herbs:[["The quiet riverbank","assets/trail-exp-de-0.webp"],["The old beechwood","mythical-de-landscape-0.webp"]],crystals:[["The millstream stones","assets/trail-exp-de-1.webp"],["The woodland rock shelf","mythical-de-landscape-2.webp"]]},
  nl:{name:"Netherlands",herbs:[["The reed meadow","assets/trail-exp-nl-0.webp"],["The sheltered waterside path","mythical-nl-landscape-0.webp"]],crystals:[["The waterside stones","assets/trail-exp-nl-1.webp"],["The lowland riverbank","mythical-nl-landscape-2.webp"]]},
  sc:{name:"Scotland",herbs:[["The heather path","assets/trail-exp-sc-0.webp"],["The Highland woodland","mythical-sc-landscape-0.webp"]],crystals:[["The loch's rocky shore","assets/trail-exp-sc-1.webp"],["The Highland stone bank","mythical-sc-landscape-2.webp"]]}
 };
 const secondPaths={
  au:{herbs:[["The lantern-lit crossing","moonlight-painted-crossing.webp"],["The quiet woodland bank","moonlight-painted-wood-bank.webp"]],crystals:[["The rocky ridge track","moonlight-painted-ridge-track.webp"],["The coastal rock pools","moonlight-painted-coast-pools.webp"]]},
  uk:{herbs:[["The beck spring","mistwood-walk-beck-spring.webp"],["The fallen woodland log","mistwood-walk-hollow-log.webp"]],crystals:[["The moonbow lookout","mistwood-walk-moonbow-lookout.webp"],["The starlit tarn","mistwood-walk-stars-tarn.webp"]]},
  us:{herbs:[["The Savannah woodland trail","us-walk-savannah-1.webp"],["The sheltered woodland path","us-walk-savannah-5.webp"]],crystals:[["The sandhill opening","us-walk-sandhills-0.webp"],["The far woodland path","us-walk-savannah-6.webp"]]},
  de:{herbs:[["The riverside woodland","mythical-de-landscape-1.webp"],["The beechwood listening glade","assets/trail-full-de-4.svg"]],crystals:[["Beyond the millstream","assets/trail-exp-de-2.svg"],["The high woodland trail","assets/trail-full-de-7.svg"]]},
  nl:{herbs:[["The reedlight path","assets/trail-full-nl-reedlight.svg"],["The quiet moonlit garden","mythical-nl-landscape-1.webp"]],crystals:[["The starfen boardwalk","assets/trail-full-nl-starfen.svg"],["The moonmirror shore","assets/trail-full-nl-moonmirror.svg"]]},
  sc:{herbs:[["The Highland pinewood","assets/trail-full-sc-pinewood.svg"],["The peatglass moor","assets/trail-full-sc-peatglass.svg"]],crystals:[["The stonewake crossing","assets/trail-exp-sc-2.svg"],["The Eagle’s Crown","assets/trail-full-sc-eagle-crown.svg"]]}
 };
 const books={
  herbs:{title:"The Herbalist’s Field Book",short:"herb",sub:"Discover illustrated herbs along six quiet trails. Make a botanical sketch, paint it in watercolour and open a page of historical plant traditions.",disclaimer:"A book of historical herbal traditions. For education only: traditional uses are not proof of safety or effectiveness. Do not use this game to identify, harvest, eat, prepare or apply real plants or treat any medical condition. Some plants are poisonous.",small:"Illustrated historical information only. Never use this game to identify, collect, consume or use a plant as a remedy.",data:window.DolphintouchHerbs||{},extra:window.DolphintouchHerbsVol2||{},habitat:"Habitat & heritage",history:"Historical traditions"},
  crystals:{title:"The Crystal & Mineral Field Book",short:"specimen",sub:"Look for illustrated stones and minerals in the six country landscapes. Reveal their colours with your brush and learn how they form, how people have used them and the stories they carry.",disclaimer:"For education only. Illustrations are not mineral identification or collecting advice; some minerals and dusts are toxic. Historical symbolism and spiritual beliefs are not evidence of healing. Do not use minerals to treat a medical condition or replace medical care.",small:"For education only. Not mineral identification, handling, collecting or health advice. Traditional associations are not evidence of healing.",data:window.DolphintouchCrystals||{},extra:window.DolphintouchCrystalsVol2||{},habitat:"Geological occurrence",history:"Historical and practical uses"}
 };
 const read=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch{return null}};
 const clean=v=>String(v||"").replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,"").trim().replace(/\s+/g," ").slice(0,40).toLowerCase();
 const active=()=>clean(read("dolphintouch-little-wonders-expedition")?.player||read("dolphintouch-europe-preview-player-v1"));
 let owner=active(),storageKey="dolphintouch-field-books-v1:"+encodeURIComponent(owner),book=Object.hasOwn(books,params.get("book"))?params.get("book"):"herbs",region=keys.includes(params.get("region"))?params.get("region"):"au",path=params.get("volume")==="2"?2:0,chapter=region,chapterLeaf=0,chapterOpen=false,current=null,entryFromJournal=false,entryFocus=null,timer=0,paintToken=0;
 const roman=["I","II","III","IV","V","VI"];
 const volumeTwo=(b,r)=>Array.isArray(books[b].extra[r])?books[b].extra[r]:[],entriesFor=(b,r)=>[...(Array.isArray(books[b].data[r])?books[b].data[r]:[]),...volumeTwo(b,r)],catalog=b=>keys.flatMap(k=>entriesFor(b,k)),validIds=new Set(Object.keys(books).flatMap(b=>catalog(b).map(v=>v.id)));
 function stateFromStorage(){
  const raw=read(storageKey)||{},found=[...new Set(Array.isArray(raw.found)?raw.found.filter(id=>typeof id==="string"&&/^[a-zA-Z0-9_-]{1,100}$/.test(id)).slice(0,500):[])];
  return {found,painted:[...new Set(Array.isArray(raw.painted)?raw.painted.filter(id=>found.includes(id)):[])]};
 }
 let state=stateFromStorage();
 function persist(mutate){
  if(active()!==owner)return "The active explorer changed. Reopen this book for the new explorer.";
  const fresh=stateFromStorage();mutate(fresh);
  try{localStorage.setItem(storageKey,JSON.stringify(fresh));state=fresh;return ""}catch{return "This browser could not save the discovery. Try again."}
 }
 const found=id=>state.found.includes(id),painted=id=>state.painted.includes(id),entries=(b=book,r=region)=>entriesFor(b,r),pathTotal=()=>Math.ceil(entries().length/5);
 const make=(t,text,cls)=>{const e=document.createElement(t);if(text!==undefined&&text!==null)e.textContent=text;if(cls)e.className=cls;return e};
 const makeButton=(t,f,cls)=>{const b=make("button",t,cls);b.type="button";b.addEventListener("click",f);return b};
 const safeSource=v=>{try{const u=new URL(v);return u.protocol==="https:"?u.href:null}catch{return null}};
 const updateUrl=()=>{const u=new URL(location.href);u.searchParams.set("book",book);u.searchParams.set("region",region);u.searchParams.set("volume",path>=2?"2":"1");history.replaceState(null,"",u)};
 const coords=[["14%","78%"],["32%","82%"],["50%","68%"],["68%","82%"],["86%","74%"]];
 const backFor={au:"trail-of-little-wonders.html#painted-trail",uk:"mistwood-expedition.html",us:"starlit-american-expedition.html",de:"little-wonders-expansion.html?trail=de",nl:"little-wonders-expansion.html?trail=nl",sc:"little-wonders-expansion.html?trail=sc"};
 function totals(){
  const rs=entries(),global=catalog(book),cnt=rs.filter(x=>found(x.id)).length,done=rs.filter(x=>painted(x.id)).length;
  q("region-count").textContent=cnt+" / "+rs.length+" found · "+done+" painted in "+regions[region].name;
  q("world-count").textContent=global.filter(x=>painted(x.id)).length+" / "+global.length+" paintings worldwide";
 }
 function render(){
  path=Math.max(0,Math.min(path,Math.max(0,pathTotal()-1)));const cfg=books[book],scene=path<2?regions[region][book][path]:secondPaths[region][book][path-2];document.body.dataset.book=book;document.title=cfg.title+" · Dolphintouch";
  q("title").textContent=cfg.title;q("subtitle").textContent=cfg.sub;q("cover-disclaimer").textContent=cfg.disclaimer;
  for(const b of Object.keys(books))q(b).setAttribute("aria-pressed",String(book===b));
  q("country").value=region;q("return").href=backFor[region];q("return").textContent="Return to "+regions[region].name;
  q("background").src=scene[1];q("background").alt="An illustrated nature trail through "+regions[region].name;q("scene-name").textContent=scene[0];
  q("where").textContent="Volume "+(path>=2?"II":"I")+" · Path "+(path%2+1)+" of 2";q("previous").disabled=path===0;q("next").disabled=path>=pathTotal()-1;q("next").textContent=path===1&&pathTotal()>2?"Continue to Volume II ↑":"Follow the path ↑";q("previous").textContent=path===2?"↶ Back to Volume I":"↶ Earlier spot";q("volume1").setAttribute("aria-pressed",String(path<2));q("volume2").setAttribute("aria-pressed",String(path>=2));q("volume2").disabled=pathTotal()<=2;
  const markers=q("markers"),hints=q("hint-list");markers.replaceChildren();hints.replaceChildren();
  const rs=entries().slice(path*5,path*5+5);
  if(!rs.length){q("status").textContent="This field book chapter could not load. Return to the atlas and try again.";q("caption").textContent="The illustrated trail is waiting.";totals();return}
  if(q("status").textContent.startsWith("This field book chapter"))q("status").textContent="";
  q("caption").textContent=rs.filter(x=>found(x.id)).length+" of "+rs.length+" discovered on this path. Tap an illustrated "+cfg.short+" or a little glint to inspect it.";
  rs.forEach((item,i)=>{
   const b=makeButton("",()=>openEntry(item,b,false),"specimen");b.style.setProperty("--x",coords[i][0]);b.style.setProperty("--y",coords[i][1]);b.dataset.id=item.id;
   b.setAttribute("aria-label",found(item.id)?"Revisit "+item.name:"Look closer at illustrated "+cfg.short+" "+(path*5+i+1));b.title=found(item.id)?item.name:"Look closer";
   b.classList.toggle("logged",found(item.id));b.classList.toggle("painted",painted(item.id));
   const im=make("img");im.src=item.art;im.alt="";im.draggable=false;im.addEventListener("error",()=>{b.classList.add("missing-art");q("status").textContent="An illustration failed to load; your progress is safe. Check your connection."});
   const glint=make("span",painted(item.id)?"✦":found(item.id)?"✓":"✧","glint");glint.setAttribute("aria-hidden","true");b.append(im,glint);markers.append(b);
   const hb=makeButton((found(item.id)?"✓ "+item.name:"Look "+["near the left edge","lower along the path","towards the middle","near the right bank","at the far-right edge"][i]),()=>b.click());hints.append(hb)
  });
  q("status").textContent=q("status").textContent||"";totals();updateUrl();
 }
 function switchBook(b){if(!books[b]||b===book)return;book=b;path=0;chapter=region;render();}
 for(const k of keys){const o=make("option",regions[k].name);o.value=k;q("country").append(o)}
 q("country").addEventListener("change",()=>{region=q("country").value;chapter=region;path=0;render()});
 q("herbs").onclick=()=>switchBook("herbs");q("crystals").onclick=()=>switchBook("crystals");q("previous").onclick=()=>{if(path>0){path--;render()}};q("next").onclick=()=>{if(path<pathTotal()-1){path++;render()}};q("volume1").onclick=()=>{path=0;render()};q("volume2").onclick=()=>{if(pathTotal()>2){path=2;render()}};
 const entry=q("entry"),journal=q("journal"),reduce=matchMedia("(prefers-reduced-motion: reduce)");
 function stopPaint(){clearTimeout(timer);timer=0;paintToken++;q("painting").classList.remove("revealing");q("brush").hidden=true}
 function showEntry(){
  if(!current)return;
  const cfg=books[book],id=current.id,done=painted(id),saved=found(id);
  q("entry-title").textContent=current.name;q("scientific").textContent=current.scientific;q("habitat-title").textContent=cfg.habitat;q("habitat").textContent=current.habitat;
  q("history-title").textContent=cfg.history;q("history").textContent=done?current.history:"";q("note").textContent=done?(current.note||""):"";q("note").hidden=!done||!current.note;
  const source=safeSource(current.source);q("source").hidden=!done||!source;if(source){q("source").href=source;q("source").textContent="Source: "+(current.sourceName||"Read more")}
  q("entry-disclaimer").textContent=cfg.small;q("sketch").src=current.art;q("sketch").alt="Pencil-style guide of "+current.name;q("painting").src=current.art;q("painting").alt="Painted illustration of "+current.name;q("painting").hidden=!done;
  q("history-panel").hidden=!done;q("locked-history").hidden=done;q("record").hidden=saved;q("paint").hidden=!saved||done;q("replay").hidden=!done;
  q("record").disabled=false;q("paint").disabled=false;q("replay").disabled=false;
  const print=q("entry-printable"),printRegion=entryFromJournal?chapter:region,isExtra=volumeTwo(book,printRegion).some(f=>f.id===id);print.hidden=!saved;if(saved){const page=book==="herbs"?(isExtra?"herb-field-books-vol2.html":"herb-field-books.html"):(isExtra?"crystal-journal-printables-vol2.html":"crystal-journal-printables.html");print.href="https://dolphintouch.github.io/fox-wisdom-oracle/"+page+"?country="+encodeURIComponent(printRegion)+"&entry="+encodeURIComponent(id)}else print.removeAttribute("href");
  const real=q("entry-real-photo");real.hidden=!saved||!window.TrailReality?.has(id);real.textContent=book==="herbs"?"🔭 See the real plant":"🔭 See the real mineral";real.onclick=()=>{if(found(id))window.TrailReality?.open(id,real,{country:printRegion});};
  q("entry-kicker").textContent=done?"Painted & recorded":saved?"Recorded · ready for your brush":"Field discovery";
  q("entry-status").textContent=done?"Watercolour saved beside this journal page.":saved?"Saved in your field book.":"You have found a new illustrated "+cfg.short+".";
  const list=entries(book,chapter).filter(x=>found(x.id)),p=list.findIndex(x=>x.id===id);
  q("entry-paging").hidden=!entryFromJournal;q("entry-prev").disabled=p<=0;q("entry-next").disabled=p<0||p>=list.length-1;const actual=entries(book,chapter).findIndex(x=>x.id===id);q("entry-page").textContent="Folio "+roman[keys.indexOf(chapter)]+" · "+String(actual+1).padStart(2,"0")+" | "+(p+1)+"/"+list.length+" recorded";
 }
 function openEntry(item,opener,fromJournal){
  stopPaint();current=item;entryFocus=opener;entryFromJournal=fromJournal;if(journal.open)journal.close();showEntry();if(!entry.open)entry.showModal();entry.scrollTop=0;q("close-entry").focus({preventScroll:true});
 }
 q("record").onclick=()=>{
  if(!current||found(current.id))return;
  const error=persist(s=>{if(!s.found.includes(current.id))s.found.push(current.id)});
  if(error){q("entry-status").textContent=error;return}
  showEntry();totals();q("paint").focus();
 };
 async function paint(replay){
  if(!current||!found(current.id)||timer)return;
  const id=current.id,token=++paintToken,im=q("painting");q("paint").disabled=true;q("replay").disabled=true;q("entry-status").textContent="The brush is revealing the colours…";
  try{if(!im.complete||!im.naturalWidth)await im.decode();if(!im.naturalWidth)throw Error("image")}catch{if(token===paintToken){q("entry-status").textContent="The illustration did not load. Your recording is safe; try again.";q("paint").disabled=false;q("replay").disabled=false}return}
  if(token!==paintToken||!entry.open)return;
  im.hidden=false;q("brush").hidden=false;im.classList.remove("revealing");void im.offsetWidth;im.classList.add("revealing");
  const finish=()=>{
   timer=0;if(token!==paintToken||!entry.open||current?.id!==id)return;
   const error=persist(s=>{if(s.found.includes(id)&&!s.painted.includes(id))s.painted.push(id)});stopPaint();showEntry();if(error)q("entry-status").textContent=error;else totals();
  };
  if(reduce.matches)finish();else timer=setTimeout(finish,2380)
 }
 q("paint").onclick=()=>paint(false);q("replay").onclick=()=>paint(true);
 q("close-entry").onclick=()=>entry.close();
 entry.addEventListener("close",()=>{stopPaint();current=null;if(entryFromJournal){renderJournal();coverMode(true);if(!journal.open)journal.showModal()}else{render();entryFocus?.focus({preventScroll:true})}});
 q("entry-prev").onclick=()=>moveEntry(-1);q("entry-next").onclick=()=>moveEntry(1);
 function moveEntry(direction){if(!current)return;const l=entries(book,chapter).filter(x=>found(x.id)),n=l.findIndex(x=>x.id===current.id)+direction;if(l[n]){stopPaint();current=l[n];chapterLeaf=Math.floor(entries(book,chapter).findIndex(x=>x.id===current.id)/5);showEntry();entry.scrollTop=0}}
 function renderJournal(){
  const cfg=books[book];q("journal-title").textContent=cfg.title;q("cover-book-name").textContent=cfg.title;q("cover-reminder").textContent=cfg.disclaimer;q("journal-disclaimer").textContent=cfg.disclaimer;q("series-label").textContent="Series "+(book==="herbs"?"I · Botany":"II · Minerals");
  const nav=q("chapters"),list=q("journal-list");nav.replaceChildren();list.replaceChildren();
  keys.forEach((k,i)=>{const rs=entries(book,k),tr=make("tr"),td=make("td"),b=makeButton(regions[k].name,()=>{chapter=k;chapterLeaf=0;chapterOpen=true;renderJournal();q("journal-summary").scrollIntoView({block:"nearest"})});td.append(b);tr.setAttribute("aria-current",String(k===chapter));tr.append(make("td",roman[i]),td,make("td",rs.filter(x=>found(x.id)).length+"/"+rs.length),make("td",rs.filter(x=>painted(x.id)).length+"/"+rs.length));nav.append(tr)});
  const rs=entries(book,chapter);q("contents-index").hidden=chapterOpen;q("chapter-leaf").hidden=!chapterOpen;q("chapter-prev").disabled=chapterLeaf===0;q("chapter-next").disabled=chapterLeaf>=Math.ceil(rs.length/5)-1;q("chapter-page").textContent="Volume "+(chapterLeaf>=2?"II":"I")+" · Leaf "+(chapterLeaf%2+1)+" of 2";q("journal-summary").textContent="Chapter "+roman[keys.indexOf(chapter)]+" · "+regions[chapter].name+" · "+rs.filter(x=>found(x.id)).length+"/"+rs.length+" found · "+rs.filter(x=>painted(x.id)).length+" painted";
  rs.slice(chapterLeaf*5,chapterLeaf*5+5).forEach((item,j)=>{const i=chapterLeaf*5+j;
   const seen=found(item.id),done=painted(item.id),tr=make("tr"),td=make("td"),action=make("td"),b=makeButton(done?"Read leaf":"Open leaf",()=>openEntry(item,b,true));b.disabled=!seen;
   if(seen){const im=make("img");im.src=item.art;im.alt="";if(!done)im.style.filter="grayscale(1)";td.append(im)}
   td.append(make("strong",seen?item.name:"Undiscovered"),make("small",done?"Watercolour and history saved":seen?"Pencil notes · unpainted":"Look in Volume "+(i>=10?"II":"I")+" · path "+(Math.floor(i/5)%2+1)));
   action.append(b);tr.append(make("td",roman[keys.indexOf(chapter)]+" · "+String(i+1).padStart(2,"0")),td,action);list.append(tr)
  })
 }
 function coverMode(open){q("journal-cover").hidden=open;q("journal-contents").hidden=!open}
 q("chapter-prev").onclick=()=>{if(chapterLeaf>0){chapterLeaf--;renderJournal()}};q("chapter-next").onclick=()=>{if(chapterLeaf<Math.ceil(entries(book,chapter).length/5)-1){chapterLeaf++;renderJournal()}};q("back-to-contents").onclick=()=>{chapterOpen=false;renderJournal();q("chapters").querySelector("button")?.focus()};q("untie").onclick=()=>{coverMode(true);chapterOpen=false;renderJournal();q("chapters").querySelector("button")?.focus()};q("back-to-cover").onclick=()=>{coverMode(false);q("untie").focus()};
 q("open-journal").onclick=()=>{chapter=region;chapterLeaf=0;chapterOpen=false;renderJournal();coverMode(false);journal.showModal()};q("close-journal").onclick=()=>journal.close();journal.addEventListener("close",()=>{if(!entry.open)q("open-journal").focus({preventScroll:true})});
 window.addEventListener("storage",e=>{if(e.key===storageKey||e.key==="dolphintouch-little-wonders-expedition"){if(active()!==owner){owner=active();storageKey="dolphintouch-field-books-v1:"+encodeURIComponent(owner)}state=stateFromStorage();if(entry.open)entry.close();if(journal.open)renderJournal();render()}});
 render();
})();
