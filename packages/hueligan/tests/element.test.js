/**
 * Web Component tests - Critical path
 */

import { HueliganElement } from '../src/element.js';

// Mock HueliganCore since we're testing the element wrapper
jest.mock('../src/core.js', () => ({
    HueliganCore: jest.fn().mockImplementation(function (_options) {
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

describe('HueliganElement Web Component - Critical Path', () => {
    let element;

    beforeEach(() => {
        // Define custom element if not already defined
        if (!customElements.get('hueligan-picker')) {
            customElements.define('hueligan-picker', HueliganElement);
        }

        element = document.createElement('hueligan-picker');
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
            expect(element._hueligan).toBeTruthy();
            expect(element._initialized).toBe(true);
        });

        test('cleans up when disconnected from DOM', () => {
            document.body.appendChild(element);
            const hueligan = element._hueligan;

            document.body.removeChild(element);

            expect(hueligan.dispose).toHaveBeenCalled();
            expect(element._hueligan).toBeNull();
        });

        test('observed attributes are correct', () => {
            const observed = HueliganElement.observedAttributes;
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
            expect(element._hueligan.focus).toHaveBeenCalled();
        });
    });

    describe('Event Handling', () => {
        beforeEach(() => {
            document.body.appendChild(element);
        });

        test('dispatches hueligan:change event', (done) => {
            element.addEventListener('hueligan:change', (e) => {
                expect(e.detail).toBeTruthy();
                expect(e.bubbles).toBe(true);
                expect(e.composed).toBe(true);
                done();
            });

            // Simulate change from core
            const changeHandler = element._hueligan.constructor.mock.calls[0][0].onChange;
            changeHandler({ hex: '#ff0000' });
        });

        test('dispatches hueligan:input event', (done) => {
            element.addEventListener('hueligan:input', (e) => {
                expect(e.detail).toBeTruthy();
                expect(e.bubbles).toBe(true);
                expect(e.composed).toBe(true);
                done();
            });

            // Simulate input from core
            const inputHandler = element._hueligan.constructor.mock.calls[0][0].onInput;
            inputHandler({ hex: '#00ff00' });
        });

        test('on/off methods work with event mapping', () => {
            const handler = jest.fn();

            element.on('change', handler);
            element.dispatchEvent(new CustomEvent('hueligan:change'));
            expect(handler).toHaveBeenCalled();

            handler.mockClear();

            element.off('change', handler);
            element.dispatchEvent(new CustomEvent('hueligan:change'));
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

            const container = shadowRoot.querySelector('.hueligan-container');
            expect(container).toBeTruthy();

            // The core puts the wheel or square in here, and it's mocked in this file
            const area = shadowRoot.querySelector('.hueligan-controls-group');
            expect(area).toBeTruthy();

            const inputControls = shadowRoot.querySelector('.hueligan-input-controls');
            expect(inputControls).toBeTruthy();
        });

        test('applies theme data attribute', () => {
            element.setAttribute('theme', 'ocean');
            const container = element.shadowRoot.querySelector('.hueligan-container');
            expect(container.getAttribute('data-hueligan-theme')).toBe('ocean');
        });
    });
});
