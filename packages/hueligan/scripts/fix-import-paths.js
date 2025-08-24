#!/usr/bin/env node
/* eslint-disable no-console */

/**
 * Script to fix import paths after monorepo migration
 * Converts old monorepo paths to new single-package structure
 */

import { readFileSync, writeFileSync, readdirSync, statSync } from 'fs';
import { join, relative } from 'path';

const ROOT_DIR = process.cwd();
const SRC_DIR = join(ROOT_DIR, 'src');
const DEMO_DIR = join(ROOT_DIR, 'demo');

/**
 * Patterns to replace
 */
const REPLACEMENTS = [
    // Old monorepo paths to new relative paths
    {
        pattern: /from ['"]\.\.\/packages\/whicker\/src\/([^'"]+)['"]/g,
        replacement: (match, path) => {
            // Remove .js extension if present for cleaner imports
            const cleanPath = path.replace(/\.js$/, '');
            return `from './${cleanPath}'`;
        },
    },
    {
        pattern: /from ['"]\.\.\/\.\.\/packages\/whicker\/src\/([^'"]+)['"]/g,
        replacement: (match, path) => {
            const cleanPath = path.replace(/\.js$/, '');
            return `from '../${cleanPath}'`;
        },
    },
    {
        pattern: /from ['"]\.\.\/\.\.\/\.\.\/packages\/whicker\/src\/([^'"]+)['"]/g,
        replacement: (match, path) => {
            const cleanPath = path.replace(/\.js$/, '');
            return `from '../../${cleanPath}'`;
        },
    },
    {
        pattern: /from ['"]\.\.\/\.\.\/\.\.\/\.\.\/packages\/whicker\/src\/([^'"]+)['"]/g,
        replacement: (match, path) => {
            const cleanPath = path.replace(/\.js$/, '');
            return `from '../../../${cleanPath}'`;
        },
    },
    // Import statements
    {
        pattern: /import\s+(.+)\s+from\s+['"]\.\.\/packages\/whicker\/src\/([^'"]+)['"]/g,
        replacement: "import $1 from './$2'",
    },
    // Require statements (if any)
    {
        pattern: /require\(['"]\.\.\/packages\/whicker\/src\/([^'"]+)['"]\)/g,
        replacement: "require('./$1')",
    },
    // Dynamic imports
    {
        pattern: /import\(['"]\.\.\/packages\/whicker\/src\/([^'"]+)['"]\)/g,
        replacement: "import('./$1')",
    },
];

/**
 * Fix imports in a file
 */
function fixImportsInFile(filePath) {
    try {
        let content = readFileSync(filePath, 'utf8');
        let modified = false;

        // Apply all replacement patterns
        REPLACEMENTS.forEach(({ pattern, replacement }) => {
            const newContent = content.replace(pattern, replacement);
            if (newContent !== content) {
                modified = true;
                content = newContent;
            }
        });

        // Additional specific fixes for src files
        if (filePath.includes('/src/')) {
            // Fix relative imports within src
            content = content.replace(/from ['"]\.\.\/packages\/whicker\/src\//g, "from './");
            content = content.replace(
                /from ['"]\.\.\/\.\.\/packages\/whicker\/src\//g,
                "from '../"
            );
            content = content.replace(
                /from ['"]\.\.\/\.\.\/\.\.\/packages\/whicker\/src\//g,
                "from '../../"
            );

            // Fix utils imports
            content = content.replace(
                /from ['"]\.\.\/packages\/whicker\/src\/utils\//g,
                "from './utils/"
            );

            // Add .js extensions where missing (for ESM compatibility)
            content = content.replace(
                /from ['"]\.\/([^'"]+)(?<!\.js|\.jsx|\.mjs)['"]/g,
                "from './$1.js'"
            );
            content = content.replace(
                /from ['"]\.\.\/([^'"]+)(?<!\.js|\.jsx|\.mjs)['"]/g,
                "from '../$1.js'"
            );
        }

        // Fix demo imports
        if (filePath.includes('/demo/')) {
            content = content.replace(
                /from ['"]\.\.\/\.\.\/\.\.\/\.\.\/packages\/whicker\/src\//g,
                "from '../../src/"
            );
            content = content.replace(
                /from ['"]\.\.\/\.\.\/\.\.\/packages\/whicker\/src\//g,
                "from '../src/"
            );
            content = content.replace(/from ['"]whicker['"]/g, "from '../src/index.js'");
        }

        if (modified) {
            writeFileSync(filePath, content);
            console.log(`✓ Fixed imports in: ${relative(ROOT_DIR, filePath)}`);
            return true;
        }
        return false;
    } catch (error) {
        console.error(`Error processing ${filePath}:`, error.message);
        return false;
    }
}

/**
 * Recursively find all JS/JSX files
 */
function findJSFiles(dir, files = []) {
    const items = readdirSync(dir);

    for (const item of items) {
        const fullPath = join(dir, item);

        // Skip node_modules and dist
        if (item === 'node_modules' || item === 'dist' || item === '.git') {
            continue;
        }

        const stat = statSync(fullPath);

        if (stat.isDirectory()) {
            findJSFiles(fullPath, files);
        } else if (/\.(js|jsx|mjs)$/.test(item)) {
            files.push(fullPath);
        }
    }

    return files;
}

/**
 * Main execution
 */
function main() {
    console.log('🔧 Fixing import paths after monorepo migration...\n');

    // Find all JavaScript files in src and demo
    const srcFiles = findJSFiles(SRC_DIR);
    const demoFiles = findJSFiles(DEMO_DIR);
    const allFiles = [...srcFiles, ...demoFiles];

    console.log(`Found ${allFiles.length} JavaScript files to check\n`);

    let fixedCount = 0;

    for (const file of allFiles) {
        if (fixImportsInFile(file)) {
            fixedCount++;
        }
    }

    console.log(`\n✅ Fixed imports in ${fixedCount} files`);

    // Print specific instructions for manual verification
    console.log('\n📋 Manual verification needed for:');
    console.log('  1. Check that all imports resolve correctly');
    console.log('  2. Ensure .js extensions are added where needed for ESM');
    console.log('  3. Verify that relative paths are correct');
    console.log('\n💡 Run "npm run build" to verify all imports are working');
}

// Run the script
main();
