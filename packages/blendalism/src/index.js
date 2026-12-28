import { BlendalismElement } from './element.js';

export { BlendalismElement };
export { colorAt, formatGradient, parseGradient } from './gradient.js';
export { presets } from './presets.js';

/**
 * What the events carry: the CSS, both ways, and the parts it's made of.
 * @typedef {import('./gradient.js').Gradient & { value: string, css: string }} GradientDetail
 */

/**
 * @typedef {Object} EditorOptions
 * @property {string} [value] A CSS gradient
 * @property {string} [theme] 'wheatpaste' (the default), 'carbon-copy' or any of Hueligan's themes
 * @property {'square' | 'wheel'} [shape] The color picker's
 * @property {'small' | 'medium' | 'large' | number} [size] The color picker's
 * @property {string[]} [presets] CSS gradients to offer. An empty list hides them
 * @property {boolean} [disabled]
 * @property {(gradient: GradientDetail) => void} [onInput] While the gradient is being changed
 * @property {(gradient: GradientDetail) => void} [onChange] Once it has been
 */

/**
 * Puts a gradient editor on the page, and gives you its element.
 * @param {string | HTMLElement} container
 * @param {EditorOptions} [options]
 * @returns {BlendalismElement}
 */
export function createEditor(container, options = {}) {
    const parent = typeof container === 'string' ? document.querySelector(container) : container;
    if (!(parent instanceof HTMLElement)) {
        throw new Error('Blendalism: nothing on the page to put the editor in');
    }

    const { presets, onInput, onChange, ...settings } = options;
    const editor = /** @type {BlendalismElement} */ (document.createElement('blendalism-editor'));
    if (presets) editor.presets = presets;
    editor.setOptions(settings);
    editor.addEventListener('blendalism:input', (event) => onInput?.(event.detail));
    editor.addEventListener('blendalism:change', (event) => onChange?.(event.detail));
    parent.append(editor);
    return editor;
}
