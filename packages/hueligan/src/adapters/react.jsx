/**
 * @fileoverview React wrapper for Whicker color picker
 * Provides both controlled and uncontrolled component patterns
 */

import React, {
    useEffect,
    useRef,
    useImperativeHandle,
    forwardRef,
    useState,
    useCallback,
} from 'react';
import { createWhickerPicker } from '../factory.js';
import { ThemeManager } from '../themes/ThemeManager.js';

/**
 * @typedef {Object} WhickerPickerProps
 * @property {string} [value] - Color value (controlled)
 * @property {string} [defaultValue] - Initial color value (uncontrolled)
 * @property {Function} [onChange] - Change event handler
 * @property {Function} [onInput] - Input event handler
 * @property {string} [theme='dark'] - Theme name
 * @property {string} [format='hex'] - Output format
 * @property {number|string} [size=240] - Wheel size
 * @property {boolean} [alpha=false] - Enable alpha channel
 * @property {boolean} [disabled=false] - Disabled state
 * @property {string} [className] - Additional CSS classes
 * @property {Object} [style] - Inline styles
 * @property {string} [id] - Element ID
 * @property {string} [name] - Form field name
 * @property {boolean} [autoFocus=false] - Auto focus on mount
 */

/**
 * React component wrapper for Whicker color picker
 * @component
 */
export const WhickerPicker = forwardRef(
    (
        {
            value: controlledValue,
            defaultValue = '#2563eb',
            onChange,
            onInput,
            theme = 'dark',
            format = 'hex',
            size = 240,
            alpha = false,
            disabled = false,
            className = '',
            style = {},
            id,
            name,
            autoFocus = false,
            ...rest
        },
        ref
    ) => {
        const containerRef = useRef(null);
        const pickerRef = useRef(null);
        const [internalValue, setInternalValue] = useState(defaultValue);

        // Determine if component is controlled
        const isControlled = controlledValue !== undefined;
        const value = isControlled ? controlledValue : internalValue;

        // Handle change events
        const handleChange = useCallback(
            (data) => {
                if (!isControlled) {
                    setInternalValue(data.value);
                }
                onChange?.(data.value, data);
            },
            [isControlled, onChange]
        );

        // Handle input events
        const handleInput = useCallback(
            (data) => {
                if (!isControlled) {
                    setInternalValue(data.value);
                }
                onInput?.(data.value, data);
            },
            [isControlled, onInput]
        );

        // Initialize picker
        useEffect(() => {
            if (!containerRef.current) return;

            // Create picker instance
            pickerRef.current = createWhickerPicker(containerRef.current, {
                value,
                theme,
                format,
                size: typeof size === 'string' ? parseInt(size) : size,
                alpha,
                disabled,
                onChange: handleChange,
                onInput: handleInput,
            });

            // Auto focus if requested
            if (autoFocus) {
                pickerRef.current.focus();
            }

            // Cleanup on unmount
            return () => {
                pickerRef.current?.destroy();
                pickerRef.current = null;
            };
        }, []); // Only run once on mount

        // Update value when controlled value changes
        useEffect(() => {
            if (
                pickerRef.current &&
                isControlled &&
                controlledValue !== pickerRef.current.getValue()
            ) {
                pickerRef.current.setValue(controlledValue);
            }
        }, [controlledValue, isControlled]);

        // Update theme
        useEffect(() => {
            pickerRef.current?.setTheme(theme);
        }, [theme]);

        // Update format
        useEffect(() => {
            pickerRef.current?.setFormat(format);
        }, [format]);

        // Update size
        useEffect(() => {
            pickerRef.current?.setSize(typeof size === 'string' ? parseInt(size) : size);
        }, [size]);

        // Update alpha
        useEffect(() => {
            pickerRef.current?.setAlpha(alpha);
        }, [alpha]);

        // Update disabled state
        useEffect(() => {
            pickerRef.current?.setDisabled(disabled);
        }, [disabled]);

        // Expose imperative API
        useImperativeHandle(
            ref,
            () => ({
                getValue: () => pickerRef.current?.getValue(),
                setValue: (val) => {
                    if (!isControlled) {
                        setInternalValue(val);
                    }
                    pickerRef.current?.setValue(val);
                },
                focus: () => pickerRef.current?.focus(),
                getElement: () => containerRef.current,
                getInstance: () => pickerRef.current,
            }),
            [isControlled]
        );

        // Render container
        return (
            <div
                ref={containerRef}
                id={id}
                className={`whicker-react-wrapper ${className}`.trim()}
                style={style}
                data-name={name}
                {...rest}
            />
        );
    }
);

WhickerPicker.displayName = 'WhickerPicker';

/**
 * Hook for managing Whicker themes
 * @returns {Object} Theme management utilities
 */
export function useWhickerTheme() {
    const [themes, setThemes] = useState(() => ThemeManager.getThemeNames());
    const [activeTheme, setActiveTheme] = useState('dark');

    useEffect(() => {
        // Subscribe to theme changes
        const unsubscribe = ThemeManager.subscribe(({ event }) => {
            if (event === 'register') {
                setThemes(ThemeManager.getThemeNames());
            }
        });

        return unsubscribe;
    }, []);

    const registerTheme = useCallback((name, config) => {
        ThemeManager.register(name, config);
    }, []);

    const importTheme = useCallback((jsonString) => {
        return ThemeManager.import(jsonString);
    }, []);

    const exportTheme = useCallback((name) => {
        return ThemeManager.export(name);
    }, []);

    return {
        themes,
        activeTheme,
        setActiveTheme,
        registerTheme,
        importTheme,
        exportTheme,
    };
}

// Export theme manager for direct access
export { ThemeManager } from '../themes/ThemeManager.js';
export { themes as defaultThemes } from '../themes/defaultThemes.js';
