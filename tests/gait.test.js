import test from 'node:test';
import assert from 'node:assert/strict';
import {Gait} from '../gait.js';
import {Walk} from '../walk.js';

for(const cap of [4/3,1.5])for(const hz of [30,60,120]){
  test(cap+' stride walking and flicking at '+hz+' Hz land with feet planted',()=>{
    for(const distance of [1,4]){
      const walk=new Walk(4),gait=new Gait(cap);
      walk.scrollTo(distance);
      let previous=0,peak=0;
      const steps=[];
      for(let frame=0;frame<hz*2 && walk.moving;frame++){
        walk.advance(1000/hz);
        const {step,bob}=gait.advance(1/hz,Math.abs(walk.velocity),walk.position,walk.target);
        if(step && previous!==step)steps.push(step);
        previous=step;
        peak=Math.max(peak,bob);
        if(!walk.moving)assert.deepEqual({step,bob},{step:0,bob:0});
      }
      assert.equal(walk.position,distance);
      assert.deepEqual(steps,distance===1?[1]:[1,-1,1]);
      assert.ok(distance===1?peak>2.8:peak<1.6);
    }
  });
}

test('faster feet do not speed up the upper body',()=>{
  const run=new Gait(),sprint=new Gait();
  for(let i=0;i<600;i++){
    const a=run.advance(1/60,4,i/15),b=sprint.advance(1/60,12,i/5);
    assert.ok(Math.abs(a.bob-3*b.bob)<1e-10);
    assert.ok(b.bob<=a.bob);
  }
  assert.deepEqual(sprint.advance(0,0,0),{step:0,bob:0,arm:0,settle:0});
});

for(const hz of [30,60,120])for(const direction of [1,-1]){
  test('arms swing through half reach and settle before the boots '+hz+' Hz '+direction,()=>{
    const walk=new Walk(4),gait=new Gait();
    const start=direction===1?0:1;
    walk.scrollTo(start);
    walk.advance(Infinity);
    gait.advance(0,0,start,start);
    walk.scrollTo(start+direction);
    const poses=[];
    let drift=1;
    for(let i=0;i<hz && walk.moving;i++){
      walk.advance(1000/hz);
      const {step,arm}=gait.advance(1/hz,Math.abs(walk.velocity),walk.position,walk.target);
      if(step){
        if(poses.at(-1)!==arm)poses.push(arm);
      }else if(poses.length && drift===1)drift=Math.abs(walk.target-walk.position);
    }
    assert.deepEqual(poses,[.5,1,.5,0]);
    assert.ok(drift<=.012);
  });
}
