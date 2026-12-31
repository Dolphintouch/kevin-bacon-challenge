"use strict";
(() => {
  const catalogue = window.TrailRealityData || {};
  const key = name => String(name || "").trim().toLowerCase();
  const find = name => catalogue[key(name)] || window.TrailHerbCrystalRealityData?.[key(name)];
  const tag = (t, cls, text) => {
    const e = document.createElement(t);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  };
  const link = (text, href) => {
    const a = tag("a", null, text);
    if (/^https:\/\//.test(href || "")) a.href = href;
    a.target = "_blank"; a.rel = "noopener noreferrer";
    return a;
  };
  const countries={au:"Australia",uk:"England",us:"United States",de:"Germany",nl:"Netherlands",sc:"Scotland"};
  const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k)||"null")??f;}catch{return f;}};
  function country(){
    const file=location.pathname.split("/").pop(),p=new URLSearchParams(location.search);
    return file==="mistwood-expedition.html"?"uk":file==="starlit-american-expedition.html"?"us":file==="little-wonders-expansion.html"&&countries[p.get("trail")]?p.get("trail"):"au";
  }
  function slot(region){
    if(!countries[region])return "";
    let name=read("dolphintouch-little-wonders-expedition",{})?.player;
    if(!name&&["de","nl","sc"].includes(region))name=read("dolphintouch-europe-preview-player-v1","");
    return "dolphintouch-real-wildlife-photos-v1:"+encodeURIComponent(String(name||"").trim().slice(0,40).toLowerCase())+":"+region;
  }
  function rawPhotos(region){
    const value=read(slot(region),[]);
    return Array.isArray(value)?value.filter(p=>p&&typeof p.name==="string"&&typeof p.id==="string"&&Number.isFinite(p.when)).slice(0,128):[];
  }
  function photos(region=country()){
    return rawPhotos(region).filter(p=>find(p.name)?.photo).map(p=>{
      const r=find(p.name);
      return {id:p.id,realReference:true,realKey:p.name,realRegion:region,file:r.photo.url,region:countries[region],caption:r.displayName||r.actualName||r.name,alt:"Real reference photograph of "+(r.displayName||r.actualName||r.name),when:p.when,zoom:1,x:50,y:50};
    });
  }
  function credit(name){
    const r=find(name),pic=r?.photo;
    const c=tag("span","trail-reality-album-credit");
    if(!pic)return c;
    c.append(document.createTextNode("Real reference photograph · "+r.scientific+(r.example?" · Example of "+r.name+", not exact identification":"")+". Photo: "+pic.author+" · "),link(pic.license,pic.licenseUrl),document.createTextNode(" · "),link("Original & licence ↗",pic.source));
    if(pic.adaptation)c.append(document.createTextNode(" · "+pic.adaptation));return c;
  }
  function saveRef(name,region){
    const k=slot(region),r=find(name);
    if(!k||!r?.photo)return {ok:false,message:"No verified reference photograph is available."};
    const rows=rawPhotos(region);
    // One reference per species per chapter; no duplicate prints or replacement of existing images.
    if(rows.some(p=>key(p.name)===key(name)))return {ok:true,message:"This real reference photograph is already in your country scrapbook."};
    if(rows.length>=128)return {ok:false,message:"Your real reference collection for this country is full. Remove a reference to make room."};
    const id="real-"+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+"-"+Math.random().toString(36).slice(2));
    try{localStorage.setItem(k,JSON.stringify([{id,name:key(name),when:Date.now()},...rows]));}
    catch{return {ok:false,message:"This browser could not save the reference. Your previous photos are safe."};}
    document.dispatchEvent(new CustomEvent("trail-real-photo-saved",{detail:{region}}));
    return {ok:true,message:"Real reference photograph saved in your "+countries[region]+" scrapbook. Photographer credited."};
  }
  function removeRef(region,id){
    const k=slot(region),rows=rawPhotos(region);
    if(!k)return false;
    try{localStorage.setItem(k,JSON.stringify(rows.filter(p=>p.id!==id)));document.dispatchEvent(new CustomEvent("trail-real-photo-saved",{detail:{region}}));return true;}catch{return false;}
  }
  // Only a deliberately zoomed and centred actual wildlife marker may turn a scene capture into a reference capture.
  function targetAt(stage,zoom,x,y){
    if(!stage||zoom<1.5)return null;
    const s=stage.getBoundingClientRect();if(!s.width||!s.height)return null;
    const cx=x*(1-1/zoom)+50/zoom,cy=y*(1-1/zoom)+50/zoom;
    return [...stage.querySelectorAll("button[data-real-wildlife]")].filter(b=>!b.hidden&&!b.disabled&&!b.closest("[hidden],[aria-hidden=true]")&&b.getClientRects().length&&find(b.dataset.realWildlife)?.photo).map(b=>{
      const q=b.getBoundingClientRect(),bx=100*(q.left+q.width/2-s.left)/s.width,by=100*(q.top+q.height/2-s.top)/s.height;
      return {name:b.dataset.realWildlife,d:Math.hypot(bx-cx,by-cy)*zoom};
    }).filter(p=>p.d<16).sort((a,b)=>a.d-b.d)[0]?.name||null;
  }
  let dialog, body, title, opener;
  function mount() {
    if (dialog) return;
    dialog = tag("dialog","trail-reality");
    dialog.setAttribute("aria-labelledby","trail-reality-title");
    const head = tag("header","trail-reality-head");
    title = tag("h2",null,"A real-world sighting"); title.id = "trail-reality-title";
    const close = tag("button",null,"Lower binoculars"); close.type="button";
    close.addEventListener("click",()=>dialog.close());
    head.append(title,close);
    body=tag("section","trail-reality-body");
    dialog.append(head,body); document.body.append(dialog);
    dialog.addEventListener("close",()=>{
      body.replaceChildren();
      if (opener?.isConnected) opener.focus({preventScroll:true});
    });
  }
  function open(name, source, options={}) {
    const r = find(name);
    if (!r || !HTMLDialogElement.prototype.showModal) return;
    mount(); if(dialog.open)return;
    opener=source || document.activeElement; body.replaceChildren();
    title.textContent=r.name;
    body.append(tag("p","trail-reality-kicker",r.example?"Real-world example · not an exact identification":r.category==="herb"?"Real botanical specimen · photo reference":r.category==="crystal"?"Real mineral specimen · photo reference":"Real wildlife · photo reference"));
    const animal=tag("p","trail-reality-species");
    animal.append(document.createTextNode((r.displayName || r.actualName || r.name)+" · "),tag("em",null,r.scientific));
    body.append(animal);
    if(r.example)body.append(tag("p","trail-reality-note","This story find or broader group is illustrated in the game. Meet a real-world example that helps us understand it."));
    const region=options.country||country(),photo=r.photo,photoOwner=slot(region);
    if(options.capture)body.append(tag("p","trail-reality-note","Reference photo captured in the game. This is a credited real reference photograph, not a photograph you personally took."));
    if(photo){
      const figure=tag("figure","trail-reality-figure");
      const view=tag("div","trail-reality-view"),glass=tag("div","trail-reality-glass");
      const im=tag("img",null);im.alt="Photograph of "+(r.displayName||r.actualName||r.scientific);im.referrerPolicy="no-referrer";im.decoding="async";
      const status=tag("p","trail-reality-status","Focusing on the real photograph…");status.setAttribute("role","status");
      const caption=tag("figcaption","trail-reality-credit");
      caption.append(document.createTextNode("Photo: "+photo.author+" · "),link(photo.license,photo.licenseUrl||photo.source),document.createTextNode(" · "),link("Original image & licence ↗",photo.source));
      if(photo.adaptation)caption.append(document.createTextNode(" · "+photo.adaptation));
      const full=tag("button","trail-reality-full","View the whole photograph");full.type="button";
      full.setAttribute("aria-pressed","false");
      full.addEventListener("click",()=>{const enabled=glass.classList.toggle("full-photo");full.setAttribute("aria-pressed",String(enabled));full.textContent=enabled?"Look through binoculars":"View the whole photograph";});
      im.addEventListener("load",()=>{status.textContent="Real photograph, not game artwork.";});
      im.addEventListener("error",()=>{view.hidden=true;full.hidden=true;status.textContent="The photo could not load here. Open the original image using the credited link below.";});
      const save=tag("button","trail-reality-save","Save real reference photo to scrapbook");save.type="button";save.disabled=true;
      const confirmation=tag("p","trail-reality-saved");confirmation.setAttribute("role","status");
      save.addEventListener("click",()=>{
        if(slot(region)!==photoOwner){confirmation.textContent="Your explorer changed. Close and reopen this photo.";return;}
        const result=saveRef(name,region);confirmation.textContent=result.message;if(result.ok){save.disabled=true;save.textContent="✓ Reference photograph saved";openBook.hidden=false;}
      });
      const openBook=tag("button","trail-reality-open-book","Open this country’s scrapbook");openBook.type="button";openBook.hidden=true;
      openBook.addEventListener("click",()=>{dialog.close();const source=opener;
        // Opening the shared scrapbook in a nested modal is safe; exiting returns to the game.
        if(window.TrailScrapbook?.openChapter)window.TrailScrapbook.openChapter(region,source);
        else if(window.TrailBookChapters?.open)window.TrailBookChapters.open("scrapbook",region,source);
        else if(document.getElementById("scrapbook"))document.getElementById("scrapbook").click();
        else location.href="trail-of-little-wonders.html?reading-region="+encodeURIComponent(region)+"&open-reference-album=1";
      });
      im.addEventListener("load",()=>{const exists=rawPhotos(region).some(p=>key(p.name)===key(name));save.disabled=exists;openBook.hidden=!exists;if(exists)save.textContent="✓ Reference photograph saved";});
      im.addEventListener("error",()=>{save.disabled=true;});
      glass.append(im);view.append(glass);figure.append(view,status,full,caption,save,confirmation,openBook);body.append(figure);
      im.src=photo.url;
    }else{
      body.append(tag("p","trail-reality-note","A suitable openly licensed photograph has not been verified yet. No substitute or AI image is shown here."));
    }
    const more=tag("p","trail-reality-more");
    more.append(link(r.category==="herb"?"Learn about this plant ↗":r.category==="crystal"?"Learn about this mineral ↗":"Learn about the real animal ↗",r.article));
    if(r.category!=="crystal")more.append(document.createTextNode("  ·  "),link("Find biodiversity records ↗","https://www.gbif.org/species/search?q="+encodeURIComponent(r.scientific)));
    body.append(more,tag("p","trail-reality-note",r.category==="herb"?"Learning reference only; not for plant identification, harvesting, consumption or remedies. The photograph may show a specimen from another locality.":r.category==="crystal"?"Learning reference only; not for mineral identification, handling or collecting. Historical beliefs are not evidence of healing. The photographed specimen may come from another locality.":"Look closely and leave nature undisturbed. This reference is for learning and does not change trail discovery progress."));
    dialog.showModal();
  }
  function button(name) {
    const r=find(name);
    if (!r) return null;
    const b=tag("button","trail-reality-button",r.category==="herb"?"🔭 See the real plant":r.category==="crystal"?"🔭 See the real mineral":"🔭 See the real animal");
    b.type="button";b.setAttribute("aria-label","Look at real reference: "+r.name);
    b.addEventListener("click",()=>open(name,b));return b;
  }
  window.TrailReality=Object.freeze({has:name=>!!find(name),open,button,photos,credit,remove:removeRef,targetAt,country});
})();
