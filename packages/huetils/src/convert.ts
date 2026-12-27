/**
 * The conversions on their own, for when you don't need the rest of Huetils.
 * Nothing here is rounded, so going there and back gives the same color.
 */

interface BaseColor {
    a?: number;
}

export interface RGBColor extends BaseColor {
    r: number;
    g: number;
    b: number;
}

export interface HSLColor extends BaseColor {
    h: number;
    s: number;
    l: number;
}

export interface HSVColor extends BaseColor {
    h: number;
    s: number;
    v: number;
}

export interface CMYKColor {
    c: number;
    m: number;
    y: number;
    k: number;
}

export interface HexColor {
    hex: string;
}

export type Color = RGBColor | HSLColor | HSVColor | CMYKColor | HexColor;

export function rgbToHsl(rgb: RGBColor): HSLColor {
    const r = rgb.r / 255;
    const g = rgb.g / 255;
    const b = rgb.b / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

        switch (max) {
            case r:
                h = (g - b) / d + (g < b ? 6 : 0);
                break;
            case g:
                h = (b - r) / d + 2;
                break;
            case b:
                h = (r - g) / d + 4;
                break;
        }

        h *= 60;
    }

    return {
        h,
        s: s * 100,
        l: l * 100,
        a: rgb.a,
    };
}

export function hslToRgb(hsl: HSLColor): RGBColor {
    const h = wrapHue(hsl.h) / 360;
    const s = hsl.s / 100;
    const l = hsl.l / 100;

    let r, g, b;

    if (s === 0) {
        r = g = b = l; // achromatic
    } else {
        const hue2rgb = (p: number, q: number, t: number) => {
            if (t < 0) t += 1;
            if (t > 1) t -= 1;
            if (t < 1 / 6) return p + (q - p) * 6 * t;
            if (t < 1 / 2) return q;
            if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
            return p;
        };

        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;

        r = hue2rgb(p, q, h + 1 / 3);
        g = hue2rgb(p, q, h);
        b = hue2rgb(p, q, h - 1 / 3);
    }

    return {
        r: r * 255,
        g: g * 255,
        b: b * 255,
        a: hsl.a,
    };
}

export function rgbToHsv(rgb: RGBColor): HSVColor {
    const r = rgb.r / 255;
    const g = rgb.g / 255;
    const b = rgb.b / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;

    let h = 0;
    const s = max === 0 ? 0 : d / max;
    const v = max;

    if (d !== 0) {
        switch (max) {
            case r:
                h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
                break;
            case g:
                h = ((b - r) / d + 2) * 60;
                break;
            case b:
                h = ((r - g) / d + 4) * 60;
                break;
        }
    }

    return {
        h,
        s: s * 100,
        v: v * 100,
        a: rgb.a,
    };
}

export function hsvToRgb(hsv: HSVColor): RGBColor {
    const h = wrapHue(hsv.h) / 360;
    const s = hsv.s / 100;
    const v = hsv.v / 100;
    const a = hsv.a ?? 1;

    let r, g, b;

    const i = Math.floor(h * 6);
    const f = h * 6 - i;
    const p = v * (1 - s);
    const q = v * (1 - f * s);
    const t = v * (1 - (1 - f) * s);

    switch (i % 6) {
        case 0:
            r = v;
            g = t;
            b = p;
            break;
        case 1:
            r = q;
            g = v;
            b = p;
            break;
        case 2:
            r = p;
            g = v;
            b = t;
            break;
        case 3:
            r = p;
            g = q;
            b = v;
            break;
        case 4:
            r = t;
            g = p;
            b = v;
            break;
        case 5:
            r = v;
            g = p;
            b = q;
            break;
        default:
            r = 0;
            g = 0;
            b = 0;
    }

    return {
        r: r * 255,
        g: g * 255,
        b: b * 255,
        a,
    };
}

// Straight across, so a gray keeps its hue
export function hsvToHsl({ h, s, v, a }: HSVColor): HSLColor {
    const l = v * (1 - s / 200);
    const room = Math.min(l, 100 - l);
    return { h, s: room > 0 ? ((v - l) / room) * 100 : 0, l, a };
}

export function hslToHsv({ h, s, l, a }: HSLColor): HSVColor {
    const v = l + (s / 100) * Math.min(l, 100 - l);
    return { h, s: v > 0 ? 200 * (1 - l / v) : 0, v, a };
}

export function hexToRgb(hex: string): RGBColor {
    const digits = hex.replace('#', '');
    if (!/^([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(digits)) {
        throw new Error('Invalid HEX color.');
    }
    const pairs =
        digits.length < 6
            ? [...digits].map((digit) => digit + digit)
            : digits.match(/../g)!;
    const [r, g, b, a = 255] = pairs.map((pair) => parseInt(pair, 16));
    return { r, g, b, a: a / 255 };
}

/**
 * Reads hex, rgb(), hsl() and hsv(), and gives the color in the same terms it
 * was written in. Throws if it isn't a color.
 */
export function readColor(input: string): RGBColor | HSLColor | HSVColor {
    const text = input.trim().toLowerCase();
    if (text.startsWith('#')) return hexToRgb(text);

    const match = text.match(/^(rgb|hsl|hsv)a?\(([^()]*)\)$/);
    if (!match) throw new Error('Unsupported color format');

    // Commas, spaces and "/ alpha" are all allowed
    const parts = match[2].split(/[\s,/]+/).filter(Boolean);
    if (parts.length < 3 || parts.length > 4) {
        throw new Error('Invalid color: ' + input);
    }
    const a = parts[3] === undefined ? 1 : readNumber(parts[3], 1);

    if (match[1] === 'rgb') {
        const [r, g, b] = parts.slice(0, 3).map((part) => readNumber(part, 255));
        return { r, g, b, a };
    }

    const h = readHue(parts[0]);
    const s = readNumber(parts[1], 100);
    const third = readNumber(parts[2], 100);
    return match[1] === 'hsl' ? { h, s, l: third, a } : { h, s, v: third, a };
}

// Reads "128" as it is, and "50%" as that share of max
function readNumber(text: string, max: number): number {
    if (!/^[+-]?(\d+\.?\d*|\.\d+)%?$/.test(text)) {
        throw new Error('Invalid number in color: ' + text);
    }
    const value = parseFloat(text);
    return text.endsWith('%') ? (value / 100) * max : value;
}

function readHue(text: string): number {
    const match = text.match(/^(.*?)(deg|grad|rad|turn)?$/)!;
    const value = readNumber(match[1], 360);
    switch (match[2]) {
        case 'turn':
            return value * 360;
        case 'rad':
            return (value * 180) / Math.PI;
        case 'grad':
            return value * 0.9;
        default:
            return value;
    }
}

function wrapHue(degrees: number): number {
    return ((degrees % 360) + 360) % 360;
}
