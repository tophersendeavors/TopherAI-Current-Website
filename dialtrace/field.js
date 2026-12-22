'use strict';
const $=s=>document.querySelector(s),menu=$('#menu'),links=$('#links');
function nav(show){menu.setAttribute('aria-expanded',String(show));links.classList.toggle('open',show)}
menu.addEventListener('click',()=>nav(!links.classList.contains('open')));
document.addEventListener('click',e=>{if(!menu.contains(e.target))nav(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('open')){nav(false);menu.focus()}});

const [v1,v2]=document.querySelectorAll('.port video'),videos=[v1,v2],toggle=$('#toggle'),slider=$('#position'),time=$('#time');
let playing=false,serial=0;
function update(t){
 slider.value=t;
 time.textContent='0:'+String(Math.min(30,Math.floor(t))).padStart(2,'0')+' / 0:30'
}
function setPlayback(on){
 playing=on;toggle.setAttribute('aria-label',on?'Pause comparison':'Play comparison');
 toggle.querySelector('use').setAttribute('href',on?'#pause':'#play');
}
function pause(){
 serial++;setPlayback(false);videos.forEach(v=>v.pause())
}
function tick(){
 if(!playing)return;
 if(v1.ended||v2.ended){pause();update(30);return}
 update(v1.currentTime);
 if(!v2.seeking&&v2.readyState>=3&&v1.readyState>=3&&Math.abs(v1.currentTime-v2.currentTime)>.16)v2.currentTime=v1.currentTime;
 requestAnimationFrame(tick)
}
function play(){
 const run=++serial;
 $('#clipError').hidden=true;
 if(v1.ended||v2.ended||Number(slider.value)>=29.95){videos.forEach(v=>v.currentTime=0);update(0)}
 setPlayback(true);
 Promise.all(videos.map(v=>{v.muted=true;v.playbackRate=3;return v.play()})).then(()=>{if(run===serial)tick()}).catch(()=>{if(run===serial){pause();$('#clipError').hidden=false}})
}
toggle.addEventListener('click',()=>playing?pause():play());
slider.addEventListener('input',()=>{pause();const t=Number(slider.value);videos.forEach(v=>{v.preload='auto';v.currentTime=t});update(t)});
$('#watch').addEventListener('click',()=>{if(!playing)play()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
const form=$('#request'),statusBox=$('#status');
form.addEventListener('submit',async e=>{
 e.preventDefault();if(!form.reportValidity())return;
 const btn=form.querySelector('button'),payload=new FormData(form);
 if(!payload.get('person').trim()||!payload.get('company').trim()){
  statusBox.textContent='Enter your name and company.';statusBox.hidden=false;return
 }
 btn.disabled=true;btn.setAttribute('aria-busy','true');statusBox.hidden=false;statusBox.textContent='Sending your request…';
 const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),15000);
 try{
   const r=await fetch(form.action,{method:'POST',body:payload,headers:{Accept:'application/json'},signal:ac.signal});
   const data=await r.json();
   if(!r.ok||data.accepted!==true)throw new Error('unconfirmed');
   form.reset();form.hidden=true;$('#thanks').hidden=false;$('#thanks').focus()
 }catch{
   statusBox.textContent='We couldn’t confirm your request. Please email hello@topherai.com using the link below.'
 }finally{clearTimeout(timer);btn.disabled=false;btn.removeAttribute('aria-busy')}
});
