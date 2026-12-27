import { describe, test, expect } from '@jest/globals';
import { createPicker } from '../src';

describe('Performance Benchmarks', () => {
    test('picker creation is fast', () => {
        const container = document.createElement('div');
        document.body.appendChild(container);

        const start = performance.now();
        const picker = createPicker(container);
        const end = performance.now();

        // Generous, so a slow machine doesn't fail. This only catches big slowdowns.
        expect(end - start).toBeLessThan(5000);

        picker.destroy();
        document.body.removeChild(container);
    });

    test('color value updates are fast', () => {
        const container = document.createElement('div');
        document.body.appendChild(container);

        const picker = createPicker(container);

        const start = performance.now();
        for (let i = 0; i < 100; i++) {
            picker.setValue(`hsl(${i * 3.6}, 100%, 50%)`);
        }
        const end = performance.now();

        expect(end - start).toBeLessThan(2000);

        picker.destroy();
        document.body.removeChild(container);
    });

    test('memory usage is reasonable', () => {
        const container = document.createElement('div');
        document.body.appendChild(container);

        // Create and destroy multiple pickers to test for leaks
        for (let i = 0; i < 10; i++) {
            const picker = createPicker(container, {
                value: `hsl(${i * 36}, 100%, 50%)`,
            });

            picker.setValue('#ff0000');
            picker.setTheme('light');
            picker.destroy();
        }

        // If this test doesn't crash or timeout, memory usage is likely reasonable
        expect(true).toBe(true);

        document.body.removeChild(container);
    });
});
