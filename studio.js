'use strict';
const button=document.querySelector('button');
const statusLine=document.querySelector('[role=status]');
const voice=window.speechSynthesis;
function reset(){button.textContent='▶ Play dispatch';}
button.onclick=()=>{
  if(!voice){statusLine.textContent='Voice unavailable. Transcript above.';return;}
  if(voice.speaking){voice.cancel();reset();return;}
  const line=new window.SpeechSynthesisUtterance(document.querySelector('p').textContent);
  line.lang='en-US';
  line.onend=reset;
  line.onerror=()=>{reset();statusLine.textContent='Broadcast stopped.';};
  button.textContent='■ Stop';
  voice.speak(line);
};
window.addEventListener('pagehide',()=>voice?.cancel());
