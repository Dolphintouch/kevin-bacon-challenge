/* Dolphintouch's chosen opening music, with a gentler separate theme for Pam. */
(()=>{
 "use strict";
 function mount(){
  const welcome=document.getElementById("trail-welcome");
  const help=document.getElementById("pam-help");
  const entrance=document.getElementById("trail-entrance");
  const nav=welcome?.querySelector(".pam-welcome-nav");
  const startNav=entrance?.querySelector(".trail-entrance-tools");
  const tips=help?.querySelector(".pam-topics");
  if(!nav||!startNav||document.querySelector(".pam-glade-music-toggle"))return;
  if(window.parent!==window&&new URLSearchParams(location.search).has("book-chapter"))return;
  const controls=[];
  function addControl(mount,id,extra=""){
   const row=document.createElement("div");
   row.className="pam-welcome-music "+extra;
   const button=document.createElement("button");
   button.type="button";button.className="quiet pam-glade-music-toggle";button.id=id;
   button.setAttribute("aria-pressed","false");
   const mark=document.createElement("span");mark.setAttribute("aria-hidden","true");mark.textContent="♫ ";
   button.append(mark,document.createTextNode("Soothing music"));
   const status=document.createElement("span");
   status.className="pam-music-status";status.setAttribute("role","status");
   row.append(button,status);mount(row);
   button.onclick=playToggle;
   controls.push({button,status});
  }
  addControl(row=>nav.after(row),"pam-glade-music");
  addControl(row=>startNav.append(row),"entrance-glade-music","pam-entrance-music");
  if(tips)addControl(row=>tips.after(row),"pam-help-music");
  const onStart=()=>document.documentElement.dataset.trailEntrance==="welcome";
  const inIntro=()=>onStart()||welcome.open||!!help?.open;
  const theme=()=>welcome.open||help?.open?"pam":"start";
  const tracks={
   start:{src:"whispers-of-the-ancient-grove.mp3?v=3",title:"Whispers of the Ancient Grove"},
   pam:{src:"pam-welcome-to-woodshop.mp3?v=1",title:"Welcome to the Woodshop"}
  };
  let player,context,gain,wanted=false,playing=false,blocked=false,restart=0,fadeTimer=0,track=null,pendingTrack=null;
  try{wanted=sessionStorage.getItem("dolphintouch-pam-music")==="yes"}catch{}
  function prefer(on){wanted=on;try{sessionStorage.setItem("dolphintouch-pam-music",on?"yes":"no")}catch{}}
  const sound=()=>document.getElementById("field-sound-open");
  const volume=()=>Number(document.getElementById("field-volume")?.value??25);
  const level=()=> (sound()?.getAttribute("aria-pressed")==="true" ? .18+.42*volume()/100 : .40)*(theme()==="pam"?.60:1);
  let lastMaster;
  function audio(){
   if(player)return player;
   player=new Audio();
   player.preload="none";player.loop=true;
   try{
    const AudioContext=window.AudioContext||window.webkitAudioContext;
    if(AudioContext){
     context=new AudioContext();gain=context.createGain();gain.gain.value=0;
     const source=context.createMediaElementSource(player);
     source.connect(gain).connect(context.destination);
    }
   }catch{gain=null;}
   return player;
  }
  function ramp(level,seconds){
   if(gain&&context){
    const t=context.currentTime,v=gain.gain;
    if(typeof v.cancelAndHoldAtTime==="function")v.cancelAndHoldAtTime(t);
    else{v.cancelScheduledValues(t);v.setValueAtTime(v.value,t);}
    v.linearRampToValueAtTime(level,t+seconds);
   }else if(player){try{player.volume=level}catch{}}
  }
  function toggle(active){
   playing=active;
   for(const {button,status} of controls){
    button.setAttribute("aria-pressed",String(active));
    button.title=tracks[theme()].title;status.textContent=active?"Playing softly":"";
   }
  }
  function stop(immediate=false,rewind=false){
   if(!playing&&!pendingTrack&&!immediate)return;
   ++restart;clearTimeout(fadeTimer);pendingTrack=null;toggle(false);
   if(!player)return;
   const finish=()=>{player.pause();if(rewind){try{player.currentTime=0}catch{}}};
   ramp(0,immediate?0:.45);
   if(immediate||!gain){finish();return;}
   fadeTimer=setTimeout(finish,465);
  }
  function startTrack(mode,selected){
   clearTimeout(fadeTimer);pendingTrack=null;const run=++restart;
   const bed=audio();
   if(track!==mode){bed.pause();bed.src=tracks[mode].src;track=mode;}
   blocked=false;toggle(true);context?.resume().catch(()=>{});
   ramp(level(),1.0);
   bed.play().then(()=>{if(run!==restart&&!playing)bed.pause();}).catch(()=>{
    if(run!==restart)return;
    blocked=true;stop(true);
    (selected||controls.find(c=>c.button.id===(theme()==="pam"?"pam-glade-music":"entrance-glade-music")))?.status.replaceChildren("Music couldn’t play. Tap to try again.");
   });
  }
  function playToggle(event){
   if(playing){prefer(false);stop();return;}
   if(!inIntro()||document.hidden)return;
   prefer(true);blocked=false;
   startTrack(theme(),controls.find(c=>c.button===event.currentTarget));
  }
  function syncStage(){
   if(!wanted||!inIntro()||document.hidden){stop(document.hidden);return;}
   if(blocked)return;
   const next=theme();
   if(!playing){startTrack(next);return;}
   if(next===track){
    if(pendingTrack){clearTimeout(fadeTimer);pendingTrack=null;ramp(level(),.25);}
    return;
   }
   if(next===pendingTrack)return;
   clearTimeout(fadeTimer);pendingTrack=next;
   ramp(0,.42);fadeTimer=setTimeout(()=>{
    if(!wanted||!inIntro())return;
    startTrack(theme());
   },435);
  }
  const stage=new MutationObserver(syncStage);
  stage.observe(document.documentElement,{attributes:true,attributeFilter:["data-trail-entrance"]});
  stage.observe(welcome,{attributes:true,attributeFilter:["open"]});
  if(help)stage.observe(help,{attributes:true,attributeFilter:["open"]});
  welcome.addEventListener("cancel",()=>{if(!onStart())stop();},true);
  welcome.addEventListener("click",e=>{if(!onStart()&&e.target.closest("#trail-welcome-guest"))stop();},true);
  // Watch Pam's existing exit flourish, but keep playing if she sends us back to the start.
  welcome.addEventListener("submit",()=>{
   queueMicrotask(()=>{if(!onStart()&&(!welcome.open||welcome.querySelector(".pam-exit-art")))stop();});
  });
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stop(true);else syncStage();});
  window.addEventListener("pagehide",()=>stop(true,true));
  document.addEventListener("input",e=>{if(wanted&&!pendingTrack&&e.target.id==="field-volume")ramp(level(),.1);});
  const monitor=new MutationObserver(()=>{
   const current=sound()?.getAttribute("aria-pressed");
   if(lastMaster==="true"&&current==="false"&&wanted){prefer(false);stop(true);}
   else if(wanted&&!pendingTrack&&current==="true"&&lastMaster!==current)ramp(level(),.1);
   lastMaster=current;
  });
  const master=sound();
  if(master){lastMaster=master.getAttribute("aria-pressed");monitor.observe(master,{attributes:true,attributeFilter:["aria-pressed"]});}
  if(inIntro()&&wanted)syncStage();
 }
 document.addEventListener("DOMContentLoaded",mount,{once:true});
})();
