/**
 * @fileoverview Runtime theme management for Whicker color picker
 * @module ThemeManager
 */

/**
 * @typedef {Object} ThemeColors
 * @property {string} bg - Background color
 * @property {string} surface - Surface color
 * @property {string} surface-raised - Raised surface color
 * @property {string} text - Text color
 * @property {string} text-secondary - Secondary text color
 * @property {string} border - Border color
 * @property {string} focus-ring - Focus ring color
 */

/**
 * @typedef {Object} ThemeDimensions
 * @property {number} wheel-size - Color wheel size
 * @property {number} brightness-width - Brightness slider width
 * @property {number} spacing - Component spacing
 * @property {number} radius - Border radius
 * @property {number} input-height - Input field height
 */

/**
 * @typedef {Object} ThemeTypography
 * @property {string} font-family - Font family
 * @property {string} font-size - Base font size
 */

/**
 * @typedef {Object} ThemeConfig
 * @property {string} name - Theme name
 * @property {string} [extends] - Parent theme to extend
 * @property {ThemeColors} colors - Color configuration
 * @property {ThemeDimensions} dimensions - Size configuration
 * @property {ThemeTypography} typography - Font configuration
 */

/**
 * Inject styles into a target (document or shadow root)
 */
export function injectStyles(target, styles) {
    const id = 'whicker-runtime-styles';

    if (target instanceof ShadowRoot) {
        // For shadow DOM
        let styleEl = target.querySelector(`style[data-id="${id}"]`);
        if (!styleEl) {
            styleEl = document.createElement('style');
            styleEl.setAttribute('data-id', id);
            target.appendChild(styleEl);
        }
        styleEl.textContent = styles;
    } else {
        // For document
        let styleEl = document.getElementById(id);
        if (!styleEl) {
            styleEl = document.createElement('style');
            styleEl.id = id;
            document.head.appendChild(styleEl);
        }
        styleEl.textContent = styles;
    }
}

/**
 * Runtime theme management for Whicker
 * @class
 */
export class ThemeManager {
    /** @type {Map<string, ThemeConfig>} */
    static #themes = new Map();

    /** @type {Map<string, CSSStyleElement>} */
    static #styleElements = new Map();

    /** @type {Set<Function>} */
    static #listeners = new Set();

    /**
     * Register a new theme
     * @param {string} name - Theme name
     * @param {ThemeConfig} config - Theme configuration
     * @throws {Error} If name or config is invalid
     */
    static register(name, config) {
        if (!name || typeof name !== 'string') {
            throw new Error('Theme name must be a non-empty string');
        }

        if (!config || typeof config !== 'object') {
            throw new Error('Theme config must be an object');
        }

        const normalizedConfig = this.#normalizeConfig(name, config);
        const resolvedConfig = this.#resolveInheritance(normalizedConfig);

        this.#themes.set(name, resolvedConfig);
        this.#updateThemeStyles(name, resolvedConfig);
        this.#notifyListeners('register', name);
    }

    /**
     * Get all registered theme names
     * @returns {string[]} Array of theme names
     */
    static getThemeNames() {
        return Array.from(this.#themes.keys());
    }

    /**
     * Get a specific theme configuration
     * @param {string} name - Theme name
     * @returns {ThemeConfig|null} Theme configuration or null
     */
    static getTheme(name) {
        return this.#themes.get(name) || null;
    }

    /**
     * Get CSS variables for a theme
     * @param {string} name - Theme name
     * @returns {Object|null} CSS variables object or null
     */
    static getCSSVariables(name) {
        const theme = this.#themes.get(name);
        if (!theme) return null;
        return this.#generateCSSVariables(theme);
    }

    /**
     * Apply a theme to a target element
     * @param {string} name - Theme name
     * @param {HTMLElement|ShadowRoot} target - Target element
     * @returns {boolean} Success status
     */
    static apply(name, target) {
        const theme = this.#themes.get(name);
        if (!theme) return false;

        const vars = this.#generateCSSVariables(theme);

        if (target instanceof ShadowRoot) {
            target.host.setAttribute('data-whicker-theme', name);
        } else if (target instanceof HTMLElement) {
            target.setAttribute('data-whicker-theme', name);
        }

        // Apply CSS variables
        const root = target instanceof ShadowRoot ? target.host : target;
        Object.entries(vars).forEach(([key, value]) => {
            root.style.setProperty(key, value);
        });

        return true;
    }

    /**
     * Export a theme as JSON
     * @param {string} name - Theme name
     * @returns {string} JSON string
     * @throws {Error} If theme not found
     */
    static export(name) {
        const theme = this.#themes.get(name);
        if (!theme) {
            throw new Error(`Theme '${name}' not found`);
        }

        return JSON.stringify(theme, null, 2);
    }

    /**
     * Import a theme from JSON
     * @param {string} jsonString - JSON theme configuration
     * @returns {string} Imported theme name
     * @throws {Error} If JSON is invalid
     */
    static import(jsonString) {
        let config;
        try {
            config = JSON.parse(jsonString);
        } catch (error) {
            throw new Error('Invalid JSON theme configuration');
        }

        const name = config.name || `imported-${Date.now()}`;
        this.register(name, config);
        return name;
    }

    /**
     * Subscribe to theme events
     * @param {Function} callback - Event callback
     * @returns {Function} Unsubscribe function
     */
    static subscribe(callback) {
        this.#listeners.add(callback);
        return () => this.#listeners.delete(callback);
    }

    /**
     * @private
     * Update or create theme styles
     * @param {string} name - Theme name
     * @param {ThemeConfig} config - Theme configuration
     */
    static #updateThemeStyles(name, config) {
        // Skip in test environment
        if (typeof document === 'undefined') return;

        // Remove existing style if present
        if (this.#styleElements.has(name)) {
            const oldStyle = this.#styleElements.get(name);
            oldStyle.remove();
        }

        // Create new style element
        const style = document.createElement('style');
        style.id = `whicker-theme-${name}`;
        style.textContent = this.#generateThemeCSS(name, config);

        // Add to document head
        document.head.appendChild(style);
        this.#styleElements.set(name, style);
    }

    /**
     * @private
     * Generate CSS for a theme
     * @param {string} name - Theme name
     * @param {ThemeConfig} config - Theme configuration
     * @returns {string} CSS string
     */
    static #generateThemeCSS(name, config) {
        const vars = this.#generateCSSVariables(config);
        const cssVars = Object.entries(vars)
            .map(([key, value]) => `  ${key}: ${value};`)
            .join('\n');

        return `
[data-whicker-theme='${name}'] {
${cssVars}
}
:host([data-whicker-theme='${name}']) {
${cssVars}
}`;
    }

    /**
     * @private
     * Generate CSS variables from config
     * @param {ThemeConfig} config - Theme configuration
     * @returns {Object} CSS variables object
     */
    static #generateCSSVariables(config) {
        const vars = {};

        // Colors
        if (config.colors) {
            Object.entries(config.colors).forEach(([key, value]) => {
                vars[`--wh-${key}`] = value;
            });
        }

        // Dimensions
        if (config.dimensions) {
            Object.entries(config.dimensions).forEach(([key, value]) => {
                vars[`--wh-${key}`] = typeof value === 'number' ? `${value}px` : value;
            });
        }

        // Typography
        if (config.typography) {
            Object.entries(config.typography).forEach(([key, value]) => {
                vars[`--wh-${key}`] = value;
            });
        }

        return vars;
    }

    /**
     * @private
     * Normalize theme configuration
     * @param {string} name - Theme name
     * @param {ThemeConfig} config - Raw configuration
     * @returns {ThemeConfig} Normalized configuration
     */
    static #normalizeConfig(name, config) {
        // Don't add defaults if extending - let inheritance handle it
        if (config.extends) {
            return {
                name,
                extends: config.extends,
                colors: config.colors || {},
                dimensions: config.dimensions || {},
                typography: config.typography || {},
            };
        }

        // Only add defaults for base themes
        return {
            name,
            extends: null,
            colors: {
                bg: '#ffffff',
                surface: '#f5f5f5',
                'surface-raised': '#ffffff',
                text: '#1a1a1a',
                'text-secondary': '#666666',
                border: '#e0e0e0',
                'focus-ring': '#0066ff',
                ...config.colors,
            },
            dimensions: {
                'wheel-size': 240,
                'brightness-width': 18,
                spacing: 12,
                radius: 8,
                'input-height': 36,
                ...config.dimensions,
            },
            typography: {
                'font-family': 'system-ui, -apple-system, sans-serif',
                'font-size': '14px',
                ...config.typography,
            },
        };
    }

    /**
     * @private
     * Resolve theme inheritance
     * @param {ThemeConfig} theme - Theme configuration
     * @returns {ThemeConfig} Resolved configuration
     */
    static #resolveInheritance(theme) {
        if (!theme.extends) return theme;

        const parent = this.#themes.get(theme.extends);
        if (!parent) {
            // Parent not found, return theme with defaults
            return {
                name: theme.name,
                extends: null,
                colors: {
                    bg: '#ffffff',
                    surface: '#f5f5f5',
                    'surface-raised': '#ffffff',
                    text: '#1a1a1a',
                    'text-secondary': '#666666',
                    border: '#e0e0e0',
                    'focus-ring': '#0066ff',
                    ...theme.colors,
                },
                dimensions: {
                    'wheel-size': 240,
                    'brightness-width': 18,
                    spacing: 12,
                    radius: 8,
                    'input-height': 36,
                    ...theme.dimensions,
                },
                typography: {
                    'font-family': 'system-ui, -apple-system, sans-serif',
                    'font-size': '14px',
                    ...theme.typography,
                },
            };
        }

        // Recursively resolve parent
        const resolved = this.#resolveInheritance(parent);

        return {
            name: theme.name,
            extends: null, // Clear extends after resolution
            colors: { ...resolved.colors, ...theme.colors },
            dimensions: { ...resolved.dimensions, ...theme.dimensions },
            typography: { ...resolved.typography, ...theme.typography },
        };
    }

    /**
     * @private
     * Notify event listeners
     * @param {string} event - Event type
     * @param {string} theme - Theme name
     */
    static #notifyListeners(event, theme) {
        this.#listeners.forEach((callback) => {
            try {
                callback({ event, theme });
            } catch (error) {
                // Swallow listener errors
            }
        });
    }

    /**
     * Clear all themes (useful for testing)
     */
    static clear() {
        this.#themes.clear();
        if (typeof document !== 'undefined') {
            this.#styleElements.forEach((el) => el.remove());
        }
        this.#styleElements.clear();
    }
}

// Export singleton convenience reference
export const Themes = ThemeManager;

// Legacy export for backward compatibility - this will be removed in v2.0
// Base styles are now loaded from compiled CSS file
export const baseStyles = '';

// Legacy export for backward compatibility - this will be removed in v2.0
// Runtime styles are now loaded from compiled CSS file
export const whickerStyles = '';
