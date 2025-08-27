import { describe, test, expect, beforeAll } from '@jest/globals';

let ThemeManager;

beforeAll(async () => {
    ({ ThemeManager } = await import('../src/themes/ThemeManager.ts'));
});

describe('ThemeManager', () => {
    test('registers and lists themes', () => {
        const name = `test-${Date.now()}`;
        ThemeManager.register(name, {
            colors: { bg: '#000', text: '#fff' },
        });
        const names = ThemeManager.getThemeNames();
        expect(names).toContain(name);
    });

    test('export/import round trip', () => {
        const name = `export-${Date.now()}`;
        ThemeManager.register(name, {
            colors: { bg: '#111', text: '#eee' },
            dimensions: { 'wheel-size': 200 },
        });
        const json = ThemeManager.export(name);
        const importedName = ThemeManager.import(json);
        const names = ThemeManager.getThemeNames();
        expect(names).toContain(importedName);
    });

    test('getCSSVariables returns mapped variables', () => {
        const name = `vars-${Date.now()}`;
        ThemeManager.register(name, {
            colors: { bg: '#123456', border: '#abcdef' },
            dimensions: { 'wheel-size': 240 },
            typography: { 'font-family': 'Inter, sans-serif' },
        });
        const vars = ThemeManager.getCSSVariables(name);
        expect(vars['--wh-bg']).toBe('#123456');
        expect(vars['--wh-border']).toBe('#abcdef');
        expect(vars['--wh-wheel-size']).toBe('240px');
        expect(vars['--wh-font-family']).toBe('Inter, sans-serif');
    });
});
