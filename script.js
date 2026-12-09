(function(){
  "use strict";
  var $=function(i){return document.getElementById(i)};
  var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;

  var vw=$("viewer"),track=$("track"),ro=$("readout");
  var imgs=[].slice.call(track.children),tabs=[].slice.call($("stages").children);
  var reads=["Sculpt: untextured form","Texture: color and material pass","Topology: quad wireframe, 11,149 faces, 10,061 vertices"];
  var cur=0,timer=null,stopped=false,dragging=false;

  function stage(k){
    track.style.transform="translateX("+(-k*100)+"%)";
    imgs.forEach(function(m,j){m.setAttribute("aria-hidden",j!==k)});
    tabs.forEach(function(t,j){t.setAttribute("aria-selected",j===k)});
    ro.textContent=reads[k];
  }
  function go(k){cur=(k+imgs.length)%imgs.length;stage(cur)}

  function stop(){clearInterval(timer);timer=null}
  function play(){if(reduce||stopped||timer)return;timer=setInterval(function(){go(cur+1)},5000)}
  function user(k){stopped=true;stop();go(k)}

  tabs.forEach(function(t,k){t.onclick=function(){user(k)}});
  $("vPrev").onclick=function(){user(cur-1)};
  $("vNext").onclick=function(){user(cur+1)};
  vw.tabIndex=0;
  vw.addEventListener("keydown",function(e){
    if(e.key==="ArrowLeft")user(cur-1);
    if(e.key==="ArrowRight")user(cur+1);
  });
  vw.addEventListener("pointerenter",stop);
  vw.addEventListener("pointerleave",play);
  vw.addEventListener("focusin",stop);
  vw.addEventListener("focusout",play);
  document.addEventListener("visibilitychange",function(){document.hidden?stop():play()});

  var sx=0,dx=0,pid=null;
  vw.addEventListener("pointerdown",function(e){
    if(e.target.closest(".arrow")||(e.pointerType==="mouse"&&e.button!==0))return;
    sx=e.clientX;dx=0;pid=e.pointerId;dragging=true;
    track.style.transition="none";
    try{vw.setPointerCapture(pid)}catch(_){}
  });
  vw.addEventListener("pointermove",function(e){
    if(!dragging||e.pointerId!==pid)return;
    dx=e.clientX-sx;
    track.style.transform="translateX(calc("+(-cur*100)+"% + "+dx+"px))";
  });
  function release(e){
    if(!dragging||e.pointerId!==pid)return;
    dragging=false;track.style.transition="";
    try{vw.releasePointerCapture(pid)}catch(_){}
    var limit=Math.min(80,vw.offsetWidth*.15);
    if(dx<-limit)user(cur+1);else if(dx>limit)user(cur-1);else stage(cur);
  }
  vw.addEventListener("pointerup",release);
  vw.addEventListener("pointercancel",release);

  if(!reduce){
    vw.addEventListener("pointermove",function(e){
      if(dragging||e.pointerType!=="mouse")return;
      var r=vw.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      imgs.forEach(function(m){m.style.transform="rotateY("+x*10+"deg) rotateX("+(-y*6)+"deg)"})
    });
    vw.addEventListener("pointerleave",function(){imgs.forEach(function(m){m.style.transform=""})});
  }

  go(0);play();

  var info=[
    ["Scene hierarchy","The scene is organized into Environment, Player, NPCs and UI groups, so each part of the world stays easy to find and change."],
    ["The village scene","A cobblestone square with market stalls, timber houses and a glowing fountain: the space the player explores."],
    ["Character controller","The Player object carries a Character Controller and an Animator, which handle movement and character animation."],
    ["Environment prefabs","Houses, market stands, a well, street lamps, trees and rocks are built as reusable prefabs."],
    ["Game view","The in-game camera with a health bar and an action bar, shown next to the scene while testing."]];
  var pins=[].slice.call(document.querySelectorAll(".pin"));
  function pick(k){pins.forEach(function(p,j){p.setAttribute("aria-pressed",j===k)});$("nt").textContent=info[k][0];$("nx").textContent=info[k][1]}
  pins.forEach(function(p,k){p.onclick=function(){pick(k)}});pick(1);

  var lb=$("lb");
  $("artBtn").onclick=function(){lb.showModal()};$("lbx").onclick=function(){lb.close()};
  lb.addEventListener("click",function(e){if(e.target===lb)lb.close()});
  var meters=[].slice.call(document.querySelectorAll(".meter"));
  function fill(m){var n=+m.dataset.level;[].slice.call(m.children,0,5).forEach(function(s,i){
    if(i<n)setTimeout(function(){s.classList.add("on")},reduce?0:i*120)})}
  if(reduce||!("IntersectionObserver" in window))meters.forEach(fill);
  else{var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){fill(e.target);io.unobserve(e.target)}})},{threshold:.6});
    meters.forEach(function(m){io.observe(m)})}

  var bar=$("progress");
  function prog(){var d=document.documentElement,max=d.scrollHeight-innerHeight;bar.style.transform="scaleX("+(max>0?scrollY/max:0)+")"}
  addEventListener("scroll",prog,{passive:true});addEventListener("resize",prog);prog();

  var bgT=$("bgtrack"),bgN=bgT.children.length,bgDots=[].slice.call($("bgDots").children),bc=0,bTimer=null,bStop=false;
  function bgGo(k){bc=(k+bgN)%bgN;bgT.style.transform="translateX("+(-bc*100)+"%)";bgDots.forEach(function(d,j){d.setAttribute("aria-current",j===bc)})}
  function bgUser(k){bStop=true;clearInterval(bTimer);bTimer=null;bgGo(k)}
  function bgPlay(){if(reduce||bStop||bTimer)return;bTimer=setInterval(function(){bgGo(bc+1)},7000)}
  $("bgPrev").onclick=function(){bgUser(bc-1)};
  $("bgNext").onclick=function(){bgUser(bc+1)};
  bgDots.forEach(function(d,j){d.onclick=function(){bgUser(j)}});
  var st=$("stage"),bx=null;
  st.addEventListener("pointerdown",function(e){
    var skip=e.target.closest(".viewer,a,button,.pin")||(e.pointerType==="mouse"&&e.button!==0);
    bx=skip?null:e.clientX;
  });
  st.addEventListener("pointerup",function(e){
    if(bx===null)return;
    var d=e.clientX-bx;bx=null;
    if(Math.abs(d)>60)bgUser(bc+(d<0?1:-1));
  });
  st.addEventListener("pointercancel",function(){bx=null});
  document.addEventListener("visibilitychange",function(){if(document.hidden){clearInterval(bTimer);bTimer=null}else bgPlay()});
  bgGo(0);bgPlay();

  $("y").textContent=new Date().getFullYear();
})();
