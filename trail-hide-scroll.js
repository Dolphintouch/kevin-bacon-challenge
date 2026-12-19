(() => {
"use strict";
const make=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n;};
let serial=0;
function mount({host,publicLog=false,nickname="",localEntry=null,legacy=false,load,sign,validate,current}={}){
 if(!host||typeof sign!=="function")return null;
 const box=make("section",null,"trail-hide-scroll"),roll=make("button",null,"trail-hide-roll"),paper=make("div",null,"trail-hide-paper");
 const id="trail-hide-paper-"+ ++serial;
 roll.type="button";roll.setAttribute("aria-expanded","false");roll.setAttribute("aria-controls",id);
 roll.innerHTML='<svg viewBox="0 0 52 33" aria-hidden="true" focusable="false"><path d="M4 7h36q6 0 6 6v7q0 5-5 5H8q-4 0-4-4Z" fill="#d4ac79" stroke="#5c3e35" stroke-width="1.3"/><ellipse cx="40" cy="16" rx="8" ry="9" fill="#f7db9d" stroke="#73553c" stroke-width="1.3"/><ellipse cx="40" cy="16" rx="3.4" ry="4.6" fill="#8e653e"/><path d="M7 12q10 2 24 0m-24 7q12 2 25-1m-13-10q2 7 0 15" fill="none" stroke="#8e6c47" stroke-width="1.2" opacity=".8"/></svg>';
 const rollText=make("span","Unroll the logbook");roll.append(rollText);
 paper.id=id;paper.hidden=true;const heading=make("h3","Trail logbook");
 const hint=make("p",publicLog?"Public signatures are optional. Mark found privately below if you don’t want to share a nickname.":"This is your personal logbook. Its signature stays in this browser.","trail-hide-log-hint");
 const list=make("ol",null,"trail-hide-signatures");list.setAttribute("aria-label","Names in this logbook");list.tabIndex=0;
 const status=make("p",null,"trail-hide-log-status");status.setAttribute("role","status");
 const inputs=make("div",null,"trail-hide-sign-form"),label=make("label",publicLog?"Public trail nickname":"Nickname to keep in your log"),input=make("input");
 input.type="text";input.maxLength=publicLog?54:40;input.placeholder="Trail nickname";input.autocomplete="off";input.id=id+"-nickname";label.htmlFor=input.id;
 if(!publicLog)input.value=nickname;
 const consent=make("label",null,"trail-hide-consent"),check=make("input");
 check.type="checkbox";
 consent.append(check,make("span","I want this nickname to appear publicly on this shared hide."));
 const send=make("button",publicLog?"Sign publicly":"Sign my log","quiet");send.type="button";
 const retry=make("button","Reload signatures","quiet trail-hide-log-retry");retry.type="button";retry.hidden=true;
 inputs.append(label,input);if(publicLog)inputs.append(consent);inputs.append(send);
 paper.append(heading,hint,list,inputs,retry,status);box.append(roll,paper);host.append(box);
 let opened=false,ready=!publicLog,busy=false,done=!!localEntry||legacy,full=false,rows=localEntry?[localEntry]:[],tick=0;
 const alive=()=>box.isConnected&&(current?.()??true);
 function fill(){
  list.replaceChildren();
  if(!rows.length){
   const blank=legacy?"Signed earlier · no nickname recorded":publicLog&&!ready?"The paper is waiting for the shared signatures.":"No signatures yet.";
   list.append(make("li",blank,"trail-hide-log-blank"));
  }else for(const row of rows.slice(0,40)){
   if(typeof row?.nickname!=="string"||!row.nickname.trim())continue;
   const line=make("li");line.append(make("strong",row.nickname.trim().slice(0,40)));
   const when=typeof row.signedAt==="string"?new Date(row.signedAt):null;
   if(when&&!Number.isNaN(when.getTime())){const time=make("time",new Intl.DateTimeFormat("en-AU",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}).format(when));time.dateTime=row.signedAt;line.append(time);}
   list.append(line);
  }
  inputs.hidden=done||full;
  send.disabled=busy||!ready||(publicLog&&!check.checked);
 }
 function message(msg=""){status.textContent=msg;}
 async function refresh(){
  if(!publicLog||typeof load!=="function")return;
  const request=++tick;ready=false;retry.hidden=true;fill();message("Reading the shared log…");
  try{
   const value=await load();if(request!==tick||!alive())return;
   rows=Array.isArray(value?.entries)?value.entries:[];ready=true;full=value?.full===true;
   message(full?"This logbook is full. You can still mark the find privately.":"");
  }catch(e){if(request!==tick||!alive())return;retry.hidden=false;message(e?.message||"Couldn’t load the public log. Private finds still work.");}
  fill();
 }
 roll.addEventListener("click",()=>{
  opened=!opened;roll.setAttribute("aria-expanded",String(opened));rollText.textContent=opened?"Roll up the logbook":"Unroll the logbook";
  paper.hidden=!opened;
  if(opened&&!ready&&retry.hidden)refresh();
 });
 check.addEventListener("change",fill);retry.addEventListener("click",refresh);
 send.addEventListener("click",async()=>{
  if(busy||done||full||!ready||!alive()||(publicLog&&!check.checked))return;
  const value=validate?validate(input.value):input.value.trim();
  if(!value){message(publicLog?"Choose a nickname of 2–24 letters or numbers, with spaces, hyphens or apostrophes if useful.":"Enter the nickname you want to keep in this log.");input.focus();return;}
  busy=true;fill();message(publicLog?"Signing the shared log…":"Signing your log…");
  try {
   const result=await sign(value);
   if(!alive())return;
   if(result?.ok===false){message(result.message||"The log couldn’t be signed.");return;}
   const entry=result?.entry;if(typeof entry?.nickname!=="string"||!entry.nickname.trim()){message("Could not confirm the signature. Please try again.");return;}
   rows=[entry,...rows.filter(x=>String(x?.nickname).toLowerCase()!==entry.nickname.toLowerCase())].slice(0,40);
   done=true;message(result?.message||(result?.already?"That nickname was signed earlier.":publicLog?"Your nickname is signed on the public log.":"Your nickname is saved in your personal log."));
  }catch(e){if(alive())message(e?.message||"The log couldn’t be signed. Try again.");}
  finally{busy=false;if(alive()){fill();if(done)roll.focus({preventScroll:true});}}
 });
 fill();return box;
}
window.TrailHideScroll=Object.freeze({mount});
})();
