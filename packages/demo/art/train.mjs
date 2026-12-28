// Draws the blank subway car: `node train.mjs > train.svg`. grit.py then turns it
// into src/train.webp, which the page writes on.

import { BODY, DOORS, HEIGHT as H, SEAMS, WIDTH as W, WINDOWS } from '../src/car.js';

const out = [];
const add = (...parts) => out.push(...parts);
const rect = (x, y, w, h, fill, more = '') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${more}/>`;
const line = (x1, y1, x2, y2, width = 3, stroke = '#111', more = '') =>
    `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${stroke}" stroke-width="${width}" ${more}/>`;
const circle = (x, y, r, fill, more = '') =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const INK = 'stroke="#111" stroke-width="4"';

// The same each time it's run
let seed = 7;
const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const between = (low, high) => low + random() * (high - low);

// ---------------------------------------------------------------- the track

add(rect(0, 636, W, 79, '#8d8a85'));
for (let i = 0; i < 2600; i++) {
    const y = between(640, 712);
    const r = between(3, 9) * (0.6 + (y - 636) / 110);
    const shade = Math.round(between(40, 235));
    add(
        `<ellipse cx="${between(-5, W + 5).toFixed(0)}" cy="${y.toFixed(0)}" rx="${r.toFixed(1)}" ry="${(r * 0.7).toFixed(1)}" fill="rgb(${shade},${shade},${shade})" stroke="#111" stroke-width="1.5"/>`,
    );
}
for (let x = -20; x < W; x += 62)
    add(rect(x, 634, 38, 16, '#4a4743', 'stroke="#111" stroke-width="3"'));
add(
    rect(0, 616, W, 9, '#d8d5cf', INK),
    rect(0, 625, W, 7, '#3a3835'),
    rect(0, 631, W, 7, '#a9a6a0', INK),
);

// ---------------------------------------------------------------- underneath

add(rect(170, 500, 2060, 34, '#1b1a19'));
const boxes = [
    [640, 120],
    [775, 70],
    [860, 150],
    [1030, 56],
    [1100, 170],
    [1290, 150],
    [1455, 80],
    [1550, 60],
    [1625, 120],
];
for (const [x, w] of boxes) {
    const h = between(52, 84);
    add(
        rect(x, 528, w, h, '#4d4a46', INK),
        rect(x + 8, 536, w - 16, h - 18, '#77736d', 'stroke="#111" stroke-width="3"'),
    );
    for (let i = x + 16; i < x + w - 12; i += 9) add(line(i, 542, i, 520 + h - 4, 3));
    add(circle(x + 14, 542, 3, '#111'), circle(x + w - 14, 542, 3, '#111'));
}
add(line(560, 540, 1840, 540, 7), line(560, 556, 1840, 556, 4), line(600, 590, 1800, 590, 5));

for (const x of [385, 2015]) {
    for (const side of [-118, 118]) {
        const wheel = x + side;
        add(
            circle(wheel, 562, 57, '#1a1918', INK),
            circle(wheel, 562, 49, '#6d6963', INK),
            circle(wheel, 562, 40, '#3b3835', INK),
        );
        add(circle(wheel, 562, 25, '#8f8b84', INK), circle(wheel, 562, 11, '#1a1918'));
        for (let a = 0; a < 6; a++) {
            add(
                circle(
                    wheel + Math.cos((a * Math.PI) / 3) * 18,
                    562 + Math.sin((a * Math.PI) / 3) * 18,
                    3,
                    '#111',
                ),
            );
        }
    }
    add(
        `<path d="M${x - 190} 540H${x - 150}L${x - 120} 520H${x + 120}L${x + 150} 540H${x + 190}V560H${x + 160}L${x + 80} 566L${x + 54} 590H${x - 54}L${x - 80} 566L${x - 160} 560H${x - 190}Z" fill="#5d5954" ${INK}/>`,
    );
    for (const spring of [-44, -14, 16]) {
        for (let i = 0; i < 5; i++)
            add(
                line(x + spring, 536 + i * 10, x + spring + 26, 541 + i * 10, 6, '#111'),
                line(x + spring + 3, 535 + i * 10, x + spring + 23, 539 + i * 10, 2, '#c9c5be'),
            );
    }
    for (const at of [-165, -130, -90, 90, 130, 165])
        add(circle(x + at, 549, 5, '#c9c5be', 'stroke="#111" stroke-width="3"'));
    add(line(x - 60, 600, x + 60, 600, 8));
}

// Couplers and steps, at both ends
for (const flip of [1, -1]) {
    const at = (x) => (flip === 1 ? x : W - x);
    const box = (x, y, w, h, fill) => add(rect(flip === 1 ? x : W - x - w, y, w, h, fill, INK));
    box(34, 506, 130, 22, '#35322f');
    box(18, 520, 40, 26, '#5d5954');
    box(84, 528, 60, 40, '#45423e');
    add(
        line(at(46), 540, at(70), 590, 7),
        line(at(70), 590, at(110), 596, 7),
        line(at(150), 528, at(150), 600, 5),
    );
}

// ---------------------------------------------------------------- the body

add(`<defs>
    <linearGradient id="steel" x2="0" y2="1">
        <stop stop-color="#5b5854"/><stop offset=".07" stop-color="#f1eee8"/><stop offset=".13" stop-color="#8a8781"/>
        <stop offset=".17" stop-color="#e3e0d9"/><stop offset=".5" stop-color="#cfccc5"/><stop offset=".85" stop-color="#aeaba4"/><stop offset="1" stop-color="#6d6a65"/>
    </linearGradient>
    <linearGradient id="ends"><stop stop-color="#000" stop-opacity=".7"/><stop offset=".045" stop-color="#000" stop-opacity="0"/><stop offset=".955" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></linearGradient>
    <linearGradient id="glass" x2=".6" y2="1"><stop stop-color="#55534f"/><stop offset=".3" stop-color="#191817"/><stop offset="1" stop-color="#0c0c0c"/></linearGradient>
    <clipPath id="body"><path d="${BODY}"/></clipPath>
</defs>`);
add(
    `<path d="${BODY}" fill="url(#steel)" stroke="#111" stroke-width="9"/><g clip-path="url(#body)">`,
);

// Roof, with its ribs and vents
for (const y of [58, 66, 76]) add(line(60, y, 2340, y, 3));
for (let x = 190; x < 2230; x += 170) add(line(x, 46, x - 10, 84, 3));
for (const x of [330, 760, 1200, 1640, 2070]) {
    add(rect(x - 70, 48, 140, 20, '#6d6a65', INK));
    for (let i = x - 60; i < x + 62; i += 9) add(line(i, 52, i, 64, 3));
}
add(line(60, 86, 2340, 86, 7), line(60, 98, 2340, 98, 3), line(60, 106, 2340, 106, 2));

// Corrugated steel, low on the sides
for (let y = 344; y < 496; y += 11)
    add(line(60, y, 2340, y, 3.4, '#33312e'), line(60, y + 4, 2340, y + 4, 2.4, '#f4f1ea'));
add(rect(50, 326, 2300, 12, '#dad6ce', INK), rect(50, 494, 2300, 24, '#5d5954', INK));
for (let x = 80; x < 2340; x += 38) add(circle(x, 332, 2.6, '#111'), circle(x, 506, 3, '#111'));

// Windows
const pane = (x, y, w, h) => [
    rect(x - 9, y - 9, w + 18, h + 18, '#e9e6df', `rx="24" ${INK}`),
    rect(x, y, w, h, 'url(#glass)', `rx="16" ${INK}`),
    `<path d="M${x + w * 0.56} ${y + 6}L${x + w * 0.3} ${y + h - 6}M${x + w * 0.68} ${y + 6}L${x + w * 0.42} ${y + h - 6}" stroke="#8b8882" stroke-width="5" opacity=".55"/>`,
];
for (const [x, w] of WINDOWS) {
    add(...pane(x, 138, w, 146), line(x + 4, 178, x + w - 4, 178, 7, '#cfccc5'));
}

// Doors
for (const x of DOORS) {
    add(rect(x - 14, 112, 218, 392, '#8f8c86', `rx="10" ${INK}`));
    for (const leaf of [x, x + 97]) {
        add(
            rect(leaf, 122, 93, 380, '#d3d0c9', INK),
            rect(leaf + 7, 130, 79, 364, 'none', 'stroke="#fff" stroke-width="3" opacity=".7"'),
        );
        add(...pane(leaf + 18, 146, 57, 168));
        add(
            line(leaf + 8, 440, leaf + 85, 440, 3),
            rect(leaf + 12, 450, 69, 36, '#a5a29b', 'stroke="#111" stroke-width="2"'),
        );
    }
    add(line(x + 95, 120, x + 95, 502, 8), rect(x + 60, 92, 70, 14, '#2a2826', INK));
}

// Seams, rivets, scratches and grime
for (const x of SEAMS) {
    add(line(x, 108, x, 494, 3));
    for (let y = 122; y < 326; y += 22) add(circle(x + 8, y, 2.2, '#111'));
}
for (let i = 0; i < 240; i++) {
    const [x, y] = [between(80, 2320), between(108, 490)];
    add(
        line(
            x.toFixed(0),
            y.toFixed(0),
            (x + between(-14, 14)).toFixed(0),
            (y + between(8, 46)).toFixed(0),
            between(1, 2.6).toFixed(1),
            '#111',
            `opacity="${between(0.1, 0.5).toFixed(2)}"`,
        ),
    );
}
add(rect(0, 30, W, 500, 'url(#ends)'));

// The ends, seen from the side
for (const x of [74, 2274]) add(rect(x, 132, 52, 178, 'url(#glass)', `rx="18" ${INK}`));
add('</g>', `<path d="${BODY}" fill="none" stroke="#111" stroke-width="9"/>`);

// Grab rails
for (const x of [44, 2356])
    add(
        line(x, 330, x, 500, 8),
        line(x, 350, x + (x < 100 ? 18 : -18), 350, 6),
        line(x, 480, x + (x < 100 ? 18 : -18), 480, 6),
    );

// Its number, and whose it is
add(rect(166, 150, 132, 58, '#111', 'rx="4"'));
add(
    `<text x="232" y="197" fill="#f4f1ea" font-family="Archivo" font-weight="700" font-size="50" text-anchor="middle" letter-spacing="2">7524</text>`,
);
add(circle(232, 290, 72, '#f1ede4', INK), rect(188, 244, 60, 34, '#111', 'rx="4"'));
add(
    `<g font-family="Archivo" font-weight="800" fill="#111"><text x="218" y="269" font-size="24" fill="#f1ede4" text-anchor="middle">HUE</text><text x="232" y="305" font-size="24" text-anchor="middle">Hueligan</text><text x="232" y="326" font-size="17" text-anchor="middle">City Subway</text></g>`,
);

console.log(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${out.join('\n')}</svg>`,
);
