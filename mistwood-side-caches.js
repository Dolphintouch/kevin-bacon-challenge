/* Optional containers use their own explorer save. No changes to seals, swaps or the Lantern Grotto. */
window.MistwoodSideCaches=({scenes,slot,player,cacheKit})=>{
 const defs=[
 {key:"pool-roots",from:"pool",route:["Walk along the bank to the oak roots",23,71],place:"Roots above the beck",caption:"Up on the dry bank, a pale oval pebble sits neatly against the roots. The other stones are darker and worn flat.",alt:"A pale pebble tucked against exposed oak roots beside the quiet woodland beck.",back:"Back to the quiet pool",search:"Inspect the pale pebble",pin:[78,64],list:"Micro · difficulty 1.5 / 5",hint:"Stay on dry ground. Look for the stone shaped like an egg.",wrong:["Look at the flat river stones",34,73,"Only flat stones and silt here. The hide is tucked into dry roots, not the water."],name:"The Moonstone Micro",container:"The pebble lifts to reveal a waterproof screw-cap cylinder tucked into the roots. The paper log is rolled tight and dry.",inside:"Open silver geocache cylinder with rolled paper log and crescent-shaped shell token.",reward:"Mother-of-pearl crescent",glyph:"☾"},
 {key:"coppice-rail",from:"log",route:["Follow the low wall into the coppice",78,32],place:"The old coppice rail",caption:"A short rail shelters behind the wall. One little wooden peg sits slightly proud of the timber.",alt:"A weathered wooden rail by a mossy stone wall in a Lake District hazel coppice.",back:"Back to the fallen oak",search:"Inspect the loose wooden peg",pin:[69,70],list:"Micro · difficulty 2 / 5",hint:"Look along the lower timber for what sits proud of the rail.",wrong:["Look along the ivy-covered wall",22,45,"Only ivy and mortar here. Leave the stones in place and look beneath the rail."],name:"The Wren’s Peg",container:"The wooden peg wiggles loose. A tiny black bison tube is tucked inside, with a log strip wound around a little pin.",inside:"Loose wooden peg, open bison tube, log strip and a small golden wren pin.",reward:"Golden wren pin",glyph:"♧"},
 {key:"star-terrace",from:"ring",route:["Step onto the stargazer’s terrace",22,72],place:"The stargazer’s terrace",caption:"Beyond the observatory arch, the old telescope points over the fells. A round brass disk sits flush with the inner stonework.",alt:"Stone observatory terrace with a historic telescope and a brass disk against the starry hills.",back:"Back to the bronze ring",search:"Inspect the brass disk",pin:[73,78],list:"Small · difficulty 2 / 5",hint:"The telescope is a landmark, not the hide. Look low, on the inside of the parapet.",wrong:["Look near the telescope feet",32,62,"The telescope has nothing tucked underneath. Look low along the inner parapet."],name:"The Astronomer’s Tin",container:"The brass disk hinges upward to reveal a fitted little tin. A rolled log strip and a pocket-sized star wheel sit inside.",inside:"A hinged brass disk lifts to reveal a geocache tin with a log strip and a small engraved star wheel.",reward:"Brass pocket star wheel",glyph:"✧"}
 ];
 const storageKey=slot+":mistwood-side-caches-v1";
 let memory={};
 function read(){
  try{const data=JSON.parse(localStorage.getItem(storageKey)||"{}");if(data&&typeof data==="object"&&!Array.isArray(data))return {...data,...memory}}catch{}
  return {...memory};
 }
 function write(key,data){
  const next={...read(),[key]:data};memory[key]=data;
  try{localStorage.setItem(storageKey,JSON.stringify(next));memory={};return true}catch{return false}
 }
 function el(tag,cls,label){const n=document.createElement(tag);if(cls)n.className=cls;if(label)n.textContent=label;return n}
 function button(label,fn,cls){const n=el("button",cls,label);n.type="button";n.addEventListener("click",fn);return n}
 defs.forEach((d,i)=>{
  const [name,x,y]=d.route;
  scenes[i][d.from].routes.push([name,d.key,x,y]);
  scenes[i][d.key]={title:d.place,caption:d.caption,alt:d.alt,wide:true,routes:[[d.back,d.from,23,80]],nature:{}};
 });
 const dialog=el("dialog","mistwood-side-cache"),title=el("h2"),close=button("Back to the trail",()=>dialog.close());
 title.id="mistwood-side-cache-title";dialog.setAttribute("aria-labelledby",title.id);
 const top=el("div","mistwood-side-cache-top");top.append(title,close);
 const art=el("img","mistwood-side-cache-art"),copy=el("p"),status=el("p","mistwood-side-cache-status");
 status.setAttribute("role","status");status.tabIndex=-1;
 const note=el("p","mistwood-side-cache-small","An optional virtual cache. It doesn’t change your seals or nature goals.");
 const actions=el("div","mistwood-side-cache-actions");
 const finds=el("details","mistwood-side-cache-pocket"),pocket=el("ul");finds.append(el("summary","","Bonus finds & pocket keepsakes"),pocket);
 dialog.append(top,art,copy,note,actions,status,finds);document.body.append(dialog);
 const closedCopy={
  "pool-roots":["The pale pebble comes away. You’ve found a silver cylinder, its cap screwed firmly shut.","Closed silver screw-cap cylinder wedged beside a pale pebble under the oak roots."],
  "coppice-rail":["The loose peg slides out. Tucked behind it is a little black tube with the cap still on.","Closed black bison tube beside the weathered wooden peg, resting on mossy slate."],
  "star-terrace":["The brass disk has a small hinge at the back. It’s closed snugly against the stone.","A closed round brass cover fitted flat into the star observatory parapet."]
 };
 const photo=(cache,phase)=>"mistwood-cache-side-"+cache.key+"-"+phase+".webp";
 let opener=null;
 dialog.addEventListener("close",()=>{if(opener?.isConnected)opener.focus({preventScroll:true});opener=null});
 function renderClosed(cache){
  const [intro,alt]=closedCopy[cache.key];
  dialog.dataset.cachePhase="closed";title.textContent=cache.name;
  art.src=photo(cache,"closed");art.alt=alt;copy.textContent=intro;
  status.textContent="";finds.hidden=true;
  actions.replaceChildren(button("Open cache",()=>{
   render(cache);
   (actions.querySelector("button")||close).focus({preventScroll:true});
  },"mistwood-side-cache-primary"));
  const preload=new Image();preload.src=photo(cache,"open");
 }
 const points=n=>n+" "+(n===1?"point":"points");
 function swapPanel(cache,loot){
  const {item,offers}=loot;
  const form=el("form","mistwood-bonus-swap");
  const goods=el("div","mistwood-bonus-goods"),image=el("img");
  image.src=item.art;image.alt="";image.loading="lazy";goods.append(image,el("strong","",item.name+" · "+points(item.points)+" in this cache"));
  const advice=el("p",null,"Leave one item worth the same or more. The item you take goes into your backpack.");
  const label=el("label",null,"Leave from your backpack"),select=el("select"),blank=el("option",null,"Choose an item to leave");
  blank.value="";select.append(blank);
  for(const item of offers){const option=el("option",null,item.name+" · "+points(item.points));option.value=String(item.index);select.append(option);}
  label.append(select);
  const confirm=el("button","mistwood-side-cache-primary","Confirm swap"),detail=el("p","mistwood-bonus-trade-line");
  confirm.type="submit";detail.setAttribute("role","status");
  function chosen(){return select.value===""?null:offers.find(entry=>String(entry.index)===select.value);}
  select.addEventListener("change",updateChoice);
  function updateChoice(){
   const offer=chosen();confirm.disabled=!offer;
   detail.textContent=offer?"Leave "+offer.name+" ("+points(offer.points)+") and take "+item.name+" ("+points(item.points)+").":offers.length?"":"No item in your backpack is worth enough to make this swap.";
  }
  form.addEventListener("submit",event=>{
   event.preventDefault();const offer=chosen();if(!offer)return;
   const result=cacheKit.tradeBonus(cache.key,offer.index,item.name,offer.name);
   render(cache,result.ok?"You left "+result.left+" and put "+result.received+" in your backpack.":result.reason||"This swap couldn’t be saved. No items moved.");
   status.focus({preventScroll:true});
  });
  updateChoice();form.append(goods,advice);
  if(offers.length)form.append(label,confirm);
  form.append(detail);return form;
 }
 function render(cache,message=""){
  dialog.dataset.cachePhase="open";finds.hidden=false;
  const all=read(),result=all[cache.key],signed=Boolean(result?.signed),got=Boolean(result?.collected),loot=cacheKit?.bonusContents?.(cache.key);
  const original=loot?.item?.name===cache.reward;
  title.textContent=cache.name;art.src=photo(cache,"open");art.alt=original?cache.inside:"Illustration of the cache as it first appeared.";
  copy.textContent=original?cache.container:"The cache is open. The picture shows the original find; check the contents below to see what’s there now.";
  actions.replaceChildren();
  if(!signed)actions.append(button("Sign the logbook",()=>{
   if(read()[cache.key]?.signed)return;
   const ok=write(cache.key,{...read()[cache.key],signed:new Date().toISOString()});
   render(cache,ok?"You signed the logbook"+(player?" as "+player:"")+". You can swap an item or leave the cache as it is.":"Log signed for this visit. This browser couldn’t save it.");
   (actions.querySelector("select,button:not(:disabled)")||status).focus({preventScroll:true});
  },"mistwood-side-cache-primary"));
  else {
   if(loot)actions.append(swapPanel(cache,loot));
   actions.append(button("Leave it as it is",()=>dialog.close()));
  }
  status.textContent=message||(signed?(got?"✓ Log signed · Your earlier keepsake is still in your bonus record.":"✓ Log signed · Swap if you like."):"A fresh space awaits your signature in the logbook.");
  pocket.replaceChildren(...defs.map(d=>{const entry=all[d.key];return el("li","",entry?.signed?d.name+" · signed "+(new Date(entry.signed).toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"}))+(entry.collected?" · "+d.reward:""):"Undiscovered Mistwood cache")}));
 }
 return {at(area,key){const d=defs[area];return d?.key===key?d:null},
  open(cache){if(dialog.open)return;opener=document.activeElement;finds.open=false;renderClosed(cache);dialog.showModal();(actions.querySelector("button")||close).focus({preventScroll:true})},
  reset(){if(dialog.open)dialog.close()}
 };
};

window.MistwoodSideCaches.bonusItems=slot=>{
 let prior={};
 try{prior=JSON.parse(localStorage.getItem(slot+":mistwood-side-caches-v1")||"{}")||{}}catch{}
 return [
  {key:"pool-roots",name:"Mother-of-pearl crescent",points:1,art:"mistwood-swag-moon-crescent.webp",restock:"Bluebell bookmark"},
  {key:"coppice-rail",name:"Golden wren pin",points:2,art:"mistwood-swag-wren-pin.webp",restock:"Oak-leaf token"},
  {key:"star-terrace",name:"Brass pocket star wheel",points:3,art:"mistwood-swag-star-wheel.webp",restock:"Little brass star"}
 ].map(({restock,...item})=>prior[item.key]?.collected?{...item,initial:restock}:item);
};
