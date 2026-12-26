export const tile = 128;
export const columns = 9;
export const start = 2, finish = 5;

export type Frame = "gull"|"barrel"|"boombox"|"crate"|"cat"|"shell"|"dj"|"decks"|"speaker"|"palm"|"tree"|"boat"|"hammock"|"laundry"|"rope"|"bush"|"rocks"|"lights"|"pig"|"coconut"|"star"|"hibiscus"|"construction";

// Only large scenery can span cells. Trees need canopy space, the boat,
// clothesline and hammock need length, and lights bridge both speakers.
const spans: Partial<Record<Frame,[number,number]>> = {
  palm:[2,2], tree:[2,2], coconut:[2,2], boat:[2,1],
  laundry:[2,1], hammock:[3,2], lights:[3,2]
};
export function footprint(frame: Frame): [number,number] {
  return spans[frame] ?? [1,1];
}
export type Sprite = [frame: Frame, column: number, row: number];
export type Scene = Record<string, Sprite>;

export const bay = {
  works:['construction',5,3], northBush:['bush',2,2], crate:['crate',3,2], radio:['boombox',3,2],
  barrel:['barrel',5,2], gull:['gull',5,2], eastFlowers:['hibiscus',6,2],
  palm:['palm',1,3], hammock:['hammock',1,4], cat:['cat',2,4],
  tree:['tree',6,3], laundry:['laundry',6,4], boat:['boat',5,5], mooring:['rope',7,5],
  westFlowers:['hibiscus',2,6], shoreRocks:['rocks',1,6], daisies:['bush',2,7],
  dockFlowers:['bush',6,6], eastRocks:['rocks',7,6],
  lights:['lights',3,6], leftSpeaker:['speaker',3,7], rightSpeaker:['speaker',5,7],
  dj:['dj',4,6], decks:['decks',4,7],
  southStar:['star',4,8], westShell:['shell',3,8], eastStar:['star',6,7]
} satisfies Scene;
export const intro = {
  pig:['pig',7,1], introPalm:['coconut',0,0], flowers:['hibiscus',1,1],
  star:['star',2,2], smallStar:['star',5,2], introShell:['shell',8,1]
} satisfies Scene;

export function inRange(playerRow: number, playing: boolean) {
  return bay.dj[2] - playerRow <= (playing ? 3 : 2);
}
