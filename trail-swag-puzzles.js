
"use strict";
(()=>{
 const puzzles=[{"region":"au","level":0,"title":"The Tidepool Postcard","intro":"Four shells are drawn on a tidepool postcard. The clue says: ‘Pick the shell with ridges, but no spiral.’ Which drawing matches both parts?","type":"choice","choices":["Smooth spiral","Ridged spiral","Ridged fan","Smooth oval"],"answer":"Ridged fan","hint":"A fan spreads outward; it doesn’t curl around a centre.","prizeIndex":0},{"region":"au","level":1,"title":"The Fireflies’ Bridge","intro":"Four stepping stones carry different numbers of painted fireflies. A note says: ‘Start where none glow. Add exactly one light with each step.’ Tap all four stones in the order you’d cross.","type":"order","choices":["3 lights","1 light","No lights","2 lights"],"answer":["No lights","1 light","2 lights","3 lights"],"hint":"Start at zero and never skip a number.","prizeIndex":1},{"region":"au","level":2,"title":"The Stargazer’s Missing Point","intro":"A star chart has a top row and a bottom row. The bottom row mirrors the top left to right. The top reads Moon · Star · Lantern. What goes first on the bottom?","type":"choice","choices":["Moon","Star","Lantern","Compass"],"answer":"Lantern","hint":"Read the top row from right to left.","prizeIndex":2},{"region":"uk","level":0,"title":"The Waterfall Echo","intro":"Behind the spray you hear Drip · Tap · Drip · Tap · Drip. The same two sounds keep alternating. Which comes next?","type":"choice","choices":["Drip","Tap","Splash","Silence"],"answer":"Tap","hint":"Listen for the repeated pair: Drip, then Tap.","prizeIndex":0},{"region":"uk","level":1,"title":"The Hollow’s Tiny Bearings","intro":"The oak’s old waymarker tells you to face North, turn right twice, then turn left once. Each is a quarter turn. Which direction are you facing at the end?","type":"choice","choices":["North","East","South","West"],"answer":"East","hint":"A right turn from North points East. Two right turns followed by one left leave one right turn overall.","prizeIndex":1},{"region":"uk","level":2,"title":"The Observatory Shutters","intro":"A note beside four coloured shutters says: ‘Blue must open before Gold. Silver opens immediately after Gold. Green opens before Blue.’ Tap the shutters in the only order that works.","type":"order","choices":["Gold","Silver","Green","Blue"],"answer":["Green","Blue","Gold","Silver"],"hint":"Think of Gold and Silver as two shutters that must open together, Gold first.","prizeIndex":2},{"region":"us","level":0,"title":"The Savannah River Postbag","intro":"The postbag has four labels. A return tag reads: ‘My label ends with RIVER and starts with the same letter as Savannah.’ Which label belongs on the bag?","type":"choice","choices":["Savannah Trail","Savannah River","James River","Augusta Landing"],"answer":"Savannah River","hint":"Keep only the labels that end in RIVER. Then look at their first letters.","prizeIndex":0},{"region":"us","level":1,"title":"The Sandhills Footprints","intro":"A trail card shows four animal tracks in a straight line. The rabbit is one place left of the fox. The deer is to the left of the rabbit. The raccoon is last. Which track is second from the left?","type":"choice","choices":["Fox","Deer","Raccoon","Rabbit"],"answer":"Rabbit","hint":"Keep rabbit and fox together with rabbit first, then put the deer before both of them.","prizeIndex":1},{"region":"us","level":2,"title":"The James River Courier","intro":"The courier needs exactly 7 cargo points. The journal weighs 4 points, the charm 3, the postcard 2 and the token 1. The journal must travel, and the courier can carry exactly two objects. Which object goes with it?","type":"choice","choices":["Charm","Postcard","Token","A second journal"],"answer":"Charm","hint":"With 4 points already packed, you need exactly 3 more.","prizeIndex":2}],edge=new Map();let modal=null;
 const make=(tag,copy,className)=>{const e=document.createElement(tag);if(copy)e.textContent=copy;if(className)e.className=className;return e};
 const button=(copy,fn)=>{const b=make("button",copy);b.type="button";b.onclick=fn;return b};
 window.openTrailSwagPuzzle=function(region,level,award,slot){
  const spec=puzzles.find(p=>p.region===region&&p.level===level);if(!spec||typeof award!=="function")return;
  if(modal?.open)return;
  if(!modal){modal=make("dialog",null,"trail-swag-dialog");modal.setAttribute("aria-labelledby","swagTitle");document.body.append(modal)}
  const key=String(slot||"guest")+":swag-puzzles:"+region;let solved=edge.get(key);
  if(!solved){try{const data=JSON.parse(localStorage.getItem(key)||"[]");solved=new Set(Array.isArray(data)?data.filter(i=>Number.isInteger(i)&&i>=0&&i<3):[])}catch{solved=new Set()}edge.set(key,solved)}
  let order=[];
  function draw(){
   const done=solved.has(level);modal.replaceChildren();const head=make("div",null,"trail-swag-head"),h=make("h2",spec.title);h.id="swagTitle";const close=button("Back to the trail",()=>modal.close());close.autofocus=true;
   head.append(h,close);modal.append(head,make("p","Optional trail puzzle · earn a swap item","trail-swag-eyebrow"),make("p",spec.intro));
   const status=make("p",done?"Solved. Your prize is in your backpack.":null,"trail-swag-status");status.setAttribute("role","status");
   if(done){modal.append(status);return}
   const keys=make("div",null,"trail-swag-choices");keys.setAttribute("aria-label","Puzzle choices");
   const ledger=make("ol",null,"trail-swag-order");ledger.setAttribute("aria-label","Your sequence");
   const submit=button("Check my order",()=>check(order));
   const clear=button("Clear order",()=>{order=[];redrawOrder();status.textContent="";keys.querySelector("button")?.focus()});
   submit.className="trail-swag-primary";
   const hint=make("details",null,"trail-swag-hint");hint.append(make("summary","Hint"),make("p",spec.hint));
   function check(input){
    const correct=spec.type==="order"?Array.isArray(input)&&input.length===spec.answer.length&&input.every((x,i)=>x===spec.answer[i]):input===spec.answer;
    if(!correct){status.textContent="Not quite. Try again or open the hint.";return}
    if(award(spec.prizeIndex,level)===false){status.textContent="The puzzle is solved, but your backpack couldn’t accept the item.";return}
    solved.add(level);try{localStorage.setItem(key,JSON.stringify([...solved]))}catch{}
    draw();modal.querySelector("button")?.focus({preventScroll:true});
   }
   function redrawOrder(){
    ledger.replaceChildren(...Array.from({length:spec.choices.length},(_,i)=>make("li",order[i]||"Choose an item")));
    [...keys.children].forEach((b,i)=>{b.disabled=order.includes(spec.choices[i])});
    submit.disabled=order.length!==spec.choices.length;clear.disabled=!order.length;
   }
   for(const x of spec.choices)keys.append(button(x,()=>{
    if(spec.type!=="order"){check(x);return}
    if(order.includes(x)||order.length>=spec.choices.length)return;order.push(x);redrawOrder();
    (submit.disabled?keys.querySelector("button:not(:disabled)"):submit)?.focus({preventScroll:true});
   }));
   if(spec.type==="order"){modal.append(ledger,keys);const controls=make("div",null,"trail-swag-choices");controls.append(clear,submit);modal.append(controls);redrawOrder()}else modal.append(keys);
   modal.append(hint,status);
  }
  draw();modal.showModal();
 };
})();
