import test from 'node:test';
import assert from 'node:assert/strict';
import {Gait} from '../gait.js';
import {Walk} from '../walk.js';

for(const hz of [30,60,120]){
  test('walking and flicking at '+hz+' Hz land with feet planted',()=>{
    for(const distance of [1,4]){
      const walk=new Walk(4),gait=new Gait();
      walk.scrollTo(distance);
      let previous=0,peak=0;
      const steps=[];
      for(let frame=0;frame<hz*2 && walk.moving;frame++){
        walk.advance(1000/hz);
        const {step,bob}=gait.advance(1/hz,Math.abs(walk.velocity));
        if(step && previous!==step)steps.push(step);
        previous=step;
        peak=Math.max(peak,bob);
        if(!walk.moving)assert.deepEqual({step,bob},{step:0,bob:0});
      }
      assert.equal(walk.position,distance);
      assert.deepEqual(steps,distance===1?[1]:[1,-1]);
      assert.ok(distance===1?peak>2.8:peak<1.6);
    }
  });
}

test('higher speeds lengthen the stride without adding more beats',()=>{
  const run=new Gait(),sprint=new Gait();
  for(let i=0;i<600;i++){
    const a=run.advance(1/60,4),b=sprint.advance(1/60,40);
    assert.equal(a.step,b.step);
    assert.ok(b.bob<=a.bob);
  }
  assert.deepEqual(sprint.advance(0,0),{step:0,bob:0});
});
