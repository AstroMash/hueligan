/**
 * @fileoverview Runtime theme management system for Whicker color picker
 * Allows dynamic theme registration, import/export, and CSS variable management
 */

/**
 * Theme configuration object
 * @typedef {Object} ThemeConfig
 * @property {string} name - Theme identifier
 * @property {string} [extends] - Parent theme to inherit from
 * @property {Object.<string, string>} colors - Color definitions
 * @property {Object.<string, string|number>} [dimensions] - Size/spacing overrides
 * @property {Object.<string, string>} [typography] - Font overrides
 */

export interface ThemeConfig {
    name: string;
    extends?: string;
    colors: Record<string, string>;
    dimensions?: Record<string, string | number>;
    typography?: Record<string, string>;
}

/**
 * Runtime theme manager for Whicker color picker
 * @class
 */
export class ThemeManager {
    /** @type {Map<string, ThemeConfig>} */
    static #themes: Map<string, ThemeConfig> = new Map();

    /** @type {Map<string, string>} */
    static #stylesheets: Map<string, string> = new Map();

    /** @type {Set<Function>} */
    static #listeners: Set<(_payload: { event: string; theme: string }) => void> = new Set();

    /** @type {string} */
    static #activeTheme: string = 'dark';

    /**
     * Register a new theme
     * @param {string} name - Theme name
     * @param {ThemeConfig} config - Theme configuration
     * @returns {void}
     */
    static register(name, config) {
        if (!name || typeof name !== 'string') {
            throw new Error('Theme name must be a non-empty string');
        }

        if (!config || typeof config !== 'object') {
            throw new Error('Theme config must be an object');
        }

        // Validate and normalize config
        const normalizedConfig = this.#normalizeConfig(name, config);

        // Store theme
        this.#themes.set(name, normalizedConfig);

        // Generate and cache stylesheet
        this.#generateStylesheet(name);

        // Notify listeners
        this.#notifyListeners('register', name);
    }

    /**
     * Export theme as JSON
     * @param {string} name - Theme name to export
     * @returns {string} JSON representation of theme
     */
    static export(name) {
        const theme = this.#themes.get(name);
        if (!theme) {
            throw new Error(`Theme '${name}' not found`);
        }

        return JSON.stringify(theme, null, 2);
    }

    /**
     * Import theme from JSON
     * @param {string} jsonString - JSON string containing theme
     * @returns {string} Name of imported theme
     */
    static import(jsonString) {
        try {
            const config = JSON.parse(jsonString);
            const name = config.name || `imported-${Date.now()}`;
            this.register(name, config);
            return name;
        } catch (error) {
            throw new Error(`Failed to import theme: ${error.message}`);
        }
    }

    /**
     * Create theme from CSS string
     * @param {string} cssString - CSS containing theme variables
     * @param {string} [name] - Optional theme name
     * @returns {string} Name of created theme
     */
    static createFromCSS(cssString, name) {
        const config = this.#parseCSSToConfig(cssString);
        const themeName = name || config.name || `css-theme-${Date.now()}`;
        this.register(themeName, config);
        return themeName;
    }

    /**
     * Get all registered theme names
     * @returns {string[]} Array of theme names
     */
    static getThemeNames() {
        return Array.from(this.#themes.keys());
    }

    /**
     * Get theme configuration
     * @param {string} name - Theme name
     * @returns {ThemeConfig|null} Theme configuration or null
     */
    static getTheme(name) {
        return this.#themes.get(name) || null;
    }

    /**
     * Apply theme to element or shadow root
     * @param {string} name - Theme name
     * @param {HTMLElement|ShadowRoot} target - Target for theme application
     * @returns {void}
     */
    static applyTheme(name, target) {
        const stylesheet = this.#stylesheets.get(name);
        if (!stylesheet) {
            throw new Error(`Theme '${name}' not found or not compiled`);
        }

        if (target instanceof ShadowRoot) {
            // For shadow DOM, inject style element
            const styleEl = target.querySelector(`style[data-whicker-theme='${name}']`);
            if (styleEl) {
                styleEl.remove();
            }

            const newStyle = document.createElement('style');
            newStyle.setAttribute('data-whicker-theme', name);
            newStyle.textContent = this.#getStylesheetContent(name);
            target.appendChild(newStyle);
        } else {
            // For regular DOM, use data attribute for scoping
            target.setAttribute('data-whicker-theme', name);

            // Ensure global stylesheet is injected
            this.#ensureGlobalStylesheet(name);
        }

        this.#activeTheme = name;
        this.#notifyListeners('apply', name);
    }

    /**
     * Remove theme from element
     * @param {HTMLElement|ShadowRoot} target - Target element
     * @returns {void}
     */
    static removeTheme(target) {
        if (target instanceof ShadowRoot) {
            const styles = target.querySelectorAll('style[data-whicker-theme]');
            styles.forEach((style) => style.remove());
        } else {
            target.removeAttribute('data-whicker-theme');
        }
    }

    /**
     * Add theme change listener
     * @param {Function} callback - Callback function
     * @returns {Function} Unsubscribe function
     */
    static subscribe(
        callback: (_payload: { event: string; theme: string }) => void
    ): () => boolean {
        this.#listeners.add(callback);
        return () => this.#listeners.delete(callback);
    }

    /**
     * Get CSS variables for a theme
     * @param {string} name - Theme name
     * @returns {Object.<string, string>} CSS variables object
     */
    static getCSSVariables(name) {
        const theme = this.#themes.get(name);
        if (!theme) return {};

        const vars = {};
        const finalConfig = this.#resolveInheritance(theme);

        // Colors
        Object.entries(finalConfig.colors || {}).forEach(([key, value]) => {
            vars[`--wh-${key}`] = value;
        });

        // Dimensions
        Object.entries(finalConfig.dimensions || {}).forEach(([key, value]) => {
            vars[`--wh-${key}`] = typeof value === 'number' ? `${value}px` : value;
        });

        // Typography
        Object.entries(finalConfig.typography || {}).forEach(([key, value]) => {
            vars[`--wh-${key}`] = value;
        });

        return vars;
    }

    // Private methods

    /**
     * @private
     * @param {string} name
     * @param {ThemeConfig} config
     * @returns {ThemeConfig}
     */
    static #normalizeConfig(name, config) {
        return {
            name,
            extends: config.extends || null,
            colors: {
                // Default color palette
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
     * @param {ThemeConfig} theme
     * @returns {ThemeConfig}
     */
    static #resolveInheritance(theme) {
        if (!theme.extends) return theme;

        const parent = this.#themes.get(theme.extends);
        if (!parent) return theme;

        const resolved = this.#resolveInheritance(parent);

        return {
            ...resolved,
            name: theme.name,
            colors: { ...resolved.colors, ...theme.colors },
            dimensions: { ...resolved.dimensions, ...theme.dimensions },
            typography: { ...resolved.typography, ...theme.typography },
        };
    }

    /**
     * @private
     * @param {string} name
     */
    static #generateStylesheet(name) {
        const cssVars = this.getCSSVariables(name);

        let css = '';

        // For shadow DOM usage
        css += `:host([theme='${name}']) {\n`;
        Object.entries(cssVars).forEach(([key, value]) => {
            css += `  ${key}: ${value};\n`;
        });
        css += '}\n\n';

        // For regular DOM usage with data attribute
        css += `[data-whicker-theme='${name}'] {\n`;
        Object.entries(cssVars).forEach(([key, value]) => {
            css += `  ${key}: ${value};\n`;
        });
        css += '}\n';

        this.#stylesheets.set(name, css);
    }

    /**
     * @private
     * @param {string} name
     * @returns {string}
     */
    static #getStylesheetContent(name) {
        return this.#stylesheets.get(name) || '';
    }

    /**
     * @private
     * @param {string} name
     */
    static #ensureGlobalStylesheet(name) {
        const id = `whicker-theme-${name}`;
        if (document.getElementById(id)) return;

        const style = document.createElement('style');
        style.id = id;
        style.textContent = this.#getStylesheetContent(name);
        document.head.appendChild(style);
    }

    /**
     * @private
     * @param {string} cssString
     * @returns {Partial<ThemeConfig>}
     */
    static #parseCSSToConfig(cssString): Partial<ThemeConfig> {
        const config: Partial<ThemeConfig> = {
            // optional name may be present in some CSS-embedded metadata
            name: undefined,
            colors: {},
            dimensions: {},
            typography: {},
        };

        // Extract CSS variables
        const varRegex = /--wh-([^:]+):\s*([^;]+);/g;
        let match;

        while ((match = varRegex.exec(cssString)) !== null) {
            const [, key, value] = match;
            const trimmedValue = value.trim();

            // Categorize variables
            if (
                key.includes('color') ||
                key.includes('bg') ||
                key.includes('surface') ||
                key.includes('text') ||
                key.includes('border') ||
                key.includes('ring')
            ) {
                (config.colors as Record<string, string>)[key] = trimmedValue;
            } else if (
                key.includes('size') ||
                key.includes('width') ||
                key.includes('height') ||
                key.includes('spacing') ||
                key.includes('radius')
            ) {
                (config.dimensions as Record<string, string>)[key] = trimmedValue;
            } else if (key.includes('font')) {
                (config.typography as Record<string, string>)[key] = trimmedValue;
            } else {
                // Default to colors for unknown variables
                (config.colors as Record<string, string>)[key] = trimmedValue;
            }
        }

        return config;
    }

    /**
     * @private
     * @param {string} event
     * @param {string} theme
     */
    static #notifyListeners(event: string, theme: string) {
        this.#listeners.forEach((callback) => {
            try {
                callback({ event, theme });
            } catch (_error) {
                // Swallow listener errors to avoid breaking theme updates
            }
        });
    }
}

// Export singleton instance for convenience
export const Themes = ThemeManager;
