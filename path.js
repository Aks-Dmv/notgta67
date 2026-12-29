import { Walk } from './walk.js';
// Left and right foot positions in 64px cells relative to the spawn column.
// Trace the sand between rocks and scenery, including the painted west spur.
const edges = [
    [-1, 0.8], [-2, 1], [-1, 0.9], [-1, 1], [-1, 0.8], [-2, 1], [-3, 2]
];
const origin = 3;
function limit(x, row) {
    const i = Math.floor(row), t = row - i;
    const [left, right] = edges[i];
    const [nextLeft, nextRight] = edges[i + 1] ?? edges[i];
    return Math.max(left + t * (nextLeft - left), Math.min(right + t * (nextRight - right), x));
}
export class Crossing {
    axis = new Walk(5);
    aim = 0;
    constructor() {
        this.axis.scrollTo(origin);
        while (this.axis.moving)
            this.axis.advance(Infinity);
    }
    get moving() { return this.axis.moving; }
    get direction() { return this.axis.direction; }
    get velocity() { return this.axis.velocity; }
    get target() { return this.axis.target - origin; }
    position(row) { return limit(this.axis.position - origin, row); }
    steer(delta, row) {
        // Target whole strides. Clip the rendered foot to the fractional sand edge.
        const [min, max] = edges[row];
        this.aim = Math.max(min, Math.min(Math.ceil(max), this.aim + delta));
        this.axis.scrollTo(origin + this.aim);
    }
    advance(ms, row) {
        this.steer(0, row);
        this.axis.advance(ms);
    }
}
