import { HueliganCore } from './core.js';
import { DEFAULT_THEME } from './themes/default-themes.js';
import { ThemeManager } from './themes/theme-manager.js';
import { hueliganStyles } from './themes/runtime-styles.js';

const ATTRIBUTE_MAP = {
    theme: { default: DEFAULT_THEME, type: 'string' },
    format: { default: 'hex', type: 'string' },
    shape: { default: 'wheel', type: 'string' }, // 'wheel' or 'square'
    mode: { default: 'inline', type: 'string' }, // 'inline', 'swatch' or 'input'
    attach: { default: '', type: 'string' }, // A selector for a button or field to open from
    size: { default: 'medium', type: 'size' }, // 'small', 'medium', 'large' or pixels
    alpha: { default: false, type: 'boolean' },
    disabled: { default: false, type: 'boolean' },
    value: { default: '#2563eb', type: 'string' },
};

function parseSize(value, fallback) {
    if (['small', 'medium', 'large'].includes(value)) return value;
    const pixels = parseInt(value, 10);
    return pixels > 0 ? pixels : fallback;
}

// Lets the package be imported on a server, where there are no elements
const BaseElement = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;

export class HueliganElement extends BaseElement {
    static get observedAttributes() {
        return Object.keys(ATTRIBUTE_MAP);
    }

    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this._hueligan = null;
        this._initialized = false;
    }

    connectedCallback() {
        if (!this._initialized) {
            this.render();
            this.initializeHueligan();
            this._initialized = true;

            // Moved to another place on the page: keep the picked color
            if (this._savedColor) {
                this._hueligan.color = this._savedColor;
                this._hueligan.update();
                this._savedColor = null;
            }
        }
    }

    disconnectedCallback() {
        if (this._hueligan) {
            this._savedColor = this._hueligan.color;
            this._hueligan.dispose();
            this._hueligan = null;
            this._initialized = false;
        }
    }

    render() {
        this.shadowRoot.innerHTML = `
            <style>${hueliganStyles}</style>
            <div class="hueligan-container" data-hueligan-theme="${this.getAttribute('theme') || DEFAULT_THEME}">
                <div class="hueligan-controls">
                    <div class="hueligan-controls-group"></div>
                    <div class="hueligan-input-controls"></div>
                </div>
            </div>
        `;
    }

    initializeHueligan() {
        const container = this.shadowRoot.querySelector('.hueligan-container');
        const areaContainer = this.shadowRoot.querySelector('.hueligan-controls-group');
        const inputsContainer = this.shadowRoot.querySelector('.hueligan-input-controls');

        this._hueligan = new HueliganCore({
            container,
            areaContainer,
            inputsContainer,
            value: this.getAttribute('value') || '#2563eb',
            theme: this.getAttribute('theme') || DEFAULT_THEME,
            format: this.getAttribute('format') || 'hex',
            shape: this.getAttribute('shape') || 'wheel',
            mode: this.getAttribute('mode') || 'inline',
            attach: this.getAttribute('attach'),
            size: this.getAttribute('size') || 'medium', // Use string directly
            alpha: this.hasAttribute('alpha'),
            disabled: this.hasAttribute('disabled'),
            showThemeSelector: false,
            onOpen: () => this._announce('open'),
            onClose: () => this._announce('close'),
            onChange: (data) => {
                this.dispatchEvent(
                    new CustomEvent('hueligan:change', {
                        detail: data,
                        bubbles: true,
                        composed: true,
                    })
                );
            },
            onInput: (data) => {
                this.dispatchEvent(
                    new CustomEvent('hueligan:input', {
                        detail: data,
                        bubbles: true,
                        composed: true,
                    })
                );
            },
        });

        this._applyThemeToShadow();
        if (this.hasAttribute('disabled')) {
            container.classList.add('hueligan-disabled');
        }
    }

    _announce(name) {
        this.dispatchEvent(new CustomEvent(`hueligan:${name}`, { bubbles: true, composed: true }));
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (name === 'value') this._savedColor = null;
        if (!this._hueligan || oldValue === newValue) return;

        const config = ATTRIBUTE_MAP[name];
        if (!config) return;

        let value = newValue;
        if (config.type === 'boolean') {
            value = newValue !== null;
        } else if (config.type === 'size') {
            value = parseSize(newValue, config.default);
        } else if (config.type === 'string') {
            value = newValue || config.default;
        }

        const methodName = `set${name.charAt(0).toUpperCase() + name.slice(1)}`;
        if (name === 'theme') {
            this._applyThemeToShadow(value);
        }
        if (typeof this._hueligan[methodName] === 'function') {
            this._hueligan[methodName](value);
        }
    }

    _applyThemeToShadow(theme) {
        const selectedTheme = theme || this.getAttribute('theme') || DEFAULT_THEME;

        // Update data attribute
        const container = this.shadowRoot.querySelector('.hueligan-container');
        if (container) {
            ThemeManager.mark(container, selectedTheme);
        }

        // Apply theme CSS variables if ThemeManager has them
        const vars = ThemeManager.getCSSVariables(selectedTheme);
        if (vars && this.shadowRoot) {
            // Remove existing theme style
            const existingStyle = this.shadowRoot.querySelector('style[data-hueligan-theme]');
            if (existingStyle) {
                existingStyle.remove();
            }

            // Add new theme style
            const style = document.createElement('style');
            style.dataset.hueliganTheme = selectedTheme;
            const cssVars = Object.entries(vars)
                .map(([k, v]) => `  ${k}: ${v};`)
                .join('\n');
            style.textContent = `:host { \n${cssVars}\n }`;
            this.shadowRoot.appendChild(style);
        }

        if (this._hueligan) {
            this._hueligan.theme = selectedTheme;
        }
    }

    // Public API methods
    setValue(value) {
        // The attribute doesn't follow what the user picks, so it can already hold this value
        if (this._hueligan && this.getAttribute('value') === value) {
            this._hueligan.setValue(value);
            return;
        }
        this.setAttribute('value', value);
    }
    getValue() {
        return this._hueligan ? this._hueligan.getValue() : null;
    }
    setTheme(theme) {
        this.setAttribute('theme', theme);
    }
    setFormat(format) {
        this.setAttribute('format', format);
    }
    setAlpha(alpha) {
        alpha ? this.setAttribute('alpha', '') : this.removeAttribute('alpha');
    }
    setDisabled(disabled) {
        disabled ? this.setAttribute('disabled', '') : this.removeAttribute('disabled');
    }
    setMode(mode) {
        this.setAttribute('mode', mode);
    }
    setAttach(selector) {
        selector ? this.setAttribute('attach', selector) : this.removeAttribute('attach');
    }
    open() {
        this._hueligan?.open();
    }
    close() {
        this._hueligan?.close();
    }
    get isOpen() {
        return !!this._hueligan?.isOpen;
    }
    setShape(shape) {
        this.setAttribute('shape', shape);
    }
    setSize(size) {
        this.setAttribute('size', size);
    }
    focus() {
        if (this._hueligan) {
            this._hueligan.focus();
        }
    }

    // Event handler methods for consistency with factory API
    on(event, handler) {
        const eventMap = {
            change: 'hueligan:change',
            input: 'hueligan:input',
            open: 'hueligan:open',
            close: 'hueligan:close',
        };
        const eventName = eventMap[event] || event;
        this.addEventListener(eventName, handler);
    }

    off(event, handler) {
        const eventMap = {
            change: 'hueligan:change',
            input: 'hueligan:input',
            open: 'hueligan:open',
            close: 'hueligan:close',
        };
        const eventName = eventMap[event] || event;
        this.removeEventListener(eventName, handler);
    }
}

// Generate attribute properties dynamically using Object.defineProperty
Object.entries(ATTRIBUTE_MAP).forEach(([attr, config]) => {
    // Define property getter/setter
    Object.defineProperty(HueliganElement.prototype, attr, {
        get() {
            if (config.type === 'boolean') {
                return this.hasAttribute(attr);
            }
            const val = this.getAttribute(attr);
            if (config.type === 'size') {
                return parseSize(val, config.default);
            } else if (config.type === 'string') {
                return val || config.default;
            }
            return val || config.default;
        },
        set(value) {
            if (config.type === 'boolean') {
                value ? this.setAttribute(attr, '') : this.removeAttribute(attr);
            } else {
                this.setAttribute(attr, String(value));
            }
        },
        configurable: true,
    });
});

// Register the custom element
if (typeof customElements !== 'undefined' && !customElements.get('hueligan-picker')) {
    customElements.define('hueligan-picker', HueliganElement);
}
