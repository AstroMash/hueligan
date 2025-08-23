import './title-animation.js';
import './scripts.js';
import { WhickerElement } from '../../../../packages/whicker/src/element.js';

// Auto-register the Web Component if not already registered
if (!customElements.get('whicker-picker')) {
    customElements.define('whicker-picker', WhickerElement);
}
