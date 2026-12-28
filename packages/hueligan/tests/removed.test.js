import { afterEach, beforeEach, describe, expect, jest, test } from '@jest/globals';
import { BrightnessControl } from '../src/controls/brightness-control.js';
import { ColorWheel } from '../src/controls/color-wheel.js';

describe('A resize that arrives after the picker is gone', () => {
    const { ResizeObserver, requestAnimationFrame } = window;
    let resize;

    beforeEach(() => {
        jest.useFakeTimers();
        window.requestAnimationFrame = globalThis.requestAnimationFrame = (run) => run();
        window.ResizeObserver = globalThis.ResizeObserver = class {
            constructor(callback) {
                resize = callback;
            }
            observe() {}
            disconnect() {}
        };
    });

    afterEach(() => {
        jest.useRealTimers();
        window.ResizeObserver = globalThis.ResizeObserver = ResizeObserver;
        window.requestAnimationFrame = globalThis.requestAnimationFrame = requestAnimationFrame;
    });

    test.each([
        ['wheel', ColorWheel],
        ['brightness bar', BrightnessControl],
    ])('does nothing to the %s', (_, Control) => {
        const canvas = document.createElement('canvas');
        document.body.append(canvas);
        const control = new Control(canvas);
        resize();
        control.dispose();
        expect(() => jest.runAllTimers()).not.toThrow();
    });
});
