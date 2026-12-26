// Scroll chooses a destination. Only a completed step changes the occupied cell.
export function destination(scroll, range, count) {
    return Math.round(Math.max(0, Math.min(1, scroll / range)) * count);
}
export class Walk {
    cell = 0;
    target = 0;
    direction = 0;
    progress = 0;
    advance(ms, duration) {
        if (!this.direction)
            this.direction = Math.sign(this.target - this.cell);
        if (!this.direction)
            return;
        this.progress += ms / duration;
        if (this.progress >= 1) {
            this.cell += this.direction;
            this.direction = 0;
            this.progress = 0;
        }
    }
    get position() {
        const t = this.progress;
        return this.cell + this.direction * t * t * (3 - 2 * t);
    }
}
