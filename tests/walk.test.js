import test from 'node:test';
import assert from 'node:assert/strict';
import {Walk,destination} from '../walk.js';
import {start,finish} from '../layout.js';

test('partial scroll selects whole cells and clamps overscroll',()=>{
  assert.deepEqual([-5,0,20,60,100,130].map(y=>destination(y,120,finish-start)),[0,0,1,2,3,4]);
});

function run(walk,ms){
  const cells=[];
  for(let i=0;i<300 && (walk.direction||walk.cell!==walk.target);i++){
    const prev=walk.cell;
    walk.advance(ms);
    assert.ok(walk.progress<1);
    if(prev!==walk.cell)cells.push(walk.cell);
  }
  assert.equal(walk.position,walk.target);
  assert.equal(walk.velocity,0);
  return cells;
}

test('momentum carries through intermediate cells, then eases into the exact landing',()=>{
  const walk=new Walk();
  walk.target=4;
  walk.advance(16);
  const initial=walk.velocity;
  while(walk.cell===0)walk.advance(16);
  assert.ok(walk.velocity>initial);
  const cruising=walk.velocity;
  walk.advance(16);
  assert.ok(walk.velocity>=cruising*.95);
  while(walk.position<3.95)walk.advance(16);
  assert.ok(walk.velocity<cruising*.25 && walk.position<4);
  assert.deepEqual(run(walk,16),[4]);
});

for(const ms of [8,16,33,Infinity]){
  test('visits all cells in either direction at frame interval '+ms,()=>{
    const walk=new Walk();
    walk.target=4;
    assert.deepEqual(run(walk,ms),[1,2,3,4]);
    walk.target=0;
    assert.deepEqual(run(walk,ms),[3,2,1,0]);
  });
}

test('reversing mid-step lands before turning',()=>{
  const walk=new Walk();
  walk.target=4;
  walk.advance(35);
  walk.target=0;
  assert.deepEqual(run(walk,16),[1,0]);
});
