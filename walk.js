export function destination(scroll, range, count) {
    return Math.max(0, Math.min(1, scroll / range)) * count;
}
// Cell units and seconds. Tune launch, free coasting and braking separately.
const motion = { push: 3.4, friction: 2.38, braking: 15, coastWeight: .65 };
export class Walk {
    end;
    constructor(end = Infinity) {
        this.end = end;
    }
    target = 0;
    cell = 0;
    position = 0;
    velocity = 0;
    direction = 0;
    input = 0;
    cruise = 0;
    get moving() { return this.velocity !== 0 || this.position !== this.target; }
    get progress() { return Math.abs(this.position - this.cell); }
    scrollTo(value) {
        const delta = value - this.input;
        if (!delta)
            return;
        this.input = value;
        const speed = this.velocity + delta * motion.push;
        // Only the distance left on the route limits speed.
        const min = -motion.braking * this.position;
        const max = motion.braking * (this.end - this.position);
        this.velocity = Math.max(min, Math.min(max, speed));
        // Exponential drag would carry us v/friction more cells. Blend that
        // prediction with native scroll, allowing at most one adjacent landing.
        const coast = this.position + this.velocity / motion.friction;
        const bias = Math.max(-.45, Math.min(.45, (coast - value) * motion.coastWeight));
        // A fading scroll tail must not undo a landing already earned.
        const forward = delta > 0 ? Math.max : Math.min;
        const predicted = Math.round(Math.max(0, Math.min(this.end, value + forward(0, bias))));
        this.target = forward(this.target, predicted);
        const distance = Math.abs(this.target - this.position);
        // Blend the flick with a walking pace for slow, deliberate steps.
        this.cruise = Math.max(Math.min(2.8, distance * 5), Math.abs(this.velocity));
    }
    advance(ms) {
        const dt = Math.min(40, Math.max(0, ms)) / 1000;
        const previous = this.position;
        const gap = this.target - previous;
        if (ms === Infinity) {
            this.target = Math.round(this.input);
            this.position = this.cell + Math.sign(this.target - this.cell);
            this.velocity = 0;
        }
        else if (this.target === this.cell) {
            // A sub-step gesture can shift his weight without committing a step.
            const rate = motion.braking;
            if (this.velocity * gap > 0 && Math.abs(this.velocity) > rate * Math.abs(gap)) {
                this.velocity = rate * gap;
            }
            const impulse = (this.velocity - rate * gap) * dt;
            const decay = Math.exp(-rate * dt);
            this.position = this.target + (impulse - gap) * decay;
            this.velocity = (this.velocity - rate * impulse) * decay;
        }
        else if (this.cruise > 0) {
            // Speed = cruise * (1 - exp(-distance / length)). Integrate exactly
            // so the last stretch brakes smoothly even across uneven frames.
            const length = Math.min(.55, this.cruise / motion.braking);
            const remaining = length * Math.log1p(Math.expm1(Math.abs(gap) / length) * Math.exp(-this.cruise * dt / length));
            this.position = this.target - Math.sign(gap) * remaining;
            this.velocity = Math.sign(gap) * this.cruise * (-Math.expm1(-remaining / length));
        }
        if (Math.abs(this.position - this.target) < .001 && Math.abs(this.velocity) < .015) {
            this.position = this.target;
            this.velocity = 0;
        }
        if (this.position >= this.cell + 1)
            this.cell++;
        if (this.position <= this.cell - 1)
            this.cell--;
        this.direction = this.moving ? Math.sign(this.position - previous) : 0;
    }
}
