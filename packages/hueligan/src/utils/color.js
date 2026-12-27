// Some of these conversions are adapted from Pickr (MIT). See THIRD-PARTY.md.

// Enhanced color utils with parsing, formatting, and manipulation
// Supports HSV, RGB, HSL, HEX, and RGBA/HSLA/HEXA formats

export class ColorUtils {
    // HSV to other formats
    static hsvToRgb(h, s, v) {
        h = (h / 360) * 6;
        s = s / 100;
        v = v / 100;

        const chroma = Math.floor(h);
        const remainder = h - chroma;
        const p = v * (1 - s);
        const q = v * (1 - remainder * s);
        const t = v * (1 - (1 - remainder) * s);
        const mod = chroma % 6;

        const r = [v, q, p, p, t, v][mod];
        const g = [t, v, v, q, p, p][mod];
        const b = [p, p, t, v, v, q][mod];

        return {
            r: Math.round(r * 255),
            g: Math.round(g * 255),
            b: Math.round(b * 255),
        };
    }

    static hsvToHsl(h, s, v) {
        s = s / 100;
        v = v / 100;

        const lightness = ((2 - s) * v) / 2;
        let saturation = s;

        if (lightness !== 0) {
            if (lightness === 1) {
                saturation = 0;
            } else if (lightness < 0.5) {
                saturation = (s * v) / (2 * lightness);
            } else {
                saturation = (s * v) / (2 - 2 * lightness);
            }
        }

        return {
            h: h,
            s: saturation * 100,
            l: lightness * 100,
        };
    }

    static hsvToHex(h, s, v) {
        const rgb = this.hsvToRgb(h, s, v);
        return this.rgbToHex(rgb.r, rgb.g, rgb.b);
    }

    static hsvToHexa(h, s, v, a) {
        const hex = this.hsvToHex(h, s, v);
        const alpha = Math.round(a * 255);
        const alphaHex = alpha.toString(16).padStart(2, '0');
        return hex + alphaHex.toUpperCase();
    }

    // RGB to other formats
    static rgbToHsv(r, g, b) {
        r = r / 255;
        g = g / 255;
        b = b / 255;

        const min = Math.min(r, g, b);
        const max = Math.max(r, g, b);
        const delta = max - min;
        let h, s;
        const v = max;

        if (delta === 0) {
            h = s = 0;
        } else {
            s = delta / max;
            const deltaR = ((max - r) / 6 + delta / 2) / delta;
            const deltaG = ((max - g) / 6 + delta / 2) / delta;
            const deltaB = ((max - b) / 6 + delta / 2) / delta;

            if (r === max) {
                h = deltaB - deltaG;
            } else if (g === max) {
                h = 1 / 3 + deltaR - deltaB;
            } else if (b === max) {
                h = 2 / 3 + deltaG - deltaR;
            }

            if (h < 0) h += 1;
            if (h > 1) h -= 1;
        }

        return {
            h: h * 360,
            s: s * 100,
            v: v * 100,
        };
    }

    static rgbToHex(r, g, b) {
        const toHex = (n) => {
            const hex = Math.round(n).toString(16).padStart(2, '0');
            return hex.toUpperCase();
        };
        return toHex(r) + toHex(g) + toHex(b);
    }

    static rgbToHsl(r, g, b) {
        const hsv = this.rgbToHsv(r, g, b);
        return this.hsvToHsl(hsv.h, hsv.s, hsv.v);
    }

    // HSL to other formats
    static hslToHsv(h, s, l) {
        s = s / 100;
        l = l / 100;

        s *= l < 0.5 ? l : 1 - l;
        const newSaturation = ((2 * s) / (l + s)) * 100;
        const newValue = (l + s) * 100;

        return {
            h: h,
            s: isNaN(newSaturation) ? 0 : newSaturation,
            v: newValue,
        };
    }

    static hslToRgb(h, s, l) {
        const hsv = this.hslToHsv(h, s, l);
        return this.hsvToRgb(hsv.h, hsv.s, hsv.v);
    }

    // HEX to other formats
    static hexToRgb(hex) {
        // Remove # if present
        if (hex.charAt(0) === '#') {
            hex = hex.substr(1);
        }

        // Handle 3-character hex
        if (hex.length === 3) {
            hex = hex
                .split('')
                .map((char) => char + char)
                .join('');
        }

        const r = parseInt(hex.substr(0, 2), 16);
        const g = parseInt(hex.substr(2, 2), 16);
        const b = parseInt(hex.substr(4, 2), 16);

        return { r, g, b };
    }

    static hexToHsv(hex) {
        const rgb = this.hexToRgb(hex);
        return this.rgbToHsv(rgb.r, rgb.g, rgb.b);
    }

    static hexaToRgba(hex) {
        // Remove # if present
        if (hex.charAt(0) === '#') {
            hex = hex.substr(1);
        }

        // Handle 4-character hex (#RGBA)
        if (hex.length === 4) {
            hex = hex
                .split('')
                .map((char) => char + char)
                .join('');
        }

        const r = parseInt(hex.substr(0, 2), 16);
        const g = parseInt(hex.substr(2, 2), 16);
        const b = parseInt(hex.substr(4, 2), 16);
        const a = hex.length >= 8 ? parseInt(hex.substr(6, 2), 16) : 255;

        return { r, g, b, a };
    }

    // Parse any color format
    static parseColor(color) {
        // Default color
        let hsv = { h: 0, s: 0, v: 100, a: 1 };

        // Handle null/undefined
        if (color == null) {
            return hsv;
        }

        if (typeof color === 'string') {
            color = color.trim();

            // HEX format
            if (color.startsWith('#')) {
                if (color.length === 9 || color.length === 5) {
                    // HEXA format
                    const rgba = this.hexaToRgba(color);
                    const hsvColor = this.rgbToHsv(rgba.r, rgba.g, rgba.b);
                    hsv = { ...hsvColor, a: rgba.a / 255 };
                } else {
                    // Regular HEX
                    hsv = { ...this.hexToHsv(color), a: 1 };
                }
            }
            // RGB format
            else if (color.startsWith('rgb')) {
                const match = color.match(/rgba?\(([^)]+)\)/);
                if (match) {
                    const values = match[1].split(',').map((v) => parseFloat(v.trim()));
                    const hsvColor = this.rgbToHsv(values[0], values[1], values[2]);
                    hsv = { ...hsvColor, a: values[3] !== undefined ? values[3] : 1 };
                }
            }
            // HSL format
            else if (color.startsWith('hsl')) {
                const match = color.match(/hsla?\(([^)]+)\)/);
                if (match) {
                    const values = match[1].split(',').map((v) => parseFloat(v.trim()));
                    const hsvColor = this.hslToHsv(values[0], values[1], values[2]);
                    hsv = { ...hsvColor, a: values[3] !== undefined ? values[3] : 1 };
                }
            }
            // HSV format
            else if (color.startsWith('hsv')) {
                const match = color.match(/hsva?\(([^)]+)\)/);
                if (match) {
                    const values = match[1].split(',').map((v) => parseFloat(v.trim()));
                    hsv = {
                        h: values[0],
                        s: values[1],
                        v: values[2],
                        a: values[3] !== undefined ? values[3] : 1,
                    };
                }
            }
            // Try parsing as hex without #
            else if (/^[0-9A-Fa-f]{3,8}$/.test(color)) {
                if (color.length === 8 || color.length === 4) {
                    // HEXA format without #
                    const rgba = this.hexaToRgba(color);
                    const hsvColor = this.rgbToHsv(rgba.r, rgba.g, rgba.b);
                    hsv = { ...hsvColor, a: rgba.a / 255 };
                } else {
                    // Regular HEX without #
                    hsv = { ...this.hexToHsv(color), a: 1 };
                }
            }
        }
        // Object format
        else if (typeof color === 'object' && color !== null) {
            if ('r' in color && 'g' in color && 'b' in color) {
                const hsvColor = this.rgbToHsv(color.r, color.g, color.b);
                hsv = { ...hsvColor, a: color.a !== undefined ? color.a : 1 };
            } else if ('h' in color && 's' in color) {
                if ('v' in color) {
                    hsv = { ...color };
                    if (!('a' in hsv)) hsv.a = 1;
                } else if ('l' in color) {
                    hsv = { ...this.hslToHsv(color.h, color.s, color.l), a: color.a ?? 1 };
                }
            }
        }

        return hsv;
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
