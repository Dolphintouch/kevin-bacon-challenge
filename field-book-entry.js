/* Optional field notebooks: a simple direct link, no changes to trail saves or quests. */
(()=>{"use strict";
 if(window.top!==window.self||new URLSearchParams(location.search).has("book-chapter"))return;
 const page=location.pathname.split("/").at(-1),base=page==="mistwood-expedition.html"?"uk":page==="starlit-american-expedition.html"?"us":page==="little-wonders-expansion.html"?null:"au";
 const a=document.createElement("a");a.textContent="Field books";a.className="quiet field-book-entry";a.setAttribute("aria-label","Open herbal and crystal field books");a.style.cssText="display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:.4rem .7rem;border:1px solid #9bb8a9a0;border-radius:.55rem;text-decoration:none;color:inherit;background:#243b3b66;font-size:inherit;white-space:nowrap";
 function refresh(){let region=base||document.querySelector('#country button[aria-current="true"]')?.dataset.country||new URLSearchParams(location.search).get("trail");if(!["au","uk","us","de","nl","sc"].includes(region))region="de";const href="field-books.html?region="+region+"&book=herbs";if(a.getAttribute("href")!==href)a.href=href}
 const bar=document.querySelector(".trail-toolbar,#tools,#play>.tools")||document.querySelector("footer");if(!bar)return;bar.append(a);refresh();
 for(const [label,href] of [["My Study","study.html"],["Explorer’s Album","grand-explorer-album.html"]]){
  const link=a.cloneNode(false);link.removeAttribute("aria-label");link.textContent=label;link.href=href;bar.append(link)
 }
 if(!base){const country=document.querySelector("#country");if(country)new MutationObserver(refresh).observe(country,{subtree:true,attributes:true,attributeFilter:["aria-current"]});document.addEventListener("click",refresh,{passive:true})}
})();
