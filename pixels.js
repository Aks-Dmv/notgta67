// Integer scan lines keep every edge opaque at native resolution.
export function brush(ctx) {
    function box(c, x, y, w, h) {
        ctx.fillStyle = c;
        ctx.fillRect(x, y, w, h);
    }
    function oval(c, x, y, w, h) {
        for (let i = -h; i <= h; i++) {
            const r = Math.round(w * Math.sqrt(1 - i * i / (h * h)));
            box(c, x - r, y + i, 2 * r + 1, 1);
        }
    }
    function poly(c, ...p) {
        const ys = p.filter((_, i) => i % 2);
        for (let y = Math.min(...ys); y < Math.max(...ys); y++) {
            const hits = [];
            for (let i = 0; i < p.length; i += 2) {
                const j = (i + 2) % p.length;
                if ((p[i + 1] > y) !== (p[j + 1] > y))
                    hits.push(Math.round(p[i] + (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1])));
            }
            hits.sort((a, b) => a - b);
            for (let i = 0; i < hits.length; i += 2)
                box(c, hits[i], y, hits[i + 1] - hits[i], 1);
        }
    }
    function bead(c, x, y, w, h) {
        oval(ink, x, y, w, h);
        oval(c, x, y, w - 4, h - 4);
    }
    function panel(c, x, y, w, h) {
        box(ink, x, y, w, h);
        box(c, x + 4, y + 4, w - 8, h - 8);
    }
    return { box, oval, poly, bead, panel };
}
export const ink = '#241e3a', cream = '#fff4cc', gold = '#ffbd32', red = '#ed4244', blue = '#37547d', mint = '#46e6ca', wood = '#ac5436', pink = '#ff6390';
