import './title-animation.js';
import { WhickerElement } from 'whicker-src/element.js';
import { registerDefaultThemes } from 'whicker-src/themes/default-themes.js';

// Ensure themes are registered before anything else
registerDefaultThemes();

// Import scripts after themes are registered
import './scripts.js';

// Auto-register the Web Component if not already registered
if (!customElements.get('whicker-picker')) {
    customElements.define('whicker-picker', WhickerElement);
}
