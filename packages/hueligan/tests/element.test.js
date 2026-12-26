/**
 * Web Component tests - Critical path
 */

import { WhickerElement } from '../src/element.js';

// Mock WhickerCore since we're testing the element wrapper
jest.mock('../src/core.js', () => ({
    WhickerCore: jest.fn().mockImplementation(function (_options) {
        this.getValue = jest.fn().mockReturnValue({
            hex: '#2563eb',
            rgb: [37, 99, 235],
            hsl: [227, 84, 53],
            hsv: [227, 84, 92],
            value: '#2563eb',
            format: 'hex',
        });
        this.setValue = jest.fn();
        this.setTheme = jest.fn();
        this.setFormat = jest.fn();
        this.setSize = jest.fn();
        this.setAlpha = jest.fn();
        this.setDisabled = jest.fn();
        this.focus = jest.fn();
        this.dispose = jest.fn();
    }),
}));

describe('WhickerElement Web Component - Critical Path', () => {
    let element;

    beforeEach(() => {
        // Define custom element if not already defined
        if (!customElements.get('whicker-picker')) {
            customElements.define('whicker-picker', WhickerElement);
        }

        element = document.createElement('whicker-picker');
    });

    afterEach(() => {
        if (element.parentNode) {
            element.parentNode.removeChild(element);
        }
    });

    describe('Lifecycle', () => {
        test('initializes when connected to DOM', () => {
            document.body.appendChild(element);

            expect(element.shadowRoot).toBeTruthy();
            expect(element._whicker).toBeTruthy();
            expect(element._initialized).toBe(true);
        });

        test('cleans up when disconnected from DOM', () => {
            document.body.appendChild(element);
            const whicker = element._whicker;

            document.body.removeChild(element);

            expect(whicker.dispose).toHaveBeenCalled();
            expect(element._whicker).toBeNull();
        });

        test('observed attributes are correct', () => {
            const observed = WhickerElement.observedAttributes;
            expect(observed).toContain('theme');
            expect(observed).toContain('format');
            expect(observed).toContain('size');
            expect(observed).toContain('alpha');
            expect(observed).toContain('disabled');
            expect(observed).toContain('value');
        });
    });

    describe('Attribute Handling', () => {
        beforeEach(() => {
            document.body.appendChild(element);
        });

        test('theme attribute updates', () => {
            element.setAttribute('theme', 'light');
            expect(element.getAttribute('theme')).toBe('light');
            expect(element.theme).toBe('light');
        });

        test('value attribute updates', () => {
            element.setAttribute('value', '#ff0000');
            expect(element.getAttribute('value')).toBe('#ff0000');
            expect(element.value).toBe('#ff0000');
        });

        test('boolean attributes work correctly', () => {
            // Alpha
            expect(element.alpha).toBe(false);
            element.setAttribute('alpha', '');
            expect(element.alpha).toBe(true);
            element.removeAttribute('alpha');
            expect(element.alpha).toBe(false);

            // Disabled
            expect(element.disabled).toBe(false);
            element.setAttribute('disabled', '');
            expect(element.disabled).toBe(true);
            element.removeAttribute('disabled');
            expect(element.disabled).toBe(false);
        });

        test('size takes a name or a number of pixels', () => {
            element.setAttribute('size', 'large');
            expect(element.size).toBe('large');

            element.setAttribute('size', '300');
            expect(element.size).toBe(300);

            element.setAttribute('size', 'invalid');
            expect(element.size).toBe('medium'); // Default
        });
    });

    describe('Public API', () => {
        beforeEach(() => {
            document.body.appendChild(element);
        });

        test('setValue method', () => {
            element.setValue('#ff0000');
            expect(element.getAttribute('value')).toBe('#ff0000');
        });

        test('getValue method', () => {
            const value = element.getValue();
            expect(value).toBeTruthy();
            expect(value.hex).toBe('#2563eb');
        });

        test('setTheme method', () => {
            element.setTheme('ocean');
            expect(element.getAttribute('theme')).toBe('ocean');
        });

        test('setFormat method', () => {
            element.setFormat('rgb');
            expect(element.getAttribute('format')).toBe('rgb');
        });

        test('setAlpha method', () => {
            element.setAlpha(true);
            expect(element.hasAttribute('alpha')).toBe(true);

            element.setAlpha(false);
            expect(element.hasAttribute('alpha')).toBe(false);
        });

        test('setDisabled method', () => {
            element.setDisabled(true);
            expect(element.hasAttribute('disabled')).toBe(true);

            element.setDisabled(false);
            expect(element.hasAttribute('disabled')).toBe(false);
        });

        test('focus method delegates to core', () => {
            element.focus();
            expect(element._whicker.focus).toHaveBeenCalled();
        });
    });

    describe('Event Handling', () => {
        beforeEach(() => {
            document.body.appendChild(element);
        });

        test('dispatches whicker:change event', (done) => {
            element.addEventListener('whicker:change', (e) => {
                expect(e.detail).toBeTruthy();
                expect(e.bubbles).toBe(true);
                expect(e.composed).toBe(true);
                done();
            });

            // Simulate change from core
            const changeHandler = element._whicker.constructor.mock.calls[0][0].onChange;
            changeHandler({ hex: '#ff0000' });
        });

        test('dispatches whicker:input event', (done) => {
            element.addEventListener('whicker:input', (e) => {
                expect(e.detail).toBeTruthy();
                expect(e.bubbles).toBe(true);
                expect(e.composed).toBe(true);
                done();
            });

            // Simulate input from core
            const inputHandler = element._whicker.constructor.mock.calls[0][0].onInput;
            inputHandler({ hex: '#00ff00' });
        });

        test('on/off methods work with event mapping', () => {
            const handler = jest.fn();

            element.on('change', handler);
            element.dispatchEvent(new CustomEvent('whicker:change'));
            expect(handler).toHaveBeenCalled();

            handler.mockClear();

            element.off('change', handler);
            element.dispatchEvent(new CustomEvent('whicker:change'));
            expect(handler).not.toHaveBeenCalled();
        });
    });

    describe('Shadow DOM', () => {
        beforeEach(() => {
            document.body.appendChild(element);
        });

        test('creates shadow root with correct structure', () => {
            const shadowRoot = element.shadowRoot;
            expect(shadowRoot).toBeTruthy();

            const container = shadowRoot.querySelector('.whicker-container');
            expect(container).toBeTruthy();

            const wheelControl = shadowRoot.querySelector('.whicker-wheel-control');
            expect(wheelControl).toBeTruthy();

            const brightnessControl = shadowRoot.querySelector('.whicker-brightness-control');
            expect(brightnessControl).toBeTruthy();

            const inputControls = shadowRoot.querySelector('.whicker-input-controls');
            expect(inputControls).toBeTruthy();
        });

        test('applies theme data attribute', () => {
            element.setAttribute('theme', 'ocean');
            const container = element.shadowRoot.querySelector('.whicker-container');
            expect(container.getAttribute('data-whicker-theme')).toBe('ocean');
        });
    });
});
