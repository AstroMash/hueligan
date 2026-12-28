import { BlendalismElement } from './element.js';

export { BlendalismElement };
export { colorAt, formatGradient, parseGradient } from './gradient.js';
export { presets } from './presets.js';

/**
 * @typedef {Object} BlendalismOptions
 * @property {string} [value] A CSS gradient
 * @property {string} [theme] Any of Hueligan's themes
 * @property {'square' | 'wheel'} [shape] The color picker's
 * @property {'small' | 'medium' | 'large' | number} [size] The color picker's
 * @property {string[]} [presets] CSS gradients to offer. An empty list hides them
 * @property {boolean} [disabled]
 * @property {(gradient: Object) => void} [onInput] While the gradient is being changed
 * @property {(gradient: Object) => void} [onChange] Once it has been
 */

/**
 * Puts a gradient editor on the page, and gives you its element.
 * @param {string | HTMLElement} container
 * @param {BlendalismOptions} [options]
 * @returns {BlendalismElement}
 */
export function createEditor(container, options = {}) {
    const parent = typeof container === 'string' ? document.querySelector(container) : container;
    if (!(parent instanceof HTMLElement)) {
        throw new Error('Blendalism: nothing on the page to put the editor in');
    }

    const { value, theme, shape, size, presets, disabled, onInput, onChange } = options;
    const editor = /** @type {BlendalismElement} */ (document.createElement('blendalism-editor'));
    if (value) editor.value = value;
    if (presets) editor.presets = presets;
    for (const [name, setting] of Object.entries({ theme, shape, size })) {
        if (setting) editor.setAttribute(name, String(setting));
    }
    editor.disabled = !!disabled;
    editor.addEventListener('blendalism:input', (event) => onInput?.(event.detail));
    editor.addEventListener('blendalism:change', (event) => onChange?.(event.detail));
    parent.append(editor);
    return editor;
}
