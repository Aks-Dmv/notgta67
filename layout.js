// All positions and footprints are in 64px world cells. Art can overhang.
export const cell = 64;
export const tileSpan = 2;
export const tile = cell * tileSpan;
export const playerColumn = 15, start = 13, finish = 17;
export const footprints = {
    captain: [1, 1], dj: [1, 1], cat: [1, 1], pig: [1, 1], lantern: [2, 2],
    flowers: [2, 2], speaker: [2, 2], reef: [2, 2], shrub: [2, 2], stones: [2, 2],
    rocks: [2, 2], tuft: [2, 2], shell: [2, 2], coral: [2, 2], blooms: [2, 2], dune: [2, 2],
    palm: [4, 4], garden: [4, 4], solar: [4, 4], boat: [4, 4], pipe: [4, 4],
    turbine: [4, 6], hammock: [6, 4], lights: [6, 4], decks: [6, 4]
};
// Each character places a 2x2 tile. The origin can be any cell.
export const north = { x: 6, y: 4, rows: [
        'ssssssss.',
        'sssssssss'
    ] };
export const south = { x: 6, y: 12, rows: [
        '.gggsggg.',
        'ggggsgggg',
        'ggggssggg',
        '.ggsssgg.',
        '..sssss..'
    ] };
export function ground(map, x, y) {
    return map.rows[Math.floor((y - map.y) / tileSpan)]?.[Math.floor((x - map.x) / tileSpan)] ?? '.';
}
export const intro = {
    introPalm: ['palm', 6, 4], pig: ['pig', 20, 7],
    westTip: ['rocks', 6, 6], eastTip: ['shrub', 22, 6],
    shell: ['shell', 10, 6], dune: ['dune', 18, 4]
};
export const bay = {
    westRocks: ['rocks', 6, 16], eastRocks: ['rocks', 22, 16],
    tidePool: ['reef', 8, 20], coral: ['coral', 20, 20],
    westTuft: ['tuft', 12, 12], eastTuft: ['tuft', 20, 16],
    palm: ['palm', 6, 10], eastPalm: ['palm', 10, 10], lantern: ['lantern', 10, 12],
    hammock: ['hammock', 8, 12], cat: ['cat', 10, 14],
    garden: ['garden', 8, 16], flowers: ['flowers', 6, 14],
    pipe: ['pipe', 18, 10], turbine: ['turbine', 20, 10], solar: ['solar', 16, 12],
    boat: ['boat', 18, 16], dockFlowers: ['shrub', 16, 16],
    beachRocks: ['blooms', 18, 20], pebbles: ['stones', 10, 18], conch: ['shell', 10, 20],
    lights: ['lights', 12, 18], dj: ['dj', 15, 19],
    leftSpeaker: ['speaker', 12, 20], rightSpeaker: ['speaker', 16, 20],
    decks: ['decks', 12, 18]
};
export function inRange(row, playing) {
    return bay.dj[2] - row <= (playing ? 5 : 3);
}
