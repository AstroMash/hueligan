import { WhickerCore } from './core.js';
import { getThemeStyles } from './themes.js';
import { whickerStyles } from './generated-styles.js';

class WhickerElement extends HTMLElement {
    static get observedAttributes() {
        return ['value', 'theme', 'format', 'size', 'alpha', 'disabled'];
    }

    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this._whicker = null;
    }

    connectedCallback() {
        // Build shadow DOM structure
        this.shadowRoot.innerHTML = `
            <style>
                ${whickerStyles}
                ${getThemeStyles()}
            </style>
            <div class="whicker-container">
                <div class="whicker-controls">
                    <div class="whicker-controls-group">
                        <div class="whicker-wheel-control"></div>
                        <div class="whicker-brightness-control"></div>
                    </div>
                    <div class="whicker-input-controls"></div>
                </div>
            </div>
        `;

        // Get containers for mounting
        const wheelContainer = this.shadowRoot.querySelector('.whicker-wheel-control');
        const brightnessContainer = this.shadowRoot.querySelector('.whicker-brightness-control');
        const inputsContainer = this.shadowRoot.querySelector('.whicker-input-controls');
        console.log('shadowRoot', this.shadowRoot);
        // Initialize Core with slot containers
        this._whicker = new WhickerCore({
            container: this.shadowRoot.querySelector('.whicker-container'),
            wheelContainer,
            brightnessContainer,
            inputsContainer,
            value: this.getAttribute('value') || '#2563eb',
            theme: this.getAttribute('theme') || 'dark',
            format: this.getAttribute('format') || 'hex',
            size: this.getAttribute('size') || 'medium',
            alpha: this.hasAttribute('alpha'),
            disabled: this.hasAttribute('disabled'),
            showThemeSelector: false, // Theme selector managed via attribute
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

        // Apply initial theme and disabled state
        this._updateTheme();
        if (this.hasAttribute('disabled')) {
            const container = this.shadowRoot.querySelector('.whicker-container');
            if (container) {
                container.classList.add('whicker-disabled');
            }
        }
    }

    disconnectedCallback() {
        if (this._whicker) {
            this._whicker.dispose();
            this._whicker = null;
        }
    }

    attributeChangedCallback(name, oldValue, newValue) {
        // Guard against calling methods before connectedCallback has initialized _whicker
        if (!this._whicker) {
            // Store attribute changes to apply after connection
            if (!this._pendingAttributes) {
                this._pendingAttributes = new Map();
            }
            this._pendingAttributes.set(name, newValue);
            return;
        }

        if (oldValue === newValue) return;

        switch (name) {
            case 'value':
                this._whicker.setValue(newValue);
                break;
            case 'theme':
                this._updateTheme();
                break;
            case 'format':
                this._whicker.setFormat(newValue);
                break;
            case 'size':
                // Ensure the size is properly applied to the core and controls
                this._whicker.setSize(newValue);
                break;
            case 'alpha':
                this._whicker.setAlpha(this.hasAttribute('alpha'));
                break;
            case 'disabled': {
                this._whicker.setDisabled(this.hasAttribute('disabled'));
                // Also update the visual state of the container
                const container = this.shadowRoot.querySelector('.whicker-container');
                if (container) {
                    if (this.hasAttribute('disabled')) {
                        container.classList.add('whicker-disabled');
                    } else {
                        container.classList.remove('whicker-disabled');
                    }
                }
                break;
            }
        }
    }

    _updateTheme() {
        // For Web Components, we use :host([theme]) CSS rules
        // The CSS is already set up to handle this via the getThemeStyles()
        // No need to manipulate DOM attributes as the CSS handles :host([theme])

        // However, we do need to notify the core instance for any internal logic
        if (this._whicker) {
            this._whicker.theme = this.getAttribute('theme') || 'dark';
        }
    }

    // Public API methods
    setValue(value) {
        this.setAttribute('value', value);
        if (this._whicker) {
            this._whicker.setValue(value);
        }
    }

    getValue() {
        return this._whicker ? this._whicker.getValue() : null;
    }

    setTheme(theme) {
        this.setAttribute('theme', theme);
    }

    setFormat(format) {
        this.setAttribute('format', format);
        if (this._whicker) {
            this._whicker.setFormat(format);
        }
    }

    setAlpha(alpha) {
        if (alpha) {
            this.setAttribute('alpha', '');
        } else {
            this.removeAttribute('alpha');
        }
        if (this._whicker) {
            this._whicker.setAlpha(alpha);
        }
    }

    setDisabled(disabled) {
        if (disabled) {
            this.setAttribute('disabled', '');
        } else {
            this.removeAttribute('disabled');
        }
        if (this._whicker) {
            this._whicker.setDisabled(disabled);
        }
    }

    setSize(size) {
        this.setAttribute('size', size);
        if (this._whicker) {
            this._whicker.setSize(size);
        }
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

export { WhickerElement };
