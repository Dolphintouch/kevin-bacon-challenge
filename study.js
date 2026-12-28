/* Naturalist's Study. Read-only display of an active explorer's existing saves. */
(function(root){"use strict";
const R={au:"Australia",uk:"England",de:"Germany",us:"United States",nl:"Netherlands",sc:"Scotland"}, B={nature:"Nature journal",myth:"Mythical journal",herbs:"Herbalist’s field book",crystals:"Crystal & mineral field book",tiny:"Tiny worlds notebook",sky:"Night sky journal",treasure:"Treasures & keepsakes"};
const order=Object.keys(R),AU="dolphintouch-little-wonders-expedition",arr=x=>Array.isArray(x)?x:[],norm=x=>String(x||"").trim().slice(0,40).toLowerCase(),tidy=x=>String(x||"").replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,"").trim().replace(/\s+/g," ").slice(0,40).toLowerCase(),key=x=>encodeURIComponent(norm(x)),signed=x=>typeof x==="string"&&!!x.trim();
const get=(s,k,f=null)=>{try{return JSON.parse(s.getItem(k)||"null")??f}catch{return f}},raw=(s,k)=>{try{return s.getItem(k)}catch{return null}};
function safeArt(v){return typeof v==="string"&&(/^(?:assets\/(?:[a-z0-9_-]+\/)*)?[a-z0-9][a-z0-9_-]*\.(?:webp|png|jpe?g|svg)(?:\?v=[a-z0-9_-]+)?$/i.test(v)||/^data:image\/(?:webp|png|jpeg);base64,[a-z0-9+/=]+$/i.test(v))?v:""}
function readStudy(store,c={}){
 const d=c.StudyData||{},regs=c.TrailExpansionData||{},jp=c.JourneyTreePaintings||{},lore=c.MythicalLore||{},au=get(store,AU,{}),person=au?.player||get(store,"dolphintouch-europe-preview-player-v1",""),owner=key(person),std=key(au?.player),field=encodeURIComponent(tidy(person)),items=[],seen=new Set();
 function add(kind,region,id,name,src,detail="",extra={}){
  const k=kind+":"+region+":"+id;if(typeof name!=="string"||!name.trim()||seen.has(k)||(kind!=="sky"&&!safeArt(src)))return;
  seen.add(k);items.push({kind,region,id,name,src:safeArt(src),detail,...extra})
 }
 function paint(r,k,p){if(!p)return;const cols=Math.max(1,Math.min(10,+p.cols||1)),rows=Math.max(1,Math.min(10,+p.rows||1)),index=Math.max(0,Math.min(cols*rows-1,+p.index||0));add("nature",r,k,p.name,p.src,"A watercolour from your saved nature journal.",{cols,rows,index});}
 const natureAU={...jp.au,...d.auExtra};for(const k of arr(au.paintings))if(typeof k==="string"&&Object.hasOwn(natureAU,k))paint("au",k,natureAU[k]);
 for(const [r,prefix] of [["uk","dolphintouch-mistwood-v1:"],["us","dolphintouch-american-v1:"]])for(const k of arr(get(store,prefix+std+":watercolours",[])))if(typeof k==="string"&&Object.hasOwn(jp[r]||{},k))paint(r,k,jp[r][k]);
 const fallback={de:{dipper:"trail-journal-uk-0-0.webp",sorrel:"trail-journal-uk-0-1.webp",fern:"trail-journal-de-fern.webp"},nl:{marram:"trail-journal-nl-marram.webp",bindweed:"trail-journal-nl-bindweed.webp",oystercatcher:"trail-journal-nl-oystercatcher.webp",cockle:"trail-journal-nl-cockle.webp"},sc:{"bell-heather":"trail-journal-sc-bell-heather.webp","red-deer":"trail-journal-sc-red-deer.webp",coot:"trail-journal-sc-coot.webp"}};
 for(const r of ["de","nl","sc"]){const cfg=regs[r];if(!cfg)continue;const slot="dolphintouch-europe-preview-v1:"+r+":"+owner,state=get(store,slot,{});
  for(const k of arr(get(store,slot+":paintings-v1",[]))){if(typeof k!=="string"||!/^\d+:\d+$/.test(k))continue;const [i,j]=k.split(":").map(Number),f=cfg.scenes?.[i]?.finds?.[j];if(f)paint(r,k,{name:f.name,src:f.paint||c.TrailMagicalArt?.[r+":"+f.id]||c.TrailPreviewPaint?.[r+":"+f.id]||fallback[r]?.[f.id]});}
  const long={de:"germany",nl:"netherlands",sc:"scotland"}[r];
  if(signed(state.signature))add("treasure",r,"cache-1",cfg.reward,c.TrailPreviewCacheArt?.[long+"-open"]||cfg.scenes?.find(v=>v.hideXY)?.art,"Signed cache keepsake · "+cfg.cacheName);
  for(const l of arr(cfg.levels))if(signed(state.levelLogs?.[l.id]?.signature))add("treasure",r,"cache-"+l.id,l.reward,l.openArt,"Signed cache keepsake · "+l.name);
  if(signed(state.magic?.signature)){const m=cfg.scenes?.find(v=>v.magic)?.magic;add("treasure",r,"magic",m?.keepsake,c.TrailMagicalArt?.[r+":open"],"Signed hidden sanctuary keepsake.");}
 }
 const my=get(store,"dolphintouch-mythical-journal-v1:"+owner,{}),fields=get(store,"dolphintouch-field-books-v1:"+field,{});
 const tiny=arr(get(store,"dolphintouch-micro-worlds-v1:"+owner,[])),sky=arr(get(store,"dolphintouch-night-sky-v1:"+owner,{})?.entries);
 for(const r of order){
  for(const i of arr(my.painted?.[r]))if(Number.isInteger(i)&&arr(my.finds?.[r]).includes(i)&&Array.isArray(lore[r]?.[i]))add("myth",r,"myth-"+i,lore[r][i][0],"mythical-"+r+"-watercolor-"+i+".webp",lore[r][i][1]||"A folklore watercolour.",{note:"An illustrated story or legend, not a real-world wildlife sighting."});
  for(const [cat,db] of [["herbs",c.DolphintouchHerbs],["crystals",c.DolphintouchCrystals]])for(const f of arr(db?.[r]))if(arr(fields.found).includes(f.id)&&arr(fields.painted).includes(f.id))add(cat,r,f.id,f.name,f.art,f.habitat||"",{note:cat==="herbs"?"Illustrated heritage only. Never use this game to identify, collect, consume or prepare plants.":"Illustrations only, not specimen identification or collecting advice."});
  const t=d.micro?.[r];if(t&&tiny.includes(r))add("tiny",r,"tiny-"+r,t.name,t.asset,t.note||"",{note:"An illustrated close-up from your notebook."});const s=d.sky?.[r];if(s&&sky.includes(r))add("sky",r,"sky-"+r,s.name,"",s.note||"",{points:s.points,edges:s.edges});
 }
 const held=[au.swaps?.items?.[0],...arr(au.swaps?.puzzleStash)].filter(Number.isInteger);
 for(const i of new Set(held)){const it=d.swaps?.[i];if(it)add("treasure","au","swap-"+i,it.name,it.src,"Carried in your trail backpack.",{count:held.filter(j=>j===i).length});}
 const regionCards=[["The Tide Compass","tide"],["The Fox’s Lantern","fox"],["The Star Postcard","star"]];
 for(const i of arr(au.found))if(Number.isInteger(i)&&regionCards[i]){let [n,f]=regionCards[i];add("treasure","au","main-"+i,n,"moonlight-keepsake-"+f+".webp","Main trail keepsake card.");}
 if(au.won===true)add("treasure","au","moonlight-chest","Moonlight Chest","moonheart-treasure-open.webp","The completed Australian trail’s main chest.");
 for(const [r,prefix] of [["uk","dolphintouch-mistwood-v1:"],["us","dolphintouch-american-v1:"]])for(const i of arr(get(store,prefix+std,{})?.seals))if(Number.isInteger(i)&&d.levels?.[r]?.[i]){const v=d.levels[r][i];add("treasure",r,"seal-"+i,v.name,v.src,v.detail,{note:"A signed-trail memory illustration."});}
 for(const id of arr(get(store,"dolphintouch-trail-patches-v1:"+std,{})?.earned)){const p=d.patches?.[id];if(p)add("treasure",({moonheart:"au",mistwood:"uk",american:"us",netherlands:"nl",germany:"de",scotland:"sc"}[id]||"all"),"patch-"+id,p.name,p.src,p.goal,{note:"Earned explorer patch."});}
 const charms=[],ukKit=get(store,"dolphintouch-mistwood-v1:"+std+":cache-kit-v1",{}),usKit=get(store,"dolphintouch-american-v1:"+std+":cache-kit-v1",{});
 if(au.keptKangaroo===true||arr(au.nature).includes(31))charms.push(["au","kangaroo"]);
 if(arr(au.reef?.kept).includes("dolphin-charm")&&!held.includes(6))charms.push(["au","dolphin"]);
 if(arr(ukKit.stock?.pack).includes("Dipper charm")||Object.values(get(store,"dolphintouch-trail-backpack-charms-v1:"+std,{})||{}).includes("dipper"))charms.push(["uk","dipper"]);
 if(arr(ukKit.charms).includes("fox"))charms.push(["uk","fox"]);if(arr(usKit.charms).includes("firefly"))charms.push(["us","firefly"]);
 if(raw(store,"dolphintouch-mistwood-v1:"+std+":wayfarer-ember")==="signed")charms.push(["uk","ember"]);
 if(get(store,"dolphintouch-american-v1:"+std+":pineglade-cache-v1",{})?.signed===true)charms.push(["us","pinecone"]);
 for(const [r,id]of charms){const v=d.charms?.[id];if(v)add("treasure",r,"charm-"+id,v.name,v.image,v.where);}
 const wander=get(store,"dolphintouch-woodland-wander-v1:"+encodeURIComponent(tidy(au?.player)),{}),gifts=d.homes||{},names={pam:"Pam",hazel:"Hazel",clover:"Clover",bramble:"Captain Bramble"},regions={pam:"au",hazel:"uk",clover:"us",bramble:"uk"};
 for(const id of Object.keys(names)){const r=regions[id],v=gifts[id];if(wander.homeGifts?.[id]===true&&v)add("treasure",r,"home-"+id,v.gift,"wander-gift-"+id+".webp",v.giftDetail);if(wander.sideFinds?.[id]===true&&d.sides?.[id])add("treasure",r,"side-"+id,d.sides[id].find,"wander-explore-"+id+".webp",d.sides[id].copy,{note:"Woodland Wander memory illustration."});if(wander.abilityFinds?.[id]===true&&d.display?.[id])add("treasure",r,"ability-"+id,d.display[id],"friendship-display-"+id+".webp","A personal treasure from "+names[id]+"’s special adventure.");for(const h of Object.keys(names))if(h!==id&&wander.friendGifts?.[id]?.[h]===true&&gifts[h])add("treasure",regions[h],"friend-"+id+"-"+h,gifts[h].gift,"friendship-gift-"+h+".webp","A friendship gift from "+names[h]+" to "+names[id]+".");}
 for(const [id,n,src] of [["flower","Gum Blossom Button","trail-pam-gum-button.svg"],["owl","Woodland Owl Token","trail-pam-owl-bead.svg"],["spiral","Moonlit Spiral","trail-pam-ammonite.svg"]])if(arr(wander.finds).includes(id))add("treasure","au","wander-"+id,n,src,"A keepsake from Woodland Wander.");
 return {items,owner,counts:Object.fromEntries(Object.keys(B).map(k=>[k,items.filter(x=>x.kind===k).length]))};
}
const api={readStudy,safeArt,R,B};if(typeof module==="object"&&module.exports){module.exports=api;return}root.NaturalistStudy=api;
const q=id=>document.getElementById(id),el=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt!=null)x.textContent=txt;return x};
let model,selected="all",region="all",page=0,shown=[],opened=null,index=0;const detail=q("study-detail"),size=8,regionText=r=>R[r]||"Across the trails";
function art(rec,large=false){
 const wrap=el("div","plate "+(rec.kind==="treasure"?"treasure-plate":""));wrap.setAttribute("aria-hidden","true");
 if(rec.kind==="sky"){wrap.classList.add("sky-plate");const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");svg.setAttribute("viewBox","0 0 500 300");const shape=(tag,a)=>{const x=document.createElementNS(ns,tag);for(const [k,v]of Object.entries(a))x.setAttribute(k,v);svg.append(x)};for(const [a,b]of arr(rec.edges)){const i=rec.points?.[a],j=rec.points?.[b];if(i&&j)shape("line",{x1:i[0],y1:i[1],x2:j[0],y2:j[1],stroke:"#d8cba3","stroke-width":"2",opacity:".8"})}for(const p of arr(rec.points))if(p?.every(Number.isFinite))shape("circle",{cx:p[0],cy:p[1],r:"4.4",fill:"#fff7d7",stroke:"#a7b9e9","stroke-width":"1.1"});wrap.append(svg);return wrap}
 const cols=rec.cols||1,rows=rec.rows||1,i=rec.index||0;
 if(cols>1||rows>1){const tile=el("div","plate-tile");tile.style.backgroundImage='url("'+rec.src+'")';tile.style.backgroundSize=(cols*100)+"% "+(rows*100)+"%";tile.style.backgroundPosition=(cols===1?50:(i%cols)/(cols-1)*100)+"% "+(rows===1?50:Math.floor(i/cols)/(rows-1)*100)+"%";wrap.append(tile)}
 else{const img=el("img");img.alt="";img.src=rec.src;img.loading=large?"eager":"lazy";img.decoding="async";img.onerror=()=>{if(img.parentNode)img.replaceWith(el("span","missing-art","Illustration unavailable"))};wrap.append(img)}return wrap;
}
function render(){
 model=readStudy(localStorage,root);q("saved-total").textContent=model.items.length+" saved "+(model.items.length===1?"memory":"memories")+" in the study.";
 const shelf=q("study-display");shelf.replaceChildren();[["nature"],["myth"],["herbs"],["crystals"],["tiny","sky"],["treasure"]].forEach((types,i)=>{const rec=model.items.find(v=>types.includes(v.kind));if(rec){const slot=el("div","display-frame frame-"+i);slot.append(art(rec));shelf.append(slot)}});
 for(const b of document.querySelectorAll("[data-kind]")){const k=b.dataset.kind;b.setAttribute("aria-pressed",String(k===selected));const n=b.querySelector("small");if(n)n.textContent=(k==="all"?model.items.length:model.counts[k])+" saved";}
 shown=model.items.filter(x=>(selected==="all"||x.kind===selected)&&(region==="all"||x.region===region));const pages=Math.max(1,Math.ceil(shown.length/size));page=Math.min(page,pages-1);
 q("shelf-title").textContent=selected==="all"?"All your saved discoveries":B[selected];q("shelf-number").textContent=shown.length+" "+(shown.length===1?"memory":"memories")+(region==="all"?" · All regions":" · "+R[region]);const cards=q("cards");cards.replaceChildren();
 if(!shown.length){const empty=el("div","empty");empty.append(el("h3",null,"A little space for wonders"),el("p",null,"Nothing has been saved on this shelf yet. Return to the trails and record or paint a discovery. Your study will fill as you explore."));cards.append(empty);}
 shown.slice(page*size,(page+1)*size).forEach((rec,n)=>{const b=el("button","collection-card");b.type="button";b.append(art(rec),el("span","card-name",rec.name),el("small","card-note",regionText(rec.region)+" · "+B[rec.kind]+(rec.count>1?" ×"+rec.count:"")));b.onclick=()=>{opened=b;index=page*size+n;openDetail();detail.showModal();q("detail-close").focus()};cards.append(b)});
 q("pager").hidden=pages<=1;q("page").textContent="Shelf "+(page+1)+" of "+pages;q("prev").disabled=page===0;q("next").disabled=page===pages-1;
}
function openDetail(){const rec=shown[index];if(!rec)return;q("detail-name").textContent=rec.name;q("detail-label").textContent=B[rec.kind]+" · "+regionText(rec.region);q("detail-art").replaceChildren(art(rec,true));q("detail-text").textContent=rec.detail||"A memory from your adventures.";q("detail-note").textContent=rec.note||"This is a display copy. Nothing is taken from your journal or backpack.";q("detail-position").textContent=(index+1)+" / "+shown.length;q("detail-prev").disabled=index===0;q("detail-next").disabled=index===shown.length-1}
function pick(k,scroll){if(k!=="all"&&!Object.hasOwn(B,k))return;selected=k;page=0;render();if(scroll)q("shelves").scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});}
for(const b of document.querySelectorAll("[data-kind]"))b.addEventListener("click",()=>pick(b.dataset.kind,b.closest(".scene")!==null));
q("region").addEventListener("change",e=>{region=R[e.target.value]?e.target.value:"all";page=0;render()});
q("prev").onclick=()=>{page=Math.max(0,page-1);render();q("shelves").scrollIntoView({block:"start"})};q("next").onclick=()=>{page++;render();q("shelves").scrollIntoView({block:"start"})};
q("detail-prev").onclick=()=>{if(index>0){index--;openDetail()}};q("detail-next").onclick=()=>{if(index<shown.length-1){index++;openDetail()}};q("detail-close").onclick=()=>detail.close();detail.addEventListener("close",()=>opened?.focus({preventScroll:true}));window.addEventListener("storage",()=>{if(detail.open)detail.close();render()});window.addEventListener("pageshow",()=>{if(detail.open)detail.close();render()});render();
})(typeof window!=="undefined"?window:globalThis);
