import test from 'node:test';
import assert from 'node:assert/strict';
import {Walk,destination} from '../walk.js';
import {start,finish} from '../layout.js';

test('partial scroll preserves fractional cells and clamps overscroll',()=>{
  assert.deepEqual([-5,0,10,20,60,100,130].map(y=>destination(y,120,finish-start)),[0,0,.5,1,3,5,6]);
});

function run(walk,ms){
  const cells=[];
  for(let i=0;i<300 && walk.moving;i++){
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
  const walk=new Walk(4);
  walk.scrollTo(4);
  while(walk.position<.99)walk.advance(1);
  const cruising=walk.velocity;
  while(walk.cell===0)walk.advance(1);
  assert.ok(Math.abs(walk.velocity-cruising)<cruising*.01);
  while(walk.position<3.95)walk.advance(16);
  assert.ok(walk.velocity<cruising*.25 && walk.position<4);
  assert.deepEqual(run(walk,16),[4]);
});

for(const ms of [8,16,33,Infinity]){
  test('visits all cells in either direction at frame interval '+ms,()=>{
    const walk=new Walk(4);
    walk.scrollTo(4);
    assert.deepEqual(run(walk,ms),[1,2,3,4]);
    walk.scrollTo(0);
    assert.deepEqual(run(walk,ms),[3,2,1,0]);
  });
}

test('reversing mid-step brakes before turning',()=>{
  const walk=new Walk(4);
  walk.scrollTo(4);
  walk.advance(35);
  walk.scrollTo(0);
  assert.deepEqual(run(walk,16),[]);
});

test('small scrolls immediately build momentum before a whole step',()=>{
  const walk=new Walk(4);
  walk.scrollTo(.2);
  assert.ok(walk.velocity>0);
  walk.advance(16);
  assert.ok(walk.position>0 && walk.cell===0);
  const speed=walk.velocity;
  walk.scrollTo(.4);
  assert.ok(walk.velocity>speed);
  walk.scrollTo(1);
  const positions=[];
  for(let i=0;i<60;i++){
    walk.advance(16);
    positions.push(walk.position);
    assert.ok(walk.velocity>=0 && walk.position<=1);
  }
  assert.ok(positions[20]<positions[30] && positions[30]<1);
  assert.equal(walk.position,1);
});

test('a release coasts the same distance at different refresh rates',()=>{
  const sample=ms=>{
    const walk=new Walk(4);
    walk.scrollTo(1);
    for(let t=0;t<160;t+=ms)walk.advance(ms);
    return walk.position;
  };
  assert.ok(Math.abs(sample(8)-sample(16))<1e-10);
});

test('an immediate counter-flick stays inside the route',()=>{
  const walk=new Walk(4);
  for(const target of [4,0,4,0]){
    walk.scrollTo(target);
    for(let i=0;i<6;i++){
      walk.advance(8);
      assert.ok(walk.position>=0 && walk.position<=4);
    }
  }
  run(walk,16);
});

test('stronger flicks keep gaining speed across the four-cell path',()=>{
  const speeds=[2,3,4].map(distance=>{
    const walk=new Walk(4);
    walk.scrollTo(distance);
    walk.advance(16);
    return walk.velocity;
  });
  assert.ok(speeds[0]<speeds[1] && speeds[1]<speeds[2]);
});

test('the same scroll distance can land farther with a fast release',()=>{
  for(const start of [0,4]){
    for(const frames of [1,60]){
      const walk=new Walk(4);
      walk.scrollTo(start);
      run(walk,Infinity);
      const sign=start===0?1:-1;
      for(let i=1;i<=frames;i++){
        walk.scrollTo(start+sign*1.35*i/frames);
        walk.advance(16);
      }
      const landing=start+sign*(frames===1?2:1);
      assert.equal(walk.target,landing);
      run(walk,16);
      assert.equal(walk.cell,landing);
    }
  }
});

test('a fading scroll tail cannot pull a forward landing backward',()=>{
  const walk=new Walk(4);
  walk.scrollTo(1.35);
  run(walk,16);
  walk.scrollTo(1.36);
  walk.advance(16);
  assert.ok(walk.position>=2);
  run(walk,16);
  assert.equal(walk.cell,2);
});

test('a full flick holds speed past halfway and brakes once near the landing',()=>{
  const walk=new Walk(4);
  walk.scrollTo(4);
  const launch=walk.velocity;
  for(let i=0;i<150 && walk.moving;i++){
    const speed=walk.velocity;
    walk.advance(8);
    assert.ok(walk.velocity>=0 && walk.velocity<=speed);
    if(walk.position<=2.5)assert.ok(walk.velocity>launch*.9);
    if(walk.position>=3.9)assert.ok(walk.velocity<launch*.2);
  }
  assert.equal(walk.position,4);
});

test('fractional flicks do not change aim or bounce on release',()=>{
  const walk=new Walk(4);
  walk.scrollTo(1.1);
  const landing=walk.target;
  for(let i=0;i<120 && walk.moving;i++){
    walk.advance(10);
    assert.equal(walk.target,landing);
    assert.ok(walk.position<=landing && walk.velocity>=0);
  }
  assert.equal(walk.position,landing);
});
