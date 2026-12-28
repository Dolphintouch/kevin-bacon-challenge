/* Optional printable stationery; isolated browser-owned record, no nature or cache changes. */
((root)=>{
"use strict";
const AU="dolphintouch-little-wonders-expedition",EU="dolphintouch-europe-preview-player-v1",prefix="dolphintouch-woodland-stationery-v1:";
const pieces=[
 ["au","Australia","I",1,"moonlight-painted-crossing.webp","Where the Paths Meet",40,91,"Look at the dry leaf-strewn path by the ferns.","trail-of-little-wonders.html#painted-trail","Lined woodland journal"],
 ["uk","England","II",2,"mistwood-walk-arrival.webp","Stepping-stone crossing",43,91,"Look at the dry path before the stepping stones.","mistwood-expedition.html?local-map=1","Nature observations journal"],
 ["de","Germany","III",3,"assets/trail-exp-de-0.webp","The Mossback Bridge",41,88,"Examine the dry path near the mossy tree roots.","little-wonders-expansion.html?trail=de&local-map=1","Woodland postcards"],
 ["us","United States","IV",4,"us-walk-savannah-0.webp","Where the cypresses meet",37,91,"Look along the sandy path near the large cypress.","starlit-american-expedition.html?local-map=1","Enchanted landscape postcards"],
 ["nl","Netherlands","V",5,"assets/trail-exp-nl-0.webp","Marram Pass",61,92,"Search the dry dune path between the grasses.","little-wonders-expansion.html?trail=nl&local-map=1","Compass, feather, acorn and lantern cards"],
 ["sc","Scotland","VI",6,"assets/trail-exp-sc-0.webp","Heather Brae",57,91,"Look for a parcel on the dry hillside path beside the heather.","little-wonders-expansion.html?trail=sc&local-map=1","Crystals, herbs, mushroom and keys cards"]
].map(([id,country,num,n,file,scene,x,y,hint,route,title])=>({id,country,num,n,file,scene,x,y,hint,route,title}));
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
const files={ink:"https://dolphintouch.github.io/fox-wisdom-oracle/woodland-stationery-ink-saving.pdf",paint:"https://dolphintouch.github.io/fox-wisdom-oracle/woodland-stationery-watercolour.pdf"};
const image=(p,kind)=>{const i=el("img");i.src="stationery/"+kind+"-"+p.n+".webp";i.alt=(kind==="ink"?"Colour your own artwork":"Watercolour artwork")+" · "+p.title;return i};
const backdrop=document.createElement("dialog");backdrop.className="woodland-stationery-dialog";backdrop.id="woodland-stationery-dialog";backdrop.setAttribute("aria-labelledby","woodland-stationery-heading");
let previous=null,active=null,activeOwner="";
function build(){
 if(backdrop.isConnected)return;
 document.body.append(backdrop);
 backdrop.addEventListener("close",()=>{previous?.focus({preventScroll:true});previous=null;active=null});
}
function view(p,opener,newly=false){
 if(!saved(store()).has(p.id))return;
 build();previous=opener||document.activeElement;active=p;activeOwner=owner(store());display(newly);
 if(!backdrop.open)backdrop.showModal();
 backdrop.querySelector(".stationery-close").focus({preventScroll:true});
}
function display(newly){
 const p=active;if(!p)return;
 const header=el("header","woodland-stationery-head");const h=el("h2","",p.title+" · "+p.country);h.id="woodland-stationery-heading";
 header.append(h,button("Close",()=>backdrop.close(),"stationery-close"));
 const info=el("p","woodland-stationery-info",newly?"A real printable treasure for your stationery collection. Print either version, free for personal use and gifting, not resale.":"Found at "+p.scene+". Print either version or download the artwork. Free for personal use and gifting, not resale.");
 const grid=el("div","stationery-pair");
 for(const [kind,name] of [["paint","Watercolour print"],["ink","Colour your own"]]){
  const fig=el("figure"),cap=el("figcaption","",name);const download=link("Download "+(kind==="ink"?"colour your own":"watercolour"),"stationery/"+kind+"-"+p.n+".webp");
  download.download="Dolphintouch-stationery-"+p.n+"-"+kind+".webp";
  fig.append(image(p,kind),cap,button("Print "+(kind==="ink"?"colour your own":"watercolour"),()=>printOne(kind)),download);
  grid.append(fig);
 }
 const extra=el("details","woodland-stationery-backs");
 const hasBack=["de","us"].includes(p.id);
 if(hasBack){
  extra.append(el("summary","","Matching reusable postcard backs"));
  const backs=el("div","stationery-pair");
  for(const [kind,name] of [["paint","Watercolour postcard back"],["ink","Colour your own postcard back"]]){
   const fig=el("figure"),cap=el("figcaption","",name),back=image({n:7,title:"Reusable postcard back"},kind);
   const download=link("Download "+name.toLowerCase(),"stationery/"+kind+"-7.webp");
   download.download="Dolphintouch-postcard-back-"+kind+".webp";
   fig.append(back,cap,button("Print "+name.toLowerCase(),()=>printOne(kind,true)),download);backs.append(fig);
  }
  extra.append(el("p","","Print this back as often as you need, or find it on page 7 of either free complete PDF below."),backs);
 }
 const footer=el("nav","woodland-stationery-links");footer.setAttribute("aria-label","Art collections");
 footer.append(link("My woodland stationery","woodland-stationery.html"),link("Free colour-your-own PDF",files.ink),link("Free watercolour PDF",files.paint));
 const printPage=el("article","woodland-stationery-print");printPage.hidden=true;
 backdrop.replaceChildren(header,info,grid,...(hasBack?[extra]:[]),footer,printPage);
}
function printOne(kind,back=false){
 if(!active||activeOwner!==owner(store())||!saved(store()).has(active.id))return;
 if(back&&!["de","us"].includes(active.id))return;
 const page=backdrop.querySelector(".woodland-stationery-print"),im=image(back?{n:7,title:"Reusable postcard back"}:active,kind);
 page.hidden=false;page.replaceChildren(im);
 const invoke=()=>{if(backdrop.open&&activeOwner===owner(store()))root.print()};
 const failed=()=>{page.hidden=true;const status=backdrop.querySelector(".woodland-stationery-info");if(status)status.textContent="This printable could not load. Reopen the parcel and try again.";};
 if(im.decode)im.decode().then(invoke,failed);else if(im.complete&&im.naturalWidth)invoke();else{im.addEventListener("load",invoke,{once:true});im.addEventListener("error",failed,{once:true});}
}
root.addEventListener("afterprint",()=>{const p=backdrop.querySelector(".woodland-stationery-print");if(p)p.hidden=true;});
root.addEventListener("storage",()=>{if(backdrop.open&&(activeOwner!==owner(store())||!saved(store()).has(active?.id)))backdrop.close();});
function scene({region,owner:scenePlayer,stage,controls,art}){
 if(!stage||!controls)return;
 stage.querySelectorAll(":scope > .woodland-stationery-token").forEach(n=>n.remove());
 controls.querySelectorAll(".woodland-stationery-action").forEach(n=>n.remove());
 const p=by(region);if(!p||String(art||"").split("?")[0]!==p.file)return;
 const who=owner(store());
 if(clean(scenePlayer)&&clean(scenePlayer)!==who)return;
 if(saved(store()).has(region)){
  controls.append(button("Open my stationery parcel",e=>view(p,e.currentTarget),"woodland-stationery-action"));return;
 }
 let token,action;
 const open=(e)=>{
  if(owner(store())!==who)return;
  const was=saved(store()).has(region);
  if(!claim(store(),region,who)){if(action)action.textContent="Couldn’t save the stationery. Try again.";return}
  token?.remove();action.textContent="Open my stationery parcel";view(p,action,!was);
 };
 token=button("",open,"woodland-stationery-token");token.setAttribute("aria-label","Look closely at the little stationery parcel");token.title="A little folded stationery parcel";
 token.style.setProperty("--stationery-x",p.x+"%");token.style.setProperty("--stationery-y",p.y+"%");
 const sprite=el("img");sprite.alt="";sprite.src="stationery/parcel.svg";token.append(sprite);stage.append(token);
 action=button("Look closely at the little stationery parcel",open,"woodland-stationery-action");controls.append(action);
}
function renderGallery(host){
 const have=saved(store());host.replaceChildren();
 const progress=document.querySelector("#stationery-count");if(progress)progress.textContent=have.size+" of 6 collected";
 for(const p of pieces){
  const found=have.has(p.id),card=el("article","stationery-gallery-card"+(found?" earned":""));
  const preview=el("div","stationery-gallery-previews");preview.setAttribute("aria-label","Artwork previews");
  for(const [kind,label] of [["paint","Watercolour"],["ink","Colour your own"]]){
   const fig=el("figure");const im=image(p,kind);im.loading="lazy";fig.append(im,el("figcaption","",label));preview.append(fig);
  }
  const badge=el("span","stationery-preview-badge",found?"Collected":"Preview · Still hidden");
  const h=el("h2","",p.country+" · "+p.title);
  card.append(badge,preview,h);
  if(found)card.append(el("p","","Found at "+p.scene+"."),button("Open my stationery pair",e=>view(p,e.currentTarget)));
  else card.append(el("p","","Still hidden. "+p.hint),link("Explore "+p.country,p.route));
  host.append(card);
 }
}
function boot(){const gallery=document.getElementById("stationery-gallery");if(gallery){renderGallery(gallery);root.addEventListener("storage",()=>renderGallery(gallery));document.addEventListener("visibilitychange",()=>{if(!document.hidden)renderGallery(gallery)})}}
root.TrailWoodlandStationery={scene,renderGallery};
document.addEventListener("DOMContentLoaded",boot);
})(typeof window==="undefined"?globalThis:window);
