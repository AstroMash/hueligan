import { isValidHTMLElement, createElement } from './utils/dom-validation.js';
import { WhickerCore } from './core.js';

export function createWhickerPicker(container, options = {}) {
    // Validate container
    if (!isValidHTMLElement(container)) {
        throw new Error('Whicker: A valid HTMLElement container is required');
    }

    // Create wrapper container for the picker
    const pickerContainer = createElement('div');
    pickerContainer.className = 'whicker-wrapper';
    container.appendChild(pickerContainer);

    // Initialize Core instance - showThemeSelector defaults to true for factory mode
    const instance = new WhickerCore({
        container: pickerContainer,
        showThemeSelector: options.showThemeSelector !== false, // Default true for factory mode
        ...options,
    });

    // Return public API
    return {
        // Value management
        setValue: (val) => instance.setValue(val),
        getValue: () => instance.getValue(),

        // Configuration
        setTheme: (theme) => instance.setTheme(theme),
        setFormat: (format) => instance.setFormat(format),
        setSize: (size) => instance.setSize(size),
        setAlpha: (alpha) => instance.setAlpha(alpha),
        setDisabled: (disabled) => instance.setDisabled(disabled),

        // Focus management
        focus: () => instance.focus(),

        // Lifecycle
        destroy: () => {
            // Dispose Core instance (removes listeners, cleans up controls)
            instance.dispose();

            // Remove wrapper from DOM
            if (pickerContainer.parentNode) {
                pickerContainer.parentNode.removeChild(pickerContainer);
            }
        },

        // Event handling
        on: (event, handler) => instance.on(event, handler),
        off: (event, handler) => instance.off(event, handler),
    };
}
