/**
 * Default theme configurations for Whicker
 * Migrated from generated-styles.js to runtime theme system
 */

import { ThemeManager } from './ThemeManager.js';

// Default theme configurations
const themes = {
    dark: {
        name: 'dark',
        colors: {
            bg: '#1a1b1f',
            surface: '#25262b',
            'surface-raised': '#2c2e33',
            'surface-elevated': '#343a46',
            text: '#f8f9fa',
            'text-secondary': '#adb5bd',
            'text-tertiary': '#868e96',
            border: '#373a40',
            'border-light': '#495057',
            'border-subtle': '#2d3035',
            'focus-ring': '#4c9aff',
            accent: '#2563eb',
            success: '#51cf66',
            warning: '#ffd43b',
            error: '#ff6b6b',
            'alpha-bg':
                "url(\"data:image/svg+xml,%3csvg width='20' height='20' xmlns='http://www.w3.org/2000/svg'%3e%3cdefs%3e%3cpattern id='a' patternUnits='userSpaceOnUse' width='20' height='20'%3e%3crect fill='%2325262b' width='10' height='10'/%3e%3crect fill='%233a3b40' x='10' y='10' width='10' height='10'/%3e%3c/pattern%3e%3c/defs%3e%3crect width='100%25' height='100%25' fill='url(%23a)'/%3e%3c/svg%3e\")",
        },
        dimensions: {
            'wheel-size': '240px',
            spacing: '12px',
            'spacing-xs': '4px',
            'spacing-sm': '8px',
            'spacing-lg': '16px',
            'spacing-xl': '24px',
            'spacing-2xl': '32px',
            'radius-sm': '4px',
            'radius-md': '8px',
            'radius-lg': '12px',
            'radius-xl': '16px',
            'input-height': '36px',
            shadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
            'shadow-lg': '0 4px 16px rgba(0, 0, 0, 0.2)',
            'shadow-xl': '0 8px 32px rgba(0, 0, 0, 0.25)',
        },
        typography: {
            'font-family':
                'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            'font-size': '14px',
            'font-size-sm': '12px',
            'font-size-lg': '16px',
            'line-height': '1.5',
        },
    },

    light: {
        name: 'light',
        colors: {
            bg: '#fafafa',
            surface: '#ffffff',
            'surface-raised': '#ffffff',
            'surface-elevated': '#f8f9fa',
            text: '#1c1c1e',
            'text-secondary': '#6e6e73',
            'text-tertiary': '#8e8e93',
            border: '#e5e5e7',
            'border-light': '#d1d1d6',
            'border-subtle': '#f2f2f7',
            'focus-ring': '#007aff',
            accent: '#007aff',
            success: '#30d158',
            warning: '#ff9f0a',
            error: '#ff3b30',
            'alpha-bg':
                "url(\"data:image/svg+xml,%3csvg width='20' height='20' xmlns='http://www.w3.org/2000/svg'%3e%3cdefs%3e%3cpattern id='a' patternUnits='userSpaceOnUse' width='20' height='20'%3e%3crect fill='%23ffffff' width='10' height='10'/%3e%3crect fill='%23f0f0f0' x='10' y='10' width='10' height='10'/%3e%3c/pattern%3e%3c/defs%3e%3crect width='100%25' height='100%25' fill='url(%23a)'/%3e%3c/svg%3e\")",
        },
        dimensions: {
            'wheel-size': '240px',
            spacing: '12px',
            'spacing-xs': '4px',
            'spacing-sm': '8px',
            'spacing-lg': '16px',
            'spacing-xl': '24px',
            'spacing-2xl': '32px',
            'radius-sm': '4px',
            'radius-md': '8px',
            'radius-lg': '12px',
            'radius-xl': '16px',
            'input-height': '36px',
            shadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
            'shadow-lg': '0 4px 16px rgba(0, 0, 0, 0.12)',
            'shadow-xl': '0 8px 32px rgba(0, 0, 0, 0.15)',
        },
        typography: {
            'font-family':
                'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            'font-size': '14px',
            'font-size-sm': '12px',
            'font-size-lg': '16px',
            'line-height': '1.5',
        },
    },

    minimal: {
        name: 'minimal',
        colors: {
            bg: '#ffffff',
            surface: '#ffffff',
            'surface-raised': '#ffffff',
            'surface-elevated': '#f9f9f9',
            text: '#000000',
            'text-secondary': '#666666',
            'text-tertiary': '#999999',
            border: '#e0e0e0',
            'border-light': '#cccccc',
            'border-subtle': '#f5f5f5',
            'focus-ring': '#0070f3',
            accent: '#0070f3',
            success: '#00a86b',
            warning: '#f5a623',
            error: '#e53e3e',
            'alpha-bg':
                "url(\"data:image/svg+xml,%3csvg width='20' height='20' xmlns='http://www.w3.org/2000/svg'%3e%3cdefs%3e%3cpattern id='a' patternUnits='userSpaceOnUse' width='20' height='20'%3e%3crect fill='%23ffffff' width='10' height='10'/%3e%3crect fill='%23f5f5f5' x='10' y='10' width='10' height='10'/%3e%3c/pattern%3e%3c/defs%3e%3crect width='100%25' height='100%25' fill='url(%23a)'/%3e%3c/svg%3e\")",
        },
        dimensions: {
            'wheel-size': '240px',
            spacing: '8px',
            'spacing-xs': '2px',
            'spacing-sm': '4px',
            'spacing-lg': '12px',
            'spacing-xl': '16px',
            'spacing-2xl': '24px',
            'radius-sm': '2px',
            'radius-md': '4px',
            'radius-lg': '6px',
            'radius-xl': '8px',
            'input-height': '32px',
            shadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
            'shadow-lg': '0 2px 8px rgba(0, 0, 0, 0.15)',
            'shadow-xl': '0 4px 16px rgba(0, 0, 0, 0.2)',
        },
        typography: {
            'font-family':
                'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            'font-size': '13px',
            'font-size-sm': '11px',
            'font-size-lg': '15px',
            'line-height': '1.4',
        },
    },

    vibrant: {
        name: 'vibrant',
        colors: {
            bg: '#0f0f23',
            surface: '#1a1a3a',
            'surface-raised': '#252550',
            'surface-elevated': '#353570',
            text: '#ffffff',
            'text-secondary': '#b3b3ff',
            'text-tertiary': '#8080cc',
            border: '#4040aa',
            'border-light': '#5555bb',
            'border-subtle': '#2a2a55',
            'focus-ring': '#ff6b6b',
            accent: '#ff6b6b',
            success: '#4ecdc4',
            warning: '#ffe66d',
            error: '#ff6b6b',
            'alpha-bg':
                "url(\"data:image/svg+xml,%3csvg width='20' height='20' xmlns='http://www.w3.org/2000/svg'%3e%3cdefs%3e%3cpattern id='a' patternUnits='userSpaceOnUse' width='20' height='20'%3e%3crect fill='%231a1a3a' width='10' height='10'/%3e%3crect fill='%23252550' x='10' y='10' width='10' height='10'/%3e%3c/pattern%3e%3c/defs%3e%3crect width='100%25' height='100%25' fill='url(%23a)'/%3e%3c/svg%3e\")",
        },
        dimensions: {
            'wheel-size': '240px',
            spacing: '16px',
            'spacing-xs': '6px',
            'spacing-sm': '10px',
            'spacing-lg': '20px',
            'spacing-xl': '28px',
            'spacing-2xl': '36px',
            'radius-sm': '6px',
            'radius-md': '10px',
            'radius-lg': '14px',
            'radius-xl': '18px',
            'input-height': '40px',
            shadow: '0 4px 12px rgba(255, 107, 107, 0.2)',
            'shadow-lg': '0 8px 20px rgba(255, 107, 107, 0.25)',
            'shadow-xl': '0 12px 32px rgba(255, 107, 107, 0.3)',
        },
        typography: {
            'font-family':
                'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            'font-size': '15px',
            'font-size-sm': '13px',
            'font-size-lg': '17px',
            'line-height': '1.6',
        },
    },
};

/**
 * Register all default themes with the ThemeManager
 */
export function registerDefaultThemes() {
    try {
        Object.values(themes).forEach((theme) => {
            ThemeManager.register(theme.name, theme);
        });

        console.log(`✓ Registered ${Object.keys(themes).length} default themes`);
    } catch (error) {
        console.error('Failed to register default themes:', error);

        // Fallback registration for critical themes
        try {
            ThemeManager.register('dark', themes.dark);
            ThemeManager.register('light', themes.light);
            console.log('✓ Registered fallback themes (dark, light)');
        } catch (fallbackError) {
            console.error('Critical: Failed to register fallback themes:', fallbackError);
        }
    }
}

/**
 * Get theme configuration by name
 */
export function getThemeConfig(name) {
    return themes[name] || null;
}

/**
 * Get all available theme names
 */
export function getDefaultThemeNames() {
    return Object.keys(themes);
}

/**
 * Create a custom theme based on an existing one
 */
export function createCustomTheme(baseName, customizations, newName) {
    const baseTheme = themes[baseName];
    if (!baseTheme) {
        throw new Error(`Base theme "${baseName}" not found`);
    }

    const customTheme = {
        name: newName,
        extends: baseName,
        ...baseTheme,
        ...customizations,
    };

    return customTheme;
}

// Export themes for direct access
export { themes };
export default registerDefaultThemes;
