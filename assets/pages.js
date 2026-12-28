(function(){
"use strict";
/* one small moment for each inner page. Every page reads fine without this file. */
var d=document,$=function(i){return d.getElementById(i);},slow=matchMedia("(prefers-reduced-motion: reduce)").matches;
function msg(line){var t=d.querySelector("#qf [name=more]"),f=$("qf");if(!t)return;var old=t.getAttribute("data-auto")||"",v=t.value;if(old&&v.indexOf(old)>=0)v=v.replace(old,"").trim();t.value=line+(line&&v?"\n":"")+v;t.setAttribute("data-auto",line);return f;}
function go(el){if(el)el.scrollIntoView({behavior:slow?"auto":"smooth",block:"start"});}

/* driveway gates: take the brace out */
var sg=$("sag"),sb=$("sagb");
if(sb)sb.addEventListener("click",function(){var o=sg.classList.toggle("sagged");sb.setAttribute("aria-pressed",o);sb.textContent=o?"Put the brace back":"Take the brace out";$("sagt").textContent=o?"No brace. The far end drops and drags on the ground.":"The brace is in. The gate sits square.";});

/* Hamptons: the three buttons in the first screen pick a top line */
d.querySelectorAll("[data-top]").forEach(function(a){a.addEventListener("click",function(){$("t-"+a.getAttribute("data-top")).checked=true;});});

/* sliding gates: the same opening, drawn both ways */
var wd=$("wd"),pl=$("plans"),mv=$("mv");
if(wd){
  var draw=function(){
    var w=+wd.value,W=w*40,H=W/2,l=300-H,r=300+H,s=50,a=$("pSwing").querySelector(".v"),b=$("pSlide").querySelector(".v");
    a.querySelector(".zone").setAttribute("d","M"+l+" 250V"+(250-H)+"A"+H+" "+H+" 0 0 1 300 250zM"+r+" 250V"+(250-H)+"A"+H+" "+H+" 0 0 0 300 250z");
    a.querySelector(".fence").setAttribute("d","M0 250H"+l+"M"+r+" 250H600");
    var A=a.querySelector(".a"),B=a.querySelector(".b");A.style.transformOrigin=l+"px 250px";B.style.transformOrigin=r+"px 250px";
    A.firstElementChild.setAttribute("d","M"+l+" 250H298");B.firstElementChild.setAttribute("d","M"+r+" 250H302");
    var c=a.querySelectorAll(".pst");c[0].setAttribute("cx",l);c[1].setAttribute("cx",r);
    var z=b.querySelector(".zone");z.setAttribute("x",s+W);z.setAttribute("width",W);b.querySelector(".fence").setAttribute("d","M0 250H"+s+"M"+(s+W)+" 250H600");
    var S=b.querySelector(".s");S.style.setProperty("--go",W+"px");S.firstElementChild.setAttribute("d","M"+s+" 238H"+(s+W));b.querySelectorAll(".pst")[1].setAttribute("cx",s+W);
    var n=function(x){return x+(x===1?" metre":" metres");};
    $("wo").textContent=n(w);$("nSw").textContent="Keep about "+n(w/2)+" clear behind the gate, on both sides.";$("nSl").textContent="Keep at least "+n(w)+" of fence line clear beside the opening.";
  };
  wd.addEventListener("input",draw);wd.addEventListener("change",function(){msg("My opening is about "+wd.value+" metres wide.");});draw();
  mv.addEventListener("click",function(){var o=pl.classList.toggle("is-open");mv.setAttribute("aria-pressed",o);mv.textContent=o?"Shut both gates":"Open both gates";});
}

/* side gates: three numbers into the message */
var mf=$("mf");
if(mf)mf.addEventListener("submit",function(e){e.preventDefault();
  var a=$("m1").value,b=$("m2").value,c=$("m3").value,t=$("mt");
  if(!(a>0&&b>0&&c>0)){t.textContent="Add all three numbers first.";(a>0?(b>0?$("m3"):$("m2")):$("m1")).focus();return;}
  msg("My opening: "+a+" mm wide at the top, "+b+" mm wide at the bottom, "+c+" mm high.");
  t.textContent="Added to your message below. We will plan around the smaller width, "+Math.min(a,b)+" mm.";setTimeout(function(){go($("quote"));},slow?0:900);});

/* automatic gates: press the remote */
var au=$("auto"),as=$("as"),run=0;
if(au){
  var st=function(c,t){au.setAttribute("class","plan auto "+c);as.textContent=t;};
  var wait=function(ms){var me=run;return new Promise(function(ok){setTimeout(function(){if(me===run)ok();},slow?Math.min(ms,1200):ms);});};
  d.querySelectorAll("[data-press]").forEach(function(b){b.addEventListener("click",function(){
    run++;if(b.classList.contains("wbtn"))go($("press"));st("","The gates are shut.");
    wait(b.classList.contains("wbtn")?1100:200).then(function(){st("op","The gates open while you wait in the car.");return wait(1800);})
    .then(function(){st("op in","You drive in.");return wait(2300);}).then(function(){st("in","The gates shut behind you.");});});});
  $("stay").addEventListener("click",function(){run++;st("op","The gates are open.");
    wait(1500).then(function(){st("op mid","The car stops in the gateway. It breaks the beam, so the gates stay open.");return wait(4200);})
    .then(function(){st("op in","The car moves on and the beam is clear.");return wait(2200);}).then(function(){st("in","Now the gates shut.");});});
}

/* repairs: send the problem with the form */
var fq=$("fq");
if(fq)fq.addEventListener("click",function(){var r=d.querySelector("[name=fault]:checked");if(r)msg("My gate: "+d.querySelector("label[for="+r.id+"]").textContent.toLowerCase()+".");});

/* our gates: show one kind */
var gal=$("gal");
if(gal)d.querySelectorAll("[data-kind]").forEach(function(b){b.addEventListener("click",function(){var k=b.getAttribute("data-kind");
  d.querySelectorAll("[data-kind]").forEach(function(x){x.setAttribute("aria-pressed",x===b);});
  gal.querySelectorAll("figure").forEach(function(f){f.hidden=k!=="all"&&f.getAttribute("data-k")!==k;});});});

/* cost guide: build the list */
var pu=$("plist");
if(pu){var say=function(first){var l=[],own="";pu.querySelectorAll("input:checked").forEach(function(i){var n=i.getAttribute("data-n");if(i.value==="have")own=n+".";else l.push(n.charAt(0).toLowerCase()+n.slice(1));});
    return (l.length?first+l.join(", ")+".":"")+(l.length&&own?" ":"")+own;};
  pu.addEventListener("change",function(){$("psum").textContent=say("Your list: ")||"Tick the ones that sound like yours.";});
  $("pgo").addEventListener("click",function(){msg(say("My place: "));});}
})();
