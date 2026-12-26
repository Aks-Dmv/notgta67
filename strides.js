import { Walk } from './walk.js';
import { Gait } from './gait.js';
import { captain, draw } from './captain.js';
const views = Array.from(document.querySelectorAll('section canvas'), (el, i) => ({
    ctx: el.getContext('2d'), gait: new Gait(i ? 1.5 : 4 / 3)
}));
const speed = document.querySelector('button#speed');
const play = document.querySelector('button#play');
let slow = false, paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
let walk = new Walk(4), frame = 0, last = 0, elapsed = 0;
speed.onclick = () => {
    slow = !slow;
    speed.textContent = slow ? 'Normal speed' : 'Quarter speed';
};
function replay(now) {
    elapsed += Math.min(100, now - last) * (slow ? .25 : 1);
    last = now;
    while (elapsed >= 1000 / 60) {
        elapsed -= 1000 / 60;
        if (frame === 0) {
            walk = new Walk(4);
            walk.scrollTo(4);
        }
        walk.advance(1000 / 60);
        for (const { ctx, gait } of views) {
            const { step, bob, arm, settle } = gait.advance(1 / 60, Math.abs(walk.velocity), walk.position, walk.target);
            draw(step, false, bob, arm, settle);
            ctx.clearRect(0, 0, 300, 300);
            ctx.canvas.style.backgroundPositionY = -walk.position * 120 + 'px';
            ctx.drawImage(captain, 54, 6, 192, 288);
        }
        frame = (frame + 1) % 78;
    }
    if (!paused)
        requestAnimationFrame(replay);
}
play.onclick = () => {
    paused = !paused;
    play.textContent = paused ? 'Play' : 'Pause';
    if (!paused) {
        last = performance.now();
        requestAnimationFrame(replay);
    }
};
window.addEventListener('load', () => {
    play.textContent = paused ? 'Play' : 'Pause';
    last = performance.now();
    elapsed = 1000 / 60;
    replay(last);
});
