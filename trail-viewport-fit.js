/* Compact, optional painted-trail view; every original action stays accessible. */
(()=>{
"use strict";
function mount(){
 const q=id=>document.getElementById(id),root=document.documentElement,home=q("painted-home"),inner=q("painted-inner"),stage=q("painted-stage"),foot=q("painted-foot"),side=q("painted-side"),bar=document.querySelector(".trail-toolbar"),dialog=q("painted-dialog");
 if(!home||!inner||!stage||!foot||!side||!bar||root.dataset.trailReadingFrame||new URLSearchParams(location.search).has("book-chapter"))return;
 const landscape=matchMedia("(orientation:landscape) and (min-width:620px), (orientation:portrait) and (min-width:720px)");
 const button=(text,fn)=>{const b=document.createElement("button");b.type="button";b.className="quiet";b.textContent=text;b.onclick=fn;return b};
 let choice=null,frame=0,page=0,lastNodes=[],previous=[],pages=[];
 try{const v=sessionStorage.getItem("trail-viewport-mode");if(v==="yes"||v==="no")choice=v;}catch{}
 const enabled=()=>root.dataset.trailEntrance==="entered"&&(choice?choice==="yes":landscape.matches);
 const active=()=>enabled()&&home.contains(inner)&&!dialog?.open;
 const toggle=button("Fit trail",()=>{choice=enabled()?"no":"yes";try{sessionStorage.setItem("trail-viewport-mode",choice)}catch{};apply(true)});
 toggle.id="trail-fit-toggle";bar.insertBefore(toggle,bar.firstChild);
 const pager=document.createElement("nav");pager.id="painted-fit-pages";pager.setAttribute("aria-label","More trail actions");pager.hidden=true;
 const prev=button("‹ Earlier",()=>{page=Math.max(0,page-1);show()}),next=button("More ›",()=>{page=Math.min(pages.length-1,page+1);show()}),count=document.createElement("output");count.setAttribute("aria-live","polite");pager.append(prev,count,next);foot.after(pager);
 const all=()=>[...foot.children],hide=(n,v)=>n.toggleAttribute("data-trail-viewport-folded",v);
 function clear(){for(const n of all())hide(n,false);pager.hidden=true;pages=[];}
 function show(){
  if(!active()||!pages.length){clear();return;}
  const visible=new Set(pages[page]||pages[0]);
  for(const n of previous)hide(n,!visible.has(n));
  pager.hidden=pages.length<2;prev.disabled=page===0;next.disabled=page+1>=pages.length;count.textContent=(page+1)+" / "+pages.length;
 }
 function reflow(){
  frame=0;if(!active()){clear();return;}
  const view=window.visualViewport?.height??innerHeight;
  const toolbarBottom=bar.getBoundingClientRect().bottom;
  const start=Math.max(inner.getBoundingClientRect().top,toolbarBottom);
  root.style.setProperty("--fit-trail-height",Math.max(170,Math.floor(view-start-8))+"px");
  const nodes=all();
  if(nodes.length!==lastNodes.length||nodes.some((n,i)=>n!==lastNodes[i]))page=0;
  lastNodes=nodes;
  // Ignore elements hidden by the game itself; never change their native hidden flags.
  for(const n of nodes)hide(n,false);
  pager.hidden=false;
  const visible=nodes.filter(n=>!n.hidden&&getComputedStyle(n).display!=="none");
  if(!visible.length){clear();return;}
  const cap=Math.max(44,foot.clientHeight);
  for(const n of visible)hide(n,true);
  pages=[];let group=[];
  for(const n of visible){
   hide(n,false);
   if(group.length&&foot.scrollHeight>cap+2){
    hide(n,true);pages.push(group);for(const old of group)hide(old,true);group=[];hide(n,false);
   }
   group.push(n);
  }
  if(group.length)pages.push(group);
  previous=visible;page=Math.min(page,Math.max(0,pages.length-1));show();
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(reflow)}
 function apply(jump=false){
  root.toggleAttribute("data-trail-fit",enabled());
  if(enabled())root.dataset.trailFit="yes";
  toggle.textContent=enabled()?"Standard view":"Fit trail";toggle.setAttribute("aria-pressed",String(enabled()));
  if(jump&&enabled())window.scrollTo({top:0,behavior:"auto"});
  schedule();
 }
 const watch=new MutationObserver(schedule);watch.observe(foot,{subtree:true,childList:true,attributes:true,attributeFilter:["hidden","open"]});
 const enter=new MutationObserver(()=>apply(true));enter.observe(root,{attributes:true,attributeFilter:["data-trail-entrance"]});
 const move=new MutationObserver(schedule);move.observe(inner,{childList:true});if(dialog)move.observe(dialog,{attributes:true,attributeFilter:["open"]});
 const size=new ResizeObserver(schedule);size.observe(bar);size.observe(side);size.observe(q("painted-help"));size.observe(q("painted-note"));
 landscape.addEventListener("change",()=>apply(true));window.addEventListener("resize",schedule);window.visualViewport?.addEventListener("resize",schedule);
 document.addEventListener("toggle",schedule,true);window.addEventListener("scroll",schedule,{passive:true});
 apply(enabled());
}
document.addEventListener("DOMContentLoaded",mount,{once:true});
})();
