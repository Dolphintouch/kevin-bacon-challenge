/* Extend the anonymous first trail start count to the three newer countries.
   Shares the same once-per-browser flag as AU, UK and US, without player names. */
(() => {
 "use strict";
 if(window.top!==window.self)return;
 const key="dolphintouch-trail-playtest-v1";
 const get=n=>{try{return localStorage.getItem(key+n)}catch{return null}};
 const save=(n,v)=>{try{localStorage.setItem(key+n,v);return true}catch{return false}};
 const privacy=()=>navigator.globalPrivacyControl===true||navigator.doNotTrack==="1"||window.doNotTrack==="1";
 let pending=false,startedMap=null,lastAttempt=0;
 async function start(){
  if(pending||!startedMap||get(":sent")||privacy()||navigator.onLine===false||Date.now()-lastAttempt<2000)return;
  const playId=get(":id")||globalThis.crypto?.randomUUID?.();
  if(!playId||!save(":id",playId))return;
  pending=true;lastAttempt=Date.now();
  const cancel=new AbortController(),timer=setTimeout(()=>cancel.abort(),10000);
  try{
   const r=await fetch("https://lanternwood-trail-lobby.gleamingknoll128.chatgpt.site/api/playtest/start",{method:"POST",credentials:"omit",headers:{"Content-Type":"application/json"},referrerPolicy:"no-referrer",signal:cancel.signal,body:JSON.stringify({playId,map:startedMap})});
   if([200,201].includes(r.status)&&(await r.json()).ok===true)save(":sent","1");
  }catch{}finally{clearTimeout(timer);pending=false}
 }
 document.addEventListener("click",event=>{
  const target=event.target instanceof Element?event.target.closest('#hotspots button[data-kind="on"],#hotspots button[data-kind="back"],#actions button.action-next,#actions button.action-back'):null;
  if(!event.isTrusted||!target||target.disabled||target.getAttribute("aria-disabled")==="true"||privacy())return;
  const map=document.querySelector('#country button[aria-current="true"]')?.dataset.country;
  if(!["de","nl","sc"].includes(map))return;
  startedMap=map;void start();
 },{capture:true,passive:true});
 window.addEventListener("online",()=>{void start()});
})();
