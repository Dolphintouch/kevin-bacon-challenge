/* Optional public copies. The solo player’s save and backpack never leave this browser. */
(() => {
"use strict";
const root="https://lanternwood-trail-lobby.gleamingknoll128.chatgpt.site/api/shared-hides";
const slots={
 "wood-bank":"Lanternwood Creek Bank",
 "coast-shore":"Moonwater Shoreline",
 "ridge-track":"Starlight Wildflower Track"
};
const titles={paperbark:"Paperbark Pocket",tideline:"A Little Tide-Line Hide",starstone:"Under a Starstone", "fern-pocket":"The Fern Pocket", "moon-cove":"Moonlight Cove", "quiet-trail":"The Quiet Trail Hide"};
const goods={marble:"Sea-glass marble",badge:"Wattle badge",pebble:"Painted moon pebble"};
const containers={tin:"Pocket tin",bison:"Woodland hide",chest:"Moonlight chest"};
const accessKey="dolphintouch-trail-sharing-key-v1:";
const receiptKey="dolphintouch-trail-sharing-receipts-v1:";
const visitorKey="dolphintouch-trail-share-visit-v1:";
const tokenPattern=/^[0-9a-f]{64}$/;
const idPattern=/^[a-f0-9-]{36}$/i;
const own=(o,k)=>Object.hasOwn(o,k);
function node(tag,content,cls){
 const n=document.createElement(tag);if(content)n.textContent=content;if(cls)n.className=cls;return n;
}
const but=(label,fn,cls="quiet")=>{const b=node("button",label,cls);b.type="button";b.addEventListener("click",fn);return b;};
const flatName=raw=>typeof raw==="string"?raw.trim().toLowerCase().slice(0,40):"";
const suffix=name=>encodeURIComponent(flatName(name));
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch{return null}};
const literal=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const ownRoute=browserName=>accessKey+suffix(browserName);
function keyRead(browserName){
 const k=read(ownRoute(browserName));return typeof k==="string"&&tokenPattern.test(k)?k:"";
}
function keyCreate(browserName){
 const old=keyRead(browserName);if(old)return old;
 const rng=window.crypto?.getRandomValues;
 if(!rng)return "";
 const k=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,"0")).join("");
 return literal(ownRoute(browserName),k)?k:"";
}
function cleanPlacer(raw){
 if(typeof raw!=="string"||raw.length>54)return null;
 const str=raw.normalize("NFC").trim().replace(/ +/g," ");
 if(!str)return "";
 if([...str].length<2||[...str].length>24||
    !/^[\p{L}\p{N}][\p{L}\p{M}\p{N} '’_-]*$/u.test(str)||!/\p{L}/u.test(str)||/\d{7,}/.test(str))return null;
 return str;
}
const stored=(who,type)=>read(type+suffix(who));
function receipts(who){const s=stored(who,receiptKey);return s&&typeof s==="object"?{...s}:{};}
function mirror(who,list){literal(receiptKey+suffix(who),Object.fromEntries(list.map(h=>[h.kind,h.expires])));}
function setReceipt(who,kind,expires){const live=receipts(who);if(expires)live[kind]=expires;else delete live[kind];return literal(receiptKey+suffix(who),live);}
function claimedRemote(who,kind){return Number(receipts(who)[kind])>Date.now();}
function visitorNotes(who){const s=stored(who,visitorKey);const saved=k=>Array.isArray(s?.[k])?s[k].filter(v=>typeof v==="string"&&idPattern.test(v)).slice(-160):[];return {hidden:saved("hidden"),found:saved("found")};}
const visitorWrite=(who,s)=>literal(visitorKey+suffix(who),s);
const cacheRow=h=>h&&typeof h.id==="string"&&idPattern.test(h.id)&&own(containers,h.kind)&&own(titles,h.title)&&own(slots,h.at)&&Number.isSafeInteger(h.expires)&&Array.isArray(h.swag)&&cleanPlacer(h.placer??"")!==null;
function rows(r){if(!Array.isArray(r?.hides))return [];return r.hides.filter(cacheRow).filter(h=>h.expires>Date.now());}
function successRow(r){return cacheRow(r?.hide)&&r.hide.expires>Date.now()?r.hide:null;}
async function api(path="",key="",body){
 const sender=typeof body!=="undefined";
 const ctl=new AbortController();
 const timeout=setTimeout(()=>ctl.abort(),8500);
 const headers={};if(key)headers["X-Hide-Key"]=key;if(sender)headers["Content-Type"]="application/json";
 try{
  const resp=await fetch(root+path,{method:sender?"POST":"GET",credentials:"omit",headers,
   body:sender?JSON.stringify(body):undefined,cache:"no-store",signal:ctl.signal,referrerPolicy:"no-referrer"});
  const r=await resp.json();
  if(!resp.ok||r?.error)throw new Error(r?.error||"Shared hides are temporarily unavailable.");
  return r;
 }catch(e){throw new Error(e?.name==="AbortError"||e instanceof TypeError?"Couldn’t reach the shared trail. Private hides still work.":e.message);}
 finally{clearTimeout(timeout)}
}
function mount({name}) {
 const shared=()=>flatName(name());
 const current=want=>shared()===want;
 let ownerDialog,visitDialog,ownerTrigger,visitorTrigger,activeOwner=0,activeVisitor=0;
 function ensure(which){
  let d=which==="owner"?ownerDialog:visitDialog;
  if(d)return d;
  d=node("dialog",null,"trail-cache-shop trail-share-dialog");
  d.setAttribute("aria-labelledby",which==="owner"?"trail-share-owner-title":"trail-share-visit-title");
  d.addEventListener("close",()=>{
   if(which==="owner"){activeOwner++;if(ownerTrigger?.isConnected)ownerTrigger.focus({preventScroll:true});}
   else{activeVisitor++;if(visitorTrigger?.isConnected)visitorTrigger.focus({preventScroll:true});}
  });
  if(which==="owner")ownerDialog=d;else visitDialog=d;
  document.body.append(d);
  return d;
 }
 const stageText=(dialog,title,role)=>{
  const head=node("header",null,"trail-shop-head"),h=node("h2",title);
  h.id=role==="owner"?"trail-share-owner-title":"trail-share-visit-title";
  const close=but("Close",()=>dialog.close());
  head.append(h,close);dialog.replaceChildren(head);return close;
 };
 async function shareSettings(h,opener,find){
  if(!own(slots,h.at)||!own(containers,h.kind))return;
  const dialog=ensure("owner"),who=shared();
  ownerTrigger=opener;
  const round=++activeOwner,close=stageText(dialog,"Share this hide","owner");
  const status=node("p",null,"trail-shop-status");status.setAttribute("role","status");
  const config=node("div",null,"trail-share-preview");
  dialog.append(node("p","You choose whether this hide has a public copy. Nothing is shared until you publish the listing.","trail-share-copy"),config,status);
  if(!dialog.open)dialog.showModal();close.focus();
  const holder=keyRead(who);
  let listing=null;
  if(holder){
   status.textContent="Checking whether this hide is already shared…";
   try{
    const mine=rows(await api("/mine",holder));
    if(round!==activeOwner||!dialog.open||!current(who))return;
    mirror(who,mine);listing=mine.find(x=>x.kind===h.kind)||null;
    status.textContent=listing?"This hide already has a public copy.":"This hide is private.";
   }catch(e){
    if(round!==activeOwner||!dialog.open)return;
    status.textContent=e.message;return;
   }
  }else status.textContent="This hide is private.";
  const maker=node("input"),pTitle=node("select"),titleLabel=node("label","Public hide title"),makerLabel=node("label","Placed by (optional public nickname or alias)");
  pTitle.id="trail-share-preset";titleLabel.htmlFor=pTitle.id;
  for(const [id,label] of Object.entries(titles)){
   const opt=node("option",label);opt.value=id;pTitle.append(opt);
  }
  pTitle.value=listing?.title||pTitle.value;
  maker.id="trail-share-placer";makerLabel.htmlFor=maker.id;maker.type="text";maker.maxLength=24;maker.autocomplete="off";
  maker.value=listing?.placer??cleanPlacer(name())??"";
  maker.placeholder="Leave blank to share anonymously";
  const cap=containers[h.kind];
  const intended=h.stuff.filter(s=>s.from==="shop"&&own(goods,s.id)).map(s=>s.id);
  const visibleGoods=intended.map(k=>goods[k]);
  const preview=node("p",null,"trail-share-preview-line");
  const along=node("p",cap+" at "+slots[h.at]+".");
  const contents=node("p",visibleGoods.length?"Visitors can see: "+visibleGoods.join(", ")+".":"Visitors can see the container and a blank log. No shop swag is listed.");
  const includesPrivateSwag=h.stuff.some(s=>s.from==="shop"&&!own(goods,s.id));
  const privacy=node("p",(includesPrivateSwag?"Shop exclusives stay in your private hide and aren’t shown in the public copy. ":"")+"Your private hide name, backpack swaps, progress and real-world information aren’t shared. Listed shop swag is for display only. Public listings expire after 30 days.");
  privacy.classList.add("trail-share-copy");
  const refreshLabel=()=>{
   const typed=cleanPlacer(maker.value);
   preview.textContent=typed===null?"Choose a nickname without contact details, or leave it blank.":titles[pTitle.value]+(typed?" · Placed by "+typed:" · Shared anonymously");
  };
  maker.addEventListener("input",refreshLabel);pTitle.addEventListener("change",refreshLabel);refreshLabel();
  const action=node("div",null,"trail-share-buttons");
  const syncOpener=text=>{opener.textContent=text;opener.setAttribute("aria-label",text+": "+cap)};
  const publish=but(listing?"Update public listing":"Publish this listing",async()=>{
   if(!current(who)){dialog.close();return;}
   const live=find(h.kind);
   const liveSwag=live?.stuff.filter(s=>s.from==="shop"&&own(goods,s.id)).map(s=>s.id);
   if(!live||live.at!==h.at||JSON.stringify(liveSwag)!==JSON.stringify(intended)){
    status.textContent="The hide changed. Close this window and preview it again.";return;
   }
   const placer=cleanPlacer(maker.value);
   if(placer===null){
    status.textContent="Use letters, numbers, spaces, underscores, apostrophes or dashes, 2–24 characters. No links or contact details.";
    maker.focus();return;
   }
   const token=keyCreate(who);
   if(!token){status.textContent="Your browser couldn’t save the ownership key. Nothing was shared.";return;}
   if(!setReceipt(who,h.kind,Date.now()+30*24*60*60*1000)){status.textContent="This browser couldn’t save listing controls. Nothing was shared.";return;}
   publish.disabled=true;remove.disabled=true;close.disabled=true;
   status.textContent="Publishing this public copy…";
   try{
    // Only these preset fields and the explicitly chosen public nickname are sent.
    const result=successRow(await api("/share",token,{kind:h.kind,title:pTitle.value,at:h.at,swag:intended,placer}));
    if(!result)throw new Error("The listing couldn’t be confirmed. Reopen sharing options to check.");
    setReceipt(who,h.kind,result.expires);
    if(round!==activeOwner||!dialog.open)return;
    syncOpener("Manage sharing");
    publish.textContent="Update public listing";remove.hidden=false;
    status.textContent="Shared with other explorers. Your own hide and swag are unchanged.";
   }catch(e){if(round===activeOwner&&dialog.open)status.textContent=e.message;}
   finally{publish.disabled=false;remove.disabled=false;close.disabled=false;}
  },"trail-shop-buy");
  const remove=but("Remove public listing",async()=>{
   if(!current(who)){dialog.close();return;}
   publish.disabled=true;remove.disabled=true;close.disabled=true;
   try{
    const token=keyRead(who);
    if(token)await api("/unshare",token,{kind:h.kind});
    setReceipt(who,h.kind,0);
    if(round!==activeOwner||!dialog.open)return;
    syncOpener("Share with other explorers");
    publish.textContent="Publish this listing";remove.hidden=true;
    status.textContent="The listing was removed. Your own hide is still here.";
   }catch(e){if(round===activeOwner&&dialog.open)status.textContent=e.message;}
   finally{publish.disabled=false;remove.disabled=false;close.disabled=false;}
  });
  remove.hidden=!listing;
  action.append(publish,remove);
  config.append(titleLabel,pTitle,makerLabel,maker,preview,along,contents,privacy,action);
 }
 function workshop(parent,h,find){
  if(!own(slots,h.at))return;
  const line=node("div",null,"trail-share-buttons trail-share-workshop");
  const b=but(claimedRemote(shared(),h.kind)?"Manage sharing":"Share with other explorers",e=>shareSettings(h,e.currentTarget,find));
  b.setAttribute("aria-label",b.textContent+": "+containers[h.kind]);
  line.append(b);parent.append(line);
 }
 async function beforeRecall(kind){
  const who=shared(),key=keyRead(who);
  if(!key||!claimedRemote(who,kind))return {ok:true};
  try{await api("/unshare",key,{kind});setReceipt(who,kind,0);return {ok:current(who)};}
  catch(e){return {ok:false,message:"Couldn’t remove any public copy. Try again before bringing the hide back."};}
 }
 async function beforeReset(){
  const who=shared(),key=keyRead(who);
  if(!key||!Object.keys(containers).some(kind=>claimedRemote(who,kind)))return {ok:true};
  try{
   const mine=rows(await api("/mine",key));
   await Promise.all(mine.map(h=>api("/unshare",key,{kind:h.kind})));
   mirror(who,[]);
   return current(who)?{ok:true}:{ok:false,message:"Your explorer changed. Nothing was reset."};
  }catch{return {ok:false,message:"Couldn’t remove your public listings. Try again before resetting this save."};}
 }
 function visitorHome(at,key,list,body){
  const who=shared(),notes=visitorNotes(who);
  body.replaceChildren();
  const shown=list.filter(h=>!notes.hidden.includes(h.id));
  if(!shown.length)body.append(node("p","No shared hides are visible at this spot just now."));
  for(const h of shown){
   const card=node("article",null,"trail-share-listing");
   const seen=notes.found.includes(h.id);
   card.append(node("h3",titles[h.title]),node("p",containers[h.kind]+(h.placer?" · Placed by "+h.placer:" · Shared anonymously")+(seen?" · Found":"")));
   const open=but("Look inside",()=>visitorFind(at,key,list,h,body),"trail-shop-buy");
   open.setAttribute("aria-label","Look inside "+titles[h.title]);
   card.append(open);body.append(card);
  }
  if(list.some(h=>notes.hidden.includes(h.id))){
   body.append(but("Show hides I’ve hidden here",()=>{
    const past=visitorNotes(who),ids=new Set(list.map(h=>h.id));
    past.hidden=past.hidden.filter(id=>!ids.has(id));
    visitorWrite(who,past);visitorHome(at,key,list,body);
   }));
  }
 }
 function visitorFind(at,key,list,h,body){
  if(!current(key))return;
  const notes=visitorNotes(key);
  body.replaceChildren();
  body.append(node("h3",titles[h.title]),node("p",h.placer?"Placed by "+h.placer:"Shared anonymously"),node("p",containers[h.kind]+" · "+slots[at]));
  const sw=h.swag.filter(item=>own(goods,item));
  if(sw.length){
   const ul=node("ul",null,"trail-hide-contents");
   for(const k of sw)ul.append(node("li",goods[k]));body.append(ul);
  }else body.append(node("p","Inside is a blank log strip."));
  body.append(node("p","This is a companion view of another explorer’s hide. You can record the find on this device, but nothing is taken or earned.","trail-share-copy"));
  const stat=node("p",notes.found.includes(h.id)?"You recorded this find earlier.":null,"trail-shop-status");stat.setAttribute("role","status");
  const action=node("div",null,"trail-share-buttons");
  const sign=but("Mark found",()=>{
   const next=visitorNotes(key);if(!next.found.includes(h.id))next.found.push(h.id);
   if(visitorWrite(key,next)){sign.disabled=true;stat.textContent="Find marked on this device.";}
   else stat.textContent="This device couldn’t save the find.";
  },"trail-shop-buy");
  sign.disabled=notes.found.includes(h.id);
  action.append(sign,but("Back to shared hides",()=>visitorHome(at,key,list,body)),but("Hide this listing on this device",()=>{
   const next=visitorNotes(key);if(!next.hidden.includes(h.id))next.hidden.push(h.id);
   if(visitorWrite(key,next))visitorHome(at,key,list,body);else stat.textContent="This device couldn’t hide the listing.";
  }));
  window.TrailHideScroll?.mount({host:body,publicLog:true,
   current:()=>current(key)&&!!visitDialog?.open,validate:cleanPlacer,
   load:()=>api("/log?id="+encodeURIComponent(h.id)),
   sign:nickname=>api("/sign","",{id:h.id,nickname})});
  body.append(action,stat);
  const focus=sign.disabled?action.children[1]:sign;focus.focus();
 }
 async function openVisitors(at,trigger){
  if(!own(slots,at))return;
  const who=shared(),dialog=ensure("visit"),round=++activeVisitor;
  visitorTrigger=trigger;const close=stageText(dialog,"Shared explorer hides","visit");
  const status=node("p","Looking for shared hides at "+slots[at]+"…","trail-shop-status");status.setAttribute("role","status");
  const body=node("div",null,"trail-share-visitor");
  dialog.append(status,body);if(!dialog.open)dialog.showModal();close.focus();
  try{
   // Visitors send only a preset in-game location, never an ownership key.
   const listings=rows(await api("?at="+encodeURIComponent(at)));
   if(round!==activeVisitor||!dialog.open||!current(who))return;
   status.textContent=slots[at]+" · Placed by other trail explorers";
   visitorHome(at,who,listings,body);
  }catch(e){if(round===activeVisitor&&dialog.open)status.textContent=e.message;}
 }
 function scene(at,foot,markers){
  for(const place of [foot,markers])place.querySelectorAll("[data-shared-hook]").forEach(a=>a.remove());
  if(!own(slots,at))return;
  const label="Look for shared explorer hides";
  const a=but(label,e=>openVisitors(at,e.currentTarget),"quiet trail-share-scene");
  a.dataset.sharedHook="1";foot.append(a);
 }
 return {workshop,scene,beforeRecall,beforeReset};
}
window.TrailSharedHides={mount};
})();
