import {mask,paintTerrain} from '../terrain.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bay,intro,north,south,playerColumn,cell,tile,tileSpan,ground,footprints,start,finish,inRange} from '../layout.js';

function size(name){
  const png=readFileSync(new URL('../art/cells/'+name+'.png',import.meta.url));
  return [png.readUInt32BE(16),png.readUInt32BE(20)];
}
test('sprites have whole cell footprints and six Captain poses',()=>{
  assert.equal(cell,64);
  assert.equal(tileSpan,2);
  assert.equal(tile,128);
  for(const [name,span] of Object.entries(footprints)){
    const cells=name==='captain'?[6,4]:span[0]===1?[2,2]:span;
    assert.deepEqual(size(name),cells.map(n=>n*cell),name);
  }
  for(const actor of ['captain','dj','cat','pig'])assert.deepEqual(footprints[actor],[1,1]);
});

test('both atlases support every combination of land corners',()=>{
  for(const name of ['shore','grass'])assert.deepEqual(size(name),[4*tile,4*tile]);
  for(const map of [north,south])for(const row of map.rows)assert.match(row,/^[.sg]+$/);
  for(let id=0;id<16;id++){
    const corners=[1,2,4,8].map(bit=>id&bit?'g':'.');
    const rows=[corners.slice(0,2).join(''),corners.slice(2).join('')];
    assert.equal(mask(rows,0,0,'grass'),id);
    assert.equal(mask(rows,0,0,'shore'),id);
  }
  assert.equal(mask(['ss','ss'],0,0,'grass'),0);
});

test('adding one 2x2 sand tile expands the coast without repainting grass',()=>{
  function render(rows){
    const draws={shore:[],grass:[]};
    const ctx={canvas:{},drawImage(name,...args){draws[name].push(args)}};
    paintTerrain(ctx,{...south,rows},{shore:'shore',grass:'grass'});
    return {...draws,...ctx.canvas};
  }
  const before=render(south.rows);
  const rows=[...south.rows];
  const width=Math.max(...rows.map(row=>row.length));
  const longest=rows.findIndex(row=>row.length===width);
  rows[longest]+='s';
  const after=render(rows);
  assert.equal(after.width,before.width+tile);
  assert.equal(after.height,before.height);
  assert.deepEqual(after.grass,before.grass);
  assert.notDeepEqual(after.shore,before.shore);
  assert.deepEqual(render(['.']).shore,[]);
  assert.equal(render(['s']).shore.length,4);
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
  for(let y=start;y<=finish;y++)assert.equal(ground(south,playerColumn,y),'s');
  assert.equal(bay.dj[1],playerColumn);
  assert.equal(bay.dj[2],finish+2);
});

test('radio has a buffer for reversals',()=>{
  assert.equal(inRange(start,true),false);
  assert.equal(inRange(start+1,true),true);
  assert.equal(inRange(start+1,false),false);
  assert.equal(inRange(finish,false),true);
});

test('one terrain tile covers exactly four cells, even with an odd origin',()=>{
  const map={x:-1,y:5,rows:['gs']};
  for(const y of [5,6]){
    assert.deepEqual([-2,-1,0,1,2,3].map(x=>ground(map,x,y)),['.','g','g','s','s','.']);
  }
  assert.equal(ground(map,0,7),'.');
});
