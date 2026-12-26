import { tile } from './layout.js';
export const captain = document.querySelector('#captain');
const ctx = captain.getContext('2d');
const poses = new Image();
let column = 1, row = 0;
function show() {
    ctx.clearRect(0, 0, tile, tile);
    ctx.drawImage(poses, column * tile, row * tile, tile, tile, 0, 0, tile, tile);
}
poses.onload = show;
poses.src = 'art/cells/captain.png';
export function draw(step, back) {
    column = step + 1;
    row = back ? 1 : 0;
    if (poses.naturalWidth)
        show();
}
