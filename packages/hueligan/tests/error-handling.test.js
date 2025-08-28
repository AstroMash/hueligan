/**
 * Comprehensive Test Suite for Whicker v2.0
 * Tests ThemeManager, accessibility features, performance optimizations, and framework wrappers
 */

import { describe, test, expect } from '@jest/globals';
import { createWhickerPicker } from '../src/factory.js';

// Error Handling Tests
describe('Error Handling', () => {
    test('handles invalid container gracefully', () => {
        expect(() => {
            createWhickerPicker(null);
        }).toThrow('valid HTMLElement container is required');

        expect(() => {
            createWhickerPicker('not-an-element');
        }).toThrow('valid HTMLElement container is required');
    });

    test('handles invalid color values gracefully', () => {
        const container = document.createElement('div');
        document.body.appendChild(container);

        const picker = createWhickerPicker(container);

        // Invalid values should not crash
        expect(() => {
            picker.setValue('not-a-color');
        }).not.toThrow();

        expect(() => {
            picker.setValue(null);
        }).not.toThrow();

        picker.destroy();
        document.body.removeChild(container);
    });

    test('handles theme errors gracefully', async () => {
        const { ThemeManager } = await import('../src/themes/ThemeManager.js');

        // Invalid theme registration should throw
        expect(() => {
            ThemeManager.register('', {});
        }).toThrow();

        expect(() => {
            ThemeManager.register('test', null);
        }).toThrow();

        // Invalid export should throw
        expect(() => {
            ThemeManager.export('non-existent-theme');
        }).toThrow();
    });
});
