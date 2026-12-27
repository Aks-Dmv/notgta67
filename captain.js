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
    if (profile) {
        drawProfile();
        return;
    }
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
export function draw(step, back, lift, arm, weight, direction = 0, distance = 0) {
    profile = direction;
    progress = distance;
    armColumn = arm + 1;
    settle = weight;
    bob = lift;
    column = step + 1;
    row = back ? 1 : 0;
    if (poses.naturalWidth)
        show();
}
let profile = 0, progress = 0;
// Right-facing silhouette in a 32 x 48 grid. Pivot each leg at the hip,
// with a bent knee on the returning foot and the opposite arm leading.
function drawProfile() {
    const ink = '#29152e', hair = '#532138', gold = '#ffbd26', red = '#b31d38', skin = '#ffb486';
    ctx.clearRect(0, 0, 128, 192);
    ctx.save();
    ctx.translate(profile < 0 ? 128 : 0, 0);
    ctx.scale(profile * 4, 4);
    function shape(color, ...points) {
        ctx.beginPath();
        for (let i = 0; i < points.length; i += 2)
            ctx.lineTo(points[i], points[i + 1]);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
    }
    function box(color, x, y, w, h) {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, w, h);
    }
    const phase = progress * Math.PI;
    const swing = Math.round(5 * Math.sin(phase));
    function leg(sign) {
        const x = 14 + sign * (swing + 1);
        const y = 44 - (progress ? Math.round(3 * Math.max(0, sign * Math.cos(phase))) : 0);
        const knee = 15 + Math.round((x - 14) / 2) + (44 - y);
        shape(ink, 12, 38, 19, 38, knee + 3, 41, x + 3, y + 2, x - 3, y + 2, knee - 3, 41);
        box(sign > 0 ? '#734058' : '#452038', knee - 2, 39, 4, 3);
        box(ink, x - 3, y - 1, 8, 4);
        box('#803a32', x - 2, y, 6, 2);
        box('#eb9551', x + 1, y, 2, 1);
    }
    function arm(sign) {
        const x = 15 + sign * swing;
        shape(ink, 12, 32, 18, 32, x + 3, 39, x - 3, 39);
        shape(sign < 0 ? '#ed3440' : red, 13, 33, 17, 33, x + 2, 38, x - 2, 38);
        box(ink, x - 3, 37, 6, 4);
        box(gold, x - 2, 37, 4, 1);
        box(skin, x - 1, 38, 3, 2);
    }
    leg(-1);
    leg(1);
    ctx.translate(0, -Math.round(bob / 4));
    arm(1);
    shape(ink, 10, 30, 20, 30, 22, 39, 18, 41, 7, 40);
    shape(red, 11, 31, 19, 31, 21, 38, 9, 39);
    box(gold, 10, 37, 10, 1);
    box('#fff0db', 18, 32, 2, 4);
    arm(-1);
    // Swept hair, cheek, nose, one eye and a projecting visor.
    shape(ink, 4, 19, 24, 17, 25, 25, 28, 27, 25, 29, 24, 32, 20, 34, 12, 33, 8, 35, 9, 32, 3, 32, 5, 28, 2, 27);
    shape(hair, 5, 20, 19, 21, 15, 31, 10, 33, 11, 30, 5, 31, 7, 27, 4, 26);
    shape('#933444', 5, 23, 14, 22, 10, 26, 8, 25, 6, 28);
    shape(skin, 17, 22, 24, 21, 24, 26, 26, 27, 24, 28, 23, 31, 19, 32, 15, 30, 13, 27);
    box('#ffe0aa', 18, 24, 5, 5);
    box(ink, 21, 24, 2, 4);
    box('#fff', 22, 24, 1, 1);
    box('#e87368', 19, 28, 3, 1);
    box(hair, 22, 30, 2, 1);
    box(hair, 14, 23, 3, 5);
    box(skin, 12, 26, 3, 3);
    box('#da705a', 13, 27, 1, 1);
    shape(ink, 2, 19, 4, 14, 10, 11, 20, 10, 26, 13, 26, 18, 31, 20, 30, 22, 17, 23, 5, 24);
    shape('#efcbd0', 3, 19, 5, 15, 11, 12, 20, 11, 25, 14, 24, 18, 6, 22);
    shape('#fff4df', 5, 18, 9, 14, 18, 12, 23, 14, 20, 17, 8, 20);
    shape(gold, 6, 21, 24, 17, 25, 19, 7, 23);
    box(ink, 19, 13, 5, 6);
    box(gold, 20, 14, 3, 4);
    box(hair, 21, 15, 1, 2);
    box('#884252', 24, 20, 5, 1);
    duck.forEach((line, j) => [...line].forEach((pixel, i) => {
        if (pixel !== '.')
            box(inks[pixel], 10 + i * .75, 5 + j * .75, .85, .85);
    }));
    ctx.restore();
}
