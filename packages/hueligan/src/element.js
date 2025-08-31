import { WhickerCore } from './core.js';
import { getThemeStyles } from './themes.js';
import { ThemeManager } from './themes/theme-manager.js';
import { whickerStyles } from './themes/runtime-styles.js';

const ATTRIBUTE_MAP = {
    theme: { default: 'dark', type: 'string' },
    format: { default: 'hex', type: 'string' },
    size: { default: 215, type: 'number' },
    alpha: { default: false, type: 'boolean' },
    disabled: { default: false, type: 'boolean' },
    value: { default: '#2563eb', type: 'string' },
};

export class WhickerElement extends HTMLElement {
    static get observedAttributes() {
        return Object.keys(ATTRIBUTE_MAP);
    }

    constructor() {
        super();

        this.attachShadow({ mode: 'open' });
        this._whicker = null;
        this._initialized = false;
    }

    connectedCallback() {
        if (!this._initialized) {
            this.render();
            this.initializeWhicker();
            this._initialized = true;
        }
    }

    disconnectedCallback() {
        if (this._whicker) {
            this._whicker.dispose();
            this._whicker = null;
        }
    }

    render() {
        this.shadowRoot.innerHTML = `
            <style>
                ${getThemeStyles()}
                ${whickerStyles}
            </style>
            <div class="whicker-container" data-whicker-theme="${this.theme}">
                <div class="whicker-controls">
                    <div class="whicker-controls-group">
                        <div class="whicker-wheel-control"></div>
                        <div class="whicker-brightness-control"></div>
                    </div>
                    <div class="whicker-input-controls"></div>
                </div>
            </div>
        `;
    }

    initializeWhicker() {
        const container = this.shadowRoot.querySelector('.whicker-container');
        const wheelContainer = this.shadowRoot.querySelector('.whicker-wheel-control');
        const brightnessContainer = this.shadowRoot.querySelector('.whicker-brightness-control');
        const inputsContainer = this.shadowRoot.querySelector('.whicker-input-controls');

        this._whicker = new WhickerCore({
            container,
            wheelContainer,
            brightnessContainer,
            inputsContainer,
            value: this.getAttribute('value') || '#2563eb',
            theme: this.theme,
            format: this.format,
            size: this.size,
            alpha: this.alpha,
            disabled: this.disabled,
            showThemeSelector: false,
            onChange: (data) => {
                this.dispatchEvent(
                    new CustomEvent('whicker:change', {
                        detail: data,
                        bubbles: true,
                        composed: true, // Allow event to cross shadow DOM boundary
                    })
                );
            },
            onInput: (data) => {
                this.dispatchEvent(
                    new CustomEvent('whicker:input', {
                        detail: data,
                        bubbles: true,
                        composed: true, // Allow event to cross shadow DOM boundary
                    })
                );
            },
        });

        this._applyThemeToShadow();
        if (this.hasAttribute('disabled')) {
            const container = this.shadowRoot.querySelector('.whicker-container');
            if (container) {
                container.classList.add('whicker-disabled');
            }
        }
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (!this._whicker || oldValue === newValue) return;

        const config = ATTRIBUTE_MAP[name];
        if (!config) return;

        let value = newValue;
        if (config.type === 'boolean') {
            value = newValue !== null;
        } else if (config.type === 'number') {
            value = parseInt(newValue) || config.default;
        }

        const methodName = `set${name.charAt(0).toUpperCase() + name.slice(1)}`;
        if (name === 'theme') {
            this._applyThemeToShadow(value);
        }
        if (typeof this._whicker[methodName] === 'function') {
            this._whicker[methodName](value);
        }
    }

    _applyThemeToShadow(theme) {
        const selectedTheme = theme || this.getAttribute('theme') || 'dark';
        // Inject scoped theme CSS into shadowRoot for the selected theme
        if (this.shadowRoot) {
            // Remove existing theme style tags
            this.shadowRoot
                .querySelectorAll('style[data-whicker-theme]')
                .forEach((el) => el.remove());

            const style = document.createElement('style');
            style.dataset.whickerTheme = selectedTheme;
            // Ensure ThemeManager has the theme compiled and get CSS
            const css = ThemeManager.getCSSVariables
                ? (() => {
                      const vars = ThemeManager.getCSSVariables(selectedTheme) || {};
                      const body = Object.entries(vars)
                          .map(([k, v]) => `  ${k}: ${v};`)
                          .join('\n');
                      return `:host([theme="${selectedTheme}"]) {\n${body}\n}`;
                  })()
                : '';
            style.textContent = css;
            this.shadowRoot.appendChild(style);
        }

        if (this._whicker) {
            this._whicker.theme = selectedTheme;
        }
    }

    // Public API methods
    setValue(value) {
        this.setAttribute('value', value);
    }
    getValue() {
        return this._whicker ? this._whicker.getValue() : null;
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
    setSize(size) {
        this.setAttribute('size', size);
    }

    focus() {
        if (this._whicker) {
            this._whicker.focus();
        }
    }

    // Event handler methods for consistency with factory API
    on(event, handler) {
        // Map internal events to custom element events
        const eventMap = {
            change: 'whicker:change',
            input: 'whicker:input',
        };
        const eventName = eventMap[event] || event;
        this.addEventListener(eventName, handler);
    }

    off(event, handler) {
        const eventMap = {
            change: 'whicker:change',
            input: 'whicker:input',
        };
        const eventName = eventMap[event] || event;
        this.removeEventListener(eventName, handler);
    }
}

// Register the custom element
if (typeof customElements !== 'undefined' && !customElements.get('whicker-picker')) {
    customElements.define('whicker-picker', WhickerElement);
}

// Generate attribute getters/setters dynamically on the prototype
Object.entries(ATTRIBUTE_MAP).forEach(([attr, config]) => {
    const methodName = attr.charAt(0).toUpperCase() + attr.slice(1);

    // Getter
    Object.defineProperty(WhickerElement.prototype, `get${methodName}`, {
        value: function () {
            if (config.type === 'boolean') {
                return this.hasAttribute(attr);
            }
            const val = this.getAttribute(attr);
            if (config.type === 'number') {
                return parseInt(val) || config.default;
            }
            return val || config.default;
        },
        writable: false,
        configurable: false,
    });

    // Setter
    Object.defineProperty(WhickerElement.prototype, `set${methodName}`, {
        value: function (value) {
            if (config.type === 'boolean') {
                if (value) {
                    this.setAttribute(attr, '');
                } else {
                    this.removeAttribute(attr);
                }
            } else {
                this.setAttribute(attr, value);
            }
            if (this._whicker && typeof this._whicker[`set${methodName}`] === 'function') {
                this._whicker[`set${methodName}`](value);
            }
        },
        writable: false,
        configurable: false,
    });

    Object.defineProperty(WhickerElement.prototype, attr, {
        get: function () {
            return this[`get${methodName}`]();
        },
        set: function (value) {
            this[`set${methodName}`](value);
        },
        configurable: false,
    });
});
