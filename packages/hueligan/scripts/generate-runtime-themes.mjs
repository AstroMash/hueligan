#!/usr/bin/env node
/* eslint-disable no-console */

/**
 * Script to generate runtime theme loader from SCSS files
 * This replaces the old generated-styles.js approach
 */

import { writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import * as sass from 'sass';

const __filename = fileURLToPath(import.meta.url);

/**
 * Generate the runtime styles module
 */
export async function generateRuntimeThemes() {
    console.log('🎨 Generating runtime theme system...');

    const scssPath = join(process.cwd(), 'src', 'scss', 'whicker.scss');
    const outputDir = join(process.cwd(), 'dist');
    const outputPath = join(outputDir, 'runtime-styles.js');

    // Ensure output directory exists
    if (!existsSync(outputDir)) {
        mkdirSync(outputDir, { recursive: true });
    }

    try {
        // Compile SCSS to CSS
        console.log('  Compiling SCSS...');
        const result = sass.compile(scssPath, {
            style: 'compressed',
            sourceMap: false,
        });

        // Extract base styles (non-theme specific)
        const baseStyles = result.css
            .replace(/\[data-whicker-theme="[^"]+"\][^{]+{[^}]+}/g, '')
            .replace(/:host\([^)]+\)[^{]+{[^}]+}/g, '')
            .trim();

        // Extract theme-specific styles
        const themes = {};
        const themeRegex = /\[data-whicker-theme="([^"]+)"\]([^{]+){([^}]+)}/g;
        let themeMatch;

        while ((themeMatch = themeRegex.exec(result.css)) !== null) {
            const [, themeName, , rules] = themeMatch;
            if (!themes[themeName]) {
                themes[themeName] = {};
            }

            // Parse rules into theme config
            const ruleRegex = /([^:]+):\s*([^;]+);/g;
            let ruleMatch;

            while ((ruleMatch = ruleRegex.exec(rules)) !== null) {
                const [, prop, value] = ruleMatch;
                const trimmedProp = prop.trim();
                const trimmedValue = value.trim();

                if (trimmedProp.startsWith('--wh-')) {
                    const key = trimmedProp.substring(5); // Remove --wh- prefix
                    themes[themeName][key] = trimmedValue;
                }
            }
        }

        // Generate the module
        const moduleContent = `/**
 * Runtime styles for Whicker color picker
 * Auto-generated from SCSS - do not edit directly
 * Generated: ${new Date().toISOString()}
 */

// Base styles (non-theme specific)
export const baseStyles = \`${baseStyles}\`;

// Core styles that should always be injected
export const coreStyles = \`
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

.whicker-controls {
  display: flex;
  flex-direction: column;
  gap: var(--wh-spacing, 12px);
}

.whicker-controls-group {
  display: flex;
  gap: var(--wh-spacing, 12px);
  align-items: stretch;
}

.whicker-wheel-control {
  position: relative;
  width: var(--wh-wheel-size, 240px);
  height: var(--wh-wheel-size, 240px);
}

.whicker-brightness-control {
  position: relative;
  width: calc(var(--wh-wheel-size, 240px) * 0.074);
  height: var(--wh-wheel-size, 240px);
}

.whicker-input-controls {
  display: flex;
  gap: calc(var(--wh-spacing, 12px) / 2);
  align-items: center;
}

/* Accessibility */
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

/* Focus styles */
*:focus-visible {
  outline: 2px solid var(--wh-focus-ring, #0066ff);
  outline-offset: 2px;
}

/* Disabled state */
.whicker-container[aria-disabled="true"] {
  opacity: 0.6;
  pointer-events: none;
}
\`;

// Helper to inject styles into a target (document or shadow root)
export function injectStyles(target, styles) {
  const id = 'whicker-runtime-styles';

  if (target instanceof ShadowRoot) {
    // For shadow DOM
    let styleEl = target.querySelector(\`style[data-id="\${id}"]\`);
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

// Legacy support - will be removed in v2.0
export const whickerStyles = baseStyles + coreStyles;
`;

        // Write the module
        writeFileSync(outputPath, moduleContent);
        console.log(`  ✓ Generated ${outputPath}`);

        // Also generate a CSS file for direct inclusion
        const cssPath = join(outputDir, 'whicker.css');
        writeFileSync(cssPath, result.css);
        console.log(`  ✓ Generated ${cssPath}`);

        // Generate minified version
        const minCssPath = join(outputDir, 'whicker.min.css');
        const minResult = sass.compile(scssPath, {
            style: 'compressed',
            sourceMap: false,
        });
        writeFileSync(minCssPath, minResult.css);
        console.log(`  ✓ Generated ${minCssPath}`);
    } catch (error) {
        console.error('❌ Error generating runtime themes:', error);
        process.exit(1);
    }
}

// Run if called directly
if (import.meta.url === `file://${__filename}`) {
    generateRuntimeThemes();
}
