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
let crossing = false;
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
    if (crossing)
        return;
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
const gate = document.querySelector('#gate');
const captain = document.querySelector('#captain');
gate.onclick = e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || reduced.matches)
        return;
    e.preventDefault();
    if (crossing)
        return;
    window.scrollTo(0, document.documentElement.scrollHeight);
    scroll();
    crossing = true;
    let departure = 0;
    function cross(now) {
        if (!walk.moving) {
            departure ||= now;
            const progress = Math.min(1, (now - departure) / 760);
            const phase = Math.sin(progress * 6 * Math.PI);
            captain.style.translate = 'calc(-3.15 * var(--cell) * ' + progress + ') 0';
            captain.style.transform = 'translate(-50%,-72%) scaleX(-1)';
            draw(Math.round(phase), false, Math.abs(phase) * 5, -Math.round(phase), 0);
            if (progress === 1) {
                main.classList.add('leaving');
                setTimeout(() => location.assign(gate.href), 250);
                return;
            }
        }
        requestAnimationFrame(cross);
    }
    requestAnimationFrame(cross);
};
window.addEventListener('pageshow', () => {
    crossing = false;
    main.classList.remove('leaving');
    captain.style.translate = captain.style.transform = '';
    render();
});
