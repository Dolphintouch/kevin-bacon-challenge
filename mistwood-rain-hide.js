/* A local, optional discovery. It never changes a seal, route or required find. */
(() => {
 "use strict";
 const template = `
  <div class="rain-hide-head">
   <div><p class="rain-hide-tag">Whispering Falls · Side trail</p><h2 id="rainHideTitle">The old slate shelter</h2></div>
   <button type="button" data-rain-close>Back to the trail</button>
  </div>
  <div class="rain-hide-art">
   <img src="mistwood-rain-hide-shelter.webp" alt="From beneath an old slate shelter, a lantern lights the path into the rainy woods.">
   <div class="rain-hide-weather" aria-hidden="true"><i></i><i></i><i></i></div>
   <svg class="rain-hide-runnels" viewBox="0 0 600 400" preserveAspectRatio="none" aria-hidden="true">
    <path d="M337 267Q365 283 340 311T262 395M440 254Q403 272 410 286T362 335T341 396M243 270Q295 287 291 310T246 360"/>
    <path d="M337 267Q365 283 340 311T262 395M440 254Q403 272 410 286T362 335T341 396M243 270Q295 287 291 310T246 360"/>
   </svg>
   <svg class="rain-hide-prints" viewBox="0 0 600 400" preserveAspectRatio="none" aria-hidden="true">
    <defs><g id="rainHideTread">
     <path d="M-6 1C-7-2-7-7-4-9Q0-12 5-9L6-6 5 1 3 3-4 3Z M-4 6 3 6 4 10Q1 13-4 11Z"/>
     <path d="M-4-5 4-7M-4-1 3-3M-2 8 2 8" class="rain-hide-tread-lines"/>
    </g></defs>
    <use href="#rainHideTread" transform="translate(264 344) rotate(28) scale(1.95 1.25)"/>
    <use href="#rainHideTread" transform="translate(298 328) rotate(35) scale(1.65 1.08)"/>
    <use href="#rainHideTread" transform="translate(328 314) rotate(43) scale(1.42 .95)"/>
    <use href="#rainHideTread" transform="translate(366 298) rotate(52) scale(1.15 .82)"/>
    <use href="#rainHideTread" transform="translate(399 284) rotate(53) scale(.94 .71)"/>
   </svg>
   <div class="rain-hide-box" hidden>
    <button type="button" data-rain-open class="rain-hide-lid" aria-label="Lift the wet cache lid" title="Lift the wet cache lid"><span aria-hidden="true">◇</span></button>
    <span class="rain-hide-drip" aria-hidden="true"></span>
   </div>
  </div>
  <p class="rain-hide-status" role="status"></p>
  <div class="rain-hide-actions">
   <button type="button" data-rain-follow>Follow the wet bootprints</button>
   <button type="button" data-rain-replay hidden>Replay the shower</button>
   <button type="button" data-rain-motion aria-pressed="false">Pause rain motion</button>
  </div>
  <div class="rain-hide-paper" hidden>
   <h3>The cache that wakes in the rain</h3>
   <blockquote>“I walked straight past this in the dry. Then the rain came, and the stones remembered the way. I hope you had a dry place to watch.”<br><cite>— A fellow explorer</cite></blockquote>
   <button type="button" data-rain-sign>Sign the rain cache log</button>
   <p data-rain-log></p>
  </div>`;
 let dialog;
 function show(slot) {
  if (!dialog) {
   dialog = document.createElement("dialog");
   dialog.id = "mistwoodRainHide";
   dialog.setAttribute("aria-labelledby","rainHideTitle");
   dialog.innerHTML = template;
   document.body.append(dialog);
  }
  if(dialog.open) return;
  const by = selector => dialog.querySelector(selector);
  const close = by("[data-rain-close]"), follow = by("[data-rain-follow]"), replay = by("[data-rain-replay]");
  const motion = by("[data-rain-motion]"), lid = by("[data-rain-open]"), box = by(".rain-hide-box");
  const paper = by(".rain-hide-paper"), sign = by("[data-rain-sign]"), log = by("[data-rain-log]");
  const status = by(".rain-hide-status"), reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const key = slot + ":rain-hide-signed-v1";
  const invoker = document.activeElement;
  const intro = "Rain runs across the slate. One by one, tiny wet bootprints appear in the stone.";
  let signed = false;
  try { signed = localStorage.getItem(key) === "true"; } catch {}
  const paintSign = () => {
   sign.disabled = signed;
   sign.textContent = signed ? "Log already signed" : "Sign the rain cache log";
   log.textContent = signed ? "Your name is already in the logbook on this device." : "The logbook is dry inside its tin.";
  };
  function reset(focus = false) {
   dialog.dataset.phase = "prints";
   box.hidden = paper.hidden = replay.hidden = true;
   lid.disabled = false;
   follow.hidden = false;
   status.textContent = intro;
   paintSign();
   if(focus) {
    // Restart the reveal without touching the saved log.
    dialog.classList.add("rain-hide-restart");
    void dialog.offsetWidth;
    dialog.classList.remove("rain-hide-restart");
    follow.focus({preventScroll:true});
   }
  }
  const syncMotion = () => { motion.hidden = reduce.matches; };
  motion.setAttribute("aria-pressed","false");
  motion.onclick = () => {
   const paused = dialog.classList.toggle("rain-hide-paused");
   motion.setAttribute("aria-pressed", String(paused));
   motion.textContent = paused ? "Resume rain motion" : "Pause rain motion";
  };
  dialog.classList.remove("rain-hide-paused");
  motion.textContent = "Pause rain motion";
  follow.onclick = () => {
   dialog.dataset.phase = "box";
   box.hidden = replay.hidden = false;
   follow.hidden = true;
   status.textContent = "The last prints turn toward the wall. A little wooden cache sits beneath the wet fern.";
   lid.focus({preventScroll:true});
  };
  lid.onclick = () => {
   dialog.dataset.phase = "open";
   paper.hidden = false;
   lid.disabled = true;
   status.textContent = "A few drops slip from the lid. Inside, there’s a folded note and a dry logbook.";
   if(signed) {paper.tabIndex=-1;paper.focus({preventScroll:true});} else sign.focus({preventScroll:true});
   paper.scrollIntoView({block:"nearest",behavior:"instant"});
  };
  sign.onclick = () => {
   if(signed) return;
   try {
    localStorage.setItem(key,"true");
    signed = true;
    paintSign();
    status.textContent = "Rain cache signed. You can come back and watch the shower any time.";
    replay.focus({preventScroll:true});
   } catch {
    status.textContent = "The log couldn’t save in this browser. You can try again.";
   }
  };
  replay.onclick = () => reset(true);
  close.onclick = () => dialog.close();
  dialog.onclose = () => {
   reduce.removeEventListener("change",syncMotion);
   if(invoker instanceof HTMLElement && invoker.isConnected) invoker.focus({preventScroll:true});
  };
  syncMotion();
  reduce.addEventListener("change",syncMotion);
  reset();
  dialog.showModal();
  close.focus({preventScroll:true});
 }
 window.MistwoodRainHide = { show };
})();
