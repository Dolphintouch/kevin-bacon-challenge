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
function open({opener,mode,inventory,locks,unlock,journalCount,claim}){
 if(active?.open)return;
 if(!document.querySelector("#moonheart-treasure-style")){
  const style=node("style");style.id="moonheart-treasure-style";style.textContent=`
.moonheart-treasure{width:min(52rem,calc(100% - 1rem));max-width:none;max-height:calc(100dvh - 1rem);box-sizing:border-box;overflow:auto;overscroll-behavior:contain;padding:clamp(.7rem,2vw,1.2rem);color:#f9edda;background:radial-gradient(ellipse at top,#343047,#171f32 75%);border:1px solid #c7a777;border-radius:1rem}
.moonheart-treasure::backdrop{background:#090d21d9;backdrop-filter:blur(3px)}
.moonheart-treasure h2,.moonheart-treasure h3{color:#ffdfa1;font-family:Georgia,serif;margin:0}
.moonheart-treasure .treasure-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.45rem}
.moonheart-treasure .treasure-head-actions{display:flex;flex-wrap:wrap;gap:.45rem;align-items:center}
.moonheart-treasure p{margin:.35rem 0;line-height:1.4}
.moonheart-treasure button{min-height:44px;touch-action:manipulation;cursor:pointer}
.moonheart-treasure button:focus-visible{outline:2px solid #ffebb6;outline-offset:2px}
.moonheart-treasure button:disabled{opacity:.65;cursor:default}
.moonheart-treasure .treasure-choice{background:#edd2a1;color:#25203b;border:1px solid #fbdcaf;border-radius:.55rem;padding:.36rem .65rem;font-weight:750}
.moonheart-treasure [hidden]{display:none!important}

.treasure-stump{padding:.65rem;border:1px solid #d9ad7e90;border-radius:.74rem;background:#31292d url("moonlight-backpack-stump.webp") center 66%/cover}
.treasure-stump-inner{padding:.55rem;background:#111522dd;border-radius:.6rem}
.stump-jig-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:.65rem}
.stump-jig-part h4{margin:.35rem 0;color:#ffe5b7}
.stump-jig-board,.stump-jig-tray{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.2rem}
.stump-jig-board{padding:.36rem;background:#94674899;border:1px solid #cd9f6a;border-radius:.45rem}
.stump-jig-board button,.stump-jig-tray button{display:grid;align-items:end;justify-items:end;font:inherit;min-height:44px;aspect-ratio:3/2;min-width:0;border:1px solid #d9c0939c;border-radius:.28rem;padding:.12rem;background-size:300% 300%;background-repeat:no-repeat;background-color:#292038;color:#fae4bc}
.stump-jig-board button:disabled,.stump-jig-tray button:disabled{opacity:1}
.stump-jig-tray button[data-used="true"]{opacity:.48}
.stump-jig-tray button[aria-pressed="true"]{outline:3px solid #f7e6ac;outline-offset:0}
.stump-jig-number{padding:.04rem .24rem;border-radius:.25rem;background:#10182ce8;color:#fff4d0;font:700 .75rem system-ui}
.stump-jig-reference img{display:block;margin:.35rem 0;width:min(100%,18rem);border-radius:.3rem}
.stump-jig-actions{display:flex;flex-wrap:wrap;gap:.35rem;margin:.44rem 0}
@media(max-width:480px){.stump-jig-layout{grid-template-columns:1fr}}

.stump-compass{display:grid;grid-template-columns:minmax(5.4rem,7rem) minmax(0,1fr);gap:.65rem;align-items:center}
.stump-compass-face{position:relative;width:100%;aspect-ratio:1;border:2px solid #d3ad64;border-radius:50%;background:radial-gradient(circle at 35% 28%,#f6dba8,#946741);color:#281d1b;font:750 .78rem Georgia,serif;box-shadow:inset 0 0 0 5px #57371666,0 3px 9px #050c16a0}
.stump-compass-face span{position:absolute}
.stump-compass-face .north{left:50%;top:5%;transform:translateX(-50%)}
.stump-compass-face .east{right:6%;top:50%;transform:translateY(-50%)}
.stump-compass-face .south{left:50%;bottom:5%;transform:translateX(-50%)}
.stump-compass-face .west{left:6%;top:50%;transform:translateY(-50%)}
.stump-compass-face .needle{inset:17% 43%;background:linear-gradient(#a43335 0 50%,#244959 50% 100%);clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);transform:rotate(var(--bearing,0deg));transition:transform .2s ease}
.stump-compass-actions{display:flex;flex-wrap:wrap;gap:.35rem}
@media(prefers-reduced-motion:reduce){.stump-compass-face .needle{transition:none}}
.treasure-worktop{position:relative;isolation:isolate;overflow:hidden;border-radius:.7rem;border:1px solid #b4956fb0;margin:.6rem 0;background:#31292d}
.treasure-worktop .treasure-art{border:0;margin:0;max-height:30dvh;width:100%;display:block;object-fit:cover;object-position:50% 58%}
.treasure-worktop-objects{position:absolute;inset:0;pointer-events:none}
.treasure-worktop-compass{position:absolute;left:31%;top:65%;width:min(15%,18dvh,145px);min-width:40px;transform:translate(-50%,-50%) rotate(-8deg);filter:drop-shadow(1px 6px 4px #3120179c)}
.treasure-worktop-compass img{display:block;width:100%;height:auto;object-fit:contain}
.treasure-worktop-compass .stump-compass-face{font-size:clamp(.58rem,1.35vw,.9rem);transform:perspective(350px) rotateX(24deg);box-shadow:inset 0 0 0 4px #57371666,0 4px 1px #8d6336,0 9px 7px #31201785}
.treasure-worktop-puzzle{position:absolute;left:67%;top:64%;width:min(36%,27dvh);aspect-ratio:3/2;transform:translate(-50%,-50%) perspective(500px) rotateX(21deg) rotate(-5deg);border-radius:2%;box-shadow:0 7px 8px #412d2290}
.treasure-worktop-puzzle.complete{border:clamp(2px,.5vw,6px) solid #98704b;background:#8f6d4b;box-sizing:border-box;overflow:hidden}
.treasure-worktop-puzzle.complete img{display:block;width:100%;height:100%;object-fit:cover}
.treasure-worktop-puzzle.complete:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent calc(33.333% - .5px),#312c3677 33.333%,transparent calc(33.333% + .55px),transparent calc(66.666% - .5px),#312c3677 66.666%,transparent calc(66.666% + .55px)),linear-gradient(0deg,transparent calc(33.333% - .5px),#312c3677 33.333%,transparent calc(33.333% + .55px),transparent calc(66.666% - .5px),#312c3677 66.666%,transparent calc(66.666% + .55px));pointer-events:none}
.treasure-worktop-puzzle.loose{box-shadow:none}
.treasure-worktop-puzzle.loose span{position:absolute;width:27%;height:29%;border:1px solid #4933268f;border-radius:5%;background-image:url("moonlight-painted-moonheart.webp");background-size:300% 300%;box-shadow:0 2px 0 #8b6545,0 5px 4px #39281e78}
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
@media(max-width:550px){.treasure-locks{grid-template-columns:1fr}.treasure-art,.treasure-worktop .treasure-art{max-height:24dvh}.treasure-journal{margin-top:.5rem}}
@media(prefers-reduced-motion:no-preference){.treasure-art[data-open="true"]{animation:treasure-glimpse .4s ease-out both}@keyframes treasure-glimpse{from{opacity:.65;filter:brightness(.85)}to{opacity:1;filter:none}}}
`;document.head.append(style);
 }
 const d=node("dialog",null,"moonheart-treasure");d.id="moonheart-treasure";active=d;
 const stumpMode=mode==="stump";
 const title=node("h2",stumpMode?"The Hollow Puzzle Stump":"The Moonheart Treasure Chest");title.id="moonheart-treasure-title";d.setAttribute("aria-labelledby",title.id);
 const close=button("Back to the grove",()=>d.close());close.autofocus=true;
 const head=node("div",null,"treasure-head"),headActions=node("div",null,"treasure-head-actions");
 const chestLink=button("Open the treasure chest",()=>{
  d.close();
  open({opener,mode:"chest",inventory,locks,unlock,journalCount,claim});
 },"treasure-choice");
 chestLink.hidden=!stumpMode||!locks().length;
 headActions.append(chestLink,close);head.append(title,headActions);
 const intro=node("p",stumpMode?"A strip of old bark covers a hollow in the stump. The flat top is clear enough to work on.":"A small cedar chest lies beneath the roots. The clues to its two locks are hidden in the hollow stump across the grove.");
 const art=node("img",null,"treasure-art");art.width=800;art.height=490;
 const body=node("div"),last=node("section",null,"treasure-journal");
 const worktop=node("div",null,"treasure-worktop"),objects=node("div",null,"treasure-worktop-objects");
 objects.setAttribute("aria-hidden","true");worktop.append(art,objects);let searched=false,previewBearing=0,previewCompass=null;
 function compassFace(){
  const face=node("div",null,"stump-compass-face");face.setAttribute("aria-hidden","true");
  face.append(node("span","N","north"),node("span","E","east"),node("span","S","south"),node("span","W","west"),node("span",null,"needle"));return face;
 }
 function drawWorktop(){
  if(!stumpMode||!searched)return;const solved=locks();
  objects.replaceChildren();const c=node("div",null,"treasure-worktop-compass");
  if(solved.includes(0)){
   const im=node("img");im.src="moonheart-stump-brass-compass.webp";im.alt="";im.addEventListener("error",()=>{const f=compassFace();f.style.setProperty("--bearing","45deg");c.replaceChildren(f)},{once:true});c.append(im);previewCompass=null;
  }else{previewCompass=compassFace();previewCompass.style.setProperty("--bearing",previewBearing+"deg");c.append(previewCompass);}
  const p=node("div",null,"treasure-worktop-puzzle "+(solved.includes(1)?"complete":"loose"));
  if(solved.includes(1)){const pic=node("img");pic.src="moonlight-painted-moonheart.webp";pic.alt="";p.append(pic)}
  else{const order=[4,0,6,2,8,1,5,3,7],scatter=[[2,9,-8],[35,1,8],[70,9,-4],[9,39,7],[38,45,-7],[68,41,9],[1,73,-5],[34,73,4],[71,72,-6]];order.forEach((n,i)=>{const [x,y,a]=scatter[i],tile=node("span");tile.style.cssText="left:"+x+"%;top:"+y+"%;transform:rotate("+a+"deg);background-position:"+(n%3*50)+"% "+(Math.floor(n/3)*50)+"%";p.append(tile)})}
  objects.append(c,p);art.alt="A broad moonlit stump with a brass compass and "+(solved.includes(1)?"the completed Moonheart Grove picture puzzle.":"loose illustrated puzzle pieces.");
  if(solved.length===2)intro.textContent="Both puzzles are solved. Your compass and completed Moonheart picture are still laid out on the stump.";
 }
 const note=node("p",null,"treasure-note");note.setAttribute("role","status");
 function artFor(opened){
  art.dataset.open=String(opened);
  art.src=opened?"moonheart-treasure-open.webp":"moonheart-treasure-closed.webp";
  art.alt=opened?"An open cedar chest with velvet-lined drawers under the roots.":"A small closed cedar chest with brass clasps under the roots.";
 }
 function reward(container,i){
  const swag=cards[i],row=node("div",null,"treasure-reward");
  const im=node("img");im.src=swag.src;im.alt="";
  const words=node("div");words.append(node("strong",swag.name+" · "+swag.points+" points"),node("p",swag.text));row.append(im,words);container.append(row);
  if(inventory().includes(i)){container.append(node("p","✓ Already taken for swaps."));return;}
  const take=button("Take "+swag.name,()=>{
   const result=claim(i);note.textContent=result.message;
   if(result.ok){take.disabled=true;take.textContent="✓ In your swap pocket";}
  },"treasure-choice");container.append(take);
 }
 function seal(i,panel,message){
  const r=unlock(i);note.textContent=r.message;
  if(!r.ok)return false;
  panel.replaceChildren(...(i===1?[node("h3","Moonheart in pieces"),node("p",message)]:[node("p",message)]));
  drawWorktop();chestLink.hidden=false;
  note.textContent="Choose Open the treasure chest to see your prize.";
  chestLink.focus();return true;
 }
 function compass(parent){
  const panel=node("section",null,"treasure-lock"),inner=node("div");
  panel.append(node("h3","The brass compass"),inner);parent.append(panel);
  if(locks().includes(0)){inner.append(node("p","✓ Compass lock open. Bearing North-east · 045°. The compass drawer is ready."));return;}
  const clue=node("p","Scratched into the bark: ‘From the moonlit pool, point halfway between North and East.’");
  const block=node("div",null,"stump-compass"),face=node("div",null,"stump-compass-face");
  face.setAttribute("aria-hidden","true");
  face.append(node("span","N","north"),node("span","E","east"),node("span","S","south"),node("span","W","west"),node("span",null,"needle"));
  const side=node("div"),actions=node("div",null,"stump-compass-actions"),bearingText=node("p",null,"treasure-note");
  bearingText.setAttribute("aria-live","polite");
  let angle=0;
  const names=["North","North-east","East","South-east","South","South-west","West","North-west"];
  function move(delta){
   angle+=delta;face.style.setProperty("--bearing",angle+"deg");previewBearing=angle;previewCompass?.style.setProperty("--bearing",angle+"deg");
   const i=((angle/45)%8+8)%8;bearingText.textContent=names[i]+" · "+String(i*45).padStart(3,"0")+"°";
  }
  const left=button("Turn left",()=>move(-45)),right=button("Turn right",()=>move(45));
  const attempt=button("Try the bearing",()=>{
   if((angle%360+360)%360!==45){note.textContent="The clasp stayed shut. Find the bearing halfway between the two marks.";return;}
   seal(0,inner,"✓ Compass lock open. One drawer in the treasure chest is ready.");
  },"treasure-choice");
  move(0);actions.append(left,right,attempt);side.append(bearingText,actions);block.append(face,side);inner.append(clue,block);
 }
 function jigsaw(parent){
  const panel=node("section",null,"treasure-lock");
  panel.append(node("h3","Moonheart in pieces"));parent.append(panel);
  if(locks().includes(1)){panel.append(node("p","✓ Picture completed. The firefly drawer in the treasure chest is ready."));return;}
  const intro=node("p","Tap a piece in the tray, then tap a spot on the stump to lay it down. Tap a placed piece to lift it back up.");
  const stump=node("div",null,"treasure-stump"),inner=node("div",null,"treasure-stump-inner");
  const layout=node("div",null,"stump-jig-layout"),left=node("div",null,"stump-jig-part"),right=node("div",null,"stump-jig-part");
  const board=node("div",null,"stump-jig-board"),tray=node("div",null,"stump-jig-tray");
  board.setAttribute("role","group");board.setAttribute("aria-label","Jigsaw on the stump");tray.setAttribute("role","group");tray.setAttribute("aria-label","Loose jigsaw pieces");
  const status=node("p","Choose a loose piece to begin.","treasure-note");status.setAttribute("role","status");
  const actions=node("div",null,"stump-jig-actions");
  const reference=node("details",null,"stump-jig-reference");reference.append(node("summary","Show the finished picture"));
  const sample=node("img");sample.src="moonlight-painted-moonheart.webp";sample.alt="Moonheart Grove with a moonlit pool, pale gums and a waterfall";reference.append(sample);
  const order=[4,0,6,2,8,1,5,3,7],slots=Array(9).fill(null);let selection=null,numbers=false;
  function tile(el,n,number){
   el.style.backgroundImage=n===null?"none":'url("moonlight-painted-moonheart.webp")';
   el.style.backgroundPosition=n===null?"center":(n%3*50)+"% "+(Math.floor(n/3)*50)+"%";
   el.replaceChildren(...(number?[node("span",number,"stump-jig-number")]:[]));
  }
  function update(message){
   low.forEach((b,i)=>{
    const n=slots[i];tile(b,n,n===null?String(i+1):numbers?String(n+1):"");
    b.setAttribute("aria-label","Stump spot "+(i+1)+(n===null?" empty":numbers?", piece fits spot "+(n+1):" filled"));
   });
   high.forEach((b,j)=>{
    const n=order[j],used=slots.includes(n);
    tile(b,used?null:n,used?"✓":numbers?String(n+1):"");
    b.disabled=used;b.dataset.used=String(used);b.setAttribute("aria-pressed",String(!used&&selection===n));
    b.setAttribute("aria-label","Loose piece "+(j+1)+(numbers?", fits spot "+(n+1):""));
   });
   if(message)status.textContent=message;
  }
  function check(){
   if(slots.every((n,i)=>n===i)){
    if(seal(1,panel,"✓ Picture complete. The firefly lock has opened. Look under the roots for the treasure chest."))return;
    status.textContent="The picture is complete, but it couldn’t be saved. Lift and replace any piece to try again.";
   }else if(slots.every(n=>n!==null))status.textContent="All pieces are down. If the picture doesn’t line up, lift a piece or turn on the numbered hint.";
  }
  const low=slots.map((_,i)=>button("",()=>{
   if(selection===null){
    if(slots[i]===null){update("Pick a loose piece from the tray first.");return;}
    selection=slots[i];slots[i]=null;update("Piece lifted. Pick a spot on the stump to place it.");
    return;
   }
   slots[i]=selection;selection=null;update("Piece placed. Choose another piece or lift one from the stump.");check();
  }));
  const high=order.map((n,j)=>button("",()=>{selection=selection===n?null:n;update(selection===null?"Piece put back in the tray.":"Piece "+(j+1)+" selected. Choose a spot on the stump.");if(selection!==null)low.find((_,i)=>slots[i]===null)?.focus({preventScroll:true});}));
  const hint=button("Show numbered hint",()=>{numbers=!numbers;hint.setAttribute("aria-pressed",String(numbers));hint.textContent=numbers?"Hide numbered hint":"Show numbered hint";update(numbers?"Match each piece’s number to the numbered spot.":"Numbers hidden.");});
  hint.setAttribute("aria-pressed","false");
  const reset=button("Gather the pieces",()=>{slots.fill(null);selection=null;update("The pieces are back in the tray.");});
  actions.append(hint,reset);board.append(...low);tray.append(...high);left.append(node("h4","On the stump"),board);right.append(node("h4","Piece tray"),tray);layout.append(left,right);inner.append(layout,actions,reference,status);stump.append(inner);panel.append(intro,stump);update();
 }
 if(stumpMode){
  art.src="moonlight-backpack-stump.webp";art.alt="A broad sawn stump in the moonlit Australian woods.";
  if(locks().length)intro.textContent="A drawer is unlocked. Open the treasure chest to see your prizes, or search the stump to check the puzzles.";
  function showPuzzles(focus=false){
   searched=true;body.replaceChildren();
   intro.textContent="Inside are a brass compass and a cloth pouch of picture pieces. You lay them out on the stump.";
   body.style.display="grid";body.style.gap=".5rem";drawWorktop();
   compass(body);jigsaw(body);
   if(focus)body.querySelector("button")?.focus({preventScroll:true});
  }
  if(locks().includes(0)&&locks().includes(1))showPuzzles();
  else body.append(button("Search the hollow stump",()=>showPuzzles(true),"treasure-choice"));
 }else{
  const solved=locks();artFor(solved.length>0);
  body.className="treasure-locks";
  for(const [i,label] of ["Compass drawer","Firefly drawer"].entries()){
   const drawer=node("section",null,"treasure-lock");
   drawer.append(node("h3",label));
   if(solved.includes(i))reward(drawer,i);
   else drawer.append(node("p",i===0?"Still locked. Look for the brass compass and the bearing inside the hollow stump.":"Still locked. Put the picture together on the stump."));
   body.append(drawer);
  }
  const {done,total}=journalCount();last.append(node("h3","Field journal bonus"));
  if(inventory().includes(2)||done===total)reward(last,2);
  else last.append(node("p",done+" of "+total+" Australian nature finds logged. Finish the journal to earn a "+cards[2].points+"-point "+cards[2].name+"."));
 }
 d.append(head,intro,stumpMode?worktop:art,body);if(!stumpMode)d.append(last);d.append(note);document.body.append(d);
 d.addEventListener("close",()=>{d.remove();if(active===d){active=null;if(opener?.isConnected)opener.focus({preventScroll:true});}},{once:true});
 d.showModal();
}
window.MoonheartTreasure=Object.freeze({items:()=>cards.map(x=>({...x,alt:x.name})),open});
})();
