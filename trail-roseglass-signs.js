(()=>{"use strict";
const trailUrl=r=>"mythical-places.html?region="+encodeURIComponent(r)+"&v=six-roseglass-1";
const names={au:"Australia",uk:"England",de:"Germany",us:"United States",nl:"Netherlands",sc:"Scotland"};
const signArt="roseglass-signpost.webp";
const label="Roseglass Trail · Discover the legends of this land";
function icon(){const img=document.createElement("img");img.src=signArt;img.alt="";img.decoding="async";return img;}
function button(r){const b=document.createElement("button");b.type="button";b.className="roseglass-map-link";b.dataset.roseglassRegion=r;b.append(icon(),document.createTextNode("Roseglass Trail · "+names[r]));b.title=label;b.onclick=()=>location.assign(trailUrl(r));return b;}
function map(container,r,allowed=true){if(!container||!allowed||container.querySelector('[data-roseglass-region="'+r+'"]'))return;container.append(button(r));}
function mark(container,r,x,y){if(!container)return;const b=document.createElement("button");b.type="button";b.className="roseglass-scene-sign";b.title=label;b.setAttribute("aria-label",label);b.style.setProperty("--rose-x",x+"%");b.style.setProperty("--rose-y",y+"%");b.append(icon());b.onclick=()=>location.assign(trailUrl(r));container.append(b);}
function atlas(){const routes=document.querySelectorAll(".trail-list .route");if(routes.length!==6)return;const list=["au","uk","de","us","nl","sc"];routes.forEach((card,i)=>{const hint=card.querySelector(".atlas-invitation");if(!hint||card.querySelector(".roseglass-atlas-label"))return;const rose=document.createElement("span");rose.className="roseglass-atlas-label";rose.textContent="✿ Roseglass Trail · folklore";hint.after(rose);});
 document.querySelectorAll("a.pin").forEach(pin=>{if(pin.classList.contains("cluster")||pin.querySelector(".roseglass-pin-bloom"))return;const n=document.createElement("span");n.className="roseglass-pin-bloom";n.textContent="✿";n.setAttribute("aria-hidden","true");pin.append(n);pin.title=(pin.title||pin.getAttribute("aria-label")||"Local map")+" · Roseglass folklore trail";});
}
window.TrailRoseglassSigns={map,mark,button,trailUrl,label,atlas};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",atlas,{once:true});else atlas();
})();