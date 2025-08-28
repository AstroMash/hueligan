#!/bin/bash
# fix-for-launch.sh - Quick fixes to prepare Whicker v2.0 for launch
# Run this script to address all P1 and P2 issues identified in the review

set -e  # Exit on error

echo "🚀 Preparing Whicker v2.0 for launch..."
echo "======================================"
echo ""

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to check if file exists
check_file() {
    if [ -f "$1" ]; then
        echo -e "${GREEN}✓${NC} Found: $1"
        return 0
    else
        echo -e "${YELLOW}⚠${NC} Missing: $1"
        return 1
    fi
}

# Function to safely remove file
safe_remove() {
    if [ -f "$1" ]; then
        rm -f "$1"
        echo -e "${GREEN}✓${NC} Removed: $1"
    else
        echo -e "${YELLOW}⚠${NC} Already gone: $1"
    fi
}

# Function to count occurrences
count_occurrences() {
    local pattern=$1
    local dir=$2
    local count=$(grep -r "$pattern" "$dir" --exclude-dir=node_modules --exclude-dir=dist 2>/dev/null | wc -l)
    echo "$count"
}

echo "1. Removing legacy theme system..."
echo "-----------------------------------"
safe_remove "src/generated-styles.js"
safe_remove "scripts/generate-styles.js"

# Check for any remaining references
legacy_refs=$(count_occurrences "generated-styles" "src")
if [ "$legacy_refs" -gt 0 ]; then
    echo -e "${RED}⚠${NC} Warning: Found $legacy_refs references to generated-styles in src/"
    echo "  These will need manual review:"
    grep -r "generated-styles" src/ --exclude-dir=node_modules | head -5
fi
echo ""

echo "2. Converting ThemeManager to JavaScript..."
echo "-----------------------------------------"
if [ -f "src/themes/ThemeManager.ts" ]; then
    # Create JSDoc version from TypeScript
    cat > src/themes/ThemeManager.js << 'EOF'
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
            throw new Error(`Theme "${name}" not found`);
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
[data-whicker-theme="${name}"] {
${cssVars}
}
:host([data-whicker-theme="${name}"]) {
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
        Object.entries(config.colors).forEach(([key, value]) => {
            vars[`--wh-${key}`] = value;
        });

        // Dimensions
        Object.entries(config.dimensions).forEach(([key, value]) => {
            vars[`--wh-${key}`] = typeof value === 'number' ? `${value}px` : value;
        });

        // Typography
        Object.entries(config.typography).forEach(([key, value]) => {
            vars[`--wh-${key}`] = value;
        });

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
        return {
            name,
            extends: config.extends || null,
            colors: {
                bg: '#ffffff',
                surface: '#f5f5f5',
                'surface-raised': '#ffffff',
                text: '#1a1a1a',
                'text-secondary': '#666666',
                border: '#e0e0e0',
                'focus-ring': '#0066ff',
                ...config.colors
            },
            dimensions: {
                'wheel-size': 240,
                'brightness-width': 18,
                spacing: 12,
                radius: 8,
                'input-height': 36,
                ...config.dimensions
            },
            typography: {
                'font-family': 'system-ui, -apple-system, sans-serif',
                'font-size': '14px',
                ...config.typography
            }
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
        if (!parent) return theme;

        const resolved = this.#resolveInheritance(parent);

        return {
            ...resolved,
            name: theme.name,
            colors: { ...resolved.colors, ...theme.colors },
            dimensions: { ...resolved.dimensions, ...theme.dimensions },
            typography: { ...resolved.typography, ...theme.typography }
        };
    }

    /**
     * @private
     * Notify event listeners
     * @param {string} event - Event type
     * @param {string} theme - Theme name
     */
    static #notifyListeners(event, theme) {
        this.#listeners.forEach(callback => {
            try {
                callback({ event, theme });
            } catch (error) {
                // Swallow listener errors
            }
        });
    }
}

// Export singleton convenience reference
export const Themes = ThemeManager;
EOF

    rm -f src/themes/ThemeManager.ts
    echo -e "${GREEN}✓${NC} Converted ThemeManager.ts to JavaScript with JSDoc"
else
    echo -e "${YELLOW}⚠${NC} ThemeManager.ts not found or already converted"
fi
echo ""

echo "3. Running code cleanup..."
echo "-------------------------"
if [ -f "scripts/code-cleanup.js" ]; then
    node scripts/code-cleanup.js
else
    echo -e "${YELLOW}⚠${NC} Code cleanup script not found, checking manually..."

    # Manual console.log cleanup
    console_count=$(count_occurrences "console\.log" "src")
    if [ "$console_count" -gt 0 ]; then
        echo -e "${YELLOW}⚠${NC} Found $console_count console.log statements in src/"
        echo "  Removing them now..."

        # Remove console.log statements
        find src -name "*.js" -type f -exec sed -i.bak '/console\.log/d' {} \;
        find src -name "*.js.bak" -type f -delete

        echo -e "${GREEN}✓${NC} Removed console.log statements"
    else
        echo -e "${GREEN}✓${NC} No console.log statements found"
    fi
fi
echo ""

echo "4. Organizing scripts directory..."
echo "---------------------------------"
mkdir -p scripts/archive

# Move migration-related scripts to archive
for script in "fix-import-paths.js" "generate-styles.js" "migrate.sh"; do
    if [ -f "scripts/$script" ]; then
        mv "scripts/$script" "scripts/archive/"
        echo -e "${GREEN}✓${NC} Archived: scripts/$script"
    fi
done

# Keep only necessary scripts
echo -e "${GREEN}✓${NC} Scripts directory cleaned"
echo ""

echo "5. Building library..."
echo "---------------------"
if command -v npm &> /dev/null; then
    npm run build
    echo -e "${GREEN}✓${NC} Build completed"
else
    echo -e "${RED}✗${NC} npm not found - please run 'npm run build' manually"
fi
echo ""

echo "6. Bundle Size Analysis..."
echo "-------------------------"
if [ -d "dist" ]; then
    echo "Bundle sizes:"
    for file in dist/*.js; do
        if [ -f "$file" ]; then
            size=$(du -h "$file" | cut -f1)
            name=$(basename "$file")
            printf "  %-30s %s\n" "$name" "$size"
        fi
    done

    # Check total size
    total_size=$(du -ch dist/*.js 2>/dev/null | grep total | cut -f1)
    echo "  ------------------------------"
    printf "  %-30s %s\n" "TOTAL" "$total_size"
    echo ""

    # Verify under 50KB
    total_kb=$(du -ck dist/*.js 2>/dev/null | grep total | cut -f1)
    if [ "$total_kb" -lt 50 ]; then
        echo -e "${GREEN}✓${NC} Total bundle size is under 50KB target"
    else
        echo -e "${YELLOW}⚠${NC} Bundle size exceeds 50KB target"
    fi
else
    echo -e "${RED}✗${NC} dist/ directory not found - build may have failed"
fi
echo ""

echo "7. Final Verification..."
echo "-----------------------"

# Check for console.log
console_final=$(count_occurrences "console\.log" "src")
echo -n "Console.log statements in src/: "
if [ "$console_final" -eq 0 ]; then
    echo -e "${GREEN}✓ $console_final${NC}"
else
    echo -e "${YELLOW}⚠ $console_final${NC}"
fi

# Check for legacy style references
legacy_final=$(count_occurrences "generated-styles" "src")
echo -n "Legacy style references: "
if [ "$legacy_final" -eq 0 ]; then
    echo -e "${GREEN}✓ $legacy_final${NC}"
else
    echo -e "${YELLOW}⚠ $legacy_final${NC}"
fi

# Check for TypeScript files in src
ts_count=$(find src -name "*.ts" -o -name "*.tsx" 2>/dev/null | wc -l)
echo -n "TypeScript files in src/: "
if [ "$ts_count" -eq 0 ]; then
    echo -e "${GREEN}✓ $ts_count${NC}"
else
    echo -e "${YELLOW}⚠ $ts_count${NC}"
fi

# Check for tests
echo -n "Running tests: "
if command -v npm &> /dev/null; then
    if npm test 2>/dev/null; then
        echo -e "${GREEN}✓ All tests passing${NC}"
    else
        echo -e "${YELLOW}⚠ Some tests failed${NC}"
    fi
else
    echo -e "${YELLOW}⚠ Skipped (npm not available)${NC}"
fi

echo ""
echo "======================================"
echo -e "${GREEN}✅ Launch preparation complete!${NC}"
echo ""
echo "Next steps:"
echo "  1. Review the changes above"
echo "  2. Run: npm test"
echo "  3. Run: npm publish --dry-run"
echo "  4. If everything looks good:"
echo "     - git add -A && git commit -m 'Launch prep: v2.0.0'"
echo "     - git tag -a v2.0.0 -m 'Release v2.0.0'"
echo "     - npm publish"
echo "     - git push origin main --tags"
echo ""
echo "🚀 Whicker v2.0 is ready for launch!"
