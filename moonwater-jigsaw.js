(() => {
  "use strict";
  const start=[3,1,6,0,4,2,7,5,8];
  let active=null;
  window.openMoonwaterJigsaw=({slot="guest",award,art="moonwater-paint-whale.webp"}={})=>{
    if(active?.open){active.focus();return;}
    const key="moonwater-jigsaw-v1:"+String(slot);
    const isSolved=a=>a.every((tile,i)=>tile===i);
    let saved={};
    try{saved=JSON.parse(localStorage.getItem(key))||{};}catch{}
    let board=Array.isArray(saved.board)&&saved.board.length===9&&new Set(saved.board).size===9&&saved.board.every(n=>Number.isInteger(n)&&n>=0&&n<9)?saved.board.slice():start.slice();
    let claimed=saved.claimed===true;
    if(claimed) board=[0,1,2,3,4,5,6,7,8];
    let claimedNow=false, picked=-1, showNumbers=false, returnTo=document.activeElement;
    function save(){try{localStorage.setItem(key,JSON.stringify({board,claimed}));}catch{}}
    const d=document.createElement("dialog");active=d;
    d.className="mw-jig";
    d.setAttribute("aria-labelledby","mw-jig-title");
    d.innerHTML='<div class="mw-jig-head"><div><p>Upper Moonpool Cave · Optional puzzle</p><h2 id="mw-jig-title">The Whale in Pieces</h2></div><button type="button" class="mw-jig-close" aria-label="Close jigsaw">Close</button></div><p id="mw-jig-instructions">The whale pieces are spread out on a flat sandstone rock. Tap two pieces to swap them.</p><div class="mw-jig-rock"><div class="mw-jig-layout"><div class="mw-jig-board" role="group" aria-label="Three by three whale jigsaw on the sandstone rock" aria-describedby="mw-jig-instructions"></div><figure><img alt="Reference picture for the completed whale watercolour"><figcaption>Completed picture</figcaption></figure></div></div><div class="mw-jig-actions"><button type="button" class="mw-jig-hint" aria-pressed="false">Show numbered hint</button><button type="button" class="mw-jig-reset">Restart jigsaw</button><button type="button" class="mw-jig-award" hidden>Take swap item</button></div><p class="mw-jig-status" aria-live="polite" aria-atomic="true"></p>';
    const $=s=>d.querySelector(s), box=$(".mw-jig-board"), status=$(".mw-jig-status"), take=$(".mw-jig-award"), hint=$(".mw-jig-hint"), reset=$(".mw-jig-reset");
    $("img").src=art;
    const tiles=Array.from({length:9},(_,i)=>{
      const b=document.createElement("button"); b.type="button";b.className="mw-jig-tile"; b.innerHTML='<span class="mw-jig-num" aria-hidden="true"></span>';
      b.style.backgroundImage="url("+JSON.stringify(art)+")";
      b.addEventListener("click",()=>{
        if(isSolved(board))return;
        if(picked===i){picked=-1; render("Tile deselected.");return;}
        if(picked<0){picked=i;render("Tile selected. Choose a second tile to swap.");return;}
        [board[picked],board[i]]=[board[i],board[picked]];picked=-1;save();
        render(isSolved(board)?"Picture complete! Take your swap item when you’re ready.":"Tiles swapped.");
        if(isSolved(board))take.focus();
      });
      b.addEventListener("keydown",e=>{
        let next=i;
        if(e.key==="ArrowLeft"&&i%3>0)next=i-1;
        if(e.key==="ArrowRight"&&i%3<2)next=i+1;
        if(e.key==="ArrowUp"&&i>=3)next=i-3;
        if(e.key==="ArrowDown"&&i<6)next=i+3;
        if(e.key.startsWith("Arrow")){e.preventDefault();tiles[next].focus();}
      });
      box.append(b); return b;
    });
    function render(message){
      const solved=isSolved(board);
      box.classList.toggle("with-numbers",showNumbers);
      tiles.forEach((button,i)=>{
        const tile=board[i];
        button.style.backgroundPosition=((tile%3)*50)+"% "+(Math.floor(tile/3)*50)+"%";
        button.setAttribute("aria-label","Row "+(Math.floor(i/3)+1)+", column "+(i%3+1)+": picture tile "+(tile+1)+(tile===i?" (in place)":""));
        button.setAttribute("aria-pressed",String(i===picked));
        button.setAttribute("aria-disabled",String(solved));
        button.firstElementChild.textContent=String(tile+1);
      });
      // Screen reader players always have equivalent access to piece identities.
      take.hidden=!solved||claimed;
      reset.hidden=solved;
      hint.setAttribute("aria-pressed",String(showNumbers));
      hint.textContent=showNumbers?"Hide numbered hint":"Show numbered hint";
      if(message) status.textContent=message;
      else if(claimed)status.textContent=claimedNow?"Swap item added to your backpack.":"You’ve already collected this explorer’s swap item.";
      else if(solved)status.textContent="Picture complete! Take your swap item when you’re ready.";
      else status.textContent="";
    }
    hint.addEventListener("click",()=>{showNumbers=!showNumbers;render(showNumbers?"Put tile 1 at the top left, then count across each row to tile 9 at the bottom right.":"Numbered hint hidden.");});
    reset.addEventListener("click",()=>{board=start.slice();picked=-1;save();render("Jigsaw restarted.");tiles[0].focus();});
    take.addEventListener("click",()=>{
      if(claimed||!isSolved(board))return;
      if(typeof award==="function"&&award()===true){claimed=claimedNow=true;save();render();$(".mw-jig-close").focus();}
      else render("There’s no room for the reward right now. Make room in your backpack, then come back. Your completed puzzle is saved.");
    });
    $(".mw-jig-close").addEventListener("click",()=>d.close());
    d.addEventListener("close",()=>{active=null;d.remove();if(returnTo?.isConnected)returnTo.focus();});
    (document.fullscreenElement||document.body).append(d);render();d.showModal();$(".mw-jig-close").focus();
  };
})();