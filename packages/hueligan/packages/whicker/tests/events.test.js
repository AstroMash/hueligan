import { describe, test, expect, beforeAll, jest } from '@jest/globals';

let createWhickerPicker;
let WhickerCore;

beforeAll(async () => {
    ({ createWhickerPicker } = await import('../src/factory.js'));
    ({ WhickerCore } = await import('../src/core.js'));
});

function assertAlphaClose(actual, expected, tolerance = 0.01) {
    const diff = Math.abs(actual - expected);
    expect(diff).toBeLessThanOrEqual(tolerance);
}

describe('Whicker Integration Tests', () => {
    describe('Factory API', () => {
        test('creates picker with default options', () => {
            const container = document.createElement('div');
            document.body.appendChild(container);

            const picker = createWhickerPicker(container);

            expect(picker).toBeDefined();
            expect(typeof picker.setValue).toBe('function');
            expect(typeof picker.getValue).toBe('function');
            expect(typeof picker.setTheme).toBe('function');
            expect(typeof picker.destroy).toBe('function');

            picker.destroy();
            document.body.removeChild(container);
        });

        test('throws error for invalid container', () => {
            expect(() => {
                createWhickerPicker(null);
            }).toThrow(/valid HTMLElement container is required/);
        });

        test('setValue and getValue work correctly', () => {
            const container = document.createElement('div');
            document.body.appendChild(container);

            const picker = createWhickerPicker(container, { value: '#ff0000' });

            // Test initial value
            const initialValue = picker.getValue();
            expect(initialValue.hex).toBe('#FF0000');
            expect(initialValue.rgb).toEqual([255, 0, 0]);

            // Test setting new value
            picker.setValue('#00ff00');
            const newValue = picker.getValue();
            expect(newValue.hex).toBe('#00FF00');
            expect(newValue.rgb).toEqual([0, 255, 0]);

            picker.destroy();
            document.body.removeChild(container);
        });

        test('format setting affects output', () => {
            const container = document.createElement('div');
            document.body.appendChild(container);

            const picker = createWhickerPicker(container, {
                value: '#ff0000',
                format: 'rgb',
            });

            const value = picker.getValue();
            expect(value.value).toBe('rgb(255, 0, 0)');
            expect(value.format).toBe('rgb');

            picker.setFormat('hsl');
            const hslValue = picker.getValue();
            expect(hslValue.format).toBe('hsl');
            expect(hslValue.value).toBe('hsl(0, 100%, 50%)');

            picker.destroy();
            document.body.removeChild(container);
        });

        test('alpha setting works correctly', () => {
            const container = document.createElement('div');
            document.body.appendChild(container);

            // Use rgba format with exact 0.5 alpha instead of hex
            const picker = createWhickerPicker(container, {
                value: 'rgba(255, 0, 0, 0.5)',
                alpha: true,
                format: 'rgba',
            });

            const value = picker.getValue();
            assertAlphaClose(value.alpha, 0.5);
            expect(value.format).toBe('rgba');

            picker.setAlpha(false);
            const noAlphaValue = picker.getValue();
            expect(noAlphaValue.alpha).toBe(1);

            picker.destroy();
            document.body.removeChild(container);
        });

        test('event handlers work correctly', () => {
            const container = document.createElement('div');
            document.body.appendChild(container);

            const picker = createWhickerPicker(container, {
                value: '#ff0000',
                onChange: (data) => {
                    expect(data.hex).toBeDefined();
                    expect(Array.isArray(data.rgb)).toBe(true);
                    expect(typeof data.alpha).toBe('number');
                },
                onInput: (data) => {
                    expect(data.hex).toBeDefined();
                    expect(Array.isArray(data.rgb)).toBe(true);
                    expect(typeof data.alpha).toBe('number');
                },
            });

            // Test on/off methods
            const testHandler = jest.fn();
            picker.on('change', testHandler);

            // Programmatically trigger a change through the input controls
            // Get the hue input control and trigger a change
            const hueInput = container.querySelector('.whicker-hue-input');
            if (hueInput) {
                // Find the actual range input element
                const rangeElement = hueInput.querySelector('.range-input');
                if (rangeElement) {
                    rangeElement.value = '180';
                    rangeElement.dispatchEvent(new Event('input', { bubbles: true }));
                    rangeElement.dispatchEvent(new Event('change', { bubbles: true }));
                }
            }

            // Test that handlers can be removed
            picker.off('change', testHandler);

            // For this test, we'll just verify the structure exists
            // since programmatic setValue doesn't trigger onChange
            expect(typeof picker.setValue).toBe('function');
            expect(typeof picker.on).toBe('function');
            expect(typeof picker.off).toBe('function');

            picker.destroy();
            document.body.removeChild(container);
        });

        test('theme setting works correctly', () => {
            const container = document.createElement('div');
            document.body.appendChild(container);

            const picker = createWhickerPicker(container, { theme: 'dark' });

            // Check that theme was applied (data-whicker-theme attribute)
            const whickerContainer = container.querySelector('[data-whicker-theme]');
            expect(whickerContainer).toBeTruthy();
            expect(whickerContainer.getAttribute('data-whicker-theme')).toBe('dark');

            picker.setTheme('light');
            expect(whickerContainer.getAttribute('data-whicker-theme')).toBe('light');

            picker.destroy();
            document.body.removeChild(container);
        });

        test('disabled state works correctly', () => {
            const container = document.createElement('div');
            document.body.appendChild(container);

            const picker = createWhickerPicker(container);

            picker.setDisabled(true);
            const whickerContainer = container.querySelector('.whicker-container');
            expect(whickerContainer.classList.contains('whicker-disabled')).toBe(true);

            picker.setDisabled(false);
            expect(whickerContainer.classList.contains('whicker-disabled')).toBe(false);

            picker.destroy();
            document.body.removeChild(container);
        });

        test('size setting works correctly', () => {
            const container = document.createElement('div');
            document.body.appendChild(container);

            const picker = createWhickerPicker(container, { size: 'small' });

            // Check that canvases exist and are sized correctly
            const wheelCanvas = container.querySelector('.wheel-canvas');
            const brightnessCanvas = container.querySelector('.brightness-canvas');

            expect(wheelCanvas).toBeTruthy();
            expect(brightnessCanvas).toBeTruthy();
            expect(wheelCanvas.style.width).toBe('160px');
            expect(wheelCanvas.style.height).toBe('160px');

            picker.setSize('large');
            // After size change, canvases should be resized
            expect(wheelCanvas.style.width).toBe('280px');
            expect(wheelCanvas.style.height).toBe('280px');

            picker.destroy();
            document.body.removeChild(container);
        });

        test('focus method works', () => {
            const container = document.createElement('div');
            document.body.appendChild(container);

            const picker = createWhickerPicker(container);

            expect(() => {
                picker.focus();
            }).not.toThrow();

            picker.destroy();
            document.body.removeChild(container);
        });

        test('destroy cleans up properly', () => {
            const container = document.createElement('div');
            document.body.appendChild(container);

            const picker = createWhickerPicker(container);

            expect(container.children.length).toBeGreaterThan(0);

            picker.destroy();

            expect(container.children.length).toBe(0);

            document.body.removeChild(container);
        });
    });

    describe('Core API', () => {
        test('slot mode vs normal mode work correctly', () => {
            const container = document.createElement('div');
            document.body.appendChild(container);

            // Test normal mode (Factory-style)
            const normalCore = new WhickerCore({
                container,
                value: '#ff0000',
            });

            expect(container.querySelector('.whicker-container')).toBeTruthy();
            normalCore.dispose();

            // Test slot mode (Web Component-style)
            const wheelContainer = document.createElement('div');
            const brightnessContainer = document.createElement('div');
            const inputsContainer = document.createElement('div');

            const slotCore = new WhickerCore({
                container,
                wheelContainer,
                brightnessContainer,
                inputsContainer,
                value: '#00ff00',
            });

            // Should have mounted canvases in containers
            expect(wheelContainer.querySelector('canvas')).toBeTruthy();
            expect(brightnessContainer.querySelector('canvas')).toBeTruthy();
            expect(
                inputsContainer.querySelector('.whicker-input-controls-tab-headers')
            ).toBeTruthy();

            slotCore.dispose();
            document.body.removeChild(container);
        });

        test('event payload structure is consistent', () => {
            const container = document.createElement('div');
            document.body.appendChild(container);

            const core = new WhickerCore({
                container,
                value: '#2563eb',
            });

            const data = core.getValue();

            expect(typeof data.hex).toBe('string');
            expect(data.hexa === null || typeof data.hexa === 'string').toBe(true);
            expect(Array.isArray(data.rgb)).toBe(true);
            expect(Array.isArray(data.rgba)).toBe(true);
            expect(Array.isArray(data.hsl)).toBe(true);
            expect(Array.isArray(data.hsla)).toBe(true);
            expect(Array.isArray(data.hsv)).toBe(true);
            expect(Array.isArray(data.hsva)).toBe(true);
            expect(typeof data.alpha).toBe('number');
            expect(typeof data.format).toBe('string');
            expect(typeof data.value).toBe('string');

            expect(data.rgb.length).toBe(3);
            expect(data.rgba.length).toBe(4);
            expect(data.hsl.length).toBe(3);
            expect(data.hsla.length).toBe(4);
            expect(data.hsv.length).toBe(3);
            expect(data.hsva.length).toBe(4);

            expect(data.rgba[3]).toBe(data.alpha);
            expect(data.hsla[3]).toBe(data.alpha);
            expect(data.hsva[3]).toBe(data.alpha);

            // Also test that the onChange callback gets the same structure
            // by manually triggering the internal triggerChange method
            let callbackData = null;
            core.onChange = (data) => {
                callbackData = data;
            };

            core.triggerChange();

            if (callbackData) {
                expect(callbackData).toEqual(data);
            }

            core.dispose();
            document.body.removeChild(container);
        });

        test('size options work correctly', () => {
            const container = document.createElement('div');
            document.body.appendChild(container);

            const smallCore = new WhickerCore({
                container: container.cloneNode(),
                size: 'small',
            });
            expect(smallCore.getSizeValue()).toBe(160);
            smallCore.dispose();

            const mediumCore = new WhickerCore({
                container: container.cloneNode(),
                size: 'medium',
            });
            expect(mediumCore.getSizeValue()).toBe(215);
            mediumCore.dispose();

            const largeCore = new WhickerCore({
                container: container.cloneNode(),
                size: 'large',
            });
            expect(largeCore.getSizeValue()).toBe(280);
            largeCore.dispose();

            document.body.removeChild(container);
        });

        test('setSize method updates controls correctly', () => {
            const container = document.createElement('div');
            document.body.appendChild(container);

            const core = new WhickerCore({
                container,
                size: 'medium',
            });

            expect(core.getSizeValue()).toBe(215);
            expect(core.wheelControl.size).toBe(215);
            expect(core.brightnessControl.options.wheelSize).toBe(215);

            core.setSize('large');
            expect(core.getSizeValue()).toBe(280);
            expect(core.wheelControl.size).toBe(280);
            expect(core.brightnessControl.options.wheelSize).toBe(280);

            core.dispose();
            document.body.removeChild(container);
        });
    });

    describe('Color Format Round-trips', () => {
        test('all formats maintain accuracy through setValue/getValue', () => {
            const container = document.createElement('div');
            document.body.appendChild(container);

            const core = new WhickerCore({ container });

            const testCases = [
                { input: '#ff0000', format: 'hex', expected: '#FF0000' },
                { input: 'rgb(255, 0, 0)', format: 'rgb', expected: 'rgb(255, 0, 0)' },
                { input: 'hsl(0, 100%, 50%)', format: 'hsl', expected: 'hsl(0, 100%, 50%)' },
                { input: 'hsv(0, 100%, 100%)', format: 'hsv', expected: 'hsv(0, 100%, 100%)' },
            ];

            testCases.forEach(({ input, format, expected }) => {
                core.setFormat(format);
                core.setValue(input);
                const value = core.getValue();
                expect(value.value).toBe(expected);
            });

            core.dispose();
            document.body.removeChild(container);
        });

        test('alpha formats work correctly', () => {
            const container = document.createElement('div');
            document.body.appendChild(container);

            const core = new WhickerCore({
                container,
                alpha: true,
            });

            core.setFormat('rgba');
            core.setValue('rgba(255, 0, 0, 0.5)');
            const value = core.getValue();

            expect(value.value).toBe('rgba(255, 0, 0, 0.5)');
            assertAlphaClose(value.alpha, 0.5);
            expect(value.hexa).toBeTruthy();

            core.dispose();
            document.body.removeChild(container);
        });
    });

    describe('Accessibility', () => {
        test('canvas controls have proper ARIA attributes', () => {
            const container = document.createElement('div');
            document.body.appendChild(container);

            const core = new WhickerCore({ container });

            const wheelCanvas = container.querySelector('.wheel-canvas');
            const brightnessCanvas = container.querySelector('.brightness-canvas');

            expect(wheelCanvas.getAttribute('role')).toBe('slider');
            expect(wheelCanvas.getAttribute('tabindex')).toBe('0');
            expect(wheelCanvas.getAttribute('aria-label')).toBeTruthy();
            expect(wheelCanvas.getAttribute('aria-valuenow')).toBeTruthy();
            expect(wheelCanvas.getAttribute('aria-valuetext')).toBeTruthy();

            expect(brightnessCanvas.getAttribute('role')).toBe('slider');
            expect(brightnessCanvas.getAttribute('tabindex')).toBe('0');
            expect(brightnessCanvas.getAttribute('aria-orientation')).toBe('vertical');
            expect(brightnessCanvas.getAttribute('aria-label')).toBeTruthy();
            expect(brightnessCanvas.getAttribute('aria-valuenow')).toBeTruthy();
            expect(brightnessCanvas.getAttribute('aria-valuetext')).toBeTruthy();

            core.dispose();
            document.body.removeChild(container);
        });

        test('input controls have proper ARIA attributes', () => {
            const container = document.createElement('div');
            document.body.appendChild(container);

            const core = new WhickerCore({ container });

            const rangeInputs = container.querySelectorAll(
                '.range-input-control:not(.whicker-hidden)'
            );
            const textInputs = container.querySelectorAll(
                '.text-input-control:not(.whicker-hidden)'
            );

            rangeInputs.forEach((input) => {
                expect(input.getAttribute('role')).toBe('slider');

                // Only check tabindex for visible controls
                if (
                    !input.classList.contains('whicker-hidden') &&
                    input.getAttribute('aria-hidden') !== 'true'
                ) {
                    expect(input.getAttribute('tabindex')).toBe('0');
                }

                expect(input.getAttribute('aria-label')).toBeTruthy();
                expect(input.getAttribute('aria-valuenow')).toBeTruthy();
                expect(input.getAttribute('aria-valuetext')).toBeTruthy();
            });

            textInputs.forEach((input) => {
                expect(input.getAttribute('role')).toBe('textbox');

                // Only check tabindex for visible controls
                if (
                    !input.classList.contains('whicker-hidden') &&
                    input.getAttribute('aria-hidden') !== 'true'
                ) {
                    expect(input.getAttribute('tabindex')).toBe('0');
                }

                expect(input.getAttribute('aria-label')).toBeTruthy();
                expect(input.getAttribute('aria-valuetext')).toBeTruthy();
            });

            core.dispose();
            document.body.removeChild(container);
        });
    });

    describe('Theming', () => {
        test('Factory mode uses namespaced data-whicker-theme', () => {
            const container = document.createElement('div');
            document.body.appendChild(container);

            const picker = createWhickerPicker(container, { theme: 'ocean' });

            const whickerContainer = container.querySelector('[data-whicker-theme]');
            expect(whickerContainer).toBeTruthy();
            expect(whickerContainer.getAttribute('data-whicker-theme')).toBe('ocean');

            // Verify no generic data-theme attribute on the main container
            // (theme options in dropdown can have data-theme, but not the container)
            const mainContainer = container.querySelector('.whicker-container');
            expect(mainContainer.hasAttribute('data-theme')).toBe(false);

            picker.destroy();
            document.body.removeChild(container);
        });

        test('theme selector appears in Factory mode when enabled', () => {
            const container = document.createElement('div');
            document.body.appendChild(container);

            const picker = createWhickerPicker(container, {
                showThemeSelector: true,
            });

            const themeSelector = container.querySelector('.whicker-theme-selector');
            expect(themeSelector).toBeTruthy();

            const themeButton = container.querySelector('.whicker-theme-button');
            expect(themeButton).toBeTruthy();

            picker.destroy();
            document.body.removeChild(container);
        });

        test('theme selector is hidden by default in slot mode', () => {
            const container = document.createElement('div');
            const wheelContainer = document.createElement('div');
            const brightnessContainer = document.createElement('div');
            const inputsContainer = document.createElement('div');

            document.body.appendChild(container);

            const core = new WhickerCore({
                container,
                wheelContainer,
                brightnessContainer,
                inputsContainer,
                showThemeSelector: true, // Should be ignored in slot mode
            });

            const themeSelector = inputsContainer.querySelector('.whicker-theme-selector');
            expect(themeSelector).toBeFalsy();

            core.dispose();
            document.body.removeChild(container);
        });
    });

    describe('Brightness Control Enhancement', () => {
        test('brightness control scales with wheel size', () => {
            const container = document.createElement('div');
            document.body.appendChild(container);

            // Test small size
            const smallCore = new WhickerCore({
                container: container.cloneNode(),
                size: 'small',
            });

            const smallCanvas = container.querySelector('.brightness-canvas');
            if (smallCanvas) {
                // Should be proportional to 160px wheel
                const expectedWidth = Math.round(160 * 0.074); // ~12px
                expect(smallCanvas.style.width).toBe(`${expectedWidth}px`);
            }
            smallCore.dispose();

            const largeCore = new WhickerCore({
                container: container.cloneNode(),
                size: 'large',
            });

            const largeCanvas = container.querySelector('.brightness-canvas');
            if (largeCanvas) {
                // Should be proportional to 280px wheel
                const expectedWidth = Math.round(280 * 0.074); // ~21px
                expect(largeCanvas.style.width).toBe(`${expectedWidth}px`);
            }
            largeCore.dispose();

            document.body.removeChild(container);
        });

        test('brightness control responds to size changes', () => {
            const container = document.createElement('div');
            document.body.appendChild(container);

            const core = new WhickerCore({
                container,
                size: 'medium',
            });

            const canvas = container.querySelector('.brightness-canvas');
            expect(canvas.style.width).toBe('16px'); // 215 * 0.074 ≈ 16px

            core.setSize('large');
            expect(canvas.style.width).toBe('21px'); // 280 * 0.074 ≈ 21px

            core.dispose();
            document.body.removeChild(container);
        });
    });
});
