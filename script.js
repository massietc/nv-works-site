(()=>{"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const money=n=>new Intl.NumberFormat("de-DE",{maximumFractionDigits:0}).format(n)+" €";
const shooting=[0,100,180,240,320];
$$("[data-year]").forEach(el=>el.textContent=new Date().getFullYear());
const menu=$(".menu"), nav=$("#navigation");
function closeMenu(){if(!menu||!nav)return;menu.setAttribute("aria-expanded","false");nav.classList.remove("open")}
if(menu&&nav){menu.addEventListener("click",()=>{const open=menu.getAttribute("aria-expanded")!=="true";menu.setAttribute("aria-expanded",String(open));nav.classList.toggle("open",open)});$$("a",nav).forEach(a=>a.addEventListener("click",closeMenu));document.addEventListener("keydown",e=>{if(e.key==="Escape"&&nav.classList.contains("open")){closeMenu();menu.focus()}});window.addEventListener("resize",()=>{if(innerWidth>760)closeMenu()})}
const canvas=$("#sky"),ctx=canvas?.getContext("2d"),motion=matchMedia("(prefers-reduced-motion: reduce)");
if(ctx){
  // Layered, generated deep-space artwork. The small nebula textures are
  // made once, so animation needs no external downloads or video decoding.
  let w=1,h=1,stars=[],frame=0,last=0,clock=0,meteor=null,nextMeteor=3.5;
  let extraMeteors=[];
  const TAU=Math.PI*2, clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v));
  const mix=(a,b,t)=>a+(b-a)*t;
  function random(seed){
    return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  }
  function nebula(seed,rich,light){
    const size=384, tex=document.createElement("canvas");tex.width=size;tex.height=size;
    const tc=tex.getContext("2d"),pixels=tc.createImageData(size,size),data=pixels.data;
    const rng=random(seed),grid=new Float32Array(128*128);
    for(let i=0;i<grid.length;i++)grid[i]=rng();
    function noise(x,y){
      const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;
      const sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);
      const a=(iy&127)*128,b=((iy+1)&127)*128;
      return mix(mix(grid[a+(ix&127)],grid[a+((ix+1)&127)],sx),mix(grid[b+(ix&127)],grid[b+((ix+1)&127)],sx),sy);
    }
    function fbm(x,y){
      let v=0,amp=.53;
      for(let i=0;i<6;i++){v+=amp*noise(x,y);x=x*2.04+9.3;y=y*2.04+14.6;amp*=.49}
      return v;
    }
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const u=x/size,v=y/size,px=u*2-1,py=v*2-1;
      const warpX=fbm(u*3.2+15,v*3.2+5),warpY=fbm(u*3.2+7,v*3.2+23);
      const f=fbm(u*5.2+warpX*3.5,v*5.2+warpY*3.5);
      const fine=fbm(u*17+warpY*2,v*17+warpX*2);
      const cloud=clamp((f-.32)*2.25);
      const swirl=py+.28*Math.sin(px*2.7+seed*.01)+.12*px;
      const shape=Math.pow(clamp(1-(px*px*.64+swirl*swirl*1.45)),1.6);
      const edge=Math.pow(clamp(1-Math.max(Math.abs(px),Math.abs(py))),.42);
      const density=cloud*shape*edge;
      const hue=clamp((fine-.22)*1.75);
      const i=(y*size+x)*4;
      data[i]=mix(rich[0],light[0],hue);
      data[i+1]=mix(rich[1],light[1],hue);
      data[i+2]=mix(rich[2],light[2],hue);
      data[i+3]=Math.round(255*clamp(density*1.15));
    }
    tc.putImageData(pixels,0,0);return tex;
  }
  const violet=nebula(5071,[49,10,104],[158,67,237]);
  const blue=nebula(9347,[13,24,83],[75,111,221]);
  const glow=document.createElement("canvas");glow.width=glow.height=48;
  const gc=glow.getContext("2d"),halo=gc.createRadialGradient(24,24,0,24,24,24);
  halo.addColorStop(0,"rgba(234,214,255,1)");
  halo.addColorStop(.12,"rgba(191,151,255,.72)");
  halo.addColorStop(.38,"rgba(149,102,255,.16)");
  halo.addColorStop(1,"rgba(149,102,255,0)");
  gc.fillStyle=halo;gc.fillRect(0,0,48,48);
  function makeStar(){
    const depth=Math.pow(Math.random(),1.75),tint=Math.random();
    return {x:Math.random()*w,y:Math.random()*h,depth,
      r:.41+depth*1.38,alpha:.33+Math.random()*.59,
      phase:Math.random()*TAU,rate:.55+Math.random()*1.7,
      tone:tint<.23?"181,164,255":tint<.45?"158,199,255":"246,240,255",
      sparkle:depth>.78&&Math.random()<.5};
  }
  function resize(){
    w=Math.max(1,innerWidth);h=Math.max(1,innerHeight);
    const ratio=Math.min(devicePixelRatio||1,w<760?1.2:1.5,Math.sqrt(2400000/(w*h)));
    canvas.width=Math.ceil(w*ratio);canvas.height=Math.ceil(h*ratio);
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    stars=Array.from({length:Math.min(420,Math.max(145,Math.floor(w*h/2900)))},makeStar);
    meteor=null;nextMeteor=clock+3.5;
    resetExtraMeteors();paint(0);
  }
  function cloud(tex,x,y,sx,sy,opacity,angle){
    ctx.save();ctx.globalAlpha=opacity;ctx.translate(x,y);ctx.rotate(angle);
    ctx.drawImage(tex,-sx*.5,-sy*.5,sx,sy);ctx.restore();
  }
  function newMeteor(){
    const angle=.47+Math.random()*.24;
    const speed=440+Math.random()*240;
    return {x:w*(.12+Math.random()*.58),y:h*(.02+Math.random()*.44),
      vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
      tail:80+Math.random()*75,age:0,life:1.1+Math.random()*.35};
  }
  // Five larger, independently staggered shooting stars, behind all page content.
  function resetExtraMeteors(){
    extraMeteors=Array.from({length:5},(_,i)=>({next:clock+.65+i*2.25,meteor:null}));
  }
  function newExtraMeteor(i){
    const angle=.42+Math.random()*.25;
    const life=1.25+Math.random()*.3;
    const travel=Math.min(w*.48,h*.64,540)*(.85+Math.random()*.15);
    const dx=Math.cos(angle)*travel,dy=Math.sin(angle)*travel;
    const left=[.06,.29,.13,.40,.08][i],top=[.18,.37,.53,.21,.69][i];
    const x=Math.max(8,Math.min(w-dx-12,w*(left+Math.random()*.10)));
    const y=Math.max(8,Math.min(h-dy-12,h*(top+Math.random()*.07)));
    return {x,y,vx:dx/life,vy:dy/life,
      tail:clamp(w*.28,90,225)*(.85+Math.random()*.15),
      size:2.1+Math.random()*.7,age:0,life};
  }
  function paintExtraMeteors(dt){
    for(let i=0;i<extraMeteors.length;i++){
      const slot=extraMeteors[i];
      if(!slot.meteor&&clock>=slot.next)slot.meteor=newExtraMeteor(i);
      if(!slot.meteor)continue;
      const m=slot.meteor;
      m.age+=dt;m.x+=m.vx*dt;m.y+=m.vy*dt;
      if(m.age>=m.life){
        slot.meteor=null;slot.next=clock+9.6+Math.random()*1.5;
        continue;
      }
      const a=clamp(m.age/.18)*clamp((m.life-m.age)/.38);
      const speed=Math.hypot(m.vx,m.vy),tail=m.tail*(.65+.35*clamp(m.age/.28));
      const tx=m.x-m.vx/speed*tail,ty=m.y-m.vy/speed*tail;
      ctx.save();ctx.lineCap="round";
      const outer=ctx.createLinearGradient(tx,ty,m.x,m.y);
      outer.addColorStop(0,"rgba(125,88,255,0)");
      outer.addColorStop(.65,"rgba(151,108,255,"+(a*.12)+")");
      outer.addColorStop(1,"rgba(194,150,255,"+(a*.36)+")");
      ctx.strokeStyle=outer;ctx.lineWidth=m.size*3.2;
      ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(m.x,m.y);ctx.stroke();
      const core=ctx.createLinearGradient(tx,ty,m.x,m.y);
      core.addColorStop(0,"rgba(163,128,255,0)");
      core.addColorStop(.38,"rgba(175,146,255,"+(a*.20)+")");
      core.addColorStop(.78,"rgba(217,192,255,"+(a*.66)+")");
      core.addColorStop(1,"rgba(255,249,255,"+(a*.98)+")");
      ctx.strokeStyle=core;ctx.lineWidth=m.size;
      ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(m.x,m.y);ctx.stroke();
      const radius=m.size*6;
      ctx.globalAlpha=a*.9;ctx.drawImage(glow,m.x-radius,m.y-radius,radius*2,radius*2);
      ctx.globalAlpha=a;ctx.fillStyle="#fff7ff";
      ctx.beginPath();ctx.arc(m.x,m.y,m.size*.64,0,TAU);ctx.fill();
      ctx.restore();
    }
  }
  function paint(dt){
    const moving=!motion.matches&&!document.hidden;
    if(moving)clock+=dt;
    const t=clock,wide=Math.max(w,h);
    // Multiple slow-moving clouds create a parallax effect without overwhelming text.
    ctx.clearRect(0,0,w,h);
    cloud(violet,w*.12+w*.09*Math.sin(t*.035),h*.21+h*.11*Math.cos(t*.029),wide*1.34,wide*1.04,.70,-.46+.10*Math.sin(t*.018));
    cloud(blue,w*.83+w*.11*Math.sin(t*.023+1.2),h*.73+h*.09*Math.cos(t*.032),wide*1.10,wide*1.02,.70,.42);
    cloud(violet,w*.82+w*.08*Math.cos(t*.031),h*.22+h*.13*Math.sin(t*.025+2),wide*.76,wide*.86,.39,-.4);
    // Three apparent depths: a delicate distant field and brighter drifting stars.
    for(const s of stars){
      if(moving){
        const speed=3.5+37*s.depth;
        s.x+=dt*(speed*.62+(s.x-w*.52)*s.depth*.014);
        s.y-=dt*(speed*.83-(s.y-h*.50)*s.depth*.014);
        if(s.x>w+10)s.x=-10;if(s.x<-10)s.x=w+10;
        if(s.y<-10)s.y=h+10;if(s.y>h+10)s.y=-10;
      }
      const alpha=s.alpha*(moving?.79+.21*Math.sin(t*s.rate+s.phase):.87);
      if(s.depth>.56){
        const r=4+s.depth*5;
        ctx.globalAlpha=alpha*.72;ctx.drawImage(glow,s.x-r,s.y-r,r*2,r*2);ctx.globalAlpha=1;
      }
      ctx.fillStyle="rgba("+s.tone+","+alpha+")";
      ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,TAU);ctx.fill();
      if(s.sparkle){
        ctx.strokeStyle="rgba(227,207,255,"+(alpha*.25)+")";ctx.lineWidth=.6;
        ctx.beginPath();ctx.moveTo(s.x-3.7,s.y);ctx.lineTo(s.x+3.7,s.y);
        ctx.moveTo(s.x,s.y-3.7);ctx.lineTo(s.x,s.y+3.7);ctx.stroke();
      }
    }
    if(moving){
      if(!meteor&&clock>=nextMeteor)meteor=newMeteor();
      if(meteor){
        const m=meteor;m.age+=dt;m.x+=m.vx*dt;m.y+=m.vy*dt;
        const a=clamp(m.age/.16)*clamp((m.life-m.age)/.35);
        const speed=Math.hypot(m.vx,m.vy),tx=m.x-m.vx/speed*m.tail,ty=m.y-m.vy/speed*m.tail;
        if(m.age<m.life&&a>0){
          const trail=ctx.createLinearGradient(tx,ty,m.x,m.y);
          trail.addColorStop(0,"rgba(157,110,255,0)");
          trail.addColorStop(.7,"rgba(182,147,255,"+(a*.24)+")");
          trail.addColorStop(1,"rgba(246,229,255,"+(a*.85)+")");
          ctx.strokeStyle=trail;ctx.lineWidth=1.45;ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(m.x,m.y);ctx.stroke();
          ctx.globalAlpha=a*.6;ctx.drawImage(glow,m.x-8,m.y-8,16,16);ctx.globalAlpha=1;
        }else if(m.age>=m.life){meteor=null;nextMeteor=clock+5.5+Math.random()*5.5}
      }
      paintExtraMeteors(dt);
    }
  }
  function tick(now){
    // Cap at ~30 fps for efficient compositing on phones; never catch up after
    // a hidden tab, or let a resize create a jump in the background.
    if(now-last>=30){const dt=Math.min(.08,(now-last)/1000);last=now;paint(dt)}
    frame=requestAnimationFrame(tick);
  }
  function start(){
    cancelAnimationFrame(frame);
    if(motion.matches||document.hidden){meteor=null;resetExtraMeteors();paint(0);return}
    last=performance.now();frame=requestAnimationFrame(tick);
  }
  window.addEventListener("resize",()=>{resize();start()},{passive:true});
  if(motion.addEventListener)motion.addEventListener("change",start);
  else motion.addListener?.(start);
  document.addEventListener("visibilitychange",start);resize();start();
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
function buildMail(data){const entries=Object.entries(data).filter(([key,value])=>!key.startsWith("_")&&key!=="subject"&&String(value).trim()).map(([key,value])=>key+": "+value);return "mailto:nvworks1@gmail.com?subject="+encodeURIComponent("Projektanfrage | NV Works")+"&body="+encodeURIComponent("Hallo NV Works,\n\nich möchte folgendes Projekt anfragen:\n\n"+entries.join("\n")+"\n\nViele Grüße")}
async function postQuote(data,signal){
  const response=await fetch(form.action,{method:"POST",headers:{"Accept":"application/json"},body:data,signal,redirect:"error"});
  if(!response.ok)throw new Error("HTTP "+response.status);
  const result=await response.json();
  if(!result||typeof result!=="object"||result.ok===false||result.success===false||Boolean(result.error)||(Array.isArray(result.errors)&&result.errors.length))throw new Error("Keine Versandbestätigung");
  return result
}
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
  const payload=new FormData(form);
  if(payload.get("_gotcha"))return;
  const data=Object.fromEntries(payload);
  mail.href=buildMail(data);
  setSending(true);
  note("Deine Anfrage wird übermittelt. Bitte warte kurz …");
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);
  try{
    await postQuote(payload,controller.signal);
    note("Deine Anfrage wurde übermittelt.");
    location.assign("danke.html?status=uebermittelt");
  }catch(err){
    setSending(false);
    note("Wir haben keine Versandbestätigung erhalten. Deine Angaben bleiben erhalten. Bitte prüfe, ob deine Anfrage bereits angekommen ist. Falls nicht, kannst du sie erneut versuchen oder direkt per E-Mail senden.",true);
  }finally{clearTimeout(timer)}
});
form.noValidate=true;update();render();
})();

