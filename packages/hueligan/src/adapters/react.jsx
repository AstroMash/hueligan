/**
 * Enhanced React Wrapper for Whicker Color Picker
 * Includes hooks, TypeScript support, and proper cleanup
 */

import React, { useRef, useEffect, useImperativeHandle, forwardRef } from 'react';
import { createPicker } from '../factory.js';

// Main React component
export const WhickerPicker = forwardRef(function WhickerPicker(
    {
        value = '#2563eb',
        theme = 'dark',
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
            registerTheme: (name, config) => pickerRef.current?.registerTheme(name, config),
            exportTheme: () => pickerRef.current?.exportTheme(),
            importTheme: (json) => pickerRef.current?.importTheme(json),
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
