import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bay,intro,north,south,playerColumn,tile,footprints,start,finish,inRange} from '../layout.js';

function size(name){
  const png=readFileSync(new URL('../art/cells/'+name+'.png',import.meta.url));
  return [png.readUInt32BE(16),png.readUInt32BE(20)];
}
test('sprites have whole cell footprints and six Captain poses',()=>{
  assert.equal(tile,128);
  for(const [name,span] of Object.entries(footprints)){
    const cells=name==='captain'?[3,2]:span;
    assert.deepEqual(size(name),cells.map(n=>n*tile),name);
  }
  for(const actor of ['captain','dj','cat','pig'])assert.deepEqual(footprints[actor],[1,1]);
});

test('terrain reads valid atlas cells',()=>{
  for(const [name,x,y,w,h,sx=0,sy=0] of [...north,...south]){
    const [width,height]=size(name);
    assert.ok([x,y,w,h,sx,sy].every(Number.isInteger));
    assert.ok(sx>=0 && sy>=0 && w>0 && h>0);
    assert.ok((sx+w)*tile<=width && (sy+h)*tile<=height);
  }
});

test('whole cell anchors keep the path clear',()=>{
  const ids=new Set();
  for(const scene of [bay,intro]){
    for(const [id,[name,x,y]] of Object.entries(scene)){
      assert.ok(!ids.has(id),id);
      ids.add(id);
      const [w,h]=footprints[name];
      assert.ok([x,y,w,h].every(Number.isInteger),id);
      if(x<=playerColumn && x+w>playerColumn)assert.ok(y>finish || y+h<=start,id);
    }
  }
  assert.equal(bay.dj[1],playerColumn);
  assert.equal(bay.dj[2],finish+1);
});

test('radio has a buffer for reversals',()=>{
  assert.equal(inRange(start,true),false);
  assert.equal(inRange(start+1,true),true);
  assert.equal(inRange(start+1,false),false);
  assert.equal(inRange(finish,false),true);
});
