export function destination(scroll, range, count) {
    return Math.max(0, Math.min(1, scroll / range)) * count;
}
export class Walk {
    end;
    constructor(end = Infinity) {
        this.end = end;
    }
    rate = 11;
    cell = 0;
    position = 0;
    velocity = 0;
    direction = 0;
    input = 0;
    idle = 0;
    get target() { return Math.round(this.input); }
    get moving() { return this.velocity !== 0 || this.position !== this.target || this.idle > 0; }
    get progress() { return Math.abs(this.position - this.cell); }
    scrollTo(value) {
        const delta = value - this.input;
        if (!delta)
            return;
        this.input = value;
        // Native scrolling already includes trackpad and touch momentum.
        // Add each displacement once, limiting a full-page fling to running speed.
        const speed = this.velocity + delta * 5;
        // Reserve enough braking distance at either end of the path.
        const min = Math.max(-8, -this.rate * this.position);
        const max = Math.min(8, this.rate * (this.end - this.position));
        this.velocity = Math.max(min, Math.min(max, speed));
        this.idle = 90;
    }
    advance(ms) {
        const dt = Math.min(40, Math.max(0, ms)) / 1000;
        this.idle = Math.max(0, this.idle - ms);
        const goal = this.idle ? this.input : this.target;
        const previous = this.position;
        if (ms === Infinity) {
            this.position = this.cell + Math.sign(goal - this.cell);
            this.velocity = 0;
        }
        else {
            // Critical damping with linear friction. Limit acceleration on long
            // strides, preserving velocity as the feet cross cell boundaries.
            const rate = this.rate;
            const error = Math.max(-1.4, Math.min(1.4, previous - goal));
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
