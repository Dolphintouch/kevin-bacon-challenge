"use strict";
window.USLostPostcard=function({slot,waypoint,openGps,refresh}) {
 const saveKey=slot+":lost-postcard-v1", by=id=>document.getElementById(id);
 let stage=0, opener=null, fromBook=false, flip=null, joined=false, saved=true;
 try{const n=Number(localStorage.getItem(saveKey));stage=n===2?2:n===1?1:0}catch{}
 const write=n=>{stage=n;try{localStorage.setItem(saveKey,String(n));saved=true}catch{saved=false}};
 const card='us-lost-postcard-watercolour.webp';
 const d=by('lostPostcard'), view=by('lostPostcardView'), story=by('lostPostcardStory'), credit=by('lostPostcardCredit'), status=by('lostPostcardStatus');
 const find=by('lostPostcardAction'), download=by('lostPostcardDownload'), flipButton=by('lostPostcardFlip');
 function face(reverse){
  view.dataset.face=reverse?'back':'front';
  by('lostPostcardPhoto').hidden=!reverse;credit.hidden=!reverse;
  view.querySelectorAll('.lp-piece').forEach(e=>e.hidden=reverse);
  flipButton.textContent=reverse?'Turn to the watercolour':'Flip postcard';
  story.hidden=!reverse;
 }
 function show(mode,e,book=false){
  if(!d.open)opener=e?.currentTarget||document.activeElement;fromBook=book;flip=false;
  const complete=stage===2, second=mode==='hide'&&stage>0;
  by('lostPostcardTitle').textContent=complete?'Kevin’s Lost Postcard':second?'The second half':'A torn postcard';
  by('lostPostcardIntro').textContent=complete?'Two halves, one moonlit river. The bonus cache is signed.':second?'Under the loose capstone a small tin is wedged in the dry. The torn edge of the paper matches the half you found.':'Fireflies blink around the old marker. A torn postcard was tucked into a notch, with a waypoint pencilled on the back.';
  view.dataset.step=complete?'joined':second?'both':'first';
  view.dataset.join=String(joined);
  face(false);
  status.textContent=complete?(saved?'Saved with this explorer in this browser.':'Found for this visit. This browser couldn’t save it.'):second?'Sign the bonus logbook to join the two halves.':waypoint+' · Game coordinates only';
  find.hidden=complete;find.textContent=second?'Sign and join the postcard':'Load waypoint into GPS';
  flipButton.hidden=download.hidden=!complete;
  find.onclick=second?()=>{
    write(2);joined=true;show('hide',null);flipButton.focus({preventScroll:true});
  }:()=>{
    d.close();openGps();
  };
  if(!d.open)d.showModal();
 }
 function openFirst(e){
  if(stage===0){write(1);const inScene=e?.currentTarget?.classList.contains('hotspot');refresh();
   const ref=inScene?document.querySelector('#spots [aria-label="Inspect the firefly trail marker"]'):[...by('markers').children].find(x=>x.textContent==='Inspect the firefly trail marker');
   e={currentTarget:ref};
  }
  show('post',e);
 }
 function openSecond(e){if(stage>0) show('hide',e)}
 by('lostPostcardClose').onclick=()=>d.close();
 flipButton.onclick=()=>{joined=false;view.dataset.join='false';flip=!flip;face(flip)};
 d.addEventListener('close',()=>{
  if(document.querySelector('dialog[open]'))return;
  if(fromBook){by('diary').showModal();return;}
  if(opener?.isConnected)opener.focus({preventScroll:true});
 });
 const art=view.querySelectorAll('.lp-piece img');
 art.forEach(i=>i.src=card);
 download.href=card;
 return {hasClue:()=>stage>=1,openFirst,openSecond,
   paintBook(holder){
    if(!stage)return;
    const box=document.createElement('section');box.className='lp-book';
    const h=document.createElement('h3');h.textContent='Bonus cache · Kevin’s Lost Postcard';
    const p=document.createElement('p');p.textContent=stage===2?'Signed and saved. Does not count toward the three trail postcards.':'One half saved. Use its waypoint to find the other.';
    const b=document.createElement('button');b.type='button';b.textContent=stage===2?'Open the saved postcard':'Read the saved half';
    b.onclick=e=>{by('diary').close();show('post',e,true)};
    box.append(h,p,b);holder.append(box);
   }
 };
};
