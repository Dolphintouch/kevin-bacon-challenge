(() => {
 "use strict";
 const cache = "firefly-hollow", stop = "crossing", title = "Firefly Hollow";
 const cleanName = (name) => typeof name === "string" ?
  name.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, "").trim().replace(/\s+/g, " ").slice(0, 40) : "";
 const ownerKey = (name) => cleanName(name).toLowerCase();
 const logRecord = (record) => Number.isSafeInteger(record?.time) && record.time > 0 &&
  record.time <= 8640000000000000 ? {name: cleanName(record.name) || "Guest explorer", time: record.time} : null;
 let context = null;
 const signed = (player) => Boolean(context && (player === undefined || ownerKey(player) === ownerKey(context.player())) && logRecord(context.getLog()));
 const tip = (key, record, reveal = false) => {
  if (logRecord(record)) return null;
  if (key === "glade") return reveal ?
   "Tap the arrow marked ‘Follow the fireflies’. The little lights themselves don’t need tapping." :
   "Follow the fireflies to Where the Paths Meet. There’s a little hide there with its own logbook.";
  if (key === stop) return reveal ?
   "Look at the pale gum left of the stepping stones. Tap ‘Inspect the little mark’ on its trunk." :
   "At the crossroads, look for a little notch in the bark of a pale gum beside the creek.";
  return null;
 };
 function node(tag, text = "", className = "") {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (className) el.className = className;
  return el;
 }
 function button(text, fn, className = "quiet") {
  const b = node("button", text, className);
  b.type = "button"; b.addEventListener("click", fn);
  return b;
 }
 function signature(record) {
  const date = new Intl.DateTimeFormat(undefined, {dateStyle:"medium"}).format(new Date(record.time));
  return node("p", record.name + " · " + date, "trail-first-signature");
 }
 function dispatch(action, ctx, actions) {
  window.dispatchEvent(new CustomEvent(action, {detail:{player:ctx.player(), cache, stop, actions}}));
 }
 function openHide(ctx, opener, onSign) {
  if (document.getElementById("trail-first-cache-dialog")?.open) return;
  const owner = ownerKey(ctx.player());
  const d = node("dialog", "", "trail-first-cache-dialog");
  d.id = "trail-first-cache-dialog";
  d.setAttribute("aria-labelledby", "trail-first-cache-title");
  const head = node("header"), heading = node("h2", title);
  heading.id = "trail-first-cache-title";
  const close = button("Back to the trail", () => d.close());
  head.append(heading, close);
  const figure = node("figure", "", "trail-first-cache-figure");
  const art = node("img");art.src = "trail-first-cache-closed.webp";art.width = 800;art.height = 400;
  art.alt = "A little brass tin between the mossy roots of a moonlit gum.";
  figure.append(art, node("span", "", "trail-first-cache-moonlight"));
  const body = node("div", "", "trail-first-cache-panel");
  const actions = node("div", "", "trail-first-cache-side-actions");
  const status = node("p", "", "trail-first-cache-status");
  status.setAttribute("role", "status");
  d.append(head, figure, body, actions, status);
  let focusTarget;
  function showLog(record, reason = "") {
   art.src = "trail-first-cache-open.webp";
   art.alt = "The brass tin is open, with a folded logbook tucked inside.";
   body.replaceChildren();
   const log = node("h3", "Firefly Hollow logbook"); log.tabIndex = -1;
   body.append(log, signature(record), node("p", "You found the hide, signed the logbook and tucked it back for the next explorer. Your entry stays in this browser."));
   focusTarget = log;
   window.TrailSharedKevins?.cache(actions,"au",4,true);
   if (reason) dispatch(reason, ctx, actions);
  }
  function openTin() {
   art.src = "trail-first-cache-open.webp";
   art.alt = "The brass tin is open, with a folded logbook tucked inside.";
   body.replaceChildren();
   const log = node("h3", "Inside the tin");
   body.append(log, node("p", "Under the lid there’s a dry little logbook. A cache find isn’t complete until you sign it."));
   const sign = button("Sign the logbook", () => {
    if (owner !== ownerKey(ctx.player())) {d.close(); return;}
    const existing = logRecord(ctx.getLog());
    if (existing) { showLog(existing, "trail-first-cache-logbook"); focusTarget.focus(); return; }
    const record = {name: cleanName(ctx.player()) || "Guest explorer", time: Date.now()};
    if (!ctx.setLog(record)) {status.textContent = "This browser couldn’t save the entry. You can try again or keep walking."; return;}
    onSign(); showLog(record, "trail-first-cache-signed");
    status.textContent = "Firefly Hollow is signed.";
    focusTarget.focus();
   }, "cache-action");
   body.append(sign);sign.focus({preventScroll:true});
  }
  const record = logRecord(ctx.getLog());
  if (record) showLog(record);
  else {
   body.append(node("p", "The notch was a clue. You lift a loose curl of bark and find a little brass tin behind it."));
   focusTarget = button("Open the cache", openTin, "cache-action");
   body.append(focusTarget);
  }
  document.body.append(d);
  d.addEventListener("close", () => {
   d.remove();
   if (opener.isConnected) opener.focus({preventScroll:true});
  }, {once:true});
  d.showModal();focusTarget.focus({preventScroll:true});
  if (record) dispatch("trail-first-cache-logbook", ctx, actions);
 }
 function mount(ctx) {
  context = ctx;
  const {key, stage, foot, makeMarker} = ctx;
  document.getElementById("trail-first-pam-nudge")?.remove();
  let nudge;
  const alreadySigned = signed(), showNudge = !alreadySigned && ctx.newExplorer();
  if ((key === "glade" || key === stop) && showNudge) {
   nudge = node("aside", "", "trail-first-pam-nudge");nudge.id = "trail-first-pam-nudge";
   nudge.setAttribute("aria-label", "A trail tip from Pam");
   const p = node("p"), who = node("strong", "Pam: ");
   p.append(who, document.createTextNode(key === "glade" ?
    "Follow the fireflies. I know a tiny geocache at the crossroads where you can sign your first log." :
    "See the little notch in the pale gum’s bark? Take a closer look."));
   nudge.append(p);
   if (key === "glade") nudge.append(button("Read Pam’s full welcome", ctx.welcome));
   stage.before(nudge);
  }
  if (key !== stop) return;
  const name = () => signed() ? "Reopen the Firefly Hollow logbook" : "Inspect the little mark";
  const inspect = (e) => openHide(ctx, e.currentTarget, () => {
   marker.setAttribute("aria-label", name());marker.title = name();action.textContent = name();
   nudge?.remove();ctx.note.textContent = "Firefly Hollow signed. Find your entry in Album & saves.";
  });
  const marker = makeMarker(name(), "search", 33, 32, inspect);
  marker.id = "trail-first-cache-marker";
  marker.dataset.trailFirstCache = cache;
  const action = button(name(), inspect);
  action.id = "trail-first-cache-action";
  foot.append(action);
 }
 function writeLog(container, record) {
  const entry = logRecord(record);
  const d = container.querySelector("#trail-first-cache-album") || node("details", "", "trail-first-cache-album");
  if (!entry) { d.remove(); return; }
  d.id = "trail-first-cache-album";
  d.replaceChildren(node("summary", "Firefly Hollow · Cache log"), signature(entry));
  if (!d.isConnected) container.querySelector("#logbook")?.after(d);
 }
 window.TrailFirstCache = Object.freeze({mount, signed, tip, read:logRecord, writeLog});
})();
