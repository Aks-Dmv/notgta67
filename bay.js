import { buildScene } from './scene.js';
import { tune } from './studio.js';
import { captain, draw } from './captain.js';
import { start, finish } from './layout.js';
buildScene();
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const world = document.querySelector('main');
let position = window.scrollY, frame = 0, last = 0, rest = 0;
// Keep native scrolling. Limit camera travel per frame so a wheel jump still shows steps.
function walk(now) {
    const target = window.scrollY;
    const delta = target - position;
    const back = delta < 0;
    const stride = captain.offsetHeight * .62;
    const elapsed = Math.min(32, now - last);
    const travel = reduced.matches ? Math.abs(delta) : stride * elapsed / 92;
    position += Math.sign(delta) * Math.min(Math.abs(delta), travel);
    last = now;
    world.style.setProperty('--catch-up', (target - position) + 'px');
    updateLocation();
    const phase = Math.floor(position * 2 / stride) % 4;
    draw(reduced.matches ? 0 : [1, 0, -1, 0][phase], back);
    if (Math.abs(target - position) > .01) {
        frame = window.requestAnimationFrame(walk);
    }
    else {
        frame = 0;
        rest = window.setTimeout(() => draw(0, back && position > 0), 110);
    }
}
function startWalk() {
    window.clearTimeout(rest);
    if (frame)
        return;
    last = window.performance.now() - 16;
    frame = window.requestAnimationFrame(walk);
}
draw(0, false);
if (['#door', '#radio'].includes(window.location.hash)) {
    window.scrollTo(0, document.documentElement.scrollHeight);
    position = window.scrollY;
}
window.addEventListener('scroll', startWalk, { passive: true });
function updateLocation() {
    const steps = position / captain.getBoundingClientRect().width;
    world.style.setProperty('--intro-rise', steps / (finish - start) * window.innerHeight * .4 + "px");
    tune(start + steps);
}
function syncView() {
    position = window.scrollY;
    updateLocation();
}
window.addEventListener('resize', syncView);
window.addEventListener('pageshow', syncView);
