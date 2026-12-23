/* Move seasonal notices/country selector into compact disclosure controls, never clone or delete them. */
(()=>{"use strict";
function mount(){
 const root=document.documentElement,bar=document.querySelector(".trail-toolbar,#tools,#play>.tools");
 if(!bar||new URLSearchParams(location.search).has("book-chapter"))return;
 const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
 const menus=[];
 function create(label,selectors){
  const menu=make("details","scenic-menu"),summary=make("summary","scenic-menu-toggle",label),panel=make("div","scenic-menu-panel");
  menu.append(summary,panel);menu.hidden=true;bar.append(menu);
  const items=selectors.map(selector=>({selector,anchor:null}));
  const close=()=>{menu.open=false;};
  menu.addEventListener("toggle",()=>{if(menu.open)for(const m of menus)if(m.menu!==menu)m.menu.open=false;});
  panel.addEventListener("click",e=>{if(e.target.closest("button.xmas-entry,#country button"))close();});
  document.addEventListener("pointerdown",e=>{if(menu.open&&!menu.contains(e.target))close();});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&menu.open){e.stopImmediatePropagation();e.preventDefault();close();summary.focus();}},true);
  menus.push({menu,panel,items});
 }
 create("Seasonal",[".xmas-bonus-mount",".season-event-banner"]);
 if(document.querySelector("#country"))create("Countries",["#country"]);
 const enabled=()=>root.dataset.trailFit==="yes"||!!root.dataset.compactRegion;
 function sync(){const on=enabled();let changed=false;
  for(const {menu,panel,items} of menus){
   for(const i of items){
    const n=document.querySelector(i.selector);
    if(on){if(n&&!panel.contains(n)){i.anchor?.remove();i.anchor=document.createComment("scenic-original");n.before(i.anchor);panel.append(n);changed=true;}}
    else if(i.anchor){if(n&&panel.contains(n)&&i.anchor.isConnected)i.anchor.replaceWith(n);else i.anchor.remove();i.anchor=null;changed=true;}
   }
   const available=on&&[...panel.children].some(n=>n.matches(".season-event-banner,#country")||n.childElementCount>0);
   if(menu.hidden===available){menu.hidden=!available;changed=true;}if(!available)menu.open=false;
  }
  root.toggleAttribute("data-scenic-country-menu",on&&!!document.querySelector(".scenic-menu-panel #country"));if(changed)document.dispatchEvent(new Event("scenic-layout-change"));
 }
 let queued=false;
 function schedule(){if(!queued){queued=true;queueMicrotask(()=>{queued=false;sync()})}}
 new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:["data-trail-fit","data-compact-region"]});
 new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
 sync();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();
