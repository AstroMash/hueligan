/**
 * Huetils - A color utility library for JavaScript
 *
 * Usage example:
---

import Huetils from './Huetils';

// Creating instances
const colorFromHex = Huetils.fromHex('#FF5733');
const colorFromRgb = Huetils.fromRgb(255, 87, 51);

// Manipulating colors
const lighterColor = colorFromHex.lighten(0.2);
const saturatedColor = colorFromRgb.saturate(0.3);

// Converting colors
const hsl = colorFromHex.toHsl();
const hexString = colorFromRgb.toHex();

// Generating color schemes
const scheme = colorFromHex.generateScheme('analogous', { count: 5 });

// Method chaining
const newColor = colorFromHex.lighten(0.1).adjustHue(15).toHex();

// Shorthand example
import { hue } from './Huetils';

// Create a color from a hex string
const color = hue('#ff0000');

// Chain methods for manipulation
const newColor = hue('#ff0000').lighten(0.2).adjustHue(15).toHex();

// Create a color from an RGB object
const rgbColor = hue({ r: 255, g: 87, b: 51 });

// Generate a color scheme
const scheme = hue('#ff0000').generateScheme('analogous', { count: 5 });

---
 */

export type ColorFormat = 'rgb' | 'hsl' | 'hsv' | 'cmyk' | 'hex';

interface BaseColor {
    a?: number;
}

export interface ColorConfig {
    format?: ColorFormat;
    precision?: number;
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

export type ColorScheme =
    | 'complementary'
    | 'analogous'
    | 'triadic'
    | 'tetradic'
    | 'split-complementary'
    | 'monochromatic';

export interface SchemeConfig {
    count?: number; // Number of colors in the scheme
    variation?: number; // Variation in hue (0-1)
    saturation?: number; // Base saturation (0-1)
    lightness?: number; // Base lightness (0-1)
}

export class Huetils {
    private config: Required<ColorConfig>;
    // Kept unrounded, so a chain of changes doesn't drift. Rounded on the way out.
    private readonly currentColor: RGBColor;

    constructor(color?: Color | string, config?: ColorConfig) {
        this.config = {
            format: 'rgb',
            precision: 2,
            ...config,
        };

        if (typeof color === 'string') {
            this.currentColor = this.clampRgb(this.parseExact(color));
        } else if (color) {
            this.currentColor = this.clampRgb(this.ensureRGBColor(color));
        } else {
            // Initialize with black
            this.currentColor = { r: 0, g: 0, b: 0, a: 1 };
        }
    }

    // Static methods for creating instances
    static fromHex(hex: string, config?: ColorConfig): Huetils {
        return new Huetils(hex, config);
    }

    static fromRgb(
        r: number,
        g: number,
        b: number,
        a: number = 1,
        config?: ColorConfig
    ): Huetils {
        return new Huetils({ r, g, b, a }, config);
    }

    static fromHsl(
        h: number,
        s: number,
        l: number,
        a: number = 1,
        config?: ColorConfig
    ): Huetils {
        const huetils = new Huetils(undefined, config);
        const rgb = huetils.hslToRgb({ h, s, l, a });
        return new Huetils(rgb, config);
    }

    static fromColor(color: Color, config?: ColorConfig): Huetils {
        return new Huetils(color, config);
    }

    static random(config?: ColorConfig): Huetils {
        const randomColor: RGBColor = {
            r: Math.floor(Math.random() * 256),
            g: Math.floor(Math.random() * 256),
            b: Math.floor(Math.random() * 256),
            a: 1,
        };
        return new Huetils(randomColor, config);
    }

    // Parsing method
    public parse(input: string): RGBColor {
        return this.roundRgb(this.parseExact(input));
    }

    private parseExact(input: string): RGBColor {
        const text = input.trim().toLowerCase();
        if (text.startsWith('#')) {
            return this.hexToRgb(text);
        }

        const match = text.match(/^(rgb|hsl|hsv)a?\(([^()]*)\)$/);
        if (!match) {
            throw new Error('Unsupported color format');
        }

        // Commas, spaces and "/ alpha" are all allowed
        const parts = match[2].split(/[\s,/]+/).filter(Boolean);
        if (parts.length < 3 || parts.length > 4) {
            throw new Error('Invalid color: ' + input);
        }
        const a = parts[3] === undefined ? 1 : this.parseNumber(parts[3], 1);

        if (match[1] === 'rgb') {
            const [r, g, b] = parts
                .slice(0, 3)
                .map((part) => this.parseNumber(part, 255));
            return { r, g, b, a };
        }

        const h = this.parseHue(parts[0]);
        const s = this.parseNumber(parts[1], 100);
        const third = this.parseNumber(parts[2], 100);
        return match[1] === 'hsl'
            ? this.hslToRgb({ h, s, l: third, a })
            : this.hsvToRgb({ h, s, v: third, a });
    }

    // Reads "128" as it is, and "50%" as that share of max
    private parseNumber(text: string, max: number): number {
        if (!/^[+-]?(\d+\.?\d*|\.\d+)%?$/.test(text)) {
            throw new Error('Invalid number in color: ' + text);
        }
        const value = parseFloat(text);
        return text.endsWith('%') ? (value / 100) * max : value;
    }

    private parseHue(text: string): number {
        const match = text.match(/^(.*?)(deg|grad|rad|turn)?$/)!;
        const value = this.parseNumber(match[1], 360);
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

    public convert(format: ColorFormat): Color {
        switch (format) {
            case 'hex':
                return this.toHex();
            case 'rgb':
                return this.toRgb();
            case 'hsl':
                return this.toHsl();
            case 'hsv':
                return this.toHsv();
            case 'cmyk':
                return this.toCmyk();
            default:
                throw new Error('Unsupported color format');
        }
    }

    hue(value?: number): Huetils | number {
        if (value !== undefined) {
            const hsl = this.rgbToHsl(this.currentColor);
            hsl.h = value;
            const newColor = this.hslToRgb(hsl);
            return new Huetils(newColor, this.config);
        } else {
            return this.toHsl().h;
        }
    }

    saturation(value?: number): Huetils | number {
        if (value !== undefined) {
            const hsl = this.rgbToHsl(this.currentColor);
            hsl.s = value;
            const newColor = this.hslToRgb(hsl);
            return new Huetils(newColor, this.config);
        } else {
            return this.toHsl().s;
        }
    }

    lightness(value?: number): Huetils | number {
        if (value !== undefined) {
            const hsl = this.rgbToHsl(this.currentColor);
            hsl.l = value;
            const newColor = this.hslToRgb(hsl);
            return new Huetils(newColor, this.config);
        } else {
            return this.toHsl().l;
        }
    }

    alpha(value?: number): Huetils | number {
        if (value !== undefined) {
            return new Huetils({ ...this.currentColor, a: value }, this.config);
        } else {
            return this.currentColor.a ?? 1;
        }
    }

    red(value?: number): Huetils | number {
        if (value !== undefined) {
            return new Huetils({ ...this.currentColor, r: value }, this.config);
        } else {
            return Math.round(this.currentColor.r);
        }
    }

    green(value?: number): Huetils | number {
        if (value !== undefined) {
            return new Huetils({ ...this.currentColor, g: value }, this.config);
        } else {
            return Math.round(this.currentColor.g);
        }
    }

    blue(value?: number): Huetils | number {
        if (value !== undefined) {
            return new Huetils({ ...this.currentColor, b: value }, this.config);
        } else {
            return Math.round(this.currentColor.b);
        }
    }

    // Color conversion methods
    toRgb(): RGBColor {
        return this.roundRgb(this.currentColor);
    }

    toHsl(): HSLColor {
        const { h, s, l, a } = this.rgbToHsl(this.currentColor);
        return {
            h: Math.round(h) % 360,
            s: Math.round(s),
            l: Math.round(l),
            a,
        };
    }

    toHsv(): HSVColor {
        const { h, s, v, a } = this.rgbToHsv(this.currentColor);
        return {
            h: Math.round(h) % 360,
            s: Math.round(s),
            v: Math.round(v),
            a,
        };
    }

    toCmyk(): CMYKColor {
        return this.rgbToCmyk(this.currentColor);
    }

    toHex(): HexColor {
        const { r, g, b } = this.toRgb();
        return { hex: `#${[r, g, b].map(this.toHexPair).join('')}` };
    }

    // Same as toHex(), with the transparency on the end
    toHexa(): HexColor {
        const alpha = Math.round((this.currentColor.a ?? 1) * 255);
        return { hex: this.toHex().hex + this.toHexPair(alpha) };
    }

    private toHexPair(value: number): string {
        return value.toString(16).padStart(2, '0');
    }

    // Color manipulation methods (immutable)
    lighten(amount: number): Huetils {
        const hsl = this.rgbToHsl(this.currentColor);
        hsl.l = Math.max(0, Math.min(100, hsl.l + amount * 100));
        const newColor = this.hslToRgb(hsl);
        return new Huetils(newColor, this.config);
    }

    darken(amount: number): Huetils {
        return this.lighten(-amount);
    }

    saturate(amount: number): Huetils {
        const hsl = this.rgbToHsl(this.currentColor);
        hsl.s = Math.max(0, Math.min(100, hsl.s + amount * 100));
        const newColor = this.hslToRgb(hsl);
        return new Huetils(newColor, this.config);
    }

    desaturate(amount: number): Huetils {
        return this.saturate(-amount);
    }

    adjustHue(degrees: number): Huetils {
        const hsl = this.rgbToHsl(this.currentColor);
        hsl.h = hsl.h + degrees;
        const newColor = this.hslToRgb(hsl);
        return new Huetils(newColor, this.config);
    }

    // Color blending
    blend(color: Color | Huetils, amount: number): Huetils {
        const targetRgb =
            color instanceof Huetils
                ? color.currentColor
                : this.ensureRGBColor(color);
        const mix = (start: number, end: number) =>
            start + (end - start) * amount;
        const blendedColor: RGBColor = {
            r: mix(this.currentColor.r, targetRgb.r),
            g: mix(this.currentColor.g, targetRgb.g),
            b: mix(this.currentColor.b, targetRgb.b),
            a: parseFloat(
                mix(this.currentColor.a ?? 1, targetRgb.a ?? 1).toFixed(
                    this.config.precision
                )
            ),
        };
        return new Huetils(blendedColor, this.config);
    }

    // Color analysis methods
    getContrast(color: Color | Huetils): number {
        const rgb1 = this.toRgb();
        const rgb2 =
            color instanceof Huetils
                ? color.toRgb()
                : this.ensureRGBColor(color);

        const luminance = (rgb: RGBColor) => {
            const [r, g, b] = [rgb.r, rgb.g, rgb.b].map((c) => {
                c = c / 255;
                return c <= 0.03928
                    ? c / 12.92
                    : Math.pow((c + 0.055) / 1.055, 2.4);
            });
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };

        const l1 = luminance(rgb1);
        const l2 = luminance(rgb2);

        const brightest = Math.max(l1, l2);
        const darkest = Math.min(l1, l2);

        return (brightest + 0.05) / (darkest + 0.05);
    }

    getDistance(color: Color | Huetils): number {
        const rgb1 = this.toRgb();
        const rgb2 =
            color instanceof Huetils
                ? color.toRgb()
                : this.ensureRGBColor(color);
        return Math.sqrt(
            Math.pow(rgb1.r - rgb2.r, 2) +
                Math.pow(rgb1.g - rgb2.g, 2) +
                Math.pow(rgb1.b - rgb2.b, 2)
        );
    }

    isDark(): boolean {
        const { r, g, b } = this.currentColor;
        return (r * 0.299 + g * 0.587 + b * 0.114) / 255 < 0.5;
    }

    isLight(): boolean {
        return !this.isDark();
    }

    // Color scheme generation
    generateScheme(type: ColorScheme, config: SchemeConfig = {}): Huetils[] {
        const { count = 3 } = config;
        if (count <= 0) {
            throw new Error('Scheme count must be greater than 0');
        }

        // Convert current color to HSL for scheme generation
        const baseColor = this.rgbToHsl(this.currentColor);
        const schemes = this.getSchemeColors(baseColor, type, config);

        // Convert scheme colors to Huetils instances
        return schemes.map((color) => new Huetils(color, this.config));
    }

    private getSchemeColors(
        base: HSLColor,
        type: ColorScheme,
        config: SchemeConfig
    ): HSLColor[] {
        // Apply base configuration
        const finalConfig = {
            ...config,
            saturation:
                config.saturation !== undefined
                    ? config.saturation * 100
                    : base.s,
            lightness:
                config.lightness !== undefined
                    ? config.lightness * 100
                    : base.l,
        };

        switch (type) {
            case 'complementary':
                return this.generateComplementary(base, finalConfig);
            case 'analogous':
                return this.generateAnalogous(base, finalConfig);
            case 'triadic':
                return this.generateTriadic(base, finalConfig);
            case 'tetradic':
                return this.generateTetradic(base, finalConfig);
            case 'split-complementary':
                return this.generateSplitComplementary(base, finalConfig);
            case 'monochromatic':
                return this.generateMonochromatic(base, finalConfig);
            default:
                return [base];
        }
    }

    private generateComplementary(
        base: HSLColor,
        config: SchemeConfig
    ): HSLColor[] {
        const complementHsl = {
            h: (base.h + 180) % 360,
            s: config.saturation !== undefined ? config.saturation : base.s,
            l: config.lightness !== undefined ? config.lightness : base.l,
            a: base.a,
        };

        const baseHsl = {
            h: base.h,
            s: config.saturation !== undefined ? config.saturation : base.s,
            l: config.lightness !== undefined ? config.lightness : base.l,
            a: base.a,
        };

        return [baseHsl, complementHsl];
    }

    private generateAnalogous(
        base: HSLColor,
        config: SchemeConfig
    ): HSLColor[] {
        const { count = 3 } = config;
        const colors: HSLColor[] = [];
        const stepAngle = 30;
        const totalSpan = stepAngle * (count - 1);
        const startAngle = (base.h - totalSpan / 2 + 360) % 360;

        for (let i = 0; i < count; i++) {
            const hue = (startAngle + stepAngle * i) % 360;
            colors.push({
                h: hue,
                s: config.saturation !== undefined ? config.saturation : base.s,
                l: config.lightness !== undefined ? config.lightness : base.l,
                a: base.a,
            });
        }

        return colors;
    }

    private generateTriadic(base: HSLColor, config: SchemeConfig): HSLColor[] {
        return [
            {
                h: base.h,
                s: config.saturation !== undefined ? config.saturation : base.s,
                l: config.lightness !== undefined ? config.lightness : base.l,
                a: base.a,
            },
            {
                h: (base.h + 120) % 360,
                s: config.saturation !== undefined ? config.saturation : base.s,
                l: config.lightness !== undefined ? config.lightness : base.l,
                a: base.a,
            },
            {
                h: (base.h + 240) % 360,
                s: config.saturation !== undefined ? config.saturation : base.s,
                l: config.lightness !== undefined ? config.lightness : base.l,
                a: base.a,
            },
        ];
    }

    private generateTetradic(base: HSLColor, config: SchemeConfig): HSLColor[] {
        return [
            {
                h: base.h,
                s: config.saturation !== undefined ? config.saturation : base.s,
                l: config.lightness !== undefined ? config.lightness : base.l,
                a: base.a,
            },
            {
                h: (base.h + 90) % 360,
                s: config.saturation !== undefined ? config.saturation : base.s,
                l: config.lightness !== undefined ? config.lightness : base.l,
                a: base.a,
            },
            {
                h: (base.h + 180) % 360,
                s: config.saturation !== undefined ? config.saturation : base.s,
                l: config.lightness !== undefined ? config.lightness : base.l,
                a: base.a,
            },
            {
                h: (base.h + 270) % 360,
                s: config.saturation !== undefined ? config.saturation : base.s,
                l: config.lightness !== undefined ? config.lightness : base.l,
                a: base.a,
            },
        ];
    }

    private generateSplitComplementary(
        base: HSLColor,
        config: SchemeConfig
    ): HSLColor[] {
        const variation =
            config.variation !== undefined ? config.variation * 360 : 30;
        const complementary = (base.h + 180) % 360;
        return [
            {
                h: base.h,
                s: config.saturation !== undefined ? config.saturation : base.s,
                l: config.lightness !== undefined ? config.lightness : base.l,
                a: base.a,
            },
            {
                h: (complementary - variation + 360) % 360,
                s: config.saturation !== undefined ? config.saturation : base.s,
                l: config.lightness !== undefined ? config.lightness : base.l,
                a: base.a,
            },
            {
                h: (complementary + variation) % 360,
                s: config.saturation !== undefined ? config.saturation : base.s,
                l: config.lightness !== undefined ? config.lightness : base.l,
                a: base.a,
            },
        ];
    }

    private generateMonochromatic(
        base: HSLColor,
        config: SchemeConfig
    ): HSLColor[] {
        const { count = 5 } = config;
        const colors: HSLColor[] = [];
        const baseL =
            config.lightness !== undefined ? config.lightness : base.l;
        const s = config.saturation !== undefined ? config.saturation : base.s;
        const step = baseL / count;

        for (let i = 0; i < count; i++) {
            const l = Math.max(0, Math.min(100, baseL - step * i));
            colors.push({
                h: base.h,
                s: s,
                l: l,
                a: base.a,
            });
        }

        return colors;
    }

    // String representation
    toString(format: ColorFormat = 'rgb'): string {
        switch (format) {
            case 'rgb':
                const { r, g, b, a } = this.toRgb();
                return a !== undefined && a < 1
                    ? `rgba(${r}, ${g}, ${b}, ${a.toFixed(2)})`
                    : `rgb(${r}, ${g}, ${b})`;
            case 'hsl':
                const hsl = this.toHsl();
                return hsl.a !== undefined && hsl.a < 1
                    ? `hsla(${hsl.h}, ${hsl.s}%, ${hsl.l}%, ${hsl.a.toFixed(
                          2
                      )})`
                    : `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
            case 'hex':
                return this.toHex().hex;
            default:
                throw new Error('Unsupported format');
        }
    }

    // Private helper methods
    private roundRgb({ r, g, b, a }: RGBColor): RGBColor {
        return { r: Math.round(r), g: Math.round(g), b: Math.round(b), a };
    }

    private clampRgb({ r, g, b, a }: RGBColor): RGBColor {
        const clamp = (value: number, max: number) =>
            Math.max(0, Math.min(max, value));
        return {
            r: clamp(r, 255),
            g: clamp(g, 255),
            b: clamp(b, 255),
            a: clamp(a ?? 1, 1),
        };
    }

    private hexToRgb(hex: string): RGBColor {
        const sanitizedHex = hex.replace('#', '');
        if (!/^[0-9a-f]+$/i.test(sanitizedHex)) {
            throw new Error('Invalid HEX color.');
        }
        const length = sanitizedHex.length;

        let r,
            g,
            b,
            a = 1;

        if (length === 8) {
            // RRGGBBAA
            r = parseInt(sanitizedHex.slice(0, 2), 16);
            g = parseInt(sanitizedHex.slice(2, 4), 16);
            b = parseInt(sanitizedHex.slice(4, 6), 16);
            a = parseInt(sanitizedHex.slice(6, 8), 16) / 255;
        } else if (length === 6) {
            // RRGGBB
            r = parseInt(sanitizedHex.slice(0, 2), 16);
            g = parseInt(sanitizedHex.slice(2, 4), 16);
            b = parseInt(sanitizedHex.slice(4, 6), 16);
        } else if (length === 4) {
            // RGBA
            r = parseInt(sanitizedHex[0] + sanitizedHex[0], 16);
            g = parseInt(sanitizedHex[1] + sanitizedHex[1], 16);
            b = parseInt(sanitizedHex[2] + sanitizedHex[2], 16);
            a = parseInt(sanitizedHex[3] + sanitizedHex[3], 16) / 255;
        } else if (length === 3) {
            // RGB
            r = parseInt(sanitizedHex[0] + sanitizedHex[0], 16);
            g = parseInt(sanitizedHex[1] + sanitizedHex[1], 16);
            b = parseInt(sanitizedHex[2] + sanitizedHex[2], 16);
        } else {
            throw new Error('Invalid HEX color.');
        }

        // Ensure the alpha is rounded to 2 decimal places
        a = parseFloat(a.toFixed(2));

        return { r, g, b, a };
    }

    private rgbToHsl(rgb: RGBColor): HSLColor {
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

    private wrapHue(degrees: number): number {
        return ((degrees % 360) + 360) % 360;
    }

    private hslToRgb(hsl: HSLColor): RGBColor {
        const h = this.wrapHue(hsl.h) / 360;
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

    private rgbToHsv(rgb: RGBColor): HSVColor {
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

    private rgbToCmyk(rgb: RGBColor): CMYKColor {
        let { r, g, b } = rgb;
        // Normalize RGB values to 0-1 range
        r /= 255;
        g /= 255;
        b /= 255;

        // Calculate CMYK values
        let k = 1 - Math.max(r, g, b);
        let c = (1 - r - k) / (1 - k);
        let m = (1 - g - k) / (1 - k);
        let y = (1 - b - k) / (1 - k);

        // Handle edge case where k = 1
        if (k === 1) {
            c = 0;
            m = 0;
            y = 0;
        }

        // Return CMYK values as an array
        return {
            c: Math.round(c * 100),
            m: Math.round(m * 100),
            y: Math.round(y * 100),
            k: Math.round(k * 100),
        };
    }

    // Utility methods
    private ensureRGBColor(color: Color): RGBColor {
        if (this.isRGBColor(color)) {
            return color;
        }
        if (this.isHSLColor(color)) {
            return this.hslToRgb(color);
        }
        if (this.isHSVColor(color)) {
            return this.hsvToRgb(color);
        }
        if ('hex' in color) {
            return this.hexToRgb(color.hex);
        }
        if ('c' in color && 'm' in color && 'y' in color && 'k' in color) {
            return this.cmykToRgb(color);
        }
        throw new Error('Unsupported color format');
    }

    private isRGBColor(color: Color): color is RGBColor {
        return 'r' in color && 'g' in color && 'b' in color;
    }

    private isHSLColor(color: Color): color is HSLColor {
        return 'h' in color && 's' in color && 'l' in color;
    }

    private isHSVColor(color: Color): color is HSVColor {
        return 'h' in color && 's' in color && 'v' in color;
    }

    private hsvToRgb(hsv: HSVColor): RGBColor {
        const h = this.wrapHue(hsv.h) / 360;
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

    private cmykToRgb({ c, m, y, k }: CMYKColor): RGBColor {
        const channel = (ink: number) => 255 * (1 - ink / 100) * (1 - k / 100);
        return { r: channel(c), g: channel(m), b: channel(y), a: 1 };
    }
}

// Short alias for creating instances
export function hue(color: Color | string, config?: ColorConfig): Huetils {
    return new Huetils(color, config);
}

export default Huetils;
