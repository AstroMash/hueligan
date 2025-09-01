/**
 * @fileoverview Default theme definitions for Whicker color picker
 * These themes are registered at runtime and can be extended or modified
 */

import { ThemeManager } from './theme-manager.js';

/**
 * Built-in theme configurations
 * @type {Object.<string, import('./ThemeManager').ThemeConfig>}
 */
export const themes = {
    // Dark theme (default)
    dark: {
        name: 'dark',
        colors: {
            bg: '#1a1a1a',
            surface: '#2d2d2d',
            'surface-raised': '#3a3a3a',
            text: '#ffffff',
            'text-secondary': '#a0a0a0',
            border: '#404040',
            'focus-ring': '#0066ff',
        },
    },

    // Light theme
    light: {
        name: 'light',
        colors: {
            bg: '#ffffff',
            surface: '#f5f5f5',
            'surface-raised': '#ffffff',
            text: '#1a1a1a',
            'text-secondary': '#666666',
            border: '#e0e0e0',
            'focus-ring': '#0066ff',
        },
    },

    // Ocean theme
    ocean: {
        name: 'ocean',
        extends: 'dark',
        colors: {
            bg: '#0a1929',
            surface: '#132f4c',
            'surface-raised': '#1e4976',
            text: '#b2ccd6',
            'text-secondary': '#5090d3',
            border: '#265d97',
            'focus-ring': '#66b2ff',
        },
    },

    // Forest theme
    forest: {
        name: 'forest',
        extends: 'dark',
        colors: {
            bg: '#0d1f0d',
            surface: '#1a331a',
            'surface-raised': '#264026',
            text: '#c8e6c9',
            'text-secondary': '#81c784',
            border: '#388e3c',
            'focus-ring': '#66bb6a',
        },
    },

    // Sunset theme
    sunset: {
        name: 'sunset',
        extends: 'light',
        colors: {
            bg: '#fff3e0',
            surface: '#ffe0b2',
            'surface-raised': '#ffcc80',
            text: '#5d4037',
            'text-secondary': '#8d6e63',
            border: '#ffb74d',
            'focus-ring': '#ff9800',
        },
    },

    // Lavender theme
    lavender: {
        name: 'lavender',
        extends: 'light',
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

    // Midnight theme
    midnight: {
        name: 'midnight',
        extends: 'dark',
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

    // High contrast light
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

    // High contrast dark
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

    // Pastel theme
    pastel: {
        name: 'pastel',
        extends: 'light',
        colors: {
            bg: '#fef6fb',
            surface: '#fce4ec',
            'surface-raised': '#f8bbd0',
            text: '#880e4f',
            'text-secondary': '#ad1457',
            border: '#f48fb1',
            'focus-ring': '#e91e63',
        },
    },

    // Terminal theme (retro green)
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

// Auto-register themes if in browser environment
if (typeof window !== 'undefined' && !window.__WHICKER_THEMES_REGISTERED__) {
    registerDefaultThemes();
    window.__WHICKER_THEMES_REGISTERED__ = true;
}
