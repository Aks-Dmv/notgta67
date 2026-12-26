// Feet track the grid. Only the upper body uses a capped rhythm.
export class Gait {
    maxStride;
    constructor(maxStride = 1.5) {
        this.maxStride = maxStride;
    }
    phase = 0;
    feet = 0;
    previous = 0;
    foot = 0;
    advance(seconds, speed, position, target = Math.round(position)) {
        const distance = Math.abs(position - this.previous);
        this.previous = position;
        if (!speed) {
            this.feet = 0;
            this.phase = 0;
            this.foot = 0;
            return { step: 0, bob: 0, arm: 0, settle: 0 };
        }
        this.phase = (this.phase + seconds * Math.min(speed, 3.6)) % 2;
        const lift = Math.sin(Math.PI * this.phase) ** 2;
        const amplitude = 3 * Math.min(1, speed / 2.5, 3.6 / speed);
        // Accumulate travelled distance so a speed change never rewinds a leg.
        const running = Math.max(0, Math.min(1, (speed - 4) / 7));
        const length = 1 + (this.maxStride - 1) * running;
        this.feet = (this.feet + distance / length) % 2;
        const stride = this.feet % 1;
        const gap = Math.abs(target - position);
        const swing = speed > .6 && stride > .15 && stride < .85 ? (this.feet < 1 ? 1 : -1) : 0;
        // Carry the last boot through braking. Relax the hands before closing the stance.
        if (gap < .012)
            this.foot = 0;
        else if (gap > .28 || !this.foot)
            this.foot = swing;
        // Half swing on either side of the reach, then relax before contact.
        const reach = Math.min(stride, 1 - stride);
        const arm = gap < .09 ? 0 : this.foot * (reach < .32 || gap < .24 ? .5 : 1);
        return {
            step: this.foot,
            arm,
            settle: this.foot && gap < .28 ? 2 * Math.sin(Math.PI * gap / .28) : 0,
            bob: lift * amplitude
        };
    }
}
