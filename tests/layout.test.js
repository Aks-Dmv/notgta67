import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bay, intro, frames, tile, columns, start, finish, inRange } from '../layout.js';

test('atlas rectangles fit their transparent PNGs', () => {
  for (const [frame, [sheet,x,y,w,h]] of Object.entries(frames)) {
    const png = readFileSync(new URL('../art/'+sheet+'.png', import.meta.url));
    assert.equal(png[25],6, sheet+' must have alpha');
    assert.ok(x>=0 && y>=0 && w>0 && h>0 && x+w<=png.readUInt32BE(16) &&
      y+h<=png.readUInt32BE(20),frame);
  }
});

test('every sprite has a unique anchor and stays inside its island', () => {
  const ids = new Set();
  for (const [scene,rows] of [[bay,columns],[intro,5]]) {
    for (const [id,[frame,x,y,width]] of Object.entries(scene)) {
      assert.ok(!ids.has(id),id);
      ids.add(id);
      const [,,,w,h] = frames[frame];
      assert.ok(x-width/2>=0 && x+width/2<=columns && y<=rows && y-width*h/w>=0,id);
    }
  }
});

test('Open Freq tunes once per approach, with a buffer for reversals', () => {
  assert.equal(inRange(start,false),false);
  assert.equal(inRange(finish,false),true);
  assert.equal(inRange(7,true),true);
  assert.equal(inRange(7,false),false);
  assert.equal(inRange(start,true),false);
});

test('the gull can move without repainting its barrel or the ground', async t => {
  const layers = new Map();
  const make = () => ({
    style:{setProperty(){}}, dataset:{}, calls:[], setAttribute(){},
    decode:async()=>{}, getContext(){return {drawImage:(...args)=>this.calls.push(args)}},
    querySelector(){return this.base??=make()}, append(c){layers.set(c.dataset.sprite,c)}
  });
  const nodes = new Map();
  globalThis.document={createElement:make,querySelector(selector){
    if(!nodes.has(selector))nodes.set(selector,make());
    return nodes.get(selector);
  }};
  t.after(()=>{delete globalThis.document});
  const {buildScene}=await import('../scene.js');
  const island=buildScene();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(island.base.width,columns*tile);
  assert.equal(island.base.calls.length,columns*columns);
  const barrel=layers.get('barrel'), gull=layers.get('gull');
  assert.equal(gull.calls.length,1);
  assert.notEqual(gull,barrel);
  const before=barrel.style.left;
  gull.style.left='25%';
  assert.equal(barrel.style.left,before);
  assert.equal(barrel.calls.length,1);
  assert.equal(island.base.calls.length,columns*columns);
});
