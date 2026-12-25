import onecolor from './vendor/onecolor/one-color-all';
import Slicker from './Slicker';
import { rgbToString, rgbToHsl, hexToRgb } from './utils/colorHelpers';

// Make onecolor available globally if needed
if (typeof window !== 'undefined') {
    window.one = window.one || {};
    window.one.color = onecolor;
}

// Export utility functions
export const utils = {
    rgbToString,
    rgbToHsl,
    hexToRgb,
};

// Export the Slicker class as default
export default Slicker;
