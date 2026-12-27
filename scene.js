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
async function terrain(root, map) {
    const layer = document.createElement('canvas');
    layer.className = 'terrain';
    root.append(layer);
    const [shore, grass] = await Promise.all([sheet('shore'), sheet('grass')]);
    paintTerrain(layer.getContext('2d'), map, { shore, grass });
    if (map === south)
        trail(layer.getContext("2d"), shore);
    place(layer, map.x - tileSpan, map.y - tileSpan, layer.width / cell, layer.height / cell);
}
export function populate(root, map, objects) {
    if (map === south || map === north) {
        const layer = document.createElement('canvas');
        layer.className = 'terrain';
        layer.width = 30 * cell;
        layer.height = (map === south ? 16 : 6) * cell;
        place(layer, .5, map.y + .5, 30, layer.height / cell);
        root.append(layer);
        const ctx = layer.getContext('2d');
        void sheet(map === south ? 'bay' : 'sandbar').then(image => {
            ctx.drawImage(image, 0, 0);
            if (map === south)
                trail(ctx, image);
        });
    }
    else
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
        if (map === south || map === north)
            sprite.style.translate = name === 'dj' ? '0 .5em' : '.5em .5em';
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
    place(document.querySelector('header'), 8, 4.55, 14, 4);
    place(document.querySelector('#radio'), bay.decks[1] + .5, bay.decks[2] + .5, ...footprints.decks);
    main.classList.toggle('grid', new URLSearchParams(location.search).has('grid'));
    window.addEventListener('keydown', e => {
        if (e.key === 'g' && !e.repeat && !e.metaKey && !e.ctrlKey)
            main.classList.toggle('grid');
    });
}
// Sample the beach directly below the fork to preserve the original palette.
function trail(ctx, beach) {
    for (let i = 0; i < 68; i++) {
        const x = 11 * cell + i * 4;
        const edge = Math.round(Math.sin(i * .43) * 3 + Math.cos(i * 1.7) * 2);
        const height = 52 + edge + Math.round(Math.sin(i * .25) * 4);
        ctx.drawImage(beach, x + 80, 730, 4, height, x, 9 * cell + edge - 26, 4, height);
    }
}
