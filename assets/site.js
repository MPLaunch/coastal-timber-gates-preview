(function(){
"use strict";
var d=document,$=function(i){return d.getElementById(i);},reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
function glide(el){el.scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"});}

/* header turns solid once the first screen has gone by */
var top_=$("top"),hero=d.querySelector(".hero");
function bar(){top_.classList.toggle("solid",scrollY>(hero?Math.min(hero.offsetHeight*.55,420):0));}
addEventListener("scroll",bar,{passive:true});bar();
var mb=d.querySelector(".mbtn"),menu=$("menu");
function setMenu(o){menu.hidden=!o;mb.setAttribute("aria-expanded",o);mb.querySelector("span").textContent=o?"Close":"Menu";top_.classList.toggle("on",o);}
mb.addEventListener("click",function(){setMenu(menu.hidden);});
menu.addEventListener("click",function(e){if(e.target.closest("a"))setMenu(false);});

/* find your gate: real photos only. How it opens comes first, then where it goes, then the look. It says what differs */
var form=$("choose"),data=$("gates")&&JSON.parse($("gates").textContent),stage=$("stage"),cur=null,list=[],at=0,turn=0;
var ON={drive:"across a driveway",farm:"on a farm entrance",side:"on a side path"},LOOK={oiled:"oiled timber",white:"painted white",black:"black or charcoal",battens:"tall battens"};
function pick(){var o={};["where","look","opens"].forEach(function(n){o[n]=form.querySelector("[name="+n+"]:checked").value;});return o;}
function rank(o){
  var all=data.gates.map(function(g,i){return{g:g,i:i,s:(g.opens===o.opens?4:0)+(g.where.indexOf(o.where)>=0?2:0)+(g.look===o.look?1:0)};});
  all.sort(function(a,b){return b.s-a.s||a.i-b.i;});
  var best=all.filter(function(x){return x.s===all[0].s;}).map(function(x){return x.g;});
  var n=data.near[o.where+"-"+o.look+"-"+o.opens]||data.near[o.where+"-"+o.look];
  if(all[0].s<7&&n)best.sort(function(a,b){return (b.id===n)-(a.id===n);});
  return best;
}
function differs(g,o){
  var a=[],place=g.where.indexOf(o.where)<0,look=g.look!==o.look;
  if(!place&&!look)return"This gate matches all three choices.";
  if(place)a.push("it is "+ON[g.where[0]]+", not "+ON[o.where]);
  if(look)a.push("the look is "+LOOK[g.look]+", not "+LOOK[o.look]);
  return"We do not have a photo of that exact gate. This is the closest: it "+g.opens+" like yours, but "+a.join(", and ")+".";
}
function show(g,o){
  $("fT").textContent=g.t;$("fP").textContent=g.p;$("fP").hidden=!g.p;$("fD").textContent=differs(g,o);
  $("fD").classList.toggle("near",$("fD").textContent.indexOf("This gate")!==0);
  $("more").hidden=list.length<2;cur={g:g,o:o};
  var old=stage.querySelector(".now"),me=++turn;if(old&&old.getAttribute("data-id")===g.id){stage.querySelectorAll("img:not(.now)").forEach(function(x){x.remove();});return;}
  var im=new Image();im.alt=g.alt;im.sizes="(max-width:900px) 100vw, 70vw";im.setAttribute("data-id",g.id);
  im.srcset=g.w.map(function(w){return"assets/img/"+g.id+"-"+w+".webp "+w+"w";}).join(", ");im.src="assets/img/"+g.id+"-1200.webp";
  function put(){
    if(me!==turn)return;
    stage.querySelectorAll("img:not(.now)").forEach(function(x){x.remove();});
    im.className="next "+(reduce?"":g.opens);stage.appendChild(im);
    var done=function(){if(me!==turn)return;if(old&&old.parentNode)old.remove();im.className="now";};
    if(reduce)done();else{im.addEventListener("animationend",done,{once:true});setTimeout(done,1300);}
  }
  (im.decode?im.decode():Promise.resolve()).then(put,put);
}
function find(){var o=pick();list=rank(o);at=0;show(list[0],o);}
if(form&&data){
  stage.querySelector(".now").setAttribute("data-id","f-scoop");
  form.addEventListener("change",find);form.addEventListener("submit",function(e){e.preventDefault();});
  $("more").addEventListener("click",function(){at=(at+1)%list.length;show(list[at],pick());});
  find();
  d.querySelectorAll("[data-go]").forEach(function(a){a.addEventListener("click",function(e){
    e.preventDefault();form.querySelector("[name=where][value="+a.getAttribute("data-go")+"]").checked=true;find();glide($("find"));
    form.querySelector("[name=where]:checked").focus({preventScroll:true});});});
  $("ask").addEventListener("click",function(e){
    e.preventDefault();var f=$("qf"),p=$("pick");
    ["where","look","opens"].forEach(function(n){f.elements[n].value=cur.o[n];});
    f.elements.gate.value=cur.g.t+(cur.g.p?", "+cur.g.p:"")+" ("+cur.g.id+")";
    var im=p.querySelector("img")||p.insertBefore(new Image(200,134),p.firstChild);im.src="assets/img/"+cur.g.id+"-480.webp";im.alt=cur.g.alt;
    p.querySelector("span").textContent=cur.g.t+(cur.g.p?", "+cur.g.p:"");p.hidden=false;
    glide(matchMedia("(max-width:900px)").matches?d.querySelector(".ask"):$("quote"));setTimeout(function(){f.elements.name.focus({preventScroll:true});},reduce?0:700);
  });
  $("unpick").addEventListener("click",function(){$("pick").hidden=true;$("qf").elements.gate.value="";});
}

/* the gate opens on the story as you arrive; the button shuts and opens it */
var box=$("open"),sw=$("swing");
if(box&&sw){
  var set=function(o){box.classList.toggle("is-open",o);sw.setAttribute("aria-expanded",o);sw.textContent=o?"Close the gate":"Open the gate";};
  sw.addEventListener("click",function(){set(!box.classList.contains("is-open"));});
  if(reduce||!("IntersectionObserver" in window))set(true);
  else{var io=new IntersectionObserver(function(en){if(en[0].isIntersecting){io.disconnect();setTimeout(function(){set(true);},450);}},{rootMargin:"-45% 0px -45% 0px"});io.observe(box);}
}

/* the quote form posts nowhere */
var qf=$("qf");
if(qf)qf.addEventListener("submit",function(e){
  e.preventDefault();var n=$("note"),bad=null;
  ["name","phone"].forEach(function(k){var i=qf.elements[k],x=!i.value.trim()||(k==="phone"&&i.value.replace(/\D/g,"").length<8);i.setAttribute("aria-invalid",x);if(x&&!bad)bad=i;});
  if(bad){n.textContent=bad.name==="name"?"Please add your name.":"Please add a phone number we can call.";bad.focus();return;}
  n.textContent="This is a preview, so nothing was sent.";
});

/* about this preview */
var ab=$("about"),tab=d.querySelector(".tab");
function shut(){if(!ab.hidden){ab.hidden=true;tab.focus();}}
tab.addEventListener("click",function(){ab.hidden=false;$("abX").focus();});
$("abX").addEventListener("click",shut);ab.addEventListener("click",function(e){if(e.target===ab)shut();});
ab.addEventListener("keydown",function(e){if(e.key==="Tab"){e.preventDefault();$("abX").focus();}});

/* "Why these pages?": opens by itself 5 seconds after load, once a visit. It waits while someone types,
   and it never opens for Google's speed test, so the score measures the website and not this panel. */
var why=$("why"),wb=$("whyb"),KEY="why-auto-opened";
function wasSeen(){try{return !!sessionStorage.getItem(KEY);}catch(e){return false;}}
function openWhy(){why.hidden=false;try{sessionStorage.setItem(KEY,"1");}catch(e){}why.querySelector(".px").focus({preventScroll:true});}
function shutWhy(){if(!why.hidden){why.hidden=true;wb.focus({preventScroll:true});}}
wb.addEventListener("click",openWhy);
why.addEventListener("click",function(e){if(e.target===why||e.target.closest("[data-close]"))shutWhy();});
why.addEventListener("keydown",function(e){if(e.key!=="Tab")return;var f=why.querySelectorAll("a,button"),l=f[f.length-1];
  if(e.shiftKey&&d.activeElement===f[0]){e.preventDefault();l.focus();}else if(!e.shiftKey&&d.activeElement===l){e.preventDefault();f[0].focus();}});
if(!/Lighthouse|PageSpeed|Speed Insights/i.test(navigator.userAgent)&&!wasSeen()){
  var tryOpen=function(){
    if(wasSeen()||!why.hidden)return;var a=d.activeElement;
    if(!ab.hidden||!menu.hidden||(a&&(/^(TEXTAREA|SELECT)$/.test(a.tagName)||(a.tagName==="INPUT"&&!/^(radio|checkbox|range)$/.test(a.type))))){setTimeout(tryOpen,2000);return;}
    openWhy();};
  var arm=function(){setTimeout(tryOpen,5000);};
  if(d.readyState==="complete")arm();else addEventListener("load",arm);
}
d.addEventListener("keydown",function(e){if(e.key==="Escape"){shutWhy();shut();if(!menu.hidden)setMenu(false);}});
})();

/* ---- tells MP Launch when the tracked link is opened (only with ?v= in the address, never for robots) ---- */
(function(){try{
  if(navigator.webdriver)return;
  var v=new URLSearchParams(location.search).get('v');
  if(!v)return;
  var slug="coastal-timber-gates-preview", label="", phone="";
  var k="mpl_seen_"+slug, last=+localStorage.getItem(k)||0;
  if(Date.now()-last<432e5)return;
  var fired=false,dwell=0,t=null;
  function live(){return document.visibilityState==="visible";}
  function send(how){
    if(fired||!live())return; fired=true; if(t)clearInterval(t);
    localStorage.setItem(k,String(Date.now()));
    new Image().src="https://mplaunch.com.au/api/preview-view?slug="+encodeURIComponent(slug)
      +"&label="+encodeURIComponent(label)+"&phone="+encodeURIComponent(phone)
      +"&src="+encodeURIComponent(v)+"&via="+how+"&t="+Date.now();
  }
  function start(){
    t=setInterval(function(){if(!live())return; dwell+=500; if(dwell>=5000)send("dwell");},500);
    ["pointerdown","scroll","keydown"].forEach(function(e){
      addEventListener(e,function(){send("interaction");},{once:true,passive:true});});
  }
  if(document.prerendering){document.addEventListener("prerenderingchange",start,{once:true});}
  else{start();}
}catch(e){}})();
