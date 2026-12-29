// All positions and footprints are in 64px world cells. Art can overhang.
export const cell = 64;
export const tileSpan = 2;
export const tile = cell * tileSpan;
export const playerColumn = 15, start = 13, finish = 19;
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
// Walkable surface beneath the painted bay, including the west spur.
export const south = { x: 0, y: 10, rows: [
        '....gggsggg....',
        '..gggggsggggg..',
        '..gggggsggggg..',
        '..gggggsggggg..',
        '..gggsssggggg..',
        '..ggsssssssgg..',
        '...sssssssss...',
        '.....sssss.....'
    ] };
export function ground(map, x, y) {
    return map.rows[Math.floor((y - map.y) / tileSpan)]?.[Math.floor((x - map.x) / tileSpan)] ?? '.';
}
export const intro = {
    introPalm: ['palm', 6, 4], pig: ['pig', 20, 7],
};
// 58ed48b's 128px artwork occupies two current cells per axis.
// The painted scene is centered half a cell beyond the grid origin.
export const bay = {
    palm: ['palm', 4, 10], eastPalm: ['palm', 8, 10], lantern: ['lantern', 8, 12],
    hammock: ['hammock', 6, 12], cat: ['cat', 8, 14],
    garden: ['garden', 6, 16], flowers: ['flowers', 4, 16],
    pipe: ['pipe', 18, 10], turbine: ['turbine', 22, 10], solar: ['solar', 16, 12],
    boat: ['boat', 20, 16], dockFlowers: ['flowers', 18, 18],
    lights: ['lights', 12, 20], dj: ['dj', 15, 21],
    leftSpeaker: ['speaker', 12, 22], rightSpeaker: ['speaker', 16, 22],
    decks: ['decks', 12, 20]
};
export function inRange(row, playing) {
    return bay.dj[2] - row <= (playing ? 7 : 3);
}
