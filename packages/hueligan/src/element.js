/**
 * Whicker Web Component with simplified attribute management
 */

import { WhickerCore } from './core.js';
import { whickerStyles } from './generated-styles.js';

// Attribute configuration map for dynamic getter/setter generation
const ATTRIBUTE_MAP = {
    theme: { default: 'dark', type: 'string' },
    format: { default: 'hex', type: 'string' },
    size: { default: 240, type: 'number' },
    alpha: { default: false, type: 'boolean' },
    disabled: { default: false, type: 'boolean' },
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
            <style>${whickerStyles}</style>
            <div class="whicker-container" data-whicker-theme="${this.theme}">
                <div class="whicker-wheel-container"></div>
                <div class="whicker-brightness-container"></div>
                <div class="whicker-inputs-container"></div>
            </div>
        `;
    }

    initializeWhicker() {
        const container = this.shadowRoot.querySelector('.whicker-container');
        const wheelContainer = this.shadowRoot.querySelector('.whicker-wheel-container');
        const brightnessContainer = this.shadowRoot.querySelector('.whicker-brightness-container');
        const inputsContainer = this.shadowRoot.querySelector('.whicker-inputs-container');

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
            onChange: (data) => {
                this.dispatchEvent(
                    new CustomEvent('whicker:change', {
                        detail: data,
                        bubbles: true,
                    })
                );
            },
            onInput: (data) => {
                this.dispatchEvent(
                    new CustomEvent('whicker:input', {
                        detail: data,
                        bubbles: true,
                    })
                );
            },
        });
    }

    /**
     * Optimized attribute changed callback using ATTRIBUTE_MAP
     */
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
        if (typeof this._whicker[methodName] === 'function') {
            this._whicker[methodName](value);
        }

        // Update theme attribute on container for CSS scoping
        if (name === 'theme') {
            const container = this.shadowRoot.querySelector('.whicker-container');
            if (container) {
                container.setAttribute('data-whicker-theme', value);
            }
        }
    }

    // Public API methods
    getValue() {
        return this._whicker ? this._whicker.getValue() : null;
    }

    setValue(value) {
        if (this._whicker) {
            this._whicker.setValue(value);
        } else {
            this.setAttribute('value', value);
        }
    }

    focus() {
        if (this._whicker) {
            this._whicker.focus();
        }
    }
}

// Generate dynamic getters and setters for all attributes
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

            // Update Whicker instance if available
            if (this._whicker && typeof this._whicker[`set${methodName}`] === 'function') {
                this._whicker[`set${methodName}`](value);
            }
        },
        writable: false,
        configurable: false,
    });

    // Create property descriptors for direct property access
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

// Register the custom element if not already registered
if (!customElements.get('whicker-picker')) {
    customElements.define('whicker-picker', WhickerElement);
}
