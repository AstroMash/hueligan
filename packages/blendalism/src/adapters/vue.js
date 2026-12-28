import { h, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createEditor } from '../index.js';

/** For Vue 3, and Vue 2.7 */
export const GradientEditor = {
    name: 'GradientEditor',
    props: {
        value: { type: String, default: undefined },
        theme: { type: String, default: undefined },
        shape: { type: String, default: undefined },
        size: { type: [String, Number], default: undefined },
        presets: { type: Array, default: undefined },
        disabled: { type: Boolean, default: false },
    },
    emits: ['update:value', 'input', 'change'],
    setup(props, { emit, expose }) {
        const container = ref(null);
        let editor = null;

        onMounted(() => {
            editor = createEditor(container.value, {
                ...props,
                onInput: (gradient) => {
                    emit('update:value', gradient.value);
                    emit('input', gradient);
                },
                onChange: (gradient) => emit('change', gradient),
            });
        });
        onBeforeUnmount(() => editor?.remove());

        watch(
            () => [props.value, props.theme, props.shape, props.size, props.disabled],
            ([value, theme, shape, size, disabled]) =>
                editor?.setOptions({ value, theme, shape, size, disabled }),
        );
        watch(
            () => props.presets,
            (presets) => {
                if (editor && presets) editor.presets = presets;
            },
        );

        expose({ getEditor: () => editor });

        return () => h('div', { ref: container });
    },
};
