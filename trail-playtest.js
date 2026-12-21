(() => {
  "use strict";
  if(window.parent!==window&&new URLSearchParams(location.search).has("book-chapter"))return;
  const map = document.currentScript?.dataset.map;
  if (!["au","uk","us"].includes(map)) return;
  const au = map === "au";
  const base = "https://lanternwood-trail-lobby.gleamingknoll128.chatgpt.site/api/playtest";
  const key = "dolphintouch-trail-playtest-v1";
  const node = (tag,text,attrs={}) => {
    const n=document.createElement(tag);
    if(text)n.textContent=text;
    for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
    return n;
  };
  const get = n => {try{return localStorage.getItem(key+n)}catch{return null}};
  const save = (n,v) => {try{localStorage.setItem(key+n,v);return true}catch{return false}};
  const uuid = () => globalThis.crypto?.randomUUID?.();
  async function post(path,payload){
    const cancel=new AbortController(),timer=setTimeout(()=>cancel.abort(),10000);
    try{
      const r=await fetch(base+path,{method:"POST",credentials:"omit",headers:{"Content-Type":"application/json"},referrerPolicy:"no-referrer",signal:cancel.signal,body:JSON.stringify(payload)});
      if(![200,201].includes(r.status)||(await r.json()).ok!==true)throw new Error("not saved");
    }finally{clearTimeout(timer)}
  }
  let pending=false,clicked=false,lastAttempt=0;
  async function start(){
    if(pending||get(":sent")||navigator.globalPrivacyControl===true||Date.now()-lastAttempt<2000||navigator.onLine===false)return;
    const playId=get(":id")||uuid();
    if(!playId||!save(":id",playId))return;
    pending=true;lastAttempt=Date.now();
    try{await post("/start",{playId,map});save(":sent","1")}catch{}finally{pending=false}
  }
  const moves=au?'.hero-tools a[href="#painted-trail"],#walk-start,#world button.waypoint,#painted-foot button[data-direction],#painted-beacons button[data-kind="move"]':'#pins button.route,#markers button[data-direction],#spots button[data-direction]';
  document.addEventListener("click",event=>{
    const target=event.target instanceof Element?event.target.closest(moves):null;
    if(!event.isTrusted||!target||target.disabled||target.getAttribute("aria-disabled")==="true")return;
    clicked=true;void start();
  },{capture:true,passive:true});
  window.addEventListener("online",()=>{if(clicked)void start()});
  const foot=document.querySelector(au?".painted-last":".regional-foot");
  if(!foot||!globalThis.HTMLDialogElement)return;
  const open=node("button","✎ Leave a trail note",{type:"button","aria-haspopup":"dialog",class:au?"quiet":"","data-trail-tone":"book"});
  const dialog=node("dialog",null,{id:"trail-playtest-note","aria-labelledby":"trail-playtest-title","aria-describedby":"trail-playtest-intro"});
  dialog.append(node("h2","I played!",{id:"trail-playtest-title"}),node("p","Tell me what you enjoyed or where you got stuck. This note goes privately to Dolphintouch, the game’s creator. No sign-in needed.",{id:"trail-playtest-intro"}));
  const form=node("form");
  function field(tag,id,label,maxlength){
    const input=node(tag,null,{id,maxlength,autocomplete:"off",...(tag==="textarea"?{rows:"4"}:{})});
    form.append(node("label",label,{for:id}),input);
    return input;
  }
  const alias=field("input","trail-playtest-alias","Nickname (optional)","32");
  const note=field("textarea","trail-playtest-message","Your note (optional)","800");
  const status=node("p",null,{role:"status","aria-live":"polite"});
  const send=node("button","Send private note",{type:"submit"});
  const close=node("button","Back to the trail",{type:"button"});
  const actions=node("div",null,{class:"trail-playtest-actions"});actions.append(send,close);
  form.append(node("p","Leave a nickname, a note, or both. Please don’t include real names, emails or other personal details."),actions,status);
  dialog.append(form,node("p","The game counts trail starts once per browser. It doesn’t use your explorer name or connect the count to your note.",{class:"trail-playtest-count"}));
  const style=node("style",`
#trail-playtest-note{box-sizing:border-box;width:min(34rem,calc(100% - 1.5rem));max-height:calc(100dvh - 1.5rem);padding:clamp(1rem,3vw,1.6rem);border:1px solid #a293bc;border-radius:1rem;background:#202639;color:#fff4e2;overflow:auto}
#trail-playtest-note::backdrop{background:#101020cc}
#trail-playtest-note h2{margin:0;color:#ffe4af}
#trail-playtest-note p{font-size:1rem;line-height:1.45;margin:.65rem 0}
#trail-playtest-note label{display:block;margin:.65rem 0 .25rem;font-weight:600}
#trail-playtest-note input,#trail-playtest-note textarea{display:block;box-sizing:border-box;width:100%;padding:.6rem;border:1px solid #a293bc;border-radius:.5rem;background:#171b2e;color:#fff4e2;font:inherit;font-size:1rem}
#trail-playtest-note textarea{resize:vertical;min-height:5rem}
#trail-playtest-note .trail-playtest-actions{display:flex;flex-wrap:wrap;gap:.5rem}
#trail-playtest-note button{min-height:44px}
#trail-playtest-note :focus-visible{outline:2px solid #baf4db;outline-offset:2px}
#trail-playtest-note .trail-playtest-count{color:#d8cfe8;font-size:.9rem}
`);
  document.head.append(style);document.body.append(dialog);foot.append(open);
  open.addEventListener("click",()=>{if(!dialog.open)dialog.showModal()});
  close.addEventListener("click",()=>dialog.close());
  dialog.addEventListener("close",()=>open.focus({preventScroll:true}));
  let attempt=null;
  form.addEventListener("submit",async event=>{
    event.preventDefault();if(send.disabled)return;
    const nickname=alias.value.trim(),message=note.value.trim();
    if(!nickname&&!message){status.textContent="Add a nickname or a short note first.";alias.focus();return}
    if(!attempt||attempt.nickname!==nickname||attempt.message!==message)attempt={submissionId:uuid(),nickname,message};
    if(!attempt.submissionId){status.textContent="The note couldn’t be sent from this browser. Your game is unaffected.";return}
    send.disabled=true;alias.readOnly=note.readOnly=true;status.textContent="Sending your note…";
    try{
      await post("/feedback",{...attempt,map});form.reset();attempt=null;status.textContent="Thank you! Your trail note was sent.";
    }catch{status.textContent="The note didn’t go through. It’s still here if you’d like to try again."}
    finally{send.disabled=false;alias.readOnly=note.readOnly=false}
  });
})();
