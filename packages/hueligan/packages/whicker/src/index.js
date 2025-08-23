// Whicker Color Picker Library
// Main entry point with all exports

export { WhickerElement } from './element.js';
export { createWhickerPicker } from './factory.js';
export { WhickerCore } from './core.js';
export { ColorUtils } from './color-utils.js';

// Default export for convenience
export { WhickerCore as default } from './core.js';

// Auto-register Web Component if in browser environment with custom elements support
if (typeof window !== 'undefined' && typeof customElements !== 'undefined') {
    // Dynamic import to avoid blocking and to allow tree-shaking if not needed
    import('./element.js')
        .then(() => {
            // Element will self-register when imported
            console.log('Whicker: Web Component registered as <whicker-picker>');
        })
        .catch((err) => {
            console.warn('Whicker: Failed to auto-register Web Component', err);
        });
}

// Version info
export const version = '1.0.0';

// Utility to check if Web Component is registered
export function isRegistered() {
    return (
        typeof customElements !== 'undefined' && customElements.get('whicker-picker') !== undefined
    );
}

// Manual registration function if auto-registration is disabled
export function registerElement() {
    if (typeof customElements === 'undefined') {
        throw new Error('Whicker: Custom Elements API not available');
    }

    return import('./element.js').then(() => {
        if (!customElements.get('whicker-picker')) {
            // Element should auto-register on import, but check just in case
            console.log('Whicker: Manually registered <whicker-picker>');
        }
        return true;
    });
}
