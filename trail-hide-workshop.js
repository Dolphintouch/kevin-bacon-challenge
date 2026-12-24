/* Personal virtual hides and geocoins. No money, coordinates or online trading. */
(() => {
"use strict";
const own=(x,k)=>x!=null&&Object.hasOwn(x,k);
const objects=x=>Array.isArray(x)?x:[];
const round=(x,max)=>Number.isInteger(x)?Math.min(max,Math.max(0,x)):0;
const goodName=x=>typeof x==="string"?x.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,"").trim().replace(/\s+/g," ").slice(0,32):"";
const shopItems={
 tin:{name:"Pocket tin",price:4,capacity:1,detail:"One little swap fits under the lid.",kind:"hide",art:"tin"},
 bison:{name:"Woodland hide",price:7,capacity:2,detail:"A bark-patterned container for two swaps.",kind:"hide",art:"wood"},
 chest:{name:"Moonlight chest",price:11,capacity:3,detail:"A roomy, brass-edged box for three swaps.",kind:"hide",art:"chest"},
 marble:{name:"Sea-glass marble",price:1,detail:"A tiny blue gleam from the coast.",kind:"swag",art:"marble"},
 badge:{name:"Wattle badge",price:2,detail:"A little golden flowering branch.",kind:"swag",art:"badge"},
 pebble:{name:"Painted moon pebble",price:3,detail:"A smooth stone with a silver crescent.",kind:"swag",art:"pebble"},
 "gum-bookmark":{name:"Pressed gum-leaf bookmark",price:2,detail:"A real-looking pressed gum leaf on an antique paper bookmark, tied with a soft tassel.",kind:"swag",art:"gum-bookmark",region:"au"},
 "owl-bead":{name:"Hand-carved barn owl bead",price:3,detail:"A little timber owl with a warm grain, carved by hand.",kind:"swag",art:"owl-bead",region:"au"},
 "ammonite":{name:"Moonlit ammonite fossil",price:4,detail:"A polished honey-purple spiral, a virtual fossil keepsake for a hide.",kind:"swag",art:"ammonite",region:"au"},
 "turtle-token":{name:"Little sea turtle token",price:3,detail:"A tiny brass turtle with a blue-green enamel shell.",kind:"swag",art:"turtle-token",region:"au"},
 "gum-button":{name:"Gum blossom button",price:2,detail:"A handmade wooden button decorated with soft pink gum blossoms.",kind:"swag",art:"gum-button",region:"au"},
 dingo:{name:"Pam’s Sleeping Dingo Keepsake",price:4,detail:"A russet dingo curled up on a carved gumwood medallion, inspired by the sleeping dingo hide on the Australian trail.",kind:"swag",art:"dingo",region:"au"},
 acorn:{name:"Hazel’s Brass Acorn",price:4,detail:"A pocket-sized brass acorn with a knobbly cap and a tiny oak leaf, inspired by Mistwood’s old oaks.",kind:"swag",art:"acorn",region:"uk"},
 "cedar-compass":{name:"Clover’s Cedar Compass",price:4,detail:"A brass compass set into warm cedar, a souvenir of the American forest trails.",kind:"swag",art:"cedar-compass",region:"us"},
};
const picnicWares=Object.freeze({
 sandwich:Object.freeze({name:"Packed sandwich",price:1,image:"trail-picnic-sandwich.webp",description:"Wrapped in paper for a quiet stop by Lanternwood Creek. It’s optional, not something you have to eat."}),
 water:Object.freeze({name:"Bottle of water",price:1,image:"trail-picnic-water.webp",description:"A cool bottle of water for a picnic by Lanternwood Creek. It stays with your gear."}),
 tea:Object.freeze({name:"Tea flask and enamel cup",price:3,image:"trail-pam-tea.svg",description:"A warm travelling flask and little cup for a quiet picnic at the creek or lookout."}),
 rug:Object.freeze({name:"Handmade picnic rug",price:4,image:"trail-pam-rug.svg",description:"A folded patchwork quilt with embroidered gum leaves and raw edges."}),
 biscuits:Object.freeze({name:"Tin of oat biscuits",price:2,image:"trail-pam-biscuits.svg",description:"A small old-fashioned tin of virtual treats. No energy or hunger meter."}),
 basket:Object.freeze({name:"Woven picnic basket",price:4,image:"trail-pam-basket.svg",description:"A handwoven wicker basket with a little quilt lining for your picnic supplies."}),
 fruit:Object.freeze({name:"Fresh picnic fruit",price:2,image:"trail-pam-fruit.svg",description:"An apple, grapes and strawberries on a linen napkin. A little virtual treat."}),
 crackers:Object.freeze({name:"Cheese and cracker board",price:3,image:"trail-pam-crackers.svg",description:"Rustic crackers and cheese on a little wooden board for a relaxing trail break."}),
});
const provisionFlags=data=>Object.fromEntries(Object.keys(picnicWares).map(k=>[k,data?.provisions?.[k]===true]));
const spaces={
 ...{"au-spot-glade-1":{"region":"au","stop":"glade","place":"Firefly Glade","name":"Ghost gum foot","x":63,"y":76},"au-spot-glade-2":{"region":"au","stop":"glade","place":"Firefly Glade","name":"Fern-ring hollow","x":14,"y":78},"au-spot-wood-bank-1":{"region":"au","stop":"wood-bank","place":"Lanternwood Creek Bank","name":"Under the dry bark shelf","x":45,"y":89},"au-spot-coast-shore-1":{"region":"au","stop":"coast-shore","place":"Moonwater Shoreline","name":"At the dry dune edge","x":28,"y":85},"au-spot-ridge-track-1":{"region":"au","stop":"ridge-track","place":"Starlight Wildflower Track","name":"Behind a low ridge stone","x":27,"y":74},"uk-spot-arrival-1":{"region":"uk","stop":"arrival","place":"Stepping-stone crossing","name":"Under a slate lip","x":52,"y":85},"uk-spot-arrival-2":{"region":"uk","stop":"arrival","place":"Stepping-stone crossing","name":"By the path edge","x":13,"y":90},"uk-spot-bank-1":{"region":"uk","stop":"bank","place":"Fern bank","name":"Behind a loose bark flap","x":78,"y":89},"uk-spot-pool-1":{"region":"uk","stop":"pool","place":"Quiet pool","name":"In the grassy bank","x":20,"y":86},"uk-spot-ledge-1":{"region":"uk","stop":"ledge","place":"Behind the waterfall","name":"At the dry alcove edge","x":18,"y":86},"uk-spot-ledge-2":{"region":"uk","stop":"ledge","place":"Behind the waterfall","name":"Below the old rock shelf","x":67,"y":85},"us-spot-0-1":{"region":"us","stop":0,"place":"Where the cypresses meet","name":"By a cypress knee","x":48,"y":88},"us-spot-0-2":{"region":"us","stop":0,"place":"Where the cypresses meet","name":"Under the path-side root","x":12,"y":58},"us-spot-1-1":{"region":"us","stop":1,"place":"Cypress bend","name":"Beneath a bark flake","x":16,"y":86},"us-spot-2-1":{"region":"us","stop":2,"place":"Sandy island","name":"Above the flood line","x":46,"y":91},"us-spot-3-1":{"region":"us","stop":3,"place":"Lowest landing","name":"At the base of the boardwalk","x":63,"y":89},"us-spot-3-2":{"region":"us","stop":3,"place":"Lowest landing","name":"Behind the rail support","x":28,"y":56},"de-spot-0-1":{"region":"de","stop":0,"place":"The Mossback Bridge","name":"Behind the bridge stone","x":22,"y":55},"de-spot-0-2":{"region":"de","stop":0,"place":"The Mossback Bridge","name":"Under the bank-side root","x":43,"y":72},"de-spot-0-3":{"region":"de","stop":0,"place":"The Mossback Bridge","name":"Beneath the path-side fern","x":63,"y":88},"de-spot-0-4":{"region":"de","stop":0,"place":"The Mossback Bridge","name":"By the dry bridge footing","x":84,"y":78},"de-spot-1-1":{"region":"de","stop":1,"place":"The Old Sluice Mill","name":"Below the stone sill","x":22,"y":47},"de-spot-1-2":{"region":"de","stop":1,"place":"The Old Sluice Mill","name":"Behind a loose timber","x":58,"y":78},"de-spot-1-3":{"region":"de","stop":1,"place":"The Old Sluice Mill","name":"By the high coping stone","x":83,"y":58},"de-spot-1-4":{"region":"de","stop":1,"place":"The Old Sluice Mill","name":"At the dry end of the wall","x":88,"y":90},"nl-spot-0-1":{"region":"nl","stop":0,"place":"Marram Pass","name":"Under a dune-side twig","x":17,"y":50},"nl-spot-0-2":{"region":"nl","stop":0,"place":"Marram Pass","name":"In the dry grass nook","x":36,"y":83},"nl-spot-0-3":{"region":"nl","stop":0,"place":"Marram Pass","name":"Beside the weathered post","x":59,"y":70},"nl-spot-0-4":{"region":"nl","stop":0,"place":"Marram Pass","name":"Behind a driftwood sliver","x":77,"y":88},"nl-spot-1-1":{"region":"nl","stop":1,"place":"The Silver Tide Lookout","name":"At the dry path margin","x":29,"y":72},"nl-spot-1-2":{"region":"nl","stop":1,"place":"The Silver Tide Lookout","name":"Under a pale board","x":55,"y":83},"nl-spot-1-3":{"region":"nl","stop":1,"place":"The Silver Tide Lookout","name":"Behind the lookout rail","x":76,"y":60},"nl-spot-1-4":{"region":"nl","stop":1,"place":"The Silver Tide Lookout","name":"Above the wrack line","x":92,"y":80},"sc-spot-0-1":{"region":"sc","stop":0,"place":"Heather Brae","name":"Under the low granite lip","x":15,"y":56},"sc-spot-0-2":{"region":"sc","stop":0,"place":"Heather Brae","name":"In a quiet heather nook","x":36,"y":91},"sc-spot-0-3":{"region":"sc","stop":0,"place":"Heather Brae","name":"Below a bent grass tuft","x":54,"y":79},"sc-spot-0-4":{"region":"sc","stop":0,"place":"Heather Brae","name":"Behind a bank-side stone","x":92,"y":68},"sc-spot-1-1":{"region":"sc","stop":1,"place":"Stonewake Crossing","name":"By the dry stepping stone","x":14,"y":76},"sc-spot-1-2":{"region":"sc","stop":1,"place":"Stonewake Crossing","name":"In the tucked-away bank","x":46,"y":83},"sc-spot-1-3":{"region":"sc","stop":1,"place":"Stonewake Crossing","name":"Under a slab above the loch","x":62,"y":55},"sc-spot-1-4":{"region":"sc","stop":1,"place":"Stonewake Crossing","name":"Behind the high moss edge","x":63,"y":91}},
 "wood-bank":{name:"Creekside root",place:"Lanternwood Creek Bank",x:77,y:74},
 "coast-shore":{name:"Sandstone nook",place:"Moonwater Shoreline",x:71,y:80},
 "ridge-track":{name:"Banksia stone",place:"Starlight Wildflower Track",x:65,y:77},
 "uk-0-bank":{region:"uk",stop:"bank",name:"Under a mossy stone",place:"Fern bank",x:30,y:83},
 "uk-0-pool":{region:"uk",stop:"pool",name:"Beside the old oak roots",place:"Quiet pool",x:66,y:86},
 "us-0-1":{region:"us",stop:1,name:"On the dry bank",place:"Cypress bend",x:87,y:85},
 "us-0-2":{region:"us",stop:2,name:"Behind driftwood",place:"Sandy island",x:68,y:87},
};
const foundCoins={
 glade:{name:"Firefly Glade",x:33,y:76},
 "coast-pools":{name:"Tidal Rock Pools",x:43,y:80},
 "wood-hollow":{name:"Fernlight Hollow",x:66,y:76},
 "ridge-ledge":{name:"Starlight Viewfinder Ledge",x:73,y:79},
};
const read=x=>{
 const n={earned:[],spent:round(x?.spent,9999),stock:{},hides:[],provisions:provisionFlags(x)};
 n.earned=[...new Set(objects(x?.earned).filter(k=>typeof k==="string"&&validEarned(k)))].slice(0,300);
 for(const [k,i] of Object.entries(shopItems))if(i.kind==="swag")n.stock[k]=round(x?.stock?.[k],8);
 const seen=new Set(),spots=new Set();
 for (const h of objects(x?.hides).slice(0,3)){
  if(!own(shopItems,h?.kind)||shopItems[h.kind].kind!=="hide"||seen.has(h.kind))continue;
  seen.add(h.kind);
  const at=own(spaces,h.at)&&!spots.has(h.at)?h.at:"";if(at)spots.add(at);
  const stuff=objects(h.stuff).slice(0,shopItems[h.kind].capacity).flatMap(o=>{
   if(o?.from==="shop"&&own(shopItems,o.id)&&shopItems[o.id].kind==="swag")return [{from:"shop",id:o.id}];
   if(o?.from==="trail"&&Number.isInteger(o.id)&&o.id>=0&&o.id<100)return [{from:"trail",id:o.id}];
   return [];
  });
  n.hides.push({kind:h.kind,label:goodName(h.label),at:stuff.length?at:"",stuff,signed:h.signed===true,signedName:h.signed===true?goodName(h.signedName):""});
 }
 return n;
};
const keyFor=n=>String(n||"").trim().toLowerCase();
function fromLocal(key){try{return JSON.parse(localStorage.getItem(key)||"null")}catch{return null}}
const group=(xs,max)=>[...new Set(objects(xs).filter(i=>Number.isInteger(i)&&i>=0&&i<max))];
function rewardIds(progress,owner){
 const ids=[];
 const credit=(list,prefix,max)=>group(list,max).forEach(i=>ids.push(prefix+i));
 credit(progress?.found,"a-cache-",3);
 credit(progress?.nature,"a-nature-",36);
 credit(progress?.wild,"a-wild-",4);
 credit(progress?.stars,"a-spark-",3);
 if(progress?.won===true)ids.push("a-last-0");
 [["mistwood","u"],["american","s"]].forEach(([region,abbr])=>{
  const save=fromLocal("dolphintouch-"+region+"-v1:"+encodeURIComponent(owner));
  credit(save?.seals,abbr+"-cache-",3);
  for(let i=0;i<3;i++)credit(save?.nature?.[i],abbr+"-nature-"+["a","b","c"][i]+"-",35);
 });
 return ids;
}
const gladeStars=["a-glade-star-0","a-glade-star-1"];
// Every key is unique and permanent; pairs can span countries or levels.
const trailStarLocations={
 au:{
  coast:[1,"a",89,81],"coast-shelf":[1,"b",71,73],
  "wood-bank":[2,"a",64,87],"wood-hollow":[2,"b",86,73],
  "ridge-track":[3,"a",79,74],"ridge-ledge":[3,"b",81,88]
 },
 uk:{
  "0:bank":[1,"a",31,80],"0:ledge":[1,"b",76,81],"0:pool-roots":[1,"creek",31,87],
  "1:root":[2,"a",56,81],"1:shelf":[2,"b",84,60],
  "2:crag":[3,"a",19,42],"2:ring":[3,"b",69,85]
 },
 us:{
  "0:1":[1,"a",62,85],"0:3":[1,"b",58,83],
  "1:1":[2,"a",40,80],"1:2":[2,"b",14,74],
  "2:1":[3,"a",89,64],"2:2":[3,"b",89,56]
 }
};
const isTrailStar=id=>gladeStars.includes(id)||id==="trail-star-uk-1-creek"||/^trail-star-(?:au|uk|us)-[1-3]-[ab]$/.test(id);
const starTotal=data=>data.earned.filter(isTrailStar).length;
const starCatalogCount=gladeStars.length+Object.values(trailStarLocations).reduce((n,locs)=>n+Object.keys(locs).length,0);
const validCredit=/^(?:[aus]-cache-[0-2]|[aus]-nature-(?:[abc]-)?\d{1,2}|a-wild-[0-3]|a-spark-[0-2]|a-last-0)$/;
const validEarned=k=>(isTrailStar(k)||validCredit.test(k)||k.startsWith("loose-")&&own(foundCoins,k.slice(6)));
const weigh=k=>isTrailStar(k)?0:k.startsWith("loose-")||k.includes("-spark-")?2:k==="a-last-0"?7:k.includes("-cache-")?4:1;
function stockBalance(data,progress,owner){
 data.earned=[...new Set([...data.earned,...rewardIds(progress,owner)])].filter(validEarned);
 return Math.max(0,data.earned.reduce((total,tag)=>total+weigh(tag),0)+Math.floor(starTotal(data)/2)-data.spent);
}
const words=(tag,t,cls)=>{const n=document.createElement(tag);if(t)n.textContent=t;if(cls)n.className=cls;return n};
const btn=(t,run,cls="")=>{const b=words("button",t,cls);b.type="button";b.addEventListener("click",run);return b;};
function addTrailStar(ledger,id){
 if(!isTrailStar(id))return {ok:false,message:"That trail star isn’t here."};
 if(ledger.earned.includes(id))return {ok:false,message:"You’ve already collected that trail star."};
 ledger.earned.push(id);
 return {ok:true,message:starTotal(ledger)%2===0
  ?"Trail star collected! 1 geocoin added to your backpack’s Shop pouch."
  :"Trail star collected! One more earns a geocoin."};
}
function renderTrailStar({region,area,stop,spots,readShop,change,onCollect}){
 const sceneKey=region==="au"?stop:area+":"+stop;
 const loc=trailStarLocations[region]?.[sceneKey];
 if(!loc||!spots)return;
 const [level,key,x,y]=loc,id="trail-star-"+region+"-"+level+"-"+key;
 if(key==="creek"){renderCreekLights({spots,id,x,y,readShop,change,onCollect});return;}
 if(read(readShop()).earned.includes(id))return;
 spots.querySelectorAll("[data-trail-star]").forEach(n=>n.remove());
 const notice=words("span",null,"trail-star-notice");
 notice.dataset.trailStar="notice";notice.setAttribute("role","status");notice.tabIndex=-1;
 const pin=btn(null,e=>{
  if(!pin.isConnected)return;
  const result=change(id);
  notice.textContent=result?.message||"That star couldn’t be saved. Try again.";
  if(!result?.ok)return;
  if(e.detail===0)notice.focus({preventScroll:true});
  pin.remove();
  onCollect?.();
 },"trail-hidden-star");
 pin.dataset.trailStar=id;
 pin.style.left=x+"%";pin.style.top=y+"%";
 pin.setAttribute("aria-label","Collect the hidden trail star");
 pin.title="Collect trail star";
 spots.append(notice,pin);
}

function renderCreekLights({spots,id,x,y,readShop,change,onCollect}){
 spots.querySelectorAll("[data-trail-star]").forEach(n=>n.remove());
 const notice=words("span",null,"trail-star-notice creek-light-notice");
 notice.dataset.trailStar="creek-note";notice.setAttribute("role","status");notice.tabIndex=-1;
 let claimed=read(readShop()).earned.includes(id);
 const star=btn(null,e=>{
  const result=change(id);
  notice.textContent=result?.message||"That star couldn’t be saved. Try again.";
  if(!result?.ok)return;
  claimed=true;
  if(e.detail===0)notice.focus({preventScroll:true});
  star.remove();onCollect?.();
 },"trail-hidden-star creek-revealed-star");
 star.dataset.trailStar=id;star.style.left=x+"%";star.style.top=y+"%";
 star.setAttribute("aria-label","Collect the creek trail star");
 star.title="Collect the creek trail star";
 spots.append(notice);
 for(const [i,[lx,ly]] of [[23.4,39.5],[50.9,40.9],[66.2,25],[x,y]].entries()){
  const light=btn("",e=>{
   for(const old of spots.querySelectorAll(".creek-light-ripple"))old.remove();
   const ripple=words("span",null,"creek-light-ripple");ripple.dataset.trailStar="creek-ripple";ripple.setAttribute("aria-hidden","true");
   ripple.style.left=lx+"%";ripple.style.top=ly+"%";spots.append(ripple);
   window.setTimeout(()=>ripple.remove(),1150);
   if(claimed){notice.textContent="The gold lights ripple across the water. You’ve already found the creek star.";return;}
   notice.textContent="A little star shimmers on the water below. Tap it to collect.";
   if(!star.isConnected)spots.append(star);
   if(e.detail===0)star.focus({preventScroll:true});
  },"creek-light-touch");
  light.dataset.trailStar="creek-light";
  light.style.left=lx+"%";light.style.top=ly+"%";
  light.setAttribute("aria-label",i===3?"Touch the gold reflection in the creek":"Watch a gold light above the creek");
  spots.append(light);
 }
}

let artSerial=0;
const lin=(id,colors,vector='x2="0" y2="1"')=>'<linearGradient id="'+id+'" '+vector+'>'+colors.map(([o,c])=>'<stop offset="'+o+'" stop-color="'+c+'"/>').join("")+'</linearGradient>';
const rad=(id,colors)=>'<radialGradient id="'+id+'" cx=".32" cy=".24" r=".75">'+colors.map(([o,c])=>'<stop offset="'+o+'" stop-color="'+c+'"/>').join("")+'</radialGradient>';
const g=(id,...colors)=>lin(id,colors.map((c,i)=>[i/(colors.length-1),c]));
const metal=g("brass","#fff3b6","#d8a85d","#815024","#e7b779","#694220");
const shade='<radialGradient id="shadow"><stop stop-color="#03080e" stop-opacity=".82"/><stop offset="1" stop-color="#03080e" stop-opacity="0"/></radialGradient>';
const art={
tin:[g("lid","#e4f4df","#a4c9b7","#6a9b93")+g("face","#a2c9b5","#588f8e","#335d65","#213b43")+g("side","#578584","#294c55","#1f343b"),
'<path d="M18 33 43 42 70 29v17q0 4-5 7L44 64q-4 2-8 0l-16-7q-5-2-5-6V35Z" fill="url(#face)" stroke="#203b42"/><path d="M42 44 70 31v15q0 4-5 7L43 64Z" fill="url(#side)"/><path d="m15 34 4-8 25-12q4-2 8 0l16 7q4 2 4 5v7L45 47q-4 2-9 0l-19-8q-3-1-2-5Z" fill="url(#face)" stroke="#34555a"/><path d="M17 31 45 16q3-1 6 0l17 7q4 2 0 4L44 40q-4 2-8 0l-18-7q-2-1-1-2Z" fill="url(#lid)" stroke="#d6e6ce"/><path d="m23 31 24-12 16 7-23 11Z" fill="none" stroke="#527d78" opacity=".7"/><path d="m19 42 16 7m12 1 19-10m-44 13 9 4m-2-28 7-3m16 1 4-2" stroke="#d2e3ce" opacity=".55" fill="none" stroke-linecap="round"/>'],
wood:[g("bark","#bc8854","#6f442c","#41271e")+rad("cut",[[0,"#f3d2a2"],[.65,"#be8a53"],[1,"#805432"]]),
'<path d="M13 32q2-11 16-15l27-2 14 12-4 27-7 7-22 6-21-10Z" fill="url(#bark)" stroke="#442d22"/><path d="m17 40 7 5-3 8 5 9m6-19 4 7-1 12m7-19 2 8-4 7 1 6m10-23 5 7-4 12m11-22 1 9-5 9M18 43l2 7m12 5-2 7m17-18 2 6m11-6-3 8" stroke="#3c251c" stroke-width="2" fill="none" stroke-linecap="round"/><path d="m23 44 4 5-1 6m13-10 2 8-2 5m17-14 2 5-3 8m10-15-1 7" stroke="#d2a06f" opacity=".75" fill="none"/><path d="M13 31q1-7 11-12 20-10 38-3 10 4 9 13l-5 7-20 8-19-2-12-5Z" fill="url(#cut)" stroke="#805032" stroke-width="1.6"/><path d="M20 30c3-9 34-16 43-9 10 8-15 19-29 17-10 0-16-4-14-8Zm7 0c3-5 24-11 32-6 6 4-14 11-22 11-7 0-12-2-10-5Zm9 0c4-3 14-6 17-4 2 2-11 6-17 4Z" fill="none" stroke="#875432" stroke-width="1.1"/><path d="m20 25-4 4m46-9 4 4m-22 7-2-9m13 10 9-1" stroke="#f3d4a2" opacity=".72" stroke-linecap="round"/>'],
chest:[g("top","#d49bbc","#805077","#512e50")+g("front","#905982","#533453","#301f35")+g("side","#73506e","#37263d")+metal,
'<path d="m12 29 19-10 19-9q13 3 22 13v28L53 65 12 53Z" fill="url(#side)" stroke="#24192a"/><path d="M12 30q1-13 10-16l23 7q9 4 10 17l-2 27-41-12Z" fill="url(#front)" stroke="#261e2d"/><path d="M12 30q1-13 10-16l24 7q8 5 9 17Z" fill="url(#top)"/><path d="m22 14 22-9 21 7 7 11-17 15q-2-11-9-17Z" fill="url(#top)" stroke="#4f314e"/><path d="m15 33 40 10 16-13m-19 34 19-14M13 51l40 12" stroke="url(#brass)" stroke-width="2" fill="none"/><path d="M18 55V32q0-11 9-17l20-9m-3 55V39q-1-12-9-19l21-10" fill="none" stroke="url(#brass)" stroke-width="3.2"/><path d="m28 36 9 2v12l-9-2Z" fill="url(#brass)" stroke="#815331"/><path d="m33 42-.7 4 2 .4-.4-4Z" fill="#382339"/><path d="m21 46 4 1m14 6 3 1m17-8 8-6m-44-15 9 3m19-11 7 2" stroke="#efb9cb" opacity=".44" stroke-linecap="round"/><g fill="#ffe5a9"><circle cx="19" cy="39" r="1"/><circle cx="44" cy="47" r="1"/><circle cx="69" cy="41" r="1"/></g>'],
marble:[rad("glass",[[0,"#b6f1ed"],[.28,"#65c1c8"],[.62,"#25798f"],[.87,"#173c5a"],[1,"#5fc4c3"]])+g("ribbon","#b9fae9","#45a7b8","#1a657d")+rad("light",[[0,"#ecfff2"],[.48,"#b6f5ec"],[1,"#62c7ca"]]),
'<circle cx="42" cy="36" r="26" fill="url(#glass)" stroke="#2e7591"/><path d="M17 41q10-22 27-20 18 1 24 12-18-8-32 5-7 7-14 13 4-9 12-16-9 4-15 12Z" fill="url(#ribbon)" opacity=".87"/><path d="M26 55c24 3 37-4 40-17-1 15-17 27-32 21Z" fill="#6ce7d5" opacity=".55"/><path d="M22 29q4-11 14-13 5 0 3 3-9 3-12 12-3 4-5-2Z" fill="url(#light)"/><circle cx="41" cy="15" r="2" fill="#e7fff5"/><circle cx="53" cy="31" r="1.3" fill="#b1e9e6" opacity=".75"/><circle cx="31" cy="46" r="1" fill="#d7f5e6" opacity=".64"/>'],
badge:[metal+rad("enamel",[[0,"#729b78"],[.65,"#3f7364"],[1,"#234a46"]])+rad("pollen",[[0,"#fff3a5"],[.55,"#efc55b"],[1,"#a96b2c"]]),
'<ellipse cx="43" cy="38" rx="28" ry="23" transform="rotate(-19 43 38)" fill="#8f6036" stroke="#433121"/><ellipse cx="41" cy="34" rx="28" ry="23" transform="rotate(-19 41 34)" fill="url(#enamel)" stroke="url(#brass)" stroke-width="4"/><path d="M20 47q13 1 21-11t20-15M35 43q0-8-5-12m14 1q7-2 12 1m-6-5q0-6-4-10" stroke="#d4dba0" stroke-width="1.5" fill="none" stroke-linecap="round"/><g fill="url(#pollen)"><circle cx="29" cy="29" r="4.4"/><circle cx="46" cy="19" r="4.4"/><circle cx="59" cy="22" r="5"/><circle cx="55" cy="33" r="4"/><circle cx="26" cy="41" r="3.3"/></g><path d="M19 33q4-12 17-16m20 37 8-6" stroke="#fff1a9" opacity=".67" fill="none" stroke-linecap="round"/>'],
pebble:[rad("stone",[[0,"#b6a8c1"],[.52,"#796f93"],[.86,"#4b496d"],[1,"#30334f"]])+g("silver","#fff6dc","#c6d7e1","#839cb5"),
'<path d="M12 43q2-12 15-22 15-12 28-9 10 3 17 15 4 9-1 19-8 15-25 19-19 2-30-9-6-6-4-13Z" fill="#303047"/><path d="M12 39q3-11 16-21 14-9 28-8 11 4 16 15 5 12-5 23-10 13-31 13-14-2-21-9-5-5-3-13Z" fill="url(#stone)" stroke="#66647e"/><path d="M23 33q7-12 19-13-10 7-8 17t15 11q-13 8-23-1-7-5-3-14Z" fill="url(#silver)"/><path d="m54 22 1.6 4.5 4.4.8-4.3 1.1L54 33l-1.4-4.5-4.6-1.2 4.6-.9Zm8 15 .9 2.7 2.6.7-2.6.8-.9 2.8-.8-2.8-2.7-.8 2.7-.7Z" fill="#ead39d"/><path d="m17 37 4-6m31-15 4 1m-8 38 6-2m-32-2 4 2m37-7 3-3m-51-3 1 3" stroke="#cbbdd0" opacity=".6" fill="none" stroke-linecap="round"/>']
};
function vectorPicture(which){
 const n=words("span",null,"shop-art");
 if(!own(art,which)){
  n.innerHTML='<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle cx="32" cy="33" r="22" fill="#8e592c"/><circle cx="31" cy="31" r="21" fill="#ffc675" stroke="#64432d" stroke-width="3"/><circle cx="31" cy="31" r="16" fill="#ce8b45" stroke="#fff0aa" stroke-width="2"/><path d="m31 17 3.8 9.5L45 31l-10.2 3.8L31 45l-3.8-10.2L17 31l10.2-4.5Z" fill="#ffe699"/><path d="M31 21v20M21 31h20" stroke="#9b623f" stroke-width="1"/></svg>';
  return n;
 }
 const [defs,object]=art[which];
 const prefix="cache-shop-art-"+(++artSerial)+"-";
 const svg='<svg viewBox="0 0 84 72" aria-hidden="true" focusable="false"><defs>'+shade+defs+'</defs><ellipse cx="43" cy="63" rx="37" ry="8" fill="url(#shadow)"/>'+object+'</svg>';
 n.innerHTML=svg.replace(/id="([\w-]+)"|url\(#([\w-]+)\)/g,(_,id,ref)=>id?'id="'+prefix+id+'"':'url(#'+prefix+ref+')');
 return n;
}
const renderedWares=new Set(Object.values(shopItems).map(item=>item.art));
function picture(which){
 if(!renderedWares.has(which))return vectorPicture(which);
 const slot=words("span",null,"shop-art"),img=words("img",null,"trail-ware-render");
 img.alt="";img.decoding="async";img.width=400;img.height=336;img.draggable=false;
 img.addEventListener("error",()=>{img.remove();slot.append(...vectorPicture(which).childNodes);},{once:true});
 img.src=["gum-bookmark","owl-bead","ammonite","turtle-token","gum-button"].includes(which)?"trail-pam-"+which+".svg":"trail-shop-ware-"+which+".webp";
 slot.append(img);return slot;
}
const money=value=>value+" geocoin"+(value===1?"":"s");
const hideName=h=>h.label||shopItems[h.kind].name;
const whereName=k=>spaces[k]?spaces[k].place:"";
const sceneLabel=k=>spaces[k]?spaces[k].name+" · "+spaces[k].place:"";
const regionalMapName={au:"Map I · Australia",uk:"Map II · Mistwood",de:"Germany · Hazelbrook",us:"Map IV · United States",nl:"Netherlands · Silver Tide",sc:"Scotland · Heatherloch"};
const regionalMapFile={au:"trail-of-little-wonders.html",uk:"mistwood-expedition.html",us:"starlit-american-expedition.html",de:"little-wonders-expansion.html?trail=de",nl:"little-wonders-expansion.html?trail=nl",sc:"little-wonders-expansion.html?trail=sc"};
function regionalHideUrl(key){
 const where=own(spaces,key)&&spaces[key];
 const page=where&&regionalMapFile[where.region||"au"];
 return page?page+(page.includes("?")?"&":"?")+"v=six-map-spots-1#personal-hide="+key:"";
}
function regionalHideArrival(region,hash){
 const lead="#personal-hide=";
 if(!hash.startsWith(lead))return undefined;
 const key=hash.slice(lead.length),where=own(spaces,key)&&spaces[key];
 return region==="au"&&where&&!where.region?key:where?.region===region?where.stop:undefined;
}
function hideSpotUnlocked(key,progress){
 const where=own(spaces,key)&&spaces[key];
 if(!where)return false;
 if(!where.region||["au","de","nl","sc"].includes(where.region))return true;
 const uk=fromLocal("dolphintouch-mistwood-v1:"+encodeURIComponent(keyFor(progress?.player)));
 const access=window.TrailReset?.access(progress?.player,progress,uk);
 return access?.[where.region]??(progress?.won===true&&(where.region==="uk"||[0,1,2].every(i=>uk?.seals?.includes(i))));
}

/*
 * Context writes shop/inventory together. A method may refuse a write if the
 * explorer changed or storage is blocked. The game owns all backpack records.
 */
let workId=0;
function mountShopMusic(shop){
 const row=words("div",null,"trail-shop-music");
 const button=btn("♫ Shop music",toggle,"quiet");button.setAttribute("aria-pressed","false");
 button.title="Lantern-Lit Cottage · created by Dolphintouch with Suno";
 const note=words("span","","trail-shop-music-note");note.setAttribute("role","status");
 row.append(button,note);
 let media,ac,gain,run=0,timer=0,playing=false,pref=null;
 try{const v=sessionStorage.getItem("dolphintouch-shop-music");if(v==="yes"||v==="no")pref=v==="yes"}catch{}
 function prefer(v){pref=v;try{sessionStorage.setItem("dolphintouch-shop-music",v?"yes":"no")}catch{}}
 const master=()=>document.getElementById("field-sound-open")||document.getElementById("regionalSound");
 function level(){const v=parseFloat(document.getElementById("field-volume")?.value);return master()?.getAttribute("aria-pressed")==="true"&&Number.isFinite(v)?(.16+.4*v/100)*.6:.32;}
 function ramp(v,sec){
  if(gain&&ac){const now=ac.currentTime,g=gain.gain;if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(now);else{g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);}g.linearRampToValueAtTime(v,now+sec)}
  else if(media){try{media.volume=v}catch{}}
 }
 function state(on){playing=on;button.setAttribute("aria-pressed",String(on));note.textContent=on?" · Playing softly":""}
 function audio(){
  if(media)return media;
  media=new Audio();media.src="lantern-lit-cottage.mp3?v=1";media.loop=true;media.preload="none";
  try{const AC=window.AudioContext||window.webkitAudioContext;if(AC){ac=new AC();gain=ac.createGain();gain.gain.value=0;ac.createMediaElementSource(media).connect(gain).connect(ac.destination);}}catch{gain=null}
  return media;
 }
 function stop(immediate=false){
  ++run;clearTimeout(timer);state(false);if(!media)return;
  ramp(0,immediate?0:.45);const pause=()=>media.pause();
  if(immediate||!gain)pause();else timer=setTimeout(pause,465);
 }
 function play(){
  if(!shop.open||document.hidden||playing)return;
  clearTimeout(timer);const token=++run;const bed=audio();state(true);
  ac?.resume().catch(()=>{});ramp(level(),1.1);
  bed.play().then(()=>{if(token!==run&&!playing)bed.pause()}).catch(()=>{if(token===run){stop(true);note.textContent=" · Tap to try again";}});
 }
 function toggle(){prefer(!playing);if(playing)stop();else play()}
 function open(browse){
  let scenic=false;try{scenic=sessionStorage.getItem("dolphintouch-scenic-music")==="yes"}catch{}
  if(browse&&(pref===true||(pref!==false&&(master()?.getAttribute("aria-pressed")==="true"||scenic))))play();
 }
 shop.addEventListener("close",()=>stop());shop.addEventListener("cancel",()=>stop());
 new MutationObserver(()=>{if(!shop.open)stop()}).observe(shop,{attributes:true,attributeFilter:["open"]});
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stop(true);else if(shop.open)open(true)});
 window.addEventListener("pagehide",()=>stop(true));
 document.addEventListener("input",e=>{if(playing&&e.target.id==="field-volume")ramp(level(),.12)});
 // Mute with the game's own sound control, if it is changed while shopping.
 document.addEventListener("click",e=>{if(playing&&e.target.closest?.("#field-sound-open,#regionalSound"))queueMicrotask(()=>{if(master()?.getAttribute("aria-pressed")==="false"){prefer(false);stop(true)}})});
 return {row,open};
}

function mount(ctx) {
 const suffix=workId++ ? "-"+workId : "";
 const storeRegion=ctx.retailOnly?ctx.region:"au";
 const available=item=>!!item&&(!item.region||item.region===storeRegion);
 const sharedHides=ctx.retailOnly?null:window.TrailSharedHides?.mount({name:ctx.name});
 const shop=words("dialog",null,"trail-cache-shop");shop.setAttribute("aria-labelledby","trail-shop-title"+suffix);shop.id="trail-cache-shop"+suffix;
 const heading=words("h2",ctx.title||"Crossroads Cache Shop");heading.id="trail-shop-title"+suffix;
 const header=words("header",null,"trail-shop-head"),closeShop=btn("Back to the trail",()=>shop.close(),"quiet");
 header.append(heading,closeShop);
 const music=mountShopMusic(shop);
 const purse=words("p",null,"trail-shop-purse"),lead=words("p",ctx.lead||"Find geocoins along the trail or earn them by recording nature finds, wildlife, and main caches. Your hides stay private unless you share a public copy. Choose “Look for shared explorer hides” at Lanternwood Creek Bank, Moonwater Shoreline or Starlight Wildflower Track.","trail-shop-lead");
 const status=words("p",null,"trail-shop-status");status.setAttribute("role","status");status.tabIndex=-1;
 const nav=words("div",null,"trail-shop-nav"),body=words("div",null,"trail-shop-body");
 const counter=words("section",null,"trail-shop-counter");
 const interior=words("img");if(ctx.art?.src||!ctx.retailOnly)interior.src=ctx.art?.src||"crossroads-pam-shop.webp";
 interior.alt=ctx.art?.alt||"Pam, a smiling brushtail possum in a green apron with golden wattle by her ear, waits behind the timber counter.";
 const greeting=words("div",null,"trail-shop-greeting");
 greeting.append(words("h3",ctx.art?.title||"Meet Pam the Possum"),words("p",ctx.art?.greeting||"“Welcome in! I’m Pam. There are things to tuck in a cache, and empty hides ready for a trail of their own.”"));
 if(interior.hasAttribute("src"))counter.append(interior,greeting);
 window.TrailShopkeeperMotion?.mount(shop,interior);
 const tabs=["Browse the shelves","Stock and place your hides"];
 const tabButtons=tabs.map((t,i)=>btn(t,()=>{tab=i;status.textContent="";renderShop();body.focus({preventScroll:true});nav.scrollIntoView({block:"start",behavior:"instant"});},"quiet"));
 nav.append(...tabButtons);
 body.tabIndex=-1;
 shop.append(header,music.row,purse);if(counter.hasChildNodes()){
   const counterToggle=btn("More room for shelves",()=>{counter.hidden=!counter.hidden;lead.hidden=counter.hidden;counterToggle.textContent=counter.hidden?"Show the shopkeeper":"More room for shelves";counterToggle.setAttribute("aria-expanded",String(!counter.hidden))},"quiet pam-counter-toggle");counterToggle.setAttribute("aria-expanded","true");header.append(counterToggle);shop.append(counter);
  }if(!ctx.retailOnly||ctx.localWorkshop)shop.append(nav);shop.append(lead,body,status);
 document.body.append(shop);
 const visitor=words("dialog",null,"trail-cache-shop trail-personal-hide");visitor.setAttribute("aria-labelledby","trail-personal-hide-title"+suffix);
 document.body.append(visitor);
 let owner="",tab=0,shelfKey="treasures",shelfPage=0,opener,hideOpener,at="",foot,markers;
 const shelfSize=2;
 const get=()=>read(ctx.shop());
 const update=()=>{if((at||at===0)&&foot&&markers){if(ctx.retailOnly)renderPersonal(at,foot,markers);else renderScene(at,foot,markers)}updatePurse();};
 function openShop(e,initialTab=0){
  if(shop.open)return;owner=keyFor(ctx.name());tab=initialTab;opener=e?.currentTarget||document.activeElement;
  status.textContent="";renderShop();shop.showModal();shop.scrollTop=0;closeShop.focus();music.open(initialTab===0);
 }
 function assign(message){status.textContent=message||"";renderShop();update();status.focus({preventScroll:true});}
 function transaction(action,expected=owner){
  const result=ctx.transact(expected,(shopRaw,swaps,progress)=>{
   const saved=read(shopRaw),credit=stockBalance(saved,progress,expected);
   const msg=action(saved,swaps,credit);
   return msg.ok?{shop:saved,details:msg.details,message:msg.message}:msg;
  });
  return result||{ok:false,message:"The browser could not save this change."};
 }
 function run(action){
  const result=transaction(action);assign(result.message);return result.ok;
 }
 function buy(k) {
  const item=own(shopItems,k)?shopItems[k]:null;
  if(!available(item)){assign("That keepsake is only sold in its home shop.");return;}
  run((data,swaps,credit)=>{
   if(credit<item.price)return {ok:false,message:"You need "+money(item.price-credit)+" more."};
   if(item.kind==="hide"){
    if(data.hides.some(h=>h.kind===k))return {ok:false,message:"You already own this hide."};
    data.hides.push({kind:k,label:"",at:"",stuff:[],signed:false});
   }else{
    if(data.stock[k]>=8)return {ok:false,message:"That shelf of your swag pouch is full."};
    data.stock[k]++;
   }
   data.spent+=item.price;
   return {ok:true,message:item.name+(item.kind==="hide"?" is ready to stock in your workshop.":" is in your Hide supplies pocket.")};
  });
 }
 function renderPicnicShelf(data,credit,items){
  if(storeRegion!=="au"||ctx.retailOnly)return;
  body.append(words("p","Optional supplies for a creek or sunset picnic. They don’t affect your energy or progress."));
  const shelf=words("div",null,"trail-shop-shelf pam-paged-shelf");
  for(const [key,item] of items){
   const owned=data.provisions[key],card=words("article",null,"trail-shop-wares"),art=words("span",null,"shop-art"),img=words("img",null,"trail-ware-render");
   img.src=item.image;img.alt="";art.append(img);
   const add=btn(owned?"In your backpack":"Buy for "+money(item.price),()=>run((next,swaps,availableCoins)=>{
    if(next.provisions[key])return {ok:false,message:"That’s already in your backpack."};
    if(availableCoins<item.price)return {ok:false,message:"You need "+money(item.price-availableCoins)+" more."};
    next.provisions[key]=true;next.spent+=item.price;
    return {ok:true,message:item.name+" packed in your backpack. Find the picnic break at Lanternwood Creek Bank."};
   }),"trail-shop-buy");
   add.disabled=owned||credit<item.price;
   add.setAttribute("aria-label",owned?item.name+" in your backpack":"Buy "+item.name.toLowerCase()+" for "+money(item.price));
   card.append(art,words("h4",item.name),words("p",item.description),add);shelf.append(card);
  }
  body.append(shelf);
 }
 function renderStore(data,credit){
  const wares=Object.entries(shopItems).filter(([,item])=>available(item));
  const groups=[
   ...(storeRegion==="au"&&!ctx.retailOnly?[{key:"picnic",label:"Picnic supplies",items:Object.entries(picnicWares)}]:[]),
   {key:"treasures",label:storeRegion==="au"?"Pam’s handmade treasures":"Shop exclusive",items:wares.filter(([,item])=>Boolean(item.region))},
   {key:"hides",label:"Cache hides",items:wares.filter(([,item])=>item.kind==="hide")},
   {key:"swag",label:"Swag for your own hides",items:wares.filter(([,item])=>item.kind==="swag"&&!item.region)}
  ].filter(g=>g.items.length);
  const group=groups.find(g=>g.key===shelfKey)||groups[0];shelfKey=group.key;
  const pages=Math.max(1,Math.ceil(group.items.length/shelfSize));shelfPage=Math.min(shelfPage,pages-1);
  const navigation=words("div",null,"pam-shelf-navigation");
  const label=words("label","Choose a shelf"),select=words("select");select.setAttribute("aria-label","Choose a shop shelf");
  for(const g of groups){const option=words("option",g.label+" · "+g.items.length+" items");option.value=g.key;select.append(option)}
  select.value=shelfKey;select.addEventListener("change",()=>{shelfKey=select.value;shelfPage=0;renderShop();body.querySelector("select")?.focus({preventScroll:true})});label.append(select);
  const controls=words("div",null,"pam-shelf-pages"),prev=btn("‹",()=>{shelfPage--;renderShop();body.querySelector(".pam-shelf-pages button:not(:disabled)")?.focus({preventScroll:true})},"quiet"),next=btn("›",()=>{shelfPage++;renderShop();body.querySelector(".pam-shelf-pages button:not(:disabled)")?.focus({preventScroll:true})},"quiet");
  prev.setAttribute("aria-label","Previous shelf page");next.setAttribute("aria-label","Next shelf page");prev.disabled=shelfPage===0;next.disabled=shelfPage===pages-1;
  controls.append(prev,words("strong",(shelfPage+1)+" / "+pages),next);
  navigation.append(label,controls);body.append(navigation);
  const items=group.items.slice(shelfPage*shelfSize,(shelfPage+1)*shelfSize);
  if(group.key==="picnic"){renderPicnicShelf(data,credit,items);return;}
  const shelf=words("div",null,"trail-shop-shelf pam-paged-shelf");
  for(const [key,item] of items){
    const kind=item.kind;
    const card=words("article",null,"trail-shop-wares");
    const h=words("h4",item.name),p=words("p",item.detail),owned=kind==="hide"&&data.hides.some(d=>d.kind===key);
    const count=kind==="swag"?data.stock[key]:0;
    const add=btn(owned?"In your workshop":"Buy for "+money(item.price),()=>buy(key),"trail-shop-buy");
    add.disabled=owned||credit<item.price||count>=8;
    add.setAttribute("aria-label",owned?item.name+" in your workshop":"Buy "+item.name+" for "+money(item.price));
    card.append(picture(item.art),h,p,add);
    if(item.region)card.append(words("small","Keep it in your pouch or pack it into a personal hide."));
    if(count)card.append(words("small",count+" in your Hide supplies pocket"));
    shelf.append(card);
  }
  body.append(shelf);
 }
 function contentInfo(item){return item.from==="shop"?shopItems[item.id]:ctx.describe(item.id);}
 function openContents(list,h,editable){
  if(!h.stuff.length){list.append(words("li","Nothing inside yet."));return;}
  h.stuff.forEach((item,i)=>{
   const desc=contentInfo(item);
   if(!desc)return;
   const li=words("li",null,"trail-hide-content");
   if(desc.art)li.append(picture(desc.art));
   if(desc.image){const im=words("img");im.src=desc.image;im.alt="";li.append(im);}
   li.append(words("span",desc.name));
   if(editable){
    const back=btn("Take back",()=>run((data,swaps)=>{
     const next=data.hides.find(q=>q.kind===h.kind),held=next?.stuff[i];
     if(!next||next.at||held?.id!==item.id||held?.from!==item.from)return {ok:false,message:"That item moved. Try opening the workshop again."};
     if(held.from==="trail"){
      if(swaps.puzzleStash.length>=15)return {ok:false,message:"Your backpack swap pocket is full."};
      swaps.puzzleStash.push(held.id);
     }else{
      if(data.stock[held.id]>=8)return {ok:false,message:"Your Hide supplies pocket is full."};
      data.stock[held.id]++;
     }
     next.stuff.splice(i,1);
     return {ok:true,message:desc.name+" is back with you."};
    }),"quiet");
    back.setAttribute("aria-label","Take back "+desc.name);li.append(back);
   }
   list.append(li);
  });
 }
 function itemPicker(data,hide){
  const wrap=words("div",null,"trail-stock-controls"),select=words("select");
  select.setAttribute("aria-label","Choose a swap for "+hideName(hide));
  const option=(value,t)=>{const n=words("option",t);n.value=value;return n;};
  select.append(option("","Choose something to tuck inside"));
  const owned=words("optgroup");owned.label="Your shop swag";
  for(const [k,count] of Object.entries(data.stock))if(count>0)owned.append(option("shop:"+k,shopItems[k].name+" ("+count+")"));
  const swaps=words("optgroup");swaps.label="From your backpack swap pocket";
  for(const v of ctx.listSwaps())swaps.append(option("trail:"+v.slot+":"+v.id,v.name));
  if(owned.children.length)select.append(owned);
  if(swaps.children.length)select.append(swaps);
  const add=btn("Add to hide",()=>{
   const [kind,k,id]=select.value.split(":");
   if(!k)return;
   run((m,stash)=>{
    const box=m.hides.find(h=>h.kind===hide.kind);
    if(!box||box.at||box.stuff.length>=shopItems[box.kind].capacity)return {ok:false,message:"There’s no room to add that."};
    if(kind==="trail"){
     const i=Number(k),type=Number(id);
     if(stash.puzzleStash[i]!==type||ctx.isClipped(type))return {ok:false,message:"That swap moved or is clipped to your backpack. Nothing was taken."};
     stash.puzzleStash.splice(i,1);box.stuff.push({from:"trail",id:type});
    }else if(own(shopItems,k)&&shopItems[k].kind==="swag"&&m.stock[k]>0){
     m.stock[k]--;box.stuff.push({from:"shop",id:k});
    }else return {ok:false,message:"That item isn’t in the pouch."};
    return {ok:true,message:"Swag tucked into "+hideName(box)+"."};
   });
  },"trail-shop-buy");
  add.disabled=true; select.addEventListener("change",()=>{add.disabled=!select.value;});
  if(select.options.length>1)wrap.append(select,add);
  else wrap.append(words("p","No loose swaps to add yet. Buy swag or earn a few spare swaps along the way."));
  wrap.append(words("small","Your active swap and anything clipped to the backpack stay with you."));
  return wrap;
 }
 function placePicker(data,hide){
  const box=words("div",null,"trail-place-controls"),select=words("select");
  select.setAttribute("aria-label","Choose a hiding spot for "+hideName(hide));
  const stub=words("option","Choose an approved hiding spot");stub.value="";
  select.append(stub);
  const regionOrder=[ctx.region||"au",...Object.keys(regionalMapName).filter(r=>r!==(ctx.region||"au"))];
  for(const region of regionOrder){
   const group=words("optgroup");group.label=regionalMapName[region];
   for(const [key,where] of Object.entries(spaces)){
    if((where.region||"au")!==region||data.hides.some(h=>h.at===key)||!hideSpotUnlocked(key,ctx.progress()))continue;
    const o=words("option",sceneLabel(key));o.value=key;group.append(o);
   }
   if(group.children.length)select.append(group);
  }
  const place=btn("Place this hide",()=>{
   const location=select.value,current=keyFor(ctx.name());
   if(!location||current!==owner)return;
   if(run(m=>{
    const h=m.hides.find(h=>h.kind===hide.kind);
    if(!h||h.at||!h.stuff.length||!hideSpotUnlocked(location,ctx.progress())||m.hides.some(q=>q.at===location))return {ok:false,message:"That spot isn’t available."};
    h.at=location;return {ok:true,message:hideName(h)+" placed at "+sceneLabel(location)+"."};
   })){shop.close();visitPlaced(location);}
  },"trail-shop-buy");
  place.disabled=true;select.addEventListener("change",()=>{place.disabled=!select.value;});
  if(select.options.length>1)box.append(select,place);
  else box.append(words("p","No open hiding spots on the maps you’ve unlocked."));
  return box;
 }
 function visitPlaced(key){
  if((!spaces[key]?.region||spaces[key]?.region==="au")&&!ctx.retailOnly){ctx.visit(spaces[key]?.stop??key);return;}
  const url=regionalHideUrl(key);
  if(url){const target=new URL(url,location.href);if(target.pathname===location.pathname&&target.search===location.search){location.hash=target.hash;location.reload();}else location.assign(target.href);}
 }
 function renderWorkshop(data) {
  body.append(words("p","Name a container, tuck something inside it, then choose a spot on any unlocked map."));
  if(!data.hides.length){body.append(words("p","No containers yet. Browse the shop to pick your first hide."));return;}
  for(const h of data.hides){
   const card=words("article",null,"trail-workshop-hide"),cap=shopItems[h.kind].capacity;
   const top=words("div",null,"trail-workshop-top");
   const title=words("h4",hideName(h));
   top.append(picture(shopItems[h.kind].art),title,words("span",h.stuff.length+" / "+cap+" swaps inside","trail-workshop-count"));
   const list=words("ul",null,"trail-hide-contents");
   openContents(list,h,!h.at);card.append(top,list);
   if(h.at){
    card.append(words("p","Placed at "+sceneLabel(h.at)+(spaces[h.at].region?" · "+regionalMapName[spaces[h.at].region]+".":".")));
    card.append(btn("Visit this hide",()=>{shop.close();visitPlaced(h.at);},"trail-shop-buy"));
    if(ctx.retailOnly&&!spaces[h.at].region){
     const manage=words("a","Manage sharing or bring it back on Map I","quiet trail-pouch-go");
     manage.href="trail-of-little-wonders.html?v=hide-workshop-1#cache-workshop";card.append(manage);
    }else card.append(btn("Bring it back to the workshop",async e=>{
     const control=e.currentTarget;control.disabled=true;
     let release;
     try{release=spaces[h.at].region?{ok:true}:await sharedHides?.beforeRecall(h.kind)}catch{release={ok:false,message:"Couldn’t remove any public listing. Nothing moved."}}
     finally{control.disabled=false}
     if(release?.ok===false){assign(release.message||"Your explorer changed. Nothing moved.");return;}
     run(m=>{
      const box=m.hides.find(q=>q.kind===h.kind);if(!box||!box.at)return {ok:false,message:"This hide is already in the workshop."};
      box.at="";return {ok:true,message:"The container and all its swag are back in the workshop."};
     });
    },"quiet"));
    if(!spaces[h.at].region)sharedHides?.workshop(card,h,kind=>get().hides.find(item=>item.kind===kind));
    else card.append(words("small","This hide is private to your explorer."));
   }else{
    const input=words("input"),rename=btn("Save name",()=>run(m=>{
     const k=m.hides.find(q=>q.kind===h.kind);if(!k)return {ok:false,message:"This hide isn’t available."};
     k.label=goodName(input.value);return {ok:true,message:"Hide name saved."};
    }),"quiet");
    input.value=h.label||"";input.placeholder=shopItems[h.kind].name;input.type="text";input.maxLength=32;input.setAttribute("aria-label","Name for "+shopItems[h.kind].name);
    const nameControls=words("div",null,"trail-stock-controls");nameControls.append(input,rename);card.append(nameControls);
    if(h.stuff.length<cap)card.append(itemPicker(data,h));
    if(h.stuff.length)card.append(placePicker(data,h));
    else card.append(words("small","Add at least one swap before placing this hide."));
   }
   body.append(card);
  }
 }
 function renderShop(){
  const name=keyFor(ctx.name());
  if(shop.open&&name!==owner){shop.close();return;}
  const data=get(),credit=stockBalance(data,ctx.progress(),name);
  const sc=shop.scrollTop;
  heading.textContent=tab===1?"Hide workshop":ctx.title||"Crossroads Cache Shop";
  counter.style.display=tab===1?"none":"";
  lead.hidden=tab===1;
  closeShop.textContent=opener?.closest?.("#regionalBackpack,#stump-dialog")?"Back to backpack":"Back to the trail";
  purse.replaceChildren(picture("coin"),words("strong",money(credit)+" available"));
  tabButtons.forEach((b,i)=>b.setAttribute("aria-pressed",i===tab?"true":"false"));
  body.replaceChildren();if(tab===0)renderStore(data,credit);else renderWorkshop(data);
  shop.scrollTop=sc;
 }
 shop.addEventListener("close",()=>{const returnTo=opener?.isConnected?opener:at==="crossing"?(markers?.querySelector(".trail-shop-hut")||foot?.querySelector(".trail-shop-scene-action")):null;if(returnTo?.isConnected)returnTo.focus({preventScroll:true});opener=null;});
 function openHide(key,e){
  const src=get().hides.find(h=>h.at===key);
  if(!src||visitor.open)return;
  const expected=keyFor(ctx.name());
  hideOpener=e?.currentTarget||document.activeElement;
  visitor.replaceChildren();
  const title=words("h2",hideName(src));title.id="trail-personal-hide-title"+suffix;
  const close=btn("Back to the trail",()=>visitor.close(),"quiet");
  const h=words("header",null,"trail-shop-head");h.append(title,close);
  const artBox=words("div",null,"trail-visit-art");artBox.append(picture(shopItems[src.kind].art));
  const list=words("ul",null,"trail-hide-contents");
  openContents(list,src,false);
  visitor.append(h,words("p",sceneLabel(key)+" · Personal virtual hide"),artBox,list);
  const signPersonal=nickname=>{
   const name=goodName(nickname);
   if(!name)return {ok:false,message:"Choose a trail nickname to keep in your log."};
   const r=transaction(m=>{
    const target=m.hides.find(q=>q.at===key&&q.kind===src.kind);
    if(!target)return {ok:false,message:"This hide is no longer here."};
    if(target.signed)return {ok:false,message:"This hide was signed earlier. Reopen the log to view it."};
    target.signed=true;target.signedName=name;return {ok:true,message:"Your nickname is saved in your personal log."};
   },expected);
   if(r.ok){update();return {...r,entry:{nickname:name}};}return r;
  };
  const parchment=window.TrailHideScroll?.mount({host:visitor,nickname:ctx.name(),validate:goodName,
   localEntry:src.signed&&src.signedName?{nickname:src.signedName}:null,legacy:src.signed&&!src.signedName,
   current:()=>visitor.open&&keyFor(ctx.name())===expected,sign:signPersonal});
  if(!parchment)visitor.append(words("p","The logbook couldn’t open. Reload the trail and try again.","trail-shop-status"));
  visitor.showModal();close.focus();
 }
 visitor.addEventListener("close",()=>{if(hideOpener?.isConnected)hideOpener.focus({preventScroll:true});hideOpener=null;});
 function pickup(key){
  const expected=keyFor(ctx.name()),coin="loose-"+key;
  const result=transaction(m=>{
   if(!own(foundCoins,key)||m.earned.includes(coin))return {ok:false,message:"You’ve already picked up those geocoins here."};
   m.earned.push(coin);return {ok:true,message:"Two geocoins found at "+foundCoins[key].name+"."};
  },expected);
  ctx.say(result.message||"The browser couldn’t save the coin pickup.");
  if(result.ok){update();ctx.focusStage();}
 }
 function marker(target,label,pic,x,y,fn){
  const pin=btn(null,fn,"trail-shop-pin");pin.dataset.shopHook="1";pin.append(picture(pic));pin.style.left=x+"%";pin.style.top=y+"%";
  pin.setAttribute("aria-label",label);pin.title=label;target.append(pin);
 }
 function sceneAction(label,fn){
  const a=btn(label,fn,"quiet trail-shop-scene-action");a.dataset.shopHook="1";foot.append(a);
 }
 function renderGladeStars(actions,pins){
  let found=gladeStars.map(id=>get().earned.includes(id));
  const glow=gladeStars.map((_,i)=>{
   const light=words("span",null,"glade-star-light");
   light.dataset.shopHook="1";light.dataset.star=String(i);
   light.setAttribute("aria-hidden","true");pins.append(light);return light;
  });
  const count=()=>found.filter(Boolean).length;
  function refresh(){
   found=gladeStars.map(id=>get().earned.includes(id));
   glow.forEach((light,i)=>light.classList.toggle("collected",found[i]));
   action.textContent=count()===2?"Trail stars collected · 2/2":"Collect a trail star · "+count()+"/2";
   hit.title=count()===2?"Both trail stars are collected":"Tap either gold star in the path";
  }
  function collect(i){
   if(at!=="glade")return;
   refresh();
   if(i<0){i=found.indexOf(false);}
   if(i<0){ctx.say("Both trail stars are already in your collection.");return;}
   if(found[i]){ctx.say(count()===2?"Both trail stars are already in your collection.":"You’ve collected that one. Look for the other gold star.");return;}
   const result=transaction(m=>addTrailStar(m,gladeStars[i]),keyFor(ctx.name()));
   refresh();
   ctx.say(result.message||"The trail star couldn’t be saved.");
   if(result.ok){
    const box=glow[i];box.classList.remove("picked");void box.offsetWidth;box.classList.add("picked");updatePurse();
   }
  }
  const hit=btn(null,e=>{
   if(!e.detail){collect(-1);return;}
   const bounds=pins.getBoundingClientRect(), y=(e.clientY-bounds.top)/bounds.height;
   collect(y<.93?0:1);
  },"glade-star-hit");
  hit.dataset.shopHook="1";hit.setAttribute("aria-label","Collect a gold trail star from the stepping stones");pins.append(hit);
  const action=btn("",()=>collect(-1),"quiet glade-star-action");action.dataset.shopHook="1";actions.append(action);
  refresh();
 }
 function renderScene(key,actions,pins){
  at=key;foot=actions;markers=pins;
  for(const box of [foot,markers])box.querySelectorAll("[data-shop-hook],[data-trail-star]").forEach(n=>n.remove());
  if(key==="crossing"){
   const hut=btn(null,openShop,"trail-shop-hut");
   hut.dataset.shopHook="1";hut.setAttribute("aria-label","Visit the Crossroads Cache Shop");
   const exterior=words("img");exterior.src="crossroads-cache-hut.webp";exterior.alt="";exterior.draggable=false;
   hut.append(exterior,words("span","Cache Shop"));markers.append(hut);
   sceneAction("Visit the Crossroads Cache Shop",openShop);
  }
  const data=get(),coin=foundCoins[key],found=data.earned.includes("loose-"+key);
  if(coin&&!found){
   const grab=()=>pickup(key);
   marker(markers,"Pick up two geocoins","coin",coin.x,coin.y,grab);
   sceneAction("Pick up two geocoins",grab);
  }
  placedMarkers("au",key,foot,markers,data);
  if(key==="glade")renderGladeStars(foot,markers);
  else renderTrailStar({region:"au",stop:key,spots:markers,readShop:()=>ctx.shop(),
   change:id=>transaction(m=>addTrailStar(m,id),keyFor(ctx.name())),onCollect:updatePurse});
  sharedHides?.scene(key,foot,markers);
 }
 let purseLine,goBtn;
 function updatePurse(){
  if(!purseLine)return;
  purseLine.closest("details")?.dispatchEvent(new Event("trail-pouch-refresh"));
 }
 function pack(anchor){
  if(!anchor||purseLine)return;
  const setup=packPouch(anchor,()=>({data:get(),coins:stockBalance(get(),ctx.progress(),keyFor(ctx.name()))}),e=>openShop(e,1));
  purseLine=setup?.summary;goBtn=setup?.go;
  updatePurse();
 }
 function placedMarkers(region,stop,actions,pins,data){
  for(const hide of data.hides){
   const where=spaces[hide.at];if(!where||(where.region||"au")!==region||(where.stop??hide.at)!==stop)continue;
   const label="Open your hide: "+hideName(hide)+" · "+where.name,see=e=>openHide(hide.at,e);
   marker(pins,label,shopItems[hide.kind].art,where.x,where.y,see);sceneAction(label,see);
  }
 }
 function renderPersonal(stop,actions,pins){
  at=stop;foot=actions;markers=pins;
  for(const host of [actions,pins])host.querySelectorAll("[data-shop-hook]").forEach(n=>n.remove());
  placedMarkers(ctx.region,stop,actions,pins,get());
 }
 return {open:openShop,openWorkshop:e=>openShop(e,1),renderScene,renderPersonal,pack,updatePurse,beforeReset:()=>sharedHides?.beforeReset()};
}
function packPouch(anchor,load,action){
 if(!anchor||anchor.parentElement.querySelector(":scope > .trail-pack-shop-pouch"))return;
 const details=words("details",null,"trail-pack-shop-pouch"),summary=words("summary");
 const supplies=words("details",null,"trail-pack-shop-pouch trail-pack-hide-pocket"),supplyHead=words("summary");
 const status=words("small"),inventory=words("small"),grid=words("ul",null,"trail-pouch-grid");
 const starLine=words("p",null,"trail-star-pouch");
 summary.append(picture("coin"),words("strong","Shop pouch"),status);
 details.append(summary,starLine,words("p","Your containers and loose swag are in the Hide supplies pocket."));
 supplyHead.append(picture("tin"),words("strong","Hide supplies pocket"),inventory);
 supplies.append(supplyHead,words("p","Pick a container in the workshop, add at least one item, then choose a hiding spot."),grid);
 const go=typeof action==="string"?words("a","Pack or place a hide in the Map I workshop","quiet trail-pouch-go"):btn("Open Hide workshop",action,"quiet trail-pouch-go");
 if(typeof action==="string")go.href=action;
 supplies.append(go);anchor.after(details,supplies);
 function refresh(){
  const info=load()||{},data=read(info.data),loose=data.hides.filter(h=>!h.at),placed=data.hides.filter(h=>h.at);
  const swag=Object.entries(data.stock).filter(([,count])=>count>0),pieces=swag.reduce((sum,[,count])=>sum+count,0);
  status.textContent=Number.isFinite(info.coins)?money(info.coins):"";
  inventory.textContent=loose.length+" "+(loose.length===1?"container":"containers")+" · "+pieces+" loose "+(pieces===1?"item":"items");
  const count=starTotal(data);
  starLine.textContent="Trail stars: "+count+"/"+starCatalogCount+" · "+(count===starCatalogCount?"all found":count%2?"one more earns a geocoin":"every pair earns a geocoin");
  const row=(art,name,note)=>{const li=words("li"),copy=words("div");copy.append(words("strong",name),words("small",note));li.append(picture(art),copy);grid.append(li)};
  grid.replaceChildren();
  for(const h of loose)row(shopItems[h.kind].art,hideName(h),h.stuff.length?h.stuff.length+" packed inside":"Empty container");
  for(const [key,count] of swag)row(shopItems[key].art,shopItems[key].name,count+" loose");
  if(!loose.length&&!pieces)grid.append(words("li","Nothing loose in this pocket yet."));
  if(placed.length){
   const li=words("li",null,"trail-pouch-placed"),list=words("ul");
   li.append(words("strong","Placed on the trail"),list);
   for(const h of placed)list.append(words("li",hideName(h)+" · "+spaces[h.at].place+(spaces[h.at].region?" · "+regionalMapName[spaces[h.at].region]:"")));
   grid.append(li);
  }
 }
 for(const pocket of [details,supplies]){
  pocket.addEventListener("trail-pouch-refresh",refresh);pocket.addEventListener("toggle",()=>{if(pocket.open)refresh()});
 }
 const dialog=details.closest("dialog");
 if(dialog)new MutationObserver(()=>{if(dialog.open)refresh()}).observe(dialog,{attributes:true,attributeFilter:["open"]});
 window.addEventListener("storage",()=>{if(dialog?.open)refresh()});
 refresh();return {summary:status,go};
}
function regionalPouch(anchor,player,openWorkshop){
 packPouch(anchor,()=>{
  try{const p=JSON.parse(localStorage.getItem("dolphintouch-little-wonders-expedition")||"null");if(p&&keyFor(p.player)===keyFor(player))return {data:p.shop,coins:stockBalance(read(p.shop),p,keyFor(player))};}catch{}
  return {};
 },openWorkshop||"trail-of-little-wonders.html?v=hide-workshop-1#cache-workshop");
}
function preserveCoinsForReset(progress){const data=read(progress?.shop);stockBalance(data,progress,keyFor(progress?.player));return data;}
window.TrailCacheShop={read,mount,regionalPouch,preserveCoinsForReset,renderTrailStar,addTrailStar,regionalHideArrival,picnicWares,provisions:progress=>provisionFlags(progress?.shop)};
})();

