import { hue, Huetils } from '../color';
import {
    hslToHsv,
    hslToRgb,
    hsvToHsl,
    hsvToRgb,
    oklabToRgb,
    readColor,
    rgbToHsl,
    rgbToHsv,
    rgbToOklab,
} from '../convert';

describe('Huetils', () => {
    let huetils: Huetils;

    beforeEach(() => {
        huetils = new Huetils();
    });

    it('supports method chaining', () => {
        const color = hue('#ff0000').lighten(0.1).saturate(-0.1);
        const hsl = color.toHsl();
        expect(hsl.l).toBe(60); // Original l = 50, lightened by 10% of 100 -> l = 50 + 10 = 60
        expect(hsl.s).toBe(90); // Original s = 100, desaturated by 10% of 100 -> s = 100 - 10 = 90
    });

    describe('parse', () => {
        it('parses hex colors', () => {
            const color = hue('#ff0000');
            expect(color.toRgb()).toEqual({
                r: 255,
                g: 0,
                b: 0,
                a: 1,
            });
        });

        it('parses short hex colors', () => {
            const color = hue('#f00');
            expect(color.toRgb()).toEqual({
                r: 255,
                g: 0,
                b: 0,
                a: 1,
            });
        });

        it('parses hex colors with alpha', () => {
            const color = hue('#ff000080'); // 50% opacity
            expect(color.toRgb()).toEqual({
                r: 255,
                g: 0,
                b: 0,
                a: 0.5,
            });
        });

        it('parses rgb colors', () => {
            const color = hue('rgb(255, 0, 0)');
            expect(color.toRgb()).toEqual({
                r: 255,
                g: 0,
                b: 0,
                a: 1,
            });
        });

        it('parses rgba colors', () => {
            const color = hue('rgba(255, 0, 0, 0.5)');
            expect(color.toRgb()).toEqual({
                r: 255,
                g: 0,
                b: 0,
                a: 0.5,
            });
        });

        it('parses hsl colors', () => {
            const color = hue('hsl(0, 100%, 50%)');
            expect(color.toRgb()).toEqual({
                r: 255,
                g: 0,
                b: 0,
                a: 1,
            });
        });

        it('parses hsla colors', () => {
            const color = hue('hsla(0, 100%, 50%, 0.5)');
            expect(color.toRgb()).toEqual({
                r: 255,
                g: 0,
                b: 0,
                a: 0.5,
            });
        });

        it('throws an error for invalid color strings', () => {
            expect(() => hue('invalid-color')).toThrow(
                'Unsupported color format'
            );
        });
    });

    describe('convert', () => {
        it('converts between color spaces', () => {
            const color = hue('#ff0000');

            // RGB
            expect(color.toRgb()).toEqual({
                r: 255,
                g: 0,
                b: 0,
                a: 1,
            });

            // HSL
            const hsl = color.toHsl();
            expect(hsl.h).toBe(0);
            expect(hsl.s).toBe(100);
            expect(hsl.l).toBe(50);
            expect(hsl.a).toBe(1);

            // HSV
            const hsv = color.toHsv();
            expect(hsv.h).toBe(0);
            expect(hsv.s).toBe(100);
            expect(hsv.v).toBe(100);
            expect(hsv.a).toBe(1);

            // CMYK
            const cmyk = color.toCmyk();
            expect(cmyk.c).toBe(0);
            expect(cmyk.m).toBe(100);
            expect(cmyk.y).toBe(100);
            expect(cmyk.k).toBe(0);

            // HEX
            expect(color.toHex()).toEqual({ hex: '#ff0000' });
        });

        it('converts colors with alpha transparency', () => {
            const color = hue('rgba(255, 0, 0, 0.5)');
            const hsl = color.toHsl();
            expect(hsl.a).toBe(0.5);
            const hex = color.toHex();
            expect(hex).toEqual({ hex: '#ff0000' }); // Hex doesn't represent alpha
        });
    });

    describe('blend', () => {
        it('blends two colors', () => {
            const color1 = hue('#ff0000');
            const color2 = { r: 0, g: 0, b: 255, a: 1 };

            const blended = color1.blend(color2, 0.5).toRgb();
            expect(blended).toEqual({
                r: 128,
                g: 0,
                b: 128,
                a: 1,
            });
        });

        it('blends colors with 0% amount (original color)', () => {
            const color1 = hue('#ff0000');
            const color2 = hue('#0000ff');
            const blended = color1.blend(color2, 0).toRgb();
            expect(blended).toEqual({
                r: 255,
                g: 0,
                b: 0,
                a: 1,
            });
        });

        it('blends colors with 100% amount (target color)', () => {
            const color1 = hue('#ff0000');
            const color2 = hue('#0000ff');
            const blended = color1.blend(color2, 1).toRgb();
            expect(blended).toEqual({
                r: 0,
                g: 0,
                b: 255,
                a: 1,
            });
        });

        it('blends colors with alpha transparency', () => {
            const color1 = hue('rgba(255, 0, 0, 0.5)');
            const color2 = hue('rgba(0, 0, 255, 0.5)');
            const blended = color1.blend(color2, 0.5).toRgb();
            expect(blended).toEqual({
                r: 128,
                g: 0,
                b: 128,
                a: 0.5,
            });
        });

        it('blends two Huetils instances', () => {
            const color1 = hue('#00ff00');
            const color2 = hue('#0000ff');
            const blended = color1.blend(color2, 0.5).toRgb();
            expect(blended).toEqual({
                r: 0,
                g: 128,
                b: 128,
                a: 1,
            });
        });
    });

    describe('manipulation', () => {
        it('lightens colors', () => {
            const color = hue('#ff0000');
            const lightened = color.lighten(0.2).toHsl();
            expect(lightened.l).toBe(70);
        });

        it('darkens colors', () => {
            const color = hue('#ff0000');
            const darkened = color.darken(0.2).toHsl();
            expect(darkened.l).toBe(30);
        });

        it('saturates colors', () => {
            const color = hue('hsl(0, 50%, 50%)');
            const saturated = color.saturate(0.2).toHsl();
            expect(saturated.s).toBe(70);
        });

        it('desaturates colors', () => {
            const color = hue('hsl(0, 100%, 50%)');
            const desaturated = color.desaturate(0.2).toHsl();
            expect(desaturated.s).toBe(80);
        });

        it('adjusts hue', () => {
            const color = hue('hsl(0, 100%, 50%)');
            const adjusted = color.adjustHue(180).toHsl();
            expect(adjusted.h).toBe(180);
        });

        it('does not exceed maximum lightness when lightening', () => {
            const color = hue('#ff0000');
            const lightened = color.lighten(1).toHsl();
            expect(lightened.l).toBe(100);
        });

        it('does not go below minimum lightness when darkening', () => {
            const color = hue('#000000');
            const darkened = color.darken(1).toHsl();
            expect(darkened.l).toBe(0);
        });

        it('handles negative amounts in lighten', () => {
            const color = hue('#ff0000');
            const darkened = color.lighten(-0.2).toHsl();
            expect(darkened.l).toBe(30);
        });
    });

    describe('analysis', () => {
        it('calculates contrast', () => {
            const color = hue('#ffffff');
            const contrast = color.getContrast({ r: 0, g: 0, b: 0, a: 1 });
            expect(contrast).toBeGreaterThan(20); // White and black should have high contrast
        });

        it('determines if a color is dark', () => {
            const darkColor = hue('#000000');
            const lightColor = hue('#ffffff');

            expect(darkColor.isDark()).toBe(true);
            expect(lightColor.isDark()).toBe(false);
        });

        it('determines if a color is light', () => {
            const lightColor = hue('#ffffff');
            expect(lightColor.isLight()).toBe(true);
        });

        it('calculates color distance', () => {
            const color1 = hue('#ff0000');
            const color2 = hue('#00ff00');
            const distance = color1.getDistance(color2.toRgb());
            expect(distance).toBeCloseTo(360.62, 2); // Approximate Euclidean distance
        });

        it('correctly identifies borderline colors', () => {
            const middleGray = hue('#808080'); // RGB(128, 128, 128)
            expect(middleGray.isDark()).toBe(false); // Depending on implementation, may be considered light
            expect(middleGray.isLight()).toBe(true);
        });
    });

    describe('Color Schemes', () => {
        let color: Huetils;

        beforeEach(() => {
            color = hue('#ff0000'); // Start with pure red (hue: 0, saturation: 100, lightness: 50)
        });

        describe('generateScheme', () => {
            it('generates complementary colors', () => {
                const scheme = color.generateScheme('complementary');
                expect(scheme).toHaveLength(2);

                // Get HSL values of both colors
                const [baseHsl, complementHsl] = scheme.map((color) =>
                    hue(color.toString()).toHsl()
                );

                // Base color should be unchanged
                expect(baseHsl.h).toBeCloseTo(0, 0);
                expect(baseHsl.s).toBeCloseTo(100, 0);
                expect(baseHsl.l).toBeCloseTo(50, 0);

                // Complement should be cyan (180° from red)
                expect(complementHsl.h).toBeCloseTo(180, 0);
                expect(complementHsl.s).toBeCloseTo(100, 0);
                expect(complementHsl.l).toBeCloseTo(50, 0);
            });

            it('generates analogous colors', () => {
                const scheme = color.generateScheme('analogous', {
                    count: 3,
                });
                expect(scheme).toHaveLength(3);

                const hslColors = scheme.map((color) => {
                    return hue(color.toString()).toHsl();
                });

                // For red (0°), we expect: 330° <- 0° -> 30°
                expect(hslColors[0].h).toBeCloseTo(330, 0); // -30°
                expect(hslColors[1].h).toBeCloseTo(0, 0); // Center color
                expect(hslColors[2].h).toBeCloseTo(30, 0); // +30°
            });

            it('generates monochromatic colors', () => {
                const scheme = color.generateScheme('monochromatic', {
                    count: 5,
                    saturation: 1, // Full saturation
                    lightness: 0.5, // Start at 50% lightness
                });

                expect(scheme).toHaveLength(5);

                const hslColors = scheme.map((color) => color.toHsl());

                // All colors should have the same hue and saturation
                hslColors.forEach((color) => {
                    expect(color.h).toBeCloseTo(0, 0); // Red's hue
                    expect(color.s).toBeCloseTo(100, 0); // Full saturation
                });

                // Expected lightness values
                const expectedLightness = [50, 40, 30, 20, 10];

                hslColors.forEach((color, index) => {
                    expect(color.l).toBeCloseTo(expectedLightness[index], 0);
                });
            });

            it('generates triadic colors', () => {
                const scheme = color.generateScheme('triadic');
                expect(scheme).toHaveLength(3);

                const hslColors = scheme.map((color) => color.toHsl());

                // Expected hues for triadic scheme: base hue, base + 120°, base + 240°
                expect(hslColors[0].h).toBeCloseTo(0, 0); // Base hue
                expect(hslColors[1].h).toBeCloseTo(120, 0); // +120°
                expect(hslColors[2].h).toBeCloseTo(240, 0); // +240°
            });

            it('generates tetradic colors', () => {
                const scheme = color.generateScheme('tetradic');
                expect(scheme).toHaveLength(4);

                const hslColors = scheme.map((color) => color.toHsl());

                // Expected hues for tetradic scheme: base hue, base + 90°, base + 180°, base + 270°
                expect(hslColors[0].h).toBeCloseTo(0, 0); // Base hue
                expect(hslColors[1].h).toBeCloseTo(90, 0); // +90°
                expect(hslColors[2].h).toBeCloseTo(180, 0); // +180°
                expect(hslColors[3].h).toBeCloseTo(270, 0); // +270°
            });

            it('generates split-complementary colors', () => {
                const scheme = color.generateScheme('split-complementary', {
                    variation: 0.1,
                });
                expect(scheme).toHaveLength(3);

                const hslColors = scheme.map((color) => color.toHsl());
                const variationDegrees = 0.1 * 360;

                // Expected hues: base hue, complement - variation, complement + variation
                expect(hslColors[0].h).toBeCloseTo(0, 0); // Base hue
                expect(hslColors[1].h).toBeCloseTo(180 - variationDegrees, 0); // Complement - variation
                expect(hslColors[2].h).toBeCloseTo(180 + variationDegrees, 0); // Complement + variation
            });

            it('respects configuration options', () => {
                const scheme = color.generateScheme('analogous', {
                    count: 3,
                    saturation: 0.8, // 80% saturation
                    lightness: 0.5, // 50% lightness
                });

                expect(scheme).toHaveLength(3);

                const hslColors = scheme.map((color) => color.toHsl());

                // Check if all colors maintain the configured saturation and lightness
                hslColors.forEach((color) => {
                    expect(color.s).toBeCloseTo(80, 0); // 80% saturation
                    expect(color.l).toBeCloseTo(50, 0); // 50% lightness
                });
            });

            it('handles zero count in scheme generation', () => {
                expect(() => {
                    color.generateScheme('analogous', { count: 0 });
                }).toThrow('Scheme count must be greater than 0');
            });
        });
    });

    describe('input formats', () => {
        it.each([
            ['rgb(255 0 0 / 50%)', { r: 255, g: 0, b: 0, a: 0.5 }],
            ['rgb(100%, 0%, 0%)', { r: 255, g: 0, b: 0, a: 1 }],
            ['hsl(-120deg 100% 50%)', { r: 0, g: 0, b: 255, a: 1 }],
            ['hsl(0.5turn, 100%, 50%)', { r: 0, g: 255, b: 255, a: 1 }],
            ['rgb(300, -20, 0)', { r: 255, g: 0, b: 0, a: 1 }],
            [' #FF0000 ', { r: 255, g: 0, b: 0, a: 1 }],
        ])('reads %s', (input, expected) => {
            expect(hue(input).toRgb()).toEqual(expected);
        });

        it('reads CMYK and hex objects', () => {
            expect(hue({ c: 0, m: 100, y: 100, k: 0 }).toHex().hex).toBe(
                '#ff0000'
            );
            expect(hue({ hex: '#0393af' }).toHex().hex).toBe('#0393af');
        });

        it.each(['#zzzzzz', '#12345', 'rgb(1, 2)', 'rgb(a, b, c)'])(
            'throws on %s',
            (input) => {
                expect(() => hue(input)).toThrow();
            }
        );
    });

    describe('setters', () => {
        it('accept zero', () => {
            const color = hue('#0393af');
            expect((color.hue(0) as Huetils).toHsl().h).toBe(0);
            expect((color.saturation(0) as Huetils).toHsl().s).toBe(0);
            expect((color.lightness(0) as Huetils).toHex().hex).toBe('#000000');
            expect((color.alpha(0) as Huetils).toRgb().a).toBe(0);
            expect((color.red(0) as Huetils).toRgb().r).toBe(0);
            expect((color.green(0) as Huetils).toRgb().g).toBe(0);
            expect((color.blue(0) as Huetils).toRgb().b).toBe(0);
        });
    });

    describe('precision', () => {
        it('changes that cancel out give the same color back', () => {
            for (let i = 0; i < 0x1000000; i += 4099) {
                const hex = '#' + i.toString(16).padStart(6, '0');
                expect(hue(hex).lighten(0).toHex().hex).toBe(hex);
                expect(hue(hex).adjustHue(77).adjustHue(-77).toHex().hex).toBe(
                    hex
                );
            }
        });

        it('stops desaturating at gray', () => {
            expect(hue('#806060').desaturate(0.9).toHsl().s).toBe(0);
        });
    });

    it('toHexa keeps the transparency', () => {
        expect(hue('rgba(255, 0, 0, 0.5)').toHexa()).toEqual({
            hex: '#ff000080',
        });
    });
});

describe('conversions on their own', () => {
    test('there and back gives the same color', () => {
        for (let r = 0; r <= 255; r += 15) {
            for (let g = 0; g <= 255; g += 15) {
                for (let b = 0; b <= 255; b += 15) {
                    const rgb = { r, g, b, a: 1 };
                    const ways = [
                        hsvToRgb(rgbToHsv(rgb)),
                        hslToRgb(rgbToHsl(rgb)),
                        hslToRgb(hsvToHsl(rgbToHsv(rgb))),
                        hsvToRgb(hslToHsv(rgbToHsl(rgb))),
                    ];
                    ways.forEach((way) => {
                        expect(way.r).toBeCloseTo(r, 6);
                        expect(way.g).toBeCloseTo(g, 6);
                        expect(way.b).toBeCloseTo(b, 6);
                    });
                }
            }
        }
    });

    test('a gray keeps its hue between hsv and hsl', () => {
        expect(hsvToHsl({ h: 200, s: 0, v: 50 })).toMatchObject({ h: 200, s: 0, l: 50 });
        expect(hslToHsv({ h: 200, s: 0, l: 50 })).toMatchObject({ h: 200, s: 0, v: 50 });
    });

    test('reads a color in the terms it was written in', () => {
        expect(readColor('hsv(200 0% 50% / 25%)')).toEqual({ h: 200, s: 0, v: 50, a: 0.25 });
        expect(readColor('#ff000080').a).toBeCloseTo(128 / 255, 10);
        ['', '#ff', '#fffff', 'red', 'rgb(1, 2)'].forEach((text) => {
            expect(() => readColor(text)).toThrow();
        });
    });
});

describe('oklab', () => {
    it('matches the published numbers for red', () => {
        const { l, a, b } = rgbToOklab({ r: 255, g: 0, b: 0 });
        expect(l).toBeCloseTo(0.628, 3);
        expect(a).toBeCloseTo(0.2249, 3);
        expect(b).toBeCloseTo(0.1258, 3);
    });

    it('comes back as the same color', () => {
        for (const color of [
            { r: 0, g: 0, b: 0 },
            { r: 255, g: 255, b: 255 },
            { r: 18, g: 52, b: 86 },
            { r: 3, g: 250, b: 7 },
        ]) {
            const back = oklabToRgb(rgbToOklab(color));
            expect(back.r).toBeCloseTo(color.r, 1);
            expect(back.g).toBeCloseTo(color.g, 1);
            expect(back.b).toBeCloseTo(color.b, 1);
        }
    });
});
