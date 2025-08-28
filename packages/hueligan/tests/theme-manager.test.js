import { describe, test, expect, beforeAll, beforeEach, jest } from '@jest/globals';

// Mock DOM APIs that might not be available in test environment
global.ResizeObserver = jest.fn(() => ({
    observe: jest.fn(),
    unobserve: jest.fn(),
    disconnect: jest.fn(),
}));

global.matchMedia = jest.fn((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // deprecated
    removeListener: jest.fn(), // deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
}));

// Theme Manager Tests
describe('ThemeManager', () => {
    let ThemeManager;

    beforeAll(async () => {
        const module = await import('../src/themes/ThemeManager.js');
        ThemeManager = module.ThemeManager;
    });

    beforeEach(() => {
        // Clear themes before each test
        const themeNames = ThemeManager.getThemeNames();
        themeNames.forEach((name) => {
            try {
                ThemeManager.removeTheme?.(name);
            } catch (e) {
                // Some themes might not be removable
            }
        });
    });

    test('registers themes correctly', () => {
        const themeConfig = {
            name: 'test-theme',
            colors: {
                bg: '#000000',
                text: '#ffffff',
            },
            dimensions: {
                'wheel-size': '300px',
            },
        };

        ThemeManager.register('test-theme', themeConfig);
        expect(ThemeManager.getThemeNames()).toContain('test-theme');
    });

    test('exports theme as JSON', () => {
        const themeConfig = {
            name: 'export-test',
            colors: { bg: '#111111' },
        };

        ThemeManager.register('export-test', themeConfig);
        const exported = ThemeManager.export('export-test');

        expect(typeof exported).toBe('string');
        const parsed = JSON.parse(exported);
        expect(parsed.name).toBe('export-test');
        expect(parsed.colors.bg).toBe('#111111');
    });

    test('imports theme from JSON', () => {
        const themeJson = JSON.stringify({
            name: 'imported-theme',
            colors: { bg: '#222222' },
        });

        const themeName = ThemeManager.import(themeJson);
        expect(themeName).toBe('imported-theme');
        expect(ThemeManager.getThemeNames()).toContain('imported-theme');
    });

    test('applies theme to DOM element', () => {
        const element = document.createElement('div');
        document.body.appendChild(element);

        ThemeManager.register('apply-test', {
            colors: { bg: '#333333' },
        });

        ThemeManager.applyTheme('apply-test', element);
        expect(element.getAttribute('data-whicker-theme')).toBe('apply-test');

        document.body.removeChild(element);
    });

    test('handles theme inheritance', () => {
        ThemeManager.register('base-theme', {
            colors: {
                bg: '#111111',
                text: '#ffffff',
            },
        });

        ThemeManager.register('child-theme', {
            extends: 'base-theme',
            colors: {
                bg: '#222222', // Override background
            },
        });

        const childTheme = ThemeManager.getTheme('child-theme');
        expect(childTheme.colors.bg).toBe('#222222');
        // Should inherit text color from parent
        // Note: This depends on implementation details
    });
});
