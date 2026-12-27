/**
 * Critical path tests for Web Component
 */

import '../src/element.js'; // This will register the custom element

describe('HueliganElement Web Component - Critical Path', () => {
    let element;

    beforeEach(() => {
        element = document.createElement('hueligan-picker');
    });

    afterEach(() => {
        if (element.parentNode) {
            element.parentNode.removeChild(element);
        }
    });

    describe('Lifecycle', () => {
        test('custom element is registered', () => {
            expect(customElements.get('hueligan-picker')).toBeDefined();
        });

        test('creates shadow DOM on connected', () => {
            document.body.appendChild(element);
            expect(element.shadowRoot).toBeTruthy();
            expect(element.shadowRoot.mode).toBe('open');
        });

        test('initializes internal hueligan instance', (done) => {
            document.body.appendChild(element);

            // Wait for initialization
            setTimeout(() => {
                expect(element._hueligan).toBeTruthy();
                expect(element._initialized).toBe(true);
                done();
            }, 100);
        });

        test('cleans up on disconnected', (done) => {
            document.body.appendChild(element);

            setTimeout(() => {
                expect(element._hueligan).toBeTruthy();

                // Disconnect
                document.body.removeChild(element);

                setTimeout(() => {
                    expect(element._hueligan).toBeNull();
                    done();
                }, 50);
            }, 100);
        });
    });

    describe('Attributes', () => {
        test('observes correct attributes', () => {
            const observed = element.constructor.observedAttributes;
            expect(observed).toContain('theme');
            expect(observed).toContain('format');
            expect(observed).toContain('size');
            expect(observed).toContain('alpha');
            expect(observed).toContain('disabled');
            expect(observed).toContain('value');
        });

        test('reflects attribute changes to properties', (done) => {
            document.body.appendChild(element);

            setTimeout(() => {
                element.setAttribute('theme', 'light');
                expect(element.theme).toBe('light');

                element.setAttribute('format', 'rgb');
                expect(element.format).toBe('rgb');

                element.setAttribute('size', '300');
                expect(element.size).toBe(300);

                element.setAttribute('alpha', '');
                expect(element.alpha).toBe(true);

                element.setAttribute('disabled', '');
                expect(element.disabled).toBe(true);

                done();
            }, 100);
        });

        test('handles boolean attributes correctly', () => {
            document.body.appendChild(element);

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
    });

    describe('Public API', () => {
        beforeEach((done) => {
            document.body.appendChild(element);
            setTimeout(done, 100); // Wait for initialization
        });

        test('setValue/getValue work correctly', () => {
            element.setValue('#ff0000');
            const value = element.getValue();
            expect(value).toBeTruthy();
            expect(value.hex.toLowerCase()).toBe('#ff0000');
        });

        test('setTheme changes theme', () => {
            element.setTheme('light');
            expect(element.getAttribute('theme')).toBe('light');
        });

        test('setFormat changes format', () => {
            element.setFormat('rgb');
            expect(element.getAttribute('format')).toBe('rgb');
        });

        test('setAlpha toggles alpha channel', () => {
            element.setAlpha(true);
            expect(element.hasAttribute('alpha')).toBe(true);

            element.setAlpha(false);
            expect(element.hasAttribute('alpha')).toBe(false);
        });

        test('setDisabled toggles disabled state', () => {
            element.setDisabled(true);
            expect(element.hasAttribute('disabled')).toBe(true);

            element.setDisabled(false);
            expect(element.hasAttribute('disabled')).toBe(false);
        });
    });

    describe('Events', () => {
        beforeEach((done) => {
            document.body.appendChild(element);
            setTimeout(done, 100);
        });

        test('dispatches hueligan:change event', (done) => {
            const handler = (e) => {
                expect(e.type).toBe('hueligan:change');
                expect(e.detail).toBeTruthy();
                expect(e.detail.hex).toBeTruthy();
                expect(e.bubbles).toBe(true);
                expect(e.composed).toBe(true); // Should cross shadow DOM
                done();
            };

            element.addEventListener('hueligan:change', handler);
            element.setValue('#00ff00');
        });

        test('on/off methods work for event handling', () => {
            const handler = jest.fn();

            element.on('change', handler);
            element.setValue('#0000ff');

            expect(handler).toHaveBeenCalled();

            handler.mockClear();
            element.off('change', handler);
            element.setValue('#ff00ff');

            expect(handler).not.toHaveBeenCalled();
        });
    });

    describe('Shadow DOM Encapsulation', () => {
        test('styles are encapsulated in shadow DOM', () => {
            document.body.appendChild(element);

            const shadowStyles = element.shadowRoot.querySelector('style');
            expect(shadowStyles).toBeTruthy();
            expect(shadowStyles.textContent).toContain('hueligan-container');
        });

        test('DOM structure is in shadow root', () => {
            document.body.appendChild(element);

            // Should not be in light DOM
            expect(element.querySelector('.hueligan-container')).toBeNull();

            // Should be in shadow DOM
            expect(element.shadowRoot.querySelector('.hueligan-container')).toBeTruthy();
            expect(element.shadowRoot.querySelector('.hueligan-wheel-control')).toBeTruthy();
            expect(element.shadowRoot.querySelector('.hueligan-brightness-control')).toBeTruthy();
            expect(element.shadowRoot.querySelector('.hueligan-input-controls')).toBeTruthy();
        });
    });
});
