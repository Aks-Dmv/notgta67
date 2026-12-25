'use strict';
const captain=document.querySelector('#captain');
const ctx=captain.getContext('2d');
const palette={
  x:'#221d37',h:'#48263a',b:'#794032',d:'#ae533a',s:'#e88b52',p:'#ffba76',
  r:'#a71f37',c:'#eb3c36',l:'#ff7140',n:'#24416a',u:'#4477a0',
  w:'#fff9de',v:'#b0cad3',a:'#7389a6',g:'#ffbe32',y:'#fff18a'
};
// Each row is centered on the same axis. The cap stays in place when turning.
function pixels(rows,top,offset=0){
  rows.forEach((row,j)=>{
    const left=Math.floor((32-row.length)/2)+offset;
    for(let i=0;i<row.length;i++){
      if(row[i]==='.')continue;
      ctx.fillStyle=palette[row[i]];
      ctx.fillRect(left+i,top+j,1,1);
    }
  });
}
const crown=[
  'xxxxxxxxxxxx','xxxwwwwwwwwwwwwxxx','xxwwwwwwwwwwwwwwwwxx',
  'xxwwwwwwwwwwwwwwwwwwxx','xwwwwwwwwwwwwwwwwwwwwvvx',
  'xvwwwwwwwwwwwwwwwwwwwvvx','xvvwwwwwwwwwwwwwwwwwvvax',
  'xavvvvvvvvvvvvvvvvvvaax','xaaaaaaaaaaaaaaaaaaax','xxxxxxxxxxxxxxxxxxxx'
];
const face=[
  'xxhhhxxxxxxxxxxxxhhhxx','xhhbbhhhhhbbhhhhbbhhx','xxhbbhhbshhshbbhhbbhxx',
  'xhhhhhsdshhdsddshhhhhhx','xhhxhdpppssppppsdhxhhx',
  'xhhxdppppppppppppdxhhx','xxhsppxxppppppxxppshxx',
  'xdsbppwxppppppwxppbsdx','xsphppxxppppppxxpphpsx',
  'xdshssxxppppppxxsshsdx',
  'xxhssppppppppppsshhx','xhhssppphhpppsshhx','xxhdssssssssssdhxx',
  'xxddddddddddxx','xxxxxxxxxxxx'
];
const hair=[
  'xxxxxxxxxxxxxxxxxxxx','xhhhhhhhhhhhhhhhhhhx','xhbbbhhhbhhhbbhhbbhhx',
  'xhhbhbbhhhhbbbhhhbhhhx','xhhhhhhhhhhhhhhhhhhhhx',
  'xhhhhhhhhhhhhhhhhhhhhx','xxhhhhhhhhhhhhhhhhhhxx',
  'xdxhhhhhhhhhhhhhhhhxdx','xsxhhhhhhhhhhhhhhhhxsx',
  'xdxhhhhhhhhhhhhhhhhxdx','xxhhxhhhhhhhhhhxhhxx','xxhhxhhxxxxhhxhhxx',
  'xxhxxhxxxxhxxhxx','xxxddddddxxx','xxxxxxxxxx'
];
const jacket=[
  'xrrwwwwrrx','xrccvwwvccrx','xlccxwwxcccx','xlccwnnwccrx',
  'xgccwwwwccgx','xrccnnnnccrx','xrrcwwwwcrrx','xxxxxxxxxxxx'
];
function limb(side,step,top){
  const foot=side*step;
  const shoe=foot>0?['xcccxx','xwwwvx','xxxxxx']:['xrrccx','xvvvvx','xxxxxx'];
  pixels(['xnnnnx','xuuunx','xxnnxx',...shoe],top+7+foot,side*3);
  pixels(['xrrx','xlccx','xccrx','xrrrx','xvvvx','xpsdx','xssdx','xxx'],top+1-foot,side*7);
}
function draw(step,back){
  ctx.clearRect(0,0,32,40);
  const y=step?1:2;
  for(const side of [-1,1])limb(side,step,y+22);
  pixels(jacket,y+22);
  if(back)pixels(['xxxxxxxx','xgggggbx','xbbbdbbx','xddddbdx','xbbbgbbx','xxxxxxxx'],y+23);
  else pixels(['..........gb','.........gb.','.......ggb..','.....ggb....','...ggb......','xxggxx......','xgggbx......','xbbbbx......','xxxxxx......'],y+22);
  pixels(back?hair:face,y+9);
  pixels(crown,y);
  if(back){
    pixels(['xnnnnnnnnnnnnnnnnnnx','xxxxxxxaaaaaaxxxxxxx'],y+8);
  }else{
    pixels(['xggggggggggggggggggx','xnnnnnnnnnnnnnnnnnnx','xxuuunnnnnnnnnnnnnxx','xxxxxxxxxxxxxxxx'],y+8);
    pixels(['xxx','xgygx','xgxgx','xgggggx','xnggnx','xggggx','xxxx'],y+3);
  }
}
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const world=document.querySelector('main');
let position=window.scrollY,frame=0,last=0,rest;

// Keep native scrolling. Limit camera travel per frame so a wheel jump still shows steps.
function walk(now){
  const target=window.scrollY;
  const delta=target-position;
  const back=delta<0;
  const stride=captain.offsetHeight*.62;
  const elapsed=Math.min(32,now-last);
  const travel=reduced.matches?Math.abs(delta):stride*elapsed/92;
  position+=Math.sign(delta)*Math.min(Math.abs(delta),travel);
  last=now;
  world.style.setProperty('--catch-up',(target-position)+'px');
  world.dispatchEvent(new window.Event("walk"));
  const phase=Math.floor(position*4/stride)%4;
  draw(reduced.matches?0:[1,0,-1,0][phase],back);
  if(Math.abs(target-position)>.01){
    frame=window.requestAnimationFrame(walk);
  }else{
    frame=0;
    rest=window.setTimeout(()=>draw(0,back && position>0),110);
  }
}
function startWalk(){
  window.clearTimeout(rest);
  if(frame)return;
  last=window.performance.now()-16;
  frame=window.requestAnimationFrame(walk);
}
draw(0,false);
if(['#door','#radio'].includes(window.location.hash)){
  window.scrollTo(0,document.documentElement.scrollHeight);
  position=window.scrollY;
}
window.addEventListener('scroll',startWalk,{passive:true});
