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

async function journey(page,mode,fromDJ,early=false){
  await openBay(page);
  const touch=mode==='touch';
  const phone=mode!=='keys';
  const gate=page.getByRole('button',{name:/GARDEN|ENTER/i});
  const captain=page.getByRole('img',{name:/Captain/});
  const radio=page.getByRole('button',{name:/Open Freq/});
  const x=async()=>Math.round((await captain.boundingBox()).x);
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
  for(const path of ['index.html','bay.css','bay.js','scene.js','path.js','layout.js','studio.js',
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
  const left=async()=>Math.round((await hero.boundingBox()).x);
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
  const hero=page.getByRole('img',{name:/Captain/});
  const x=async()=>Math.round((await hero.boundingBox()).x);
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
