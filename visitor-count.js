/* Dolphintouch first-party visit count. Only site label, no browser ID or page path. */
(() => {
 "use strict";
 if (window.top !== window.self) return;
 const parts=location.pathname.split("/").filter(Boolean);
 const site=parts[0]==="kevin-bacon-challenge"?"kevin":parts[0]==="fox-wisdom-oracle"?"cards":null;
 if (!site) return;
 const key="dolphintouch-visit-v1:"+site;
 const skip=()=>navigator.globalPrivacyControl===true||navigator.doNotTrack==="1"||window.doNotTrack==="1";
 const settings=()=>{try{return localStorage.getItem(key+":optout")==="1"}catch{return true}};
 function addPrivacyNote(){
  const footer=document.querySelector("footer");
  if (!footer||footer.querySelector("[data-visit-privacy]"))return;
  const p=document.createElement("p");p.dataset.visitPrivacy="true";
  p.style.fontSize=".85rem";p.style.margin=".5rem 0";p.style.lineHeight="1.5";
  p.append("Anonymous daily website counts (no names or browser IDs). ");
  const b=document.createElement("button");b.type="button";b.style.font="inherit";b.style.cursor="pointer";
  const update=()=>{b.disabled=skip();b.textContent=skip()?"Privacy setting honoured":settings()?"Enable anonymous counting":"Disable anonymous counting";};
  b.addEventListener("click",()=>{try{localStorage.setItem(key+":optout",settings()?"0":"1")}catch{}update()});
  update();p.append(b);footer.append(p);
 }
 function count(){
  if (document.visibilityState!=="visible"||document.prerendering||skip()||settings())return;
  const day=new Intl.DateTimeFormat("en-CA",{timeZone:"Australia/Brisbane",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  const send=async()=>{
   try {
    if(localStorage.getItem(key+":day")===day||skip()||settings())return;
    localStorage.setItem(key+":day",day);
   }catch{return}
   try{await fetch("https://lanternwood-trail-lobby.gleamingknoll128.chatgpt.site/api/site-visit",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({site}),credentials:"omit",referrerPolicy:"no-referrer",keepalive:true})}catch{}
  };
  if(navigator.locks?.request)void navigator.locks.request(key,send).catch(()=>{});
  else void send();
 }
 addPrivacyNote();count();
 document.addEventListener("visibilitychange",count,{passive:true});
 document.addEventListener("prerenderingchange",count,{once:true});
 window.addEventListener("pageshow",count,{passive:true});
})();
