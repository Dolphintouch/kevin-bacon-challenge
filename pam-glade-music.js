/* A soft, original instrumental for Pam's welcome only. */
(()=>{
 "use strict";
 function mount(){
  const welcome=document.getElementById("trail-welcome");
  const nav=welcome?.querySelector(".pam-welcome-nav");
  if(!nav||welcome.querySelector("#pam-glade-music"))return;
  const row=document.createElement("div");
  row.className="pam-welcome-music";
  const button=document.createElement("button");
  button.type="button";button.className="quiet";button.id="pam-glade-music";
  button.setAttribute("aria-pressed","false");
  const musicMark=document.createElement("span");musicMark.setAttribute("aria-hidden","true");musicMark.textContent="♫ ";
  button.append(musicMark,document.createTextNode("Soothing music"));
  const status=document.createElement("span");
  status.className="pam-music-status";status.setAttribute("role","status");
  row.append(button,status);nav.after(row);
  let player,context,gain,wanted=false,restart=0,fadeTimer=0;
  const sound=()=>document.getElementById("field-sound-open");
  const volume=()=>Number(document.getElementById("field-volume")?.value??25);
  const level=()=>sound()?.getAttribute("aria-pressed")==="true" ? .24+.76*volume()/100 : 1;
  let lastMaster;
  function audio(){
   if(player)return player;
   player=new Audio();
   player.preload="none";player.src="pam-glade-music.mp3?v=1";player.loop=true;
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
   wanted=active;button.setAttribute("aria-pressed",String(active));
   status.textContent=active?"Playing softly":"";
  }
  function stop(immediate=false,rewind=false){
   ++restart;clearTimeout(fadeTimer);toggle(false);
   if(!player)return;
   const finish=()=>{player.pause();if(rewind){try{player.currentTime=0}catch{}}};
   ramp(0,immediate?0:.22);
   if(immediate||!gain){finish();return;}
   fadeTimer=setTimeout(finish,235);
  }
  button.onclick=()=>{
   if(wanted){stop();return;}
   if(!welcome.open||document.hidden)return;
   clearTimeout(fadeTimer);const run=++restart;
   const bed=audio();toggle(true);
   context?.resume().catch(()=>{});
   ramp(level(),.34);
   bed.play().then(()=>{if(run!==restart&&!wanted)bed.pause();}).catch(()=>{
    if(run!==restart)return;
    stop(true);status.textContent="Music couldn’t play. Tap to try again.";
   });
  };
  welcome.addEventListener("close",()=>stop(true,true));
  welcome.addEventListener("cancel",()=>stop(true,true),true);
  welcome.addEventListener("click",e=>{if(e.target.closest("#trail-welcome-guest"))stop();},true);
  // A successful name submission invokes the existing exit immediately, then closes after Pam waves.
  welcome.addEventListener("submit",()=>{
   const wasOpen=welcome.open;
   if(wasOpen)queueMicrotask(()=>{if(!welcome.open||welcome.querySelector(".pam-exit-art"))stop();});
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
