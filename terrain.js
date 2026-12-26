import { tile } from './layout.js';
// Each atlas is a 4x4 set of reusable 128px tiles. The four bits represent
// NW, NE, SW, SE. Bit 0 of the mask is the top-left terrain tile.
export function mask(rows, x, y, material) {
    function filled(i, j) {
        const c = rows[j]?.[i];
        return Number(c === 'g' || (material === 'shore' && c === 's'));
    }
    return filled(x, y) + 2 * filled(x + 1, y) + 4 * filled(x, y + 1) + 8 * filled(x + 1, y + 1);
}
// Each transition straddles a tile corner, one 64px cell per quadrant.
// Leave a transparent border for the surf.
export function paintTerrain(ctx, map, sheets) {
    const { rows } = map;
    const width = Math.max(...rows.map(row => row.length));
    ctx.canvas.width = (width + 2) * tile;
    ctx.canvas.height = (rows.length + 2) * tile;
    for (const material of ['shore', 'grass']) {
        for (let y = -1; y < rows.length; y++)
            for (let x = -1; x < width; x++) {
                const id = mask(rows, x, y, material);
                if (!id)
                    continue;
                ctx.drawImage(sheets[material], id % 4 * tile, (id >> 2) * tile, tile, tile, (x + 1.5) * tile, (y + 1.5) * tile, tile, tile);
            }
    }
}
