/* Optional weather observations. No save data, timers or overlays on the trail. */
(() => {
  "use strict";
  const moments = Object.freeze({
    au: { title: "Starlight Ridge Wildflower Track", label: "Watch the passing shower", name: "A passing bush shower", kind: "shower", description: "A fine veil of rain crosses the ridge, then clears. The evening light returns to the wildflowers." },
    uk: { title: "Stillwater Lookout", label: "Watch the clouds part", name: "A window in the clouds", kind: "clouds", description: "The last bands of cloud pass over the tarn, leaving a little more of the twilight sky visible." },
    us: { title: "Bluff trail", label: "Watch the evening light change", name: "A breath of evening air", kind: "shade", description: "A slow cloud shadow moves across the woodland; the warm light slips back between the trees." },
    de: { title: "Beechwood Listening Glade", label: "Watch the lanternlike light", name: "Light through the beech leaves", kind: "light", description: "As the air clears, a soft shaft of amber light reaches the woodland floor." },
    nl: { title: "The Silver Tide Lookout", label: "Look for a sunset rainbow", name: "A rainbow over the tidal flats", kind: "rainbow", description: "A faint rainbow briefly appears in the clearing sky, opposite the evening sun." },
    sc: { title: "Peatglass Moor", label: "Watch the Highland mist lift", name: "Mist across the moor", kind: "mist", description: "Low silver mist drifts across the peat and quietly lifts again." }
  });
  let active = null, button = null;
  function el(tag, cls, value) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value) node.textContent = value;
    return node;
  }
  function makeButton(value, cls) {
    const node = el("button", cls, value);
    node.type = "button";
    return node;
  }
  function remove() {
    if (active) active.finish(false);
    if (button) button.remove();
    button = null;
  }
  function open(config, art, opener) {
    if (active) active.finish(false);
    const dialog = el("dialog", "lt-weather-dialog");
    if (typeof dialog.showModal !== "function") return;
    dialog.setAttribute("aria-labelledby", "lt-weather-heading");
    const top = el("header", "lt-weather-heading-row");
    const heading = el("h2", "", config.name);
    heading.id = "lt-weather-heading";
    const close = makeButton("Back to the trail", "lt-weather-action");
    top.append(heading, close);
    const description = el("p", "lt-weather-description", config.description);
    const canvas = el("div", "lt-weather-canvas");
    const image = el("img", "lt-weather-art");
    image.alt = config.title;
    image.src = art;
    const atmosphere = el("div", "lt-weather-atmosphere");
    atmosphere.setAttribute("aria-hidden", "true");
    atmosphere.dataset.kind = config.kind;
    atmosphere.append(el("div", "lt-weather-layer lt-weather-primary"), el("div", "lt-weather-layer lt-weather-secondary"));
    canvas.append(image, atmosphere);
    const actions = el("footer", "lt-weather-actions");
    const status = el("p", "lt-weather-status", "");
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    const restart = makeButton("Replay", "lt-weather-action");
    const stop = makeButton("Stop weather", "lt-weather-action");
    actions.append(status, stop, restart);
    dialog.append(top, canvas, description, actions);
    document.body.append(dialog);
    const media = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    let timer = null, closed = false;
    const settle = (message, end) => {
      clearTimeout(timer);
      timer = null;
      atmosphere.classList.remove("lt-weather-playing", "lt-weather-still");
      if (end) atmosphere.classList.add("lt-weather-still");
      restart.disabled = false;
      stop.disabled = true;
      status.textContent = message;
    };
    const start = () => {
      if (closed) return;
      if (media && media.matches) {
        settle("Still view · reduced motion", true);
        return;
      }
      clearTimeout(timer);
      atmosphere.classList.remove("lt-weather-still", "lt-weather-playing");
      void atmosphere.offsetWidth;
      atmosphere.classList.add("lt-weather-playing");
      restart.disabled = true;
      stop.disabled = false;
      status.textContent = "A quiet moment in the weather…";
      timer = setTimeout(() => settle("Weather moment complete.", config.kind === "rainbow"), 7600);
    };
    const finish = (restoreFocus = true) => {
      if (closed) return;
      closed = true;
      clearTimeout(timer);
      if (media && media.removeEventListener) media.removeEventListener("change", preference);
      document.removeEventListener("visibilitychange", hidden);
      if (dialog.open) dialog.close();
      dialog.remove();
      if (active && active.dialog === dialog) active = null;
      if (restoreFocus && opener.isConnected) opener.focus({preventScroll:true});
    };
    const preference = () => {
      if (media.matches) settle("Still view · reduced motion", true);
    };
    const hidden = () => { if (document.hidden) settle("Weather stopped.", false); };
    close.addEventListener("click", () => finish());
    dialog.addEventListener("cancel", event => { event.preventDefault(); finish(); });
    dialog.addEventListener("close", () => finish());
    restart.addEventListener("click", start);
    stop.addEventListener("click", () => settle("Weather stopped.", false));
    image.addEventListener("error", () => settle("The scenery could not be loaded.", false));
    if (media && media.addEventListener) media.addEventListener("change", preference);
    document.addEventListener("visibilitychange", hidden);
    active = {dialog, finish};
    try { dialog.showModal(); } catch (_) { finish(false); return; }
    start();
  }
  function scene({region, title, owner, stage, controls, art} = {}) {
    remove();
    const config = moments[region];
    if (!config || config.title !== title || !controls || !controls.isConnected || !art) return;
    // The trail supplies the same scene image used by its hotspots. Open it only on demand.
    button = makeButton(config.label, "lt-weather-launch");
    button.dataset.ltWeather = region;
    button.addEventListener("click", () => open(config, art, button));
    controls.appendChild(button);
  }
  window.TrailWeatherWonders = Object.freeze({scene});
})();
