// Hueligan Color Picker Library
// Main entry point with all exports

export { HueliganElement } from './element.js';
export { createPicker } from './factory.js';
export { HueliganCore } from './core.js';
export { registerArea } from './areas/registry.js';
export { ThemeManager } from './themes/theme-manager.js';
export { ColorUtils } from './utils/color.js';

// Auto-register Web Component if in browser environment with custom elements support
if (typeof window !== 'undefined' && typeof customElements !== 'undefined') {
    // Dynamic import to avoid blocking and to allow tree-shaking if not needed
    import('./element.js')
        .then(() => {
            // Element will self-register when imported
        })
        .catch(() => {
            // Auto-registration failed; consumers can call registerElement()
        });
}

// Version info
export const version = '1.0.0';

// Utility to check if Web Component is registered
export function isRegistered() {
    return (
        typeof customElements !== 'undefined' && customElements.get('hueligan-picker') !== undefined
    );
}

// Manual registration function if auto-registration is disabled
export function registerElement() {
    if (typeof customElements === 'undefined') {
        throw new Error('Hueligan: Custom Elements API not available');
    }

    return import('./element.js').then(() => {
        if (!customElements.get('hueligan-picker')) {
            // Element should auto-register on import, but check just in case
        }
        return true;
    });
}
