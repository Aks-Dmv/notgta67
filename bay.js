import { Camera } from './camera.js';
import { Gait } from './gait.js';
import { buildScene } from './scene.js';
import { tune } from './studio.js';
import { draw } from './captain.js';
import { start, finish } from './layout.js';
import { Walk, destination } from './walk.js';
import { Crossing } from './path.js';
buildScene();
const main = document.querySelector('main');
const camera = new Camera(main);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const count = finish - start;
const walk = new Walk(count);
const maxStride = new URLSearchParams(location.search).get('stride') === '1.33' ? 4 / 3 : undefined;
const gait = new Gait(maxStride);
const gate = document.querySelector('#gate');
const captain = document.querySelector('#captain');
const hint = document.querySelector('#directions');
const across = new Crossing();
// Walk predicts a landing from the raw flick. Follow its continuous route
// with critically damped motion so an impulse cannot jump the painted speed.
class Travel {
    position = 0;
    velocity = 0;
    follow(goal, dt) {
        const rate = 19;
        const gap = this.position - goal;
        const impulse = (this.velocity + rate * gap) * dt;
        const decay = Math.exp(-rate * dt);
        this.position = goal + (gap + impulse) * decay;
        this.velocity = (this.velocity - rate * impulse) * decay;
        if (reduced.matches || (Math.abs(this.position - goal) < .001 && Math.abs(this.velocity) < .015)) {
            this.position = goal;
            this.velocity = 0;
        }
    }
}
const east = new Travel(), south = new Travel();
let side = 0, previousX = 0, previousY = 0, stride = 0;
let landing = 0, foot = 0;
function atSouthEnd() { return south.position === count && !walk.moving; }
let frame = 0, last = 0, back = false;
function render(seconds = 0) {
    main.dataset.step = String(Math.round(south.position));
    const x = east.position;
    const speed = Math.abs(south.velocity) + Math.abs(east.velocity);
    const { step, bob, arm, settle } = gait.advance(seconds, speed, south.position + x, walk.target + across.target);
    camera.follow(x, south.position);
    const ready = atSouthEnd() && x === -3 && !across.moving;
    gate.setAttribute('aria-disabled', String(!ready));
    gate.querySelector('span').textContent = ready ? 'ENTER' : 'GARDEN';
    if (ready)
        hint.hidden = true;
    // Walk.direction is already zero on a one-frame landing. Use the actual
    // displayed displacement, after collisions, even on the final frame.
    const dx = x - previousX, dy = south.position - previousY;
    previousX = x;
    previousY = south.position;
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
    const walking = dx !== 0 && east.velocity !== 0;
    draw(step, back, bob, arm, settle, side, walking ? stride : 0);
    if (!walking)
        stride = 0;
}
// A narrower stretch may require a sideways correction before going north.
// Keep the current column when the path widens. Never slide diagonally.
let turnColumn = 0;
function clearColumn() {
    let column = across.position(south.position);
    for (let row = Math.floor(Math.min(south.position, walk.target)); row <= Math.ceil(Math.max(south.position, walk.target)); row++) {
        const clipped = across.position(row);
        if (Math.abs(clipped) < Math.abs(column))
            column = clipped;
    }
    return column;
}
function tick(now) {
    const before = Math.round(south.position);
    const ms = reduced.matches ? Infinity : now - last;
    const seconds = Math.min(40, Math.max(0, now - last)) / 1000;
    last = now;
    // Finish the active axis before taking a buffered turn.
    if (!walk.moving && !south.velocity) {
        across.advance(ms, walk.cell);
        east.follow(across.position(walk.position), seconds);
    }
    else if (turnColumn !== east.position || east.velocity) {
        east.follow(turnColumn, seconds);
    }
    else {
        walk.advance(ms);
        south.follow(walk.position, seconds);
    }
    const row = Math.round(south.position);
    if (before !== row)
        tune(start + row);
    render(seconds);
    frame = walk.moving || across.moving || east.velocity || south.velocity ? requestAnimationFrame(tick) : 0;
}
function scroll() {
    // Safari's layout viewport can stay short when its toolbar retracts.
    const range = document.documentElement.scrollHeight - window.innerHeight;
    if (range <= 0)
        return;
    hint.hidden = true;
    walk.scrollTo(destination(window.scrollY, range, count));
    turnColumn = clearColumn();
    if (!across.moving)
        across.steer(0, walk.target);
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
