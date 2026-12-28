import { createElement, forwardRef, useEffect, useRef } from 'react';
import { createEditor } from '../index.js';

/**
 * @typedef {import('../index.js').EditorOptions & Omit<import('react').HTMLAttributes<HTMLDivElement>, keyof import('../index.js').EditorOptions>} GradientEditorProps
 */

/**
 * The ref is the editor's own element, <blendalism-editor>.
 * @type {import('react').ForwardRefExoticComponent<GradientEditorProps & import('react').RefAttributes<import('../index.js').BlendalismElement>>}
 */
export const GradientEditor = forwardRef(function GradientEditor(
    { value, theme, shape, size, presets, disabled, onInput, onChange, ...props },
    ref,
) {
    const container = useRef(null);
    const editor = useRef(null);
    const latest = useRef({ onInput, onChange });

    useEffect(() => {
        latest.current = { onInput, onChange };
    });

    useEffect(() => {
        const options = { value, theme, shape, size, presets, disabled };
        editor.current = createEditor(container.current, {
            ...options,
            onInput: (gradient) => latest.current.onInput?.(gradient),
            onChange: (gradient) => latest.current.onChange?.(gradient),
        });
        // useImperativeHandle would run before there's an editor to give
        const share = (element) => {
            if (typeof ref === 'function') ref(element);
            else if (ref) ref.current = element;
        };
        share(editor.current);
        return () => {
            share(null);
            editor.current.remove();
            editor.current = null;
        };
    }, []);

    useEffect(() => {
        editor.current.setOptions({ value, theme, shape, size, disabled });
    }, [value, theme, shape, size, disabled]);

    // Written out, because a list in the JSX is a new one each time
    const list = presets && JSON.stringify(presets);
    useEffect(() => {
        if (list) editor.current.presets = JSON.parse(list);
    }, [list]);

    return createElement('div', { ...props, ref: container });
});
