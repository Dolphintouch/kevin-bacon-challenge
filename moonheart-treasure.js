(() => {
"use strict";
const cards=[
 {name:"Aurora Compass",points:4,src:"moonheart-swag-compass.webp",text:"A brass compass with a sliver of blue-green enamel."},
 {name:"Amethyst Firefly Brooch",points:3,src:"moonheart-swag-firefly.webp",text:"A little silver firefly with a violet stone at its heart."},
 {name:"Moonheart Silver Leaf",points:3,src:"moonheart-swag-leaf.webp",text:"A slender silver gum leaf with moonlit veins."}
];
const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;};
const button=(label,fn,cls="quiet")=>{const b=node("button",label,cls);b.type="button";b.addEventListener("click",fn);return b;};
let active;
function open({opener,inventory,journalCount,claim}){
 if(active?.open)return;
 if(!document.querySelector("#moonheart-treasure-style")){
  const style=node("style");style.id="moonheart-treasure-style";style.textContent=`
.moonheart-treasure{width:min(52rem,calc(100% - 1rem));max-width:none;max-height:calc(100dvh - 1rem);box-sizing:border-box;overflow:auto;overscroll-behavior:contain;padding:clamp(.7rem,2vw,1.2rem);color:#f9edda;background:radial-gradient(ellipse at top,#343047,#171f32 75%);border:1px solid #c7a777;border-radius:1rem}
.moonheart-treasure::backdrop{background:#090d21d9;backdrop-filter:blur(3px)}
.moonheart-treasure h2,.moonheart-treasure h3{color:#ffdfa1;font-family:Georgia,serif;margin:0}
.moonheart-treasure .treasure-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.45rem}
.moonheart-treasure p{margin:.35rem 0;line-height:1.4}
.moonheart-treasure button{min-height:44px;touch-action:manipulation;cursor:pointer}
.moonheart-treasure button:focus-visible{outline:2px solid #ffebb6;outline-offset:2px}
.moonheart-treasure button:disabled{opacity:.65;cursor:default}
.moonheart-treasure .treasure-choice{background:#edd2a1;color:#25203b;border:1px solid #fbdcaf;border-radius:.55rem;padding:.36rem .65rem;font-weight:750}
.moonheart-treasure [hidden]{display:none!important}
.treasure-art{display:block;width:100%;height:auto;max-height:30dvh;object-fit:cover;object-position:50% 58%;border-radius:.7rem;border:1px solid #b4956fb0;margin:.6rem 0;box-sizing:border-box}
.treasure-locks{display:grid;gap:.5rem;grid-template-columns:1fr 1fr}
.treasure-lock,.treasure-journal{min-width:0;padding:.62rem;border:1px solid #af9cc67d;border-radius:.65rem;background:#1b263be0}
.treasure-journal{margin-top:.5rem}
.treasure-steps,.treasure-memory{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.32rem;margin:.45rem 0}
.treasure-steps button,.treasure-memory button{min-width:0;padding-inline:.24rem;overflow-wrap:anywhere}
.treasure-memory button{font-size:.87rem;min-height:46px}
.treasure-memory button[data-open="true"]{background:#36475b;color:#ffdf98}
.treasure-memory button[data-matched="true"]{background:#284842;color:#cfeccf;opacity:1}
.treasure-reward{display:grid;grid-template-columns:clamp(3.3rem,13vw,5.4rem) minmax(0,1fr);gap:.55rem;align-items:center;margin:.45rem 0 .25rem;color:#ffdf9e}
.treasure-reward img{width:100%;height:clamp(3.3rem,12vw,5.4rem);object-fit:contain;filter:drop-shadow(0 .35rem .2rem #080f19a0)}
.treasure-note{min-height:1.3em;color:#ccebd5;font-size:.91rem}
@media(max-width:550px){.treasure-locks{grid-template-columns:1fr}.treasure-art{max-height:24dvh}.treasure-journal{margin-top:.5rem}}
@media(prefers-reduced-motion:no-preference){.treasure-art[data-open="true"]{animation:treasure-glimpse .4s ease-out both}@keyframes treasure-glimpse{from{opacity:.65;filter:brightness(.85)}to{opacity:1;filter:none}}}
`;document.head.append(style);
 }
 const d=node("dialog",null,"moonheart-treasure");d.id="moonheart-treasure";active=d;
 const title=node("h2","The Moonheart Treasure Chest");title.id="moonheart-treasure-title";d.setAttribute("aria-labelledby",title.id);
 const close=button("Back to the grove",()=>d.close());close.autofocus=true;
 const head=node("div",null,"treasure-head");head.append(title,close);
 const intro=node("p","A small cedar chest lies beneath the roots. Each lock opens its own drawer. The treasures go into your swap pocket.");
 const art=node("img",null,"treasure-art");art.width=800;art.height=490;
 const locks=node("div",null,"treasure-locks");
 const last=node("section",null,"treasure-journal");
 const globalNote=node("p",null,"treasure-note");globalNote.setAttribute("role","status");
 let claimed=inventory(),solved=[claimed.includes(0),claimed.includes(1)],timer=0;
 function showArt(){
  const opened=solved.some(Boolean);
  art.dataset.open=String(opened);
  art.src=opened?"moonheart-treasure-open.webp":"moonheart-treasure-closed.webp";
  art.alt=opened?"An open cedar chest with velvet-lined drawers under the roots.":"A small closed cedar chest with brass clasps under the roots.";
 }
 function reward(container,i){
  const swag=cards[i],row=node("div",null,"treasure-reward");
  const im=node("img");im.src=swag.src;im.alt="";
  const words=node("div");words.append(node("strong",swag.name+" · "+swag.points+" points"),node("p",swag.text));
  row.append(im,words);container.append(row);
  if(claimed.includes(i)){container.append(node("p","✓ Already taken for swaps."));return;}
  const take=button("Take "+swag.name,()=>{
   const result=claim(i);
   globalNote.textContent=result.message;
   if(result.ok){
    claimed=inventory();take.disabled=true;take.textContent="✓ In your swap pocket";take.focus({preventScroll:true});
   }
  },"treasure-choice");container.append(take);
 }
 const first=node("section",null,"treasure-lock");
 first.append(node("h3","1. The dusk lock"));
 if(solved[0])reward(first,0);
 else{
  const step=node("p","Begin low: the creek runs under the bridge. Then look to the ferns along the path. Finish high with the moon.");
  const grid=node("div",null,"treasure-steps"),panel=node("div"),hint=node("p","Tap the three signs in order.","treasure-note");
  hint.setAttribute("role","status");
  const sequence=[],answer=["Creek","Ferns","Moon"];
  const opts=["Moon","Creek","Ferns"].map(label=>button(label,()=>{
   if(solved[0])return;
   if(label!==answer[sequence.length]){sequence.length=0;opts.forEach(b=>{b.disabled=false});hint.textContent="The clasp didn’t move. Start with what runs beneath the bridge.";return;}
   sequence.push(label);opts.find(b=>b.textContent===label).disabled=true;
   if(sequence.length!==3){hint.textContent=sequence.join(" → ")+" → …";return;}
   solved[0]=true;showArt();panel.replaceChildren();reward(panel,0);panel.querySelector("button")?.focus({preventScroll:true});globalNote.textContent="The dusk lock clicked open.";
  }));
  grid.append(...opts);panel.append(step,grid,hint);first.append(panel);
 }
 const second=node("section",null,"treasure-lock");
 second.append(node("h3","2. The firefly lock"));
 if(solved[1])reward(second,1);
 else{
  const panel=node("div"),grid=node("div",null,"treasure-memory");
  const hint=node("p","Match all three pairs to release the second clasp.","treasure-note");hint.setAttribute("role","status");
  const symbols=["Leaf","Star","Lantern","Star","Leaf","Lantern"];
  const icons={Leaf:"❧",Star:"✦",Lantern:"♢"},matched=new Set();
  let firstPick=-1,busy=false;
  function draw(){
   tiles.forEach((b,i)=>{
    const isMatched=matched.has(i),visible=isMatched||b.dataset.open==="true";
    b.textContent=visible?icons[symbols[i]]+" "+symbols[i]:"• "+(i+1);
    b.dataset.matched=String(isMatched);
    b.disabled=isMatched||busy||firstPick===i;
    b.setAttribute("aria-label","Tile "+(i+1)+(visible?": "+symbols[i]+(isMatched?" matched":""):""));
   });
  }
  function flip(i){
   if(solved[1]||busy||matched.has(i)||firstPick===i)return;
   tiles[i].dataset.open="true";
   if(firstPick===-1){firstPick=i;hint.textContent=symbols[i]+". Turn over another tile.";draw();tiles.find((b,j)=>j>i&&!b.disabled)?.focus({preventScroll:true});return;}
   const other=firstPick;firstPick=-1;
   if(symbols[i]===symbols[other]){
    matched.add(i);matched.add(other);
    if(matched.size===symbols.length){
     solved[1]=true;showArt();panel.replaceChildren();reward(panel,1);panel.querySelector("button")?.focus({preventScroll:true});globalNote.textContent="All three pairs match. The firefly lock is open.";return;
    }
    hint.textContent=(matched.size/2)+" of 3 pairs matched.";draw();tiles.find(b=>!b.disabled)?.focus({preventScroll:true});return;
   }
   busy=true;hint.textContent=symbols[other]+" and "+symbols[i]+" don’t match.";draw();
   timer=setTimeout(()=>{
    tiles[other].dataset.open=tiles[i].dataset.open="false";busy=false;draw();tiles[i].focus({preventScroll:true});
   },760);
  }
  const tiles=symbols.map((_,i)=>button("",()=>flip(i)));
  grid.append(...tiles);draw();panel.append(grid,hint);second.append(panel);
 }
 const {done,total}=journalCount();
 last.append(node("h3","Field journal bonus"));
 if(claimed.includes(2)||done===total)reward(last,2);
 else last.append(node("p",done+" of "+total+" Australian nature finds logged. Finish the journal to earn a "+cards[2].points+"-point "+cards[2].name+"."));
 locks.append(first,second);showArt();
 d.append(head,intro,art,locks,last,globalNote);document.body.append(d);
 d.addEventListener("close",()=>{clearTimeout(timer);d.remove();if(active===d)active=null;if(opener?.isConnected)opener.focus({preventScroll:true});},{once:true});
 d.showModal();
}
window.MoonheartTreasure=Object.freeze({items:()=>cards.map(x=>({...x,alt:x.name})),open});
})();
