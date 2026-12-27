import { isValidHTMLElement, createElement } from './utils/dom.js';
import { HueliganCore } from './core.js';
import { registerDefaultThemes } from './themes/default-themes.js';

export function createPicker(container, options = {}) {
    // Handle string selector
    if (typeof container === 'string') {
        container = document.querySelector(container);
    }

    // Validate container
    if (!isValidHTMLElement(container)) {
        throw new Error('Hueligan: A valid HTMLElement container is required');
    }

    // Create wrapper container for the picker
    const pickerContainer = createElement('div');
    pickerContainer.className = 'hueligan-wrapper';
    container.appendChild(pickerContainer);

    const instance = new HueliganCore({
        container: pickerContainer,
        showThemeSelector: options.showThemeSelector === true, // A menu for visitors to change the theme
        ...options,
    });

    // Return public API
    const api = {
        // Expose core instance for tests
        _core: instance,
        core: instance, // Alternate accessor

        // Value management
        setValue: (val) => instance.setValue(val),
        getValue: () => instance.getValue(),

        // Configuration
        setTheme: (theme) => instance.setTheme(theme),
        getTheme: () => instance.theme, // Add getTheme method
        registerDefaultThemes: () => registerDefaultThemes(),
        setFormat: (format) => instance.setFormat(format),
        setMode: (mode) => instance.setMode(mode),
        setAttach: (attach) => instance.setAttach(attach),
        setShape: (shape) => instance.setShape(shape),
        setSize: (size) => instance.setSize(size),
        setAlpha: (alpha) => instance.setAlpha(alpha),
        setDisabled: (disabled) => instance.setDisabled(disabled),

        // Opening, when it isn't inline
        open: () => instance.open(),
        close: () => instance.close(),
        isOpen: () => instance.isOpen,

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

    return api;
}
