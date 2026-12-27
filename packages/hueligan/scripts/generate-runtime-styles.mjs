#!/usr/bin/env node
/* eslint-disable no-console */

/**
 * Script to generate runtime styles from SCSS files
 * This compiles SCSS and injects it into runtime-styles.js
 */

import { writeFileSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import * as sass from 'sass';

const __filename = fileURLToPath(import.meta.url);

/**
 * Generate the runtime styles module with embedded CSS
 */
export async function generateRuntimeStyles() {
    console.log('🎨 Generating runtime styles...');

    const scssPath = join(process.cwd(), 'src', 'scss', 'hueligan.scss');
    const runtimeStylesPath = join(process.cwd(), 'src', 'themes', 'runtime-styles.js');

    try {
        // Compile SCSS to CSS
        console.log('  Compiling SCSS...');
        const result = sass.compile(scssPath, {
            style: 'compressed',
            sourceMap: false,
        });

        // Update runtime-styles.js with the compiled CSS
        const runtimeStylesContent = `/**
 * Runtime styles for Hueligan color picker
 * Auto-generated from SCSS - do not edit directly
 */

/**
 * Inject styles into a target (document or shadow root)
 */
export function injectStyles(target, styles) {
    const id = 'hueligan-runtime-styles';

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

export const hueliganStyles = \`${result.css}\`;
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
