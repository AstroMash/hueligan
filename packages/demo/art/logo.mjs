// The marker logo, as SVGs. logo.html puts them together and adds the drips.

export const INK = '#0d0c0c';
export const CREAM = '#f9f0e0';

let seed = 11;
const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const between = (low, high) => low + random() * (high - low);

const word = `<text x="80" y="500" font-family="Sedgwick Ave Display" font-size="330" textLength="1210" lengthAdjust="spacingAndGlyphs" rotate="-7 3 -2 4 -3 2 -5 5 -4 3"><tspan font-size="430" dy="26">B</tspan><tspan dx="-26" dy="-26">lendalis</tspan><tspan font-size="380" dy="4">m</tspan></text>`;

// One long stroke back under the word, then a shorter one
const swoosh = `
    <path d="M1130 556C850 548 520 585 236 668C250 640 262 622 300 606C560 520 900 492 1150 506Q1176 530 1130 556Z"/>
    <path d="M1010 610C800 606 610 622 420 664C440 640 470 628 500 622C680 584 860 574 1016 580Q1030 596 1010 610Z"/>`;
const splat = [
    [1190, 80, 11],
    [1150, 118, 7],
    [1222, 56, 5],
    [1252, 128, 8],
    [1210, 640, 15],
    [1172, 676, 9],
    [1246, 622, 5],
    [1140, 712, 5],
    [150, 700, 10],
    [118, 660, 6],
    [186, 742, 6],
]
    .map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.86}"/>`)
    .join('');
const mist = Array.from({ length: 700 }, () => {
    const [x, y] = [between(60, 1360), between(110, 760)];
    return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(random() ** 4 * 5 + 0.8).toFixed(1)}"/>`;
}).join('');

const crown = `<g fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round">
    <path d="M70 560L30 330L130 440L185 290L245 430L345 300L320 540Q190 530 70 560Z"/>
    <path d="M400 330L452 300M410 420L470 416M396 510L450 530" stroke-width="18"/></g>`;

const marker = `<g fill="${INK}" stroke="${INK}" stroke-width="7" stroke-linejoin="round">${word}${swoosh}</g>`;
const defs = `<defs>
    <filter id="rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="3"/><feDisplacementMap in="SourceGraphic" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="torn" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="4" seed="8"/><feDisplacementMap in="SourceGraphic" scale="12" xChannelSelector="R" yChannelSelector="G"/></filter>
</defs>`;

const wrap = (width, height, top, content, css = '') =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 ${top} ${width} ${height}"><style>${css}</style>${defs}${content}</svg>`;
const tilt = (content) => `<g transform="rotate(-7 700 430)">${content}</g>`;

/** The logo, in the two colors it's sprayed in. `css` has to bring the font. */
export const cream = (css) =>
    wrap(
        1440,
        860,
        -20,
        `${tilt(`<g filter="url(#torn)" fill="${CREAM}" stroke="${CREAM}" stroke-width="74" stroke-linejoin="round">${word}${swoosh}</g>`)}`,
        css,
    );
export const ink = (css) =>
    wrap(1440, 860, -20, tilt(`<g filter="url(#rough)">${marker}</g>`), css);
export const splatter = () =>
    wrap(
        1440,
        860,
        -20,
        `<g fill="${CREAM}" opacity=".85">${mist}</g><g fill="${INK}">${splat}</g>`,
    );

/** The small one, for the footer. */
export const sign = (css) =>
    wrap(
        1960,
        640,
        100,
        `<g filter="url(#rough)">${crown}<g transform="translate(500 20) rotate(-5 700 430)">${marker}</g></g>`,
        css,
    );

/** AstroMash, for the header. Plainer, because it's shown small. */
export const maker = (css) =>
    wrap(
        1500,
        560,
        0,
        `<g filter="url(#rough)" fill="${INK}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"><g transform="rotate(-5 750 300)">
            <text x="60" y="370" font-family="Sedgwick Ave Display" font-size="300" textLength="1330" lengthAdjust="spacingAndGlyphs" rotate="-6 4 -3 3 -4 5 -2 3 -5"><tspan font-size="380" dy="16">A</tspan><tspan dy="-16">stro</tspan><tspan font-size="370" dy="14">M</tspan><tspan dy="-14">ash</tspan></text>
            <path d="M1330 420C1000 408 640 424 250 482C262 462 280 450 312 440C640 384 1000 372 1346 382Q1366 402 1330 420Z"/>
        </g></g>`,
        css,
    );
