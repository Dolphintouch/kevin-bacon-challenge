(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const image = document.querySelector('#painted-stage > #painted-img, #scene > #picture');
  if (!image) return;
  const stage = image.parentElement;
  // Patches are authored against the art, away from wildlife markers and trail exits.
  // Each row defines x, y, horizontal radius, vertical radius (percent of scene).
  const canopy = {
    'moonlight-painted-glade-owl': [[7, 24, 10, 23], [27, 12, 14, 13]],
    'moonlight-painted-glade-empty': [[7, 24, 10, 23], [27, 12, 14, 13]],
    'moonlight-painted-wood-bank': [[12, 16, 16, 18], [87, 51, 14, 17]],
    'moonlight-painted-wood-far-bank': [[25, 10, 20, 13], [88, 52, 13, 13]],
    'moonlight-painted-wood-dragonfly-bend': [[84, 19, 14, 14]],
    'moonlight-painted-wood-gum-canopy': [[72, 17, 22, 18]],
    'moonlight-painted-ridge-track': [[23, 10, 22, 13]],
    'moonlight-painted-wood-hollow': [[87, 54, 14, 18]],
    'mistwood-falls': [[6, 59, 10, 21], [79, 5, 15, 16]],
    'mistwood-hollow': [[6, 22, 10, 22]],
    'mistwood-walk-arrival': [[45, 5, 22, 11], [9, 65, 11, 14]],
    'mistwood-walk-hollow-arrival': [[45, 10, 23, 14]],
    'us-savannah': [[25, 9, 24, 15]],
    'us-walk-savannah-0': [[23, 8, 21, 13], [90, 18, 10, 18]],
    'us-walk-sandhills-0': [[27, 11, 22, 14]],
    'us-walk-savannah-1': [[35, 19, 19, 21]],
    'us-walk-james-1': [[10, 13, 17, 17]],
    'us-walk-james-0': [[10, 18, 14, 19], [92, 17, 11, 18]],
  };
  let patches = [], inView = !('IntersectionObserver' in window), queued = 0, timer = 0, stir;
  const woodlandName = () => new URL(image.src, document.baseURI).pathname.split('/').pop().replace(/\.webp$/i, '');
  function clear() {
    patches.forEach(el => el.remove());
    patches = [];
    stir?.cancel();
    stir = null;
  }
  function render() {
    clear();
    const rows = image.getAttribute('src') && canopy[woodlandName()];
    if (reduced.matches || !rows || !image.complete || !image.naturalWidth || !image.offsetWidth) return;
    const style = getComputedStyle(image);
    if (style.objectFit !== 'cover' && style.objectFit !== 'contain') return;
    rows.forEach(([x,y,rx,ry], i) => {
      const el = document.createElement('span');
      el.className = 'trail-woodland-motion';
      el.setAttribute('aria-hidden', 'true');
      el.toggleAttribute('data-in-view', inView);
      Object.assign(el.style, {
        left: image.offsetLeft + 'px', top: image.offsetTop + 'px',
        width: image.offsetWidth + 'px', height: image.offsetHeight + 'px',
      });
      const values = {
        art: 'url("' + image.currentSrc + '")', size: style.objectFit, position: style.objectPosition,
        mask: 'radial-gradient(ellipse ' + rx + '% ' + ry + '% at ' + x + '% ' + y + '%, #000 24%, #000b 53%, transparent 100%)',
        time: (8.7 + i * 3.1) + 's', delay: (-1.4 - i * 2.8) + 's',
        x: (i ? -3.4 : 4.1) + 'px', y: (i ? 1.4 : -2.1) + 'px',
      };
      for (const [name, value] of Object.entries(values)) el.style.setProperty('--woodland-' + name, value);
      image.after(el);
      patches.push(el);
    });
  }
  function scheduleRender() {
    clearTimeout(queued);
    // Let the game's own scene-arrival transition finish before layering its art.
    queued = setTimeout(render, 720);
  }
  const visibleSprites = [
    '#painted-beacons .nature-creature[data-nature-sprite]',
    '#spots .whisper-wildlife img', '#spots .coppice-wren',
  ].join(',');
  function scheduleStir() {
    clearTimeout(timer);
    if (reduced.matches || !inView || document.hidden) return;
    timer = setTimeout(() => {
      const candidates = [...stage.querySelectorAll(visibleSprites)].filter(sprite =>
        sprite.complete && sprite.naturalWidth && sprite.getClientRects().length &&
        !sprite.getAnimations().some(a => a.playState === 'running' || a.pending) &&
        getComputedStyle(sprite).visibility === 'visible' && +getComputedStyle(sprite).opacity > .9
      );
      const animal = candidates[Math.floor(Math.random() * candidates.length)];
      if (animal && !stage.closest('[hidden]')) {
        // Individual rotate blends with the existing placement transform. The button,
        // photo compositor, wildlife encounters and discoverable state are untouched.
        stir = animal.animate([
          {rotate:'0deg'}, {rotate:'-3deg',offset:.33},
          {rotate:'1.5deg',offset:.69}, {rotate:'0deg'},
        ], {duration:820,easing:'ease-in-out'});
      }
      scheduleStir();
    }, 4200 + Math.random() * 6000);
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    patches.forEach(el => el.toggleAttribute('data-in-view', inView));
    if (!inView) stir?.cancel();
    scheduleStir();
  }, {threshold:.05}).observe(stage);
  if ('ResizeObserver' in window) new ResizeObserver(scheduleRender).observe(image);
  new MutationObserver(() => { clear(); scheduleRender(); }).observe(image, {attributes:true, attributeFilter:['src', 'srcset']});
  image.addEventListener('load', scheduleRender);
  reduced.addEventListener('change', () => { clear(); scheduleRender(); scheduleStir(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stir?.cancel(); scheduleStir(); });
  scheduleRender();
  scheduleStir();
})();
