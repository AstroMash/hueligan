/**
 * ThemeManager tests - Critical path
 */

import { ThemeManager } from '../src/themes/theme-manager.js';

describe('ThemeManager - Critical Path', () => {
    beforeEach(() => {
        // Clear any existing themes
        ThemeManager.clear();
    });

    describe('Theme Registration', () => {
        test('registers and retrieves themes', () => {
            const theme = {
                name: 'test',
                colors: {
                    bg: '#000000',
                    text: '#ffffff'
                }
            };

            ThemeManager.register('test', theme);
            const retrieved = ThemeManager.getTheme('test');
            
            expect(retrieved).toBeTruthy();
            expect(retrieved.name).toBe('test');
            expect(retrieved.colors.bg).toBe('#000000');
            expect(retrieved.colors.text).toBe('#ffffff');
        });

        test('returns theme names', () => {
            ThemeManager.register('theme1', { colors: { bg: '#000' } });
            ThemeManager.register('theme2', { colors: { bg: '#fff' } });
            
            const names = ThemeManager.getThemeNames();
            expect(names).toContain('theme1');
            expect(names).toContain('theme2');
            expect(names.length).toBe(2);
        });

        test('handles invalid registration', () => {
            expect(() => {
                ThemeManager.register(null, {});
            }).toThrow('Theme name must be a non-empty string');

            expect(() => {
                ThemeManager.register('test', null);
            }).toThrow('Theme config must be an object');
        });
    });

    describe('Theme Inheritance', () => {
        test('extends parent theme', () => {
            ThemeManager.register('base', {
                colors: {
                    bg: '#000000',
                    text: '#ffffff',
                    border: '#333333'
                }
            });

            ThemeManager.register('child', {
                extends: 'base',
                colors: {
                    bg: '#111111' // Override only bg
                }
            });

            const child = ThemeManager.getTheme('child');
            expect(child.colors.bg).toBe('#111111'); // Overridden
            expect(child.colors.text).toBe('#ffffff'); // Inherited
            expect(child.colors.border).toBe('#333333'); // Inherited
        });

        test('handles missing parent gracefully', () => {
            ThemeManager.register('orphan', {
                extends: 'non-existent',
                colors: { bg: '#000' }
            });

            const orphan = ThemeManager.getTheme('orphan');
            expect(orphan.colors.bg).toBe('#000');
        });
    });

    describe('Theme Export/Import', () => {
        test('exports theme as JSON', () => {
            const theme = {
                name: 'exportable',
                colors: { bg: '#123456' }
            };

            ThemeManager.register('exportable', theme);
            const json = ThemeManager.export('exportable');
            const parsed = JSON.parse(json);

            expect(parsed.name).toBe('exportable');
            expect(parsed.colors.bg).toBe('#123456');
        });

        test('imports theme from JSON', () => {
            const themeData = {
                name: 'imported',
                colors: {
                    bg: '#abcdef',
                    text: '#123456'
                }
            };

            const json = JSON.stringify(themeData);
            const name = ThemeManager.import(json);

            expect(name).toBe('imported');
            const imported = ThemeManager.getTheme('imported');
            expect(imported.colors.bg).toBe('#abcdef');
        });

        test('throws on invalid JSON import', () => {
            expect(() => {
                ThemeManager.import('not valid json');
            }).toThrow('Invalid JSON theme configuration');
        });

        test('throws on export of non-existent theme', () => {
            expect(() => {
                ThemeManager.export('does-not-exist');
            }).toThrow("Theme 'does-not-exist' not found");
        });
    });

    describe('CSS Variable Generation', () => {
        test('generates CSS variables correctly', () => {
            ThemeManager.register('css-test', {
                colors: {
                    bg: '#ffffff',
                    'focus-ring': '#0066ff'
                },
                dimensions: {
                    'wheel-size': 240,
                    spacing: '16px'
                }
            });

            const vars = ThemeManager.getCSSVariables('css-test');
            expect(vars['--wh-bg']).toBe('#ffffff');
            expect(vars['--wh-focus-ring']).toBe('#0066ff');
            expect(vars['--wh-wheel-size']).toBe('240px');
            expect(vars['--wh-spacing']).toBe('16px');
        });

        test('returns null for non-existent theme', () => {
            const vars = ThemeManager.getCSSVariables('non-existent');
            expect(vars).toBeNull();
        });
    });

    describe('Event Subscriptions', () => {
        test('notifies listeners on theme registration', () => {
            const callback = jest.fn();
            const unsubscribe = ThemeManager.subscribe(callback);

            ThemeManager.register('event-test', { colors: { bg: '#000' } });

            expect(callback).toHaveBeenCalledWith({
                event: 'register',
                theme: 'event-test'
            });

            unsubscribe();
            ThemeManager.register('event-test-2', { colors: { bg: '#fff' } });
            expect(callback).toHaveBeenCalledTimes(1); // Not called after unsubscribe
        });
    });
});
