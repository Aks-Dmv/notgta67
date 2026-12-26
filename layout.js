// World coordinates are signed cell indices. Only the camera has a fixed center.
export const tile = 128;
export const playerColumn = 7, start = 6, finish = 9;
export const footprints = {
    captain: [1, 1], dj: [1, 1], cat: [1, 1], pig: [1, 1], lantern: [1, 1],
    flowers: [1, 1], speaker: [1, 1],
    palm: [2, 2], garden: [2, 2], solar: [2, 2], boat: [2, 2], pipe: [2, 2],
    turbine: [2, 3], hammock: [3, 2], lights: [3, 2], decks: [3, 2]
};
export const north = [['sunset', 0, 0, 15, 2], ['sandbar', 0, 2, 15, 3]];
export const south = [['bay', 0, 5, 15, 8]];
export const intro = {
    introPalm: ['palm', 3, 2], pig: ['pig', 10, 3]
};
// Back to front. The cat shares the hammock's center cell. The desk covers
// the DJ's feet and the string of lights runs between the stage posts.
export const bay = {
    palm: ['palm', 2, 5], eastPalm: ['palm', 4, 5], lantern: ['lantern', 4, 6],
    hammock: ['hammock', 3, 6], cat: ['cat', 4, 7],
    garden: ['garden', 3, 8], flowers: ['flowers', 2, 8],
    pipe: ['pipe', 9, 5], turbine: ['turbine', 11, 5], solar: ['solar', 8, 6],
    boat: ['boat', 10, 8], dockFlowers: ['flowers', 9, 9],
    lights: ['lights', 6, 10], dj: ['dj', 7, 10],
    leftSpeaker: ['speaker', 6, 11], rightSpeaker: ['speaker', 8, 11],
    decks: ['decks', 6, 10]
};
export function inRange(row, playing) {
    return bay.dj[2] - row <= (playing ? 3 : 2);
}
