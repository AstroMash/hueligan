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
 * Core styles for the color picker
 */
export const baseStyles = `
.whicker-container {
  display: inline-block;
  padding: var(--wh-spacing, 12px);
  background: var(--wh-bg);
  border-radius: var(--wh-radius, 8px);
  font-family: var(--wh-font-family, system-ui, -apple-system, sans-serif);
  font-size: var(--wh-font-size, 14px);
  color: var(--wh-text);
  box-sizing: border-box;
}

.whicker-container *,
.whicker-container *::before,
.whicker-container *::after {
  box-sizing: inherit;
}

.whicker-wheel-container,
.whicker-brightness-container,
.whicker-inputs-container {
  display: block;
  margin-bottom: var(--wh-spacing, 12px);
}

.whicker-wheel-container:last-child,
.whicker-brightness-container:last-child,
.whicker-inputs-container:last-child {
  margin-bottom: 0;
}

/* Canvas elements */
.wheel-canvas,
.brightness-canvas {
  display: block;
  cursor: crosshair;
  touch-action: none;
  user-select: none;
}

/* Accessibility */
.sr-only {
  position: absolute !important;
  width: 1px !important;
  height: 1px !important;
  padding: 0 !important;
  margin: -1px !important;
  overflow: hidden !important;
  clip: rect(0, 0, 0, 0) !important;
  white-space: nowrap !important;
  border: 0 !important;
}

/* Focus styles */
*:focus-visible {
  outline: 2px solid var(--wh-focus-ring, #0066ff);
  outline-offset: 2px;
}

/* Disabled state */
.whicker-disabled,
.whicker-container[aria-disabled="true"] {
  opacity: 0.6;
  pointer-events: none;
}
`;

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

// Legacy support - will be removed in v2.0
// This is a large minified CSS string from the old system
export const whickerStyles = `:root {
    --wh-bg: #1a1b1f;
    --wh-surface: #25262b;
    --wh-surface-raised: #2c2e33;
    --wh-text: #f8f9fa;
    --wh-text-secondary: #adb5bd;
    --wh-border: #373a40;
    --wh-focus-ring: #4c9aff;
    --wh-wheel-size: 215px;
    --wh-brightness-width: calc(var(--wh-wheel-size) * 0.074);
    --wh-spacing: calc(var(--wh-wheel-size) * 0.074);
    --wh-input-width: calc(var(--wh-wheel-size) * 1.3);
    --wh-input-height: calc(var(--wh-wheel-size) * 0.167);
    --wh-thumb-size: calc(var(--wh-wheel-size) * 0.074);
    --wh-radius: 12px;
    --wh-radius-sm: 6px;
    --wh-font-family: system-ui, -apple-system, 'SF Pro Text', 'Segoe UI',
        sans-serif;
    --wh-shadow: 0 2px 4px rgba(0, 0, 0, 0.04), 0 4px 12px rgba(0, 0, 0, 0.08);
    --wh-transition: all 0.2s ease;
}
.whicker--small {
    --wh-wheel-size: 160px;
}
.whicker--medium {
    --wh-wheel-size: 215px;
}
.whicker--large {
    --wh-wheel-size: 280px;
}
@media (max-width: 768px) {
    :root {
        --wh-wheel-size: 180px;
    }
}
@media (prefers-reduced-motion: reduce) {
    :root {
        --wh-transition: none;
    }
}
@media (prefers-reduced-motion: reduce) {
    :root {
        --wh-transition: none;
    }
}
[data-whicker-theme='light'] {
    --wh-bg: #fafaf9;
    --wh-surface: #ffffff;
    --wh-surface-raised: #ffffff;
    --wh-text: #1c1c1e;
    --wh-text-secondary: #6e6e73;
    --wh-border: #e5e5e7;
    --wh-focus-ring: #0066ff;
}
[data-whicker-theme='ocean'] {
    --wh-bg: #0f172a;
    --wh-surface: #1e293b;
    --wh-surface-raised: #334155;
    --wh-text: #e2e8f0;
    --wh-text-secondary: #94a3b8;
    --wh-border: #334155;
    --wh-focus-ring: #3b82f6;
}
[data-whicker-theme='forest'] {
    --wh-bg: #14532d;
    --wh-surface: #166534;
    --wh-surface-raised: #15803d;
    --wh-text: #f0fdf4;
    --wh-text-secondary: #bbf7d0;
    --wh-border: #22c55e;
    --wh-focus-ring: #22c55e;
}
[data-whicker-theme='sunset'] {
    --wh-bg: #7c2d12;
    --wh-surface: #9a3412;
    --wh-surface-raised: #c2410c;
    --wh-text: #fed7aa;
    --wh-text-secondary: #fdba74;
    --wh-border: #f97316;
    --wh-focus-ring: #f97316;
}
[data-whicker-theme='lavender'] {
    --wh-bg: #581c87;
    --wh-surface: #7c3aed;
    --wh-surface-raised: #8b5cf6;
    --wh-text: #f3e8ff;
    --wh-text-secondary: #d8b4fe;
    --wh-border: #a855f7;
    --wh-focus-ring: #a855f7;
}
[data-whicker-theme='neutral'] {
    --wh-bg: #f3f4f6;
    --wh-surface: #ffffff;
    --wh-surface-raised: #f9fafb;
    --wh-text: #111827;
    --wh-text-secondary: #6b7280;
    --wh-border: #d1d5db;
    --wh-focus-ring: #2563eb;
}
[data-whicker-theme='dark'] {
    --wh-bg: #111827;
    --wh-surface: #1f2937;
    --wh-surface-raised: #374151;
    --wh-text: #e5e7eb;
    --wh-text-secondary: #9ca3af;
    --wh-border: #4b5563;
    --wh-focus-ring: #60a5fa;
}
[data-whicker-theme='high-contrast'] {
    --wh-bg: #000000;
    --wh-surface: #1a1a1a;
    --wh-surface-raised: #333333;
    --wh-text: #ffffff;
    --wh-text-secondary: #cccccc;
    --wh-border: #666666;
    --wh-focus-ring: #ffcc00;
}
[data-whicker-theme='sepia'] {
    --wh-bg: #f4ecd8;
    --wh-surface: #f9f0e3;
    --wh-surface-raised: #fdf6eb;
    --wh-text: #3b2a1d;
    --wh-text-secondary: #7a5c3c;
    --wh-border: #d6c2a8;
    --wh-focus-ring: #b58f5d;
}
[data-whicker-theme='pastel'] {
    --wh-bg: #fdf6f9;
    --wh-surface: #fff0f3;
    --wh-surface-raised: #ffe4e8;
    --wh-text: #3b0a45;
    --wh-text-secondary: #a16c8c;
    --wh-border: #d1b2c5;
    --wh-focus-ring: #ff6f91;
}
[data-whicker-theme='cyberpunk'] {
    --wh-bg: #0a0a0a;
    --wh-surface: #1c1c1c;
    --wh-surface-raised: #2e2e2e;
    --wh-text: #f0f0f0;
    --wh-text-secondary: #bfbfbf;
    --wh-border: #444444;
    --wh-focus-ring: #ff00ff;
}
[data-whicker-theme='vintage'] {
    --wh-bg: #fdf6e3;
    --wh-surface: #fff8e1;
    --wh-surface-raised: #fff0d9;
    --wh-text: #3c2a1d;
    --wh-text-secondary: #7a5c3c;
    --wh-border: #d6c2a8;
    --wh-focus-ring: #b58f5d;
}
[data-whicker-theme='minimal'] {
    --wh-bg: #ffffff;
    --wh-surface: #f8f9fa;
    --wh-surface-raised: #f1f3f5;
    --wh-text: #212529;
    --wh-text-secondary: #6c757d;
    --wh-border: #dee2e6;
    --wh-focus-ring: #0d6efd;
}
[data-whicker-theme='retro'] {
    --wh-bg: #f0f0f0;
    --wh-surface: #e0e0e0;
    --wh-surface-raised: #d0d0d0;
    --wh-text: #333333;
    --wh-text-secondary: #666666;
    --wh-border: #999999;
    --wh-focus-ring: #ff5722;
}
[data-whicker-theme='modern'] {
    --wh-bg: #f5f5f5;
    --wh-surface: #ffffff;
    --wh-surface-raised: #f0f0f0;
    --wh-text: #212121;
    --wh-text-secondary: #757575;
    --wh-border: #bdbdbd;
    --wh-focus-ring: #2196f3;
}
[data-whicker-theme='dark-blue'] {
    --wh-bg: #0d1117;
    --wh-surface: #161b22;
    --wh-surface-raised: #21262d;
    --wh-text: #c9d1d9;
    --wh-text-secondary: #8b949e;
    --wh-border: #30363d;
    --wh-focus-ring: #58a6ff;
}
[data-whicker-theme='soft'] {
    --wh-bg: #fdfdfd;
    --wh-surface: #f7f7f7;
    --wh-surface-raised: #f0f0f0;
    --wh-text: #2c2c2c;
    --wh-text-secondary: #6b6b6b;
    --wh-border: #dcdcdc;
    --wh-focus-ring: #4a90e2;
}
[data-whicker-theme='dark-gray'] {
    --wh-bg: #1c1c1c;
    --wh-surface: #2e2e2e;
    --wh-surface-raised: #3f3f3f;
    --wh-text: #e0e0e0;
    --wh-text-secondary: #b0b0b0;
    --wh-border: #4a4a4a;
    --wh-focus-ring: #ff9800;
}
[data-whicker-theme='neon'] {
    --wh-bg: #000000;
    --wh-surface: #111111;
    --wh-surface-raised: #222222;
    --wh-text: #00ff00;
    --wh-text-secondary: #66ff66;
    --wh-border: #33cc33;
    --wh-focus-ring: #ff00ff;
}
[data-whicker-theme='earthy'] {
    --wh-bg: #f4f1e6;
    --wh-surface: #e8e0d5;
    --wh-surface-raised: #dcd2c5;
    --wh-text: #3b2a1d;
    --wh-text-secondary: #7a5c3c;
    --wh-border: #bfa78c;
    --wh-focus-ring: #a16c8c;
}
[data-whicker-theme='cool'] {
    --wh-bg: #e0f7fa;
    --wh-surface: #b2ebf2;
    --wh-surface-raised: #80deea;
    --wh-text: #006064;
    --wh-text-secondary: #004d40;
    --wh-border: #00838f;
    --wh-focus-ring: #00acc1;
}
[data-whicker-theme='warm'] {
    --wh-bg: #fff3e0;
    --wh-surface: #ffe0b2;
    --wh-surface-raised: #ffcc80;
    --wh-text: #bf360c;
    --wh-text-secondary: #bf360c;
    --wh-border: #ff9800;
    --wh-focus-ring: #ff5722;
}
[data-whicker-theme='vibrant'] {
    --wh-bg: #fce4ec;
    --wh-surface: #f8bbd0;
    --wh-surface-raised: #f48fb1;
    --wh-text: #880e4f;
    --wh-text-secondary: #c2185b;
    --wh-border: #d81b60;
    --wh-focus-ring: #e91e63;
}
[data-whicker-theme='blue'] {
    --wh-bg: #e3f2fd;
    --wh-surface: #bbdefb;
    --wh-surface-raised: #90caf9;
    --wh-text: #0d47a1;
    --wh-text-secondary: #1976d2;
    --wh-border: #42a5f5;
    --wh-focus-ring: #64b5f6;
}
[data-whicker-theme='green'] {
    --wh-bg: #e8f5e9;
    --wh-surface: #c8e6c9;
    --wh-surface-raised: #a5d6a7;
    --wh-text: #1b5e20;
    --wh-text-secondary: #388e3c;
    --wh-border: #4caf50;
    --wh-focus-ring: #66bb6a;
}
[data-whicker-theme='yellow'] {
    --wh-bg: #fffde7;
    --wh-surface: #fff9c4;
    --wh-surface-raised: #fff59d;
    --wh-text: #f57f17;
    --wh-text-secondary: #fbc02d;
    --wh-border: #ffeb3b;
    --wh-focus-ring: #ffee58;
}
[data-whicker-theme='pink'] {
    --wh-bg: #fce4ec;
    --wh-surface: #f8bbd0;
    --wh-surface-raised: #f48fb1;
    --wh-text: #880e4f;
    --wh-text-secondary: #c2185b;
    --wh-border: #d81b60;
    --wh-focus-ring: #e91e63;
}
[data-whicker-theme='purple'] {
    --wh-bg: #f3e5f5;
    --wh-surface: #e1bee7;
    --wh-surface-raised: #ce93d8;
    --wh-text: #4a148c;
    --wh-text-secondary: #7b1fa2;
    --wh-border: #ab47bc;
    --wh-focus-ring: #ba68c8;
}
[data-whicker-theme='orange'] {
    --wh-bg: #fff3e0;
    --wh-surface: #ffe0b2;
    --wh-surface-raised: #ffcc80;
    --wh-text: #e65100;
    --wh-text-secondary: #f57c00;
    --wh-border: #ff9800;
    --wh-focus-ring: #ffb74d;
}
[data-whicker-theme='gray'] {
    --wh-bg: #f5f5f5;
    --wh-surface: #eeeeee;
    --wh-surface-raised: #e0e0e0;
    --wh-text: #424242;
    --wh-text-secondary: #757575;
    --wh-border: #bdbdbd;
    --wh-focus-ring: #9e9e9e;
}
[data-whicker-theme='brown'] {
    --wh-bg: #efebe9;
    --wh-surface: #d7ccc8;
    --wh-surface-raised: #bcaaa4;
    --wh-text: #3e2723;
    --wh-text-secondary: #5d4037;
    --wh-border: #795548;
    --wh-focus-ring: #a1887f;
}
[data-whicker-theme='teal'] {
    --wh-bg: #e0f2f1;
    --wh-surface: #b2dfdb;
    --wh-surface-raised: #80cbc4;
    --wh-text: #004d40;
    --wh-text-secondary: #00796b;
    --wh-border: #009688;
    --wh-focus-ring: #26a69a;
}
[data-whicker-theme='cyan'] {
    --wh-bg: #e0f7fa;
    --wh-surface: #b2ebf2;
    --wh-surface-raised: #80deea;
    --wh-text: #006064;
    --wh-text-secondary: #00838f;
    --wh-border: #00bcd4;
    --wh-focus-ring: #26c6da;
}
[data-whicker-theme='lime'] {
    --wh-bg: #f9fbe7;
    --wh-surface: #f0f4c3;
    --wh-surface-raised: #e6ee9c;
    --wh-text: #827717;
    --wh-text-secondary: #afb42b;
    --wh-border: #cddc39;
    --wh-focus-ring: #dce775;
}
[data-whicker-theme='indigo'] {
    --wh-bg: #e8eaf6;
    --wh-surface: #c5cae9;
    --wh-surface-raised: #9fa8da;
    --wh-text: #1a237e;
    --wh-text-secondary: #3949ab;
    --wh-border: #5c6bc0;
    --wh-focus-ring: #7986cb;
}
[data-whicker-theme='blue-gray'] {
    --wh-bg: #eceff1;
    --wh-surface: #cfd8dc;
    --wh-surface-raised: #b0bec5;
    --wh-text: #263238;
    --wh-text-secondary: #546e7a;
    --wh-border: #90a4ae;
    --wh-focus-ring: #b0bec5;
}
[data-whicker-theme='mint'] {
    --wh-bg: #e0f2f1;
    --wh-surface: #b2dfdb;
    --wh-surface-raised: #80cbc4;
    --wh-text: #004d40;
    --wh-text-secondary: #00796b;
    --wh-border: #009688;
    --wh-focus-ring: #26a69a;
}
[data-whicker-theme='mauve'] {
    --wh-bg: #f3e5f5;
    --wh-surface: #e1bee7;
    --wh-surface-raised: #ce93d8;
    --wh-text: #4a148c;
    --wh-text-secondary: #7b1fa2;
    --wh-border: #ab47bc;
    --wh-focus-ring: #ba68c8;
}
[data-whicker-theme='sky'] {
    --wh-bg: #e3f2fd;
    --wh-surface: #bbdefb;
    --wh-surface-raised: #90caf9;
    --wh-text: #0d47a1;
    --wh-text-secondary: #1976d2;
    --wh-border: #42a5f5;
    --wh-focus-ring: #64b5f6;
}
[data-whicker-theme='sand'] {
    --wh-bg: #fdf6e3;
    --wh-surface: #f9f0d9;
    --wh-surface-raised: #f4e1b8;
    --wh-text: #3b2a1d;
    --wh-text-secondary: #7a5c3c;
    --wh-border: #d6c2a8;
    --wh-focus-ring: #b58f5d;
}
[data-whicker-theme='rose'] {
    --wh-bg: #fce4ec;
    --wh-surface: #f8bbd0;
    --wh-surface-raised: #f48fb1;
    --wh-text: #880e4f;
    --wh-text-secondary: #c2185b;
    --wh-border: #d81b60;
    --wh-focus-ring: #e91e63;
}
[data-whicker-theme='peach'] {
    --wh-bg: #fff3e0;
    --wh-surface: #ffe0b2;
    --wh-surface-raised: #ffcc80;
    --wh-text: #e65100;
    --wh-text-secondary: #f57c00;
    --wh-border: #ff9800;
    --wh-focus-ring: #ffb74d;
}
[data-whicker-theme='charcoal'] {
    --wh-bg: #2c2c2c;
    --wh-surface: #3c3c3c;
    --wh-surface-raised: #4c4c4c;
    --wh-text: #e0e0e0;
    --wh-text-secondary: #b0b0b0;
    --wh-border: #6a6a6a;
    --wh-focus-ring: #ff9800;
}
[data-whicker-theme='gold'] {
    --wh-bg: #fff8e1;
    --wh-surface: #ffecb3;
    --wh-surface-raised: #ffe082;
    --wh-text: #f57f17;
    --wh-text-secondary: #ffb300;
    --wh-border: #ffc107;
    --wh-focus-ring: #ffd54f;
}
[data-whicker-theme='silver'] {
    --wh-bg: #f5f5f5;
    --wh-surface: #eeeeee;
    --wh-surface-raised: #e0e0e0;
    --wh-text: #424242;
    --wh-text-secondary: #757575;
    --wh-border: #bdbdbd;
    --wh-focus-ring: #9e9e9e;
}
[data-whicker-theme='bronze'] {
    --wh-bg: #f4e1d9;
    --wh-surface: #e0bfa6;
    --wh-surface-raised: #d19a7c;
    --wh-text: #3b2a1d;
    --wh-text-secondary: #7a5c3c;
    --wh-border: #b58f5d;
    --wh-focus-ring: #a16c8c;
}
[data-whicker-theme='plum'] {
    --wh-bg: #f3e5f5;
    --wh-surface: #e1bee7;
    --wh-surface-raised: #ce93d8;
    --wh-text: #4a148c;
    --wh-text-secondary: #7b1fa2;
    --wh-border: #ab47bc;
    --wh-focus-ring: #ba68c8;
}
[data-whicker-theme='crimson'] {
    --wh-bg: #fbe9e7;
    --wh-surface: #ffccbc;
    --wh-surface-raised: #ffab91;
    --wh-text: #b71c1c;
    --wh-text-secondary: #d32f2f;
    --wh-border: #e53935;
    --wh-focus-ring: #ef5350;
}
[data-whicker-theme='coral'] {
    --wh-bg: #fff3e0;
    --wh-surface: #ffe0b2;
    --wh-surface-raised: #ffcc80;
    --wh-text: #bf360c;
    --wh-text-secondary: #f57c00;
    --wh-border: #ff9800;
    --wh-focus-ring: #ffb74d;
}
[data-whicker-theme='mint-green'] {
    --wh-bg: #e0f2f1;
    --wh-surface: #b2dfdb;
    --wh-surface-raised: #80cbc4;
    --wh-text: #004d40;
    --wh-text-secondary: #00796b;
    --wh-border: #009688;
    --wh-focus-ring: #26a69a;
}
[data-whicker-theme='sky-blue'] {
    --wh-bg: #e3f2fd;
    --wh-surface: #bbdefb;
    --wh-surface-raised: #90caf9;
    --wh-text: #0d47a1;
    --wh-text-secondary: #1976d2;
    --wh-border: #42a5f5;
    --wh-focus-ring: #64b5f6;
}
.whicker-container {
    background: var(--wh-bg);
    border-radius: var(--wh-radius);
    padding: var(--wh-spacing);
    font-family: var(--wh-font-family);
    color: var(--wh-text);
    box-shadow: var(--wh-shadow);
}
.whicker-controls {
    display: flex;
    flex-direction: column;
    gap: var(--wh-spacing);
}
.whicker-controls-group {
    display: flex;
    gap: var(--wh-spacing);
    align-items: flex-start;
}
.whicker-wheel-control {
    position: relative;
    width: var(--wh-wheel-size);
    height: var(--wh-wheel-size);
    flex-shrink: 0;
}
.whicker-wheel-control canvas,
.whicker-wheel-control .wheel-canvas {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    cursor: crosshair;
}
.whicker-wheel-control canvas:focus,
.whicker-wheel-control .wheel-canvas:focus {
    outline: 2px solid var(--wh-focus-ring);
    outline-offset: 2px;
}
.whicker-brightness-control {
    width: var(--wh-brightness-width);
    height: var(--wh-wheel-size);
    flex-shrink: 0;
}
.whicker-brightness-control canvas,
.whicker-brightness-control .brightness-canvas {
    width: 100%;
    height: 100%;
    border-radius: var(--wh-radius-sm);
    cursor: ns-resize;
}
.whicker-brightness-control canvas:focus,
.whicker-brightness-control .brightness-canvas:focus {
    outline: 2px solid var(--wh-focus-ring);
    outline-offset: 2px;
}
.whicker-input-controls {
    background: var(--wh-surface);
    border-radius: var(--wh-radius-sm);
    overflow: hidden;
    width: var(--wh-input-width);
}
.whicker-input-controls.theme-dropdown-open {
    overflow: visible !important;
}
.whicker-input-controls-tab-headers {
    display: flex;
    align-items: center;
    position: relative;
    background: var(--wh-surface);
    border-bottom: 1px solid var(--wh-border);
    min-height: calc(var(--wh-input-height) * 0.9);
}
.whicker-input-controls-tab-headers button {
    flex: 1;
    background: rgba(0, 0, 0, 0);
    border: none;
    padding: calc(var(--wh-spacing) * 0.75);
    color: var(--wh-text-secondary);
    font-size: calc(var(--wh-wheel-size) * 0.056);
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
    font-family: var(--wh-font-family);
}
.whicker-input-controls-tab-headers button[data-tab] {
    position: relative;
}
.whicker-input-controls-tab-headers button[data-tab].selected {
    background: var(--wh-surface-raised);
    color: var(--wh-text);
}
.whicker-input-controls-tab-headers button[data-tab].selected::after {
    content: '';
    position: absolute;
    bottom: -1px;
    left: 0;
    right: 0;
    height: 2px;
    background: var(--wh-focus-ring);
}
.whicker-input-controls-tab-headers button:hover {
    background: hsla(0, 0%, 100%, 0.04);
}
.whicker-input-controls-tab-headers button:focus {
    outline: 2px solid var(--wh-focus-ring);
    outline-offset: -2px;
}
.whicker-input-controls-tabs {
    padding: calc(var(--wh-spacing) * 0.5);
    background: var(--wh-surface);
}
.whicker-input-controls-tab {
    display: none;
    flex-direction: column;
    gap: calc(var(--wh-spacing) * 0.25);
    transition: gap 0.3s ease;
}
.whicker-input-controls-tab.selected {
    display: flex;
}
.whicker-input-controls-tab:has(+ .whicker-alpha-input.whicker-hidden) {
    gap: 0 !important;
}
.range-input-control {
    position: relative;
    height: var(--wh-input-height);
    background: var(--wh-surface-raised);
    border: 2px solid var(--wh-border);
    border-radius: var(--wh-radius-sm);
    overflow: hidden;
    cursor: ew-resize;
    transition: transform 0.1s ease, box-shadow 0.1s ease;
}
.range-input-control:hover {
    background: var(--wh-surface);
    transform: translateY(-1px);
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
.range-input-control:focus-within {
    outline: 2px solid var(--wh-focus-ring);
    outline-offset: 2px;
}
.range-input-control--focused {
    border-color: var(--wh-focus-ring) !important;
    box-shadow: 0 0 0 3px rgba(76, 154, 255, 0.2);
}
.range-input-control--key-input-mode {
    cursor: text !important;
}
.range-input-control--key-input-mode .range-input-enter-block {
    display: block !important;
}
.range-input-control--key-input-mode .range-input-details-block {
    display: none !important;
}
.range-input-control--mouse-move-mode {
    cursor: ew-resize !important;
    background: var(--wh-surface) !important;
}
.range-input-control--disabled {
    opacity: 0.5;
    pointer-events: none;
}
.range-input-control .range-input-progress {
    position: absolute;
    top: 0;
    left: 0;
    height: 100%;
    background: var(--wh-focus-ring);
    opacity: 0.2;
    transition: width 0.1s ease;
    pointer-events: none;
}
.range-input-control .range-input-details-block {
    position: absolute;
    inset: 0;
    display: flex !important;
    align-items: center;
    justify-content: space-between;
    padding: 0 calc(var(--wh-spacing) * 0.75);
    pointer-events: none;
    opacity: 1;
    visibility: visible;
}
.range-input-control .range-input-label,
.range-input-control .range-input-value {
    font-size: calc(var(--wh-wheel-size) * 0.056);
    font-weight: 500;
    color: var(--wh-text);
    font-family: var(--wh-font-family);
    display: block;
    opacity: 1;
    visibility: visible;
}
.range-input-control .range-input-enter-block {
    position: absolute;
    inset: 0;
    display: none;
}
.range-input-control .range-input-enter-block input {
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0);
    border: none;
    color: var(--wh-text);
    text-align: center;
    font-size: calc(var(--wh-wheel-size) * 0.056);
    font-family: var(--wh-font-family);
    outline: none;
    padding: 0 calc(var(--wh-spacing) * 0.75);
}
.text-input-control {
    position: relative;
    height: var(--wh-input-height);
    background: var(--wh-surface-raised);
    border: 2px solid var(--wh-border);
    border-radius: var(--wh-radius-sm);
    overflow: hidden;
    cursor: text;
    transition: transform 0.1s ease, box-shadow 0.1s ease;
}
.text-input-control:hover {
    background: var(--wh-surface);
    transform: translateY(-1px);
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
.text-input-control:focus-within {
    outline: 2px solid var(--wh-focus-ring);
    outline-offset: 2px;
}
.text-input-control--focused {
    border-color: var(--wh-focus-ring) !important;
    box-shadow: 0 0 0 3px rgba(76, 154, 255, 0.2);
}
.text-input-control--disabled {
    opacity: 0.5;
    pointer-events: none;
}
.text-input-control .text-input-details-block {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 calc(var(--wh-spacing) * 0.75);
    pointer-events: none;
}
.text-input-control .text-input-label {
    font-size: calc(var(--wh-wheel-size) * 0.056);
    font-weight: 500;
    color: var(--wh-text);
    font-family: var(--wh-font-family);
}
.text-input-control .text-input-value {
    font-size: calc(var(--wh-wheel-size) * 0.056);
    font-weight: 500;
    color: var(--wh-text);
    font-family: monospace;
    margin-left: auto;
}
.text-input-control .text-input-enter-block {
    position: absolute;
    inset: 0;
    display: none;
}
.text-input-control .text-input-enter-block input {
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0);
    border: none;
    color: var(--wh-text);
    text-align: center;
    font-size: calc(var(--wh-wheel-size) * 0.056);
    font-family: monospace;
    outline: none;
    padding: 0 calc(var(--wh-spacing) * 0.75);
    line-height: var(--wh-input-height);
}
.whicker-alpha-input {
    transition: opacity 0.3s ease, max-height 0.3s ease, margin-top 0.3s ease,
        padding 0.3s ease, border 0.3s ease;
    max-height: calc(var(--wh-input-height) + var(--wh-spacing) * 0.5);
    opacity: 1;
    overflow: hidden;
    margin-top: calc(var(--wh-spacing) * 0.25);
}
.whicker-alpha-input.whicker-hidden {
    max-height: 0;
    opacity: 0;
    margin-top: 0 !important;
    padding: 0 !important;
    border: none !important;
    pointer-events: none;
}
.whicker-hexa-input {
    transition: opacity 0.3s ease, max-height 0.3s ease, margin-bottom 0.3s ease;
    max-height: calc(var(--wh-input-height) + var(--wh-spacing) * 0.5);
    opacity: 1;
    overflow: hidden;
}
.whicker-hexa-input.whicker-hidden {
    max-height: 0;
    opacity: 0;
    margin-bottom: calc(var(--wh-spacing) * -0.25);
    pointer-events: none;
}
.cursor-folding-screen {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 10000;
    cursor: ew-resize !important;
}
.whicker-theme-selector {
    position: relative;
    margin-left: calc(var(--wh-spacing) * 0.5);
    margin-right: calc(var(--wh-spacing) * 0.5);
    display: flex;
    align-items: center;
    flex-shrink: 0;
}
.whicker-theme-button {
    background: var(--wh-surface-raised);
    border: 1px solid var(--wh-border);
    border-radius: 6px;
    padding: calc(var(--wh-spacing) * 0.25) calc(var(--wh-spacing) * 0.5);
    font-size: calc(var(--wh-wheel-size) * 0.065);
    cursor: pointer;
    transition: all 0.2s ease;
    color: var(--wh-text);
    font-family: var(--wh-font-family);
    line-height: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: calc(var(--wh-spacing) * 2);
    height: calc(var(--wh-input-height) * 0.78);
}
.whicker-theme-button:hover {
    background: var(--wh-focus-ring);
    transform: scale(1.05);
    border-color: var(--wh-focus-ring);
    color: #fff;
}
.whicker-theme-button:focus {
    outline: 2px solid var(--wh-focus-ring);
    outline-offset: 2px;
}
.whicker-theme-dropdown {
    display: none;
    position: absolute;
    top: calc(100% + var(--wh-spacing) * 0.5);
    right: 0;
    background: var(--wh-surface);
    border: 1px solid var(--wh-border);
    border-radius: 8px;
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1),
        0 4px 6px -2px rgba(0, 0, 0, 0.05);
    z-index: 1000;
    min-width: calc(var(--wh-wheel-size) * 0.65);
    animation: fadeIn 0.2s ease;
}
.whicker-theme-option {
    padding: calc(var(--wh-spacing) * 0.625) calc(var(--wh-spacing) * 0.9375);
    cursor: pointer;
    color: var(--wh-text);
    transition: all 0.2s ease;
    white-space: nowrap;
    font-size: calc(var(--wh-wheel-size) * 0.065);
    font-family: var(--wh-font-family);
}
.whicker-theme-option:hover {
    background: var(--wh-surface-raised);
    color: var(--wh-focus-ring);
}
.whicker-theme-option:first-child {
    border-radius: 8px 8px 0 0;
}
.whicker-theme-option:last-child {
    border-radius: 0 0 8px 8px;
}
*:focus-visible {
    outline: 2px solid var(--wh-focus-ring);
    outline-offset: 2px;
}
.whicker-disabled {
    opacity: 0.5;
    pointer-events: none;
    user-select: none;
    filter: grayscale(0.5);
}
.whicker-container[data-debug='true'] canvas,
:host([debug]) canvas {
    border: 1px dashed red;
}
@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(-10px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}
@keyframes shake {
    0%,
    100% {
        transform: translateX(0);
    }
    25% {
        transform: translateX(-2px);
    }
    75% {
        transform: translateX(2px);
    }
}
@media (max-width: 768px) {
    .whicker-container {
        min-width: calc(
            var(--wh-wheel-size) + var(--wh-brightness-width) +
                var(--wh-spacing) * 2
        );
    }
    .whicker-wheel-control {
        width: var(--wh-wheel-size);
        height: var(--wh-wheel-size);
    }
    .whicker-brightness-control {
        height: var(--wh-wheel-size);
        width: var(--wh-brightness-width);
    }
}
.sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
}
[data-whicker-theme='dark'] {
    --wh-bg: #1a1b1f;
    --wh-surface: #25262b;
    --wh-surface-raised: #2c2e33;
    --wh-text: #f8f9fa;
    --wh-text-secondary: #adb5bd;
    --wh-border: #373a40;
    --wh-focus-ring: #4c9aff;
}
[data-whicker-theme='light'] {
    --wh-bg: #fafaf9;
    --wh-surface: #ffffff;
    --wh-surface-raised: #ffffff;
    --wh-text: #1c1c1e;
    --wh-text-secondary: #6e6e73;
    --wh-border: #e5e5e7;
    --wh-focus-ring: #0066ff;
}
[data-whicker-theme='ocean'] {
    --wh-bg: #0f172a;
    --wh-surface: #1e293b;
    --wh-surface-raised: #334155;
    --wh-text: #e2e8f0;
    --wh-text-secondary: #94a3b8;
    --wh-border: #334155;
    --wh-focus-ring: #3b82f6;
}
[data-whicker-theme='forest'] {
    --wh-bg: #14532d;
    --wh-surface: #166534;
    --wh-surface-raised: #15803d;
    --wh-text: #f0fdf4;
    --wh-text-secondary: #bbf7d0;
    --wh-border: #22c55e;
    --wh-focus-ring: #22c55e;
}
[data-whicker-theme='sunset'] {
    --wh-bg: #7c2d12;
    --wh-surface: #9a3412;
    --wh-surface-raised: #c2410c;
    --wh-text: #fed7aa;
    --wh-text-secondary: #fdba74;
    --wh-border: #f97316;
    --wh-focus-ring: #f97316;
}
[data-whicker-theme='lavender'] {
    --wh-bg: #581c87;
    --wh-surface: #7c3aed;
    --wh-surface-raised: #8b5cf6;
    --wh-text: #f3e8ff;
    --wh-text-secondary: #d8b4fe;
    --wh-border: #a855f7;
    --wh-focus-ring: #a855f7;
}
`;
