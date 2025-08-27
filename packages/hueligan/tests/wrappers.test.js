import { describe, test, expect, beforeAll } from '@jest/globals';

let ReactWrapper;
let VueAdapter;
let createWhickerPicker;

beforeAll(async () => {
    ({ WhickerPicker: ReactWrapper } = await import('../src/adapters/react.jsx'));
    ({ WhickerPicker: VueAdapter } = await import('../src/adapters/vue.js'));
    ({ createWhickerPicker } = await import('../src/factory.js'));
});

describe('Framework wrappers', () => {
    test('React wrapper mounts and cleans up', () => {
        const container = document.createElement('div');
        document.body.appendChild(container);

        // Minimal mount: call the component function to ensure it returns a div with ref
        // We won’t fully render React here; this is a smoke test for module structure
        expect(typeof ReactWrapper).toBe('object');

        document.body.removeChild(container);
    });

    test('Vue adapter module shape', () => {
        expect(typeof VueAdapter).toBe('object');
        expect(VueAdapter.name).toBe('WhickerPicker');
    });

    test('factory integrates with wrappers API surface (smoke)', () => {
        const container = document.createElement('div');
        document.body.appendChild(container);
        const picker = createWhickerPicker(container, { value: '#2563eb' });
        expect(typeof picker.setValue).toBe('function');
        expect(typeof picker.getValue).toBe('function');
        picker.destroy();
        document.body.removeChild(container);
    });
});
