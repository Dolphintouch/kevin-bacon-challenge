(() => {
"use strict";
const node=(tag,text)=>{const el=document.createElement(tag);if(text)el.textContent=text;return el;};
function show({dialog,after,ready,lockedText,groups=[],current,onTravel}){
 if(!dialog||!after)return;
 if(!document.querySelector("#trail-fast-travel-style")){
  const css=node("style");css.id="trail-fast-travel-style";
  css.textContent=`
.trail-fast-travel{margin:.35rem 0 .75rem;padding:.65rem .8rem;border:1px solid #cab78c80;border-radius:.7rem;background:#262d42;color:#ffedc3}
.trail-fast-travel h3{margin:0;font:700 1.16rem Georgia,serif;color:#ffe0a4}
.trail-fast-travel p{margin:.25rem 0;font-size:.88rem;color:#eadfc8}
.fast-travel-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:.4rem;margin-top:.42rem;width:min(100%,37rem)}
.fast-travel-row select,.fast-travel-row button{min-width:0;min-height:44px;font:inherit;border-radius:.48rem}
.fast-travel-row select{width:100%;padding-inline:.45rem;background:#171e32;color:#fff2d9;border:1px solid #c4afd4}
.fast-travel-row button{padding:.4rem .7rem;color:#262130;background:#f1d5a2;border:1px solid #f6dda8;font-weight:750}
.fast-travel-row button:disabled{opacity:.55}
.fast-travel-row :focus-visible{outline:2px solid #ffeb9c;outline-offset:2px}
@media(max-width:420px){.trail-fast-travel{padding:.5rem}.fast-travel-row{grid-template-columns:1fr}.fast-travel-row button{justify-self:start}}
`;
  document.head.append(css);
 }
 let box=dialog.querySelector(".trail-fast-travel");
 if(!box){box=node("section");box.className="trail-fast-travel";box.setAttribute("aria-labelledby","fast-travel-title");after.after(box);}
 const title=node("h3","Fast travel");title.id="fast-travel-title";
 const note=node("p",ready?"Pick a trail spot to go straight there. Cache locks and nature logs still work as usual.":lockedText);
 box.replaceChildren(title,note);
 if(!ready)return;
 const row=node("div");row.className="fast-travel-row";
 const select=node("select");select.setAttribute("aria-label","Choose a trail spot");
 const start=node("option","Choose a trail spot…");start.value="";select.append(start);
 const destinations=new Set();
 for(const group of groups){
  const options=node("optgroup");options.label=group.label;
  for(const place of group.places){
   if(!place||!place.name||!place.key||destinations.has(place.key))continue;
   const more=place.count>0?" · "+place.count+" nature "+(place.count===1?"find":"finds")+" left":"";
   const option=node("option",place.name+(place.key===current?" · You’re here":more));option.value=place.key;
   options.append(option);destinations.add(place.key);
  }
  if(options.children.length)select.append(options);
 }
 const go=node("button","Travel here");go.type="button";go.disabled=true;
 select.addEventListener("change",()=>{go.disabled=!destinations.has(select.value);});
 go.addEventListener("click",()=>{if(destinations.has(select.value))onTravel(select.value);});
 row.append(select,go);box.append(row);
}
window.TrailFastTravel=Object.freeze({show});
})();
