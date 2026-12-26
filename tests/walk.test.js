import test from 'node:test';
import assert from 'node:assert/strict';
import {Walk,destination} from '../walk.js';

test('partial scroll selects a whole destination, bounded at either shore',()=>{
  assert.deepEqual([-5,0,20,40,100,130].map(y=>destination(y,120,2)),[0,0,0,1,2,2]);
  assert.equal(destination(60,120,4),2);
});

for(const steps of [2,4]){
  test('a scroll jump visits each of '+steps+' cells in both directions',()=>{
    const walk=new Walk();
    for(const target of [steps,0]){
      walk.target=target;
      for(let i=0;i<steps;i++){
        const origin=walk.cell;
        const delta=Math.sign(target-origin);
        walk.advance(100,200);
        assert.equal(walk.cell,origin);
        assert.equal(walk.position,origin+delta*.5);
        walk.advance(100,200);
        assert.equal(walk.position,origin+delta);
        assert.equal(walk.direction,0);
      }
      assert.equal(walk.cell,target);
    }
  });
}

test('reversing during a step finishes the current landing before turning',()=>{
  const walk=new Walk();
  walk.target=2;
  walk.advance(50,200);
  walk.target=0;
  walk.advance(150,200);
  assert.equal(walk.cell,1);
  walk.advance(200,200);
  assert.equal(walk.position,0);
});

test('reduced motion skips in-between frames without skipping cells',()=>{
  const walk=new Walk();
  walk.target=4;
  walk.advance(Infinity,165);
  assert.equal(walk.position,1);
  assert.equal(walk.progress,0);
});
