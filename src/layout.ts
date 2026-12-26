// Source rectangles in pixels. Leave a transparent margin around each object.
export const tile = 64;
export const columns = 16;
export const start = 4.5;
export const finish = 9.5;
export const frames = {
  gull:     ['actors',105,110,257,236],
  barrel:   ['actors',510,99,223,260],
  boombox:  ['actors',892,70,278,278],
  crate:    ['actors',98,498,260,234],
  cat:      ['actors',478,515,283,199],
  shell:    ['actors',920,530,228,173],
  dj:       ['actors',40,850,358,300],
  decks:    ['actors',430,900,399,231],
  speaker:  ['actors',916,850,225,336],
  palm:     ['flora',70,5,343,410],
  tree:     ['flora',441,50,369,333],
  boat:     ['flora',838,135,365,205],
  hammock:  ['flora',45,502,358,246],
  laundry:  ['flora',435,478,378,271],
  rope:     ['flora',910,518,245,185],
  bush:     ['flora',30,858,390,335],
  rocks:    ['flora',437,903,354,248],
  lights:   ['flora',825,880,384,293],
  pig:      ['extras',136,115,390,445],
  coconut:  ['extras',725,75,455,505],
  star:     ['extras',198,800,250,226],
  hibiscus: ['extras',700,752,445,350]
} as const;

export type Frame = keyof typeof frames;
// Bottom center in grid units. Fractions position feet, perches and stacked props.
export type Sprite = [frame: Frame, x: number, y: number, width: number];
export type Scene = Record<string, Sprite>;

// Paint from back to front. Keys identify individual sprites, even when art is shared.
export const bay = {
  westRocks: ['rocks',3.4,6.2,2], northBush: ['bush',4.3,5.4,1.8],
  crate: ['crate',5.9,5.5,1.55], radio: ['boombox',5.9,4.55,1.33],
  barrel: ['barrel',9.9,5.25,1.1], gull: ['gull',9.9,4.27,1.24],
  shell: ['shell',9.35,5.92,1], eastFlowers: ['hibiscus',11.65,5.35,1.8],
  tree: ['tree',12.1,7.5,3.6], palm: ['palm',4,9.9,4],
  hammock: ['hammock',5,9.8,3.7], cat: ['cat',5.04,9.18,1.52],
  laundry: ['laundry',11.5,8.9,3.55], boat: ['boat',10.85,10.3,3.35],
  mooring: ['rope',13.2,10.2,1.3], dockFlowers: ['bush',13,12.3,2.3],
  eastRocks: ['rocks',13.7,12.85,1.75], westFlowers: ['hibiscus',3.2,11.4,3],
  shoreRocks: ['rocks',2.75,12.8,2.1], daisies: ['bush',4.05,13.55,1.9],
  lights: ['lights',8,13.45,5.25],
  leftSpeaker: ['speaker',5.62,13.88,1.35], rightSpeaker: ['speaker',10.38,13.88,1.35],
  decks: ['decks',8,14.25,3.82], dj: ['dj',8,12.77,2.66],
  southStar: ['star',7.8,15,0.69],
  westShell: ['shell',5.2,14.45,0.64], eastStar: ['star',11.85,14.15,0.49]
} satisfies Scene;

export const intro = {
  introPalm: ['coconut',2.43,3.65,3.02], flowers: ['hibiscus',2.65,4.1,2.12],
  star: ['star',5.2,4.28,.46], smallStar: ['star',10.5,4.3,.32],
  introShell: ['shell',14.17,3.86,.89]
} satisfies Scene;

// Keep a small buffer between tuning in and leaving to avoid retriggering speech.
export function inRange(playerRow: number, playing: boolean) {
  return bay.decks[2] - playerRow < (playing ? 8.4 : 6.9);
}
