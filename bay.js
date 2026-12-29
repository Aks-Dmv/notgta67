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
const gate = document.querySelector('#gate');
const captain = document.querySelector('#captain');
const hint = document.querySelector('#directions');
const west = new Walk(3);
let aim = 0, side = 0;
function atDJ() { return walk.position === count && !walk.moving; }
function approaching() { return walk.target === count; }
function onPath() { return west.position > 0 || west.moving; }
let frame = 0, last = 0, back = false;
function render(seconds = 0) {
    main.style.setProperty('--travel', String(walk.position));
    main.dataset.step = String(walk.cell);
    const speed = Math.abs(walk.velocity) + Math.abs(west.velocity);
    const { step, bob, arm, settle } = gait.advance(seconds, speed, walk.position + west.position, walk.target + west.target);
    captain.style.translate = 'calc(-1 * var(--cell) * ' + west.position + ') 0';
    const ready = atDJ() && west.position === 3 && !west.moving;
    gate.setAttribute('aria-disabled', String(!ready));
    gate.querySelector('span').textContent = ready ? 'ENTER' : 'GARDEN';
    if (ready)
        hint.hidden = true;
    if (onPath())
        back = false;
    if (walk.direction)
        back = walk.direction < 0;
    if (walk.moving)
        side = 0;
    if (west.direction)
        side = -west.direction;
    draw(step, back, bob, arm, settle, side, west.moving ? west.position : 0);
}
function tick(now) {
    const before = walk.cell;
    walk.advance(reduced.matches ? Infinity : now - last);
    if (atDJ())
        west.scrollTo(aim);
    west.advance(reduced.matches ? Infinity : now - last);
    const seconds = Math.min(40, Math.max(0, now - last)) / 1000;
    last = now;
    if (before !== walk.cell)
        tune(start + walk.cell);
    render(seconds);
    frame = walk.moving || west.moving ? requestAnimationFrame(tick) : 0;
}
function scroll() {
    // Safari's layout viewport can stay short when its toolbar retracts.
    const range = document.documentElement.scrollHeight - window.innerHeight;
    if (range <= 0)
        return;
    if (onPath()) {
        if (Math.abs(window.scrollY - range) > 1)
            window.scrollTo(0, range);
        return;
    }
    hint.hidden = true;
    walk.scrollTo(destination(window.scrollY, range, count));
    if (!approaching())
        aim = 0;
    animate();
}
function animate() {
    if (!frame && (walk.moving || west.moving)) {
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
function move(delta) {
    if (!approaching())
        return;
    const next = Math.max(0, Math.min(3, aim + delta));
    if (next === aim)
        return;
    side = next > aim ? -1 : 1;
    aim = next;
    hint.hidden = true;
    if (atDJ())
        west.scrollTo(aim);
    animate();
}
window.addEventListener('keydown', e => {
    if (e.metaKey || e.altKey || e.ctrlKey || !approaching())
        return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        move(e.key === 'ArrowLeft' ? 1 : -1);
    }
});
// Claim horizontal scroll before the browser can start a history gesture.
window.addEventListener('wheel', e => {
    if (e.ctrlKey)
        return;
    const x = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
    if (x && (e.shiftKey || Math.abs(x) > Math.abs(e.deltaY))) {
        e.preventDefault();
        move(-x / (e.deltaMode === 0 ? 48 : 3));
    }
    else if (onPath())
        e.preventDefault();
}, { passive: false });
let drag;
main.addEventListener('pointerdown', e => {
    if (!approaching() || !e.isPrimary || e.button !== 0)
        return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, locked: false };
});
main.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId)
        return;
    const distance = drag.x - e.clientX;
    if (!drag.locked) {
        if (Math.abs(distance) < 6)
            return;
        if (Math.abs(e.clientY - drag.y) > Math.abs(distance)) {
            drag = undefined;
            return;
        }
        main.setPointerCapture(e.pointerId);
        drag.locked = true;
    }
    drag.x = e.clientX;
    move(distance / Math.max(24, captain.clientWidth / 1.2));
});
function endDrag(e) {
    if (drag?.id === e.pointerId)
        drag = undefined;
}
window.addEventListener('pointerup', endDrag);
window.addEventListener('pointercancel', endDrag);
// Touch implicitly captures the original target. When main takes over,
// the DJ button's lostpointercapture bubbles up during the same swipe.
main.addEventListener('lostpointercapture', e => {
    if (e.target === main)
        endDrag(e);
});
gate.onclick = () => {
    if (gate.getAttribute('aria-disabled') === 'false') {
        location.assign('garden.html');
        return;
    }
    const text = atDJ() ? '← Swipe, drag or press ←' : 'Scroll down to the DJ first';
    hint.dataset.text = text;
    hint.setAttribute('aria-label', text);
    hint.hidden = false;
};
