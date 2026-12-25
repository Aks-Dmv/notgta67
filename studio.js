'use strict';
const radio=document.querySelector('#radio');
const transcript=document.querySelector('aside');
const hint=transcript.querySelector('small');
const voice=window.speechSynthesis;
let current,near=false;

function stopRadio(){
  if(current)voice.cancel();
  current=null;
  radio.setAttribute('aria-pressed','false');
  radio.setAttribute('aria-label','Play Open Freq, The Daily Loot');
}
function playRadio(){
  transcript.hidden=false;
  if(!voice || !window.SpeechSynthesisUtterance){
    hint.textContent='Voice unavailable. Read the dispatch above.';
    return;
  }
  const line=new window.SpeechSynthesisUtterance(transcript.querySelector('p').textContent);
  line.lang='en-US';
  current=line;
  hint.textContent='Tap the DJ to listen if silent.';
  line.onstart=()=>{
    if(current!==line)return;
    radio.setAttribute('aria-pressed','true');
    radio.setAttribute('aria-label','Stop Open Freq');
    hint.textContent='';
  };
  line.onend=line.onerror=event=>{
    if(current!==line)return;
    current=null;
    stopRadio();
    hint.textContent=event.type==='error'?'Tap the DJ to listen.':'';
  };
  voice.speak(line);
}
function tune(){
  const distance=radio.getBoundingClientRect().top-window.innerHeight/2;
  const close=distance<window.innerHeight*(near ? .32 : .22);
  if(close===near)return;
  near=close;
  if(near)playRadio();
  else{stopRadio();transcript.hidden=true;}
}
radio.onclick=()=>{
  const playing=radio.getAttribute('aria-pressed')==='true';
  stopRadio();
  if(!playing)playRadio();
};
// Observe the actual booth, including its movement after a fast scroll.
document.querySelector('main').addEventListener('walk',tune);
window.addEventListener('resize',tune);
window.addEventListener('pagehide',()=>{stopRadio();near=false;});
window.addEventListener('pageshow',tune);
