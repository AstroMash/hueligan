import { colorAt, formatGradient, parseGradient } from '../src/gradient.js';

const again = (css) => formatGradient(parseGradient(css));

describe('reading and writing CSS', () => {
    test.each([
        [
            'linear-gradient(red 0%, #00f 100%)'.replace('red', '#f00'),
            'linear-gradient(180deg, #FF0000 0%, #0000FF 100%)',
        ],
        [
            'linear-gradient(to right, #f00, #0f0, #00f)',
            'linear-gradient(90deg, #FF0000 0%, #00FF00 50%, #0000FF 100%)',
        ],
        [
            'linear-gradient(to top left, #f00, #00f)',
            'linear-gradient(315deg, #FF0000 0%, #0000FF 100%)',
        ],
        [
            'linear-gradient(to bottom right, #f00, #00f)',
            'linear-gradient(135deg, #FF0000 0%, #0000FF 100%)',
        ],
        [
            'linear-gradient(0.25turn, rgba(255, 0, 0, .5), hsl(240 100% 50%))',
            'linear-gradient(90deg, #FF000080 0%, #0000FF 100%)',
        ],
        [
            'linear-gradient(-90deg, #f00, #00f)',
            'linear-gradient(270deg, #FF0000 0%, #0000FF 100%)',
        ],
        [
            'linear-gradient(in oklch longer hue, #f00, #00f)',
            'linear-gradient(180deg in oklch longer hue, #FF0000 0%, #0000FF 100%)',
        ],
        [
            'linear-gradient(in oklab 45deg, #f00, #00f)',
            'linear-gradient(45deg in oklab, #FF0000 0%, #0000FF 100%)',
        ],
        [
            'radial-gradient(#f00, #00f)',
            'radial-gradient(ellipse at 50% 50%, #FF0000 0%, #0000FF 100%)',
        ],
        [
            'radial-gradient(closest-side circle at top left, #f00, #00f)',
            'radial-gradient(circle closest-side at 0% 0%, #FF0000 0%, #0000FF 100%)',
        ],
        [
            'radial-gradient(circle at 20%, #f00, #00f)',
            'radial-gradient(circle at 20% 50%, #FF0000 0%, #0000FF 100%)',
        ],
        [
            'radial-gradient(at bottom, #f00, #00f)',
            'radial-gradient(ellipse at 50% 100%, #FF0000 0%, #0000FF 100%)',
        ],
        [
            'conic-gradient(from 45deg at 25% 75%, #f00, #00f 90deg)',
            'conic-gradient(from 45deg at 25% 75%, #FF0000 0%, #0000FF 25%)',
        ],
        [
            'repeating-linear-gradient(90deg, #f00 0 10%, #00f 10% 20%)',
            'repeating-linear-gradient(90deg, #FF0000 0%, #FF0000 10%, #0000FF 10%, #0000FF 20%)',
        ],
        [
            'background: linear-gradient(90deg, #f00, #00f);',
            'linear-gradient(90deg, #FF0000 0%, #0000FF 100%)',
        ],
        [
            'linear-gradient(90deg, #f00 50%, #0f0 20%, #00f)',
            'linear-gradient(90deg, #FF0000 50%, #00FF00 50%, #0000FF 100%)',
        ],
        [
            'linear-gradient(90deg, transparent, #00f)',
            'linear-gradient(90deg, #00000000 0%, #0000FF 100%)',
        ],
    ])('%s', (css, expected) => {
        expect(again(css)).toBe(expected);
        expect(again(expected)).toBe(expected);
    });

    test.each([
        ['', /isn’t a CSS gradient/],
        ['#ff0000', /isn’t a CSS gradient/],
        ['linear-gradient(90deg, #f00)', /at least two/],
        ['linear-gradient(90deg, #f00, nonsense)', /"nonsense" isn’t a color/],
        ['linear-gradient(90deg, #f00, #00f,)', /isn’t a color/],
        ['linear-gradient(90deg, #f00 10px, #00f)', /percentages/],
        ['linear-gradient(90deg, #f00, 30%, #00f)', /midpoint/],
        ['linear-gradient(#f00, #00f), linear-gradient(#f00, #00f)', /one gradient at a time/],
        ['linear-gradient(90deg, rgb(255 0 0, #00f)', /bracket/],
        ['radial-gradient(100px at 0 0, #f00, #00f)', /size in numbers/],
        ['radial-gradient(circle at 10px 10px, #f00, #00f)', /percentages/],
        ['linear-gradient(90deg, var(--a), #00f)', /isn’t a color/],
    ])('says what is wrong with %s', (css, message) => {
        expect(() => parseGradient(css)).toThrow(message);
    });
});

describe('colorAt', () => {
    const at = (css, position) => {
        const { r, g, b, a } = colorAt(parseGradient(css), position);
        return [r, g, b].map(Math.round).concat(Math.round(a * 100) / 100);
    };

    test('mixes the usual way', () => {
        expect(at('linear-gradient(#f00, #00f)', 50)).toEqual([128, 0, 128, 1]);
        expect(at('linear-gradient(#f00 20%, #00f 80%)', 10)).toEqual([255, 0, 0, 1]);
        expect(at('linear-gradient(#f00 20%, #00f 80%)', 90)).toEqual([0, 0, 255, 1]);
    });

    test('keeps the color when it fades to transparent', () => {
        expect(at('linear-gradient(#f00, transparent)', 50)).toEqual([255, 0, 0, 0.5]);
    });

    test('handles two stops in the same place', () => {
        expect(at('linear-gradient(#f00 50%, #00f 50%)', 50)).toEqual([0, 0, 255, 1]);
    });
});
