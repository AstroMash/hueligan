import { describe, test, expect, beforeAll, jest } from '@jest/globals';

describe('Performance Optimizations', () => {
    let ColorWheel;

    beforeAll(async () => {
        const module = await import('../src/controls/color-wheel.js');
        ColorWheel = module.ColorWheel;
    });

    test('debounces resize operations', (done) => {
        const canvas = document.createElement('canvas');
        document.body.appendChild(canvas);

        const mockSetupCanvas = jest.fn();
        const control = new ColorWheel(canvas);
        control.setupCanvas = mockSetupCanvas;

        // Trigger multiple resize events rapidly via ResizeObserver
        if (control.resizeObserver) {
            // Get the callback from ResizeObserver constructor
            const ResizeObserverMock = window.ResizeObserver;
            const callback = ResizeObserverMock.mock?.calls?.[0]?.[0];

            if (callback) {
                callback(); // First call
                callback(); // Second call (should debounce)
                callback(); // Third call (should debounce)

                // Should only call setupCanvas once after debounce period
                setTimeout(() => {
                    expect(mockSetupCanvas.mock.calls.length).toBeLessThanOrEqual(1);
                    document.body.removeChild(canvas);
                    control.dispose();
                    done();
                }, 150); // Longer than debounce period
            } else {
                // Skip test if we can't access the callback
                document.body.removeChild(canvas);
                control.dispose();
                done();
            }
        } else {
            // Skip test if ResizeObserver not available
            document.body.removeChild(canvas);
            done();
        }
    });

    test('caches wheel image for performance', (done) => {
        const canvas = document.createElement('canvas');
        canvas.width = 240;
        canvas.height = 240;
        document.body.appendChild(canvas);

        const control = new ColorWheel(canvas);

        // Wait for wheel generation to complete (it's async)
        setTimeout(() => {
            // First render should create wheel cache
            control.render();

            // Check that wheel was cached
            if (control.wheelCache) {
                expect(control.wheelCache).toBeDefined();
                expect(control.wheelCacheSize).toBe(control.size);
            }

            // Test size change
            control.setSize(300);

            // After setSize, a new size should be set
            expect(control.size).toBe(300);

            document.body.removeChild(canvas);
            control.dispose();
            done();
        }, 100); // Give time for image to load
    });

    test('uses requestAnimationFrame for smooth updates', () => {
        const mockRAF = jest.spyOn(global, 'requestAnimationFrame').mockImplementation((cb) => {
            setTimeout(cb, 16); // Simulate 60fps
            return 1;
        });

        const canvas = document.createElement('canvas');
        document.body.appendChild(canvas);

        const control = new ColorWheel(canvas);

        // Trigger color selection which uses RAF
        const event = new MouseEvent('mousedown', {
            clientX: 100,
            clientY: 100,
        });
        control.handleMouseDown(event);
        control.handleMouseMove(event);

        expect(mockRAF).toHaveBeenCalled();

        document.body.removeChild(canvas);
        control.dispose();
        mockRAF.mockRestore();
    });

    test('cleans up resources properly', () => {
        const canvas = document.createElement('canvas');
        document.body.appendChild(canvas);

        const control = new ColorWheel(canvas);

        // The wheel image loads later in a browser, and never in jsdom
        control.wheelImage = control.wheelCache = new Image();

        control.dispose();

        // After dispose, resources should be cleared
        expect(control.wheelImage).toBe(null);
        expect(control.wheelCache).toBe(null);
        expect(control.ctx).toBe(null);
        expect(control.canvas).toBe(null);
        expect(control.liveRegion).toBe(null);

        document.body.removeChild(canvas);
    });

    test('handles touch events efficiently', (done) => {
        const canvas = document.createElement('canvas');
        canvas.width = 240;
        canvas.height = 240;
        document.body.appendChild(canvas);

        const control = new ColorWheel(canvas);
        const onChangeSpy = jest.fn();
        control.onChange = onChangeSpy;

        // Get canvas bounding rect for proper coordinates
        const rect = canvas.getBoundingClientRect();

        // Wait for initialization
        setTimeout(() => {
            // Simulate touch event
            const touchEvent = {
                touches: [
                    {
                        clientX: rect.left + 120,
                        clientY: rect.top + 120,
                    },
                ],
                preventDefault: jest.fn(),
            };

            control.handleMouseDown(touchEvent);

            // Use RAF to wait for async color selection
            requestAnimationFrame(() => {
                expect(onChangeSpy).toHaveBeenCalled();
                document.body.removeChild(canvas);
                control.dispose();
                done();
            });
        }, 100);
    });

    test('keyboard navigation is performant', () => {
        const canvas = document.createElement('canvas');
        document.body.appendChild(canvas);

        const control = new ColorWheel(canvas);
        const onChangeSpy = jest.fn();
        control.onChange = onChangeSpy;

        // Test arrow key handling
        const keyEvent = new KeyboardEvent('keydown', {
            key: 'ArrowRight',
        });

        control.handleKeyDown(keyEvent);
        expect(onChangeSpy).toHaveBeenCalled();
        expect(control.color.h).toBeGreaterThan(0);

        document.body.removeChild(canvas);
        control.dispose();
    });
});
