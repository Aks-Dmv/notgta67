// The browser handles touch/trackpad inertia. Round only the destination.
export function destination(scroll, range, count) {
    return Math.round(Math.max(0, Math.min(1, scroll / range)) * count);
}
export class Walk {
    cell = 0;
    target = 0;
    position = 0;
    velocity = 0;
    direction = 0;
    get progress() { return Math.abs(this.position - this.cell); }
    advance(ms) {
        if (!this.direction)
            this.direction = Math.sign(this.target - this.cell);
        if (!this.direction)
            return;
        const next = this.cell + this.direction;
        // A reversal brakes at the next landing, then turns around.
        const goal = this.direction * (this.target - this.cell) > 0 ? this.target : next;
        if (ms === Infinity) {
            this.position = next;
        }
        else {
            // Critically damped spring in cell units. Limit the pull on long flicks,
            // carrying velocity across intermediate cells without bouncing at rest.
            const dt = Math.max(0, Math.min(40, ms)) / 1000;
            const rate = 20;
            const error = Math.max(-.7, Math.min(.7, this.position - goal));
            const impulse = (this.velocity + rate * error) * dt;
            const decay = Math.exp(-rate * dt);
            this.position += (error + impulse) * decay - error;
            this.velocity = (this.velocity - rate * impulse) * decay;
            if ((goal - this.position) * this.direction < .004)
                this.position = goal;
        }
        if ((this.position - next) * this.direction >= 0)
            this.cell = next;
        if (this.position === goal || ms === Infinity) {
            this.velocity = 0;
            this.direction = 0;
        }
    }
}
