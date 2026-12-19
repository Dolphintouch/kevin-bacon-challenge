"use strict";
(()=>{
 const trails={
  uk:[
   ["pool",63,76,"Feel behind the split slate","At Quiet pool, look for an unusually straight seam towards the water’s edge.","The Slate Folio",[["Dipper","Fast rocky stream"],["Wood sorrel","Damp woodland shade"],["Slate","Flat layers of stone"]],"Silver Stream token",3,"regional-pack-uk-1.webp"],
   ["log",67,82,"Check the hollow end of the log","At the Fallen Oak, look at the cut end of the wood already lying on the forest floor.","The Fallen Oak Folio",[["Red squirrel","Hazelnut nibbled open"],["Bluebell","Drooping blue bells"],["Red deer","Two halves of a hoofprint"],["Turkey-tail fungus","Striped fans on dead wood"]],"Fallen Oak medallion",3,"regional-pack-uk-0.webp"],
   ["crag",84,79,"Brush grit from the loose stone","At Compass Crag, below the compass stone, look for a flat edge breaking the line of the scree.","The Compass Crag Folio",[["Peregrine falcon","Dark moustache marking"],["Common heather","Tiny purple flowers"],["Map lichen","Yellow-green patches on rock"],["North","Opposite south"],["West","Opposite east"]],"Compass Crag star",4,"regional-pack-uk-3.webp"]
  ],
  us:[
   [5,71,54,"Search the driftwood at the foot of the willow","At Willow Inlet, look at the driftwood on the ground below a forked branch. Leave birds’ nests alone.","The Willow Inlet Folio",[["Great blue heron","Long legs for wading"],["Bald cypress","Woody knees by the water"],["Painted turtle","Basks on fallen wood"]],"Willow Scout compass",3,"regional-pack-us-0.webp"],
   [2,72,81,"Check the fallen pine cone beside the trunk","At the Old woodpecker tree, look down, not up: the case is on the sandy ground below the woodpecker’s tree.","The Longleaf Folio",[["Red-cockaded woodpecker","Black-and-white laddered back"],["Longleaf pine","Long needles in bundles"],["Eastern prickly pear","Flat spiny pads"],["Sand ripples","Little ridges made by wind"]],"Longleaf brass cone",3,"regional-pack-us-2.webp"],
   [1,78,82,"Lift the loose stone on the dry shore","At River shelf, search the dry edge of the water for a loose stone with a crescent notch.","The River Shelf Folio",[["Bald eagle","White head on an adult"],["Dogwood","Four white bracts around tiny flowers"],["River otter","Webbed tracks in silt"],["Firefly","Flashes at dusk"],["Quartz","Glassy mineral grains"]],"River Scout pin",4,"regional-pack-us-3.webp"]
  ]
 };
 const el=(tag,content,className)=>{
  const node=document.createElement(tag);
  if(content)node.textContent=content;
  if(className)node.className=className;
  return node;
 };
 const button=(copy,fn)=>{const b=el("button",copy);b.type="button";b.onclick=fn;return b};
 const shuffle=items=>{
  const out=items.slice();
  for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}
  return out;
 };
 let folio;
 function show(spec,kit,level){
  if(folio?.open)return;
  if(!folio){
   folio=el("dialog",null,"regional-folio trail-swag-dialog");
   folio.setAttribute("aria-labelledby","regional-folio-title");
   document.body.append(folio);
  }
  const [,,,,,title,pairs,prize,points]=spec,reward="match-"+level;
  const head=el("div",null,"trail-swag-head");
  const name=el("h2",title);name.id="regional-folio-title";
  const close=button("Back to the trail",()=>folio.close());close.autofocus=true;
  head.append(name,close);
  folio.replaceChildren(head,el("p","Optional puzzle · trade swag","trail-swag-eyebrow"));
  const status=el("p",null,"trail-swag-status");
  status.setAttribute("role","status");
  const claimed=()=>kit.hasSwag(reward);
  if(claimed()){
   status.textContent="Already collected: "+prize+".";
   folio.append(status);
  }else{
   folio.append(el("p","You spread the folio’s cards on a nearby stump. Tap a find, then tap its matching clue."));
   const stump=el("div",null,"regional-folio-stump");
   const table=el("div",null,"regional-folio-board");
   const left=el("div",null,"regional-folio-column"),right=el("div",null,"regional-folio-column");
   left.append(el("h3","Finds"));right.append(el("h3","Clues"));
   table.append(left,right);stump.append(table);folio.append(stump,status);
   const found=new Set(),choices=new Map(),clues=new Map();
   let picked=null;
   const claim=button("Pack the "+prize,()=>{
    if(!kit.awardSwag(null,level,reward)){
     status.textContent="Couldn’t save the reward. If your backpack is full, make room and come back to this hide.";
     return;
    }
    status.textContent="Packed: "+prize+" · "+points+" points. You can trade it at a cache.";
    close.focus({preventScroll:true});claim.disabled=true;
   });
   claim.hidden=true;folio.append(claim);
   const select=(i)=>{
    if(picked!==null)choices.get(picked).setAttribute("aria-pressed","false");
    picked=i;
    choices.get(i).setAttribute("aria-pressed","true");
    status.textContent="Find the clue for "+pairs[i][0]+".";
   };
   const match=i=>{
    if(picked===null){status.textContent="Choose a find from the left first.";return}
    if(picked!==i){status.textContent="Not a match. Try another clue.";return}
    const item=choices.get(i),clue=clues.get(i);
    [item,clue].forEach(b=>{b.disabled=true;b.classList.add("is-matched");b.textContent="✓ "+b.textContent});
    item.setAttribute("aria-pressed","false");picked=null;found.add(i);
    if(found.size===pairs.length){
     claim.hidden=false;
     status.textContent="All pairs matched. A small compartment clicks open.";
     claim.focus({preventScroll:true});
    }else{
     status.textContent=found.size+" of "+pairs.length+" matched.";
     left.querySelector("button:not(:disabled)")?.focus({preventScroll:true});
    }
   };
   pairs.forEach(([item],i)=>{
    const b=button(item,()=>select(i));b.setAttribute("aria-pressed","false");
    choices.set(i,b);left.append(b);
   });
   const indices=shuffle(pairs.map((_p,i)=>i));
   if(indices.every((n,i)=>n===i))indices.push(indices.shift());
   indices.forEach(i=>{const b=button(pairs[i][1],()=>match(i));clues.set(i,b);right.append(b)});
  }
  folio.showModal();
 }
 window.RegionalHiddenMatches={
  stock:region=>(trails[region]||[]).map((row,i)=>({key:"match-"+i,name:row[7],points:row[8],art:row[9],rewardOnly:true})),
  render({region,level,stop,arrival,spots,markers,kit,active}){
   const spec=trails[region]?.[level];
   if(!spec||!kit)return;
   const [place,x,y,label,hint]=spec;
   if(stop===arrival||stop===place){
    const details=el("details",null,"regional-folio-hint");
    details.append(el("summary","A rumour about a hidden folio"),el("p",hint));
    markers.append(details);
   }
   if(place!==stop)return;
   const run=()=>{if(active())show(spec,kit,level)};
   const pin=button("◌",run);pin.className="hotspot regional-folio-pin";
   pin.setAttribute("aria-label",label);pin.title=label;
   pin.style.setProperty("--x",x+"%");pin.style.setProperty("--y",y+"%");
   spots.append(pin);
   // Scene pin is deliberately small visually; the hit target remains 44px for touch.
  }
 };
})();
