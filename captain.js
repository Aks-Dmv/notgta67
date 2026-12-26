const frameSize = 128;
export const captain = document.querySelector('#captain');
const ctx = captain.getContext('2d');
const poses = new Image();
let column = 1, row = 0, bob = 0;
// A tiny rubber duck perched on the cap, facing the direction of travel.
const duck = [
    '....kkkkk.....',
    '...kyyyyyk....',
    '..kywwyyyyk...',
    '..kyykyyyyk...',
    'kkooyyyyyyk..k',
    'koookyyyyykkyk',
    '..kkyyyyyyyyyk',
    '...kyyygggyygk',
    '...kgyyyyyygk.',
    '....kkggggkk..',
    '......kkkk....'
];
const inks = { k: '#44203b', w: '#fffbd2', y: '#ffdc49', o: '#ff752a', g: '#f39c22' };
function show() {
    const x = column * frameSize, y = row * frameSize;
    ctx.clearRect(0, 0, captain.width, captain.height);
    // Shoes land eight pixels above the bottom edge. Trim the leg height
    // independently of the head so each directional pose keeps that anchor.
    // Keep the standing torso and hat stable while the boots alternate.
    ctx.drawImage(poses, frameSize + 28, y + 20, 72, 74, 4, 46 - bob, 120, 120);
    ctx.drawImage(poses, x + 28, y + 94, 72, 18, 4, 166 - bob, 120, 21 + bob);
    duck.forEach((line, j) => [...line].forEach((pixel, i) => {
        if (pixel === '.')
            return;
        ctx.fillStyle = inks[pixel];
        ctx.fillRect(43 + 3 * (row ? 13 - i : i), 23 + 3 * j - bob, 3, 3);
    }));
}
poses.onload = show;
poses.src = 'art/cells/captain.png';
export function draw(step, back, lift) {
    bob = lift;
    column = step + 1;
    row = back ? 1 : 0;
    if (poses.naturalWidth)
        show();
}
