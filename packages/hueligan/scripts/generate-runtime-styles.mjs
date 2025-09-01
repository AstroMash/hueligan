#!/usr/bin/env node
/* eslint-disable no-console */

/**
 * Script to generate runtime styles from SCSS files
 * This compiles SCSS and injects it into runtime-styles.js
 */

import { writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import * as sass from 'sass';

const __filename = fileURLToPath(import.meta.url);

/**
 * Generate the runtime styles module with embedded CSS
 */
export async function generateRuntimeStyles() {
    console.log('🎨 Generating runtime styles...');

    const scssPath = join(process.cwd(), 'src', 'scss', 'whicker.scss');
    const outputDir = join(process.cwd(), 'dist');
    const runtimeStylesPath = join(process.cwd(), 'src', 'themes', 'runtime-styles.js');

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

        // Generate CSS files for distribution
        const cssPath = join(outputDir, 'whicker.css');
        const uncompressed = sass.compile(scssPath, {
            style: 'expanded',
            sourceMap: false,
        });
        writeFileSync(cssPath, uncompressed.css);
        console.log(`  ✓ Generated ${cssPath}`);

        // Generate minified version
        const minCssPath = join(outputDir, 'whicker.min.css');
        writeFileSync(minCssPath, result.css);
        console.log(`  ✓ Generated ${minCssPath}`);

        // Update runtime-styles.js with the compiled CSS
        const runtimeStylesContent = `/**
 * Runtime styles for Whicker color picker
 * Auto-generated from SCSS - do not edit directly
 * Generated: ${new Date().toISOString()}
 */

/**
 * Inject styles into a target (document or shadow root)
 */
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

// Compiled CSS for Web Component usage
export const whickerStyles = \`${result.css}\`;

// Legacy exports for backward compatibility
export const baseStyles = '';
`;

        // Write the updated runtime-styles.js
        writeFileSync(runtimeStylesPath, runtimeStylesContent);
        console.log(`  ✓ Updated ${runtimeStylesPath}`);
    } catch (error) {
        console.error('❌ Error generating runtime styles:', error);
        process.exit(1);
    }
}

// Run if called directly
if (import.meta.url === `file://${__filename}`) {
    generateRuntimeStyles();
}
