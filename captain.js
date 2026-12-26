export const captain = document.querySelector('#captain');
const ctx = captain.getContext('2d');
const palette = {
    x: '#221d37', h: '#48263a', b: '#794032', d: '#ae533a', s: '#e88b52', p: '#ffba76',
    r: '#a71f37', c: '#eb3c36', l: '#ff7140', n: '#24416a', u: '#4477a0',
    w: '#fff9de', v: '#b0cad3', a: '#7389a6', g: '#ffbe32', y: '#fff18a'
};
// Each row is centered on the same axis. The cap stays in place when turning.
function pixels(rows, top, offset = 0) {
    rows.forEach((row, j) => {
        const left = Math.floor((32 - row.length) / 2) + offset;
        for (let i = 0; i < row.length; i++) {
            if (row[i] === '.')
                continue;
            ctx.fillStyle = palette[row[i]];
            ctx.fillRect(left + i, top + j, 1, 1);
        }
    });
}
const crown = [
    'xxxxxxxxxxxx', 'xxxwwwwwwwwwwwwxxx', 'xxwwwwwwwwwwwwwwwwxx',
    'xxwwwwwwwwwwwwwwwwwwxx', 'xwwwwwwwwwwwwwwwwwwwwvvx',
    'xvwwwwwwwwwwwwwwwwwwwvvx', 'xvvwwwwwwwwwwwwwwwwwvvax',
    'xavvvvvvvvvvvvvvvvvvaax', 'xaaaaaaaaaaaaaaaaaaax', 'xxxxxxxxxxxxxxxxxxxx'
];
const face = [
    'xxhhhxxxxxxxxxxxxhhhxx', 'xhhbbhhhhhbbhhhhbbhhx', 'xxhbbhhbshhshbbhhbbhxx',
    'xhhhhhsdshhdsddshhhhhhx', 'xhhxhdpppssppppsdhxhhx',
    'xhhxdppppppppppppdxhhx', 'xxhsppxxppppppxxppshxx',
    'xdsbppwxppppppwxppbsdx', 'xsphppxxppppppxxpphpsx',
    'xdshssxxppppppxxsshsdx',
    'xxhssppppppppppsshhx', 'xhhssppphhpppsshhx', 'xxhdssssssssssdhxx',
    'xxddddddddddxx', 'xxxxxxxxxxxx'
];
const hair = [
    'xxxxxxxxxxxxxxxxxxxx', 'xhhhhhhhhhhhhhhhhhhx', 'xhbbbhhhbhhhbbhhbbhhx',
    'xhhbhbbhhhhbbbhhhbhhhx', 'xhhhhhhhhhhhhhhhhhhhhx',
    'xhhhhhhhhhhhhhhhhhhhhx', 'xxhhhhhhhhhhhhhhhhhhxx',
    'xdxhhhhhhhhhhhhhhhhxdx', 'xsxhhhhhhhhhhhhhhhhxsx',
    'xdxhhhhhhhhhhhhhhhhxdx', 'xxhhxhhhhhhhhhhxhhxx', 'xxhhxhhxxxxhhxhhxx',
    'xxhxxhxxxxhxxhxx', 'xxxddddddxxx', 'xxxxxxxxxx'
];
const jacket = [
    'xrrwwwwrrx', 'xrccvwwvccrx', 'xlccxwwxcccx', 'xlccwnnwccrx',
    'xgccwwwwccgx', 'xrccnnnnccrx', 'xrrcwwwwcrrx', 'xxxxxxxxxxxx'
];
function limb(side, step, top) {
    const foot = side * step;
    const shoe = foot > 0 ? ['xcccxx', 'xwwwvx', 'xxxxxx'] : ['xrrccx', 'xvvvvx', 'xxxxxx'];
    pixels(['xnnnnx', 'xuuunx', 'xxnnxx', ...shoe], top + 7 + foot, side * 3);
    pixels(['xrrx', 'xlccx', 'xccrx', 'xrrrx', 'xvvvx', 'xpsdx', 'xssdx', 'xxx'], top + 1 - foot, side * 7);
}
export function draw(step, back) {
    ctx.clearRect(0, 0, 32, 40);
    const y = step ? 1 : 2;
    for (const side of [-1, 1])
        limb(side, step, y + 22);
    pixels(jacket, y + 22);
    if (back)
        pixels(['xxxxxxxx', 'xgggggbx', 'xbbbdbbx', 'xddddbdx', 'xbbbgbbx', 'xxxxxxxx'], y + 23);
    else
        pixels(['..........gb', '.........gb.', '.......ggb..', '.....ggb....', '...ggb......', 'xxggxx......', 'xgggbx......', 'xbbbbx......', 'xxxxxx......'], y + 22);
    pixels(back ? hair : face, y + 9);
    pixels(crown, y);
    if (back) {
        pixels(['xnnnnnnnnnnnnnnnnnnx', 'xxxxxxxaaaaaaxxxxxxx'], y + 8);
    }
    else {
        pixels(['xggggggggggggggggggx', 'xnnnnnnnnnnnnnnnnnnx', 'xxuuunnnnnnnnnnnnnxx', 'xxxxxxxxxxxxxxxx'], y + 8);
        pixels(['xxx', 'xgygx', 'xgxgx', 'xgggggx', 'xnggnx', 'xggggx', 'xxxx'], y + 3);
    }
}
