import { createPicker } from '../factory.js';
import { h, onBeforeUnmount, onMounted, ref, watch } from 'vue';

/**
 * Vue 3 Composition API Wrapper
 */
export const HueliganPickerVue3 = {
    name: 'HueliganPicker',
    props: {
        value: { type: String, default: '#2563eb' },
        theme: { type: String, default: 'home-kit' },
        format: { type: String, default: 'hex' },
        mode: { type: String, default: 'inline' },
        attach: { type: [String, Object], default: null },
        shape: { type: String, default: 'wheel' },
        size: { type: [String, Number], default: 'medium' },
        alpha: { type: Boolean, default: false },
        disabled: { type: Boolean, default: false },
    },
    emits: ['update:value', 'change', 'input', 'open', 'close'],
    setup(props, { emit, expose }) {
        const containerRef = ref(null);
        const picker = ref(null);

        onMounted(() => {
            if (!containerRef.value) return;

            picker.value = createPicker(containerRef.value, {
                value: props.value,
                theme: props.theme,
                format: props.format,
                mode: props.mode,
                attach: props.attach,
                shape: props.shape,
                size: props.size,
                alpha: props.alpha,
                disabled: props.disabled,
                onChange: (data) => {
                    emit('update:value', data.value);
                    emit('change', data);
                },
                onInput: (data) => {
                    emit('input', data);
                },
                onOpen: () => emit('open'),
                onClose: () => emit('close'),
            });
        });

        // Cleanup
        onBeforeUnmount(() => {
            picker.value?.destroy();
        });

        // Watch for prop changes
        watch(
            () => props.value,
            (newVal) => {
                if (picker.value && newVal !== picker.value.getValue().value) {
                    picker.value.setValue(newVal);
                }
            }
        );

        watch(
            () => props.theme,
            (newVal) => picker.value?.setTheme(newVal)
        );
        watch(
            () => props.format,
            (newVal) => picker.value?.setFormat(newVal)
        );
        watch(
            () => props.mode,
            (newVal) => picker.value?.setMode(newVal)
        );

        watch(
            () => props.attach,
            (newVal) => picker.value?.setAttach(newVal)
        );

        watch(
            () => props.shape,
            (newVal) => picker.value?.setShape(newVal)
        );

        watch(
            () => props.size,
            (newVal) => picker.value?.setSize(newVal)
        );
        watch(
            () => props.alpha,
            (newVal) => picker.value?.setAlpha(newVal)
        );
        watch(
            () => props.disabled,
            (newVal) => picker.value?.setDisabled(newVal)
        );

        // Expose methods
        expose({
            getValue: () => picker.value?.getValue(),
            setValue: (value) => picker.value?.setValue(value),
            setTheme: (theme) => picker.value?.setTheme(theme),
            setFormat: (format) => picker.value?.setFormat(format),
            open: () => picker.value?.open(),
            close: () => picker.value?.close(),
            setMode: (mode) => picker.value?.setMode(mode),
            setAttach: (attach) => picker.value?.setAttach(attach),
            setShape: (shape) => picker.value?.setShape(shape),
            setSize: (size) => picker.value?.setSize(size),
            setAlpha: (alpha) => picker.value?.setAlpha(alpha),
            setDisabled: (disabled) => picker.value?.setDisabled(disabled),
            focus: () => picker.value?.focus(),
        });

        // A `template` would need Vue's compiler, which most projects leave out
        return () => h('div', { ref: containerRef, class: 'hueligan-vue-container' });
    },
};

/**
 * Vue 2 Options API Wrapper (for backward compatibility)
 */
export const HueliganPickerVue2 = {
    name: 'HueliganPicker',
    props: {
        value: { type: String, default: '#2563eb' },
        theme: { type: String, default: 'home-kit' },
        format: { type: String, default: 'hex' },
        mode: { type: String, default: 'inline' },
        attach: { type: [String, Object], default: null },
        shape: { type: String, default: 'wheel' },
        size: { type: [String, Number], default: 'medium' },
        alpha: { type: Boolean, default: false },
        disabled: { type: Boolean, default: false },
    },
    data() {
        return {
            picker: null,
        };
    },
    mounted() {
        this.initializePicker();
    },
    beforeDestroy() {
        this.cleanup();
    },
    methods: {
        initializePicker() {
            if (!this.$el) return;

            this.picker = createPicker(this.$el, {
                value: this.value,
                theme: this.theme,
                format: this.format,
                mode: this.mode,
                attach: this.attach,
                shape: this.shape,
                size: this.size,
                alpha: this.alpha,
                disabled: this.disabled,
                onChange: (data) => {
                    this.$emit('input', data.value); // Vue 2 v-model support
                    this.$emit('change', data);
                },
                onInput: (data) => {
                    this.$emit('input-event', data);
                },
                onOpen: () => this.$emit('open'),
                onClose: () => this.$emit('close'),
            });
        },
        cleanup() {
            if (this.picker) {
                this.picker.destroy();
                this.picker = null;
            }
        },
        // Public methods
        getValue() {
            return this.picker?.getValue();
        },
        setValue(value) {
            this.picker?.setValue(value);
        },
        setTheme(theme) {
            this.picker?.setTheme(theme);
        },
        setFormat(format) {
            this.picker?.setFormat(format);
        },
        open() {
            this.picker?.open();
        },
        close() {
            this.picker?.close();
        },
        setMode(mode) {
            this.picker?.setMode(mode);
        },
        setAttach(attach) {
            this.picker?.setAttach(attach);
        },
        setShape(shape) {
            this.picker?.setShape(shape);
        },
        setSize(size) {
            this.picker?.setSize(size);
        },
        setAlpha(alpha) {
            this.picker?.setAlpha(alpha);
        },
        setDisabled(disabled) {
            this.picker?.setDisabled(disabled);
        },
        focus() {
            this.picker?.focus();
        },
    },
    watch: {
        value(newVal) {
            if (this.picker && newVal !== this.picker.getValue().value) {
                this.picker.setValue(newVal);
            }
        },
        theme(newVal) {
            this.picker?.setTheme(newVal);
        },
        format(newVal) {
            this.picker?.setFormat(newVal);
        },
        mode(newVal) {
            this.picker?.setMode(newVal);
        },
        attach(newVal) {
            this.picker?.setAttach(newVal);
        },
        shape(newVal) {
            this.picker?.setShape(newVal);
        },
        size(newVal) {
            this.picker?.setSize(newVal);
        },
        alpha(newVal) {
            this.picker?.setAlpha(newVal);
        },
        disabled(newVal) {
            this.picker?.setDisabled(newVal);
        },
    },
    render(h) {
        return h('div', {
            class: 'hueligan-vue2-container',
            attrs: {
                'aria-label': 'Color picker',
            },
        });
    },
};
