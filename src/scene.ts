import { bay, columns, finish, frames, intro, start, tile } from './layout.js';
import type { Frame, Scene, Sprite } from './layout.js';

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

// Store ground separately from every actor. One draw per tile, only at load time.
async function terrain(canvas: HTMLCanvasElement, name: string, rows: number) {
  const image = await sheet(name);
  canvas.width = columns * tile;
  canvas.height = rows * tile;
  const ctx = canvas.getContext('2d')!;
  const w = image.width / columns, h = image.height / rows;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      ctx.drawImage(image, x*w, y*h, w, h, x*tile, y*tile, tile, tile);
    }
  }
}

async function paint(canvas: HTMLCanvasElement, frame: Frame) {
  const [name, x, y, w, h] = frames[frame];
  const image = await sheet(name);
  canvas.width = w;
  canvas.height = h;
  canvas.getContext('2d')!.drawImage(image, x, y, w, h, 0, 0, w, h);
}

function place(element: HTMLElement, [,x,y,width]: Sprite, rows: number) {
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
    void paint(layer, sprite[0]);
  }
}

export function buildScene() {
  const header = document.querySelector('header')!;
  const island = document.querySelector<HTMLElement>('.island')!;
  const main = document.querySelector('main')!;
  main.style.setProperty('--start', String(start));
  main.style.setProperty('--steps', String(finish-start));
  main.style.setProperty('--columns', String(columns));
  void terrain(header.querySelector('canvas')!, 'sand', 5);
  void terrain(island.querySelector('canvas')!, 'land', columns);
  populate(header, intro, 5);
  populate(island, bay, columns);
  void paint(document.querySelector<HTMLCanvasElement>('.meme canvas')!, 'pig');
  const [ ,x,y,width] = bay.decks;
  place(document.querySelector('#radio')!, ['decks',x,y,width+2.2],columns);
  return island;
}
