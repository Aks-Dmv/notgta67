import test from 'node:test';
import assert from 'node:assert/strict';
import {bay,intro,columns,tile,footprint,start,finish,inRange} from '../layout.js';

test('whole cells with a clear walk to the DJ',()=>{
  assert.equal(tile,128);
  const ids=new Set();
  for(const [scene,rows] of [[bay,columns],[intro,3]]){
    for(const [id,[frame,x,y]] of Object.entries(scene)){
      assert.ok(!ids.has(id),id);
      ids.add(id);
      const [w,h]=footprint(frame);
      assert.ok([x,y,w,h].every(Number.isInteger),id);
      assert.ok(x>=0 && y>=0 && x+w<=columns && y+h<=rows,id);
      if(scene===bay && x<=4 && x+w>4)assert.ok(y>finish || y+h<=start,id);
    }
  }
});

test('radio has a buffer for reversals',()=>{
  assert.equal(inRange(start,true),false);
  assert.equal(inRange(3,true),true);
  assert.equal(inRange(3,false),false);
  assert.equal(inRange(finish,false),true);
});

test('native sprite drawings fit their cells in all walking poses',async t=>{
  const canvas={getContext:()=>ctx};
  let bounds,dy=0;
  const ctx={canvas,save(){},restore(){dy=0},scale(){},translate(x,y){dy+=y},clearRect(){},
    fillRect(x,y,w,h){
      bounds[0]=Math.min(bounds[0],x);
      bounds[1]=Math.min(bounds[1],y+dy);
      bounds[2]=Math.max(bounds[2],x+w);
      bounds[3]=Math.max(bounds[3],y+dy+h);
    }};
  globalThis.document={querySelector:()=>canvas};
  t.after(()=>delete globalThis.document);
  const {paint}=await import('../art.js');
  const {draw}=await import('../captain.js');
  assert.deepEqual([canvas.width,canvas.height],[128,128]);
  function check(id,w,h,render){
    canvas.width=w; canvas.height=h;
    bounds=[w,h,0,0];
    render();
    const [x,y,r,b]=bounds;
    assert.ok(x>=0 && y>=0 && r<=w && b<=h && r>x && b>y,id+' '+bounds);
    if(id==='cat')assert.ok(b-y<64 && r-x<96);
  }
  for(const back of [true,false])for(const step of [-1,0,1])
    check('captain',tile,tile,()=>draw(step,back));
  for(const [id] of Object.values({...intro,...bay})){
    const [w,h]=footprint(id);
    if(['dj','pig','cat','gull'].includes(id))assert.deepEqual([w,h],[1,1]);
    check(id,w*tile,h*tile,()=>paint(ctx,id));
  }
});
