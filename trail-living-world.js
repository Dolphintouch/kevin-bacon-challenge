/* Optional living landscapes. New art and fictional local weather; no journal changes, saves, or gates. */
(()=>{"use strict";
const ROOT="assets/living-world/", seasons=["spring","summer","autumn","winter"],
  climates=["clear","mist","shower","cloud"], regionIds=["au","uk","us","de","nl","sc"];
const regionData={
 au:{title:"Banksia Rise",art:"moonlight-painted-coast-banksia-rise.webp",zone:"Australia/Brisbane",south:true,
  flowers:["Paper daisies","Flowering gum","Banksia flowers","Golden wattle"],flora:[90,92,15],summerFlora:[62,38,10],
  animals:["Laughing kookaburra","Brushtail possum"],dawn:[16,24,7.5],dusk:[63,29,9],
  notes:["A kookaburra is resting quietly among the gums.","A little possum ventures out along a gum branch as the evening settles."]},
 uk:{title:"Fern bank",art:"mistwood-walk-bank.webp",zone:"Europe/London",
  flowers:["Woodland bluebells","Oxeye daisies","Autumn rosehips","Snowdrops"],flora:[87,92,13],
  animals:["European robin","European hedgehog"],dawn:[43,57,7.7],dusk:[73,89,9],
  notes:["A little robin pauses near the mossy stones.","A hedgehog has ventured out by the ferns. Let it find its own way."]},
 us:{title:"Birch Backwater",art:"us-walk-savannah-4.webp",zone:"America/New_York",
  flowers:["Woodland phlox","Jewelweed","Native asters","Christmas fern"],flora:[23,94,13],
  animals:["Northern cardinal","Raccoon"],dawn:[42,63,8],dusk:[45,86,13],
  notes:["A northern cardinal rests on a little twig.","A raccoon searches quietly along the far edge of the bank."]},
 de:{title:"The Mossback Bridge",art:"assets/trail-exp-de-0.webp",zone:"Europe/Berlin",
  flowers:["Wood anemones","Foxgloves","Autumn asters","Snowdrops"],flora:[13,95,13],
  animals:["European blackbird","Roe deer"],dawn:[21,86,6.5],dusk:[84,42,5.5],
  notes:["A blackbird pauses on a low perch before the woods awaken.","A roe deer stands just within the shadowy woodland."]},
 nl:{title:"Marram Pass",art:"assets/trail-exp-nl-0.webp",zone:"Europe/Amsterdam",
  flowers:["Dune violets","Sea thrift","Sea asters and marram","Winter marram grass"],flora:[15,94,12],
  animals:["Eurasian skylark","European hare"],dawn:[58,76,6.5],dusk:[86,84,10],
  notes:["A skylark pauses among the slender dune grasses.","A hare is resting just beside the dune path."]},
 sc:{title:"Heather Brae",art:"assets/trail-exp-sc-0.webp",zone:"Europe/London",
  flowers:["Primroses","Bell heather","Autumn heather","Winter heather and grasses"],flora:[16,96,14],
  animals:["Meadow pipit","Red deer hind"],dawn:[44,91,7],dusk:[66,55,7.5],
  notes:["A tiny meadow pipit pauses on a moorland stone.","A red deer hind keeps to the distant hillside."]}
};
const weatherNames={clear:"Clear skies",mist:"Drifting mist",shower:"Passing shower",cloud:"Cloudlight"},
 weatherCopy={clear:"The air clears and little details emerge.",mist:"A silver veil drifts through the landscape.",shower:"A gentle rain darkens the path and then the light returns.",cloud:"The quiet light changes beneath a passing cloud."};
const cap=s=>s[0].toUpperCase()+s.slice(1);
const el=(tag,cls="",txt="")=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt)a.textContent=txt;return a;};
const button=(txt,fn)=>{const a=el("button","lw-control",txt);a.type="button";a.addEventListener("click",fn);return a};
const basename=s=>String(s||"").split(/[?#]/)[0].split("/").at(-1);
function monthFor(region,date=new Date()){try{return Number(new Intl.DateTimeFormat("en-US",{month:"numeric",timeZone:regionData[region].zone}).format(date))}catch{return date.getMonth()+1}}
function seasonFor(region,date=new Date()){
 const m=monthFor(region,date),north=seasons[(Math.floor((m%12)/3)+3)%4]; // Mar-May spring; Jun-Aug summer; Sep-Nov autumn; Dec-Feb winter
 return regionData[region].south?seasons[(seasons.indexOf(north)+2)%4]:north;
}
// The scene's month/season is factual; lighting and weather are an imagined quiet observation, not a forecast.
function defaultMoment(region,visit,date=new Date()){
 const phase=visit%2===0?"dawn":"dusk", weather=climates[(visit+regionIds.indexOf(region)+monthFor(region,date))%4];
 return {phase,weather,season:seasonFor(region,date),preview:false,enabled:true,visit};
}
const state=new Map(),counts=new Map();
let active=null,modal=null,lastScene="";
const isBookView=()=>new URLSearchParams(location.search).has("book-chapter");
const label=x=>`Living world · ${cap(x.season)} ${x.phase}`;
const atlasKinds=[...seasons,"dawn","dusk"],
 atlasWidthRatios={"au":{"spring":1.0682,"summer":1.0056,"autumn":1.0,"winter":1.0,"dawn":1.1576,"dusk":1.0},"uk":{"spring":1.0811,"summer":1.0,"autumn":1.0,"winter":1.0,"dawn":1.0,"dusk":1.0},"us":{"spring":1.0,"summer":1.0,"autumn":1.0,"winter":1.0,"dawn":1.3433,"dusk":1.0},"de":{"spring":1.0,"summer":1.0375,"autumn":1.0,"winter":1.0,"dawn":1.0,"dusk":1.118},"nl":{"spring":1.0,"summer":1.0,"autumn":1.0,"winter":1.0,"dawn":1.0,"dusk":1.0},"sc":{"spring":1.0,"summer":1.0198,"autumn":1.0,"winter":1.0,"dawn":1.0,"dusk":1.0909}}, atlasLoads=new Map();
function loadAtlas(region){
 if(!atlasLoads.has(region)){
  const im=new Image(),promise=new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=ROOT+region+".webp?v=1";if(im.complete&&im.naturalWidth)ok();});
  atlasLoads.set(region,promise);
 }
 return atlasLoads.get(region);
}
function sprite(region,kind,[x,y,width],cls){
 const node=el("div","lw-sprite "+cls),i=atlasKinds.indexOf(kind),adjust=atlasWidthRatios[region][kind];
 node.style.cssText=`left:${x}%;top:${y}%;width:${width*adjust}%;background-position:${(i%3)*50}% ${Math.floor(i/3)*100}%;background-image:url("${ROOT+region}.webp?v=1")`;
 loadAtlas(region).then(()=>{node.dataset.ready="true"},()=>{node.hidden=true});
 return node;
}
function setSceneGeometry(layer,img){
 const map=layer.querySelector(".lw-art-map");
 if(!map||!img?.naturalWidth||!img?.naturalHeight)return;
 const w=img.clientWidth,h=img.clientHeight;
 if(!w||!h)return;
 const fit=getComputedStyle(img).objectFit;
 let ww=w,hh=h;
 if(fit==="cover"||fit==="contain"){const scale=(fit==="contain"?Math.min:Math.max)(w/img.naturalWidth,h/img.naturalHeight);ww=img.naturalWidth*scale;hh=img.naturalHeight*scale;}
 map.style.width=ww+"px";map.style.height=hh+"px";map.style.left=(img.offsetLeft+(w-ww)/2)+"px";map.style.top=(img.offsetTop+(h-hh)/2)+"px";
}
function makeLayer(region,st,stage,img){
 const d=regionData[region],layer=el("div","lw-world");layer.setAttribute("aria-hidden","true");
 layer.dataset.phase=st.phase;layer.dataset.weather=st.weather;layer.dataset.season=st.season;
 const map=el("div","lw-art-map");map.append(sprite(region,st.season,st.season==="summer"&&d.summerFlora?d.summerFlora:d.flora,"lw-flora"),sprite(region,st.phase,d[st.phase],"lw-wildlife"));
 const tint=el("div","lw-light"),atmos=el("div","lw-atmosphere");
 if(st.weather==="shower")for(let i=0;i<13;i++){const drop=el("i","lw-raindrop");drop.style.cssText=`--x:${(i*19+6)%103}%;--y:${(i*13)%50-30}%;--delay:${-(i*17%29)/10}s`;atmos.append(drop)}
 layer.append(tint,map,atmos);stage.append(layer);
 setSceneGeometry(layer,img);
 const reflow=()=>setSceneGeometry(layer,img);
 img?.addEventListener("load",reflow);
 const ro=typeof ResizeObserver!=="undefined"?new ResizeObserver(reflow):null;ro?.observe(stage);
 let inView=true;
 const pause=()=>{layer.dataset.paused=String(document.hidden||!inView)};
 const io=typeof IntersectionObserver!=="undefined"?new IntersectionObserver(([e])=>{inView=e.isIntersecting;pause()},{threshold:0.03}):null;
 io?.observe(stage);document.addEventListener("visibilitychange",pause);pause();
 return {layer,remove(){io?.disconnect();ro?.disconnect();img?.removeEventListener("load",reflow);document.removeEventListener("visibilitychange",pause);layer.remove()}};
}
function regionState(region){return state.get(region)}
function currentDescription(region,st){
 const d=regionData[region],wild=d.notes[st.phase==="dawn"?0:1];
 const season=d.flowers[seasons.indexOf(st.season)];
 return `${wild} Look for ${season.toLowerCase()} on the path edge. ${weatherCopy[st.weather]}`;
}
function redrawStage(){
 if(!active||!active.stage.isConnected)return;
 const st=regionState(active.region);active.visual?.remove();active.visual=null;
 if(st.enabled)active.visual=makeLayer(active.region,st,active.stage,active.img);
 if(active.button?.isConnected){active.button.textContent=st.enabled?label(st):"Living world · Quiet view";active.button.title="Optional seasonal scenery and wildlife; nothing to collect";}
}
function closeModal(focus=true){
 if(!modal)return;const m=modal;modal=null;m.visual?.remove();
 if(m.dialog.open)m.dialog.close();m.dialog.remove();if(focus&&m.opener?.isConnected)m.opener.focus({preventScroll:true});
}
function modalRefresh(){
 if(!modal)return;
 const m=modal,st=regionState(m.region),d=regionData[m.region];m.visual?.remove();m.visual=null;
 if(st.enabled)m.visual=makeLayer(m.region,st,m.stage,m.img);
 m.heading.textContent=st.enabled?cap(st.season)+" "+st.phase+" at "+d.title:"Quiet view at "+d.title;
 m.info.textContent=st.enabled?`${weatherNames[st.weather]} · ${st.preview?"Season preview":"Regional calendar season"}`: "Original painting · Living effects off";
 m.story.textContent=st.enabled?currentDescription(m.region,st):"The original trail painting is unchanged. Turn the living scenery back on at any time.";
 m.wait.textContent=st.phase==="dawn"?"Wait for dusk":"Wait for dawn";
 m.weather.textContent="Let the weather change";
 m.season.textContent="Preview another season";
 m.reset.hidden=!st.preview;
 m.toggle.textContent=st.enabled?"Quiet original view":"Turn living world on";
 for(const b of [m.wait,m.weather,m.season])b.disabled=!st.enabled;
}
function update(region,fun){if(!state.has(region))return;fun(state.get(region));redrawStage();modalRefresh()}
function open(region,opener){
 closeModal(false);if(!active||active.region!==region)return;
 const d=regionData[region],dialog=el("dialog","lw-dialog");dialog.setAttribute("aria-labelledby","lw-heading");
 const head=el("header","lw-head"),h=el("h2");h.id="lw-heading";head.append(h,button("Return to trail",()=>closeModal()));
 const scenic=el("div","lw-preview"),img=el("img","lw-preview-art");img.src=d.art;img.alt=d.title+" landscape";scenic.append(img);
 const info=el("p","lw-info"),story=el("p","lw-story"),controls=el("div","lw-controls");
 const wait=button("",()=>update(region,s=>{s.phase=s.phase==="dawn"?"dusk":"dawn";s.weather=climates[(climates.indexOf(s.weather)+1)%climates.length]}));
 const weather=button("",()=>update(region,s=>{s.weather=climates[(climates.indexOf(s.weather)+1)%climates.length]}));
 const season=button("",()=>update(region,s=>{s.season=seasons[(seasons.indexOf(s.season)+1)%4];s.preview=s.season!==seasonFor(region)}));
 const reset=button("Return to current season",()=>update(region,s=>{s.season=seasonFor(region);s.preview=false}));
 const toggle=button("",()=>update(region,s=>{s.enabled=!s.enabled}));
 controls.append(wait,weather,season,reset,toggle);
 const note=el("p","lw-note","An imagined glimpse of regional wildlife and flowering seasons. Actual times vary with local conditions. Nothing is collected or added to your journal.");
 dialog.append(head,info,scenic,story,controls,note);document.body.append(dialog);
 modal={dialog,region,opener,heading:h,info,story,stage:scenic,img,wait,weather,season,reset,toggle,visual:null};
 dialog.addEventListener("cancel",e=>{e.preventDefault();closeModal()});dialog.addEventListener("close",()=>{if(modal?.dialog===dialog)closeModal()});
 try{dialog.showModal()}catch{closeModal(false);return;}
 modalRefresh();
}
function clearActive(){
 if(!active)return;closeModal(false);active.visual?.remove();active.button?.remove();active=null;
}
function scene({region,title,stage,controls,art}={}){
 const key=region+":"+title+":"+basename(art),same=key===lastScene;lastScene=key;
 const conf=regionData[region],eligible=conf&&title===conf.title&&basename(art)===basename(conf.art)&&stage&&controls?.isConnected&&!isBookView();
 if(!eligible){clearActive();return;}
 const img=stage.querySelector("#painted-img,#picture,#art");if(!img){clearActive();return;}
 if(!same||!state.has(region)){
  const visit=(counts.get(region)||0);counts.set(region,visit+1);
  const enabled=state.get(region)?.enabled!==false;
  state.set(region,{...defaultMoment(region,visit),enabled});
 }
 clearActive();
 const b=button(label(regionState(region)),()=>open(region,b));b.classList.add("lw-launch");b.dataset.trailTone="read";b.dataset.livingRegion=region;b.setAttribute("aria-haspopup","dialog");controls.appendChild(b);
 active={stage,img,region,button:b,visual:null};redrawStage();
}
window.TrailLivingWorld=Object.freeze({scene,seasonFor,defaultMoment,regionData});
})();
