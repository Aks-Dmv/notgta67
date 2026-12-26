import { paint } from './art.js';
import { bay, columns, finish, footprint, intro, start, tile } from './layout.js';
import type { Scene, Sprite } from './layout.js';

const sheets = new Map<string, Promise<HTMLImageElement>>();
function sheet(name: string) {
  let loading = sheets.get(name);
  if (!loading) {
    const image = document.createElement('img');
    image.src = 'art/' + name + '.png';
    loading = image.decode().then(() => image);
    sheets.set(name, loading);
  }
  return loading;
}

// Store ground separately from every actor. One draw per island, only at load time.
async function terrain(canvas: HTMLCanvasElement, name: string, rows: number) {
  const image = await sheet(name);
  canvas.width = columns * tile;
  canvas.height = rows * tile;
  canvas.getContext('2d')!.drawImage(image,0,0,canvas.width,canvas.height);
}

function place(element: HTMLElement, [frame,x,y]: Sprite, rows: number) {
  const [width,height]=footprint(frame);
  element.style.height=height / rows * 100 + "%";
  element.style.left = x / columns * 100 + '%';
  element.style.top = y / rows * 100 + '%';
  element.style.width = width / columns * 100 + '%';
}

function populate(root: HTMLElement, layout: Scene, rows: number) {
  for (const [id, sprite] of Object.entries(layout)) {
    const layer = document.createElement('canvas');
    layer.dataset.sprite = id;
    layer.className = 'sprite';
    layer.setAttribute('aria-hidden','true');
    place(layer, sprite, rows);
    root.append(layer);
    const [w,h]=footprint(sprite[0]);
    layer.width=w*tile;
    layer.height=h*tile;
    paint(layer.getContext('2d')!,sprite[0]);
  }
}

export function buildScene() {
  const header = document.querySelector('header')!;
  const island = document.querySelector<HTMLElement>('.island')!;
  const main = document.querySelector('main')!;
  main.style.setProperty('--start', String(start+.5));
  main.style.setProperty('--steps', String(finish-start));
  main.style.setProperty('--columns', String(columns));
  void terrain(header.querySelector('canvas')!, 'sand', 3);
  void terrain(island.querySelector('canvas')!, 'land', columns);
  populate(header, intro, 3);
  populate(island, bay, columns);
  place(document.querySelector('#radio')!,bay.lights,columns);
  main.classList.toggle('grid',new URLSearchParams(location.search).has('grid'));
  window.addEventListener('keydown',e=>{
    if(e.key==='g'&&!e.repeat&&!e.metaKey&&!e.ctrlKey)main.classList.toggle('grid');
  });
  return island;
}
