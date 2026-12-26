export function destination(scroll, range, count) {
    return Math.max(0, Math.min(1, scroll / range)) * count;
}
// Cell units and seconds. Tune launch, free coasting and braking separately.
const motion = { push: 5, friction: 3.5, braking: 11, coastWeight: .65, releaseMs: 90 };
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
    aim = 0;
    idle = 0;
    get moving() { return this.velocity !== 0 || this.position !== this.target || this.idle > 0; }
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
        const predicted = Math.round(Math.max(0, Math.min(this.end, value + bias)));
        this.target = forward(this.target, predicted);
        this.aim = forward(value, this.target);
        this.idle = motion.releaseMs;
    }
    advance(ms) {
        const dt = Math.min(40, Math.max(0, ms)) / 1000;
        if (ms === Infinity)
            this.target = Math.round(this.input);
        this.idle = Math.max(0, this.idle - ms);
        const goal = this.idle ? this.aim : this.target;
        const previous = this.position;
        if (ms === Infinity) {
            this.position = this.cell + Math.sign(goal - this.cell);
            this.velocity = 0;
        }
        else {
            // Exact critically damped braking. Carry speed across cell boundaries.
            const rate = motion.braking;
            const error = previous - goal;
            const impulse = (this.velocity + rate * error) * dt;
            const decay = Math.exp(-rate * dt);
            this.position += (error + impulse) * decay - error;
            this.velocity = (this.velocity - rate * impulse) * decay;
            if (Math.abs(this.position - goal) < .001 && Math.abs(this.velocity) < .015) {
                this.position = goal;
                this.velocity = 0;
            }
        }
        if (this.position >= this.cell + 1)
            this.cell++;
        if (this.position <= this.cell - 1)
            this.cell--;
        this.direction = this.moving ? Math.sign(this.position - previous) : 0;
    }
}
