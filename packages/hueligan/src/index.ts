import './styles/index.css';

// Bundle CSS
if (typeof document !== 'undefined') {
    const style = document.createElement('style');
    style.textContent = '__HUELIGAN_STYLES__';
    style.setAttribute('data-hueligan', '');

    // Only inject styles if they haven't been injected yet
    if (!document.querySelector('style[data-hueligan]')) {
        document.head.appendChild(style);
    }
}

export { default as ColorPicker } from './components/ColorPicker/ColorPicker';
export type { ColorPickerConfig } from './components/ColorPicker/types';
