/**
 * @fileoverview Vue adapter for Whicker color picker
 * Supports both Vue 2 and Vue 3
 */

import { createWhickerPicker } from '../factory.js';
import { ref, onMounted, onUnmounted, watch } from 'vue';

/**
 * Vue 3 Composition API component
 */
export const WhickerPicker = {
    name: 'WhickerPicker',
    props: {
        modelValue: {
            type: String,
            default: '#2563eb',
        },
        theme: {
            type: String,
            default: 'dark',
        },
        format: {
            type: String,
            default: 'hex',
        },
        size: {
            type: [Number, String],
            default: 240,
        },
        alpha: {
            type: Boolean,
            default: false,
        },
        disabled: {
            type: Boolean,
            default: false,
        },
    },
    emits: ['update:modelValue', 'change', 'input'],
    setup(props, { emit }) {
        const containerRef = ref(null);
        let picker = null;

        onMounted(() => {
            if (containerRef.value) {
                picker = createWhickerPicker(containerRef.value, {
                    value: props.modelValue,
                    theme: props.theme,
                    format: props.format,
                    size: typeof props.size === 'string' ? parseInt(props.size) : props.size,
                    alpha: props.alpha,
                    disabled: props.disabled,
                    onChange: (data) => {
                        emit('update:modelValue', data.value);
                        emit('change', data);
                    },
                    onInput: (data) => {
                        emit('update:modelValue', data.value);
                        emit('input', data);
                    },
                });
            }
        });

        onUnmounted(() => {
            picker?.destroy();
        });

        // Watch for prop changes
        watch(
            () => props.modelValue,
            (newVal) => {
                if (picker && newVal !== picker.getValue()) {
                    picker.setValue(newVal);
                }
            }
        );

        watch(
            () => props.theme,
            (newVal) => picker?.setTheme(newVal)
        );
        watch(
            () => props.format,
            (newVal) => picker?.setFormat(newVal)
        );
        watch(
            () => props.size,
            (newVal) => {
                picker?.setSize(typeof newVal === 'string' ? parseInt(newVal) : newVal);
            }
        );
        watch(
            () => props.alpha,
            (newVal) => picker?.setAlpha(newVal)
        );
        watch(
            () => props.disabled,
            (newVal) => picker?.setDisabled(newVal)
        );

        return {
            containerRef,
        };
    },
    template: '<div ref="containerRef"></div>',
};

/**
 * Vue 2 compatible version
 */
export const WhickerPickerVue2 = {
    name: 'WhickerPicker',
    props: {
        value: {
            type: String,
            default: '#2563eb',
        },
        theme: {
            type: String,
            default: 'dark',
        },
        format: {
            type: String,
            default: 'hex',
        },
        size: {
            type: [Number, String],
            default: 240,
        },
        alpha: {
            type: Boolean,
            default: false,
        },
        disabled: {
            type: Boolean,
            default: false,
        },
    },
    mounted() {
        this.picker = createWhickerPicker(this.$el, {
            value: this.value,
            theme: this.theme,
            format: this.format,
            size: typeof this.size === 'string' ? parseInt(this.size) : this.size,
            alpha: this.alpha,
            disabled: this.disabled,
            onChange: (data) => {
                this.$emit('input', data.value);
                this.$emit('change', data);
            },
            onInput: (data) => {
                this.$emit('input', data.value);
            },
        });
    },
    beforeDestroy() {
        this.picker?.destroy();
    },
    watch: {
        value(newVal) {
            if (this.picker && newVal !== this.picker.getValue()) {
                this.picker.setValue(newVal);
            }
        },
        theme(newVal) {
            this.picker?.setTheme(newVal);
        },
        format(newVal) {
            this.picker?.setFormat(newVal);
        },
        size(newVal) {
            this.picker?.setSize(typeof newVal === 'string' ? parseInt(newVal) : newVal);
        },
        alpha(newVal) {
            this.picker?.setAlpha(newVal);
        },
        disabled(newVal) {
            this.picker?.setDisabled(newVal);
        },
    },
    render(h) {
        return h('div');
    },
};

// Default export for convenience
export default WhickerPicker;
