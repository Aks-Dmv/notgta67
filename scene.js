import { bay, finish, footprints, intro, north, playerColumn, south, start, cell, tileSpan } from './layout.js';
import { paintTerrain } from './terrain.js';
const main = document.querySelector('main');
function place(el, x, y, w, h) {
    el.style.left = (x - playerColumn - .5) + 'em';
    el.style.top = (y - start - .5) + 'em';
    el.style.width = w + 'em';
    el.style.height = h + 'em';
}
function sheet(name) {
    const image = new Image();
    image.src = 'art/cells/' + name + '.png';
    return image.decode().then(() => image);
}
const materials = Promise.all([sheet('shore'), sheet('grass')]);
async function terrain(root, map) {
    const layer = document.createElement('canvas');
    layer.className = 'terrain';
    root.append(layer);
    const [shore, grass] = await materials;
    paintTerrain(layer.getContext('2d'), map, { shore, grass });
    if (map === south)
        trail(layer.getContext("2d"), shore);
    place(layer, map.x - tileSpan, map.y - tileSpan, layer.width / cell, layer.height / cell);
}
export function populate(root, map, objects) {
    void terrain(root, map);
    for (const [id, [name, x, y]] of Object.entries(objects)) {
        const sprite = document.createElement('div');
        sprite.dataset.sprite = id;
        sprite.className = 'sprite';
        if (name === 'pig') {
            const hat = document.createElement('img');
            hat.src = 'art/cells/santa.svg';
            hat.alt = '';
            sprite.append(document.createElement('span'), hat);
        }
        sprite.style.backgroundImage = 'url("art/cells/' + name + '.png")';
        const [w, h] = footprints[name];
        // Ground anchors are in cells. The 128px character art extends above the feet.
        if (name === 'pig' || name === 'dj')
            place(sprite, x, y - 1, 2, 2);
        else if (name === 'cat')
            place(sprite, x, y, 2, 2);
        else
            place(sprite, x, y, w, h);
        root.append(sprite);
    }
}
export function buildScene() {
    const island = document.querySelector('.island');
    const horizon = document.querySelector('.north');
    main.style.setProperty('--steps', String(finish - start));
    const sunset = new Image();
    sunset.src = 'art/cells/sunset.png';
    sunset.alt = '';
    sunset.className = 'sunset';
    horizon.append(sunset);
    populate(horizon, north, intro);
    populate(island, south, bay);
    place(document.querySelector('header'), 8, 4, 14, 4);
    place(document.querySelector('#radio'), bay.decks[1], bay.decks[2], ...footprints.decks);
    main.classList.toggle('grid', new URLSearchParams(location.search).has('grid'));
    window.addEventListener('keydown', e => {
        if (e.key === 'g' && !e.repeat && !e.metaKey && !e.ctrlKey)
            main.classList.toggle('grid');
    });
}
// A narrow spur of the same sand as the main path. Leave the grass grid intact.
function trail(ctx, shore) {
    const x = (playerColumn - south.x + tileSpan + .5) * cell;
    const y = (finish - south.y + tileSpan + .83) * cell;
    ctx.save();
    ctx.translate(x, y);
    for (let i = 0; i < 64; i++) {
        const edge = Math.round(Math.sin(i * .43) * 3 + Math.cos(i * 1.7) * 2);
        const height = 46 + edge + Math.round(Math.sin(i * .25) * 4);
        ctx.drawImage(shore, 384 + (i * 4) % 128, 400, 4, height, -256 + i * 4, edge - 19, 4, height);
    }
    ctx.restore();
}
