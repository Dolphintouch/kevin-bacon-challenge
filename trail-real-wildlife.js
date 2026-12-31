"use strict";
(() => {
  const catalogue = window.TrailRealityData || {};
  const key = name => String(name || "").trim().toLowerCase();
  const find = name => catalogue[key(name)];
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
  function open(name, source) {
    const r = find(name);
    if (!r || !HTMLDialogElement.prototype.showModal) return;
    mount(); if(dialog.open)return;
    opener=source || document.activeElement; body.replaceChildren();
    title.textContent=r.name;
    body.append(tag("p","trail-reality-kicker",r.example?"Real-world example · not an exact identification":"Real wildlife · photo reference"));
    const animal=tag("p","trail-reality-species");
    animal.append(document.createTextNode((r.displayName || r.actualName || r.name)+" · "),tag("em",null,r.scientific));
    body.append(animal);
    if(r.example)body.append(tag("p","trail-reality-note","This story find or broader wildlife group is illustrated in the game. Meet one real animal that helps us understand it."));
    const photo=r.photo;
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
      glass.append(im);view.append(glass);figure.append(view,status,full,caption);body.append(figure);
      im.src=photo.url;
    }else{
      body.append(tag("p","trail-reality-note","A suitable openly licensed photograph has not been verified yet. No substitute or AI image is shown here."));
    }
    const more=tag("p","trail-reality-more");
    more.append(link("Learn about the real animal ↗",r.article),document.createTextNode("  ·  "),link("Find biodiversity records ↗","https://www.gbif.org/species/search?q="+encodeURIComponent(r.scientific)));
    body.append(more,tag("p","trail-reality-note","Observe wildlife quietly and leave its habitat undisturbed. The photograph is for learning and does not alter your trail progress."));
    dialog.showModal();
  }
  function button(name) {
    const r=find(name);
    if (!r) return null;
    const b=tag("button","trail-reality-button","🔭 See the real animal");
    b.type="button";b.setAttribute("aria-label","Look through binoculars at real wildlife: "+r.name);
    b.addEventListener("click",()=>open(name,b));return b;
  }
  window.TrailReality=Object.freeze({has:name=>!!find(name),open,button});
})();
