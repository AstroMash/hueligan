import { expect, jest, test } from '@jest/globals';

test('a second copy of Hueligan on the page has the themes too', async () => {
    const first = await import('../src/index.js');
    jest.resetModules();
    const second = await import('../src/index.js');
    expect(second.ThemeManager).not.toBe(first.ThemeManager);
    expect(second.ThemeManager.getThemeNames()).toEqual(first.ThemeManager.getThemeNames());
    expect(second.ThemeManager.getThemeNames()).toContain('home-kit');
});
