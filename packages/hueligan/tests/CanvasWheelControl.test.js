import { describe, test, expect, beforeAll, jest } from '@jest/globals';

describe('Performance Optimizations', () => {
    let CanvasWheelControl;

    beforeAll(async () => {
        const module = await import('../src/performance-optimizations.js');
        CanvasWheelControl = module.CanvasWheelControl;
    });

    test('debounces resize operations', (done) => {
        const canvas = document.createElement('canvas');
        document.body.appendChild(canvas);

        const mockSetupCanvas = jest.fn();
        const control = new CanvasWheelControl(canvas);
        control.setupCanvas = mockSetupCanvas;

        // Trigger multiple resize events rapidly
        if (control.resizeObserver) {
            const callback = control.resizeObserver.callback;
            callback(); // First call
            callback(); // Second call (should debounce)
            callback(); // Third call (should debounce)

            // Should only call setupCanvas once after debounce period
            setTimeout(() => {
                expect(mockSetupCanvas).toHaveBeenCalledTimes(1);
                document.body.removeChild(canvas);
                control.dispose();
                done();
            }, 150); // Longer than debounce period
        } else {
            // Skip test if ResizeObserver not available
            document.body.removeChild(canvas);
            done();
        }
    });

    test('caches canvas renders', () => {
        const canvas = document.createElement('canvas');
        canvas.width = 240;
        canvas.height = 240;
        document.body.appendChild(canvas);

        const control = new CanvasWheelControl(canvas);

        // First render should create cache entry
        control.render();
        expect(control.renderCache.size).toBeGreaterThan(0);

        // Second render should use cache
        const cacheSize = control.renderCache.size;
        control.render();
        expect(control.renderCache.size).toBe(cacheSize); // No new cache entries

        document.body.removeChild(canvas);
        control.dispose();
    });

    test('uses requestAnimationFrame for smooth rendering', () => {
        const mockRAF = jest.spyOn(global, 'requestAnimationFrame').mockImplementation((cb) => {
            setTimeout(cb, 16); // Simulate 60fps
            return 1;
        });

        const canvas = document.createElement('canvas');
        document.body.appendChild(canvas);

        const control = new CanvasWheelControl(canvas);

        control.scheduleRender();
        expect(mockRAF).toHaveBeenCalled();

        document.body.removeChild(canvas);
        control.dispose();
        mockRAF.mockRestore();
    });

    test('cleans up resources properly', () => {
        const canvas = document.createElement('canvas');
        document.body.appendChild(canvas);

        const control = new CanvasWheelControl(canvas);

        // Should have cache entries and potentially RAF scheduled
        control.render();
        control.dispose();

        // Cache should be cleared
        expect(control.renderCache.size).toBe(0);
        expect(control.isDisposed).toBe(true);

        document.body.removeChild(canvas);
    });
});
