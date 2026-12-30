import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';

test.beforeEach(async({page})=>{
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{
    if(m.type()==='error'||m.text()==='speech requested')errors.push(m.text());
  });
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  page.on('requestfailed',r=>errors.push(r.url()+' '+r.failure()?.errorText));
  await page.addInitScript(()=>{
    const voice=window.speechSynthesis;
    if(voice)voice.speak=new Proxy(voice.speak,{
      apply(fn,self,args){
        console.info('speech requested');
        return Reflect.apply(fn,self,args);
      }
    });
  });
  test.info().errorsSeen=errors;
});
async function openBay(page){
  await page.goto('/');
  await expect(page.getByRole('heading')).toBeVisible();
}
test.afterEach(()=>expect(test.info().errorsSeen).toEqual([]));

async function swipe(page,x,y,dx,dy){
  const session=await page.context().newCDPSession(page);
  try{
    for(let i=0;i<=14;i++){
      await session.send('Input.dispatchTouchEvent',{
        type:i?'touchMove':'touchStart',
        touchPoints:[{x:x+dx*i/14,y:y+dy*i/14}]
      });
      await page.waitForTimeout(16);
    }
    await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }finally{await session.detach()}
}

// The Captain moves through world space. Measure him relative to the
// painted DJ, independently of the camera's internal coordinates.
async function position(page){
  return page.evaluate(()=>{
    const rect=document.querySelector('#captain').getBoundingClientRect();
    const dj=document.querySelector('[data-sprite=dj]').getBoundingClientRect();
    return rect.left+rect.width/2-dj.left-dj.width/2;
  });
}

async function journey(page,mode,fromDJ,early=false){
  await openBay(page);
  const touch=mode==='touch';
  const phone=mode!=='keys';
  const gate=page.getByRole('button',{name:/GARDEN|ENTER/i});
  const captain=page.getByRole('img',{name:/Captain/});
  const radio=page.getByRole('button',{name:/Open Freq/});
  const x=async()=>Math.round(await position(page));
  const start=await x();
  const activate=async el=>{
    if(phone)return el.tap();
    // WebKit can skip links in the default Tab order.
    for(let i=0;i<5;i++){
      // Option-Tab includes all controls under Safari default keyboard preferences.
      await page.keyboard.press(test.info().project.name.startsWith('webkit')?'Alt+Tab':'Tab');
      if(await el.evaluate(node=>node===document.activeElement))break;
    }
    await expect(el).toBeFocused();
    await page.keyboard.press('Enter');
  };
  await expect(gate).toBeDisabled();
  if(touch)await swipe(page,200,610,0,-240);
  else await page.keyboard.press('End');
  await expect(page.locator('aside')).toBeVisible();
  await expect(radio).toBeInViewport();
  // Wait for the scene to stop scrolling. The early-turn case below does not wait.
  let previous;
  if(!early)await expect.poll(async()=>{
    const y=(await radio.boundingBox()).y;
    const stable=previous===y;
    previous=y;
    return stable;
  },{intervals:[250]}).toBe(true);
  await expect(radio).toHaveAttribute('aria-pressed','false');
  await expect(gate).toBeInViewport();
  async function move(left){
    const dragX=left?105:-105;
    if(!phone){
      for(let i=0;i<3;i++)await page.keyboard.press(left?'ArrowLeft':'ArrowRight');
      return;
    }
    const box=await (fromDJ?radio:captain).boundingBox();
    const cx=fromDJ?box.x+box.width/2:page.viewportSize().width/2;
    const cy=box.y+box.height/2;
    if(touch)return swipe(page,cx,cy,dragX,2);
    await page.mouse.move(cx,cy);
    await page.mouse.down();
    await page.mouse.move(cx+dragX,cy+2,{steps:14});
    await page.mouse.up();
  }
  await move(true);
  await expect(gate).toBeEnabled();
  await expect.poll(x).toBeLessThan(start-40);
  await move(false);
  await expect.poll(x).toBe(start);
  await expect(gate).toBeDisabled();
  await move(true);
  await expect(gate).toHaveText('ENTER');
  await activate(gate);
  await expect(page).toHaveURL(/garden\.html$/);
  await expect(page.getByRole('heading',{name:'Test Garden'})).toBeInViewport();
  await page.waitForLoadState('networkidle');
  await expect(page.getByRole('button')).toHaveCount(3);
  for(const bed of await page.getByRole('button').all()){
    await activate(bed);
    await expect(bed).toHaveAttribute('aria-pressed','true');
  }
  await expect(page.getByText(/All grown/)).toBeVisible();
  await expect.poll(()=>page.locator('button img').evaluateAll(images=>
    images.every(image=>image.complete&&image.naturalWidth>0))).toBe(true);
  await activate(page.getByRole('link',{name:/Back to Open Freq/}));
  await expect(page).toHaveURL(/\/#radio$/);
  // Verify the return before reloading. An immediate reload cancels bay.png.
  await expect(page.locator("aside")).toBeVisible();
  await expect(radio).toBeInViewport();
  await page.waitForLoadState("networkidle");
  await page.reload();
  await expect(page.locator('aside')).toBeVisible();
  await expect(radio).toBeInViewport();
  await expect.poll(x).toBe(start);
  await page.waitForLoadState('networkidle');
  if(touch)await swipe(page,195,390,0,245);
  else await page.keyboard.press('Home');
  await expect(page.locator('aside')).toBeHidden();
  await expect(page.getByRole('heading')).toBeInViewport();
}
for(const dj of [true,false]){
  test('round trip from '+(dj?'DJ':'ground'),async({page,browserName,isMobile})=>{
    test.skip(!isMobile&&!dj,'Keyboard has no pointer origin');
    await journey(page,!isMobile?'keys':browserName==='chromium'?'touch':'drag',dj);
  });
}

test('warm homepage matches checked-in entry, scripts and artwork',async({page})=>{
  const paths=new Set();
  const verified=new Set();
  const checks=[];
  page.on('response',response=>{
    const url=new URL(response.url());
    const path=url.pathname.slice(1)||'index.html';
    if(!/^[\w./-]+\.(js|css|html|png|svg)$/.test(path)||path.includes('..'))return;
    paths.add(path);
    // A 304 reuses the exact URL previously verified during cold navigation.
    if(response.status()===304 && verified.has(url.href))return;
    checks.push(Promise.all([response.body(),readFile(path)]).then(([body,file])=>{
      if(!body.equals(file))return path+' byte mismatch';
      verified.add(url.href);
      return null;
    }).catch(error=>path+' '+response.status()+' '+error.message));
  });
  await openBay(page);
  await page.waitForLoadState('networkidle');
  expect((await Promise.all(checks)).filter(Boolean)).toEqual([]);
  paths.clear();
  await page.reload({waitUntil:'networkidle'});
  for(const path of ['index.html','bay.css','bay.js','camera.js','scene.js','path.js','layout.js','studio.js',
    'captain.js','art/cells/bay.png','art/cells/captain.png']){
    expect(paths.has(path),path).toBeTruthy();
  }
  expect((await Promise.all(checks)).filter(Boolean)).toEqual([]);
});

for(const dj of [true,false]){
  test('early WebKit drag from '+(dj?'DJ':'ground'),async({page,browserName,isMobile})=>{
    test.skip(!isMobile||browserName!=='webkit','WebKit drag timing probe');
    await journey(page,'drag',dj,true);
  });
}

test('touch turn immediately as the dispatch appears',async({page,browserName,isMobile})=>{
  test.skip(!isMobile||browserName!=='chromium','Requires mobile CDP touch input');
  await openBay(page);
  await swipe(page,200,610,0,-240);
  await expect(page.locator('aside')).toBeVisible();
  await swipe(page,195,422,105,0);
  await expect(page.getByRole('button',{name:'ENTER'})).toBeEnabled();
});

test('free movement before the DJ, through scroll and reload',async({page,isMobile,browserName})=>{
  await openBay(page);
  const hero=page.getByRole('img',{name:/Captain/});
  const gate=page.getByRole('button',{name:/GARDEN|ENTER/});
  const left=async()=>Math.round(await position(page));
  const center=await left();
  async function travel(origin,dragX){
    if(!isMobile)return page.keyboard.press(dragX<0?'ArrowRight':'ArrowLeft');
    const box=await origin.boundingBox();
    const x=box.x+box.width/2,y=box.y+box.height/2;
    if(browserName==='chromium')return swipe(page,x,y,dragX,1);
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x+dragX,y+1,{steps:10});
    await page.mouse.up();
  }
  const panel=page.locator('[data-sprite=solar]');
  const dj=page.getByRole('button',{name:/Open Freq/});
  // Physical finger left on scenery moves the Captain right.
  await travel(panel,-35);
  await expect.poll(left).toBeGreaterThan(center+12);
  await travel(hero,35);
  await expect.poll(left).toBe(center);
  // Physical finger right on the DJ moves the Captain left without a tap.
  await travel(dj,35);
  await expect.poll(left).toBeLessThan(center-12);
  await expect(page.locator('aside')).toBeHidden();
  await expect(gate).toBeDisabled();
  const y=async()=>Math.round((await dj.boundingBox()).y);
  const top=await y();
  // Mobile WebKit exposes neither wheel nor native swipe in Playwright.
  if(browserName==='webkit'&&isMobile)await page.keyboard.press('End');
  else await page.mouse.wheel(0,45);
  await expect.poll(y).toBeLessThan(top-20);
  if(!(browserName==='webkit'&&isMobile))await expect(page.locator('aside')).toBeHidden();
  await travel(gate,-35);
  await expect.poll(left).toBe(center);
  await expect(page.locator('#directions')).toBeHidden();
  if(isMobile){
    const b=await gate.boundingBox();
    await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);
    await expect(page.locator('#directions')).toBeVisible();
  }
  await page.reload({waitUntil:'networkidle'});
  await travel(hero,35);
  await expect.poll(left).toBeLessThan(center-12);
  await travel(hero,-35);
  await expect.poll(left).toBe(center);
  await expect(gate).toBeDisabled();
});

test('desktop drag reverses finger motion while wheel keeps scroll direction',async({page,isMobile})=>{
  test.skip(isMobile,'Desktop mouse and trackpad contract');
  await openBay(page);
  const x=async()=>Math.round(await position(page));
  const start=await x();
  const {width,height}=page.viewportSize();
  async function drag(dx){
    await page.mouse.move(width/2,height/2);
    await page.mouse.down();
    await page.mouse.move(width/2+dx,height/2,{steps:10});
    await page.mouse.up();
  }
  await drag(-90);
  await expect.poll(x).toBeGreaterThan(start+10);
  await drag(90);
  await expect.poll(x).toBeLessThan(start-10);
  await page.mouse.wheel(120,0);
  await expect.poll(x).toBeGreaterThan(start+10);
  await page.mouse.wheel(-120,0);
  await expect.poll(x).toBeLessThan(start-10);
});

// Read painted pixels after each browser frame. The side sprite has a cream
// cheek on the facing side and a gold highlight on each moving boot.
async function recordCaptain(page){
  await page.evaluate(()=>{
    const canvas=document.querySelector('#captain');
    const ctx=canvas.getContext('2d');
    window.framesSeen=[];
    function sample(){
      const pixels=ctx.getImageData(0,0,128,192).data;
      function cheek(x){
        const i=(102*128+x)*4;
        return pixels[i]===255&&pixels[i+1]===224&&pixels[i+2]===170;
      }
      const facing=cheek(78)?1:cheek(49)?-1:0;
      let boots=0;
      for(let i=165*128*4;i<pixels.length;i+=4)
        boots=(Math.imul(boots,31)+pixels[i]+pixels[i+3])|0;
      const rect=canvas.getBoundingClientRect();
      const dj=document.querySelector('[data-sprite=dj]').getBoundingClientRect();
      window.framesSeen.push({x:rect.left+rect.width/2-dj.left-dj.width/2,facing,boots});
      requestAnimationFrame(sample);
    }
    sample();
  });
}

for(const reduced of [false,true]){
  test('painted gait and facing '+(reduced?'reduced motion':'normal motion'),async({page,isMobile,browserName})=>{
    await page.emulateMedia({reducedMotion:reduced?'reduce':'no-preference'});
    await openBay(page);
    await page.waitForLoadState('networkidle');
    await recordCaptain(page);
    const frames=()=>page.evaluate(()=>window.framesSeen.splice(0));
    async function push(sign){
      if(!isMobile)return page.keyboard.press(sign>0?'ArrowRight':'ArrowLeft');
      if(browserName==='chromium')return swipe(page,195,422,-sign*70,1);
      await page.mouse.move(195,422);
      await page.mouse.down();
      await page.mouse.move(195-sign*70,423,{steps:12});
      await page.mouse.up();
    }
    async function horizontal(sign){
      const start=await position(page);
      await frames();
      await push(sign);
      await page.waitForTimeout(950);
      const seen=await frames();
      const moving=seen.filter((f,i)=>sign*(f.x-(i?seen[i-1].x:start))>0.1);
      expect(moving.length).toBeGreaterThan(0);
      expect([...new Set(moving.map(f=>f.facing))]).toEqual([sign]);
      expect(seen.at(-1).facing).toBe(sign);
      if(reduced)expect(moving[0].boots).not.toBe(seen.at(-1).boots);
      else expect(new Set(moving.map(f=>f.boots)).size).toBeGreaterThan(2);
      expect(new Set(seen.slice(-3).map(f=>f.boots)).size).toBe(1);
    }
    async function vertical(key){
      await frames();
      await page.keyboard.press(key);
      await page.waitForTimeout(1200);
      const seen=await frames();
      expect(seen.at(-1).facing).toBe(0);
      if(!reduced)expect(new Set(seen.filter(f=>!f.facing).map(f=>f.boots)).size).toBeGreaterThan(2);
    }
    await horizontal(1);
    await horizontal(-1);
    if(!reduced && !(isMobile&&browserName==='webkit')){
      await page.mouse.wheel(0,50);
      await page.waitForTimeout(1000);
      await horizontal(1);
      await horizontal(-1);
    }
    await vertical('End');
    await horizontal(-1);
    await horizontal(1);
    if(!reduced){
      await frames();
      await push(1);
      await page.waitForTimeout(90);
      await push(-1);
      await page.waitForTimeout(900);
      const samples=await frames();
      const directions=new Set();
      for(let i=1;i<samples.length;i++){
        const dx=samples[i].x-samples[i-1].x;
        if(Math.abs(dx)<0.15)continue;
        expect(samples[i].facing).toBe(Math.sign(dx));
        directions.add(Math.sign(dx));
      }
      expect(directions.size).toBe(2);
    }
    await vertical('Home');
  });
}

test('one centered camera carries sky, waves, both shores and objects',async({page,isMobile,browserName})=>{
  await openBay(page);
  await page.waitForLoadState('networkidle');
  await page.evaluate(()=>{
    const selectors=['.ocean','.sky','.sunset','header','.north .terrain','.island .terrain',
      '[data-sprite=pig]','[data-sprite=palm]','[data-sprite=dj]','#gate','#radio'];
    const layers=selectors.map(s=>document.querySelector(s));
    let baseline,dimensions;
    window.cameraErrors=[];
    function measure(){
      const view=window.visualViewport;
      const rect=document.querySelector('#captain').getBoundingClientRect();
      const boxes=layers.map(el=>el.getBoundingClientRect());
      const [water,,skyline,,intro,bay]=boxes;
      const size=view.width+'x'+view.height;
      if(dimensions!==size){baseline=boxes;dimensions=size}
      const error=msg=>{if(window.cameraErrors.length<5)window.cameraErrors.push(msg)};
      if(Math.abs(rect.left+rect.width/2-view.width/2)>1 ||
         Math.abs(rect.top+rect.height/2-view.height/2)>1)error('off center');
      if(water.left>0||water.right<view.width||water.top>0||water.bottom<view.height)
        error('water coverage');
      if(Math.abs(skyline.bottom-intro.top)>1||Math.abs(intro.bottom-bay.top)>1)
        error('shore gap');
      boxes.forEach((b,i)=>{
        for(const axis of ['x','y']){
          const drift=b[axis]-baseline[i][axis]-bay[axis]+baseline[5][axis];
          if(Math.abs(drift)>1)error(selectors[i]+' drift '+axis+drift);
        }
      });
      requestAnimationFrame(measure);
    }
    measure();
  });
  const dj=page.locator('[data-sprite=dj]');
  const initial=await dj.boundingBox();
  const touch=isMobile&&browserName==='chromium';
  if(touch)await swipe(page,160,430,74,0);
  else await page.keyboard.press('ArrowLeft');
  await expect.poll(async()=>(await dj.boundingBox()).x).toBeGreaterThan(initial.x+10);
  expect((await dj.boundingBox()).y).toBeCloseTo(initial.y,0);
  if(touch)await swipe(page,220,610,0,-240);
  else await page.keyboard.press('End');
  await expect.poll(async()=>(await dj.boundingBox()).y).toBeLessThan(initial.y-80);
  await page.waitForTimeout(1000);
  const before=await dj.boundingBox();
  if(touch)await swipe(page,205,430,-70,0);
  else await page.keyboard.press('ArrowRight');
  await expect.poll(async()=>(await dj.boundingBox()).x).toBeLessThan(before.x-10);
  expect((await dj.boundingBox()).y).toBeCloseTo(before.y,0);
  await page.setViewportSize(isMobile?{width:375,height:724}:{width:1130,height:640});
  await page.waitForTimeout(800);
  await page.keyboard.press('Home');
  await expect(page.locator('aside')).toBeHidden();
  await page.waitForTimeout(600);
  expect(await page.evaluate(()=>window.cameraErrors)).toEqual([]);
});

test('scenery accelerates and glides to rest on both axes',async({page,isMobile,browserName})=>{
  await openBay(page);
  await page.waitForLoadState('networkidle');
  for(const axis of ['top','left']){
    const vertical=axis==='top';
    const recording=page.evaluate(prop=>new Promise(resolve=>{
      const landmark=document.querySelector('[data-sprite=dj]');
      const samples=[];
      function sample(t){
        samples.push([t,landmark.getBoundingClientRect()[prop]]);
        if(t-samples[0][0]<1550)requestAnimationFrame(sample);
        else resolve(samples);
      }
      requestAnimationFrame(sample);
    }),axis);
    await page.waitForTimeout(100);
    if(isMobile && browserName==='chromium'){
      if(vertical)await swipe(page,200,610,0,-240);
      else await swipe(page,65,470,240,0);
    }else if(vertical)await page.keyboard.press('End');
    else if(isMobile){
      await page.mouse.move(65,470);
      await page.mouse.down();
      await page.mouse.move(305,470,{steps:10});
      await page.mouse.up();
    }else for(let i=0;i<3;i++)await page.keyboard.press('ArrowLeft');
    const frames=await recording;
    const distance=(frames.at(-1)[1]-frames[0][1])*(vertical?-1:1);
    expect(distance).toBeGreaterThan(45);
    const speeds=frames.slice(1).map(([t,p],i)=>
      (p-frames[i][1])*(vertical?-1:1)/(t-frames[i][0]));
    const peak=Math.max(...speeds);
    const moving=speeds.filter(v=>v>.002);
    const onset=speeds.findIndex(v=>v>.002);
    const launch=speeds.slice(onset,onset+3).reduce((a,b)=>a+b)/3;
    console.log(axis,'launch ratio',launch/peak);
    console.log(axis,'px/ms start peak tail',...[moving[0],peak,moving.at(-1)].map(v=>v.toFixed(3)));
    expect(moving.length).toBeGreaterThan(10);
    expect(Math.min(...speeds)).toBeGreaterThan(-.01);
    expect(launch).toBeLessThan(peak*.55);
    expect(moving.at(-1)).toBeLessThan(peak*.1);
    expect(speeds.filter(v=>v>peak*.1 && v<peak*.8).length).toBeGreaterThan(3);
    expect(speeds.slice(-4).every(v=>v===0)).toBe(true);
  }
});
