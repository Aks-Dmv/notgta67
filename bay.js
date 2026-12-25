'use strict';
const shore = document.querySelector('#shore');
const captain = document.querySelector('#captain');
const stops = document.querySelector('#stops');
const ink = '#192c41';
const gold = '#ffbe56';
const rect = (x,y,w,h,color) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}"/>`;
const art = (w,h,content) =>
  `<svg aria-hidden="true" viewBox="0 0 ${w} ${h}">${content}</svg>`;

function bandit(x,y,color,step=0) {
  return rect(x-4,y,8,1,'#19334155') +
    rect(x-3,y-3,2,3-step,ink) + rect(x+1,y-3,2,3+step,ink) +
    rect(x-4,y-7,8,5,ink) + rect(x-3,y-7,6,4,color) +
    rect(x-4,y-12,8,6,ink) + rect(x-3,y-9,6,2,'#df9166') +
    rect(x-1,y-9,1,1,ink) + rect(x+2,y-9,1,1,ink) +
    rect(x-3,y-14,6,3,color) + rect(x-4,y-12,9,1,color);
}

function building(color) {
  return rect(6,12,44,24,ink)+rect(8,14,40,20,'#f7db93')+
    rect(3,7,50,11,ink)+rect(5,5,46,10,color)+rect(8,2,40,4,color)+
    rect(24,21,9,14,ink)+rect(11,21,9,8,'#328b96')+rect(37,21,9,8,'#328b96');
}
const crane = rect(9,4,5,33,gold)+rect(2,6,49,4,gold)+rect(39,10,1,14,ink)+
  rect(30,23,19,3,ink)+rect(5,33,14,4,ink)+rect(15,11,7,5,ink);
const ferry = rect(6,27,44,8,ink)+rect(10,34,36,4,'#ec6c50')+
  rect(10,18,36,10,'#fff6cf')+rect(15,9,23,10,'#fff6cf')+
  rect(12,7,30,3,'#ed7355')+rect(19,12,16,5,ink)+rect(38,3,4,5,ink);

function addStop(position,side,name,line,picture,color) {
  const button = document.createElement('button');
  button.style.top = position*100+'%';
  button.style.left = 50+side*29+'%';
  button.innerHTML = art(56,46,picture+bandit(28,43,color))+
    `<strong>${name} +</strong><span hidden></span>`;
  const bubble = button.querySelector('span');
  bubble.style.display = 'none';
  button.setAttribute('aria-expanded','false');
  button.onclick = () => {
    bubble.hidden = !bubble.hidden;
    bubble.style.display = bubble.hidden ? 'none' : 'block';
    bubble.textContent = line;
    button.setAttribute('aria-expanded',String(!bubble.hidden));
  };
  stops.append(button);
}
addStop(.16,-1,'Qwen’s Hideout','Welcome, Captain. Follow the sand to the ferry.',building('#de6458'),gold);
addStop(.39,1,'Bandits Busy Building','We had a blueprint. Then the captain bought another domain.',crane,gold);
addStop(.62,-1,'Muse FM','You’re listening to dead air. Live.',building('#a272c5'),'#f087bf');
addStop(.84,1,'Ferry Terminal','Service suspended. We built the ferry first. Still working on the mainland.',ferry,'#69ddc4');

const bend = p => .5+.038*Math.sin((p-.16)*Math.PI/.23);
function landscape() {
  const width = shore.clientWidth;
  const height = shore.clientHeight;
  const unit = Math.min(width/150,5);
  let scene = '';
  for(let i=0;i<height/unit;i++){
    const p = i*unit/height;
    const center = width/2/unit;
    const radius = Math.min(center*.95,center*.94*Math.sqrt(Math.max(0,1-((p-.45)/.44)**2)))+Math.sin(i*.21);
    if(radius>6){
      for(const [edge,color] of [[5,'#4bc1b1'],[2,'#b4ede0'],[0,'#f2c37b'],[-6,'#69ab69']]){
        scene += rect(center-radius-edge,i,2*(radius+edge),1.2,color);
      }
    }
    if(p>.09 && p<.91){
      scene += rect(width/unit*bend(p)-10,i,20,1.2,p>.79?'#bc8050':'#ffdb94');
    }
    if(i%7===0) scene += rect((i*47)%(width/unit),i,4,1,'#ffffff55');
    if(i%29===0 && p>.19 && p<.72){
      const x = center+(i%2?1:-1)*center*.42;
      scene += rect(x,i,2,5,ink)+rect(x-4,i-5,10,7,'#246550')+rect(x-2,i-8,6,7,'#39855a');
    }
  }
  shore.innerHTML = art(width/unit,height/unit,scene);
  walk();
}
function walk(){
  const y = document.documentElement.clientHeight*.54;
  const p = (window.scrollY+y)/shore.clientHeight;
  captain.style.top = y+'px';
  captain.style.left = bend(p)*100+'%';
  const step = Math.floor(window.scrollY/16)%2;
  captain.innerHTML = art(11,16,bandit(5,14,'#fff5cd',step));
}
window.addEventListener('resize',landscape);
window.addEventListener('scroll',walk,{passive:true});
landscape();
