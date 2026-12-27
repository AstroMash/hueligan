/**
 * The Vue 3 component, in the build of Vue that ordinary projects get, which
 * can't compile a `template`
 */

import * as Vue from 'vue';
import { HueliganPickerVue3 } from '../src/adapters/vue.js';

jest.mock('vue', () => jest.requireActual('@vue/runtime-dom'));

describe('Vue 3 adapter', () => {
    let app;
    let page;

    const show = (props) => {
        page = document.body.appendChild(document.createElement('div'));
        app = Vue.createApp({ render: () => Vue.h(HueliganPickerVue3, props) });
        app.mount(page);
    };

    afterEach(() => {
        app.unmount();
        page.remove();
    });

    test('puts the picker on the page', () => {
        show({ value: '#ff0000' });
        expect(page.querySelector('.hueligan-container')).not.toBeNull();
    });

    test('follows v-model both ways', async () => {
        const color = Vue.ref('#ff0000');
        const picker = Vue.ref(null);
        page = document.body.appendChild(document.createElement('div'));
        app = Vue.createApp({
            render: () =>
                Vue.h(HueliganPickerVue3, {
                    ref: picker,
                    value: color.value,
                    'onUpdate:value': (value) => (color.value = value),
                }),
        });
        app.mount(page);

        color.value = '#00ff00';
        await Vue.nextTick();
        expect(picker.value.getValue().value).toBe('#00FF00');

        picker.value.setValue('#0000ff');
        expect(color.value).toBe('#0000FF');
    });

    test('says when it opens and closes', async () => {
        const onOpen = jest.fn();
        const onClose = jest.fn();
        const picker = Vue.ref(null);
        show({ ref: picker, mode: 'swatch', onOpen, onClose });

        // The code for opening is only loaded when it's needed
        await new Promise((resolve) => setTimeout(resolve, 100));
        picker.value.open();
        expect(onOpen).toHaveBeenCalledTimes(1);
        picker.value.close();
        expect(onClose).toHaveBeenCalledTimes(1);
    });
});
