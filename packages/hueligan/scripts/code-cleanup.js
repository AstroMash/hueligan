#!/usr/bin/env node
/* eslint-disable no-console */

/**
 * Code cleanup script for Whicker
 * Removes console.log statements from production code and cleans up legacy comments
 */

import { readFileSync, writeFileSync, readdirSync, statSync } from 'fs';
import { join, relative } from 'path';

const ROOT_DIR = process.cwd();
const SRC_DIR = join(ROOT_DIR, 'src');

/**
 * Clean console statements from file
 */
function cleanConsoleStatements(content) {
    // Remove console.log statements (but keep console.warn and console.error for important messages)
    const originalContent = content;

    // Remove debug console.log statements
    content = content.replace(/^\s*console\.log\([^)]*\);\s*\n?/gm, '');

    // Remove inline console.log statements
    content = content.replace(/\s*console\.log\([^)]*\);\s*/g, ' ');

    // Remove the specific shadowRoot console.log mentioned in SOW
    content = content.replace(/console\.log\(['"]shadowRoot['"], this\.shadowRoot\);?\s*\n?/g, '');

    // Clean up any empty lines left behind (more than 2 consecutive empty lines)
    content = content.replace(/\n\s*\n\s*\n/g, '\n\n');

    return { content, modified: content !== originalContent };
}

/**
 * Remove legacy comments
 */
function removeLegacyComments(content) {
    const originalContent = content;

    // Remove comments containing "old library"
    content = content.replace(/\/\*[^*]*\*+(?:[^/*][^*]*\*+)*\/\s*\n?/g, (match) => {
        if (match.toLowerCase().includes('old library')) {
            return '';
        }
        return match;
    });

    content = content.replace(/\/\/.*old library.*\n?/gi, '');

    // Remove obvious/redundant comments
    const redundantPatterns = [
        /\/\/ Create wrapper container\s*\n/gi,
        /\/\/ Initialize.*\s*\n/gi,
        /\/\/ Setup.*\s*\n/gi,
        /\/\/ TODO:.*\s*\n/gi,
    ];

    redundantPatterns.forEach((pattern) => {
        content = content.replace(pattern, '');
    });

    // Remove commented-out code blocks (simple heuristic)
    content = content.replace(/^\s*\/\/\s*[a-zA-Z_$][a-zA-Z0-9_$]*\s*[=({]/gm, '');

    return { content, modified: content !== originalContent };
}

/**
 * Standardize code style
 */
function standardizeCodeStyle(content) {
    const originalContent = content;

    // Convert double quotes to single quotes (except in JSON or specific contexts)
    content = content.replace(/"([^"\\]*(\\.[^"\\]*)*)"/g, (match, inner) => {
        // Skip if it looks like JSON or contains single quotes
        if (inner.includes("'") || match.includes('\\')) {
            return match;
        }
        return `'${inner}'`;
    });

    // Add missing semicolons (basic patterns)
    content = content.replace(
        /^(\s*)((?:const|let|var|return|break|continue)\s+[^;\n]+)$/gm,
        (match, indent, statement) => {
            if (statement.trim().endsWith(';')) return match;
            if (statement.trim().endsWith('{') || statement.trim().endsWith('}')) return match;
            return `${indent}${statement};`;
        }
    );

    return { content, modified: content !== originalContent };
}

/**
 * Process a single file
 */
function processFile(filePath) {
    try {
        let content = readFileSync(filePath, 'utf8');
        let totalModified = false;

        // Apply all cleaning functions
        const cleaners = [cleanConsoleStatements, removeLegacyComments, standardizeCodeStyle];

        for (const cleaner of cleaners) {
            const result = cleaner(content);
            content = result.content;
            if (result.modified) totalModified = true;
        }

        if (totalModified) {
            writeFileSync(filePath, content);
            console.log(`✓ Cleaned: ${relative(ROOT_DIR, filePath)}`);
            return true;
        }

        return false;
    } catch (error) {
        console.error(`Error processing ${filePath}:`, error.message);
        return false;
    }
}

/**
 * Find all JavaScript files in src/
 */
function findJSFiles(dir, files = []) {
    try {
        const items = readdirSync(dir);

        for (const item of items) {
            const fullPath = join(dir, item);

            // Skip node_modules and dist
            if (item === 'node_modules' || item === 'dist' || item === '.git') {
                continue;
            }

            try {
                const stat = statSync(fullPath);

                if (stat.isDirectory()) {
                    findJSFiles(fullPath, files);
                } else if (/\.(js|jsx|ts|mjs)$/.test(item)) {
                    files.push(fullPath);
                }
            } catch (err) {
                // Skip files we can't read
                continue;
            }
        }
    } catch (err) {
        // Skip directories we can't read
    }

    return files;
}

/**
 * Main execution
 */
function main() {
    console.log('🧹 Starting code cleanup for Whicker...\n');

    // Find all production JavaScript files
    const allFiles = findJSFiles(SRC_DIR);

    console.log(`Found ${allFiles.length} source files to clean\n`);

    let cleanedCount = 0;

    for (const file of allFiles) {
        if (processFile(file)) {
            cleanedCount++;
        }
    }

    console.log(`\n✅ Cleanup complete! Modified ${cleanedCount} files`);

    if (cleanedCount > 0) {
        console.log('\n📋 Changes made:');
        console.log('  • Removed console.log statements from production code');
        console.log('  • Cleaned up legacy comments');
        console.log('  • Standardized quote usage');
        console.log('  • Added missing semicolons');
        console.log('\n💡 Run "npm run lint" to verify code style');
        console.log('💡 Run "npm run build" to test the build');
    } else {
        console.log('\n✨ Code is already clean!');
    }
}

// Run the script
main();
