/* Large, uncropped art above paged paths, notes and tools. No game-state writes. */
(()=>{
"use strict";
function mount(){
 const q=id=>document.getElementById(id),root=document.documentElement,home=q("painted-home"),inner=q("painted-inner"),stage=q("painted-stage"),foot=q("painted-foot"),side=q("painted-side"),bar=document.querySelector(".trail-toolbar"),dialog=q("painted-dialog");
 if(!home||!inner||!stage||!foot||!side||!bar||root.dataset.trailReadingFrame||new URLSearchParams(location.search).has("book-chapter"))return;
 const supported=matchMedia("(orientation:landscape) and (min-width:620px), (orientation:portrait) and (min-width:320px)");
 const button=(text,fn)=>{const b=document.createElement("button");b.type="button";b.className="quiet";b.textContent=text;b.onclick=fn;return b};
 let choice=null,frame=0,page=0,lastNodes=[],previous=[],pages=[],section="paths",moved=[],isLayout=false;
 try{const v=sessionStorage.getItem("trail-viewport-mode");if(v==="yes"||v==="no")choice=v;}catch{}
 const enabled=()=>root.dataset.trailEntrance==="entered"&&(choice?choice==="yes":supported.matches);
 const active=()=>enabled()&&(home.contains(inner)||dialog?.open&&q("painted-mount").contains(inner));
 const toggle=button("Fit trail",()=>{choice=enabled()?"no":"yes";try{sessionStorage.setItem("trail-viewport-mode",choice)}catch{};apply(true)});
 toggle.id="trail-fit-toggle";bar.insertBefore(toggle,bar.firstChild);
 const tabs=document.createElement("nav");tabs.id="painted-fit-tabs";tabs.setAttribute("aria-label","Trail controls");tabs.hidden=true;
 const pane=document.createElement("div");pane.id="painted-fit-pane";pane.hidden=true;
 const info=document.createElement("p");info.id="painted-fit-description";info.hidden=true;
 const feedback=document.createElement("p");feedback.id="painted-fit-feedback";feedback.setAttribute("role","status");feedback.hidden=true;
 const groups={},keys={};
 const pager=document.createElement("nav");pager.id="painted-fit-pages";pager.setAttribute("aria-label","More trail actions");pager.hidden=true;
 const prev=button("‹",()=>{page=Math.max(0,page-1);show()}),next=button("More ›",()=>{page=Math.min(pages.length-1,page+1);show()}),count=document.createElement("output");prev.setAttribute("aria-label","Earlier actions");count.setAttribute("aria-live","polite");pager.append(prev,count,next);
 for(const [key,label] of [["paths","Paths"],["tools","Tools"],["notes","Notes"]]){const g=document.createElement("div");g.className="painted-fit-group";g.dataset.section=key;groups[key]=g;pane.append(g);keys[key]=button(label,()=>select(key));tabs.append(keys[key])}
 side.append(tabs,info,pane,pager,feedback);
 function move(n,group){if(!n||n.parentNode===groups[group]||moved.some(m=>m.n===n))return;const anchor=document.createComment("painted-fit-original");n.before(anchor);moved.push({n,anchor});groups[group].append(n)}
 function take(){move(foot,"paths");for(const id of ["painted-help","painted-note","wild-route-check","nature-hints"]){move(q(id),"notes")}move(side.querySelector(".painted-direction-key"),"notes");for(const elem of side.querySelectorAll(".trail-camera-controls,.painted-last"))move(elem,"tools");}
 function restore(){for(const {n,anchor} of moved)if(anchor.isConnected){if(pane.contains(anchor)){anchor.remove();foot.after(n);}else anchor.replaceWith(n);}moved=[];tabs.hidden=pane.hidden=info.hidden=feedback.hidden=pager.hidden=true;clear();}
 function select(s){section=s;page=0;Object.keys(groups).forEach(k=>{groups[k].hidden=k!==s;keys[k].setAttribute("aria-pressed",String(k===s));});schedule()}
 const all=()=>[...foot.children],hide=(n,v)=>n.toggleAttribute("data-trail-viewport-folded",v);
 function clear(){for(const n of all())hide(n,false);pager.hidden=true;pages=[];}
 function show(){if(!active()||section!=="paths"||!pages.length){clear();return}const visible=new Set(pages[page]||pages[0]);for(const n of previous)hide(n,!visible.has(n));pager.hidden=pages.length<2;prev.disabled=page===0;next.disabled=page+1>=pages.length;count.textContent=(page+1)+" / "+pages.length}
 // Keep as much artwork as possible: fixed short controls; use spare height for them if art is width-limited.
 function measure(){const view=window.visualViewport?.height??innerHeight,w=Math.max(80,inner.clientWidth);
  // The artwork keeps its whole 3:2 composition. A landscape player may scroll a little
  // to see the bottom edge and controls, instead of shrinking the painting into gutters.
  // The original full-screen dialogue still uses the compact bounded art size.
  const start=dialog?.open?inner.getBoundingClientRect().top:0;
  const available=Math.max(180,view-start-12);
  const art=Math.floor(Math.max(45,Math.min(w/1.5,dialog?.open?available*.76:view*1.18)));
  const control=Math.floor(w<=650?Math.max(180,Math.min(265,view*.27)):Math.max(145,Math.min(200,view*.22)));
  root.style.setProperty("--fit-art-h",art+"px");root.style.setProperty("--fit-art-w",Math.floor(art*1.5)+"px");root.style.setProperty("--fit-control-h",control+"px");
 }
 function reflow(){frame=0;if(!active()){clear();return;}take();measure();
  const description=q("painted-help").textContent.trim(),note=q("painted-note").textContent.trim();if(info.textContent!==description)info.textContent=description;info.hidden=section==="notes";if(feedback.textContent!==note)feedback.textContent=note;feedback.hidden=!note||section==="notes";
  if(section!=="paths"){clear();return}
  const nodes=all();if(nodes.length!==lastNodes.length||nodes.some((n,i)=>n!==lastNodes[i]))page=0;lastNodes=nodes;
  for(const n of nodes)hide(n,false);pager.hidden=false;
  const visible=nodes.filter(n=>!n.hidden&&getComputedStyle(n).display!=="none");if(!visible.length){clear();return}
  const cap=Math.max(40,foot.clientHeight);for(const n of visible)hide(n,true);pages=[];let group=[];
  for(const n of visible){hide(n,false);if(group.length&&foot.scrollHeight>cap+2){hide(n,true);pages.push(group);for(const old of group)hide(old,true);group=[];hide(n,false)}group.push(n)}
  if(group.length)pages.push(group);previous=visible;page=Math.min(page,Math.max(0,pages.length-1));show();
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(reflow)}
 function apply(jump=false){root.toggleAttribute("data-trail-fit",enabled());if(enabled())root.dataset.trailFit="yes";toggle.textContent=enabled()?"Standard view":"Fit trail";toggle.setAttribute("aria-pressed",String(enabled()));
  if(active()!==isLayout){isLayout=active();if(isLayout){tabs.hidden=pane.hidden=info.hidden=false;take();select("paths")}else restore()}
  if(jump&&enabled())window.scrollTo({top:0,behavior:"auto"});schedule()
 }
 new MutationObserver(schedule).observe(foot,{subtree:true,childList:true,attributes:true,attributeFilter:["hidden","open"]});
 new MutationObserver(changes=>{if(changes.some(c=>[...c.addedNodes].some(n=>n.nodeType===1&&n.matches(".trail-camera-controls,.painted-last")&&!moved.some(m=>m.n===n))))schedule()}).observe(side,{childList:true,subtree:true});
 new MutationObserver(()=>apply(true)).observe(root,{attributes:true,attributeFilter:["data-trail-entrance"]});
 new MutationObserver(()=>apply()).observe(inner,{childList:true});if(dialog)new MutationObserver(()=>apply()).observe(dialog,{attributes:true,attributeFilter:["open"]});
 new MutationObserver(schedule).observe(q("painted-help"),{childList:true,subtree:true,characterData:true});new MutationObserver(schedule).observe(q("painted-note"),{childList:true,subtree:true,characterData:true});
 const size=new ResizeObserver(schedule);size.observe(bar);size.observe(side);size.observe(q("painted-help"));size.observe(q("painted-note"));
 supported.addEventListener("change",()=>apply(true));window.addEventListener("resize",schedule);window.visualViewport?.addEventListener("resize",schedule);
 document.addEventListener("toggle",schedule,true);document.addEventListener("scenic-layout-change",schedule);window.addEventListener("scroll",schedule,{passive:true});apply(enabled());
}
document.addEventListener("DOMContentLoaded",mount,{once:true});
})();
