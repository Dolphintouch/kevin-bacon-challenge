(() => {
 "use strict";
 const key=owner=>"dolphintouch-firefly-exposure-v1:"+encodeURIComponent(String(owner||"").replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,"").trim().replace(/\s+/g," ").slice(0,40).toLowerCase());
 const has=owner=>{try{return localStorage.getItem(key(owner))==="seen";}catch{return false;}};
 const make=(tag,cls,value)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(value)e.textContent=value;return e;};
 const image=(file,alt,cls)=>Object.assign(make("img",cls),{src:file,alt,draggable:false});
 const button=(s,fn,cls="quiet")=>Object.assign(make("button",cls,s),{type:"button",onclick:fn});
 const title="The Lanternwing";
 const caption="The eye saw only fireflies. The camera caught two sweeping pairs of wings, a curling tail of light, and a bright little crown.";
 function picture(cls=""){
  const photo=make("figure","au-exposure-picture "+cls);
  photo.append(image("moonlight-painted-glade-empty.webp","","au-exposure-wood"),image("au-firefly-lanternwing.svg","Long trails of firefly light form an amber, four-winged creature in the moonlit gum forest.","au-exposure-wing"));
  return photo;
 }
 function open(opener,getOwner){
  if(document.querySelector(".au-exposure-dialog[open]"))return;
  const owner=getOwner(), dlg=make("dialog","au-exposure-dialog");
  const heading=make("h2","","A long exposure"), close=button("Back to the glade",()=>dlg.close());
  heading.id="au-exposure-title";dlg.setAttribute("aria-labelledby",heading.id);
  const top=make("header","au-exposure-head");top.append(heading,close);
  const view=picture(), forest=view.querySelector(".au-exposure-wood"), wing=view.querySelector(".au-exposure-wing");
  view.dataset.phase="setup";wing.hidden=true;
  const dots=make("div","au-exposure-dots");dots.setAttribute("aria-hidden","true");
  for(let n=0;n<18;n++){
   const dot=make("i");dot.style.setProperty("--x",((19+n*29%63))+"%");dot.style.setProperty("--y",(18+n*53%61)+"%");
   dot.style.setProperty("--dx",((n*7%13)-6)+"vw");dot.style.setProperty("--dy",((n*13%15)-7)+"vh");dot.style.setProperty("--t",(n*-0.17)+"s");dots.append(dot);
  }
  view.append(dots,make("span","au-exposure-stump"),image("trail-camera-brass.webp","Brass camera","au-exposure-camera"));
  const words=make("p","au-exposure-note","Pam’s left a spare camera beside the stump. Set it on the wood and let the shutter stay open long enough to catch the trails of light.");
  words.setAttribute("role","status");
  const actions=make("div","au-exposure-actions");
  let timer=0, saved=false;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const snap=button("Set the camera on the stump",()=>begin(),"cache-action");
  const book=make("a","quiet","Open my mythical journal");
  book.href="mythical-places.html?region=au&from=firefly-glade&journal=open&bonus=lanternwing";book.hidden=true;
  const finishNow=button("Show the photo now",()=>develop());finishNow.hidden=true;
  function develop(){
   clearTimeout(timer);timer=0;if(!dlg.open)return;
   view.dataset.phase="photo";wing.hidden=false;snap.disabled=false;snap.hidden=false;snap.textContent="Take another long exposure";
   const restoreFocus=snap===document.activeElement||finishNow===document.activeElement;
   finishNow.hidden=true;
   try{
    if(getOwner()!==owner)throw Error();
    localStorage.setItem(key(owner),"seen");saved=true;
   }catch{saved=false;}
   book.hidden=!saved;
   words.textContent=caption+(saved?" The Lanternwing photograph is in the Australia chapter of your Mythical Journal.":" This photo couldn’t be saved in this browser.");
   if(restoreFocus)snap.focus({preventScroll:true});
  }
  function begin(){
   if(timer)return;
   view.dataset.phase="exposing";wing.hidden=true;snap.hidden=true;book.hidden=true;
   if(reduced.matches){develop();return;}
   words.textContent="The shutter stays open. Pinpricks of light are drifting between the gums.";
   finishNow.hidden=false;finishNow.focus({preventScroll:true});timer=setTimeout(develop,2450);
  }
  if(has(owner))snap.textContent="Take another long exposure";
  actions.append(snap,finishNow,book);
  dlg.append(top,view,words,actions);document.body.append(dlg);
  dlg.addEventListener("close",()=>{clearTimeout(timer);dlg.remove();if(opener.isConnected)opener.focus({preventScroll:true});},{once:true});
  dlg.showModal();
 }
 function nameGuest(owner){if(!owner||!has(""))return;try{localStorage.setItem(key(owner),"seen");}catch{}}
 window.TrailFireflyExposure={open,has,picture,title,caption,nameGuest};
})();
