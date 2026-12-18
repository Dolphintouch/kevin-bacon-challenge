/* Optional route; it owns a separate save and never changes seals or nature goals. */
window.MistwoodLanternCache = ({stage, spots, markers, caption, slot, player, soundAllowed, walk}) => {
  const key = slot + ':lantern-cache-v1';
  const node = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  };
  const button = (label, run, cls) => {
    const b = node('button', cls, label);
    b.type = 'button';
    b.addEventListener('click', run);
    return b;
  };
  let state = 'idle', fallbackLogged = false, opener, audio;
  let insideSound = false;
  const logged = () => {
    try { return fallbackLogged || localStorage.getItem(key) === 'found'; }
    catch { return fallbackLogged; }
  };
  const reflectors = () => {
    const effect = node('div', 'ml-lantern-light');
    effect.setAttribute('aria-hidden', 'true');
    stage.append(effect);
  };
  const tool = (label, run, [x,y], glyph = '✦') => {
    const rb = button(label, run, 'ml-lantern-button');
    markers.append(rb);
    if (x !== null) {
      const h = button(glyph, run, 'hotspot ml-lantern-pin');
      h.setAttribute('aria-label', label);
      h.title = label;
      h.style.setProperty('--x', x+'%');
      h.style.setProperty('--y', y+'%');
      spots.append(h);
    }
    return rb;
  };
  function sound(inside) {
    if (state === 'idle' || !soundAllowed()) {
      if (audio) { audio.pause(); audio.currentTime = 0; }
      return;
    }
    if (!audio || insideSound !== inside) {
      if (audio) audio.pause();
      insideSound = inside;
      audio = new Audio(inside ? 'mistwood-waterfall-muffled.ogg' : 'mistwood-waterfall.ogg');
      audio.loop = true;
    }
    audio.volume = inside ? .20 : .32;
    audio.play().catch(()=>{});
  }
  function reset() {
    if (stage.dataset.lantern) delete stage.dataset.lantern;
    stage.querySelectorAll('.ml-lantern-light, .ml-lantern-pin').forEach(el=>el.remove());
    markers.querySelectorAll('.ml-lantern-button').forEach(el=>el.remove());
    if (audio) { audio.pause(); audio.currentTime = 0; }
    if (dialog.open) dialog.close();
    state = 'idle';
  }
  const dialog = node('dialog','ml-lantern-cache');
  const lead = node('div','ml-lantern-cache-lead');
  const title = node('h2','','The Ammonite Cache');
  title.id = 'mistwood-lantern-cache-title';
  dialog.setAttribute('aria-labelledby', title.id);
  const close = button('Back to the grotto',()=>dialog.close());
  const art = node('img','ml-lantern-cache-art');
  const closedArt = 'mistwood-lantern-cache-closed.webp', insideArt = 'mistwood-lantern-cache-open.webp';
  const description = node('p');
  const note = node('p','ml-lantern-note');
  note.setAttribute('role','status');
  function sign() {
    if (dialog.dataset.cachePhase !== "open" || logged()) return;
    fallbackLogged = true;
    let saved = false;
    try { localStorage.setItem(key,'found'); saved = true; } catch {}
    logBtn.disabled = true;
    logBtn.textContent = '✓ Logbook signed';
    note.textContent = (player ? player + ', you' : 'You') + ' signed the night cache. ' +
      (saved ? 'This bonus find is saved in this browser.' : 'Your browser couldn’t save this find after you leave.');
    close.focus();
  }
  const logBtn = button('Sign the night-cache logbook',sign,'ml-lantern-sign');
  const openBtn = button('Open cache', reveal, 'ml-lantern-sign');
  lead.append(title,close);
  dialog.append(lead,art,description,openBtn,logBtn,note);
  document.body.append(dialog);
  dialog.addEventListener('close',()=> { if (opener?.isConnected) opener.focus({preventScroll:true}); });
  function reveal() {
    dialog.dataset.cachePhase = 'open';
    art.src = insideArt;
    art.alt = 'A small open cache tin with a paper logbook and an ammonite token, tucked behind a slate cover.';
    description.textContent = 'The spiral-marked stone lifts. Inside, a little tin has kept the logbook dry.';
    note.textContent = logged() ? 'You’ve already signed this bonus cache.' : 'An optional find, separate from the Water Seal.';
    logBtn.disabled = logged();
    logBtn.textContent = logged() ? '✓ Logbook signed' : 'Sign the night-cache logbook';
    openBtn.hidden = true;
    logBtn.hidden = false;
    (logBtn.disabled ? close : logBtn).focus({preventScroll:true});
  }
  function openCache(e) {
    if (dialog.open) return;
    opener = e.currentTarget;
    dialog.dataset.cachePhase = 'closed';
    art.src = closedArt;
    art.alt = 'A closed ammonite-carved slate panel in a mossy grotto, lit by a lantern beside the waterfall.';
    description.textContent = 'A lantern glints off the ammonite carving. The slate panel is still shut, but there’s a little hinge on the left.';
    note.textContent = '';
    logBtn.hidden = true;
    openBtn.hidden = false;
    const preload = new Image();
    preload.src = insideArt;
    dialog.showModal();
    openBtn.focus({preventScroll:true});
  }
  function render(stop) {
    delete stage.dataset.lantern;
    stage.querySelectorAll('.ml-lantern-light, .ml-lantern-pin').forEach(el=>el.remove());
    markers.querySelectorAll('.ml-lantern-button').forEach(el=>el.remove());
    if (!['bank','ledge','lantern-grotto'].includes(stop)) { reset(); return; }
    if (stop === 'bank') {
      // Returning to the bank puts the lantern back into its resting state.
      if (state !== 'bank-lit') state = 'idle';
      if (state === 'idle') {
        tool('Lift your lantern',()=>{
          state='bank-lit'; render('bank'); spots.querySelector('.ml-lantern-pin')?.focus({preventScroll:true});
        },[null,null]);
      } else {
        stage.dataset.lantern='bank'; reflectors();
        caption.textContent='A tiny amber glint answers from across the beck. Follow the wet ledge, not the water.';
        tool('Follow the reflected glint',()=>{state='ledge-lit';walk('ledge')},[75,64]);
      }
    } else if (stop === 'ledge') {
      if (state !== 'ledge-lit') {
        state='idle';
        tool('Raise the lantern into the spray',()=>{
          state='ledge-lit'; render('ledge'); spots.querySelector('.ml-lantern-pin')?.focus({preventScroll:true});
        },[null,null]);
      } else {
        stage.dataset.lantern='ledge'; reflectors();
        caption.textContent='A second reflector shines under the rock lip. There’s room for a path behind the curtain.';
        tool('Follow the light behind the curtain',()=>{state='grotto';walk('lantern-grotto')},[63,35]);
      }
    } else {
      state='grotto'; stage.dataset.lantern='grotto'; reflectors();
      tool('Inspect the ammonite carving',openCache,[74,51],'⌕');
    }
    sound(stop==='lantern-grotto');
  }
  return {render,reset,toggleSound:()=>sound(state==='grotto')};
};
