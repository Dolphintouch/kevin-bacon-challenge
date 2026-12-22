(() => {
"use strict";
const p=new URLSearchParams(location.search);
if(window.parent===window||p.get("book-chapter")!=="backpack")return;
const root=document.documentElement;
root.dataset.sharedPackFrame="true";
const css=document.createElement("style");css.textContent=`html[data-shared-pack-frame] body{visibility:hidden;background:#182437!important;min-height:100dvh;overflow:hidden}html[data-shared-pack-frame] dialog[open],html[data-shared-pack-frame] #shared-pack-frame-return{visibility:visible}html[data-shared-pack-frame] dialog[open]{max-height:calc(100dvh - .45rem);max-width:calc(100vw - .45rem)}#shared-pack-frame-return{position:fixed;inset:0;display:grid;place-content:center;gap:.6rem;text-align:center;background:#182437;color:#ffebc7}#shared-pack-frame-return[hidden]{display:none!important}`;
document.head.append(css);
window.addEventListener("load",()=>{
 const start=document.getElementById("pack-jump"),gear=document.getElementById("stump-dialog");
 if(!start||!gear)return;
 const fallback=document.createElement("div");fallback.id="shared-pack-frame-return";fallback.hidden=true;
 const title=document.createElement("h2");title.textContent="Your travelling backpack";
 function button(label,action){const b=document.createElement("button");b.type="button";b.textContent=label;b.onclick=action;return b;}
 fallback.append(title,button("Open backpack again",()=>start.click()),button("Return to my trail",()=>window.parent.postMessage("trail-shared-pack-close",location.origin)));
 document.body.append(fallback);
 const sync=()=>{fallback.hidden=!!document.querySelector("dialog[open]");};
 const observer=new MutationObserver(sync);observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:["open"]});
 start.click();sync();
 window.parent.postMessage("trail-shared-pack-ready",location.origin);
},{once:true});
})();
