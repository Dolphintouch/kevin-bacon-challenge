/* Optional collectible art; isolated browser-owned record, no nature or cache changes. */
((root)=>{
"use strict";
const AU="dolphintouch-little-wonders-expedition",EU="dolphintouch-europe-preview-player-v1",prefix="dolphintouch-artist-folios-v1:";
const pieces=[
 ["au","Australia","I",1,"moonlight-painted-wood-hollow.webp","Fernlight Hollow",74,88,"Look along the flat stones on the right of the woodland path.","trail-of-little-wonders.html#painted-trail"],
 ["uk","England","II",2,"mistwood-walk-hollow-log.webp","Fallen oak",63,69,"The old fallen oak holds something small among its weathered bark.","mistwood-expedition.html?local-map=1"],
 ["de","Germany","III",3,"assets/trail-exp-de-1.webp","The Old Sluice Mill",25,78,"Examine the dry verge beside the path to the old mill.","little-wonders-expansion.html?trail=de&local-map=1"],
 ["us","United States","IV",4,"us-walk-savannah-4.webp","Birch Backwater",27,88,"Look at the quiet edge of the sandy backwater path below the birches.","starlit-american-expedition.html?local-map=1"],
 ["nl","Netherlands","V",5,"assets/trail-exp-nl-1.webp","The Silver Tide Lookout",36,81,"Search the dry bank well above the waterline and beside the driftwood.","little-wonders-expansion.html?trail=nl&local-map=1"],
 ["sc","Scotland","VI",6,"assets/trail-exp-sc-1.webp","Stonewake Crossing",62,91,"Among the stones on the dry near shore, something handmade rests beside the heather.","little-wonders-expansion.html?trail=sc&local-map=1"]
].map(([id,country,num,n,file,scene,x,y,hint,route])=>({id,country,num,n,file,scene,x,y,hint,route}));
const ids=new Set(pieces.map(p=>p.id)),by=id=>pieces.find(p=>p.id===id);
const read=(store,key)=>{try{return JSON.parse(store.getItem(key)||"null")}catch{return null}};
const clean=v=>typeof v==="string"?v.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,"").trim().replace(/\s+/g," ").slice(0,40).toLowerCase():"";
const owner=store=>clean(read(store,AU)?.player||read(store,EU));
const key=store=>prefix+encodeURIComponent(owner(store));
const saved=store=>new Set((Array.isArray(read(store,key(store))?.earned)?read(store,key(store)).earned:[]).filter(id=>ids.has(id)));
function claim(store,id,expected){
 if(!ids.has(id)||owner(store)!==expected)return false;
 const record=saved(store);
 if(record.has(id))return true;
 record.add(id);
 try{store.setItem(key(store),JSON.stringify({earned:[...record]}));return saved(store).has(id)}catch{return false;}
}
if(typeof module==="object"&&module.exports){module.exports={pieces,owner,key,saved,claim,prefix};return;}
const store=()=>root.localStorage;
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
const button=(copy,fn,cls)=>{const b=el("button",cls,copy);b.type="button";b.addEventListener("click",fn);return b};
const link=(copy,url)=>{const a=el("a","",copy);a.href=url;return a};
const files={line:"https://dolphintouch.github.io/fox-wisdom-oracle/woodland-fairy-colouring-pages.pdf",paint:"https://dolphintouch.github.io/fox-wisdom-oracle/woodland-fairy-watercolour-prints.pdf"};
const image=(p,kind)=>{const i=el("img");i.src="assets/artist-folios/"+kind+"-"+p.n+".webp";i.alt=(kind==="line"?"Colouring page":"Watercolour artwork")+" from woodland folio "+p.num;return i};
const backdrop=document.createElement("dialog");backdrop.className="artist-folio-dialog";backdrop.id="artist-folio-dialog";backdrop.setAttribute("aria-labelledby","artist-folio-heading");
let previous=null,active=null,mode="paint",activeOwner="";
function build(){
 if(backdrop.isConnected)return;
 document.body.append(backdrop);
 backdrop.addEventListener("close",()=>{previous?.focus({preventScroll:true});previous=null;active=null});
}
function view(p,opener,newly=false){
 if(!saved(store()).has(p.id))return;
 build();previous=opener||document.activeElement;active=p;activeOwner=owner(store());mode="paint";display(newly);
 if(!backdrop.open)backdrop.showModal();
 backdrop.querySelector(".artist-close").focus({preventScroll:true});
}
function display(newly){
 const p=active;if(!p)return;
 const header=el("header","artist-folio-head");const h=el("h2","","Artist’s folio "+p.num+" · "+p.country);h.id="artist-folio-heading";
 header.append(h,button("Close",()=>backdrop.close(),"artist-close"));
 const info=el("p","artist-folio-info",newly?"A real treasure for your art collection. This pair is yours to keep.":"Found at "+p.scene+". Your saved pair is yours to keep.");
 const grid=el("div","artist-pair");
 for(const [kind,name] of [["paint","Watercolour print"],["line","Matching colouring page"]]){
  const fig=el("figure"),cap=el("figcaption","",name);fig.append(image(p,kind),cap,button("Print "+(kind==="line"?"colouring page":"watercolour"),()=>printOne(kind)));
  grid.append(fig);
 }
 const footer=el("nav","artist-folio-links");footer.setAttribute("aria-label","Art collections");
 footer.append(link("My artist’s folios","artist-folios.html"),link("Free colouring PDF",files.line),link("Free watercolour PDF",files.paint));
 const printPage=el("article","artist-folio-print");printPage.hidden=true;
 backdrop.replaceChildren(header,info,grid,footer,printPage);
}
function printOne(kind){
 if(!active||activeOwner!==owner(store())||!saved(store()).has(active.id))return;
 const page=backdrop.querySelector(".artist-folio-print"),im=image(active,kind);
 page.hidden=false;page.replaceChildren(im,el("p","","Dolphintouch · Artist’s folio "+active.num+" · "+active.country));
 const invoke=()=>{if(backdrop.open&&activeOwner===owner(store()))root.print()};
 if(im.decode)im.decode().then(invoke,invoke);else invoke();
}
root.addEventListener("afterprint",()=>{const p=backdrop.querySelector(".artist-folio-print");if(p)p.hidden=true;});
root.addEventListener("storage",()=>{if(backdrop.open&&(activeOwner!==owner(store())||!saved(store()).has(active?.id)))backdrop.close();});
function scene({region,stage,controls,art}){
 if(!stage||!controls)return;
 stage.querySelectorAll(":scope > .artist-folio-token").forEach(n=>n.remove());
 controls.querySelectorAll(".artist-folio-action").forEach(n=>n.remove());
 const p=by(region);if(!p||String(art||"").split("?")[0]!==p.file)return;
 const who=owner(store());
 if(saved(store()).has(region)){
  controls.append(button("Open my artist’s folio",e=>view(p,e.currentTarget),"artist-folio-action"));return;
 }
 let token,action;
 const open=(e)=>{
  if(owner(store())!==who)return;
  const was=saved(store()).has(region);
  if(!claim(store(),region,who)){if(action)action.textContent="Couldn’t save the folio. Try again.";return}
  token?.remove();action.textContent="Open my artist’s folio";view(p,action,!was);
 };
 token=button("",open,"artist-folio-token");token.setAttribute("aria-label","Look closely at the little artist’s folio");token.title="A small artist’s folio";
 token.style.setProperty("--folio-x",p.x+"%");token.style.setProperty("--folio-y",p.y+"%");
 const sprite=el("img");sprite.alt="";sprite.src="assets/artist-folios/artist-folio.svg";token.append(sprite);stage.append(token);
 action=button("Look closely at the little artist’s folio",open,"artist-folio-action");controls.append(action);
}
function renderGallery(host){
 const have=saved(store());host.replaceChildren();
 const progress=document.querySelector("#folio-count");if(progress)progress.textContent=have.size+" of 6 collected";
 for(const p of pieces){
  const found=have.has(p.id),card=el("article","artist-gallery-card"+(found?" earned":""));
  const cover=found?image(p,"paint"):el("div","artist-gallery-blank","✦");const h=el("h2","",p.country+" · Folio "+p.num);
  card.append(cover,h);
  if(found)card.append(el("p","","Found at "+p.scene+"."),button("Open my art pair",e=>view(p,e.currentTarget)));
  else card.append(el("p","","Still hidden. "+p.hint),link("Explore "+p.country,p.route));
  host.append(card);
 }
}
function boot(){const gallery=document.getElementById("artist-gallery");if(gallery){renderGallery(gallery);root.addEventListener("storage",()=>renderGallery(gallery));document.addEventListener("visibilitychange",()=>{if(!document.hidden)renderGallery(gallery)})}}
root.TrailArtistFolios={scene,renderGallery};
document.addEventListener("DOMContentLoaded",boot);
})(typeof window==="undefined"?globalThis:window);
