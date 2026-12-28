/**
 * @fileoverview Default theme definitions for Hueligan color picker
 * These themes are registered at runtime and can be extended or modified
 */

import { ThemeManager } from './theme-manager.js';

const SANS = "'Archivo Variable', Archivo, 'Helvetica Neue', Arial, sans-serif";

/** The one a picker wears unless it's told otherwise. */
export const DEFAULT_THEME = 'home-kit';

/**
 * Built-in theme configurations
 * @type {Object.<string, import('./ThemeManager').ThemeConfig>}
 */
export const themes = {
    // Hueligan's own, in the colors of a football club
    'home-kit': {
        name: 'home-kit',
        look: 'printed striped',
        colors: {
            bg: '#141414',
            surface: '#242424',
            'surface-raised': '#484848',
            text: '#faf6eb',
            'text-secondary': '#bdbdbd',
            border: '#898989',
            'focus-ring': '#ffcb05',
            selected: '#ffcb05',
            'selected-text': '#101010',
            stripe: '#ffcb05',
            accent: '#ffcb05',
            edge: '#080808',
        },
        dimensions: { radius: 3, 'radius-sm': 3, shadow: '4px 4px 0 #080808' },
        typography: { 'font-family': SANS, 'font-numbers': SANS },
    },

    'away-kit': {
        name: 'away-kit',
        extends: 'home-kit',
        colors: {
            bg: '#f8f3e5',
            surface: '#ede9df',
            'surface-raised': '#d0cdc5',
            text: '#101010',
            'text-secondary': '#56534c',
            border: '#101010',
            'focus-ring': '#101010',
            selected: '#101010',
            'selected-text': '#faf6eb',
            stripe: '#101010',
        },
    },

    'third-kit': {
        name: 'third-kit',
        extends: 'home-kit',
        colors: {
            bg: '#1c0b3f',
            surface: '#2b1460',
            'surface-raised': '#6a2bc4',
            text: '#f6efff',
            'text-secondary': '#c3aef0',
            border: '#19e3d6',
            'focus-ring': '#19e3d6',
            selected: '#ff2e93',
            'selected-text': '#1c0b3f',
            stripe: '#19e3d6',
            accent: '#ff2e93',
            edge: '#0c0420',
        },
        dimensions: { shadow: '4px 4px 0 #ff2e93' },
    },

    // Blendalism's. The only colors are paper and ink, so none compete with a gradient
    wheatpaste: {
        name: 'wheatpaste',
        look: 'printed',
        colors: {
            bg: '#f6f1e5',
            surface: '#fcf9f1',
            'surface-raised': '#d2cec4',
            text: '#100f0d',
            'text-secondary': '#57534b',
            border: '#100f0d',
            'focus-ring': '#100f0d',
        },
        dimensions: { radius: 3, 'radius-sm': 3, shadow: '5px 5px 0 #100f0d' },
        typography: { 'font-family': SANS },
    },

    'carbon-copy': {
        name: 'carbon-copy',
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
        dimensions: { shadow: '5px 5px 0 #f0eadc' },
    },

    dark: {
        name: 'dark',
        colors: {
            bg: '#1a1b1f',
            surface: '#25262b',
            'surface-raised': '#2c2e33',
            text: '#f8f9fa',
            'text-secondary': '#adb5bd',
            border: '#373a40',
            'focus-ring': '#4c9aff',
        },
    },

    light: {
        name: 'light',
        colors: {
            bg: '#fafaf9',
            surface: '#ffffff',
            'surface-raised': '#ffffff',
            text: '#1c1c1e',
            'text-secondary': '#6e6e73',
            border: '#e5e5e7',
            'focus-ring': '#0066ff',
        },
    },

    ocean: {
        name: 'ocean',
        colors: {
            bg: '#0f172a',
            surface: '#1e293b',
            'surface-raised': '#334155',
            text: '#e2e8f0',
            'text-secondary': '#94a3b8',
            border: '#334155',
            'focus-ring': '#3b82f6',
        },
    },

    forest: {
        name: 'forest',
        colors: {
            bg: '#14532d',
            surface: '#166534',
            'surface-raised': '#15803d',
            text: '#f0fdf4',
            'text-secondary': '#bbf7d0',
            border: '#22c55e',
            'focus-ring': '#22c55e',
        },
    },

    sunset: {
        name: 'sunset',
        colors: {
            bg: '#7c2d12',
            surface: '#9a3412',
            'surface-raised': '#c2410c',
            text: '#fed7aa',
            'text-secondary': '#fdba74',
            border: '#f97316',
            'focus-ring': '#f97316',
        },
    },

    lavender: {
        name: 'lavender',
        colors: {
            bg: '#581c87',
            surface: '#7c3aed',
            'surface-raised': '#8b5cf6',
            text: '#f3e8ff',
            'text-secondary': '#d8b4fe',
            border: '#a855f7',
            'focus-ring': '#a855f7',
        },
    },

    midnight: {
        name: 'midnight',
        colors: {
            bg: '#0f0f23',
            surface: '#1a1a2e',
            'surface-raised': '#252542',
            text: '#eaeaea',
            'text-secondary': '#a8a8a8',
            border: '#3a3a5c',
            'focus-ring': '#7c4dff',
        },
    },

    neutral: {
        name: 'neutral',
        colors: {
            bg: '#f3f4f6',
            surface: '#ffffff',
            'surface-raised': '#f9fafb',
            text: '#111827',
            'text-secondary': '#6b7280',
            border: '#d1d5db',
            'focus-ring': '#2563eb',
        },
    },

    'dark-2': {
        name: 'dark-2',
        colors: {
            bg: '#111827',
            surface: '#1f2937',
            'surface-raised': '#374151',
            text: '#e5e7eb',
            'text-secondary': '#9ca3af',
            border: '#4b5563',
            'focus-ring': '#60a5fa',
        },
    },

    'high-contrast': {
        name: 'high-contrast',
        colors: {
            bg: '#000000',
            surface: '#1a1a1a',
            'surface-raised': '#333333',
            text: '#ffffff',
            'text-secondary': '#cccccc',
            border: '#666666',
            'focus-ring': '#ffcc00',
        },
    },

    sepia: {
        name: 'sepia',
        colors: {
            bg: '#f4ecd8',
            surface: '#f9f0e3',
            'surface-raised': '#fdf6eb',
            text: '#3b2a1d',
            'text-secondary': '#7a5c3c',
            border: '#d6c2a8',
            'focus-ring': '#b58f5d',
        },
    },

    pastel: {
        name: 'pastel',
        colors: {
            bg: '#fdf6f9',
            surface: '#fff0f3',
            'surface-raised': '#ffe4e8',
            text: '#3b0a45',
            'text-secondary': '#a16c8c',
            border: '#d1b2c5',
            'focus-ring': '#ff6f91',
        },
    },

    cyberpunk: {
        name: 'cyberpunk',
        colors: {
            bg: '#0a0a0a',
            surface: '#1c1c1c',
            'surface-raised': '#2e2e2e',
            text: '#f0f0f0',
            'text-secondary': '#bfbfbf',
            border: '#444444',
            'focus-ring': '#ff00ff',
        },
    },

    vintage: {
        name: 'vintage',
        colors: {
            bg: '#fdf6e3',
            surface: '#fff8e1',
            'surface-raised': '#fff0d9',
            text: '#3c2a1d',
            'text-secondary': '#7a5c3c',
            border: '#d6c2a8',
            'focus-ring': '#b58f5d',
        },
    },

    minimal: {
        name: 'minimal',
        colors: {
            bg: '#ffffff',
            surface: '#f8f9fa',
            'surface-raised': '#f1f3f5',
            text: '#212529',
            'text-secondary': '#6c757d',
            border: '#dee2e6',
            'focus-ring': '#0d6efd',
        },
    },

    retro: {
        name: 'retro',
        colors: {
            bg: '#f0f0f0',
            surface: '#e0e0e0',
            'surface-raised': '#d0d0d0',
            text: '#333333',
            'text-secondary': '#666666',
            border: '#999999',
            'focus-ring': '#ff5722',
        },
    },

    modern: {
        name: 'modern',
        colors: {
            bg: '#f5f5f5',
            surface: '#ffffff',
            'surface-raised': '#f0f0f0',
            text: '#212121',
            'text-secondary': '#757575',
            border: '#bdbdbd',
            'focus-ring': '#2196f3',
        },
    },

    'dark-blue': {
        name: 'dark-blue',
        colors: {
            bg: '#0d1117',
            surface: '#161b22',
            'surface-raised': '#21262d',
            text: '#c9d1d9',
            'text-secondary': '#8b949e',
            border: '#30363d',
            'focus-ring': '#58a6ff',
        },
    },

    soft: {
        name: 'soft',
        colors: {
            bg: '#fdfdfd',
            surface: '#f7f7f7',
            'surface-raised': '#f0f0f0',
            text: '#2c2c2c',
            'text-secondary': '#6b6b6b',
            border: '#dcdcdc',
            'focus-ring': '#4a90e2',
        },
    },

    'dark-gray': {
        name: 'dark-gray',
        colors: {
            bg: '#1c1c1c',
            surface: '#2e2e2e',
            'surface-raised': '#3f3f3f',
            text: '#e0e0e0',
            'text-secondary': '#b0b0b0',
            border: '#4a4a4a',
            'focus-ring': '#ff9800',
        },
    },

    neon: {
        name: 'neon',
        colors: {
            bg: '#000000',
            surface: '#111111',
            'surface-raised': '#222222',
            text: '#00ff00',
            'text-secondary': '#66ff66',
            border: '#33cc33',
            'focus-ring': '#ff00ff',
        },
    },

    earthy: {
        name: 'earthy',
        colors: {
            bg: '#f4f1e6',
            surface: '#e8e0d5',
            'surface-raised': '#dcd2c5',
            text: '#3b2a1d',
            'text-secondary': '#7a5c3c',
            border: '#bfa78c',
            'focus-ring': '#a16c8c',
        },
    },

    cool: {
        name: 'cool',
        colors: {
            bg: '#e0f7fa',
            surface: '#b2ebf2',
            'surface-raised': '#80deea',
            text: '#006064',
            'text-secondary': '#004d40',
            border: '#00838f',
            'focus-ring': '#00acc1',
        },
    },

    warm: {
        name: 'warm',
        colors: {
            bg: '#fff3e0',
            surface: '#ffe0b2',
            'surface-raised': '#ffcc80',
            text: '#bf360c',
            'text-secondary': '#bf360c',
            border: '#ff9800',
            'focus-ring': '#ff5722',
        },
    },

    vibrant: {
        name: 'vibrant',
        colors: {
            bg: '#fce4ec',
            surface: '#f8bbd0',
            'surface-raised': '#f48fb1',
            text: '#880e4f',
            'text-secondary': '#c2185b',
            border: '#d81b60',
            'focus-ring': '#e91e63',
        },
    },

    blue: {
        name: 'blue',
        colors: {
            bg: '#e3f2fd',
            surface: '#bbdefb',
            'surface-raised': '#90caf9',
            text: '#0d47a1',
            'text-secondary': '#1976d2',
            border: '#42a5f5',
            'focus-ring': '#64b5f6',
        },
    },

    green: {
        name: 'green',
        colors: {
            bg: '#e8f5e9',
            surface: '#c8e6c9',
            'surface-raised': '#a5d6a7',
            text: '#1b5e20',
            'text-secondary': '#388e3c',
            border: '#4caf50',
            'focus-ring': '#66bb6a',
        },
    },

    yellow: {
        name: 'yellow',
        colors: {
            bg: '#fffde7',
            surface: '#fff9c4',
            'surface-raised': '#fff59d',
            text: '#f57f17',
            'text-secondary': '#fbc02d',
            border: '#ffeb3b',
            'focus-ring': '#ffee58',
        },
    },

    pink: {
        name: 'pink',
        colors: {
            bg: '#fce4ec',
            surface: '#f8bbd0',
            'surface-raised': '#f48fb1',
            text: '#880e4f',
            'text-secondary': '#c2185b',
            border: '#d81b60',
            'focus-ring': '#e91e63',
        },
    },

    purple: {
        name: 'purple',
        colors: {
            bg: '#f3e5f5',
            surface: '#e1bee7',
            'surface-raised': '#ce93d8',
            text: '#4a148c',
            'text-secondary': '#7b1fa2',
            border: '#ab47bc',
            'focus-ring': '#ba68c8',
        },
    },

    orange: {
        name: 'orange',
        colors: {
            bg: '#fff3e0',
            surface: '#ffe0b2',
            'surface-raised': '#ffcc80',
            text: '#e65100',
            'text-secondary': '#f57c00',
            border: '#ff9800',
            'focus-ring': '#ffb74d',
        },
    },

    gray: {
        name: 'gray',
        colors: {
            bg: '#f5f5f5',
            surface: '#eeeeee',
            'surface-raised': '#e0e0e0',
            text: '#424242',
            'text-secondary': '#757575',
            border: '#bdbdbd',
            'focus-ring': '#9e9e9e',
        },
    },

    brown: {
        name: 'brown',
        colors: {
            bg: '#efebe9',
            surface: '#d7ccc8',
            'surface-raised': '#bcaaa4',
            text: '#3e2723',
            'text-secondary': '#5d4037',
            border: '#795548',
            'focus-ring': '#a1887f',
        },
    },

    teal: {
        name: 'teal',
        colors: {
            bg: '#e0f2f1',
            surface: '#b2dfdb',
            'surface-raised': '#80cbc4',
            text: '#004d40',
            'text-secondary': '#00796b',
            border: '#009688',
            'focus-ring': '#26a69a',
        },
    },

    cyan: {
        name: 'cyan',
        colors: {
            bg: '#e0f7fa',
            surface: '#b2ebf2',
            'surface-raised': '#80deea',
            text: '#006064',
            'text-secondary': '#00838f',
            border: '#00bcd4',
            'focus-ring': '#26c6da',
        },
    },

    lime: {
        name: 'lime',
        colors: {
            bg: '#f9fbe7',
            surface: '#f0f4c3',
            'surface-raised': '#e6ee9c',
            text: '#827717',
            'text-secondary': '#afb42b',
            border: '#cddc39',
            'focus-ring': '#dce775',
        },
    },

    indigo: {
        name: 'indigo',
        colors: {
            bg: '#e8eaf6',
            surface: '#c5cae9',
            'surface-raised': '#9fa8da',
            text: '#1a237e',
            'text-secondary': '#3949ab',
            border: '#5c6bc0',
            'focus-ring': '#7986cb',
        },
    },

    'blue-gray': {
        name: 'blue-gray',
        colors: {
            bg: '#eceff1',
            surface: '#cfd8dc',
            'surface-raised': '#b0bec5',
            text: '#263238',
            'text-secondary': '#546e7a',
            border: '#90a4ae',
            'focus-ring': '#b0bec5',
        },
    },

    terminal: {
        name: 'terminal',
        colors: {
            bg: '#0c0c0c',
            surface: '#0c0c0c',
            'surface-raised': '#1a1a1a',
            text: '#00ff00',
            'text-secondary': '#00cc00',
            border: '#00ff00',
            'focus-ring': '#00ffff',
        },
        typography: {
            'font-family': 'Courier New, monospace',
        },
    },

    'high-contrast-light': {
        name: 'high-contrast-light',
        colors: {
            bg: '#ffffff',
            surface: '#ffffff',
            'surface-raised': '#ffffff',
            text: '#000000',
            'text-secondary': '#000000',
            border: '#000000',
            'focus-ring': '#0000ff',
        },
        dimensions: {
            'border-width': 2,
        },
    },

    'high-contrast-dark': {
        name: 'high-contrast-dark',
        colors: {
            bg: '#000000',
            surface: '#000000',
            'surface-raised': '#000000',
            text: '#ffffff',
            'text-secondary': '#ffffff',
            border: '#ffffff',
            'focus-ring': '#ffff00',
        },
        dimensions: {
            'border-width': 2,
        },
    },
};

/**
 * Register all default themes
 * @returns {void}
 */
export function registerDefaultThemes() {
    Object.values(themes).forEach((theme) => {
        ThemeManager.register(theme.name, theme);
    });
}

/**
 * Get a default theme configuration
 * @param {string} name - Theme name
 * @returns {import('./ThemeManager').ThemeConfig|undefined}
 */
export function getDefaultTheme(name) {
    return themes[name];
}

/**
 * Check if a theme is a default theme
 * @param {string} name - Theme name
 * @returns {boolean}
 */
export function isDefaultTheme(name) {
    return name in themes;
}

// Each copy of Hueligan on a page keeps its own list, so each one needs them
if (typeof window !== 'undefined') registerDefaultThemes();
