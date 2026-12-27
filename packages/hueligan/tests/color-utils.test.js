import { ColorUtils } from '../src/utils/color.js';
import { describe, test, expect } from '@jest/globals';

describe('ColorUtils', () => {
    describe('HSV to RGB conversion', () => {
        test('converts pure red', () => {
            const rgb = ColorUtils.hsvToRgb(0, 100, 100);
            expect(rgb).toEqual({ r: 255, g: 0, b: 0 });
        });

        test('converts pure green', () => {
            const rgb = ColorUtils.hsvToRgb(120, 100, 100);
            expect(rgb).toEqual({ r: 0, g: 255, b: 0 });
        });

        test('converts pure blue', () => {
            const rgb = ColorUtils.hsvToRgb(240, 100, 100);
            expect(rgb).toEqual({ r: 0, g: 0, b: 255 });
        });

        test('converts white', () => {
            const rgb = ColorUtils.hsvToRgb(0, 0, 100);
            expect(rgb).toEqual({ r: 255, g: 255, b: 255 });
        });

        test('converts black', () => {
            const rgb = ColorUtils.hsvToRgb(0, 0, 0);
            expect(rgb).toEqual({ r: 0, g: 0, b: 0 });
        });

        test('converts gray', () => {
            const rgb = ColorUtils.hsvToRgb(0, 0, 50);
            expect(rgb).toEqual({ r: 128, g: 128, b: 128 });
        });
    });

    describe('RGB to HSV conversion', () => {
        test('converts pure red', () => {
            const hsv = ColorUtils.rgbToHsv(255, 0, 0);
            expect(hsv.h).toBeCloseTo(0);
            expect(hsv.s).toBeCloseTo(100);
            expect(hsv.v).toBeCloseTo(100);
        });

        test('converts pure green', () => {
            const hsv = ColorUtils.rgbToHsv(0, 255, 0);
            expect(hsv.h).toBeCloseTo(120);
            expect(hsv.s).toBeCloseTo(100);
            expect(hsv.v).toBeCloseTo(100);
        });

        test('converts pure blue', () => {
            const hsv = ColorUtils.rgbToHsv(0, 0, 255);
            expect(hsv.h).toBeCloseTo(240);
            expect(hsv.s).toBeCloseTo(100);
            expect(hsv.v).toBeCloseTo(100);
        });

        test('converts white', () => {
            const hsv = ColorUtils.rgbToHsv(255, 255, 255);
            expect(hsv.s).toBeCloseTo(0);
            expect(hsv.v).toBeCloseTo(100);
        });

        test('converts black', () => {
            const hsv = ColorUtils.rgbToHsv(0, 0, 0);
            expect(hsv.s).toBeCloseTo(0);
            expect(hsv.v).toBeCloseTo(0);
        });
    });

    describe('HSV to HEX conversion', () => {
        test('converts red to hex', () => {
            const hex = ColorUtils.hsvToHex(0, 100, 100);
            expect(hex).toBe('FF0000');
        });

        test('converts green to hex', () => {
            const hex = ColorUtils.hsvToHex(120, 100, 100);
            expect(hex).toBe('00FF00');
        });

        test('converts blue to hex', () => {
            const hex = ColorUtils.hsvToHex(240, 100, 100);
            expect(hex).toBe('0000FF');
        });

        test('converts black to hex', () => {
            const hex = ColorUtils.hsvToHex(0, 0, 0);
            expect(hex).toBe('000000');
        });

        test('converts white to hex', () => {
            const hex = ColorUtils.hsvToHex(0, 0, 100);
            expect(hex).toBe('FFFFFF');
        });
    });

    describe('HEX to RGB conversion', () => {
        test('converts 6-char hex with #', () => {
            const rgb = ColorUtils.hexToRgb('#FF0000');
            expect(rgb).toEqual({ r: 255, g: 0, b: 0 });
        });

        test('converts 6-char hex without #', () => {
            const rgb = ColorUtils.hexToRgb('00FF00');
            expect(rgb).toEqual({ r: 0, g: 255, b: 0 });
        });

        test('converts 3-char hex', () => {
            const rgb = ColorUtils.hexToRgb('#F0F');
            expect(rgb).toEqual({ r: 255, g: 0, b: 255 });
        });

        test('converts lowercase hex', () => {
            const rgb = ColorUtils.hexToRgb('#aabbcc');
            expect(rgb).toEqual({ r: 170, g: 187, b: 204 });
        });
    });

    describe('HEXA to RGBA conversion', () => {
        test('converts 8-char hexa', () => {
            const rgba = ColorUtils.hexaToRgba('#FF0000FF');
            expect(rgba).toEqual({ r: 255, g: 0, b: 0, a: 255 });
        });

        test('converts 8-char hexa with transparency', () => {
            const rgba = ColorUtils.hexaToRgba('#00FF0080');
            expect(rgba).toEqual({ r: 0, g: 255, b: 0, a: 128 });
        });

        test('converts 4-char hexa', () => {
            const rgba = ColorUtils.hexaToRgba('#F0FA');
            expect(rgba).toEqual({ r: 255, g: 0, b: 255, a: 170 });
        });

        test('handles 6-char hex as opaque', () => {
            const rgba = ColorUtils.hexaToRgba('#FF0000');
            expect(rgba).toEqual({ r: 255, g: 0, b: 0, a: 255 });
        });
    });

    describe('HSL conversions', () => {
        test('HSV to HSL - red', () => {
            const hsl = ColorUtils.hsvToHsl(0, 100, 100);
            expect(hsl.h).toBeCloseTo(0);
            expect(hsl.s).toBeCloseTo(100);
            expect(hsl.l).toBeCloseTo(50);
        });

        test('HSL to HSV - red', () => {
            const hsv = ColorUtils.hslToHsv(0, 100, 50);
            expect(hsv.h).toBeCloseTo(0);
            expect(hsv.s).toBeCloseTo(100);
            expect(hsv.v).toBeCloseTo(100);
        });

        test('RGB to HSL', () => {
            const hsl = ColorUtils.rgbToHsl(255, 0, 0);
            expect(hsl.h).toBeCloseTo(0);
            expect(hsl.s).toBeCloseTo(100);
            expect(hsl.l).toBeCloseTo(50);
        });

        test('HSL to RGB', () => {
            const rgb = ColorUtils.hslToRgb(240, 100, 50);
            expect(rgb).toEqual({ r: 0, g: 0, b: 255 });
        });
    });

    describe('Round-trip conversions', () => {
        test('hex -> rgb -> hsv -> rgb -> hex remains stable', () => {
            const testColors = ['#2563eb', '#ff0000', '#00ff00', '#123456', '#abcdef'];

            testColors.forEach((original) => {
                const rgb = ColorUtils.hexToRgb(original);
                const hsv = ColorUtils.rgbToHsv(rgb.r, rgb.g, rgb.b);
                const backToRgb = ColorUtils.hsvToRgb(hsv.h, hsv.s, hsv.v);
                const final = ColorUtils.rgbToHex(backToRgb.r, backToRgb.g, backToRgb.b);

                // Allow for small rounding differences
                const originalRgb = ColorUtils.hexToRgb(original);
                const finalRgb = ColorUtils.hexToRgb(final);

                expect(Math.abs(originalRgb.r - finalRgb.r)).toBeLessThanOrEqual(1);
                expect(Math.abs(originalRgb.g - finalRgb.g)).toBeLessThanOrEqual(1);
                expect(Math.abs(originalRgb.b - finalRgb.b)).toBeLessThanOrEqual(1);
            });
        });
    });

    describe('parseColor', () => {
        test('parses hex color', () => {
            const hsv = ColorUtils.parseColor('#FF0000');
            expect(hsv.h).toBeCloseTo(0);
            expect(hsv.s).toBeCloseTo(100);
            expect(hsv.v).toBeCloseTo(100);
            expect(hsv.a).toBe(1);
        });

        test('parses hexa color', () => {
            const hsv = ColorUtils.parseColor('#00FF0080');
            expect(hsv.h).toBeCloseTo(120);
            expect(hsv.s).toBeCloseTo(100);
            expect(hsv.v).toBeCloseTo(100);
            expect(hsv.a).toBeCloseTo(0.5, 1);
        });

        test('parses rgb string', () => {
            const hsv = ColorUtils.parseColor('rgb(255, 0, 0)');
            expect(hsv.h).toBeCloseTo(0);
            expect(hsv.s).toBeCloseTo(100);
            expect(hsv.v).toBeCloseTo(100);
        });

        test('parses rgba string', () => {
            const hsv = ColorUtils.parseColor('rgba(0, 255, 0, 0.5)');
            expect(hsv.h).toBeCloseTo(120);
            expect(hsv.s).toBeCloseTo(100);
            expect(hsv.v).toBeCloseTo(100);
            expect(hsv.a).toBe(0.5);
        });

        test('parses hsl string', () => {
            const hsv = ColorUtils.parseColor('hsl(240, 100%, 50%)');
            expect(hsv.h).toBeCloseTo(240);
            expect(hsv.s).toBeCloseTo(100);
            expect(hsv.v).toBeCloseTo(100);
        });

        test('parses hsla string', () => {
            const hsv = ColorUtils.parseColor('hsla(240, 100%, 50%, 0.5)');
            expect(hsv.h).toBeCloseTo(240);
            expect(hsv.s).toBeCloseTo(100);
            expect(hsv.v).toBeCloseTo(100);
            expect(hsv.a).toBe(0.5);
        });

        test('parses hsv string', () => {
            const hsv = ColorUtils.parseColor('hsv(120, 50%, 75%)');
            expect(hsv.h).toBe(120);
            expect(hsv.s).toBe(50);
            expect(hsv.v).toBe(75);
        });

        test('parses RGB object', () => {
            const hsv = ColorUtils.parseColor({ r: 255, g: 0, b: 0 });
            expect(hsv.h).toBeCloseTo(0);
            expect(hsv.s).toBeCloseTo(100);
            expect(hsv.v).toBeCloseTo(100);
        });

        test('parses HSV object', () => {
            const hsv = ColorUtils.parseColor({ h: 180, s: 50, v: 75 });
            expect(hsv.h).toBe(180);
            expect(hsv.s).toBe(50);
            expect(hsv.v).toBe(75);
        });

        test('parses HSL object', () => {
            const hsv = ColorUtils.parseColor({ h: 0, s: 100, l: 50 });
            expect(hsv.h).toBeCloseTo(0);
            expect(hsv.s).toBeCloseTo(100);
            expect(hsv.v).toBeCloseTo(100);
        });

        test('keeps numbers past the end in range', () => {
            expect(ColorUtils.parseColor('rgb(300, 0, 0)')).toMatchObject({ s: 100, v: 100 });
            expect(ColorUtils.parseColor({ h: 10, s: 150, v: -5 })).toEqual({
                h: 10,
                s: 100,
                v: 0,
                a: 1,
            });
        });

        test('a gray keeps the hue it was given', () => {
            expect(ColorUtils.parseColor('hsl(200, 0%, 50%)')).toEqual({
                h: 200,
                s: 0,
                v: 50,
                a: 1,
            });
        });

        test.each([null, undefined, '', '#zzz', '#12345', {}, 7])('reads %p as white', (value) => {
            expect(ColorUtils.parseColor(value)).toEqual({ h: 0, s: 0, v: 100, a: 1 });
        });

        test('handles invalid input', () => {
            const hsv = ColorUtils.parseColor('invalid');
            expect(hsv).toEqual({ h: 0, s: 0, v: 100, a: 1 });
        });
    });

    describe('formatColor', () => {
        const testColor = { h: 0, s: 100, v: 100, a: 0.5 };

        test('formats as hex', () => {
            const formatted = ColorUtils.formatColor(testColor, 'hex');
            expect(formatted).toBe('#FF0000');
        });

        test('formats as hexa', () => {
            const formatted = ColorUtils.formatColor(testColor, 'hexa');
            expect(formatted).toBe('#FF000080');
        });

        test('formats as rgb', () => {
            const formatted = ColorUtils.formatColor(testColor, 'rgb');
            expect(formatted).toBe('rgb(255, 0, 0)');
        });

        test('formats as rgba', () => {
            const formatted = ColorUtils.formatColor(testColor, 'rgba');
            expect(formatted).toBe('rgba(255, 0, 0, 0.5)');
        });

        test('formats as hsl', () => {
            const formatted = ColorUtils.formatColor(testColor, 'hsl');
            expect(formatted).toBe('hsl(0, 100%, 50%)');
        });

        test('formats as hsla', () => {
            const formatted = ColorUtils.formatColor(testColor, 'hsla');
            expect(formatted).toBe('hsla(0, 100%, 50%, 0.5)');
        });

        test('formats as hsv', () => {
            const formatted = ColorUtils.formatColor(testColor, 'hsv');
            expect(formatted).toBe('hsv(0, 100%, 100%)');
        });

        test('formats as hsva', () => {
            const formatted = ColorUtils.formatColor(testColor, 'hsva');
            expect(formatted).toBe('hsva(0, 100%, 100%, 0.5)');
        });

        test('defaults to hex for unknown format', () => {
            const formatted = ColorUtils.formatColor(testColor, 'unknown');
            expect(formatted).toBe('#FF0000');
        });
    });

    describe('Color manipulation', () => {
        const baseColor = { h: 180, s: 50, v: 50, a: 1 };

        test('lightens color', () => {
            const lighter = ColorUtils.lighten(baseColor, 20);
            expect(lighter.v).toBe(70);
            expect(lighter.h).toBe(180);
            expect(lighter.s).toBe(50);
        });

        test('darkens color', () => {
            const darker = ColorUtils.darken(baseColor, 20);
            expect(darker.v).toBe(30);
            expect(darker.h).toBe(180);
            expect(darker.s).toBe(50);
        });

        test('saturates color', () => {
            const saturated = ColorUtils.saturate(baseColor, 25);
            expect(saturated.s).toBe(75);
            expect(saturated.h).toBe(180);
            expect(saturated.v).toBe(50);
        });

        test('desaturates color', () => {
            const desaturated = ColorUtils.desaturate(baseColor, 25);
            expect(desaturated.s).toBe(25);
            expect(desaturated.h).toBe(180);
            expect(desaturated.v).toBe(50);
        });

        test('rotates hue', () => {
            const rotated = ColorUtils.rotate(baseColor, 90);
            expect(rotated.h).toBe(270);
        });

        test('rotates hue with wrap', () => {
            const rotated = ColorUtils.rotate(baseColor, 200);
            expect(rotated.h).toBe(20);
        });

        test('gets complement', () => {
            const complement = ColorUtils.complement(baseColor);
            expect(complement.h).toBe(0);
        });

        test('gets triadic colors', () => {
            const triadic = ColorUtils.triadic(baseColor);
            expect(triadic).toHaveLength(3);
            expect(triadic[0].h).toBe(180);
            expect(triadic[1].h).toBe(300);
            expect(triadic[2].h).toBe(60);
        });

        test('gets tetradic colors', () => {
            const tetradic = ColorUtils.tetradic(baseColor);
            expect(tetradic).toHaveLength(4);
            expect(tetradic[0].h).toBe(180);
            expect(tetradic[1].h).toBe(270);
            expect(tetradic[2].h).toBe(0);
            expect(tetradic[3].h).toBe(90);
        });

        test('gets analogous colors', () => {
            const analogous = ColorUtils.analogous(baseColor, 30);
            expect(analogous).toHaveLength(3);
            expect(analogous[0].h).toBe(150);
            expect(analogous[1].h).toBe(180);
            expect(analogous[2].h).toBe(210);
        });
    });

    describe('Utility functions', () => {
        test('converts degrees to radians', () => {
            expect(ColorUtils.degreesToRadians(180)).toBeCloseTo(Math.PI);
            expect(ColorUtils.degreesToRadians(90)).toBeCloseTo(Math.PI / 2);
        });

        test('converts radians to degrees', () => {
            expect(ColorUtils.radiansToDegrees(Math.PI)).toBeCloseTo(180);
            expect(ColorUtils.radiansToDegrees(Math.PI / 2)).toBeCloseTo(90);
        });

        test('counts decimals', () => {
            expect(ColorUtils.countDecimals(1)).toBe(0);
            expect(ColorUtils.countDecimals(1.5)).toBe(1);
            expect(ColorUtils.countDecimals(1.123)).toBe(3);
        });

        test('rounds to decimals', () => {
            expect(ColorUtils.round(1.23456, 2)).toBe(1.23);
            expect(ColorUtils.round(1.23456, 3)).toBe(1.235);
            expect(ColorUtils.round(1.5, 0)).toBe(2);
        });
    });

    describe('Round-trip conversions', () => {
        test('HSV -> RGB -> HSV', () => {
            const original = { h: 123, s: 45, v: 67 };
            const rgb = ColorUtils.hsvToRgb(original.h, original.s, original.v);
            const converted = ColorUtils.rgbToHsv(rgb.r, rgb.g, rgb.b);

            expect(converted.h).toBeCloseTo(original.h, 0);
            expect(converted.s).toBeCloseTo(original.s, 0);
            expect(converted.v).toBeCloseTo(original.v, 0);
        });

        test('RGB -> HEX -> RGB', () => {
            const original = { r: 123, g: 45, b: 67 };
            const hex = ColorUtils.rgbToHex(original.r, original.g, original.b);
            const converted = ColorUtils.hexToRgb(hex);

            expect(converted).toEqual(original);
        });

        test('HSV -> HSL -> HSV', () => {
            const original = { h: 240, s: 80, v: 60 };
            const hsl = ColorUtils.hsvToHsl(original.h, original.s, original.v);
            const converted = ColorUtils.hslToHsv(hsl.h, hsl.s, hsl.l);

            expect(converted.h).toBeCloseTo(original.h, 0);
            expect(converted.s).toBeCloseTo(original.s, 0);
            expect(converted.v).toBeCloseTo(original.v, 0);
        });
    });
});
