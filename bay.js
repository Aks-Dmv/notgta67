'use strict';
const canvas = document.querySelector('canvas');
const g = canvas.getContext('2d');
const next = document.querySelector('#next');
const back = document.querySelector('#back');
const ink = '#192c41';
const sand = '#ffd390';
const south = 165, east = 124;
let x = 0, y = 0, flight = 0;
const box = (i,j,w,h,color) => {
  g.fillStyle=color;
  g.fillRect(i,j,w,h);
};
function island(){
  // The beach follows the two perpendicular legs of the trail.
  for(let j=-64;j<=240;j++){
    const dy=Math.max(-j,j-south,0);
    const ripple=Math.round(2*Math.sin(j/7)+2*Math.cos(j/11));
    for(const [r,color] of [[64,'#299fa4'],[56,'#67d6c2'],[51,'#d6f7d7'],[49,sand],[39,'#80bf79']]){
      const left=Math.sqrt(Math.max(0,r*r-dy*dy));
      const right=Math.sqrt(Math.max(0,r*r-(j-south)**2));
      if(left>0)box(-Math.round(left)+ripple,j,Math.round(left+(right?east+right:left)),1,color);
    }
  }
  box(-12,-10,24,south+22,sand);
  box(0,south-12,east+14,24,sand);
  for(let n=0;n<45;n++){
    const a=n*17%16-8,b=n*31%south;
    box(a,b,2,1,'#eab77c');
    box(b%east,south+a,2,1,'#eab77c');
  }
}
function palm(i,j){
  box(i-7,j,16,3,'#539768');
  box(i-2,j-15,4,16,'#905c43');
  box(i-11,j-17,22,5,'#185851');
  box(i-8,j-21,16,8,'#217758');
  box(i-4,j-24,9,6,'#3c9960');
  box(i-11,j-18,8,2,'#95da77');
  box(i+2,j-21,6,2,'#95da77');
  box(i-9,j-13,4,4,'#185851');
}
function station(){
  g.save();
  g.translate(east,south);
  box(6,-65,2,34,ink);
  box(3,-66,8,3,'#fb786a');
  box(1,-56,12,2,ink);
  box(-22,-36,44,31,ink);
  box(-20,-34,40,27,'#ffe4ab');
  box(-25,-40,50,10,'#a54559');
  box(-21,-45,42,11,'#ed7369');
  box(-6,-21,12,16,ink);
  for(const i of [-17,9])box(i,-21,8,8,'#38859a');
  box(-19,-33,38,10,ink);
  g.fillStyle='#ffe4ab';g.font='bold 8px monospace';g.textAlign='center';
  g.fillText('MUSE FM',0,-25);
  g.restore();
}
function paint(){
  const w=canvas.width,h=canvas.height;
  g.setTransform(1,0,0,1,Math.round(w/2-x),Math.round(h*.52-y));
  box(-w,-h,w*2+east,h*2+south,'#166e82');
  for(let j=-h;j<h+south;j+=13){
    for(let i=-w;i<w+east;i+=37)box(i+j%31,j,7,1,'#358f99');
  }
  island();
  for(const [i,j] of [[-24,6],[24,39],[-28,76],[22,108],[-27,163],[38,146],[72,199],[92,148]])palm(i,j);
  station();
  box(15,139,3,14,ink);box(7,132,32,12,ink);
  g.fillStyle=sand;g.font='bold 8px monospace';g.textAlign='left';
  g.fillText('FM →',12,141);
  const a=Math.round(x),b=Math.round(y),step=Math.floor((x+y)/5)%2;
  box(a-6,b,13,2,'#b47d59');
  box(a-4,b-6,3,7-step,ink);box(a+2,b-6,3,6+step,ink);
  box(a-5,b-10,11,7,'#b74449');box(a-4,b-15,9,7,ink);
  box(a-3,b-13,7,4,'#cd8759');box(a+1,b-13,1,2,ink);
  box(a-4,b-18,9,5,'#fff5d8');box(a-5,b-15,12,2,'#fff5d8');
  back.hidden=!x&&!y;
  back.textContent=x?'← West':'↑ North';
  next.textContent=y<south?'Walk south ↓':x<east?'Muse FM →':'Enter Muse FM';
}
function resize(){
  const scale=Math.max(1,Math.min(5,canvas.clientWidth/152,canvas.clientHeight/130));
  canvas.width=Math.round(canvas.clientWidth/scale);
  canvas.height=Math.round(canvas.clientHeight/scale);
  paint();
}
function move(axis,d){
  if(axis==='x' && y===south)x=Math.max(0,Math.min(east,x+d));
  if(axis==='y' && x===0)y=Math.max(0,Math.min(south,y+d));
  paint();
}
function glide(axis,amount,speed,coast=false){
  window.cancelAnimationFrame(flight);
  let last;
  const initial=amount;
  function tick(now){
    const dt=Math.min(40,now-(last??now-16));
    last=now;
    const rate=coast?Math.max(.12,Math.sqrt(amount/initial)):1;
    const delta=Math.sign(amount)*Math.min(Math.abs(amount),speed*dt*rate);
    move(axis,delta);
    amount-=delta;
    if(amount)flight=window.requestAnimationFrame(tick);
  }
  flight=window.requestAnimationFrame(tick);
}
next.onclick=()=>{
  if(y<south)glide('y',south-y,.16);
  else if(x<east)glide('x',east-x,.16);
  else window.location.assign('studio.html');
};
back.onclick=()=>x?glide('x',-x,.16):glide('y',-y,.16);
const dominant=(a,b)=>Math.abs(a)>Math.abs(b)?'x':'y';
let wheelAxis,lastWheel=-Infinity;
canvas.addEventListener('wheel',e=>{
  if(e.ctrlKey)return;
  e.preventDefault();
  window.cancelAnimationFrame(flight);
  const a=e.shiftKey&&!e.deltaX?e.deltaY:e.deltaX;
  if(e.timeStamp-lastWheel>130)wheelAxis=dominant(a,e.shiftKey?0:e.deltaY);
  lastWheel=e.timeStamp;
  move(wheelAxis,(wheelAxis==='x'?a:e.deltaY)*(e.deltaMode?5:.29));
},{passive:false});
let drag;
canvas.onpointerdown=e=>{
  if(!e.isPrimary)return;
  window.cancelAnimationFrame(flight);
  canvas.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,t:e.timeStamp};
};
canvas.onpointermove=e=>{
  if(!drag||!e.isPrimary)return;
  const a=drag.x-e.clientX,b=drag.y-e.clientY;
  if(!drag.axis && Math.hypot(a,b)<5)return;
  drag.axis??=dominant(a,b);
  const d=(drag.axis==='x'?a:b)*canvas.width/canvas.clientWidth;
  drag.v=d/Math.max(8,e.timeStamp-drag.t);
  move(drag.axis,d);
  Object.assign(drag,{x:e.clientX,y:e.clientY,t:e.timeStamp});
};
canvas.onpointerup=e=>{
  if(!drag||!e.isPrimary)return;
  if(drag.axis && e.timeStamp-drag.t<75)glide(drag.axis,drag.v*95,Math.abs(drag.v)*.55,true);
  drag=null;
};
canvas.onpointercancel=()=>{drag=null;};
window.addEventListener('keydown',e=>{
  const dir={ArrowLeft:['x',-6],ArrowRight:['x',6],ArrowUp:['y',-6],ArrowDown:['y',6]}[e.key];
  if(dir){e.preventDefault();window.cancelAnimationFrame(flight);move(...dir);}
});
window.addEventListener('resize',resize);
if(window.location.hash==='#door'){x=east;y=south;}
resize();
