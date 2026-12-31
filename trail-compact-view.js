/* Tablet-first scene layout. Original controls are moved, not cloned; saves and gameplay never change. */
(()=>{
"use strict";
const q=id=>document.getElementById(id);
// Read the existing gameplay labels, never the player's identity or saved records.
// This concise reminder is visible with Paths, not tucked away in Notes.
function goalLine(natureText,clueText,europe){
 const a=String(natureText||""),b=String(clueText||"");
 if(europe){
  if(/Cache logged/.test(a))return "✓ Cache logged · Explore at your pace";
  const f=a.match(/(\d+)\s*\/\s*(\d+) required nature finds/),c=a.match(/(\d+)\s*\/\s*(\d+) clues/);
  if(f&&c){if(f[1]===f[2]&&c[1]===c[2])return "✓ Finds and clues ready · Search for the cache";return "Nature "+f[1]+"/"+f[2]+" · Clues "+c[1]+"/"+c[2];}
  return "";
 }
 if(/^Level complete/.test(a)||/collected/.test(b))return "✓ Cache logged · Explore at your pace";
 if(/Sign the logbook/.test(b))return "✓ Cache open · Sign the logbook";
 const f=a.match(/(\d+)\s*\/\s*(\d+) required/),c=b.match(/(\d+)\s*\/\s*(\d+) clues/);
 const all=/All 3 clues found/.test(b);
 if(f&&(c||all)){const v=all?"3":c[1];return f[1]===f[2]&&v==="3"?"✓ Finds and clues ready · Search for the cache":"Nature "+f[1]+"/"+f[2]+" · Clues "+v+"/3";}
 return "";
}
function mount(){
 const regional=!!q("level"),level=regional?q("level"):q("play"),stage=q("scene"),toolbar=regional?q("tools"):level?.querySelector(".tools"),root=document.documentElement;
 if(!level||!stage||!toolbar||root.dataset.trailReadingFrame||new URLSearchParams(location.search).has("book-chapter"))return;
 const title=regional?level.querySelector(":scope > .row"):q("sceneName"),actions=q(regional?"markers":"actions"),navMedia=matchMedia("(min-width:620px) and (orientation:landscape), (min-width:320px) and (orientation:portrait)");
 const btn=(s,fn)=>{let b=document.createElement("button");b.type="button";b.textContent=s;b.onclick=fn;return b};
 let preference=null,active=false,section="paths",page=0,groups={},moves=[],frame=0,lastSignature="";
 try{const p=sessionStorage.getItem("trail-regional-fit");if(p==="yes"||p==="no")preference=p}catch{}
 const toggle=btn("Fit trail",()=>setChoice(!active));toggle.id="compact-trail-toggle";toolbar.append(toggle);
 const side=document.createElement("aside");side.id="compact-trail-side";side.setAttribute("aria-label","Trail controls");
 const tabs=document.createElement("nav");tabs.className="compact-tabs";tabs.setAttribute("aria-label","Trail control panels");
 const body=document.createElement("div");body.id="compact-pane";const foot=document.createElement("nav");foot.className="compact-page-nav";foot.setAttribute("aria-label","More paths and actions");
 const count=document.createElement("output");count.setAttribute("aria-live","polite");
 const prev=btn("‹ Earlier",()=>{page--;reflow()}),next=btn("More ›",()=>{page++;reflow()});foot.append(prev,count,next);
 const paths=btn("Paths",()=>select("paths")),notes=btn("Notes",()=>select("notes")),gear=btn("Tools",()=>select("tools"));tabs.append(paths,notes,gear);
 const goal=document.createElement("p");goal.className="compact-goal";goal.setAttribute("aria-live","polite");goal.hidden=true;const feedback=document.createElement("p");feedback.className="compact-feedback";feedback.setAttribute("aria-live","polite");feedback.hidden=true;side.append(tabs,goal,body,foot,feedback);side.hidden=true;stage.after(side);
 for(const name of ["paths","notes","tools"]){const n=document.createElement("div");n.className="compact-group";n.dataset.section=name;body.append(n);groups[name]=n;}
 const info=regional?["#intro",".trail-goal-block",".trail-scene-controls-label",".regional-direction-key","#fallsCaption","#fallsClue","#natureHints","#readout"]:["#caption","#progress","#status",".legend"];
 const getInfo=()=>info.map(sel=>level.querySelector(sel)).filter(Boolean).map(n=>n.id==="readout"?n.parentElement:n);
 const getTools=()=>[...level.querySelectorAll(".trail-camera-controls,.camera-controls,.regional-foot")].filter(n=>!n.closest("dialog"));
 function move(n,group){if(!n||n.parentElement===groups[group]||moves.some(m=>m.n===n))return;const placeholder=document.createComment("compact-original");n.before(placeholder);moves.push({n,placeholder});groups[group].append(n)}
 function take(){move(actions,"paths");for(const n of getInfo())move(n,"notes");for(const n of getTools())move(n,"tools")}
 function restore(){for(const {n,placeholder} of moves){if(placeholder.parentNode)placeholder.replaceWith(n)}moves=[];for(const n of actions.children)n.removeAttribute("data-compact-away");side.hidden=true;root.removeAttribute("data-compact-region");root.style.removeProperty("--compact-trail-h");root.style.removeProperty("--compact-control-h");stage.style.removeProperty("--compact-scene-w")}
 function select(s){section=s;page=0;for(const [name,b] of [["paths",paths],["notes",notes],["tools",gear]]){b.setAttribute("aria-pressed",String(name===s));groups[name].hidden=name!==s;}schedule()}
 function setChoice(yes){preference=yes?"yes":"no";try{sessionStorage.setItem("trail-regional-fit",preference)}catch{};apply(true)}
 function apply(jump=false){
  const want=!level.hidden&&(preference===null?navMedia.matches:preference==="yes");
  toggle.hidden=level.hidden;toggle.setAttribute("aria-pressed",String(want));toggle.textContent=want?"Standard view":"Fit trail";
  if(active!==want){active=want;if(active){root.dataset.compactRegion=regional?"regional":"europe";side.hidden=false;take();select("paths");if(jump)window.scrollTo({top:0,behavior:"auto"})}else restore()}
  if(active)schedule();
 }
 function measure(){
  const h=window.visualViewport?.height||innerHeight;
  // The whole image is above the controls, bounded by its actual authored aspect ratio.
  const ar=getComputedStyle(stage).aspectRatio.split("/").map(Number);
  const ratio=ar.length===2&&ar.every(Number.isFinite)&&ar[1]>0?ar[0]/ar[1]:1.5;
  const w=Math.max(80,level.clientWidth-10);
  // Scenery, not tool rows, determines the size. Use the available width and preserve
  // original proportions. Normal page scrolling exposes the lower edge if needed.
  const art=Math.floor(Math.max(45,Math.min(w/ratio,h*1.18))),controls=Math.floor(w<=650?Math.max(180,Math.min(265,h*.27)):Math.max(145,Math.min(200,h*.22)));
  root.style.setProperty("--compact-trail-h",art+"px");root.style.setProperty("--compact-control-h",controls+"px");
  stage.style.setProperty("--compact-scene-w",Math.floor(art*ratio)+"px");
 }
 function reflow(){frame=0;if(!active)return;measure();
  const line=regional?goalLine(q("trailNatureGoal")?.textContent,q("lockTitle")?.textContent,false):goalLine(q("progress")?.textContent,"",true);
  if(goal.textContent!==line)goal.textContent=line;
  if(goal.hidden===Boolean(line))goal.hidden=!line;
  const message=(regional?q("fallsClue"):q("status"));const copy=message&&!message.hidden?message.textContent.trim():"";if(feedback.textContent!==copy)feedback.textContent=copy;feedback.hidden=!copy||section==="notes";
  const all=[...actions.children];for(const n of all)n.removeAttribute("data-compact-away");
  if(section!=="paths"){foot.hidden=true;return}
  const valid=all.filter(n=>!n.hidden&&getComputedStyle(n).display!=="none");
  const signature=valid.map(x=>x.textContent).join("|");if(signature!==lastSignature){page=0;lastSignature=signature;}
  if(!valid.length){foot.hidden=true;return}
  foot.hidden=false;const capacity=Math.max(45,body.clientHeight),pages=[];let part=[];
  for(const n of valid)n.setAttribute("data-compact-away","");
  for(const n of valid){
   n.removeAttribute("data-compact-away");
   if(part.length&&body.scrollHeight>capacity+2){n.setAttribute("data-compact-away","");pages.push(part);for(const p of part)p.setAttribute("data-compact-away","");part=[];n.removeAttribute("data-compact-away");}
   part.push(n);
  }
  if(part.length)pages.push(part);page=Math.max(0,Math.min(page,pages.length-1));const shown=new Set(pages[page]);for(const n of valid)n.toggleAttribute("data-compact-away",!shown.has(n));foot.hidden=pages.length<=1;prev.disabled=page===0;next.disabled=page===pages.length-1;count.textContent=(page+1)+" / "+pages.length;
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(reflow)}
 function onChanges(changes){if(!active)return;let needed=false;for(const c of changes){if(c.target===level&&c.type==="childList"){take();needed=true;continue}if(c.target===actions||actions.contains(c.target)||(!side.contains(c.target)&&c.target!==level)||groups.notes.contains(c.target))needed=true;}if(needed)schedule()}
 new MutationObserver(()=>apply(true)).observe(level,{attributes:true,attributeFilter:["hidden"]});
 new MutationObserver(onChanges).observe(level,{subtree:true,childList:true,attributes:true,attributeFilter:["hidden","open"]});
 const size=new ResizeObserver(()=>schedule());size.observe(toolbar);size.observe(title);
 navMedia.addEventListener("change",()=>apply(true));window.visualViewport?.addEventListener("resize",schedule);window.addEventListener("resize",schedule);document.addEventListener("toggle",schedule,true);document.addEventListener("scenic-layout-change",schedule);
 // Existing full-view controls now select the same accessible layout.
 const expand=q("regionalExpand"),mobile=q("regionalMobileExpand");
 if(expand)expand.onclick=()=>setChoice(!active);if(mobile)mobile.onclick=()=>{if(q("regionalMoreToggle")?.getAttribute("aria-expanded")==="true")q("regionalMoreToggle").click();setChoice(!active)};
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&active&&!document.querySelector("dialog[open]"))setChoice(false)});
 window.TrailCompactView={refresh:()=>apply(false)};apply(true);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();
