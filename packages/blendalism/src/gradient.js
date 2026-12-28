import { hslToRgb, hsvToRgb, oklabToRgb, readColor, rgbToOklab } from '@hueligan/huetils';

/**
 * @typedef {Object} RGBA
 * @property {number} r 0 to 255
 * @property {number} g 0 to 255
 * @property {number} b 0 to 255
 * @property {number} a 0 to 1
 */

/**
 * @typedef {Object} GradientStop
 * @property {RGBA} color
 * @property {number} position A percentage
 */

/**
 * @typedef {Object} Gradient
 * @property {'linear' | 'radial' | 'conic'} type
 * @property {boolean} repeating
 * @property {number} angle In degrees. Radial gradients don't use it
 * @property {'circle' | 'ellipse'} shape Radial only
 * @property {string} size Radial only. Empty for the usual one, farthest-corner
 * @property {number} x Where a radial or conic gradient's center is, as a percentage
 * @property {number} y
 * @property {string} blend How colors mix, such as "oklch longer hue". Empty for the usual way
 * @property {GradientStop[]} stops
 */

const SIDES = { top: 0, right: 90, bottom: 180, left: 270 };
const PLACES = { left: 0, top: 0, center: 50, right: 100, bottom: 100 };
const SIZES = ['closest-side', 'closest-corner', 'farthest-side', 'farthest-corner'];
const TURNS = { deg: 1, grad: 0.9, rad: 180 / Math.PI, turn: 360 };

const round = (number, places = 2) => Number(number.toFixed(places));
const wrap = (degrees) => ((degrees % 360) + 360) % 360;

// ---------------------------------------------------------------- colors

let canvas;

// Names, oklch(), color() and the rest: the browser already knows them all
function askBrowser(text) {
    if (typeof document === 'undefined' || typeof CSS === 'undefined') return null;
    if (/var\(|currentcolor/i.test(text) || !CSS.supports('color', text)) return null;
    canvas ??= Object.assign(document.createElement('canvas'), { width: 1, height: 1 });
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) return null;
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = text;
    context.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
    return { r, g, b, a: a / 255 };
}

/**
 * Reads any color CSS allows, and hex without its #. Gives null for anything else.
 * @param {string} text
 * @returns {RGBA | null}
 */
export function parseColor(text) {
    const clean = text.trim();
    if (clean.toLowerCase() === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
    try {
        const color = readColor(
            /^([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(clean) ? `#${clean}` : clean,
        );
        const rgb = 'v' in color ? hsvToRgb(color) : 'l' in color ? hslToRgb(color) : color;
        const within = (value, max) => Math.min(max, Math.max(0, value));
        return {
            r: within(rgb.r, 255),
            g: within(rgb.g, 255),
            b: within(rgb.b, 255),
            a: within(rgb.a ?? 1, 1),
        };
    } catch {
        return askBrowser(clean);
    }
}

/**
 * Writes a color as hex, with opacity only if it has some.
 * @param {RGBA} color
 */
export function formatColor({ r, g, b, a }) {
    const parts = a < 1 ? [r, g, b, a * 255] : [r, g, b];
    const digits = parts.map((part) => Math.round(part).toString(16).padStart(2, '0'));
    return `#${digits.join('').toUpperCase()}`;
}

// ---------------------------------------------------------------- reading

// Splits on commas or spaces, but not on the ones inside brackets
function split(text, separator) {
    const parts = [''];
    let depth = 0;
    for (const letter of text) {
        if (letter === '(') depth++;
        if (letter === ')') depth--;
        if (depth === 0 && separator.test(letter)) parts.push('');
        else parts[parts.length - 1] += letter;
    }
    return parts.map((part) => part.trim());
}
const splitCommas = (text) => split(text, /,/);
const splitSpaces = (text) => split(text, /\s/).filter(Boolean);

function readAngle(text) {
    const match = /^([+-]?(?:\d+\.?\d*|\.\d+))(deg|grad|rad|turn)$/i.exec(text);
    if (match) return parseFloat(match[1]) * TURNS[match[2].toLowerCase()];
    return text === '0' ? 0 : null;
}

function readPercent(text) {
    if (/^[+-]?(\d+\.?\d*|\.\d+)%$/.test(text)) return parseFloat(text);
    return text === '0' ? 0 : null;
}

// "to top right" as an angle. A corner's real angle depends on the shape of the
// box, so this gives the one for a square.
function readDirection(words) {
    const angles = words.map((word) => SIDES[word]);
    if (!angles.length || angles.length > 2 || angles.includes(undefined)) return null;
    if (angles.length === 1) return angles[0];
    const [a, b] = angles.sort((one, two) => one - two);
    if (b - a === 180) return null;
    return b - a === 270 ? 315 : (a + b) / 2;
}

function readPlace(words) {
    if (words.length < 1 || words.length > 2) return null;
    const upright = (word) => word === 'top' || word === 'bottom';
    let [x, y = 'center'] = words;
    if (upright(x) || y === 'left' || y === 'right') [x, y] = [y, x];
    if (upright(x) || y === 'left' || y === 'right') return null;
    const [left, top] = [x, y].map((word) => PLACES[word] ?? readPercent(word));
    return left === null || top === null ? null : { x: left, y: top };
}

// Everything before the first color: angle, shape, center and blending. Gives
// null if it's really a color.
function readSetup(type, text) {
    const setup = {};
    let rest = text.toLowerCase();

    const blend =
        /(?:^|\s)in\s+([a-z][a-z\d-]*(?:\s+(?:shorter|longer|increasing|decreasing)\s+hue)?)(?=\s|$)/.exec(
            rest,
        );
    if (blend) {
        setup.blend = blend[1].replace(/\s+/g, ' ');
        rest = rest.replace(blend[0], ' ');
    }

    const words = splitSpaces(rest);
    const at = words.indexOf('at');
    if (at >= 0 && type !== 'linear') {
        const place = readPlace(words.splice(at).slice(1));
        if (!place) throw new Error('The center has to be in percentages, such as "at 50% 50%"');
        Object.assign(setup, place);
    }

    if (type === 'linear' && words.length) {
        const angle =
            words[0] === 'to'
                ? readDirection(words.slice(1))
                : words.length === 1
                  ? readAngle(words[0])
                  : null;
        if (angle === null) return null;
        setup.angle = angle;
    } else if (type === 'conic' && words.length) {
        const angle = words[0] === 'from' && words.length === 2 ? readAngle(words[1]) : null;
        if (angle === null) return null;
        setup.angle = angle;
    } else if (type === 'radial') {
        for (const word of words) {
            if (word === 'circle' || word === 'ellipse') setup.shape = word;
            else if (SIZES.includes(word)) setup.size = word === 'farthest-corner' ? '' : word;
            else if (/^[+-]?[\d.]/.test(word)) {
                throw new Error('A radial gradient with a size in numbers isn’t supported');
            } else return null;
        }
    }

    return Object.keys(setup).length || words.length ? setup : null;
}

function readStop(type, text) {
    const words = splitSpaces(text);
    const positions = [];
    const isPosition = (word) => /^[+-]?[\d.]+(%|[a-z]+)?$/i.test(word);
    while (words.length > 1 && isPosition(words.at(-1))) {
        const word = words.pop();
        const angle = type === 'conic' ? readAngle(word) : null;
        const position = angle === null ? readPercent(word) : (angle / 360) * 100;
        if (position === null) {
            throw new Error(`Stops have to be in percentages, and "${word}" isn’t`);
        }
        positions.unshift(position);
    }
    if (words.length === 1 && isPosition(words[0])) {
        throw new Error(`A midpoint on its own, such as "${words[0]}", isn’t supported`);
    }
    const color = parseColor(words.join(' '));
    if (!color || positions.length > 2) throw new Error(`"${text}" isn’t a color`);
    return (positions.length ? positions : [null]).map((position) => ({
        color: { ...color },
        position,
    }));
}

// Fills in the positions that were left out, the way browsers do
function placeStops(stops) {
    stops[0].position ??= 0;
    stops.at(-1).position ??= 100;
    let highest = -Infinity;
    for (const stop of stops) {
        if (stop.position === null) continue;
        highest = Math.max(highest, stop.position);
        stop.position = highest;
    }
    for (let i = 1; i < stops.length; i++) {
        if (stops[i].position !== null) continue;
        let next = i;
        while (stops[next].position === null) next++;
        const from = stops[i - 1].position;
        const step = (stops[next].position - from) / (next - i + 1);
        for (let j = i; j < next; j++) stops[j].position = from + step * (j - i + 1);
    }
    return stops;
}

/**
 * Reads a CSS gradient. Throws, saying what's wrong, if it can't be edited here.
 * @param {string} css
 * @returns {Gradient}
 */
export function parseGradient(css) {
    // People paste the whole line from a stylesheet
    const text = String(css)
        .trim()
        .replace(/^background(-image)?\s*:/i, '')
        .replace(/;\s*$/, '')
        .trim();
    const match = /^(repeating-)?(linear|radial|conic)-gradient\(([\s\S]*)\)$/i.exec(text);
    if (!match) throw new Error('That isn’t a CSS gradient');

    let depth = 0;
    for (const letter of match[3]) {
        if (letter === '(') depth++;
        if (letter === ')' && --depth < 0) throw new Error('Only one gradient at a time');
    }
    if (depth) throw new Error('A bracket is missing');

    const type = /** @type {Gradient['type']} */ (match[2].toLowerCase());
    const parts = splitCommas(match[3]);
    const setup = readSetup(type, parts[0]);
    if (setup) parts.shift();

    const stops = parts.flatMap((part) => readStop(type, part));
    if (stops.length < 2) throw new Error('A gradient needs at least two colors');

    return {
        type,
        repeating: !!match[1],
        angle: type === 'linear' ? 180 : 0,
        shape: 'ellipse',
        size: '',
        x: 50,
        y: 50,
        blend: '',
        ...setup,
        stops: placeStops(stops),
    };
}

// ---------------------------------------------------------------- writing

/**
 * Writes a gradient as CSS.
 * @param {Gradient} gradient
 * @returns {string}
 */
export function formatGradient(gradient) {
    const { type, repeating, shape, size, blend } = gradient;
    const angle = `${round(wrap(gradient.angle))}deg`;
    const at = `at ${round(gradient.x)}% ${round(gradient.y)}%`;
    const setup = {
        linear: [angle],
        radial: [shape, size, at],
        conic: ['from', angle, at],
    }[type];
    if (blend) setup.push(`in ${blend}`);

    const stops = gradient.stops.map(
        ({ color, position }) => `${formatColor(color)} ${round(position)}%`,
    );
    const name = `${repeating ? 'repeating-' : ''}${type}-gradient`;
    return `${name}(${[setup.filter(Boolean).join(' '), ...stops].join(', ')})`;
}

/**
 * The same stops from left to right, for drawing along a bar.
 * @param {Gradient} gradient
 */
export function formatBar(gradient) {
    return formatGradient({ ...gradient, type: 'linear', repeating: false, angle: 90 });
}

// ---------------------------------------------------------------- mixing

// How far to turn from one hue to another
function hueStep(from, to, way) {
    const forward = wrap(to - from);
    if (way === 'increasing') return forward;
    if (way === 'decreasing') return forward ? forward - 360 : 0;
    const short = forward > 180 ? forward - 360 : forward;
    if (way !== 'longer' || forward === 0) return short;
    return short > 0 ? short - 360 : short + 360;
}

// Colors are mixed with their opacity already in them, as browsers do
function mix(one, two, share, blend) {
    const a = one.a + (two.a - one.a) * share;
    const between = (from, to) =>
        a ? (from * one.a * (1 - share) + to * two.a * share) / a : from + (to - from) * share;

    const [space, way] = blend.split(' ');
    if (space !== 'oklab' && space !== 'oklch') {
        return {
            r: between(one.r, two.r),
            g: between(one.g, two.g),
            b: between(one.b, two.b),
            a,
        };
    }

    const [from, to] = [rgbToOklab(one), rgbToOklab(two)];
    const mixed = { l: between(from.l, to.l), a: between(from.a, to.a), b: between(from.b, to.b) };
    if (space === 'oklch') {
        const chroma = [from, to].map((lab) => Math.hypot(lab.a, lab.b));
        let hues = [from, to].map((lab) => wrap((Math.atan2(lab.b, lab.a) * 180) / Math.PI));
        // A gray has no hue of its own, so it takes the other color's
        if (chroma[0] < 0.0001) hues = [hues[1], hues[1]];
        else if (chroma[1] < 0.0001) hues = [hues[0], hues[0]];
        const hue = ((hues[0] + hueStep(hues[0], hues[1], way) * share) * Math.PI) / 180;
        const strength = between(chroma[0], chroma[1]);
        mixed.a = Math.cos(hue) * strength;
        mixed.b = Math.sin(hue) * strength;
    }
    const rgb = oklabToRgb(mixed);
    const fit = (value) => Math.min(255, Math.max(0, value));
    return { r: fit(rgb.r), g: fit(rgb.g), b: fit(rgb.b), a };
}

/**
 * The color a gradient has at a position, for a new stop that doesn't change how it looks.
 * @param {Gradient} gradient
 * @param {number} position
 * @returns {RGBA}
 */
export function colorAt({ stops, blend }, position) {
    const next = stops.findIndex((stop) => stop.position > position);
    if (next === 0) return { ...stops[0].color };
    if (next < 0) return { ...stops.at(-1).color };
    const [one, two] = [stops[next - 1], stops[next]];
    const share = (position - one.position) / (two.position - one.position);
    return mix(one.color, two.color, share, blend);
}
