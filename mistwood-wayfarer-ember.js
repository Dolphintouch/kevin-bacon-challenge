/* Optional Map II trail discovery. This never modifies the three observatory seals. */
window.MistwoodWayfarerEmber=({stage,spots,markers,slot,player,soundAllowed})=>{
 const storeKey=slot+":wayfarer-ember";
 const symbols=[
  {icon:"✦",name:"Star"},{icon:"☾",name:"Moon"},{icon:"≋",name:"Water"},
  {icon:"✧",name:"Spark"},{icon:"♧",name:"Leaf"},{icon:"◇",name:"Stone"}
 ];
 const order=[4,1,0];
 const node=(tag,cls,label)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(label)e.textContent=label;return e};
 const button=(label,run,cls)=>{const e=node("button",cls,label);e.type="button";e.onclick=run;return e};
 const ns="http://www.w3.org/2000/svg";
 function svg(tag,attrs){
  const el=document.createElementNS(ns,tag);
  Object.entries(attrs).forEach(([key,value])=>el.setAttribute(key,value));return el;
 }
 const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
 function current(){
  try{const v=localStorage.getItem(storeKey);return v==="signed"||v==="open"?v:"hidden"}catch{return "hidden"}
 }
 function persist(value){try{localStorage.setItem(storeKey,value);return true}catch{return false}}
 let layer,controls,notice,marker,link,latch,cache,launch,replay,pattern,readout,plant,light,locks;
 let selected=2,index=0,angle=0,solvedThisVisit=false,timer=0,active=false;
 const unlocked=()=>solvedThisVisit||current()!=="hidden";
 const sound=kind=>{if(soundAllowed())window.WildlifeCue?.play?.(kind,true)};
 const say=message=>{notice.textContent=message};
 function position(el,x,y){el.style.setProperty("--ember-x",x+"%");el.style.setProperty("--ember-y",y+"%");return el}
 function sceneEffects(){
  const vista=svg("svg",{class:"ember-vista",viewBox:"0 0 1000 667",preserveAspectRatio:"none","aria-hidden":"true"});
  const defs=svg("defs",{});
  const ray=svg("linearGradient",{id:"wayfarer-ray",x1:"0%",y1:"100%",x2:"100%",y2:"0%"});
  ray.append(svg("stop",{offset:0,"stop-color":"#ffd486","stop-opacity":".85"}),svg("stop",{offset:1,"stop-color":"#fff8d4","stop-opacity":".16"}));defs.append(ray);vista.append(defs);
  const trail="M55 253 C117 245 176 274 240 345 Q315 430 447 445 Q506 400 469 340 Q449 309 422 276 Q385 239 358 215 Q372 182 439 118";
  vista.append(svg("path",{d:trail,class:"ember-light-ribbon",pathLength:1}));
  const dots=[[67,253],[143,258],[202,305],[260,363],[335,410],[419,444],[480,395],[468,338],[424,277],[379,236],[364,204],[407,152]];
  dots.forEach(([cx,cy],i)=>{
   const c=svg("circle",{cx,cy,r:i<7?4.9:3.8,class:"ember-trail-light"});
   c.style.setProperty("--spark-delay",(130+i*105)+"ms");vista.append(c);
  });
  const spark=svg("circle",{r:4.3,fill:"#fff1bd",class:"ember-flying-spark"});
  spark.append(svg("animateMotion",{path:trail,dur:"1.58s",begin:"indefinite",fill:"freeze",rotate:"auto"}));
  vista.append(spark);
  // The rails, aperture and leaves are registered to the copper ribs already
  // painted on the observatory roof (about 42–46% across the picture).
  const roof=svg("clipPath",{id:"wayfarer-roof"});
  const domeSilhouette="M419 123Q421.5 109.5 438.4 104.6Q454.6 107.4 458.5 123Z";
  roof.append(svg("path",{d:domeSilhouette}));defs.append(roof);
  const copper=svg("linearGradient",{id:"wayfarer-shutter-copper",x1:"6%",y1:"0%",x2:"90%",y2:"100%"});
  [["0%","#a58a6b"],["28%","#69665d"],["53%","#484b52"],["74%","#64615c"],["100%","#33393f"]].forEach(([offset,color])=>
   copper.append(svg("stop",{offset,"stop-color":color})));
  const aperture=svg("linearGradient",{id:"wayfarer-open-skylight",x1:"35%",y1:"10%",x2:"68%",y2:"100%"});
  [["0%","#4c4240"],["38%","#7a645a"],["79%","#ffeac5"],["100%","#cda167"]].forEach(([offset,color])=>
   aperture.append(svg("stop",{offset,"stop-color":color})));
  defs.append(copper,aperture);
  vista.append(svg("path",{d:"M434 121 L444 122 L105 315 Q81 325 55 306 Z",class:"ember-beam",fill:"url(#wayfarer-ray)"}));
  const dome=svg("g",{class:"ember-dome"});
  const interior=svg("g",{"clip-path":"url(#wayfarer-roof)"});
  const opening="M427 123Q429.8 110.8 438.7 105.5Q448.1 110 451 123Z";
  interior.append(svg("path",{d:opening,fill:"url(#wayfarer-open-skylight)",class:"ember-aperture"}));
  const left=svg("g",{class:"ember-dome-door ember-dome-left"});
  const right=svg("g",{class:"ember-dome-door ember-dome-right"});
  left.append(
   svg("path",{d:"M423.3 123Q426.7 110.3 438.8 105.4L438.8 123Z",class:"ember-copper-leaf"}),
   svg("path",{d:"M427.4 122.3Q430.1 111.9 437.5 107.2M432.1 122.4Q433.3 113.5 437.9 110.1M438 108.2V123",class:"ember-copper-rib"}),
   svg("path",{d:"M433.5 119.5h2.1",class:"ember-copper-grip"})
  );
  right.append(
   svg("path",{d:"M438.8 105.4Q451.1 109.7 455 123H438.8Z",class:"ember-copper-leaf"}),
   svg("path",{d:"M440.2 107Q447.7 111.5 451.3 122.3M439.8 110.1Q444.6 114.4 446.4 122.4M439.7 108.1V123",class:"ember-copper-rib"}),
   svg("path",{d:"M442 119.5h2.1",class:"ember-copper-grip"})
  );
  interior.append(left,right);
  dome.append(interior,svg("path",{d:"M420.4 123.1Q439.3 121.7 458.7 123.1",class:"ember-dome-sill"}));
  vista.append(dome,svg("ellipse",{cx:439,cy:120,rx:7,ry:4.1,class:"ember-dome-light"}),
   svg("ellipse",{cx:84,cy:307,rx:45,ry:13,class:"ember-stone-light"}));
  return vista;
 }
 function render(visible){
  reset();
  if(!visible)return;
  layer=node("div","ember-layer");
  light=sceneEffects();layer.append(light);
  marker=position(button("",openDial,"ember-marker"),5.6,38.2);
  marker.append(node("span","ember-flame"));
  marker.setAttribute("aria-label","Inspect the glow above the stone");
  marker.title="Inspect the glow above the stone";
  latch=position(button("⌑",openCache,"ember-latch"),8.4,46);
  latch.setAttribute("aria-label","Open the brass latch");
  latch.title="Open the brass latch";
  layer.append(marker,latch);
  launch=button(unlocked()?"Revisit the Ember cache":"Inspect the glow above the stone",()=>unlocked()?openCache():openDial(),"ember-link");
  replay=button("Replay the starlight",()=>{if(!active&&unlocked())reveal(current()!=="hidden",true)},"ember-replay");
  replay.hidden=!unlocked();
  markers.append(launch,replay);
  controls=node("section","ember-controls");
  controls.hidden=true;controls.setAttribute("aria-label","Wayfarer’s Ember puzzle");
  notice=node("p","ember-notice");notice.hidden=true;notice.setAttribute("role","status");
  markers.after(controls,notice);
  stage.append(layer);
  latch.hidden=!unlocked();
  marker.hidden=unlocked();
  if(unlocked())layer.classList.add("ember-found");
 }
 function endDial(focus=true){
  stage.classList.remove("ember-close-view");
  if(controls)controls.hidden=true;
  spots.inert=false;
  if(focus)launch?.focus({preventScroll:true});
 }
 function updateRing(){
  plant.style.setProperty("--ember-angle",angle+"deg");
  readout.textContent="Selected: "+symbols[selected].name;
  locks.textContent=index+" / "+order.length+" carvings set";
 }
 function turn(dir){
  selected=(selected+dir+symbols.length)%symbols.length;
  angle-=dir*60;updateRing();
 }
 function setGlyph(){
  if(order[index]!==selected){
   index=0;updateRing();say("The ring cools. Start again with the carving nearest the ember.");return;
  }
  index++;
  updateRing();
  if(index<order.length){sound("chirp");say("That carving glows. Line up the next one.");return}
  solvedThisVisit=true;
  const saved=persist("open");
  endDial(false);
  reveal(saved);
 }
 function openDial(){
  if(!layer||unlocked())return;
  selected=2;angle=-120;index=0;active=false;
  controls.replaceChildren();
  stage.classList.add("ember-close-view");
  spots.inert=true;
  notice.hidden=false;
  const title=node("h3",null,"The Wayfarer’s Ember");
  const how=node("p","ember-how","The warm stone shows three carvings. Match them left to right: turn the bronze ring and press Set carving for each one.");
  pattern=node("div","ember-carvings");
  order.forEach(i=>{
   const face=node("span","ember-carving");
   const mark=node("b",null,symbols[i].icon);mark.setAttribute("aria-hidden","true");
   face.append(mark,node("small",null,symbols[i].name));pattern.append(face);
  });
  const wheel=node("div","ember-ring");wheel.setAttribute("aria-hidden","true");
  plant=node("div","ember-ring-wheel");
  symbols.forEach((s,i)=>{const glyph=node("span",null,s.icon);glyph.style.setProperty("--sector",i*60+"deg");plant.append(glyph)});
  wheel.append(plant,node("i","ember-ring-needle","▼"));
  readout=node("p","ember-readout");readout.setAttribute("aria-live","polite");
  locks=node("small","ember-locks");
  const actions=node("div","ember-actions");
  const ccw=button("↶ Turn left",()=>turn(-1)),cw=button("Turn right ↷",()=>turn(1));
  actions.append(ccw,cw,button("Set carving",setGlyph,"ember-set"),button("Step back",()=>{endDial();notice.hidden=true}));
  controls.append(title,how,pattern,wheel,readout,locks,actions);
  controls.onkeydown=e=>{
   if(e.key==="Escape"){e.stopPropagation();endDial();notice.hidden=true}
   if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();turn(e.key==="ArrowLeft"?-1:1)}
  };
  updateRing();
  say("A flame the size of a seed leans over the carved stone.");
  controls.hidden=false;
  ccw.focus({preventScroll:true});
  if(controls.getBoundingClientRect().bottom>innerHeight)controls.scrollIntoView({block:"nearest",behavior:reduced()?"instant":"smooth"});
 }
 function reveal(saved,again=false){
  active=true;
  launch.textContent="Follow the starlight to the latch";
  launch.disabled=true;
  replay.disabled=true;
  marker.hidden=true;
  latch.hidden=true;
  notice.hidden=false;
  layer.classList.add("ember-revealing");
  sound("fireflies");
  if(stage.getBoundingClientRect().top<0||stage.getBoundingClientRect().bottom>innerHeight)stage.scrollIntoView({block:"nearest",behavior:reduced()?"instant":"smooth"});
  if(!reduced())light.querySelector("animateMotion")?.beginElement?.();
  say("The ember goes dark. Watch the hillside.");
  function finish(){
   if(!layer||!active)return;
   active=false;latch.hidden=false;layer.classList.remove("ember-revealing");layer.classList.add("ember-found");
   launch.textContent="Open the brass latch";launch.disabled=false;
   replay.hidden=false;replay.disabled=false;
   say("The observatory’s shutters slide closed again. In the last of the light, you spot a brass latch in the stone."+(!saved?" The latch is open for this visit.":""));
   if(!document.querySelector("dialog[open]")&&(document.activeElement===document.body||document.activeElement===launch))(again?replay:latch).focus({preventScroll:true});
  }
  if(reduced())finish();else timer=setTimeout(finish,4260);
 }
 function openCache(){
  if(!layer||!unlocked()||active||cache?.open)return;
  notice.hidden=false;
  const opener=document.activeElement;
  cache?.remove();
  cache=node("dialog","ember-cache");
  cache.setAttribute("aria-label","Wayfarer’s Ember cache");
  const found=current()==="signed";
  const title=node("h2",null,"The Wayfarer’s Ember Cache");
  const close=button("Back to the footpath",()=>cache.close());close.autofocus=true;
  const head=node("header");head.append(title,close);
  const plaque=node("p","ember-cache-id","MST-07 · Optional trail cache");
  const blurb=node("p",null,"The brass latch lifts. Inside the stone is a folded logbook and a little charm with a translucent amber centre.");
  const art=node("img","ember-charm-art");art.src="mistwood-ember-charm.svg";art.alt="A brass flame charm with an amber centre";
  const note=node("p","ember-cache-note",found?"✓ Previously logged. Your Ember Charm is already in your backpack.":"");
  note.setAttribute("role","status");
  const sign=button("Sign the logbook & keep the Ember Charm",()=>{
   if(current()==="signed")return;
   if(!persist("signed")){note.textContent="This browser couldn’t save the logbook. The charm is still here for you to collect.";return}
   sign.hidden=true;
   note.textContent="✓ Logged as "+(player||"Explorer")+". The Ember Charm is in your backpack, ready to clip on. It isn’t a swap.";
   say("✓ Wayfarer’s Ember logged. Your charm is in the backpack.");
   close.focus();
   sound("chirp");
  },"ember-set");
  sign.hidden=found;
  cache.append(head,plaque,art,blurb,sign,note);
  cache.addEventListener("close",()=>{if(opener?.isConnected)opener.focus({preventScroll:true})},{once:true});
  document.body.append(cache);cache.showModal();
 }
 function reset(){
  clearTimeout(timer);timer=0;active=false;
  if(layer)endDial(false);
  layer?.remove();controls?.remove();notice?.remove();launch?.remove();replay?.remove();cache?.remove();
  layer=controls=notice=launch=replay=cache=null;
 }
 return {render,reset};
};
