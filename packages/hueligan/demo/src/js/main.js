import './title-animation.js';
import { HueliganElement } from 'hueligan-src/element.js';
import { registerDefaultThemes } from 'hueligan-src/themes/default-themes.js';

// Ensure themes are registered before anything else
registerDefaultThemes();

// Import scripts after themes are registered
import './scripts.js';

// Auto-register the Web Component if not already registered
if (!customElements.get('hueligan-picker')) {
    customElements.define('hueligan-picker', HueliganElement);
}
