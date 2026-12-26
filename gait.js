// One beat per footfall. Faster travel lengthens the stride.
export class Gait {
    phase = 0;
    advance(seconds, speed) {
        if (!speed) {
            this.phase = 0;
            return { step: 0, bob: 0 };
        }
        this.phase = (this.phase + seconds * Math.min(speed, 3.6)) % 2;
        const lift = Math.sin(Math.PI * this.phase) ** 2;
        const amplitude = 3 * Math.min(1, speed / 2.5, 3.6 / speed);
        return {
            step: speed > .6 && lift > .18 ? (this.phase < 1 ? 1 : -1) : 0,
            bob: lift * amplitude
        };
    }
}
