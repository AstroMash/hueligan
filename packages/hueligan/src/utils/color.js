import * as huetils from '@hueligan/huetils';

const WHITE = { h: 0, s: 0, v: 100, a: 1 };

const inRange = (value, max) => Math.min(max, Math.max(0, value));

// Any of huetils' color objects as hsv. The numbers aren't rounded, so the
// thumbs stay where they were put.
function toHsv(color) {
    const a = color.a ?? 1;
    if ('v' in color) return { ...color, a };
    return { ...('l' in color ? huetils.hslToHsv(color) : huetils.rgbToHsv(color)), a };
}

/**
 * Reads a color someone wrote. Gives null for anything that isn't one.
 */
export function readColor(text) {
    const clean = text.trim();
    try {
        const { h, s, v, a } = toHsv(
            huetils.readColor(/^[\da-f]+$/i.test(clean) ? `#${clean}` : clean)
        );
        return { h: h < 0 || h > 360 ? ((h % 360) + 360) % 360 : h, s, v, a };
    } catch {
        return null;
    }
}

// The picker's color functions. The math is huetils'.
export class ColorUtils {
    // HSV to other formats
    static hsvToRgb(h, s, v) {
        const { r, g, b } = huetils.hsvToRgb({ h, s, v });
        return { r: Math.round(r), g: Math.round(g), b: Math.round(b) };
    }

    static hsvToHsl(h, s, v) {
        const hsl = huetils.hsvToHsl({ h, s, v });
        return { h, s: hsl.s, l: hsl.l };
    }

    static hsvToHex(h, s, v) {
        const rgb = this.hsvToRgb(h, s, v);
        return this.rgbToHex(rgb.r, rgb.g, rgb.b);
    }

    static hsvToHexa(h, s, v, a) {
        const alpha = Math.round(a * 255);
        return this.hsvToHex(h, s, v) + alpha.toString(16).padStart(2, '0').toUpperCase();
    }

    // RGB to other formats
    static rgbToHsv(r, g, b) {
        const { h, s, v } = huetils.rgbToHsv({ r: Number(r), g: Number(g), b: Number(b) });
        return { h, s, v };
    }

    static rgbToHex(r, g, b) {
        return [r, g, b]
            .map((n) => Math.round(n).toString(16).padStart(2, '0').toUpperCase())
            .join('');
    }

    static rgbToHsl(r, g, b) {
        const { h, s, l } = huetils.rgbToHsl({ r, g, b });
        return { h, s, l };
    }

    // HSL to other formats
    static hslToHsv(h, s, l) {
        const hsv = huetils.hslToHsv({ h, s, l });
        return { h, s: hsv.s, v: hsv.v };
    }

    static hslToRgb(h, s, l) {
        const hsv = this.hslToHsv(h, s, l);
        return this.hsvToRgb(hsv.h, hsv.s, hsv.v);
    }

    // HEX to other formats
    static hexToRgb(hex) {
        const { r, g, b } = huetils.hexToRgb(hex);
        return { r, g, b };
    }

    static hexToHsv(hex) {
        const rgb = this.hexToRgb(hex);
        return this.rgbToHsv(rgb.r, rgb.g, rgb.b);
    }

    // Here alpha is 0 to 255, like the others
    static hexaToRgba(hex) {
        const { r, g, b, a } = huetils.hexToRgb(hex);
        return { r, g, b, a: Math.round(a * 255) };
    }

    // Reads text or an object. Anything that isn't a color comes out white.
    static parseColor(color) {
        let hsv = null;
        if (typeof color === 'string') {
            hsv = readColor(color);
        } else if (Object(color) === color && ('r' in color || 'v' in color || 'l' in color)) {
            hsv = toHsv(color);
        }
        if (!hsv) return { ...WHITE };

        return {
            h: hsv.h,
            s: inRange(hsv.s, 100),
            v: inRange(hsv.v, 100),
            a: inRange(hsv.a, 1),
        };
    }

    // Two decimals, or three when two would come back as a different color
    static formatAlpha(alpha = 1) {
        const short = Math.round(alpha * 100) / 100;
        const same = Math.round(short * 255) === Math.round(alpha * 255);
        return same ? short : Math.round(alpha * 1000) / 1000;
    }

    // Format color for output
    static formatColor(hsv, format = 'hex') {
        switch (format) {
            case 'hex':
                return '#' + this.hsvToHex(hsv.h, hsv.s, hsv.v);

            case 'hexa':
                return '#' + this.hsvToHexa(hsv.h, hsv.s, hsv.v, hsv.a ?? 1);

            case 'rgb': {
                const rgb = this.hsvToRgb(hsv.h, hsv.s, hsv.v);
                return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
            }
            case 'rgba': {
                const rgba = this.hsvToRgb(hsv.h, hsv.s, hsv.v);
                return `rgba(${rgba.r}, ${rgba.g}, ${rgba.b}, ${this.formatAlpha(hsv.a)})`;
            }
            case 'hsl': {
                const hsl = this.hsvToHsl(hsv.h, hsv.s, hsv.v);
                return `hsl(${Math.round(hsl.h)}, ${Math.round(hsl.s)}%, ${Math.round(hsl.l)}%)`;
            }
            case 'hsla': {
                const hsla = this.hsvToHsl(hsv.h, hsv.s, hsv.v);
                return `hsla(${Math.round(hsla.h)}, ${Math.round(hsla.s)}%, ${Math.round(hsla.l)}%, ${this.formatAlpha(hsv.a)})`;
            }
            case 'hsv':
                return `hsv(${Math.round(hsv.h)}, ${Math.round(hsv.s)}%, ${Math.round(hsv.v)}%)`;

            case 'hsva':
                return `hsva(${Math.round(hsv.h)}, ${Math.round(hsv.s)}%, ${Math.round(hsv.v)}%, ${this.formatAlpha(hsv.a)})`;

            default:
                return '#' + this.hsvToHex(hsv.h, hsv.s, hsv.v);
        }
    }

    static isSameColor(a, b) {
        if (!a || !b) return false;
        const r = (x) => Math.round(x);
        const ra = (x) => Math.round((x ?? 1) * 100);
        return (
            r(a.h) === r(b.h) &&
            r(a.s) === r(b.s) &&
            r(a.v) === r(b.v) &&
            // treat missing alpha as 1 (opaque)
            (a.a === undefined || b.a === undefined || ra(a.a) === ra(b.a))
        );
    }

    static degreesToRadians(degrees) {
        return degrees * (Math.PI / 180);
    }

    static radiansToDegrees(radians) {
        return radians * (180 / Math.PI);
    }

    static getBoundingBox(element) {
        const rect = element.getBoundingClientRect();
        return {
            top: rect.top + (window.pageYOffset || document.documentElement.scrollTop),
            left: rect.left + (window.pageXOffset || document.documentElement.scrollLeft),
            width: rect.width,
            height: rect.height,
        };
    }

    static countDecimals(value) {
        if (Math.floor(value.valueOf()) === value.valueOf()) return 0;
        return value.toString().split('.')[1]?.length || 0;
    }

    static round(number, decimals) {
        const result = Number(Math.round(number + 'e' + decimals) + 'e-' + decimals);
        return isNaN(result) ? 0 : result;
    }

    // Color manipulation utilities
    static lighten(hsv, amount = 10) {
        return {
            ...hsv,
            v: Math.min(100, hsv.v + amount),
        };
    }

    static darken(hsv, amount = 10) {
        return {
            ...hsv,
            v: Math.max(0, hsv.v - amount),
        };
    }

    static saturate(hsv, amount = 10) {
        return {
            ...hsv,
            s: Math.min(100, hsv.s + amount),
        };
    }

    static desaturate(hsv, amount = 10) {
        return {
            ...hsv,
            s: Math.max(0, hsv.s - amount),
        };
    }

    static rotate(hsv, degrees) {
        return {
            ...hsv,
            h: (hsv.h + degrees + 360) % 360,
        };
    }

    static complement(hsv) {
        return this.rotate(hsv, 180);
    }

    static triadic(hsv) {
        return [hsv, this.rotate(hsv, 120), this.rotate(hsv, 240)];
    }

    static tetradic(hsv) {
        return [hsv, this.rotate(hsv, 90), this.rotate(hsv, 180), this.rotate(hsv, 270)];
    }

    static analogous(hsv, degrees = 30) {
        return [this.rotate(hsv, -degrees), hsv, this.rotate(hsv, degrees)];
    }
}
