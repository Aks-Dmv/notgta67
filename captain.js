import { brush, ink, cream, gold, red, blue, mint, wood, pink } from './pixels.js';
import { tile } from './layout.js';
export const captain = document.querySelector('#captain');
captain.width = captain.height = tile;
// Shared body and face proportions. Positive stride advances the right boot.
export function person(ctx, dj = false, step = 0, back = false) {
    const { oval, box, bead, panel, poly } = brush(ctx);
    const skin = dj ? '#d47853' : '#ffb879', hair = dj ? '#663274' : '#663039';
    ctx.clearRect(0, 0, tile, tile);
    oval('#47325055', 64, 119, 34, 6);
    ctx.save();
    if (step)
        ctx.translate(0, -2);
    if (dj) {
        for (const x of [30, 98]) {
            bead(hair, x, 31, 19, 21);
            oval(pink, x - 4, 24, 9, 6);
            bead(hair, x, 69, 18, 29);
        }
    }
    for (const side of [-1, 1]) {
        const x = 64 + side * 13, y = 111 + step * side * 6;
        panel(blue, x - 11, 94, 22, y - 81);
        bead(ink, x, y, 13, 10);
        box(cream, x - 8, y, 15, 5);
        const hand = dj && side === 1 ? 61 : 93 - step * side * 6;
        bead(dj ? mint : red, 64 + side * 25, 81, 13, 14);
        bead(skin, 64 + side * 31, hand, 10, 11);
    }
    panel(dj ? blue : red, 40, 72, 48, 32);
    poly(cream, 48, 77, 80, 77, 64, 94);
    box(ink, 44, 96, 40, 5);
    box(gold, 58, 95, 12, 7);
    if (!back)
        poly(gold, 45, 97, 78, 76, 83, 79, 53, 100);
    bead(hair, 64, 48, 41, 35);
    if (!back) {
        bead(skin, 64, 57, 35, 25);
        oval(skin, 64, 56, 32, 19);
        for (const x of [48, 80]) {
            oval(ink, x, 59, 5, 9);
            box(cream, x - 2, 52, 4, 5);
            box(dj ? wood : '#f27a5b', x - 6, 69, 12, 4);
        }
        box(ink, 61, 70, 7, 3);
        poly(hair, 31, 38, 92, 27, 96, 48, 81, 40, 73, 49, 68, 39, 51, 49, 52, 42, 32, 54);
    }
    if (dj) {
        bead(hair, 64, 25, 36, 19);
        poly(pink, 34, 34, 53, 15, 79, 16, 60, 22, 51, 34);
        for (const x of [25, 103]) {
            bead(mint, x, 52, 12, 17);
            box(blue, x - 4, 46, 8, 13);
            box(gold, x - 3, 72, 6, 8);
        }
        box(mint, 55, 85, 18, 5);
    }
    else {
        bead(cream, 64, 24, 45, 22);
        oval('#ffffff', 56, 19, 29, 11);
        panel(blue, 26, 29, 76, 15);
        box(gold, 30, 33, 68, 4);
        if (!back) {
            oval(ink, 64, 42, 32, 6);
            bead(gold, 64, 26, 12, 13);
            box(ink, 62, 20, 4, 12);
            box(ink, 58, 24, 12, 3);
        }
    }
    ctx.restore();
}
export function draw(step, back) {
    person(captain.getContext('2d'), false, step, back);
}
