import {tile} from './layout.js';
import type {Terrain} from './layout.js';

// Each atlas is a 4x4 set of reusable 128px cells. The four bits represent
// NW, NE, SW, SE. Bit 0 of the mask is the top-left map cell.
export function mask(rows:string[],x:number,y:number,material:'shore'|'grass'){
  function filled(i:number,j:number){
    const c=rows[j]?.[i];
    return Number(c==='g'||(material==='shore'&&c==='s'));
  }
  return filled(x,y)+2*filled(x+1,y)+4*filled(x,y+1)+8*filled(x+1,y+1);
}

// Four neighboring quarter tiles form each cell, keeping the center of the
// terrain aligned with the sprite grid. One empty border allows surf to spill.
export function paintTerrain(ctx:CanvasRenderingContext2D,map:Terrain,
  sheets:Record<'shore'|'grass',HTMLImageElement>){
  const {rows}=map;
  const width=Math.max(...rows.map(row=>row.length));
  ctx.canvas.width=(width+2)*tile;
  ctx.canvas.height=(rows.length+2)*tile;
  for(const material of ['shore','grass'] as const){
    for(let y=-1;y<rows.length;y++)for(let x=-1;x<width;x++){
      const id=mask(rows,x,y,material);
      if(!id)continue;
      ctx.drawImage(sheets[material],id%4*tile,(id>>2)*tile,tile,tile,
        (x+1.5)*tile,(y+1.5)*tile,tile,tile);
    }
  }
}
