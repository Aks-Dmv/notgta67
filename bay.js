import { buildScene } from './scene.js';
import { tune } from './studio.js';
import { captain, draw } from './captain.js';
import { start, finish, tile } from './layout.js';
import { Walk, destination } from './walk.js';
buildScene();
const main = document.querySelector('main');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
// Compare two walking scales without resampling the terrain or changing the route.
const unit = new URLSearchParams(location.search).get('cell') === '64' ? 64 : tile;
const divisions = tile / unit;
const count = (finish - start) * divisions;
const walk = new Walk();
main.style.setProperty('--step', 1 / divisions + 'em');
main.dataset.cell = String(unit);
let frame = 0, last = 0;
function render() {
    const offset = walk.position / divisions;
    main.style.setProperty('--travel', String(offset));
    main.dataset.step = String(walk.cell);
    const midStride = walk.progress > .15 && walk.progress < .85;
    draw(midStride ? (walk.cell % 2 ? -1 : 1) : 0, walk.direction < 0);
}
function tick(now) {
    const before = walk.cell;
    walk.advance(reduced.matches ? Infinity : Math.min(40, now - last), divisions === 1 ? 235 : 165);
    last = now;
    if (before !== walk.cell)
        tune(start + walk.cell / divisions);
    render();
    frame = walk.direction || walk.cell !== walk.target ? requestAnimationFrame(tick) : 0;
}
function scroll() {
    const range = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    if (range <= 0)
        return;
    walk.target = destination(window.scrollY, range, count);
    if (!frame && walk.cell !== walk.target) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
    }
}
captain.dataset.cell = String(unit);
render();
if (['#door', '#radio'].includes(location.hash))
    window.scrollTo(0, document.documentElement.scrollHeight);
window.addEventListener('scroll', scroll, { passive: true });
window.addEventListener('resize', scroll);
window.addEventListener('pageshow', scroll);
scroll();
