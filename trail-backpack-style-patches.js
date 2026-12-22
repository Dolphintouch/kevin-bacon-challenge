(() => {
"use strict";
const pack = document.querySelector("#stump-dialog, #regionalBackpack");
const illustration = pack?.querySelector(".stump-lid");
const head = pack?.querySelector(".stump-head");
if (!illustration || !head) return;
const styles = [
 {key:"canvas", name:"Worn Canvas", note:"Weathered canvas and brass buckles"},
 {key:"teal", name:"Coastal Teal", note:"Muted sea-green canvas and natural leather"},
 {key:"plum", name:"Heather Plum", note:"Heather-purple canvas with old brass hardware"},
 {key:"fox", name:"Woodland Fox", note:"Fox embroidery on fern-green canvas", region:"uk",motif:"fox"},
 {key:"whale", name:"Humpback Whale", note:"Humpback embroidery on deep-ocean canvas", region:"au",motif:"whale"},
 {key:"dolphin", name:"Silver Dolphin", note:"Dolphin embroidery on sea-glass canvas", region:"au",motif:"dolphin"},
 {key:"dingo", name:"Sleeping Dingo", note:"Sleeping dingo embroidery on ochre canvas", region:"au",motif:"dingo"},
 {key:"squirrel", name:"Hazel’s Red Squirrel", note:"Red squirrel embroidery on moss-green canvas", region:"uk",motif:"squirrel"},
 {key:"eagle", name:"Bald Eagle", note:"Bald eagle embroidery on midnight-blue canvas", region:"us",motif:"eagle"},
 {key:"raccoon", name:"Twilight Raccoon", note:"Raccoon embroidery on slate-blue canvas", region:"us",motif:"raccoon"},
 {key:"badger", name:"Woodland Badger", note:"Badger embroidery on dusk-grey canvas",region:"uk",motif:"badger"},
 {key:"deer", name:"White-tailed Deer", note:"Deer embroidery on forest-umber canvas",region:"us",motif:"deer"}
];
const ns = "http://www.w3.org/2000/svg";
const svg = (name, attrs) => {
 const node = document.createElementNS(ns, name);
 for (const [key,val] of Object.entries(attrs)) node.setAttribute(key,val);
 return node;
};
const node = (tag, label, className) => {
 const el = document.createElement(tag);
 if (label) el.textContent = label;
 if (className) el.className = className;
 return el;
};
// Tint only the sewn canvas, using the original illustration's folds and
// shading. The lining, leather straps, brass and charm anchors are untouched.
const defs=illustration.querySelector("defs");
const clothMask=svg("mask",{id:"trail-pack-cloth-mask",maskUnits:"userSpaceOnUse",maskContentUnits:"userSpaceOnUse",x:"0",y:"0",width:"252",height:"235"});
const softness=svg("filter",{id:"trail-pack-seam-softness",x:"-8%",y:"-8%",width:"116%",height:"116%"});
softness.append(svg("feGaussianBlur",{stdDeviation:".95"}));defs.append(softness);
const cloth=svg("g",{filter:"url(#trail-pack-seam-softness)"});
cloth.append(
 svg("path",{fill:"white",d:"M48 47Q51 24 63 22Q82 17 98 16L155 13Q181 11 194 16Q205 19 218 39L219 57Q210 67 187 59Q157 46 133 56L96 67Q78 69 67 55L59 42Q55 38 48 47Z"}),
 svg("path",{fill:"white",d:"M75 96Q111 126 146 128Q190 133 222 108L232 110Q242 130 243 149Q242 177 238 189Q211 208 166 213L97 217Q72 217 58 205Q59 188 67 164Q68 145 74 131Z"}),
 // Cut out the tan straps, metal buckles and ropes from the pigment layer.
 svg("path",{fill:"black",d:"M80 15L99 13Q113 34 120 52L125 77L110 79Q102 57 97 44Q91 24 80 15ZM154 11L171 10Q183 21 191 37L200 65L186 70Q180 65 176 53Q173 41 166 31ZM79 102L88 108L84 122L76 117ZM75 116Q86 126 86 141L72 169L66 188Q62 203 58 209L51 205L56 188L62 167L65 149ZM118 126Q135 133 158 130L159 136Q134 140 116 130ZM195 126Q204 118 219 115L223 116L221 121L198 130ZM133 156Q140 153 147 158L151 183L148 203L140 209L133 203L132 180ZM213 144Q218 142 225 146L231 170L233 187L228 194L220 190L218 164Z"})
);
clothMask.append(cloth);defs.append(clothMask);
const filters={
 teal:{curve:[.69,.94,.93],lift:[.001,.034,.036],res:.10},
 plum:{curve:[.91,.68,.84],lift:[.034,.016,.037],res:.10},
 fox:{curve:[.74,.87,.65],lift:[.015,.031,.012],res:.12},
 whale:{curve:[.49,.65,.76],lift:[.013,.028,.05],res:.08},
 dolphin:{curve:[.72,.96,.91],lift:[.020,.035,.040],res:.08},
 raccoon:{curve:[.67,.72,.86],lift:[.022,.026,.044],res:.09},
 dingo:{curve:[.96,.73,.53],lift:[.039,.029,.012],res:.10},
 squirrel:{curve:[.70,.75,.52],lift:[.030,.035,.013],res:.10},
 eagle:{curve:[.50,.57,.72],lift:[.014,.023,.046],res:.07},
 badger:{curve:[.66,.67,.72],lift:[.024,.024,.034],res:.08},
 deer:{curve:[.82,.69,.57],lift:[.021,.018,.012],res:.16}
};
for(const [key,{curve,lift,res}] of Object.entries(filters)){
 const matrix=curve.flatMap((n,i)=>[...([.299,.587,.114].map((l,c)=>n*l+(i===c?res:0))),0,lift[i]]);
 matrix.push(0,0,0,1,0);
 const filter=svg("filter",{id:"trail-pack-pigment-"+key,x:"0%",y:"0%",width:"100%",height:"100%","color-interpolation-filters":"sRGB"});
 filter.append(svg("feColorMatrix",{type:"matrix",values:matrix.join(" ")}));defs.append(filter);
}
const body=illustration.querySelector(".stump-tipping > image"),flap=illustration.querySelector(".stump-lid-flap > image");
function pigment(original,style,cls=""){
 const fabric=original.cloneNode(false);
 fabric.setAttribute("class",cls);
 fabric.setAttribute("mask","url(#trail-pack-cloth-mask)");
 fabric.setAttribute("filter","url(#trail-pack-pigment-"+style+")");
 fabric.setAttribute("aria-hidden","true");
 return fabric;
}
for(const original of [body,flap].filter(Boolean)){
 for(const style of Object.keys(filters)){
  const fabric=pigment(original,style,"trail-pack-fabric");
  fabric.setAttribute("data-pack-fabric",style);original.after(fabric);
 }
}
// Sew the crest onto the exposed outer wall of the bag: the old
// location was nearly edge-on once the lid flipped up. Keep clear of the
// center buckle and right leather tab as the walls slump.
function embroidery(motif){
 const frame=svg("g",{"aria-hidden":"true"});
 const art=svg("image",{href:"trail-pack-"+motif+"-patch.webp",x:"143",y:"123",width:"79",height:"75",transform:"rotate(-28 182.5 160.5)",preserveAspectRatio:"xMidYMid meet",class:"trail-pack-stitches"});
 frame.append(art);return frame;
}
const bodyCrests=[];
if(body)for(const {key,motif} of styles){
 if(!motif)continue;
 const stitches=embroidery(motif);
 stitches.setAttribute("data-pack-fabric",key);
 stitches.classList.add("trail-pack-fabric");
 bodyCrests.push(stitches);
}
// Peel the free section of the actual leather shoulder loop away from the
// painted body only while it settles. The broad textile group (and the charm
// anchors) still deform together; clipped artwork never slips off the stump.
if(body){
 const outline="M70 86Q57 102 44 125Q31 148 27 166Q22 186 35 199Q43 208 58 210L67 204Q51 204 40 196Q31 186 34 172Q37 157 48 137Q60 114 74 99Z";
 const strapClip=svg("clipPath",{id:"trail-pack-sling-cut",clipPathUnits:"userSpaceOnUse"});
 strapClip.append(svg("path",{d:outline}));defs.append(strapClip);
 const restClip=svg("clipPath",{id:"trail-pack-sling-rest",clipPathUnits:"userSpaceOnUse"});
 restClip.append(svg("path",{d:"M0 0H720V480H0Z "+outline,"clip-rule":"evenodd"}));defs.append(restClip);
 const staticBody=svg("g",{class:"trail-pack-sling-outside","clip-path":"url(#trail-pack-sling-rest)"});
 body.before(staticBody);
 const overlays=Array.from(staticBody.parentElement.querySelectorAll(":scope > image[data-pack-fabric]"));
 // A loose shoulder loop is behind the main cloth and its motion never
 // shifts the place the explorer has clipped a charm.
 const swing=svg("g",{class:"trail-pack-loose-sling","aria-hidden":"true","clip-path":"url(#trail-pack-sling-cut)"});
 const copy=body.cloneNode(false);swing.append(copy);
 const carrier=svg("g",{class:"trail-pack-loose-carrier","aria-hidden":"true"});
 carrier.append(swing);
 staticBody.before(carrier);
 // Keep the original layers in place at rest, on narrow screens, and
 // when the explorer asks for reduced motion.
 const normal=svg("g",{class:"trail-pack-sling-normal"});
 body.before(normal);normal.append(body,...overlays,...bodyCrests);
 staticBody.append(...Array.from(normal.children).map(layer=>layer.cloneNode(true)));
}
function packThumbnail(style,sizeClass=""){
 const mini=svg("svg",{class:"trail-pack-thumbnail "+sizeClass,viewBox:"13 1 232 219","aria-hidden":"true",focusable:"false"});
 const motif=styles.find(option=>option.key===style)?.motif;
 for(const original of [body,flap].filter(Boolean)){
  mini.append(original.cloneNode(false));
  if(style!=="canvas")mini.append(pigment(original,style));
  if(motif && original===body)mini.append(embroidery(motif));
 }
 return mini;
}
const profileKey = () => {
 let explorer = "";
 try{
  const state = JSON.parse(localStorage.getItem("dolphintouch-little-wonders-expedition") || "{}");
  explorer = typeof state?.player === "string" ? state.player.trim().replace(/\s+/g, " ").slice(0,40).toLowerCase() : "";
 }catch{}
 return "dolphintouch-trail-pack-style-v1:"+encodeURIComponent(explorer);
};
const fallback = new Map();
const styleFor = () => {
 const key = profileKey();
 let value = fallback.get(key);
 if (!value) try {value = localStorage.getItem(key)} catch{}
 return styles.find(s=>s.key===value && hasVisited(s.region)) ?? styles[0];
};
// Visiting a locked URL (or just opening the pack there) is not a trail
// visit. The region pages only expose the playable level after their gates.
const regions={
 au:{label:"Australia · Map I"},
 uk:{label:"United Kingdom · Map II",slot:"dolphintouch-mistwood-v1:",page:"mistwood-expedition.html"},
 us:{label:"United States · Map III",slot:"dolphintouch-american-v1:",page:"starlit-american-expedition.html"}
};
const memoryVisits=new Set();
const activeRegion=Object.keys(regions).find(region=>regions[region].page===location.pathname.split("/").at(-1));
function visitKey(region){return profileKey()+":visit:"+region}
function hasVisited(region){
 if(!region||region==="au")return true;
 if(memoryVisits.has(visitKey(region)))return true;
 try{
  if(localStorage.getItem(visitKey(region))==="1")return true;
  const state=JSON.parse(localStorage.getItem("dolphintouch-little-wonders-expedition")||"{}");
  if(state?.won!==true)return false;
  // Match the game’s existing regional slot normalization for older saves.
  const who=encodeURIComponent(typeof state?.player==="string"?state.player.trim().slice(0,40).toLowerCase():"");
  const uk=JSON.parse(localStorage.getItem(regions.uk.slot+who)||"null");
  if(region==="us"&&!([0,1,2].every(index=>Array.isArray(uk?.seals)&&uk.seals.includes(index))))return false;
  const data=region==="uk"?uk:JSON.parse(localStorage.getItem(regions.us.slot+who)||"null");
  return !!(data?.seals?.includes?.(0)||["nature","clues"].some(key=>Array.isArray(data?.[key])&&data[key].some(row=>Array.isArray(row)&&row.some(n=>Number.isInteger(n)&&n>=0))));
 }catch{return false}
}
const menu = node("div",null,"trail-pack-style-menu");
const group = node("div",null,"trail-pack-style-options");
group.setAttribute("role","group");
group.setAttribute("aria-label","Backpack styles");
const toggle = node("button","Change style","trail-pack-style-toggle");
toggle.type = "button";
toggle.setAttribute("aria-controls","trail-pack-style-menu");
const heading = node("p",null,"trail-pack-style-heading");
heading.append(node("strong","Choose your trail backpack"),node("span","Your gear and clipped charms stay put."));
menu.id = "trail-pack-style-menu";
const animalHeading=node("p","Embroidered animal collection","trail-pack-collection-heading");
animalHeading.id="trail-pack-collection-heading";
menu.append(heading,group,animalHeading);
const animalRegions=new Map();
for(const [id,{label}] of Object.entries(regions)){
 const block=node("div",null,"trail-pack-country");
 const sectionHeading=node("p",null,"trail-pack-country-heading");
 sectionHeading.id="trail-pack-country-"+id;
 const status=node("small",null,"trail-pack-country-status");
 sectionHeading.append(node("strong",label),status);
 const area=node("div",null,"trail-pack-style-options trail-pack-style-animals");
 area.setAttribute("role","group");
 area.setAttribute("aria-labelledby",sectionHeading.id);
 block.append(sectionHeading,area);menu.append(block);
 animalRegions.set(id,{area,status});
}
const summary = node("span",null,"trail-pack-style-current");
summary.setAttribute("aria-live","polite");
const viewButton=node("button","View backpack","trail-pack-inspect-button");
viewButton.type="button";
viewButton.setAttribute("aria-haspopup","dialog");
const inspect=node("dialog",null,"trail-pack-inspect");
inspect.id="trail-pack-inspect";
inspect.setAttribute("aria-labelledby","trail-pack-inspect-title");
viewButton.setAttribute("aria-controls",inspect.id);
const inspectHead=node("header",null,"trail-pack-inspect-head");
const inspectTitle=node("h2","Backpack","trail-pack-inspect-title");
inspectTitle.id="trail-pack-inspect-title";
const inspectClose=node("button","Back to gear","trail-pack-inspect-close");
inspectClose.type="button";
inspectHead.append(inspectTitle,inspectClose);
const inspectArt=node("div",null,"trail-pack-inspect-art");
inspectArt.setAttribute("role","img");
const inspectHint=node("p",null,"trail-pack-inspect-hint");
const inspectWorn=node("div",null,"trail-pack-worn-strip");inspectWorn.setAttribute("role","list");inspectWorn.setAttribute("aria-label","All decorations currently attached");

const inspectViews = [
 ["front","Front","Clipped charms and sewn patches"],
 ["left","Left side","Canvas side and leather straps"],
 ["back","Back","Two shoulder straps and stitched canvas"],
 ["right","Right side","Side pocket and strap hardware"],
 ["top","Top","Top flap, fastenings and carry handle"],
 ["bottom","Bottom","Reinforced base and stitching"]
];
const viewControls=node("div",null,"trail-pack-orient");
viewControls.setAttribute("role","group");
viewControls.setAttribute("aria-label","Turn the backpack");
const viewStatus=node("p","Front view","trail-pack-orient-status");
viewStatus.setAttribute("role","status");
const orbitStyle=node("style");
orbitStyle.textContent=`
.trail-pack-inspect .trail-pack-orient{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:.4rem;margin:0 0 .75rem}
.trail-pack-inspect .trail-pack-orient button{min-height:44px;min-width:44px;border:1px solid #626779;border-radius:.55rem;background:#242c46;color:#fff0d8;padding:.35rem .1rem;font:inherit;font-size:.9rem;white-space:normal;cursor:pointer;touch-action:manipulation}
.trail-pack-inspect .trail-pack-orient button[aria-pressed="true"]{background:#f5dfad;color:#241b1c;border-color:#f5dfad;font-weight:700}
.trail-pack-inspect .trail-pack-orient button:focus-visible{outline:2px solid #c9f4e5;outline-offset:2px}
.trail-pack-inspect .trail-pack-orient-status{margin:0 0 .35rem;font:.85rem system-ui;color:#f5dfad}
.trail-pack-inspect .trail-pack-orient-art{position:relative;width:min(90%,29rem,48dvh);height:auto;aspect-ratio:1;display:grid;place-items:center;transform-origin:center}
.trail-pack-inspect .trail-pack-angle-wear{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible;filter:drop-shadow(.7px 1px 1px #1e1618a8)}
.trail-pack-inspect .trail-pack-orient-art>img,.trail-pack-inspect .trail-pack-orient-art>.trail-pack-angle-wear{transform:scale(1.055);transform-origin:center}
.trail-pack-inspect .trail-pack-worn-strip{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:.26rem;margin:.42rem 0 .05rem}
.trail-pack-inspect .trail-pack-worn-strip[hidden]{display:none}
.trail-pack-inspect .trail-pack-worn-strip span{display:grid;place-items:center;width:2rem;height:2rem;border:1px solid #c2a77a75;border-radius:.35rem;background:#18253a}
.trail-pack-inspect .trail-pack-worn-strip span[data-visible="false"]{opacity:.60}
.trail-pack-inspect .trail-pack-worn-strip img,.trail-pack-inspect .trail-pack-worn-strip svg{display:block;width:1.7rem;height:1.7rem;object-fit:contain}
.trail-pack-inspect .trail-pack-orient-art img{display:block;max-width:100%;max-height:100%;height:100%;width:100%;object-fit:contain;user-select:none;pointer-events:none;filter:drop-shadow(0 8px 9px #090e1699)}
@media(max-width:520px){.trail-pack-inspect .trail-pack-orient{grid-template-columns:repeat(3,minmax(0,1fr))}}
`;
document.head.append(orbitStyle);
let inspectSide="front";
let pendingView=0;
const viewButtons=new Map();
for(const [key,label] of inspectViews){
 const button=node("button",label);
 button.type="button";
 button.setAttribute("aria-pressed",String(key==="front"));
 button.addEventListener("click",()=>{
  if(!inspect.open||inspectSide===key)return;
  inspectSide=key;
  drawInspect(styleFor(),true);
 });
 viewButtons.set(key,button);
 viewControls.append(button);
}
function revealInspect(view, animate) {
 inspectArt.replaceChildren(view);
 if(animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches){
  const tilt = ["top","bottom"].includes(inspectSide);
  view.animate?.([
   {transform:tilt?"perspective(650px) rotateX(22deg)":"perspective(650px) rotateY(-30deg)",opacity:.4},
   {transform:"perspective(650px) rotateX(0) rotateY(0)",opacity:1}
  ],{duration:230,easing:"ease-out"});
 }
}
// Map the unchanged attachment slots onto the actual painted side, back and
// top/bottom silhouettes. Foreshortened pieces stay at the edge of the bag;
// pieces on the opposite side are listed, never duplicated or moved.
const angleSlots={
 left:{
  charm:{strap:[70,70,1,1,-9],"upper-strap":[60,29,.85,.9,12],front:[27,58,.38,.8,-13],flap:[42,22,.68,.85,-15],"flap-edge":[25,40,.58,.8,-12],"lower-seam":[27,83,.67,.72,6]},
  patch:{"flap-cloth":[28,37,.72,.73,-13],"front-cloth":[33,50,.35,.85,-9],"upper-flap":[49,18,.66,.56,-13],"left-pocket":[42,77,.69,.85,0]}
 },
 right:{
  charm:{side:[53,63,1,1,0],front:[77,61,.38,.8,13],flap:[60,22,.68,.85,15],"upper-buckle":[75,43,.83,.9,9],"flap-edge":[75,40,.58,.8,12]},
  patch:{"side-cloth":[55,77,.9,.92,0],"right-edge":[59,44,.85,.9,8],"upper-flap":[52,17,.66,.56,13]}
 },
 back:{
  charm:{strap:[34,68,.86,.9,9],"upper-strap":[38,34,.87,.85,11]},
  patch:{"back-upper":[50,36,1,1,0],"back-middle":[50,55,1,1,0],"back-lower":[50,74,1,1,0]}
 },
 // The closed top illustration shows the flap and its two buckles, not
 // the front pocket, side panel, drawstring or shoulder straps below it.
 top:{
  charm:{flap:[50,54,1,1,0],"upper-buckle":[68,69,1,1,0]},
  patch:{"flap-cloth":[28,56,.96,.96,-5],"upper-flap":[59,34,1,.98,0]}
 },
 // All currently available sewing/clip slots are elsewhere on the pack.
 // A direct bottom view should show only the reinforced leather base.
 bottom:{charm:{},patch:{}}
};
function equipped(){
 const charms=Array.from(illustration.querySelector(".stump-tipping > .trail-charm-layer")?.children||[]).map(g=>{
  const item=window.TrailBackpackCharms?.items[g.dataset.charm];
  return item?{type:"charm",slot:g.dataset.charmSlot,name:item.name,image:item.image,brooch:!!item.brooch,g}:null;
 }).filter(Boolean);
 const patches=Array.from(illustration.querySelector(".stump-tipping > .trail-patch-layer")?.children||[]).map(g=>{
  const item=window.TrailEarnedPatches?.names[g.dataset.patch];
  return item?{type:"patch",slot:g.dataset.patchSlot,name:item.name,g}:null;
 }).filter(Boolean);
 return [...charms,...patches];
}
function patchThumbnail(item){
 const art=svg("svg",{viewBox:"0 0 64 64","aria-hidden":"true"}),g=item.g.cloneNode(true);g.removeAttribute("transform");g.style.display="";art.append(g);return art;
}
function displayWorn(items,key){
 const map=angleSlots[key];
 const shown=items.filter(item=>key==="front"?!item.g?.dataset.otherFace:Boolean(map?.[item.type]?.[item.slot]));
 const hidden=items.filter(item=>!shown.includes(item));
 inspectWorn.replaceChildren();
 inspectWorn.hidden=!items.length;
 for(const item of items){
  const token=node("span");token.setAttribute("role","listitem");const visible=shown.includes(item);
  token.dataset.visible=String(visible);
  token.title=item.name+(visible?" · visible from this angle":" · still attached, on the other side");
  token.setAttribute("aria-label",token.title);
  if(item.type==="patch")token.append(patchThumbnail(item));
  else{const image=node("img");image.src=item.image;image.alt="";token.append(image);}
  inspectWorn.append(token);
 }
 if(!items.length)inspectHint.textContent="No charms or patches are on this backpack yet.";
 else if(key==="front")inspectHint.textContent=(shown.length?shown.map(i=>i.name).join(" · "):"No items on the front.")+(hidden.length?" · On the back: "+hidden.map(i=>i.name).join(", "):"");
 else if(key==="bottom")inspectHint.textContent="The reinforced leather base is undecorated. All your pins, charms and patches are still attached elsewhere on the backpack.";
 else inspectHint.textContent=(shown.length?"Visible here: "+shown.map(i=>i.name).join(", ")+". ":"No attachments face this angle. ")+(hidden.length?"Still attached around the bag: "+hidden.map(i=>i.name).join(", ")+".":"");
 return shown;
}
function angledDecorations(items,key){
 const layer=svg("svg",{viewBox:"0 0 100 100",class:"trail-pack-angle-wear","aria-hidden":"true",focusable:"false"});
 for(const item of items){
  const pose=angleSlots[key]?.[item.type]?.[item.slot];if(!pose)continue;
  let [x,y,sx,sy,a]=pose;
  // The front drawing is 232 units wide: preserve the actual sewn sizes
  // (32/28/27 units) and the same 33x34 charm and 38x30 brooch sizes
  // in the 100-unit side illustrations. Hanging jewellery hangs freely,
  // so never flatten it into the narrow profile of the bag.
  const dangle=item.type==="charm"&&!item.brooch;
  // A dangling piece on the flap hangs over the front lip rather than lying
  // flat across the top. A brooch stays pinned flat at its attachment.
  if(key==="top"&&dangle){if(item.slot==="flap"){x=50;y=79;}else if(item.slot==="upper-buckle"){x=68;y=73;}}
  const uniform=Math.max(.86,Math.min(1,(sx+sy)/2+.17));
  const px=dangle?uniform:Math.max(.78,sx),py=dangle?uniform:Math.max(.78,sy);
  const g=svg("g",{transform:`translate(${x} ${y}) rotate(${a}) scale(${px} ${py})`,"data-attached-slot":item.slot,"data-attached-name":item.name});
  if(item.type==="patch"){
   const units={"upper-flap":28,"right-edge":28,"left-pocket":27,"back-upper":28,"back-middle":28,"back-lower":28}[item.slot]||32;
   const size=units/64*100/232;
   const emblem=item.g.cloneNode(true);emblem.style.display="";emblem.setAttribute("transform",`scale(${size}) translate(-32 -32)`);g.append(emblem);
  }else if(item.brooch){
   g.append(svg("image",{href:item.image,x:-8.19,y:-6.47,width:16.38,height:12.93,preserveAspectRatio:"xMidYMid meet"}));
  }else{
   g.append(svg("path",{d:"M-.86 1.29 Q-2.16 -3.02 .86 -1.72 Q2.59 -.43 .86 1.29",stroke:"#e7bc73","stroke-width":".86",fill:"none","stroke-linecap":"round"}));
   g.append(svg("image",{href:item.image,x:-6.47,y:.43,width:14.22,height:14.66,preserveAspectRatio:"xMidYMid meet"}));
  }
  layer.append(g);
 }
 return layer;
}

function drawAngle(style,key,label,description,animate,turn,items) {
 const shell=node("div",null,"trail-pack-orient-art");
 const art=node("img");
 art.alt="";
 art.draggable=false;
 art.decoding="async";
 const pigmentLayer=style.key==="canvas"?"":" url(#trail-pack-pigment-"+style.key+")";
 if(pigmentLayer)art.style.filter=pigmentLayer.trim()+" drop-shadow(0 8px 9px #090e1699)";
 art.addEventListener("load",()=>{
  if(turn!==pendingView)return;
  inspectArt.setAttribute("aria-label",style.name+" backpack, "+label.toLowerCase()+" view. "+description+".");
  viewStatus.textContent=label+" view";
  shell.replaceChildren(art,angledDecorations(items,key));
  revealInspect(shell,animate);
 });
 art.addEventListener("error",()=>{
  if(turn!==pendingView)return;
  inspectArt.setAttribute("aria-label",label+" view unavailable");
  viewStatus.textContent=label+" view unavailable";
  shell.replaceChildren(node("span","That view couldn’t load. Choose another angle or return to Front."));
  revealInspect(shell,false);
 });
 viewStatus.textContent="Loading "+label.toLowerCase()+" view…";
 inspectArt.setAttribute("aria-label","Loading "+label.toLowerCase()+" view");
 inspectArt.replaceChildren(shell);
 art.src="assets/backpack-views/"+key+".webp";
}
inspect.append(inspectHead,viewControls,viewStatus,inspectArt,inspectWorn,inspectHint);
document.body.append(inspect);
function drawInspect(style,animate=false) {
 inspectTitle.textContent=style.name;
 const turn=++pendingView;
 const [key,label,description]=inspectViews.find(view=>view[0]===inspectSide);
 for(const [name,button] of viewButtons)button.setAttribute("aria-pressed",String(key===name));
 const items=equipped();displayWorn(items,key);
 if(key!=="front"){
  drawAngle(style,key,label,description,animate,turn,items);
  return;
 }
 viewStatus.textContent="Front view";
 inspectArt.setAttribute("aria-label",style.name+" backpack. "+style.note+".");
 const drawing=packThumbnail(style.key,"trail-pack-inspect-drawing");
 // Reuse the gear view’s current artwork and anchors. Style thumbnails
 // remain uncluttered, and reopening shows any charms just moved or removed.
 const live=illustration.querySelector(".stump-tipping > .trail-charm-layer");
 const names=Array.from(live?.children||[],charm=>window.TrailBackpackCharms?.items[charm.dataset.charm]?.name).filter(Boolean);
 if(names.length)drawing.append(live.cloneNode(true));
 const patchArt=illustration.querySelector(".stump-tipping > .trail-patch-layer");
 const patches=Array.from(patchArt?.children||[],p=>window.TrailEarnedPatches?.names[p.dataset.patch]?.name).filter(Boolean);
 if(patches.length)drawing.append(patchArt.cloneNode(true));
 
 revealInspect(drawing,animate);
}
viewButton.addEventListener("click",()=>{
 if(!pack.open||inspect.open)return;
 inspectSide="front";drawInspect(styleFor());inspect.showModal();inspectClose.focus({preventScroll:true});
});
inspectClose.addEventListener("click",()=>inspect.close());
inspect.addEventListener("close",()=>{++pendingView;if(pack.open)viewButton.focus({preventScroll:true});});
const bar = node("div",null,"trail-pack-style-bar");
bar.append(toggle,viewButton,summary);
head.after(bar);
bar.after(menu);
let expanded = false;
function setOpen(open) {
 expanded=open;menu.hidden=!open;
 toggle.setAttribute("aria-expanded",String(open));
}
const choices = new Map();
for (const style of styles) {
 const choice = node("button",null,"trail-pack-style-choice");
 choice.type = "button";
 const thumb=packThumbnail(style.key,"trail-pack-style-preview");
 const title = node("strong",style.name);
 const note = node("small",style.note);
 const copy = node("span");
 copy.append(title,note);
 if(style.motif){
  const detail=node("img",null,"trail-pack-thread-detail");
  detail.src="trail-pack-"+style.motif+"-patch.webp";
  detail.alt="";
  detail.decoding="async";
  const preview=node("span",null,"trail-pack-preview-frame");
  preview.append(thumb,detail);
  choice.append(preview,copy);
 }else choice.append(thumb,copy);
 choice.addEventListener("click",()=>{
  if(!hasVisited(style.region))return;
  const key=profileKey();
  fallback.set(key,style.key);
  try{localStorage.setItem(key,style.key)}catch{}
  sync();
 });
 choices.set(style.key,choice);
 (style.region?animalRegions.get(style.region).area:group).append(choice);
}
function sync(){
 const picked=styleFor();
 pack.dataset.packStyle=picked.key;
 summary.textContent=picked.name;
 if(inspect.open)drawInspect(picked);
 for (const control of [toggle]) {
  if (!control || control.dataset.thumbnail===picked.key) continue;
  control.querySelector(".trail-pack-button-art")?.remove();
  control.prepend(packThumbnail(picked.key,"trail-pack-button-art"));
  control.dataset.thumbnail=picked.key;
 }
 for (const [id,{status}] of animalRegions) {
  status.textContent=hasVisited(id)?"":id==="uk"?"Locked · Start a trail on Map II":"Locked · Start a trail on Map III";
 }
 for (const {key,region} of styles) {
  const choice=choices.get(key);
  choice.disabled=!hasVisited(region);
  choice.setAttribute("aria-pressed",String(picked.key===key));
 }
}
toggle.addEventListener("click",()=>{sync();setOpen(!expanded);});
new MutationObserver(()=>{
 if(pack.open) sync();
 else {setOpen(false);if(inspect.open)inspect.close();}
}).observe(pack,{attributes:true,attributeFilter:["open"]});
window.addEventListener("storage",event=>{
 if(!event.key||event.key.startsWith("dolphintouch-"))sync();
});
const level=activeRegion&&document.getElementById("level");
const initialVisitProfile=profileKey();
function checkVisit(){
 if(profileKey()!==initialVisitProfile||!level||level.hidden||document.getElementById("locked")?.hidden===false)return;
 const key=visitKey(activeRegion);
 if(memoryVisits.has(key))return;
 memoryVisits.add(key);try{localStorage.setItem(key,"1")}catch{}
 sync();
}
if(level){
 new MutationObserver(checkVisit).observe(level,{attributes:true,attributeFilter:["hidden"]});
 checkVisit();
}
window.addEventListener("pageshow",()=>{checkVisit();sync();});
setOpen(false);
sync();
})();
