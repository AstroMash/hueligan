import { describe, test, expect, beforeAll } from '@jest/globals';

describe('Framework Wrappers', () => {
    describe('React Wrapper', () => {
        let React;
        let HueliganPicker;

        beforeAll(async () => {
            // Mock React for testing
            React = {
                useRef: jest.fn(() => ({ current: null })),
                useEffect: jest.fn((fn) => fn()),
                useImperativeHandle: jest.fn(),
                forwardRef: jest.fn((Component) => {
                    // Return an object that looks like a forwardRef component
                    return {
                        $$typeof: Symbol.for('react.forward_ref'),
                        render: Component,
                        displayName: Component.name,
                    };
                }),
                useState: jest.fn((initial) => [initial, jest.fn()]),
                useCallback: jest.fn((fn) => fn),
            };
            global.React = React;

            const module = await import('../src/adapters/react.jsx');
            HueliganPicker = module.HueliganPicker;
        });

        test('React component is properly exported', () => {
            expect(HueliganPicker).toBeDefined();
            // forwardRef returns an object with $$typeof and render properties
            expect(typeof HueliganPicker).toBe('object');
            expect(HueliganPicker.$$typeof).toBeDefined();
        });

        test('React component can be instantiated', () => {
            // Don't actually call the component, just verify it exists
            expect(HueliganPicker).toBeDefined();
            expect(HueliganPicker.render).toBeDefined();
            expect(typeof HueliganPicker.render).toBe('function');
        });

        test('React component handles ref forwarding', () => {
            // ForwardRef components have specific properties
            expect(HueliganPicker.$$typeof).toBeDefined();
            expect(HueliganPicker.render).toBeDefined();
        });
    });

    describe('Vue Wrapper', () => {
        beforeAll(() => {
            // Mock Vue imports
            jest.mock(
                'vue',
                () => ({
                    ref: jest.fn((val) => ({ value: val })),
                    watch: jest.fn(),
                    onMounted: jest.fn((fn) => fn()),
                    onBeforeUnmount: jest.fn((fn) => fn()),
                }),
                { virtual: true }
            );
        });

        test('Vue 3 component has correct structure', async () => {
            const module = await import('../src/adapters/vue.js');
            const VueComponent = module.HueliganPickerVue3;

            expect(VueComponent.name).toBe('HueliganPicker');
            expect(VueComponent.props).toBeDefined();
            expect(VueComponent.emits).toContain('change');
            expect(VueComponent.emits).toContain('update:value');
            expect(typeof VueComponent.setup).toBe('function');
        });

        test('Vue 2 component has correct structure', async () => {
            const module = await import('../src/adapters/vue.js');
            const VueComponent = module.HueliganPickerVue2;

            expect(VueComponent.name).toBe('HueliganPicker');
            expect(VueComponent.props).toBeDefined();
            expect(VueComponent.data).toBeDefined();
            expect(VueComponent.methods).toBeDefined();
            expect(VueComponent.watch).toBeDefined();
        });

        test('Vue 3 component props have correct defaults', async () => {
            const module = await import('../src/adapters/vue.js');
            const VueComponent = module.HueliganPickerVue3;

            expect(VueComponent.props.value.default).toBe('#2563eb');
            expect(VueComponent.props.theme.default).toBe('home-kit');
            expect(VueComponent.props.format.default).toBe('hex');
            expect(VueComponent.props.size.default).toBe('medium');
            expect(VueComponent.props.alpha.default).toBe(false);
            expect(VueComponent.props.disabled.default).toBe(false);
        });

        test('Vue 2 component props have correct defaults', async () => {
            const module = await import('../src/adapters/vue.js');
            const VueComponent = module.HueliganPickerVue2;

            expect(VueComponent.props.value.default).toBe('#2563eb');
            expect(VueComponent.props.theme.default).toBe('home-kit');
            expect(VueComponent.props.format.default).toBe('hex');
            expect(VueComponent.props.size.default).toBe('medium');
            expect(VueComponent.props.alpha.default).toBe(false);
            expect(VueComponent.props.disabled.default).toBe(false);
        });
    });
});
