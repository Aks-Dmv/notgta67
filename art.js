import { brush, ink, cream, gold, red, blue, mint, wood, pink } from './pixels.js';
import { person } from './captain.js';
export function paint(ctx, id) {
    const { box, oval, bead, poly, panel } = brush(ctx);
    const green = '#25834e', lime = '#a3d848', leaf = '#56b942';
    function flower(x, y) {
        for (const [a, b] of [[0, -11], [11, -3], [7, 9], [-7, 9], [-11, -3]])
            oval(red, x + a, y + b, 10, 10);
        oval(gold, x, y, 7, 7);
        box(cream, x - 3, y - 4, 5, 5);
    }
    switch (id) {
        case 'dj': return person(ctx, true);
        case 'cat':
            bead('#ff9739', 76, 103, 32, 16);
            oval(cream, 74, 110, 20, 6);
            for (const x of [72, 84, 96])
                box(wood, x, 91, 5, 9);
            poly(ink, 22, 101, 24, 72, 43, 85, 62, 72, 65, 104);
            poly(gold, 27, 98, 28, 81, 43, 91, 58, 81, 60, 98);
            bead('#ff9739', 43, 102, 24, 17);
            oval(cream, 43, 109, 15, 7);
            box(ink, 30, 101, 9, 3);
            box(ink, 48, 101, 9, 3);
            box(wood, 41, 107, 5, 4);
            bead(gold, 81, 115, 21, 7);
            for (const x of [69, 83])
                box(wood, x, 112, 5, 7);
            break;
        case 'pig':
            bead(wood, 64, 76, 42, 48);
            for (const x of [30, 98])
                bead(pink, x, 28, 16, 17);
            bead('#d88648', 64, 52, 52, 43);
            oval(cream, 64, 69, 31, 22);
            oval(cream, 64, 39, 11, 26);
            box(ink, 11, 36, 106, 9);
            for (const x of [39, 89]) {
                oval(ink, x, 45, 22, 15);
                poly(mint, x - 13, 48, x - 6, 39, x, 39, x - 7, 48);
            }
            oval(wood, 64, 64, 8, 5);
            box(ink, 59, 74, 11, 3);
            oval(cream, 64, 104, 24, 17);
            for (const [x, y] of [[19, 91], [109, 69]]) {
                bead(cream, x, y, 18, 13);
                oval(pink, x, y + 2, 8, 5);
            }
            break;
        case 'barrel':
            bead(wood, 64, 92, 29, 34);
            panel(wood, 35, 66, 58, 49);
            box(gold, 44, 70, 6, 42);
            for (const y of [68, 100])
                panel(blue, 32, y, 64, 15);
            break;
        case 'gull':
            bead(cream, 65, 46, 32, 19);
            bead(cream, 51, 30, 19, 20);
            oval(blue, 80, 47, 15, 7);
            box(ink, 42, 25, 6, 7);
            poly(gold, 35, 32, 35, 44, 13, 40);
            break;
        case 'crate':
            panel(wood, 27, 63, 74, 64);
            panel(gold, 33, 69, 62, 52);
            poly(wood, 37, 73, 48, 73, 91, 108, 91, 116, 80, 116, 37, 82);
            break;
        case 'boombox':
        case 'decks':
        case 'speaker': {
            const small = id === 'boombox', tall = id === 'speaker';
            if (small)
                panel(blue, 44, 11, 40, 24);
            panel(blue, tall ? 23 : small ? 26 : 0, small ? 25 : 0, tall ? 82 : small ? 76 : 128, small ? 42 : tall ? 109 : 99);
            for (const [x, y, r] of tall ? [[64, 27, 18], [64, 73, 31]] : small ? [[45, 46, 15], [83, 46, 15]] : [[29, 27, 22], [99, 27, 22]]) {
                bead('#524565', x, y, r, r);
                bead(mint, x, y, Math.floor(r * .56), Math.floor(r * .56));
            }
            if (!small && !tall) {
                for (let i = 0; i < 3; i++)
                    box([pink, gold, mint][i], 54 + i * 8, 12, 5, 23 - i * 5);
                box(ink, 2, 52, 124, 42);
                box(gold, 8, 53, 112, 4);
            }
            break;
        }
        case 'palm':
        case 'coconut':
        case 'tree': {
            const round = id === 'tree';
            poly(ink, 94, 243, 123, 86, 151, 87, 144, 225, 167, 247);
            poly(wood, 104, 237, 127, 99, 144, 99, 136, 235);
            for (let y = 150; y < 232; y += 22)
                box('#713638', 119, y, 19, 6);
            if (round) {
                for (const [x, y] of [[70, 125], [174, 130], [125, 80]]) {
                    bead(green, x, y, 68, 65);
                    oval(leaf, x, y - 14, 59, 45);
                    oval(lime, x - 11, y - 32, 39, 20);
                    oval(red, x + 22, y + 16, 11, 13);
                    box(cream, x + 17, y + 9, 5, 6);
                }
            }
            else {
                for (const flip of [false, true]) {
                    ctx.save();
                    if (flip) {
                        ctx.translate(256, 0);
                        ctx.scale(-1, 1);
                    }
                    for (const [x, y, h] of [[50, 4, 48], [4, 53, 56], [39, 105, 73]]) {
                        poly(ink, 130, 95, x + 37, y, x, y + h, x + 42, y + 32, 130, 112);
                        poly(green, 129, 97, x + 37, y + 6, x + 9, y + h - 12, x + 41, y + 26, 129, 106);
                        poly(lime, 129, 97, x + 37, y + 6, x + 10, y + h - 13, x + 42, y + 18);
                    }
                    ctx.restore();
                }
                for (const x of [111, 139])
                    bead(wood, x, 110, 17, 18);
            }
            break;
        }
        case 'lights':
        case 'hammock':
        case 'laundry': {
            const w = ctx.canvas.width, lights = id === 'lights', cloth = id === 'laundry';
            for (const x of [16, w - 32])
                panel(wood, x, 13, 16, cloth ? 112 : 226);
            for (let x = 24; x < w - 24; x++) {
                const y = 22 + Math.round(Math.sin(Math.PI * (x - 24) / (w - 48)) * (lights ? 21 : cloth ? 25 : 98));
                box(ink, x, y, 1, 6);
                if (lights && x % 30 === 0)
                    bead(x % 60 ? gold : mint, x, y + 10, 10, 12);
                if (cloth && x % 49 === 0) {
                    panel(x % 98 ? red : cream, x - 18, y, 39, 51);
                    box(blue, x - 14, y + 33, 31, 7);
                }
                if (!lights && !cloth) {
                    box(x % 42 < 21 ? cream : red, x, y + 6, 1, Math.floor((y - 22) * .51));
                    box(ink, x, y + 6 + Math.floor((y - 22) * .51), 1, 5);
                }
            }
            break;
        }
        case 'construction':
            for (const x of [28, 86])
                panel(wood, x, 41, 14, 76);
            panel(gold, 13, 48, 102, 39);
            for (const x of [19, 49, 79])
                poly(ink, x, 83, x + 16, 52, x + 30, 52, x + 14, 83);
            bead(red, 35, 35, 12, 13);
            oval(cream, 32, 31, 4, 4);
            break;
        case 'boat':
            bead(cream, 128, 67, 118, 48);
            bead(wood, 128, 59, 110, 40);
            oval(blue, 128, 54, 98, 26);
            for (const x of [78, 158])
                panel(gold, x, 28, 20, 59);
            box(red, 66, 97, 128, 8);
            break;
        case 'rope':
            for (const y of [89, 77, 65]) {
                bead(gold, 52, y, 36, 16);
                oval(wood, 52, y, 21, 6);
            }
            break;
        case 'rocks':
        case 'bush':
        case 'hibiscus':
            for (const [x, y, r] of [[38, 81, 33], [83, 62, 39], [88, 94, 31]]) {
                const rock = id === 'rocks';
                bead(rock ? blue : green, x, y, r, r - 5);
                oval(rock ? '#9bb2bd' : leaf, x - 4, y - 9, r - 10, r - 17);
                oval(rock ? cream : lime, x - 9, y - 14, 10, 5);
            }
            if (id === 'hibiscus') {
                flower(44, 68);
                flower(88, 88);
            }
            break;
        case 'shell':
            bead(pink, 52, 45, 24, 20);
            for (const x of [39, 52, 65])
                oval(cream, x, 44, 4, 14);
            break;
        case 'star':
            poly(wood, 64, 8, 71, 25, 89, 26, 76, 39, 81, 58, 64, 48, 47, 58, 52, 39, 39, 26, 57, 25);
            oval(gold, 64, 34, 12, 12);
            box(cream, 59, 28, 6, 6);
            break;
    }
}
