const frameSize = 128;
export const captain = document.querySelector('#captain');
const ctx = captain.getContext('2d');
const poses = new Image();
let column = 1, row = 0, bob = 0, armColumn = 1, settle = 0;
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
// Rotate the leading cuff around its elbow in sprite coordinates.
// Mirror the neutral jacket to reuse the same pivot for either arm.
function halfSwing(y, top, height) {
    ctx.save();
    ctx.translate(64, top);
    ctx.scale((armColumn < 1 ? -1 : 1) * (row ? -1 : 1) * 120 / 72, height / 19);
    const jacket = () => ctx.drawImage(poses, 156, y + 75, 72, 19, -36, 0, 72, 19);
    ctx.save();
    ctx.beginPath();
    ctx.rect(-36, 0, 72, 19);
    ctx.moveTo(15, 9);
    ctx.lineTo(26, 9);
    ctx.lineTo(26, 19);
    ctx.lineTo(16, 19);
    ctx.clip('evenodd');
    jacket();
    ctx.restore();
    ctx.translate(16, 10);
    ctx.rotate(Math.PI / 4);
    ctx.drawImage(poses, 207, y + 83, 10, 11, -1, -2, 10, 11);
    ctx.restore();
}
function show() {
    const x = column * frameSize, y = row * frameSize;
    ctx.clearRect(0, 0, captain.width, captain.height);
    // The hat stays on its own rhythm. Knees absorb the small shift at landing.
    const shoulder = 135 - bob, waist = 166 - bob + settle;
    ctx.drawImage(poses, frameSize + 28, y + 20, 72, 55, 4, 46 - bob, 120, 89);
    if (!Number.isInteger(armColumn))
        halfSwing(y, shoulder, waist - shoulder);
    else
        ctx.drawImage(poses, armColumn * frameSize + 28, y + 75, 72, 19, 4, shoulder, 120, waist - shoulder);
    ctx.drawImage(poses, x + 28, y + 94, 72, 18, 4, waist, 120, 187 - waist);
    duck.forEach((line, j) => [...line].forEach((pixel, i) => {
        if (pixel === '.')
            return;
        ctx.fillStyle = inks[pixel];
        ctx.fillRect(43 + 3 * (row ? 13 - i : i), 23 + 3 * j - bob, 3, 3);
    }));
}
poses.onload = show;
poses.src = 'art/cells/captain.png';
export function draw(step, back, lift, arm, weight) {
    armColumn = arm + 1;
    settle = weight;
    bob = lift;
    column = step + 1;
    row = back ? 1 : 0;
    if (poses.naturalWidth)
        show();
}
