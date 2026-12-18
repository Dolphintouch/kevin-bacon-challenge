/* Optional, independent caches on the Starlit American Trail. */
(() => {
  "use strict";
  const caches = [
    {area:0,artKey:"willow",closedAlt:"A closed green metal tin tucked among willow roots above the inlet.",openAlt:"The open green tin holds a rolled paper log and a green willow-leaf token.",stop:5,x:56,y:69,label:"Search the willow roots",name:"The Willow-Root Tin",place:"Willow Inlet · Savannah River",hint:"Check the inland side of the exposed willow roots, just above the old waterline.",
      text:"A green metal tin is wedged above the high-water line. Its clip is cold to the touch, and there’s a tightly rolled log tucked inside.",
      reward:"Willow-leaf token",detail:"A green enamel leaf with a fine gold vein."},
    {area:1,artKey:"pine",closedAlt:"A closed bronze capsule sits inside a hollow pine knot beside a flat stone.",openAlt:"The bronze cap lies beside the opened cylinder, its rolled paper log and a pinecone bead.",stop:4,x:66,y:85,label:"Search beside the flat sandstone",name:"The Pine-Knot Cache",place:"Moonlit Sand Glade · Carolina Sandhills",hint:"At the edge of the path, look for a knot in the fallen branch touching the flat stone.",
      text:"Beside the flat sandstone, a knotted pine branch lifts away to reveal a little bronze cylinder. A narrow slip of paper is rolled inside.",
      reward:"Longleaf pinecone bead",detail:"A carved bead shaped like a tiny longleaf pine cone."},
    {area:2,artKey:"driftwood",closedAlt:"A closed blue waterproof capsule is tucked under river driftwood.",openAlt:"The open blue capsule, a short paper log, and a pale shell charm rest on the driftwood.",stop:4,x:62,y:69,label:"Search under the driftwood",name:"The Moonpool Driftwood Cache",place:"Moonpool Inlet · James River",hint:"Stay on the shore and check the dry underside of the driftwood shelf.",
      text:"A driftwood shelf hides a tarnished blue waterproof capsule. Under its screw cap are a little log and a polished river keepsake.",
      reward:"Blue mussel-shell charm",detail:"A pearly blue replica, so the real shells stay by the water."}
  ];
  function node(tag,text,cls){const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;return el}
  function button(text,fn){const el=node("button",text);el.type="button";el.addEventListener("click",fn);return el}
  window.USSideCaches=({slot,player,refresh,active})=>{
    const key=slot+":side-cache-log-v1";
    let records={};
    try{const data=JSON.parse(localStorage.getItem(key));if(data&&typeof data==="object"&&!Array.isArray(data))records=data}catch{}
    let subject=null,opened=false;
    const dialog=node("dialog","","us-side-cache");dialog.id="usSideCache";dialog.setAttribute("aria-labelledby","usSideCacheTitle");
    document.body.append(dialog);
    dialog.addEventListener("close",()=>{if(subject)document.querySelector("#spots .us-side-pin")?.focus({preventScroll:true})});
    const skin=node("style");skin.textContent=`
.us-side-cache{width:min(35rem,calc(100vw - 1.5rem));max-height:calc(100dvh - 1.5rem);box-sizing:border-box;overflow:auto;padding:clamp(.9rem,4vw,1.6rem);background:#171f33;color:#fcf2da;border:1px solid #b49265;border-radius:1rem;box-shadow:0 1.2rem 4rem #080b15}
.us-side-cache::backdrop{background:#080d1bd9}.us-side-cache h2{color:#ffe2a8;margin:.2rem 0}.us-side-cache .us-side-title{display:flex;align-items:start;gap:.6rem;justify-content:space-between}.us-side-cache p{line-height:1.55}.us-side-cache .us-side-where{font-size:.84rem;color:#c8dbed}.us-side-cache .us-side-closeup{margin:.55rem auto .7rem}.us-side-closeup img{width:100%;max-height:43dvh;aspect-ratio:3/2;object-fit:contain;display:block;border-radius:.7rem;background:#111927;box-shadow:0 .35rem 1rem #080b1599}.us-side-closeup figcaption{font-size:.8rem;margin:.35rem 0 0;color:#c8dbed}.us-side-cache button{min-height:44px}.us-side-cache button.us-side-action{background:#f4dba6;color:#231d25;font-weight:700}.us-side-cache .us-side-log{background:#f5e5be;color:#433324;border:1px solid #ac8d60;border-radius:.35rem;padding:.55rem .75rem;box-shadow:inset 0 0 1rem #99745230}.us-side-cache .us-side-log p{margin:.2rem 0}.us-side-cache output{display:block;margin:.7rem 0;color:#b3e5cd}.us-side-cache .us-side-reward{border-left:2px solid #e8ca96;padding:.2rem .7rem;margin:.6rem 0}.us-side-cache .us-side-reward p{margin:.2rem 0}.hotspot.us-side-pin{background:#182733;color:#ffe8ad;border-color:#e3c987}
`;
    document.head.append(skin);
    function art(c){
      const fig=node("figure","","us-side-closeup"), img=node("img");
      img.src="us-cache-"+c.artKey+(opened?"-open":"-closed")+".webp";img.alt=opened?c.openAlt:c.closedAlt;
      fig.append(img,node("figcaption",opened?"Inside the cache":"A closer look at the closed cache"));return fig;
    }
    function draw(focus=false){
      const c=subject;if(!c)return;const found=records[c.area];
      const title=node("h2",c.name);title.id="usSideCacheTitle";
      const head=node("div","","us-side-title"),close=button("Back to the trail",()=>dialog.close());head.append(title,close);
      const children=[head,node("p",c.place+" · Optional cache","us-side-where"),art(c)];
      if(!opened){
        const details=node("details");details.append(node("summary","Cache hint"),node("p",c.hint));
        const action=button("Open the cache",()=>{opened=true;draw(true)});action.className="us-side-action";children.push(action,details);
      } else {
        children.push(node("p",c.text));
        const prize=node("div","","us-side-reward");prize.append(node("strong",c.reward),node("p",c.detail));children.push(prize);
        const paper=node("div","","us-side-log");paper.append(node("strong","Cache log sheet"),node("p",(found?found.name:player||"Explorer")+" · "+new Intl.DateTimeFormat(undefined,{dateStyle:"medium"}).format(found?new Date(found.date):new Date())));children.push(paper);
        if(found){
          const log=node("output","✓ Log signed by "+found.name+". "+c.reward+" saved in your fieldbook.");log.tabIndex=-1;log.setAttribute("role","status");children.push(log);
        } else {
          const action=button("Sign log & keep the "+c.reward.toLowerCase(),()=>{
            if(!active(c.area,c.stop)||records[c.area])return;
            records[c.area]={name:player||"Explorer",date:new Date().toISOString()};
            try{localStorage.setItem(key,JSON.stringify(records))}catch{}
            refresh();draw(true);
          });action.className="us-side-action";children.push(action);
        }
      }
      dialog.replaceChildren(...children);
      if(focus)(dialog.querySelector(".us-side-action, output")||close).focus({preventScroll:true});
    }
    function open(c){if(!active(c.area,c.stop))return;subject=c;opened=false;draw();if(!dialog.open)dialog.showModal();dialog.querySelector(".us-side-action, [role=status]")?.focus({preventScroll:true})}
    return {
      forStop(area,stop){const c=caches.find(v=>v.area===area&&v.stop===stop);if(!c)return null;const found=!!records[area];return {label:found?"Revisit "+c.name:c.label,icon:found?"✓":"⌕",x:c.x,y:c.y,run:()=>open(c)}},
      close(){if(dialog.open)dialog.close()},
      paintBook(target){
        const section=node("section");const total=caches.filter(c=>records[c.area]).length;
        section.append(node("h3","Optional cache log · "+total+" / "+caches.length));
        const list=node("ul");
        for(const c of caches)list.append(node("li",records[c.area]?c.name+" · Signed by "+records[c.area].name+" · "+c.reward:c.place.split(" · ")[1]+" · One extra hide to find off the main trail"));
        section.append(list);target.append(section);
      }
    };
  };
})();
