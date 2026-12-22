/* Path of Wonder: original orchestral woodland theme for the start screen and Pam's welcome. */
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
  const inIntro=()=>onStart()||welcome.open;
  const stopIfLeft=()=>{if(wanted&&!inIntro())stop(false,true);};
  let player,context,gain,wanted=false,restart=0,fadeTimer=0;
  const sound=()=>document.getElementById("field-sound-open");
  const volume=()=>Number(document.getElementById("field-volume")?.value??25);
  const level=()=>sound()?.getAttribute("aria-pressed")==="true" ? .24+.76*volume()/100 : .82;
  let lastMaster;
  function audio(){
   if(player)return player;
   player=new Audio();
   player.preload="none";player.src="pam-path-of-wonder.mp3?v=2";player.loop=true;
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
   wanted=active;
   for(const {button,status} of controls){
    button.setAttribute("aria-pressed",String(active));
    status.textContent=active?"Playing softly":"";
   }
  }
  function stop(immediate=false,rewind=false){
   ++restart;clearTimeout(fadeTimer);toggle(false);
   if(!player)return;
   const finish=()=>{player.pause();if(rewind){try{player.currentTime=0}catch{}}};
   ramp(0,immediate?0:.22);
   if(immediate||!gain){finish();return;}
   fadeTimer=setTimeout(finish,235);
  }
  function playToggle(event){
   if(wanted){stop();return;}
   if(!inIntro()||document.hidden)return;
   clearTimeout(fadeTimer);const run=++restart;
   const selected=controls.find(c=>c.button===event.currentTarget);
   const bed=audio();toggle(true);
   context?.resume().catch(()=>{});
   ramp(level(),.34);
   bed.play().then(()=>{if(run!==restart&&!wanted)bed.pause();}).catch(()=>{
    if(run!==restart)return;
    stop(true);
    selected?.status.replaceChildren("Music couldn’t play. Tap to try again.");
   });
  }
  const stage=new MutationObserver(stopIfLeft);
  stage.observe(document.documentElement,{attributes:true,attributeFilter:["data-trail-entrance"]});
  stage.observe(welcome,{attributes:true,attributeFilter:["open"]});
  welcome.addEventListener("cancel",()=>{if(!onStart())stop();},true);
  welcome.addEventListener("click",e=>{if(!onStart()&&e.target.closest("#trail-welcome-guest"))stop();},true);
  // Watch Pam's existing exit flourish, but keep playing if she sends us back to the start.
  welcome.addEventListener("submit",()=>{
   queueMicrotask(()=>{if(!onStart()&&(!welcome.open||welcome.querySelector(".pam-exit-art")))stop();});
  });
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stop(true);});
  window.addEventListener("pagehide",()=>stop(true,true));
  document.addEventListener("input",e=>{if(wanted&&e.target.id==="field-volume")ramp(level(),.1);});
  const monitor=new MutationObserver(()=>{
   const current=sound()?.getAttribute("aria-pressed");
   if(lastMaster==="true"&&current==="false"&&wanted)stop(true);
   else if(wanted&&current==="true"&&lastMaster!==current)ramp(level(),.1);
   lastMaster=current;
  });
  const master=sound();
  if(master){lastMaster=master.getAttribute("aria-pressed");monitor.observe(master,{attributes:true,attributeFilter:["aria-pressed"]});}
 }
 document.addEventListener("DOMContentLoaded",mount,{once:true});
})();
