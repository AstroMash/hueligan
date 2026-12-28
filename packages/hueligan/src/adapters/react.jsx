/**
 * Enhanced React Wrapper for Hueligan Color Picker
 * Includes hooks, TypeScript support, and proper cleanup
 */

import React, { useRef, useEffect, useImperativeHandle, forwardRef } from 'react';
import { createPicker } from '../factory.js';

/**
 * @typedef {Object} HueliganPickerOptions
 * @property {string} [value]
 * @property {string} [theme]
 * @property {'hex' | 'hexa' | 'rgb' | 'rgba' | 'hsl' | 'hsla' | 'hsv' | 'hsva'} [format]
 * @property {'inline' | 'swatch' | 'input'} [mode]
 * @property {string | HTMLElement} [attach]
 * @property {'wheel' | 'square'} [shape]
 * @property {'small' | 'medium' | 'large' | number} [size]
 * @property {boolean} [alpha]
 * @property {boolean} [disabled]
 * @property {(color: HueliganColor) => void} [onChange]
 * @property {(color: HueliganColor) => void} [onInput]
 * @property {() => void} [onOpen]
 * @property {() => void} [onClose]
 */

/**
 * @typedef {Object} HueliganColor
 * @property {string} value The color written in the picker's format
 * @property {string} format
 * @property {string} hex
 * @property {string | null} hexa
 * @property {number[]} rgb
 * @property {number[]} rgba
 * @property {number[]} hsl
 * @property {number[]} hsla
 * @property {number[]} hsv
 * @property {number[]} hsva
 * @property {number} alpha
 */

/**
 * @typedef {HueliganPickerOptions & Omit<React.HTMLAttributes<HTMLDivElement>, keyof HueliganPickerOptions>} HueliganPickerProps
 */

/** @type {React.ForwardRefExoticComponent<HueliganPickerProps & React.RefAttributes<any>>} */
export const HueliganPicker = forwardRef(function HueliganPicker(
    {
        value = '#2563eb',
        theme = 'home-kit',
        format = 'hex',
        mode = 'inline',
        attach,
        shape = 'wheel',
        size = 'medium',
        alpha = false,
        disabled = false,
        onChange,
        onInput,
        onOpen,
        onClose,
        className,
        style,
        'aria-label': ariaLabel = 'Color picker',
        ...props
    },
    ref
) {
    const containerRef = useRef(null);
    const pickerRef = useRef(null);
    const callbacksRef = useRef({ onChange, onInput, onOpen, onClose });

    // Keep callbacks current without triggering effects
    useEffect(() => {
        callbacksRef.current = { onChange, onInput, onOpen, onClose };
    });

    useEffect(() => {
        if (!containerRef.current) return;

        const picker = createPicker(containerRef.current, {
            value,
            theme,
            format,
            mode,
            attach,
            shape,
            size,
            alpha,
            disabled,
            onChange: (data) => callbacksRef.current.onChange?.(data),
            onInput: (data) => callbacksRef.current.onInput?.(data),
            onOpen: () => callbacksRef.current.onOpen?.(),
            onClose: () => callbacksRef.current.onClose?.(),
        });

        pickerRef.current = picker;

        return () => {
            picker.destroy();
            pickerRef.current = null;
        };
    }, []); // Only run once on mount

    // Update picker when props change
    useEffect(() => {
        if (!pickerRef.current) return;

        const picker = pickerRef.current;

        // Only update if value actually changed to avoid loops
        if (picker.getValue().value !== value) {
            picker.setValue(value);
        }
    }, [value]);

    useEffect(() => {
        pickerRef.current?.setTheme(theme);
    }, [theme]);

    useEffect(() => {
        pickerRef.current?.setFormat(format);
    }, [format]);

    useEffect(() => {
        pickerRef.current?.setMode(mode);
    }, [mode]);

    useEffect(() => {
        pickerRef.current?.setAttach(attach);
    }, [attach]);

    useEffect(() => {
        pickerRef.current?.setShape(shape);
    }, [shape]);

    useEffect(() => {
        pickerRef.current?.setSize(size);
    }, [size]);

    useEffect(() => {
        pickerRef.current?.setAlpha(alpha);
    }, [alpha]);

    useEffect(() => {
        pickerRef.current?.setDisabled(disabled);
    }, [disabled]);

    // Imperative handle for ref access
    useImperativeHandle(
        ref,
        () => ({
            getValue: () => pickerRef.current?.getValue(),
            setValue: (newValue) => pickerRef.current?.setValue(newValue),
            setTheme: (newTheme) => pickerRef.current?.setTheme(newTheme),
            setFormat: (newFormat) => pickerRef.current?.setFormat(newFormat),
            open: () => pickerRef.current?.open(),
            close: () => pickerRef.current?.close(),
            setMode: (newMode) => pickerRef.current?.setMode(newMode),
            setAttach: (newAttach) => pickerRef.current?.setAttach(newAttach),
            setShape: (newShape) => pickerRef.current?.setShape(newShape),
            setSize: (newSize) => pickerRef.current?.setSize(newSize),
            setAlpha: (newAlpha) => pickerRef.current?.setAlpha(newAlpha),
            setDisabled: (newDisabled) => pickerRef.current?.setDisabled(newDisabled),
            focus: () => pickerRef.current?.focus(),
            destroy: () => pickerRef.current?.destroy(),
        }),
        []
    );

    return (
        <div
            ref={containerRef}
            className={className}
            style={style}
            aria-label={ariaLabel}
            role="group"
            {...props}
        />
    );
});
