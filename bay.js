import { buildScene } from './scene.js';
import { tune } from './studio.js';
import { draw } from './captain.js';
import { start, finish } from './layout.js';
import { Walk, destination } from './walk.js';
buildScene();
const main = document.querySelector('main');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const count = finish - start;
const walk = new Walk();
let frame = 0, last = 0;
function render() {
    main.style.setProperty('--travel', String(walk.position));
    main.dataset.step = String(walk.cell);
    const midStride = walk.progress > .15 && walk.progress < .85;
    draw(midStride ? (walk.cell % 2 ? -1 : 1) : 0, walk.direction < 0);
}
function tick(now) {
    const before = walk.cell;
    walk.advance(reduced.matches ? Infinity : now - last);
    last = now;
    if (before !== walk.cell)
        tune(start + walk.cell);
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
render();
if (['#door', '#radio'].includes(location.hash))
    window.scrollTo(0, document.documentElement.scrollHeight);
window.addEventListener('scroll', scroll, { passive: true });
window.addEventListener('resize', scroll);
window.addEventListener('pageshow', scroll);
scroll();
