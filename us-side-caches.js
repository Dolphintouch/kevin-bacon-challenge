/* Optional, independent caches on the Starlit American Trail. */
(() => {
  "use strict";
  const caches = [
    {area:0,stop:5,x:56,y:69,label:"Search the willow roots",name:"The Willow-Root Tin",place:"Willow Inlet · Savannah River",hint:"Check the inland side of the exposed willow roots, just above the old waterline.",
      text:"A green metal tin is wedged above the high-water line. Its clip is cold to the touch, and there’s a tightly rolled log tucked inside.",
      reward:"Willow-leaf token",detail:"A green enamel leaf with a fine gold vein.",color:"#90cbb3",
      art:'<rect x="45" y="31" width="210" height="105" rx="22" fill="url(#bonusInk)" stroke="#adc8b7" stroke-width="3"/><path d="M45 63H255M62 70H237M64 124H234" fill="none" stroke="#d8ebd9" stroke-opacity=".5" stroke-width="2"/><rect x="134" y="51" width="32" height="32" rx="5" fill="#8b9e92" stroke="#d3dfd6"/><path d="M138 188q15-36 50-43-8 35-44 48zm-2 6 40-40" fill="currentColor" stroke="#eedca3" stroke-width="2"/>'},
    {area:1,stop:4,x:66,y:85,label:"Search beside the flat sandstone",name:"The Pine-Knot Cache",place:"Moonlit Sand Glade · Carolina Sandhills",hint:"At the edge of the path, look for a knot in the fallen branch touching the flat stone.",
      text:"Beside the flat sandstone, a knotted pine branch lifts away to reveal a little bronze cylinder. A narrow slip of paper is rolled inside.",
      reward:"Longleaf pinecone bead",detail:"A carved bead shaped like a tiny longleaf pine cone.",color:"#e0ae77",
      art:'<rect x="94" y="20" width="112" height="121" rx="34" fill="url(#bonusInk)" stroke="#e2b885" stroke-width="3"/><rect x="91" y="34" width="118" height="27" rx="10" fill="#b37b55" stroke="#efd5a1" stroke-width="2"/><path d="M105 41h90m-92 7h94m-85 33h76m-72 43h68" stroke="#f5cea7" stroke-opacity=".55" fill="none"/><path d="M151 148c-29 17-32 44 0 54 30-10 28-36 0-54z" fill="currentColor" stroke="#60472c" stroke-width="2"/><path d="m141 158 10 8 10-8m-22 13 12 8 12-8m-16 15 4 6 5-6" stroke="#704c32" stroke-width="2" fill="none"/>'},
    {area:2,stop:4,x:62,y:69,label:"Search under the driftwood",name:"The Moonpool Driftwood Cache",place:"Moonpool Inlet · James River",hint:"Stay on the shore and check the dry underside of the driftwood shelf.",
      text:"A driftwood shelf hides a tarnished blue waterproof capsule. Under its screw cap are a little log and a polished river keepsake.",
      reward:"Blue mussel-shell charm",detail:"A pearly blue replica, so the real shells stay by the water.",color:"#9ebfe7",
      art:'<rect x="69" y="47" width="162" height="83" rx="40" fill="url(#bonusInk)" stroke="#bdd3f3" stroke-width="3"/><path d="M102 46v84m9-83v82m-33-60h20m-26 11h25m-26 11h25m-20 11h20" fill="none" stroke="#c9dcf4" stroke-opacity=".7" stroke-width="2"/><path d="M140 194c-21-1-32-16-15-34 7-8 29-12 49-14-6 23-20 48-34 48z" fill="currentColor" stroke="#eff4fc" stroke-width="2"/><path d="M132 181q22-14 34-27m-21 32 22-27" fill="none" stroke="#5b78a3" stroke-width="2"/>'}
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
.us-side-cache::backdrop{background:#080d1bd9}.us-side-cache h2{color:#ffe2a8;margin:.2rem 0}.us-side-cache .us-side-title{display:flex;align-items:start;gap:.6rem;justify-content:space-between}.us-side-cache p{line-height:1.55}.us-side-cache .us-side-where{font-size:.84rem;color:#c8dbed}.us-side-cache svg{display:block;height:clamp(7.75rem,25vh,12rem);width:100%;margin:.45rem auto;border-radius:.7rem;background:radial-gradient(ellipse,#4a5d67,#1a2437 70%)}.us-side-cache button{min-height:44px}.us-side-cache button.us-side-action{background:#f4dba6;color:#231d25;font-weight:700}.us-side-cache .us-side-log{background:#f5e5be;color:#433324;border:1px solid #ac8d60;border-radius:.35rem;padding:.55rem .75rem;box-shadow:inset 0 0 1rem #99745230}.us-side-cache .us-side-log p{margin:.2rem 0}.us-side-cache output{display:block;margin:.7rem 0;color:#b3e5cd}.us-side-cache .us-side-reward{border-left:2px solid #e8ca96;padding:.2rem .7rem;margin:.6rem 0}.us-side-cache .us-side-reward p{margin:.2rem 0}.hotspot.us-side-pin{background:#182733;color:#ffe8ad;border-color:#e3c987}
`;
    document.head.append(skin);
    function art(c){
      const el=node("div");el.innerHTML='<svg viewBox="0 0 300 214" aria-hidden="true" style="color:'+c.color+'"><defs><linearGradient id="bonusInk" x2=".9" y2="1"><stop stop-color="'+c.color+'"/><stop offset="1" stop-color="#1b252d"/></linearGradient></defs><ellipse cx="150" cy="142" rx="111" ry="12" fill="#0e1420" opacity=".62"/>'+c.art.split(c.area===0?'<path d="M138 188':c.area===1?'<path d="M151 148':'<path d="M140 194')[0]+(opened?c.art.slice(c.art.indexOf(c.area===0?'<path d="M138 188':c.area===1?'<path d="M151 148':'<path d="M140 194')):"")+'</svg>';
      return el;
    }
    function draw(focus=false){
      const c=subject;if(!c)return;const found=records[c.area];
      const title=node("h2",c.name);title.id="usSideCacheTitle";
      const head=node("div","","us-side-title"),close=button("Back to the trail",()=>dialog.close());head.append(title,close);
      const children=[head,node("p",c.place+" · Optional cache","us-side-where"),art(c),node("p",c.text)];
      if(!opened){
        const details=node("details");details.append(node("summary","Cache hint"),node("p",c.hint));children.push(details);
        const action=button("Open the cache",()=>{opened=true;draw(true)});action.className="us-side-action";children.push(action);
      } else {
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
    function open(c){if(!active(c.area,c.stop))return;subject=c;opened=!!records[c.area];draw();if(!dialog.open)dialog.showModal();dialog.querySelector(".us-side-action, [role=status]")?.focus({preventScroll:true})}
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
