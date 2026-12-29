(function(){
"use strict";
/* loaded only by gate repairs, our gates and the cost guide. Every page reads fine without it. */
var d=document,$=function(i){return d.getElementById(i);};
function msg(line){var t=d.querySelector("#qf [name=more]"),f=$("qf");if(!t)return;var old=t.getAttribute("data-auto")||"",v=t.value;if(old&&v.indexOf(old)>=0)v=v.replace(old,"").trim();t.value=line+(line&&v?"\n":"")+v;t.setAttribute("data-auto",line);return f;}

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
