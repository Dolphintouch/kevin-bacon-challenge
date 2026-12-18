"use strict";
(()=>{
 const q=id=>document.getElementById(id),main=!!document.querySelector(".trail-toolbar"),mount=main?document.querySelector(".trail-toolbar"):q("tools");
 if(!mount)return;
 const home=[{n:"Moonwater Coast",g:"B4",x:-21,z:11},{n:"Lanternwood",g:"D3",x:0,z:24},{n:"Starlight Ridge",g:"F2",x:22,z:18},{n:"Moonlight Chest",g:"F5",x:0,z:43}];
 const second=[{n:"Whispering Falls",g:"B2",x:-25,z:22},{n:"Glassroot Hollow",g:"D4",x:4,z:39},{n:"Star Observatory",g:"F2",x:35,z:58}];
 const points=main?home:second, TAU=Math.PI*2;
 const make=(type,text)=>{const el=document.createElement(type);if(text!==undefined)el.textContent=text;return el};
 const mkButton=(text,fn)=>{const el=make("button",text);el.className="fieldkit-button";el.type="button";el.addEventListener("click",fn);return el};
 const gps=make("dialog");gps.id="field-gps";gps.setAttribute("aria-labelledby","field-gps-title");
 gps.innerHTML='<div class="field-head"><h2 id="field-gps-title">Handheld trail GPS</h2><button type="button" class="fieldkit-button" id="field-gps-close" autofocus>Close GPS</button></div><div class="gps-casing"><p class="gps-brand">MOONLIGHT RECEIVER · VIRTUAL FIX</p><div class="gps-screen"><label for="gps-waypoint">Go to waypoint</label><select id="gps-waypoint"></select><span class="gps-target" id="gps-target"></span><span class="gps-fix-label">Your current fix</span><span class="gps-fix" id="gps-current"></span><div class="gps-compass"><svg class="gps-rose" aria-hidden="true" viewBox="0 0 70 70"><circle cx="35" cy="35" r="30" fill="#c1d69e" stroke="#476049"/><path d="M35 6v7m0 44v7M6 35h7m44 0h7" stroke="#53694d" stroke-width="2"/><g id="gps-arrow" class="gps-arrow"><path d="m35 12 13 38-13-9-13 9z" fill="#27472e" stroke="#173125"/><path d="M35 12v29" stroke="#c6e4a8" opacity=".65"/></g></svg><div><output id="gps-distance" class="gps-distance"></output><span id="gps-bearing" class="gps-bearing"></span><span id="gps-direction" class="gps-bearing"></span></div></div></div><div class="gps-controls" id="gps-controls"></div></div><p class="field-hint">Game coordinates only. This receiver doesn’t ask for your location or send you to a real cache.</p><p id="gps-message" class="field-state" role="status"></p>';
 const snd=make("dialog");snd.id="field-sound";snd.setAttribute("aria-labelledby","field-sound-title");
 snd.innerHTML='<div class="field-head"><h2 id="field-sound-title">Trail sounds</h2><button type="button" class="fieldkit-button" id="field-sound-close" autofocus>Close sound</button></div><p class="field-hint">Gentle recorded forest sounds or lapping waves follow you from scene to scene. You can play a distant owl call separately.</p><div class="field-sound-tools" id="field-sound-tools"></div><label class="field-slider" for="field-volume">Volume <span id="field-volume-text">25%</span><input type="range" id="field-volume" min="0" max="100" value="25" step="1"></label><p class="field-state" id="field-sound-state" role="status">Sound is off.</p><details class="sounds-sources"><summary>Recording credits</summary><ul><li><a href="https://freesound.org/people/Magnesus/sounds/723913/" target="_blank" rel="noopener noreferrer">Forest birds</a> by Magnesus, CC0.</li><li><a href="https://freesound.org/people/Tom_Kaszuba/sounds/659002/" target="_blank" rel="noopener noreferrer">Waves Lapping Shore</a> by Tom_Kaszuba, CC0.</li><li><a href="https://freesound.org/people/Monkey%20Pants/sounds/409436/" target="_blank" rel="noopener noreferrer">Boobook Owl / Mopoke</a> by Monkey Pants, CC0. This is a distant woodland owl, not the pictured barn owl’s call.</li><li><a href="https://freesound.org/people/Beussa/sounds/749880/">Book page turn</a> by Beussa; <a href="https://freesound.org/people/rottako/sounds/693584/">light landing</a> by rottako; <a href="https://freesound.org/people/Flem0527/sounds/630018/">coin on wood</a> by Flem0527; <a href="https://freesound.org/people/FOSSarts/sounds/740544/">stones on wood</a> by FOSSarts; and <a href="https://freesound.org/people/Valerie-Vivegnis/sounds/836521/">leather-bound book on wood</a> by Valerie-Vivegnis. All CC0 recordings, trimmed for timing.</li></ul></details>';
 document.body.append(gps,snd);
 const gpsBtn=mkButton("GPS",()=>openGPS());gpsBtn.id="field-gps-open";const soundBtn=mkButton("Sound off",()=>{soundLabel();if(!snd.open)snd.showModal()});soundBtn.id="field-sound-open";
 if(main)mount.insertBefore(gpsBtn,q("map-jump").nextSibling);else mount.appendChild(gpsBtn);
 mount.appendChild(soundBtn);
 if(main){document.querySelector(".painted-last")?.prepend(mkButton("GPS",openGPS));document.querySelector(".walk-actions")?.appendChild(mkButton("GPS",openGPS));q("close-cache")?.before(mkButton("GPS",openGPS));}
 q("field-gps-close").onclick=()=>gps.close();
 q("field-sound-close").onclick=()=>snd.close();
 let selected=0,predictedHeading=0,area=-1,prevArea=-1,turnTimer=null;
 function permitted(i){return main?(i!==3||finalReady()):(typeof unlocked==="function"&&unlocked(i));}
 function fmt(v,plus,minus,width){
  const abs=Math.abs(v),deg=Math.floor(abs),fixed=((abs-deg)*60).toFixed(3),whole=fixed.padStart(6,"0");
  return (v<0?minus:plus)+" "+String(deg).padStart(width,"0")+"° "+whole+"′";
 }
 function coordinate(p){
  const lat=-31-(main?12.4:13.35)/60+p.z/111320,lon=-142-(main?45.2:46.92)/60+p.x/(111320*Math.cos(lat*Math.PI/180));
  return fmt(lat,"N","S",2)+"  ·  "+fmt(lon,"E","W",3);
 }
 function fix(){
  if(main){if(q("cache-dialog")?.open&&state.stop!==null)return {...home[state.stop],h:0};return lastTrailMode==="free"&&walking.active()?walking.gpsFix():painted.gpsFix();}
  const p=points[area]||{x:0,z:0};return {x:p.x,z:p.z,h:predictedHeading};
 }
 function gpsState(){
  const c=fix(),t=points[selected];if(!t)return;
  const dx=t.x-c.x,dz=t.z-c.z,distance=Math.hypot(dx,dz),bearing=Math.atan2(dx,dz),delta=Math.atan2(Math.sin(bearing-c.h),Math.cos(bearing-c.h)),deg=Math.round((bearing*360/TAU+360)%360)%360;
  q("gps-target").textContent=coordinate(t);q("gps-current").textContent=coordinate(c);
  q("gps-distance").textContent=distance<=2.9?"On target":Math.round(distance)+" m";
  q("gps-bearing").textContent=t.g+" · "+(distance<=2.9?"Waypoint reached":"Bearing "+String(deg).padStart(3,"0")+"°");
  q("gps-direction").textContent=distance<=2.9?"Look around this waypoint.":Math.abs(delta)<.23?"Straight ahead":delta<0?"Turn left":"Turn right";
  q("gps-arrow").style.setProperty("--gps-angle",(distance<=2.9?0:delta*360/TAU)+"deg");
  if(q("gps-walk-next"))q("gps-walk-next").disabled=!permitted(selected)||distance<=2.9;
  if(q("gps-search-here"))q("gps-search-here").disabled=distance>2.9||!permitted(selected);
 }
 function buildControls(){
  const wrap=q("gps-controls");wrap.replaceChildren();
  if(main&&lastTrailMode==="free"&&walking.active()){
   for(const [id,label] of [["left","Turn left"],["forward","Step forward"],["right","Turn right"]])wrap.appendChild(mkButton(label,()=>{walking.gpsMove(id);gpsState()}));
  }else{
   const step=mkButton(main?"Walk toward waypoint":"Follow waypoint",()=>{
    if(main){const a=painted.gpsMove(selected);if(a==="final"){gps.close();goto(3);return}if(a==="locked"){q("gps-message").textContent="Finish the cards and wildlife goals to reach this cache.";return}}
    else{gps.close();enter(selected);return}
    q("gps-message").textContent="Virtual position updated.";gpsState();
   });step.id="gps-walk-next";wrap.appendChild(step);
  }
  const find=mkButton(main?"Search this waypoint":"Go to waypoint",()=>{if(!permitted(selected))return;gps.close();if(main)goto(selected);else enter(selected);});
  find.id="gps-search-here";wrap.appendChild(find);
 }
 function targetChoices(){
  const input=q("gps-waypoint");input.replaceChildren(...points.map((p,i)=>{const e=make("option",p.g+" · "+p.n+(permitted(i)?"":" (locked)"));e.value=i;e.disabled=!permitted(i);return e;}));
  if(!permitted(selected))selected=Math.max(0,points.findIndex((p,i)=>permitted(i)));input.value=selected;
 }
 function openGPS(){
  if(!gps.open){if(main)selected=state.stop!==null&&permitted(state.stop)&&(q("cache-dialog")?.open||!state.found.includes(state.stop))?state.stop:Math.max(0,home.findIndex((p,i)=>i<3&&!state.found.includes(i)));else if(area>=0)selected=area;
   q("gps-message").textContent="";targetChoices();buildControls();gpsState();gps.showModal();if(turnTimer)clearInterval(turnTimer);turnTimer=setInterval(gpsState,330);}
 }
 q("gps-waypoint").addEventListener("change",e=>{selected=Number(e.target.value);q("gps-message").textContent="";gpsState()});
 gps.addEventListener("close",()=>{clearInterval(turnTimer);turnTimer=null;});
 let soundEnabled=false,zone="wood",owlTimer=null,clip="";
 let volume=.25,duckGear=false,duckTimer=0;
 const bed=new Audio();bed.loop=true;bed.preload="none";
 const owl=new Audio("moonlight-owl.mp3");owl.preload="none";
 function clearOwl(){if(owlTimer)clearTimeout(owlTimer);owlTimer=null;}
 function applyVolume(){bed.volume=volume*.72*(duckGear?.44:1);owl.volume=volume*.82*(duckGear?.62:1);q("field-volume-text").textContent=Math.round(volume*100)+"%"}
 window.addEventListener("trail-gear-cue",e=>{if(!soundEnabled)return;duckGear=true;clearTimeout(duckTimer);applyVolume();duckTimer=setTimeout(()=>{duckGear=false;applyVolume()},e.detail?.milliseconds||500)});
 function soundLabel(){
  soundBtn.textContent=soundEnabled?"Sound on":"Sound off";switcher.textContent=soundEnabled?"Mute trail sounds":"Enable trail sounds";
  soundBtn.setAttribute("aria-pressed",String(soundEnabled));q("field-sound-state").textContent=soundEnabled?(zone==="coast"?"Playing quiet waves.":"Playing quiet forest ambience."):"Sound is off.";
 }
 function updateSound(next=zone,immediate=false){
  const changed=next!==zone;zone=next;applyVolume();if(!soundEnabled){if(changed)soundLabel();return}
  const nextFile=zone==="coast"?"moonlight-sea.mp3":"moonlight-forest.mp3";
  if(changed&&zone==="coast")owl.pause();
  if(clip!==nextFile){bed.pause();clip=nextFile;bed.src=clip;}
  if(!document.hidden&&bed.paused)bed.play().catch(()=>{if(soundEnabled){q("field-sound-state").textContent="The ambience recording couldn’t play. Gear sounds can still work.";switcher.textContent=soundEnabled?"Mute trail sounds":"Enable trail sounds";}});

  soundLabel();
 }
 const switcher=mkButton("Enable trail sounds",()=>{
  soundEnabled=!soundEnabled;
  if(soundEnabled){updateSound(zone,true);window.WildlifeCue?.prime();}else{bed.pause();owl.pause();clearOwl();window.WildlifeCue?.stop?.();soundLabel();}
 });
 const hear=mkButton("Hear the owl",()=>{if(!soundEnabled){soundEnabled=true;updateSound(zone,true)}applyVolume();owl.currentTime=0;owl.play().then(()=>{q("field-sound-state").textContent="A distant Boobook owl is calling.";}).catch(()=>{q("field-sound-state").textContent="The owl recording couldn’t play. Try the button again.";});});
 let effectsOn=true;
 try{effectsOn=sessionStorage.getItem("dolphintouch-effects-enabled")!=="off";}catch{}
 const effects=mkButton("Mute sound effects",()=>{
  effectsOn=!effectsOn;
  effects.setAttribute("aria-pressed",String(effectsOn));
  effects.textContent=effectsOn?"Mute sound effects":"Enable sound effects";
  try{sessionStorage.setItem("dolphintouch-effects-enabled",effectsOn?"on":"off");}catch{}
  if(!effectsOn)window.WildlifeCue?.stop?.();
  q("field-sound-state").textContent=effectsOn?"Sound effects are enabled.":"Sound effects are muted. Forest and waves are unchanged.";
 });
 effects.id="field-effects-enabled";
 effects.setAttribute("aria-pressed",String(effectsOn));effects.textContent=effectsOn?"Mute sound effects":"Enable sound effects";
 q("field-sound-tools").append(switcher,effects,hear);
 if(main){
  const test=mkButton("Test gear sounds",async()=>{
   const msg=q("field-sound-state");
   if(!soundEnabled){msg.textContent="Enable trail sounds first, then test the backpack and journal.";return;}
   if(!effectsOn){msg.textContent="Enable sound effects first. Forest and waves can stay as they are.";return;}
   if(volume===0){msg.textContent="Raise the trail volume above 0% to hear the test.";return;}
   test.disabled=true;
   try{
    const before=await window.WildlifeCue?.playGear("pack-tag",undefined,true);
    if(!before){msg.textContent="The browser didn’t start the landing sound. Check this tab isn’t muted, then try again.";return;}
    msg.textContent="Playing one tag landing on wood, then a page turn…";
    await new Promise(resolve=>setTimeout(resolve,340));
    if(!snd.open||!soundEnabled)return;
    const after=await window.WildlifeCue?.playGear("book-paper",undefined,true);
    msg.textContent=after?"Both test clips played.":"The landing played, but the journal clip didn’t start.";
   }finally{test.disabled=false;}
  });
  q("field-sound-tools").append(test);
 }
 q("field-volume").addEventListener("input",e=>{volume=Number(e.target.value)/100;applyVolume();});
 document.addEventListener("visibilitychange",()=>{if(document.hidden){bed.pause();owl.pause();clearOwl()}else if(soundEnabled)updateSound(zone)});
 window.setTrailSoundScene=key=>updateSound(key==="coast"?"coast":"wood");
 window.addEventListener("mistwood:scene",e=>{if(main)return;const a=Number.isInteger(e.detail?.area)?e.detail.area:-1,old=points[prevArea]||{x:0,z:0},p=points[a];if(p)predictedHeading=Math.atan2(p.x-old.x,p.z-old.z);area=a;prevArea=a;updateSound("wood");});
 if(main&&painted.gpsFix().site==="coast")zone="coast";applyVolume();soundLabel();
})();
