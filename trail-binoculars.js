"use strict";
(() => {
  const au = document.querySelector("#painted-stage");
  const expansion = !au && document.querySelector("#play #art");
  const scene = au || document.querySelector(expansion ? "#play #scene" : "#level #scene");
  const toolbar = document.querySelector(au ? ".trail-toolbar" : expansion ? "#play .tools" : "#tools");
  const picture = scene?.querySelector(au ? "#painted-img" : expansion ? "#art" : "#picture");
  const pins = scene?.querySelector(au ? "#painted-beacons" : expansion ? "#hotspots" : "#spots");
  const caption = expansion ? document.querySelector("#sceneName") : scene?.querySelector(au ? "#painted-badge" : "#fallsPlace");
  const inScene = document.querySelector(au ? ".painted-last" : ".regional-foot");
  if (!picture || !toolbar || !pins || !HTMLDialogElement.prototype.showModal) return;

  const el = (tag, cls, copy) => {
    const item = document.createElement(tag);
    if (cls) item.className = cls;
    if (copy) item.textContent = copy;
    return item;
  };
  const button = (copy, fn, label, cls) => {
    const b = el("button", cls, copy);
    b.type = "button";
    if (label) b.setAttribute("aria-label", label);
    // Commit a short touch release directly. A swipe to scroll the dialog is not a tap.
    let touch = null;
    b.addEventListener("touchstart", event => {
      const point = event.changedTouches[0];
      touch = event.touches.length === 1 ? {id:point.identifier, x:point.clientX, y:point.clientY} : null;
    }, {passive:true});
    b.addEventListener("touchcancel", () => {touch = null;});
    b.addEventListener("touchend", event => {
      const start = touch; touch = null;
      const point = [...event.changedTouches].find(p => p.identifier === start?.id);
      if (!point || b.disabled || !event.cancelable || Math.hypot(point.clientX - start.x, point.clientY - start.y) > 10) return;
      if (!b.contains(document.elementFromPoint(point.clientX, point.clientY))) return;
      event.preventDefault();
      b.click();
    }, {passive:false});
    b.addEventListener("click", fn);
    return b;
  };
  const dialog = el("dialog", "trail-optics");
  dialog.setAttribute("aria-labelledby", "trail-optics-title");
  const heading = el("h2", null, "Binoculars");
  heading.id = "trail-optics-title";
  const bar = el("header", "trail-optics-head");
  const close = button("Lower binoculars", () => dialog.close());
  bar.append(heading, close);
  const place = el("p", "trail-optics-place");
  const help = el("p", "trail-optics-help", "Drag or swipe to scan. Use the arrow keys or direction buttons to look around. Centre an animal to reveal its real-world photo reference.");
  help.id = "trail-optics-help";
  const optic = el("div", "trail-optics-window");
  optic.tabIndex = 0;
  optic.setAttribute("role", "region");
  optic.setAttribute("aria-label", "Binocular view");
  optic.setAttribute("aria-describedby", help.id);
  const glass = el("div", "trail-optics-glass");
  const art = el("img", "trail-optics-picture");
  art.alt = "";
  art.draggable = false;
  const overlays = el("div", "trail-optics-overlays");
  overlays.setAttribute("aria-hidden", "true");
  const marks = el("div", "trail-optics-marks");
  marks.setAttribute("aria-hidden", "true");
  const encounterLayer = el("div");
  encounterLayer.setAttribute("aria-hidden", "true");
  glass.append(art, overlays, encounterLayer, marks);
  optic.append(glass);
  const controls = el("div", "trail-optics-controls");
  const pan = el("div", "trail-optics-buttons");
  const zoom = el("div", "trail-optics-buttons");
  pan.setAttribute("role", "group"); pan.setAttribute("aria-label", "Look around");
  zoom.setAttribute("role", "group"); zoom.setAttribute("aria-label", "Magnification");
  const strength = el("output", "trail-optics-strength");
  const steps = [1.4, 2, 2.8];
  let source, targets, fx, fy, step, opener, activePointer, lastReport = "", realTarget = null;
  let opticsFrame = 0, lastFrame = 0;
  let encounter, stopEncounter, stopSea;
  let takingWhalePhoto=false;
  const replay = button("Watch the whales again", () => {
    if (!encounter || takingWhalePhoto) return;
    fx = encounter.x; fy = encounter.y; step = encounter.step; render(); startEncounter();
  }, null, "quiet");
  const whalePhoto=button("Take a whale photo",()=>{
    if(!encounter||takingWhalePhoto)return;
    const query={mode:"binoculars"};scene.dispatchEvent(new CustomEvent("headland-camera-check",{detail:query}));
    if(query.error||!query.ready){report.textContent=query.error||"The camera is not ready yet.";return;}
    takingWhalePhoto=true;whalePhoto.disabled=true;replay.disabled=true;
    fx=encounter.x;fy=encounter.y;step=encounter.step;render();
    startEncounter(whale=>{
      takingWhalePhoto=false;whalePhoto.disabled=false;replay.disabled=false;
      if(!dialog.open)return;
      const shot={mode:"binoculars",whale,bg:art,opener:whalePhoto};
      scene.dispatchEvent(new CustomEvent("headland-camera-shutter",{detail:shot}));
      if(shot.error)report.textContent=shot.error;
    });
    if(!matchMedia("(prefers-reduced-motion: reduce)").matches)report.textContent="Camera ready. It will take the photo as the whale breaches.";
  });
  replay.hidden = true;whalePhoto.hidden=true;
  const renderedSprites = new Map();
  const report = el("p", "trail-optics-report");
  report.setAttribute("role", "status");
  pan.append(
    button("←", () => move(-1, 0), "Look left"),
    button("↑", () => move(0, -1), "Look up"),
    button("↓", () => move(0, 1), "Look down"),
    button("→", () => move(1, 0), "Look right")
  );
  const lower = button("−", () => magnify(-1), "Zoom out");
  const higher = button("+", () => magnify(1), "Zoom in");
  zoom.append(lower, strength, higher, button("Centre", () => {fx = fy = .5; render();}, "Centre the binocular view"));
  controls.append(pan, zoom);
  const photoLook=button("See the real animal",()=>{if(realTarget)window.TrailReality?.open(realTarget,photoLook)},null,"trail-reality-button");photoLook.hidden=true;
  dialog.append(bar, place, optic, controls, replay, whalePhoto, report, photoLook, help);
  document.body.append(dialog);

  // Only copy markers the original scene actually displays. Never invoke their game handlers.
  function snapshot() {
    const width = scene.clientWidth, height = scene.clientHeight;
    if (!width || !height || !picture.getAttribute("src")) return null;
    const loaded = picture.naturalWidth && picture.naturalHeight;
    const style = getComputedStyle(picture);
    const box = {x: picture.offsetLeft, y: picture.offsetTop, w: picture.clientWidth, h: picture.clientHeight};
    if (!box.w || !box.h) return null;
    if (loaded && ["cover", "contain"].includes(style.objectFit)) {
      const fit = (style.objectFit === "cover" ? Math.max : Math.min)(box.w / picture.naturalWidth, box.h / picture.naturalHeight);
      const w = picture.naturalWidth * fit, h = picture.naturalHeight * fit;
      const position = style.objectPosition.split(" ");
      const offset = (remaining, component) => component?.endsWith("%") ? remaining * parseFloat(component) / 100 : (parseFloat(component) || 0);
      box.x += offset(box.w - w, position[0]); box.y += offset(box.h - h, position[1]);
      box.w = w; box.h = h;
    }
    const bounds = scene.getBoundingClientRect();
    targets = [...pins.querySelectorAll("button")].filter(pin => {
      const css = getComputedStyle(pin);
      return !pin.hidden && !pin.disabled && !pin.closest("[hidden],[aria-hidden=true]") &&
        css.visibility === "visible" && css.display !== "none" && Number(css.opacity) > 0 && pin.getClientRects().length;
    }).flatMap(pin => {
      const r = pin.getBoundingClientRect(), symbol = pin.textContent.trim();
      const x = (r.left + r.width * .5 - bounds.left - scene.clientLeft) / width;
      const y = (r.top + r.height * .5 - bounds.top - scene.clientTop) / height;
      const label = pin.getAttribute("aria-label") || pin.title;
      return x >= 0 && x <= 1 && y >= 0 && y <= 1 && label ? [{x, y, symbol, label, realName:pin.dataset.realWildlife}] : [];
    });
    return {width, height, box, url: picture.currentSrc || picture.src};
  }
  function trackWildlife(now) {
    opticsFrame = 0;
    if (!dialog.open || !source) return;
    if (now - lastFrame > 32) {lastFrame = now; syncWildlife();}
    opticsFrame = requestAnimationFrame(trackWildlife);
  }
  function syncWildlife() {
    const {w, h, scale} = metrics();
    const left = w / 2 - fx * source.width * scale, top = h / 2 - fy * source.height * scale;
    const bounds = scene.getBoundingClientRect();
    const visible = new Set();
    // Follow the game’s original sprites, rather than starting new animation or sound.
    for (const sprite of scene.querySelectorAll("img.nature-creature,img.regional-falcon,img.reef-swimmer")) {
      const style = getComputedStyle(sprite);
      if (!sprite.complete || !sprite.naturalWidth || style.visibility !== "visible" || +style.opacity <= 0 ||
          !sprite.getClientRects().length || sprite.closest("[hidden]")) continue;
      const r = sprite.getBoundingClientRect();
      if (r.right <= bounds.left || r.bottom <= bounds.top || r.left >= bounds.right || r.top >= bounds.bottom) continue;
      visible.add(sprite);
      let copy = renderedSprites.get(sprite);
      if (!copy) {
        copy = el("img", "trail-optics-sprite"); copy.alt = "";
        renderedSprites.set(sprite, copy); overlays.append(copy);
      }
      const url = sprite.currentSrc || sprite.src;
      if (copy.src !== url) copy.src = url;
      copy.style.cssText = `left:${left + (r.left - bounds.left - scene.clientLeft) * scale}px;top:${top + (r.top - bounds.top - scene.clientTop) * scale}px;width:${r.width * scale}px;height:${r.height * scale}px;opacity:${style.opacity}`;
    }
    for (const [sprite, copy] of renderedSprites) if (!visible.has(sprite)) {copy.remove(); renderedSprites.delete(sprite);}
  }

  const zoomSteps = () => encounter?.steps ?? steps;

  function metrics() {
    const w = optic.clientWidth, h = optic.clientHeight;
    const scale = Math.max(w / source.width, h / source.height) * zoomSteps()[step];
    return {w, h, scale, xRange: w / (2 * source.width * scale), yRange: h / (2 * source.height * scale)};
  }
  function within(n, l, r) { return Math.max(l, Math.min(r, n)); }
  function render() {
    if (!dialog.open || !source) return;
    const {w, h, scale, xRange, yRange} = metrics(), {box, width, height} = source;
    if (!scale) return;
    fx = within(fx, xRange, 1 - xRange); fy = within(fy, yRange, 1 - yRange);
    const left = w / 2 - fx * width * scale, top = h / 2 - fy * height * scale;
    art.style.cssText = `left:${left + box.x * scale}px;top:${top + box.y * scale}px;width:${box.w * scale}px;height:${box.h * scale}px`;
    encounterLayer.style.cssText = `position:absolute;pointer-events:none;left:${left}px;top:${top}px;width:${width * scale}px;height:${height * scale}px`;
    syncWildlife();
    let nearest = null, distance = .16;
    marks.replaceChildren(...targets.map(target => {
      const x = left + target.x * width * scale, y = top + target.y * height * scale;
      const mark = el("span", "trail-optics-glint", target.symbol || "✦");
      mark.style.left = x + "px"; mark.style.top = y + "px";
      const d = Math.hypot((x - w / 2) / w, (y - h / 2) / h);
      if (d < distance) { distance = d; nearest = target; }
      return mark;
    }));
    const note = nearest ? "In view: " + nearest.label : "Scan for a little glint, or look more closely at the landscape.";
    realTarget = encounter?.sea ? "Humpback whale" : nearest?.realName || null;
    photoLook.hidden = !realTarget || !window.TrailReality?.has(realTarget);
    if(!photoLook.hidden)photoLook.textContent="See the real animal · "+realTarget;
    if (!encounter && note !== lastReport) {lastReport = note; report.textContent = note;}
    strength.textContent = zoomSteps()[step] + "×";
    lower.disabled = step === 0; higher.disabled = step === zoomSteps().length - 1;
  }
  function move(dx, dy) {
    const {scale, w, h} = metrics();
    fx += dx * w / (scale * source.width) * .22;
    fy += dy * h / (scale * source.height) * .22;
    render();
  }
  function magnify(delta) {
    step = within(step + delta, 0, zoomSteps().length - 1); render();
  }
  function startEncounter(onPeak) {
    stopEncounter?.();
    stopEncounter = encounter?.play(encounterLayer, report, () => {replay.hidden = false;},onPeak);
  }
  function raise(openerButton) {
    source = snapshot();
    if (!source) return;
    opener = openerButton;
    const settings = {};
    scene.dispatchEvent(new CustomEvent("trail-optics-configure", {detail:settings}));
    encounter = settings.encounter;
    fx = encounter?.x ?? .5; fy = encounter?.y ?? .5; step = encounter?.step ?? 0; lastReport = "";
    replay.hidden = true;whalePhoto.hidden=!encounter?.sea;
    if (encounter) targets = [];
    place.textContent = caption?.textContent || "The trail ahead";
    art.src = source.url;
    dialog.showModal(); render(); optic.focus({preventScroll: true});
    if (encounter) startEncounter();
    stopSea = encounter?.sea?.(glass,art,true);
    lastFrame = 0;
    opticsFrame = requestAnimationFrame(trackWildlife);
  }
  scene.addEventListener("trail-optics-raise", event => {
    if (!dialog.open) raise(event.detail?.opener);
  });
  toolbar.querySelector(au ? "#map-jump" : expansion ? "#gps" : "#regionalGpsOpen")
    ?.after(button("Binoculars", event => raise(event.currentTarget), null, au ? "quiet trail-optics-open" : "trail-optics-open"));
  inScene?.prepend(button("Binoculars", event => raise(event.currentTarget), null, au ? "quiet trail-optics-local" : "trail-optics-local"));

  function updateTool() {
    const tools = document.querySelectorAll(".trail-optics-open,.trail-optics-local");
    const ready = !scene.closest("[hidden]") && !!picture.getAttribute("src");
    for (const b of tools) b.disabled = !ready;
  }
  const observer = new MutationObserver(updateTool);
  const wrap = au ? document.querySelector("#painted-trail") : document.querySelector(expansion?"#play":"#level");
  if (wrap) observer.observe(wrap, {attributes: true, attributeFilter: ["hidden"]});
  observer.observe(picture, {attributes: true, attributeFilter: ["src"]});
  updateTool();
  window.addEventListener("resize", render);
  optic.addEventListener("keydown", event => {
    const dirs = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    if (dirs[event.key]) {event.preventDefault(); move(...dirs[event.key]);}
    if (["+", "=", "-"].includes(event.key)) {event.preventDefault(); magnify(event.key === "-" ? -1 : 1);}
  });
  optic.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    activePointer = {id: event.pointerId, x: event.clientX, y: event.clientY};
    optic.setPointerCapture(event.pointerId);
  });
  optic.addEventListener("pointermove", event => {
    if (activePointer?.id !== event.pointerId) return;
    const {scale} = metrics();
    fx -= (event.clientX - activePointer.x) / (scale * source.width);
    fy -= (event.clientY - activePointer.y) / (scale * source.height);
    activePointer.x = event.clientX; activePointer.y = event.clientY;
    render();
  });
  for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) optic.addEventListener(name, () => {activePointer = null;});
  dialog.addEventListener("close", () => {
    activePointer = null;realTarget=null;photoLook.hidden=true;
    stopEncounter?.();stopEncounter = encounter = null;encounterLayer.replaceChildren();replay.hidden = true;
    cancelAnimationFrame(opticsFrame); opticsFrame = 0;
    takingWhalePhoto=false;whalePhoto.disabled=false;replay.disabled=false;whalePhoto.hidden=true;
    stopSea?.();stopSea=null;
    art.removeAttribute("src");
    renderedSprites.clear();
    overlays.replaceChildren();
    if (opener?.isConnected) opener.focus({preventScroll: true});
  });
})();
