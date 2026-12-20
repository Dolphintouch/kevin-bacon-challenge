"use strict";
(() => {
  // A short local performance, independent of journal/save state.
  const active=new WeakMap(),ns="http://www.w3.org/2000/svg", clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
  const ease=t=>t*t*(3-2*t), cut=(t,a,b)=>clamp((t-a)/(b-a),0,1);
  const node=(tag,attrs={})=>{
    const n=document.createElementNS(ns,tag);
    for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));
    return n;
  };
  const shape=(g,d,fill,stroke,sw=1)=>{const a=node("path",{d,fill,stroke:stroke||"none","stroke-width":sw,"stroke-linecap":"round","stroke-linejoin":"round"});g.append(a);return a};
  const group=(parent,transform="")=>{const g=node("g",{transform});parent.append(g);return g};
  const dot=(g,cx,cy,r,fill)=>g.append(node("circle",{cx,cy,r,fill}));
  const lerp=(a,b,t)=>a+(b-a)*t;
  const choose=({name="",cue="",mode=""})=>{
    const s=(name+" "+cue).toLowerCase();
    if(/sea star/.test(s))return "still";
    if(/firefl/.test(s))return "firefly";
    if(/glider/.test(s))return "glider";
    if(/turtle|slider/.test(s))return "turtle";
    if(/crab/.test(s))return "crab";
    if(/frog/.test(s))return "frog";
    if(/whirligig/.test(s))return "beetle";
    if(/moth|damselfly|demoiselle|jewelwing|whitetail|dragonfly/.test(s)||mode==="insect")return "insect";
    if(/kangaroo|wallaby/.test(s)||mode==="hop")return "roo";
    if(/fox/.test(s))return "fox";
    if(/squirrel/.test(s))return "squirrel";
    if(/woodlouse|woodlice/.test(s))return "louse";
    if(/lizard|gecko/.test(s))return "lizard";
    if(/mouse|vole/.test(s)||mode==="run")return "mouse";
    if(/owl/.test(s))return "owl";
    if(/heron/.test(s))return "heron";
    if(/eagle/.test(s))return "eagle";
    if(/falcon|peregrine/.test(s))return "falcon";
    if(mode==="drift")return "firefly";
    return "bird";
  };
  function bird(g,type){
    const owl=type==="owl", heron=type==="heron", eagle=type==="eagle", falcon=type==="falcon";
    const p=owl?["#bc9d7e","#8b6c67","#f5e4c7"]:heron?["#a6b1bd","#5e728a","#c7cacc"]:eagle?["#6e503d","#382d36","#eeeae0"]:falcon?["#7f91a6","#465468","#dbceaf"]:["#a58f83","#685e72","#dacbb9"];
    const wing=(mirror)=>{const w=group(g);w.dataset.part=mirror?"far-wing":"near-wing";
      const d=heron?"M0 1C11-8 20-26 46-34l11-1-3 6-10 9-4 11-9 3-7 9-12 1Z":falcon?"M0-1C18-15 26-31 56-32c-2 6-12 17-23 23l-6 9-13 5Z":"M0-1C15-20 34-32 55-32l-7 8 7-3-5 8-10 5 7-2-5 8-13 6 4-1-8 8-13 2Z";
      shape(w,d,p[0],p[1],1.15);
      shape(w,"M5 2Q25-5 47-25M11 4Q32-3 43-17M18 5l16-11", "none",p[1],1.1);
      shape(w,"M10-7Q28-26 51-29","none",p[2],.72).setAttribute("opacity",".6");
      return w;
    };
    const far=wing(true);
    shape(g,owl?"M-13 3-30 12-19 13-25 17-9 13Z":"M-12 1-34 4-29 7-33 10-15 10Z",eagle?p[2]:p[1]);
    if(heron)shape(g,"M-7 12-31 17-42 15M-5 14-31 20-42 20","none","#aa8467",1.55);
    shape(g,"M-18 4C-10-6 6-10 18-4q8 4 2 12-8 10-25 7Q-16 15-18 4Z",p[0],p[1],1);
    shape(g,"M-12 12Q4 17 17 8l-6 6q-15 7-24-2Z",p[2]);
    const near=wing(false);
    if(heron){
      shape(g,"M10 5q12 4 14-3 1-4-2-6 0-6 9-7l6 3-8 5q5 8-2 13-9 6-15 0Z",p[2],p[1],.65);
      shape(g,"M32-10 50-8 34-5Z","#d0ac78");
      dot(g,31,-9,1.15,"#252028");
    }else if(owl){
      shape(g,"M12 2q-4-10 5-12 4-1 7 3 7-3 11 2 4 6-4 12l-6 4Q15 9 12 2Z",p[2],p[1],.7);
      dot(g,21,0,1.7,"#29252d");dot(g,29,0,1.5,"#29252d");
      shape(g,"M23 4l5 0-3 4Z","#b28c66");
    }else{
      shape(g,"M12-1q2-10 12-10 8 0 11 7l-3 6-9 3Z",eagle?p[2]:p[0],p[1],.8);
      if(falcon)shape(g,"M24-8q8 0 10 4l-4 6-4-2 2-5Z",p[1]);
      shape(g,"M32-4 41-1 36 4l-3-3Z",eagle?"#d0a362":"#a68f72");
      dot(g,30,-5,1.45,"#211d26");
    }
    return (t,hz)=>{
      const f=cut(t,.05,.31),relax=1-cut(t,.70,.98),wave=Math.sin((t-.10)*2*Math.PI*hz),amp=f*relax;
      // Each wing pivots from its own shoulder. Two wings, not a mirrored third layer.
      const up=wave*amp;
      far.setAttribute("transform","translate(-2 -2) rotate("+(-25-19*up)+") scale(-"+lerp(.26,.73,f)+" "+(.36+.29*(1-up))+")");
      near.setAttribute("transform","translate(3 1) rotate("+(-5+27*up)+") scale("+lerp(.31,1,f)+" "+(.66+.31*(1-up))+")");
    };
  }
  function land(g,type){
    const roo=type==="roo", fox=type==="fox", squirrel=type==="squirrel", lizard=type==="lizard", frog=type==="frog", crab=type==="crab", louse=type==="louse";
    const p=fox?["#af6445","#593b45","#efd5ac"]:roo?["#a29383","#625b65","#d4c2a6"]:squirrel?["#a66a48","#65424b","#dab18a"]:frog?["#859a5a","#465f50","#bed27c"]:crab?["#a67752","#593d3b","#d6a477"]:lizard?["#829079","#4a6253","#b9ba89"]:["#94857a","#554d55","#d3b79e"];
    const tail=group(g);
    if(!frog&&!crab&&!louse){
      const d=fox?"M-13 1C-32-6-33-16-61-11c4 8 12 18 30 23l13 0Z":squirrel?"M-15 7C-29 10-43 6-40-12q-10-20-25-13 21 19 9 28 8 20 38 13Z":roo?"M-13 0q-16 8-52 17 19 5 40-3l12-3Z":"M-17 2q-31-5-46 10 30-9 46-2Z";
      shape(tail,d,p[0],p[1],.85);
      if(fox)shape(tail,"M-60-10q12-3 22 3l-7 8q-10-4-15-11Z",p[2]);
    }
    const leg=(x,y,rear,dim)=>{
      const l=group(g,"translate("+x+" "+y+")");
      const d=roo&&rear?"M-5-2Q7-2 10 7L0 19l15 0 3 4-22 1-3-6 8-11-7-2Z":frog&&rear?"M-2-3q11-3 10 4l-8 7 11 1 3 3-15 1-4-4 6-7Z":crab?"M-1-3 8-1 14 6 19 9l-3 2-9-3-4-6-4 2Z":"M-3-3 4-1 7 7 3 13 10 15l-2 2-9-1-1-5 3-6-4-4Z";
      shape(l,d,dim?p[1]:p[0],p[1],.7);
      l.dataset.part="leg";return l;
    };
    const back=leg(-14,8,true,true), fore=leg(12,7,false,true);
    if(crab||louse){leg(-16,5,false,true);leg(-6,8,true,false);leg(4,9,true,true);}
    shape(g,roo?"M-23 1q8-13 20-10 8 2 12 6l8-16 9 3-6 19q-8 12-24 14-15 0-19-9Z":frog?"M-25 5q4-19 25-15 8-11 22-1 7 6 3 16-11 12-33 11Z":"M-25 3q1-12 17-12 20-1 27 7 3 14-16 16-17 3-28-6Z",p[0],p[1],1);
    if(louse)shape(g,"M-17-5l1 15m4-17 1 21m5-22 1 23m5-22 2 22m4-20 2 18m4-15 2 11","none",p[1],.95);
    else if(crab){shape(g,"M15 4q9-16 17-13l-4 6 7-2q1 6-7 8Z",p[0],p[1]);dot(g,13,-6,1.5,p[2]);}
    else{
      const d=fox?"M15 0 15-16 22-12 26-17 29-9 41-2 38 2 28 5 15 8Z":roo?"M14-14 11-32 15-35 20-21 23-34 27-33 27-19 35-13 30-8 20-8Z":frog?"M10-8q0-9 9-8 7 1 8 8l-6 5-10-1Z":squirrel?"M14-4 14-13 17-17 21-11q8-1 12 7l-7 5Z":"M12-2q2-9 10-8 6 1 16 7l-6 5-14 2Z";
      shape(g,d,p[0],p[1],.7);dot(g,roo?28:fox?29:25,roo?-15:fox?-6:-6,1.28,"#25222b");
      shape(g,roo?"M10-5q7-10 12-6l-8 17-9 4Z":"M14 1 31-1l-5 6-9 4Z",p[2]);
    }
    const hind=leg(-13,10,true,false),front=leg(12,9,false,false);
    return t=>{
      const stride=Math.sin(t*2*Math.PI*(roo?3.2:louse?7:5)),ramp=cut(t,.10,.23);
      const vals=roo||frog?[stride,-stride*.2,stride*.84,-stride*.24]:[stride,-stride,-stride,stride];
      [[back,-14,8],[fore,12,7],[hind,-13,10],[front,12,9]].forEach(([l,x,y],i)=>l.setAttribute("transform","translate("+x+" "+y+") rotate("+(vals[i]*ramp*(roo?35:43))+")"));
      tail.setAttribute("transform","rotate("+(stride*(roo?4:10))+")");
    };
  }
  function water(g,type){
    const green=["#73958a","#416878","#bfd4ab"];
    const near=group(g), far=group(g);
    if(type==="turtle"){
      far.dataset.part="flipper";near.dataset.part="flipper";
      shape(far,"M5-5Q22-30 35-24 23-8 11 2ZM-16-6q-17-14-29-9 5 11 19 16Z",green[1]);
      shape(g,"M-39 4Q-20-17 8-14 25-10 29 3 16 22-9 19-30 17-39 4Z",green[0],green[1]);
      shape(g,"M-25-4-13 2-18 13m5-11 13-7 11 7-5 13m5-13 12-4M-10-12l10 7","none",green[1],1.15);
      shape(g,"M19 0q12-12 23-9 8 4 3 9-6 5-22 6Z",green[0],green[1]);
      dot(g,42,-5,1.35,"#142d32");
      g.append(near);
      shape(near,"M13 7q18 3 23 17-19 3-32-11m-20 0q-6 11-21 16 2-9 9-18",green[0],green[1]);
    }else {
      shape(g,"M-19 5q5-17 26-15 15 4 15 13-3 11-18 12-18 1-23-10Z","#4e626d","#253c42");
      shape(g,"M0-8v20m-13-9q10-10 24-5","none","#9eaf8e",1);
    }
    const wake=shape(g,"M-61 18q13-2 28 2-15 5-28 2m-5 5q13 2 25-1","none","#a8dbd1",1.3);
    return t=>{const a=Math.sin(t*7*Math.PI)*21;near.setAttribute("transform","rotate("+a+")");far.setAttribute("transform","rotate("+(-a)+")");wake.setAttribute("opacity",String((1-t)*.5));};
  }
  function small(g,type){
    if(type==="firefly"){[[-17,7],[2,-12],[19,4],[8,15]].forEach(([x,y],i)=>{dot(g,x,y,4.4,"#ffe8a83b");dot(g,x,y,1.7,i%2?"#d9f5aa":"#ffe5a2")});return t=>g.setAttribute("opacity",String(.54+.44*Math.sin(t*8*Math.PI)**2));}
    if(type==="glider"){shape(g,"M-10-10-43-23-31 3-7 13 14 5 39-20 9-10q-4-15-14-4Z","#a7a095","#595560",1.2);shape(g,"M-9 10Q-25 23-46 25","none","#7b7276",4);dot(g,5,-15,1.3,"#25232d");return ()=>{}}
    const a=group(g),b=group(g);
    for(const w of [a,b])shape(w,"M0 3Q3-14 25-19 36-19 35-12 28-4 15-2 29 0 22 9 7 14 0 3Z","#c7bcca","#5b647a",.7).setAttribute("opacity",".82");
    shape(g,"M-15 3 11 0q6 2 1 4l-26 2Z","#4d626e");
    return t=>{const z=.30+.7*Math.abs(Math.sin(t*18*Math.PI));a.setAttribute("transform","rotate(-11) scale("+z+" "+z+")");b.setAttribute("transform","rotate(8) scale(-"+z+" "+z+")");};
  }
  function animation({stage,x,y,mode,cue,name,sprite,sound=true,stillHere,finish}){
    if(sound&&cue)window.WildlifeCue?.play(cue);
    const complete=()=>{if(stillHere?.()!==false){sprite?.remove();finish?.()}};
    const type=choose({name,cue,mode});
    if(!stage||type==="still"||matchMedia("(prefers-reduced-motion: reduce)").matches||!window.requestAnimationFrame){if(stillHere?.()!==false)finish?.();return;}
    active.get(stage)?.(false);
    const flying=["owl","bird","heron","eagle","falcon"].includes(type);
    const aquatic=type==="turtle"||type==="beetle",air=type==="glider"||type==="insect"||type==="firefly";
    const width=stage.clientWidth,height=stage.clientHeight;
    if(!width||!height){complete();return;}
    const px=Number(x),py=Number(y),dir=px>53?-1:1;
    const dx=dir*clamp(width*(flying?.31:aquatic?.20:.24),67,236);
    const dy=flying?-clamp(height*(type==="heron"?.26:.37),65,185):type==="glider"?height*.15:type==="insect"?-height*.16:aquatic?height*.07:air?-height*.12:clamp(height*.025,3,14);
    const duration=flying?1030:aquatic?875:air?810:type==="roo"?990:850;
    const parent=stage, actor=node("svg",{viewBox:"-76 -49 151 100","aria-hidden":"true","data-wild-motion":type});
    const size=clamp(width*(flying?.145: type==="roo"?.13:aquatic?.10:air?.085:.115),air?29:42,flying?132:106);
    Object.assign(actor.style,{position:"absolute",pointerEvents:"none",zIndex:5,width:size+"px",height:"auto",left:px+"%",top:py+"%",overflow:"visible",filter:"drop-shadow(1px 3px 2px #09141ba8)",willChange:"transform,opacity"});
    const drawing=group(actor);
    const draw=flying?bird(drawing,type):aquatic?water(drawing,type):air?small(drawing,type):land(drawing,type);
    const original=sprite?.isConnected?sprite:null, originalVis=original?.style.visibility;
    if(original)original.style.visibility="hidden";
    stage.append(actor);
    let start=performance.now(),token,ended=false;
    const stop=(finished=true)=>{
      if(ended)return;ended=true;
      actor.remove();cancelAnimationFrame(token);active.delete(stage);
      document.removeEventListener("visibilitychange",finishOnBlur);
      if(original)original.style.visibility=originalVis;
      if(finished)complete();
    };
    const tick=now=>{
      if(!actor.isConnected){stop();return;}
      const t=clamp((now-start)/duration,0,1),launch=cut(t,.10,1);
      const pace=flying?launch**1.32:aquatic?ease(launch):Math.min(1,launch*1.10);
      let bob=0;
      if(flying)bob=(t<.14?Math.sin(t/.14*Math.PI)*3:Math.sin(t*(type==="heron"?6:9)*Math.PI)*2*(1-t));
      else if(type==="roo"||type==="frog")bob=-Math.abs(Math.sin(launch*Math.PI*(type==="roo"?2.8:1.9)))*(type==="roo"?17:11)*Math.sin(launch*Math.PI*.86);
      else if(!air&&!aquatic)bob=-Math.abs(Math.sin(launch*Math.PI*5))*3;
      else bob=Math.sin(launch*Math.PI*(type==="insect"?7:3))*5*(1-t);
      const fade=1-ease(cut(t,.67,1)),s=1-pace*(flying?.55:.38);
      const lean=flying?(-3-13*ease(launch)):(type==="glider"?10:0);
      actor.style.transform="translate(calc(-50% + "+(dx*pace)+"px),calc(-50% + "+(dy*(flying?launch**1.15:pace)+bob)+"px)) scale("+s+") scaleX("+dir+") rotate("+lean+"deg)";
      actor.style.opacity=String(fade);
      draw(t,type==="heron"?3.6:type==="owl"?4.7:type==="falcon"?5.8:6.6);
      if(t<1)token=requestAnimationFrame(tick);else stop();
    };
    const finishOnBlur=()=>{if(document.hidden)stop();};
    document.addEventListener("visibilitychange",finishOnBlur);
    active.set(stage,stop);
    tick(start);
  }
  window.TrailWildlifeDeparture={play:animation,profile:choose,cancel:stage=>active.get(stage)?.(false)};
})();
