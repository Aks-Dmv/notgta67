// Feet track the grid. Only the upper body uses a capped rhythm.
export class Gait {
    phase = 0;
    advance(seconds, speed, position) {
        if (!speed) {
            this.phase = 0;
            return { step: 0, bob: 0 };
        }
        this.phase = (this.phase + seconds * Math.min(speed, 3.6)) % 2;
        const lift = Math.sin(Math.PI * this.phase) ** 2;
        const amplitude = 3 * Math.min(1, speed / 2.5, 3.6 / speed);
        const stride = position % 1;
        return {
            step: stride > .15 && stride < .85 ? (Math.floor(position) % 2 ? -1 : 1) : 0,
            bob: lift * amplitude
        };
    }
}
