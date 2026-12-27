describe('Integration Tests', () => {
    let createPicker;
    let HueliganCore;

    beforeAll(async () => {
        const factoryModule = await import('../src/factory.js');
        const coreModule = await import('../src/core.js');
        createPicker = factoryModule.createPicker;
        HueliganCore = coreModule.HueliganCore;
    });

    test('factory API creates working picker', () => {
        const container = document.createElement('div');
        document.body.appendChild(container);

        const picker = createPicker(container, {
            value: '#ff0000',
            theme: 'dark',
            onChange: jest.fn(),
        });

        expect(picker).toBeDefined();
        expect(typeof picker.getValue).toBe('function');
        expect(typeof picker.setValue).toBe('function');
        expect(typeof picker.setTheme).toBe('function');
        expect(typeof picker.destroy).toBe('function');

        // Test basic functionality
        picker.setValue('#00ff00');
        const value = picker.getValue();
        expect(value.hex).toBe('#00FF00');

        picker.destroy();
        document.body.removeChild(container);
    });

    test('core class handles slot-aware mode', () => {
        const container = document.createElement('div'); // Need a container
        const wheelContainer = document.createElement('div');
        const brightnessContainer = document.createElement('div');
        const inputsContainer = document.createElement('div');

        document.body.appendChild(container);
        document.body.appendChild(wheelContainer);
        document.body.appendChild(brightnessContainer);
        document.body.appendChild(inputsContainer);

        const core = new HueliganCore({
            container, // Required for HueliganCore
            wheelContainer,
            brightnessContainer,
            inputsContainer,
            value: '#0000ff',
        });

        expect(core.isSlotMode).toBe(true);
        expect(core.getValue().hex).toBe('#0000FF');

        core.dispose();
        document.body.removeChild(container);
        document.body.removeChild(wheelContainer);
        document.body.removeChild(brightnessContainer);
        document.body.removeChild(inputsContainer);
    });

    test('theme changes are applied correctly', async () => {
        const container = document.createElement('div');
        document.body.appendChild(container);

        // Import and register default themes
        const { registerDefaultThemes } = await import('../src/themes/default-themes.js');
        registerDefaultThemes();

        const picker = createPicker(container, {
            value: '#ff0000',
            theme: 'dark',
        });

        expect(picker.getTheme()).toBe('dark');

        picker.setTheme('light');
        expect(picker.getTheme()).toBe('light');

        picker.destroy();
        document.body.removeChild(container);
    });

    test('accessibility features work in integration', async () => {
        const container = document.createElement('div');
        document.body.appendChild(container);

        // Mock reduced motion preference
        global.matchMedia = jest.fn((query) => ({
            matches: query === '(prefers-reduced-motion: reduce)',
            addEventListener: jest.fn(),
            removeEventListener: jest.fn(),
        }));

        const picker = createPicker(container, {
            value: '#ff0000',
            theme: 'dark',
        });

        // Should respect reduced motion - check for the class instead
        expect(container.querySelector('.hueligan-reduced-motion')).toBeTruthy();

        picker.destroy();
        document.body.removeChild(container);
    });
});
