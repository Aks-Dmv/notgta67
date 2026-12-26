import { Gait } from './gait.js';
import { buildScene } from './scene.js';
import { tune } from './studio.js';
import { draw } from './captain.js';
import { start, finish } from './layout.js';
import { Walk, destination } from './walk.js';
buildScene();
const main = document.querySelector('main');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const count = finish - start;
const walk = new Walk(count);
const maxStride = new URLSearchParams(location.search).get('stride') === '1.33' ? 4 / 3 : undefined;
const gait = new Gait(maxStride);
let frame = 0, last = 0, back = false;
function render(seconds = 0) {
    main.style.setProperty('--travel', String(walk.position));
    main.dataset.step = String(walk.cell);
    const { step, bob, arm, settle } = gait.advance(seconds, Math.abs(walk.velocity), walk.position, walk.target);
    if (walk.direction)
        back = walk.direction < 0;
    draw(step, back, bob, arm, settle);
}
function tick(now) {
    const before = walk.cell;
    walk.advance(reduced.matches ? Infinity : now - last);
    const seconds = Math.min(40, Math.max(0, now - last)) / 1000;
    last = now;
    if (before !== walk.cell)
        tune(start + walk.cell);
    render(seconds);
    frame = walk.moving ? requestAnimationFrame(tick) : 0;
}
function scroll() {
    const range = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    if (range <= 0)
        return;
    walk.scrollTo(destination(window.scrollY, range, count));
    if (!frame && walk.moving) {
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
