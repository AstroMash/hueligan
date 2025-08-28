import { describe, test, expect, beforeAll } from '@jest/globals';

describe('Framework Wrappers', () => {
    describe('React Wrapper', () => {
        let React;
        let WhickerPicker;
        let useWhickerTheme;

        beforeAll(async () => {
            // Mock React for testing
            React = {
                useRef: jest.fn(() => ({ current: null })),
                useEffect: jest.fn((fn) => fn()),
                useImperativeHandle: jest.fn(),
                forwardRef: jest.fn((fn) => fn),
                useState: jest.fn((initial) => [initial, jest.fn()]),
                useCallback: jest.fn((fn) => fn),
            };
            global.React = React;

            const module = await import('../src/framework-wrappers.js');
            WhickerPicker = module.WhickerPicker;
            useWhickerTheme = module.useWhickerTheme;
        });

        test('useWhickerTheme hook provides theme management', () => {
            // Mock useState to return our test data
            React.useState.mockReturnValueOnce(['dark', jest.fn()]);
            React.useState.mockReturnValueOnce([['dark', 'light'], jest.fn()]);

            const result = useWhickerTheme('dark');

            expect(result.currentTheme).toBe('dark');
            expect(result.availableThemes).toEqual(['dark', 'light']);
            expect(typeof result.registerTheme).toBe('function');
            expect(typeof result.exportTheme).toBe('function');
        });

        test('React component renders without errors', () => {
            const containerRef = { current: document.createElement('div') };
            React.useRef.mockReturnValue(containerRef);

            const props = {
                value: '#ff0000',
                theme: 'dark',
                onChange: jest.fn(),
            };

            // Should not throw when rendering
            expect(() => {
                WhickerPicker(props, null);
            }).not.toThrow();
        });
    });

    describe('Vue Wrapper', () => {
        test('Vue 3 component has correct structure', async () => {
            const module = await import('../src/framework-wrappers.js');
            const VueComponent = module.WhickerPickerVue3;

            expect(VueComponent.name).toBe('WhickerPicker');
            expect(VueComponent.props).toBeDefined();
            expect(VueComponent.emits).toContain('change');
            expect(VueComponent.emits).toContain('update:value');
            expect(typeof VueComponent.setup).toBe('function');
        });

        test('Vue 2 component has correct structure', async () => {
            const module = await import('../src/framework-wrappers.js');
            const VueComponent = module.WhickerPickerVue2;

            expect(VueComponent.name).toBe('WhickerPicker');
            expect(VueComponent.props).toBeDefined();
            expect(VueComponent.data).toBeDefined();
            expect(VueComponent.methods).toBeDefined();
            expect(VueComponent.watch).toBeDefined();
        });
    });
});
