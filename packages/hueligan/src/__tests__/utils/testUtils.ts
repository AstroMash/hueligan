// packages/hueligan/src/__tests__/utils/testUtils.ts
import { render, screen, fireEvent } from '@testing-library/react';
import type { RenderResult } from '@testing-library/react';
import { RGBColor } from '@huetopia/huetils';

// Common test color factory
export const createTestColor = (overrides?: Partial<RGBColor>): RGBColor => ({
    r: 255,
    g: 0,
    b: 0,
    a: 1,
    ...overrides,
});

// Enhanced render with debugging
export const renderWithWrapper = (
    ui: React.ReactElement,
    { ...options } = {}
): RenderResult => {
    const utils = render(ui, { ...options });

    // Debug output to help diagnose rendering issues
    if (process.env.DEBUG) {
        console.log('Rendered HTML:', utils.container.innerHTML);
    }

    return utils;
};

// More robust element querying
export const queryColorPickerElements = (container: HTMLElement) => {
    const preview = container.querySelector('[data-testid="color-preview"]');
    const sliders = container.querySelectorAll('[data-testid="color-slider"]');
    const inputs = container.querySelectorAll('[data-testid="color-input"]');
    const hueSlider = container.querySelector('[data-testid="hue-slider"]');
    const saturationSlider = container.querySelector(
        '[data-testid="saturation-slider"]'
    );
    const lightnessSlider = container.querySelector(
        '[data-testid="lightness-slider"]'
    );
    const alphaSlider = container.querySelector('[data-testid="alpha-slider"]');

    return {
        preview,
        sliders,
        inputs,
        hueSlider,
        saturationSlider,
        lightnessSlider,
        alphaSlider,
    };
};

// More reliable event simulation
export const simulateSliderDrag = (
    slider: HTMLElement,
    position: number // 0 to 100
): void => {
    if (!slider) {
        throw new Error('Slider element not found');
    }

    const rect = slider.getBoundingClientRect();
    const x = rect.left + (rect.width * position) / 100;

    fireEvent.mouseDown(slider, {
        clientX: x,
        clientY: rect.top + rect.height / 2,
    });

    fireEvent.mouseMove(document, {
        clientX: x,
        clientY: rect.top + rect.height / 2,
    });

    fireEvent.mouseUp(document);
};

export const simulateColorInput = (
    input: HTMLElement | null,
    value: string,
    type: 'hex' | 'rgb' | 'hsl' = 'hex'
): void => {
    if (!input) {
        throw new Error('Input element not found');
    }

    fireEvent.change(input, { target: { value } });
    fireEvent.blur(input);
};

// Safer color comparison
export const colorMatches = (
    color1: RGBColor,
    color2: RGBColor,
    tolerance: number = 1
): boolean => {
    return (
        Math.abs(color1.r - color2.r) <= tolerance &&
        Math.abs(color1.g - color2.g) <= tolerance &&
        Math.abs(color1.b - color2.b) <= tolerance &&
        Math.abs((color1.a ?? 1) - (color2.a ?? 1)) <= tolerance / 255
    );
};

// Custom matchers
expect.extend({
    toMatchColor(received: RGBColor, expected: RGBColor) {
        const matches = colorMatches(received, expected);
        return {
            message: () =>
                `expected ${JSON.stringify(
                    received
                )} to match color ${JSON.stringify(expected)}`,
            pass: matches,
        };
    },
});

// Types for custom matchers
declare global {
    namespace jest {
        interface Matchers<R> {
            toMatchColor(expected: RGBColor): R;
        }
    }
}
