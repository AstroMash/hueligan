import { ThemeManager } from 'hueligan';

/** What the editor looks like unless it's told otherwise. */
export const DEFAULT_THEME = 'wheatpaste';

// The only colors in these are paper and ink, so none compete with the gradient.
// "look" is for printed.js, and any theme that extends one of these gets it too.
ThemeManager.register('wheatpaste', {
    colors: {
        bg: '#f6f1e5',
        surface: '#fcf9f1',
        'surface-raised': '#d2cec4',
        text: '#100f0d',
        'text-secondary': '#57534b',
        border: '#100f0d',
        'focus-ring': '#100f0d',
    },
    dimensions: { radius: 3, 'radius-sm': 3, look: 'printed' },
    typography: {
        'font-family': "'Archivo Variable', Archivo, 'Helvetica Neue', Arial, sans-serif",
    },
});

ThemeManager.register('carbon-copy', {
    extends: 'wheatpaste',
    colors: {
        bg: '#141311',
        surface: '#242220',
        'surface-raised': '#524e47',
        text: '#f0eadc',
        'text-secondary': '#b8b1a3',
        border: '#f0eadc',
        'focus-ring': '#f0eadc',
    },
});
