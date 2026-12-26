// Signed world coordinates. Each map character occupies one 128px cell.
export const tile = 128;
export const playerColumn = 7, start = 6, finish = 8;
export const footprints = {
    captain: [1, 1], dj: [1, 1], cat: [1, 1], pig: [1, 1], lantern: [1, 1],
    flowers: [1, 1], speaker: [1, 1], reef: [1, 1], shrub: [1, 1], stones: [1, 1],
    rocks: [1, 1], tuft: [1, 1], shell: [1, 1], coral: [1, 1], blooms: [1, 1], dune: [1, 1],
    palm: [2, 2], garden: [2, 2], solar: [2, 2], boat: [2, 2], pipe: [2, 2],
    turbine: [2, 3], hammock: [3, 2], lights: [3, 2], decks: [3, 2]
};
// . open water, s sand, g grass. Extend a row or add rows to grow the island.
export const north = { x: 3, y: 2, rows: [
        'ssssssss.',
        'sssssssss'
    ] };
export const south = { x: 3, y: 6, rows: [
        '.gggsggg.',
        'ggggsgggg',
        'ggggssggg',
        '.ggsssgg.',
        '..sssss..'
    ] };
export const intro = {
    introPalm: ['palm', 3, 2], pig: ['pig', 10, 3],
    westTip: ['rocks', 3, 3], eastTip: ['shrub', 11, 3],
    shell: ['shell', 5, 3], dune: ['dune', 9, 2]
};
export const bay = {
    westRocks: ['rocks', 3, 8], eastRocks: ['rocks', 11, 8],
    tidePool: ['reef', 4, 10], coral: ['coral', 10, 10],
    westTuft: ['tuft', 6, 6], eastTuft: ['tuft', 10, 8],
    palm: ['palm', 3, 5], eastPalm: ['palm', 5, 5], lantern: ['lantern', 5, 6],
    hammock: ['hammock', 4, 6], cat: ['cat', 5, 7],
    garden: ['garden', 4, 8], flowers: ['flowers', 3, 7],
    pipe: ['pipe', 9, 5], turbine: ['turbine', 10, 5], solar: ['solar', 8, 6],
    boat: ['boat', 9, 8], dockFlowers: ['shrub', 8, 8],
    beachRocks: ['blooms', 9, 10], pebbles: ['stones', 5, 9], conch: ['shell', 5, 10],
    lights: ['lights', 6, 9], dj: ['dj', 7, 9],
    leftSpeaker: ['speaker', 6, 10], rightSpeaker: ['speaker', 8, 10],
    decks: ['decks', 6, 9]
};
export function inRange(row, playing) {
    return bay.dj[2] - row <= (playing ? 2.6 : 1.8);
}
