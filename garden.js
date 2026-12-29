import { populate } from './scene.js';
import { draw } from './captain.js';
const world = document.querySelector('.world');
populate(world, { x: 6, y: 8, rows: [
        '..ggggg..',
        '.gggsggg.',
        'gggsssggg',
        '.gggsggg.',
        '..ggsgg..'
    ] }, {
    westPalm: ['palm', 8, 7], eastPalm: ['palm', 18, 7],
    patch: ['garden', 12, 7], hedge: ['shrub', 16, 9],
    west: ['flowers', 7, 11], east: ['blooms', 21, 11],
    left: ['shrub', 9, 14], right: ['shrub', 19, 14],
    lilies: ['blooms', 11, 15], roses: ['flowers', 17, 15],
    cat: ['cat', 16, 15], shell: ['shell', 13, 16],
    pool: ['reef', 6, 15], coral: ['coral', 21, 15]
});
draw(0, false, 0, 0, 0);
const message = document.querySelector('p');
const watered = new Set();
for (const [x, y, plant] of [[-4, 0, 'flowers'], [0, -2, 'blooms'], [4, 0, 'shrub']]) {
    const bed = document.createElement('button');
    bed.style.left = x + 'em';
    bed.style.top = y + 'em';
    const image = new Image();
    image.alt = '';
    bed.append(image);
    function update() {
        const grown = watered.has(plant);
        image.src = 'art/cells/' + (grown ? plant : 'tuft') + '.png';
        bed.setAttribute('aria-pressed', String(grown));
        bed.setAttribute('aria-label', (grown ? 'Replant ' : 'Water ') + plant);
    }
    bed.onclick = () => {
        if (watered.has(plant))
            watered.delete(plant);
        else
            watered.add(plant);
        update();
        message.textContent = watered.size === 3 ? 'All grown! Tap a plant to start it over.' :
            watered.size + ' / 3 watered · Tap a sprout to help it grow.';
    };
    update();
    world.append(bed);
}
// Keep trackpad swipes inside the game, as on the main island.
window.addEventListener('wheel', e => {
    if (!e.ctrlKey && Math.abs(e.deltaX) > Math.abs(e.deltaY))
        e.preventDefault();
}, { passive: false });
