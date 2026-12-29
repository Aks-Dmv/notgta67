import { Gait } from './gait.js';
import { buildScene } from './scene.js';
import { tune } from './studio.js';
import { draw } from './captain.js';
import { start, finish } from './layout.js';
import { Walk, destination } from './walk.js';
import { Crossing } from './path.js';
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
const across = new Crossing();
let side = 0, previousX = 0, previousY = 0, stride = 0;
let landing = 0, foot = 0;
function atSouthEnd() { return walk.position === count && !walk.moving; }
let frame = 0, last = 0, back = false;
function render(seconds = 0) {
    main.style.setProperty('--travel', String(walk.position));
    main.dataset.step = String(walk.cell);
    const x = across.position(walk.position);
    const speed = Math.abs(walk.velocity) + Math.abs(across.velocity);
    const { step, bob, arm, settle } = gait.advance(seconds, speed, walk.position + x, walk.target + across.target);
    captain.style.translate = 'calc(var(--cell) * ' + x + ') 0';
    const ready = atSouthEnd() && x === -3 && !across.moving;
    gate.setAttribute('aria-disabled', String(!ready));
    gate.querySelector('span').textContent = ready ? 'ENTER' : 'GARDEN';
    if (ready)
        hint.hidden = true;
    // Walk.direction is already zero on a one-frame landing. Use the actual
    // displayed displacement, after collisions, even on the final frame.
    const dx = x - previousX, dy = walk.position - previousY;
    previousX = x;
    previousY = walk.position;
    if (dy) {
        back = dy < 0;
        side = 0;
    }
    if (dx) {
        side = Math.sign(dx);
        // A return trip keeps advancing the cycle instead of replaying it backwards.
        stride += Math.abs(dx);
    }
    // With reduced motion the whole step lands in one frame. Show a single
    // alternating boot pose without introducing any camera motion or easing.
    if (dx || dy)
        window.clearTimeout(landing);
    if (dx && reduced.matches) {
        foot = 1 - foot;
        draw(0, false, 0, 0, 0, side, foot + .5);
        landing = window.setTimeout(() => draw(0, false, 0, 0, 0, side, 0), 110);
        stride = 0;
        return;
    }
    const walking = dx !== 0 && across.moving;
    draw(step, back, bob, arm, settle, side, walking ? stride : 0);
    if (!walking)
        stride = 0;
}
function tick(now) {
    const before = walk.cell;
    walk.advance(reduced.matches ? Infinity : now - last);
    across.advance(reduced.matches ? Infinity : now - last, walk.target);
    const seconds = Math.min(40, Math.max(0, now - last)) / 1000;
    last = now;
    if (before !== walk.cell)
        tune(start + walk.cell);
    render(seconds);
    frame = walk.moving || across.moving ? requestAnimationFrame(tick) : 0;
}
function scroll() {
    // Safari's layout viewport can stay short when its toolbar retracts.
    const range = document.documentElement.scrollHeight - window.innerHeight;
    if (range <= 0)
        return;
    hint.hidden = true;
    walk.scrollTo(destination(window.scrollY, range, count));
    animate();
}
function animate() {
    if (!frame && (walk.moving || across.moving)) {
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
    across.steer(-delta, walk.target);
    hint.hidden = true;
    animate();
}
window.addEventListener('keydown', e => {
    if (e.metaKey || e.altKey || e.ctrlKey)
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
}, { passive: false });
let suppressTap = false;
let drag;
main.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0)
        return;
    suppressTap = false;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, locked: false };
});
main.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId)
        return;
    // Drag the ground. A rightward finger motion travels west.
    const distance = e.clientX - drag.x;
    if (!drag.locked) {
        if (Math.abs(distance) < 6)
            return;
        if (Math.abs(e.clientY - drag.y) > Math.abs(distance)) {
            drag = undefined;
            return;
        }
        main.setPointerCapture(e.pointerId);
        drag.locked = true;
        suppressTap = true;
    }
    drag.x = e.clientX;
    move(distance / Math.max(35, captain.clientWidth / 1.2));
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
// Some touch browsers synthesize a click after the drag ends.
main.addEventListener('click', e => {
    if (suppressTap && e.detail > 0) {
        e.preventDefault();
        e.stopPropagation();
        suppressTap = false;
    }
}, true);
gate.onclick = () => {
    if (gate.getAttribute('aria-disabled') === 'false') {
        location.assign('garden.html');
        return;
    }
    const text = atSouthEnd() ? 'Swipe right or press ←' : 'Walk down to the barrier';
    hint.dataset.text = text;
    hint.setAttribute('aria-label', text);
    hint.hidden = false;
};
