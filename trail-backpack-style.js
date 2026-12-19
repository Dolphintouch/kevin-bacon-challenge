(() => {
"use strict";
const pack = document.querySelector("#stump-dialog, #regionalBackpack");
const illustration = pack?.querySelector(".stump-lid");
const head = pack?.querySelector(".stump-head");
if (!illustration || !head) return;
const styles = [
 {key:"canvas", name:"Worn Canvas", note:"The original weathered trail pack", swatch:"#876a45"},
 {key:"teal", name:"Coastal Teal", note:"Sea-green canvas and cool trim", swatch:"#397e7d", shadow:[.035,.105,.125], tint:[.48,.90,.84]},
 {key:"plum", name:"Heather Plum", note:"Berry-purple canvas and soft silver trim", swatch:"#8d527b", shadow:[.105,.052,.12], tint:[.85,.57,.77]}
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
const defs = illustration.querySelector("defs");
for (const style of styles.slice(1)) {
 const values = style.tint.map((t,i) => [t*.299,t*.587,t*.114,0,style.shadow[i]].join(" ")).join(" ") + " 0 0 0 1 0";
 const filter = svg("filter", {id:"trail-pack-dye-"+style.key,"color-interpolation-filters":"sRGB",x:"0%",y:"0%",width:"100%",height:"100%"});
 filter.append(svg("feColorMatrix",{type:"matrix",values}));
 defs.append(filter);
}
// Only the two masked pieces of the moving bag are dyed. The stump,
// surroundings, photographs, separate gear and charm layer do not change.
const body = illustration.querySelector(".stump-tipping");
const flap = body?.querySelector(".stump-lid-flap");
if (body && flap) {
 const seam = svg("g",{class:"trail-pack-fresh-stitch","aria-hidden":"true",fill:"none","stroke-linecap":"round"});
 seam.append(
  svg("path",{d:"M29 164 Q22 187 39 198 Q92 215 137 207 M57 100 Q45 118 39 137", "stroke-width":"1.4","stroke-dasharray":"2.6 3"}),
  svg("path",{d:"M92 208 Q121 213 155 206","stroke-width":"1.7"})
 );
 body.insertBefore(seam,flap);
 const flapStitch = svg("path",{class:"trail-pack-fresh-stitch",d:"M69 36 Q91 23 118 23 M124 24 Q150 20 174 24",fill:"none","stroke-width":"1.35","stroke-dasharray":"2.5 3","stroke-linecap":"round"});
 flap.append(flapStitch);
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
 return styles.find(s=>s.key===value) ?? styles[0];
};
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
menu.append(heading,group);
const summary = node("span",null,"trail-pack-style-current");
summary.setAttribute("aria-live","polite");
const bar = node("div",null,"trail-pack-style-bar");
bar.append(toggle,summary);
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
 const swatch = node("span",null,"trail-pack-style-swatch");
 swatch.style.setProperty("--pack-swatch",style.swatch);
 swatch.setAttribute("aria-hidden","true");
 const title = node("strong",style.name);
 const note = node("small",style.note);
 const copy = node("span");
 copy.append(title,note);
 choice.append(swatch,copy);
 choice.addEventListener("click",()=>{
  const key=profileKey();
  fallback.set(key,style.key);
  try{localStorage.setItem(key,style.key)}catch{}
  sync();
 });
 choices.set(style.key,choice);
 group.append(choice);
}
function sync(){
 const picked=styleFor();
 pack.dataset.packStyle=picked.key;
 summary.textContent=picked.name;
 for (const [key,choice] of choices) choice.setAttribute("aria-pressed",String(picked.key===key));
}
toggle.addEventListener("click",()=>{sync();setOpen(!expanded);});
new MutationObserver(()=>{
 if(pack.open) sync();
 else setOpen(false);
}).observe(pack,{attributes:true,attributeFilter:["open"]});
window.addEventListener("storage",event=>{ if(event.key===profileKey() || event.key==="dolphintouch-little-wonders-expedition") sync(); });
window.addEventListener("pageshow",sync);
setOpen(false);
sync();
})();
