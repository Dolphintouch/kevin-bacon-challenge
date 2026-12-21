/* Optional live wildlife encounter for Heatherloch. No trail unlocks or saves are changed here. */
(() => {
 "use strict";
 const art="assets/scotland-loch-otter.webp";
 const motion=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const make=(tag,cls)=>{const node=document.createElement(tag);node.className=cls;return node;};
 let visit=null, timer=0, hold=0, hides=0;
 function erase(){clearTimeout(timer);clearTimeout(hold);clearTimeout(hides);visit?.layer.remove();visit=null;}
 function layout(layer){
  const wake=make("div","loch-otter-wake");wake.append(make("i","loch-otter-ring"),make("i","loch-otter-ring"));
  const swim=make("div","loch-otter-swim");
  const reflection=make("img","loch-otter-reflection"),img=make("img","loch-otter-animal");
  for(const picture of [reflection,img]){picture.src=art;picture.alt="";picture.draggable=false;picture.decoding="async";}
  swim.append(reflection,img,make("span","loch-otter-waterline"));layer.append(wake,swim);
  return img;
 }
 function end(visitId,message){
  if(visit!==visitId)return;
  const {button,stat}=visitId;
  if(document.activeElement===visitId.quick)button?.focus({preventScroll:true});
  button&&(button.textContent="Watch the loch again");
  stat(message);erase();
 }
 function watch({source,photo,stat},button){
  erase();
  const sequence=make("div","loch-otter-sequence");sequence.setAttribute("aria-hidden","true");
  const layer=make("div","loch-otter-live"), img=layout(sequence), quick=make("button","loch-otter-shutter");
  quick.type="button";quick.textContent="📷 Take a photo";quick.setAttribute("aria-label","Take an otter photo");quick.hidden=true;
  layer.append(sequence,quick);source.append(layer);
  source.scrollIntoView?.({block:"nearest",behavior:"instant"});
  quick.onclick=()=>photo?.click();
  button&&(button.textContent="Watch the loch again");
  const current=visit={layer,sequence,quick,stat,button,visible:false,still:false};
  stat("You pause by the loch. A small ring begins to spread across the water.");
  const begin=()=>{
   if(visit!==current||!source.isConnected)return;
   current.sequence.dataset.stage=motion()?"reduced":"swimming";
   const surface=()=>{
    if(visit!==current)return;
    current.visible=true;quick.hidden=false;
    stat("An otter surfaces in the moonlight. Take a photo while it’s there.");
   };
   if(motion()){surface();}else{
    hold=setTimeout(surface,2080);
    hides=setTimeout(()=>{if(visit===current&&!current.still){current.visible=false;if(document.activeElement===quick)button?.focus({preventScroll:true});quick.hidden=true;stat("The otter slips below the surface. A ring lingers beside the rocks.");}},7600);
   }
   timer=setTimeout(()=>end(current,"The water is still again. Watch the loch again for another glimpse."),motion()?9400:10100);
  };
  const missing=()=>end(current,"The otter picture couldn’t load. You can try watching the loch again.");
  if(img.complete){img.naturalWidth?begin():missing();}
  else{img.addEventListener("load",begin,{once:true});img.addEventListener("error",missing,{once:true});}
 }
 function draw({key,cfg,scene,action,stat,source,photo}){
  erase();
  if(!source||key!=="sc"||cfg?.scenes?.[scene]?.name!=="Stonewake Crossing")return;
  action("Sit quietly and watch the loch","✦",button=>watch({source,photo,stat},button),null,"visit");
 }
 function photoMoment(){
  if(!visit?.visible||!visit.layer.isConnected)return "";
  const current=visit;
  // Move the live animal to the exact archival pose on the shutter press.
  // The print reuses this pose over the same artwork instead of recording an empty background.
  current.still=true;current.sequence.dataset.stage="print";
  clearTimeout(timer);clearTimeout(hold);clearTimeout(hides);
  timer=setTimeout(()=>end(current,"The otter swims on. You can find your photo in the Scotland chapter."),1250);
  return "otter";
 }
 function decoratePrint(frame,photo){
  if(photo?.moment!=="otter"||photo?.file!=="assets/trail-exp-sc-1.webp")return;
  const composition=frame?.querySelector(".trail-camera-composition");
  if(!composition||composition.querySelector(".loch-otter-print"))return;
  const spot=make("div","loch-otter-sequence loch-otter-print");spot.dataset.stage="print";spot.setAttribute("aria-hidden","true");
  layout(spot);
  composition.append(spot);
  const base=composition.querySelector("img:not(.loch-otter-animal):not(.loch-otter-reflection)");
  if(base)base.alt="A Eurasian otter surfaces on the moonlit loch beside the old stone crossing.";
 }
 window.TrailLochOtter={draw,photoMoment,decoratePrint,decoratePhoto:decoratePrint};
})();
