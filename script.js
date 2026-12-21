(()=>{"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const money=n=>new Intl.NumberFormat("de-DE",{maximumFractionDigits:0}).format(n)+" €";
const shooting=[0,100,180,240,320];
$$("[data-year]").forEach(el=>el.textContent=new Date().getFullYear());
const menu=$(".menu"), nav=$("#navigation");
function closeMenu(){if(!menu||!nav)return;menu.setAttribute("aria-expanded","false");nav.classList.remove("open")}
if(menu&&nav){menu.addEventListener("click",()=>{const open=menu.getAttribute("aria-expanded")!=="true";menu.setAttribute("aria-expanded",String(open));nav.classList.toggle("open",open)});$$("a",nav).forEach(a=>a.addEventListener("click",closeMenu));document.addEventListener("keydown",e=>{if(e.key==="Escape"&&nav.classList.contains("open")){closeMenu();menu.focus()}});window.addEventListener("resize",()=>{if(innerWidth>760)closeMenu()})}
const canvas=$("#sky"),ctx=canvas?.getContext("2d"),motion=matchMedia("(prefers-reduced-motion: reduce)");
if(ctx){let w,h,stars=[],frame=0,last=0;
function resize(){const ratio=Math.min(devicePixelRatio||1,1.75);w=innerWidth;h=innerHeight;canvas.width=w*ratio;canvas.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);stars=Array.from({length:Math.min(155,Math.max(65,Math.floor(w*h/7500)))},()=>({x:Math.random()*w,y:Math.random()*h,r:.28+Math.random()*1.3,a:.12+Math.random()*.65,p:Math.random()*6.28,s:.012+Math.random()*.043}));draw(0)}
function draw(t){const dt=Math.min(35,t-last||16);last=t;ctx.clearRect(0,0,w,h);for(const s of stars){if(!motion.matches){s.y-=s.s*dt;s.x+=s.s*dt*.21;if(s.y<0)s.y=h;if(s.x>w)s.x=0}const alpha=s.a*(motion.matches?1:.72+.28*Math.sin(t*.0014+s.p));ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fillStyle=s.r>1?"rgba(211,175,255,"+alpha+")":"rgba(255,255,255,"+alpha+")";ctx.fill()} }
function tick(t){draw(t);frame=requestAnimationFrame(tick)}
function start(){cancelAnimationFrame(frame);if(!motion.matches&&!document.hidden){last=performance.now();frame=requestAnimationFrame(tick)}else draw(0)}
window.addEventListener("resize",()=>{resize();start()});motion.addEventListener?.("change",start);document.addEventListener("visibilitychange",start);resize();start();
}
const hc=$("#home-config");
if(hc){const st=$("#stars"),sh=$("#shooting"),lg=$("#custom-logo"),total=$("#total"),note=$("#logo-note"),link=$("#config-link");
function update(){total.textContent=money(+st.value+shooting[+sh.value]);note.hidden=!lg.checked;const p=new URLSearchParams({service:"stars",stars:st.value,shooting:sh.value});if(lg.checked)p.set("logo","1");link.href="quote.html?"+p}
hc.addEventListener("change",update);update()}
const light=$("#lightbox");
if(light){$$(".gallery-item").forEach(b=>b.addEventListener("click",()=>{const img=$("img",b);$("img",light).src=img.src;$("img",light).alt=img.alt;$("p",light).textContent=img.alt;light.showModal()}));$(".lightbox-close",light).addEventListener("click",()=>light.close());light.addEventListener("click",e=>{if(e.target===light)light.close()})}
$$("video").forEach(v=>v.addEventListener("play",()=>$$("video").filter(x=>x!==v).forEach(x=>x.pause())));
const form=$("#project-form");if(!form)return;
let step=0;const steps=$$(".form-step",form),marks=$$(".progress div",form),back=$("#back"),next=$("#next"),submit=$("#submit"),choices=$$("[data-service]",form),panels=$$("[data-service-panel]",form),error=$("#service-error"),qstars=$("#q-stars"),qshoot=$("#q-shooting"),qlogo=$("#q-logo");
const getServices=()=>choices.filter(c=>c.checked).map(c=>c.dataset.service);
const getLabels=()=>choices.filter(c=>c.checked).map(c=>c.value);
const params=new URLSearchParams(location.search);
choices.forEach(c=>c.checked=params.get("service")===c.dataset.service);
for(const [el,key] of [[qstars,"stars"],[qshoot,"shooting"]])if([...el.options].some(o=>o.value===params.get(key)))el.value=params.get(key);
qlogo.checked=params.get("logo")==="1";
const d=new Date();$("#year").max=d.getFullYear()+1;$("#date").min=new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
function calc(){const selected=getServices(),hasStars=selected.includes("stars"),det=selected.includes("detailing"),unknown=selected.includes("ambient")||selected.includes("polish")||(hasStars&&qlogo.checked);let low=hasStars?+qstars.value+shooting[+qshoot.value]:0,high=low;if(det){low+=60;high+=120}
let estimate=low?(low===high?money(low):money(low)+" – "+money(high)):"Auf Anfrage";if(low&&unknown)estimate+=" + Anfrage";
$("#estimate").textContent=estimate;$("#estimate-field").value=estimate;
$("#estimate-note").textContent=selected.length?(unknown?"Anfragepflichtige Leistungen sind nicht im genannten Betrag enthalten.":"Unverbindlich, Angebot nach Abstimmung."):"Wähle deine gewünschten Leistungen.";
return estimate}
function update(){const selected=getServices();$("#services-field").value=getLabels().join(", ");panels.forEach(panel=>{const on=selected.includes(panel.dataset.servicePanel);panel.hidden=!on;$$("input,select,textarea",panel).forEach(el=>el.disabled=!on)});if(selected.length)error.hidden=true;calc()}
function review(){const picked=getServices();let lines=[[$("#make").value,$("#model").value,$("#year").value].join(" "),getLabels().join(", ")];if(picked.includes("stars"))lines.push(qstars.options[qstars.selectedIndex].text, qshoot.options[qshoot.selectedIndex].text+(qlogo.checked?" + individuelles Logo":""));if(picked.includes("ambient"))lines.push($("#system").value);if($("#date").value)lines.push("Wunschtermin: "+$("#date").value);lines.push("Preisschätzung: "+calc());$("#review").textContent=lines.filter(Boolean).join("\n")}
function render(focus=false){steps.forEach((p,i)=>p.hidden=i!==step);marks.forEach((m,i)=>{m.classList.toggle("active",i===step);m.classList.toggle("done",i<step);if(i===step)m.setAttribute("aria-current","step");else m.removeAttribute("aria-current")});back.hidden=step===0;next.hidden=step===3;submit.hidden=step!==3; if(step===3)review();if(focus){const heading=$("h2",steps[step]);heading.focus({preventScroll:true});form.scrollIntoView({behavior:motion.matches?"auto":"smooth",block:"start"})}}
function valid(i){if(i===1&&!getServices().length){error.hidden=false;choices[0].focus();return false}for(const el of $$("input,select,textarea",steps[i])){if(!el.disabled&&!el.checkValidity()){el.reportValidity();return false}}return true}
next.addEventListener("click",()=>{if(valid(step)&&step<3){step++;render(true)}});back.addEventListener("click",()=>{if(step>0){step--;render(true)}});form.addEventListener("change",()=>{update();if(step===3)review()});form.addEventListener("keydown",e=>{if(e.key==="Enter"&&step<3&&e.target.tagName!=="TEXTAREA"&&e.target.tagName!=="BUTTON"){e.preventDefault();next.click()}});
const submitStatus=$("#submit-status"),feedback=$("#submit-feedback"),fallback=$("#submit-fallback"),mail=$("#submit-mail");
let sending=false;
function setSending(on){sending=on;submit.textContent=on?"Wird gesendet …":"Anfrage absenden ↗";if(on)submit.setAttribute("aria-disabled","true");else submit.removeAttribute("aria-disabled");back.disabled=on}
function note(message,showFallback=false){feedback.hidden=false;submitStatus.textContent=message;fallback.hidden=!showFallback}
function buildMail(data){const entries=Object.entries(data).filter(([key,value])=>!key.startsWith("_")&&String(value).trim()).map(([key,value])=>key+": "+value);return "mailto:nvworks1@gmail.com?subject="+encodeURIComponent("Projektanfrage | NV Works")+"&body="+encodeURIComponent("Hallo NV Works,\n\nich möchte folgendes Projekt anfragen:\n\n"+entries.join("\n")+"\n\nViele Grüße")}
async function postQuote(data,signal){const url=form.action.replace("https://formsubmit.co/","https://formsubmit.co/ajax/");const response=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(data),signal});if(!response.ok)throw new Error("HTTP "+response.status);const result=await response.json();if(result.success!==true&&result.success!=="true")throw new Error("Keine Versandbestätigung");if(/activat|confirm your email/i.test(String(result.message||"")))throw new Error("Aktivierung erforderlich");return result}
window.addEventListener("pageshow",()=>{setSending(false)});
form.addEventListener("change",()=>{if(!sending)feedback.hidden=true});
form.addEventListener("submit",async e=>{
  e.preventDefault();
  if(sending)return;
  if(step!==3){next.click();return}
  for(let i=0;i<4;i++){
    const invalidService=i===1&&!getServices().length;
    const invalidControl=$$("input,select,textarea",steps[i]).find(el=>!el.disabled&&!el.validity.valid);
    if(invalidService||invalidControl){step=i;render(true);valid(i);return}
  }
  update();review();
  const data=Object.fromEntries(new FormData(form));
  if(data._honey)return;
  mail.href=buildMail(data);
  setSending(true);
  note("Deine Anfrage wird übermittelt. Bitte warte kurz …");
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);
  try{
    await postQuote(data,controller.signal);
    note("Deine Anfrage wurde übermittelt.");
    location.assign("danke.html");
  }catch(err){
    setSending(false);
    note("Wir haben keine Versandbestätigung erhalten. Deine Angaben bleiben erhalten. Bitte prüfe, ob deine Anfrage bereits angekommen ist. Falls nicht, kannst du sie erneut versuchen oder direkt per E-Mail senden.",true);
  }finally{clearTimeout(timer)}
});
form.noValidate=true;update();render();
})();
