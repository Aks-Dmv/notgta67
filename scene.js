import { bay, finish, footprints, intro, north, playerColumn, south, start, tile } from './layout.js';
const main = document.querySelector('main');
function place(el, x, y, w, h) {
    el.style.left = (x - playerColumn - .5) + 'em';
    el.style.top = (y - start - .5) + 'em';
    el.style.width = w + 'em';
    el.style.height = h + 'em';
}
const sources = new Map();
function sheet(name) {
    let ready = sources.get(name);
    if (!ready) {
        const image = new Image();
        image.src = 'art/cells/' + name + '.png';
        ready = image.decode().then(() => image);
        sources.set(name, ready);
    }
    return ready;
}
// Batch adjacent ground cells into one canvas. Actors never touch this layer.
async function terrain(root, [name, x, y, w, h, sx = 0, sy = 0]) {
    const layer = document.createElement('canvas');
    layer.className = 'terrain';
    layer.width = w * tile;
    layer.height = h * tile;
    place(layer, x, y, w, h);
    root.append(layer);
    const source = await sheet(name);
    const ctx = layer.getContext('2d');
    for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
            ctx.drawImage(source, (sx + i) * tile, (sy + j) * tile, tile, tile, i * tile, j * tile, tile, tile);
        }
}
function populate(root, patches, objects) {
    for (const patch of patches)
        void terrain(root, patch);
    for (const [id, [name, x, y]] of Object.entries(objects)) {
        const sprite = document.createElement('div');
        sprite.dataset.sprite = id;
        sprite.className = 'sprite';
        sprite.style.backgroundImage = 'url("art/cells/' + name + '.png")';
        const [w, h] = footprints[name];
        place(sprite, x, y, w, h);
        root.append(sprite);
    }
}
export function buildScene() {
    const island = document.querySelector('.island');
    const horizon = document.querySelector('.north');
    main.style.setProperty('--steps', String(finish - start));
    populate(horizon, north, intro);
    populate(island, south, bay);
    place(document.querySelector('header'), 4, 2, 7, 2);
    place(document.querySelector('#radio'), bay.decks[1], bay.decks[2], ...footprints.decks);
    main.classList.toggle('grid', new URLSearchParams(location.search).has('grid'));
    window.addEventListener('keydown', e => {
        if (e.key === 'g' && !e.repeat && !e.metaKey && !e.ctrlKey)
            main.classList.toggle('grid');
    });
}
