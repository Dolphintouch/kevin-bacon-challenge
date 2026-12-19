"use strict";
(() => {
 const groveArt="moonlight-painted-moonheart.webp",chestArt="moonlight-chest-open.webp";
 const el=(tag,copy,cl)=>{const n=document.createElement(tag);if(copy)n.textContent=copy;if(cl)n.className=cl;return n};
 const button=(copy,fn,cl="quiet")=>{const b=el("button",copy,cl);b.type="button";b.addEventListener("click",fn);return b};
 const image=src=>new Promise(resolve=>{const n=new Image();n.onload=()=>resolve(n);n.onerror=()=>resolve(null);n.src=src});
 let active;
 function artwork(canvas,name,nature,art){
  const c=canvas.getContext("2d"),w=canvas.width,h=canvas.height;
  const box=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(x,y,a,b)};
  const type=(text,x,y,size,color,font="Georgia",max=1300)=>{
   c.fillStyle=color;c.font=size+"px "+font;c.textAlign="center";c.fillText(text,x,y,max);
  };
  const stroke=(x,y,a,b,color,width)=>{c.strokeStyle=color;c.lineWidth=width;c.strokeRect(x,y,a,b)};
  const page=c.createRadialGradient(800,570,160,800,570,1040);
  page.addColorStop(0,"#fff9e8");page.addColorStop(.65,"#f8edd4");page.addColorStop(1,"#cba66c");
  box(0,0,w,h,page);stroke(22,22,1556,1056,"#6c4d2a",3);stroke(34,34,1532,1032,"#997447",2);
  const x=52,y=52,bw=1496,bh=290;
  const sky=c.createLinearGradient(0,52,0,342);sky.addColorStop(0,"#151d3a");sky.addColorStop(1,"#465066");box(x,y,bw,bh,sky);
  if(art){
   const sh=Math.min(art.height,art.width*bh/bw);
   c.drawImage(art,0,Math.max(0,(art.height-sh)*.29),art.width,sh,x,y,bw,bh);
   box(x,y,bw,bh,"rgba(6,14,34,.42)");
  }
  stroke(x,y,bw,bh,"#987848",2);
  const points=[[610,171],[657,122],[727,128],[800,177],[873,128],[943,122],[990,171],[958,230],[800,313],[642,230],[610,171]];
  c.lineWidth=2;c.strokeStyle="#f4dba4";c.beginPath();points.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.stroke();
  points.slice(0,-1).forEach(([a,b],i)=>{c.save();c.shadowBlur=19;c.shadowColor="#ffdd90";c.fillStyle="#fff4d3";c.beginPath();c.arc(a,b,i===3||i===8?5:3.5,0,Math.PI*2);c.fill();c.restore()});
  type("D O L P H I N T O U C H   •   A U S T R A L I A   •   M A P   I",800,405,22,"#604a33","sans-serif");
  type("Moonlight Expedition",800,506,95,"#232b48");
  type("T R A I L   C E R T I F I C A T E",800,558,27,"#76502d","sans-serif");
  type("Presented to",800,632,28,"#634b36");
  type(name,800,716,76,"#292940","Georgia",1290);
  type("You signed the trail logbooks and opened the final cache.",800,779,32,"#4e4033");
  const naturalist=nature.total>0&&nature.done===nature.total;
  function seal(cx,headline,subtitle,ribbon){
   c.beginPath();c.roundRect(cx-260,829,520,112,15);c.fillStyle=ribbon;c.fill();
   c.strokeStyle="#d9b767";c.lineWidth=2;c.stroke();
   type(headline,cx,879,32,"#fff5d9","Georgia",478);type(subtitle,cx,911,19,"#f5ddb0","sans-serif",478);
  }
  seal(naturalist?513:800,"Experienced Trail Cacher","M O O N L I G H T   E X P E D I T I O N","#252d47");
  if(naturalist)seal(1087,"Field Naturalist",nature.done+"/"+nature.total+"  N A T U R E   F I N D S","#6c4c24");
  type("Every kindness travels.",800,997,29,"#524032","italic Georgia");
  type("An in-game award from The Trail of Little Wonders, not an official geocaching credential.",800,1036,20,"#594635","sans-serif");
 }
 function open({name,nature,opener,celebrate=false}){
  if(active?.open)return;
  const d=el("dialog",null,"moonheart-certificate");active=d;
  d.setAttribute("aria-labelledby","moonheart-certificate-title");
  const title=el("h2","Moonlight Expedition Certificate");title.id="moonheart-certificate-title";
  const close=button("Back to the grove",()=>d.close());close.autofocus=true;
  const header=el("header",null,"moonheart-cert-header");header.append(title,close);
  const lead=el("p","The final chest is open. Your trail certificate is tucked inside its lid.");
  const treasure=el("div",null,"moonheart-cert-reveal");
  if(celebrate){d.classList.add("moonheart-cert-first");const chest=el("img",null,"moonheart-cert-chest");chest.src=chestArt;chest.alt="";treasure.append(chest);}
  const canvas=el("canvas");canvas.width=1600;canvas.height=1100;canvas.setAttribute("role","img");
  const explorer=name||"Trail Explorer",full=nature.total>0&&nature.done===nature.total;
  canvas.setAttribute("aria-label","Moonlight Expedition Trail Certificate for "+explorer+", Experienced Trail Cacher"+(full?", Field Naturalist with "+nature.done+" of "+nature.total+" nature finds.":"."));
  artwork(canvas,explorer,nature,null);treasure.append(canvas);
  const feedback=el("p");feedback.setAttribute("role","status");
  const save=button("Save certificate PNG",()=>canvas.toBlob(blob=>{
   if(!blob){feedback.textContent="The picture couldn’t be saved. Try Print certificate instead.";return;}
   const url=URL.createObjectURL(blob),a=el("a");a.href=url;a.download="Moonlight-Expedition-Certificate.png";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }),"cache-action");
  const print=button("Print certificate",()=>{document.body.classList.add("moonheart-cert-printing");try{window.print()}finally{document.body.classList.remove("moonheart-cert-printing")}});
  save.disabled=print.disabled=true;
  image(groveArt).then(art=>{if(art)artwork(canvas,explorer,nature,art);save.disabled=print.disabled=false;});
  const actions=el("div",null,"moonheart-cert-actions");actions.append(save,print);
  d.append(header,lead,treasure,actions,feedback);
  d.addEventListener("close",()=>{d.remove();if(active===d)active=null;if(opener?.isConnected)opener.focus({preventScroll:true});},{once:true});
  document.body.append(d);d.showModal();
 }
 window.MoonheartCertificate={open};
})();
