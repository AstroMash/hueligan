import { readFile, writeFile } from 'node:fs/promises';
import { defineConfig } from 'tsup';

export default defineConfig({
    // Entry points for the library
    entry: {
        index: 'src/index.js',
        element: 'src/element.js',
        core: 'src/core.js',
        factory: 'src/factory.js',
        square: 'src/areas/square.js',
        'adapters/react': 'src/adapters/react.jsx',
        'adapters/vue': 'src/adapters/vue.js',
    },

    // Output formats: ESM and CJS
    format: ['esm', 'cjs'],

    // Output directory
    outDir: 'dist',

    // CJS Interop - helps with default/named export mixing
    cjsInterop: true,

    // Generate TypeScript declarations from JSDoc
    dts: {
        resolve: true,
        compilerOptions: {
            allowJs: true,
            checkJs: true,
            declaration: true,
            emitDeclarationOnly: false,
            esModuleInterop: true,
            jsx: 'react',
            lib: ['ES2022', 'DOM'],
            module: 'ESNext',
            moduleResolution: 'node',
            skipLibCheck: true,
            strict: false,
            target: 'ES2022',
        },
    },

    // The code isn't minified, so people can read it as it is
    sourcemap: false,

    // Clean output directory before building
    clean: true,

    // Minification settings
    minify: process.env.NODE_ENV === 'production',

    // Keep function names for better debugging
    keepNames: true,

    // Tree-shaking
    treeshake: true,

    // External dependencies - exclude scripts and node modules
    external: ['react', 'vue', '@angular/core', /^node:/, /scripts\//],

    // huetils isn't on npm, so its code goes in here
    noExternal: ['@huetopia/huetils'],

    // Target environment
    target: 'es2022',

    // Platform
    platform: 'browser',

    // Splitting - we want separate chunks for better tree-shaking
    splitting: true,

    // Don't inject styles - handle at runtime
    injectStyle: false,

    // Output extension based on format
    outExtension({ format }) {
        return {
            js: `.${format === 'cjs' ? 'cjs' : 'mjs'}`,
        };
    },

    // ESBuild options
    esbuildOptions(options) {
        // Preserve JSDoc comments for better DX
        options.legalComments = 'inline';

        // Banner for license info
        options.banner = {
            js: `/**
 * Hueligan Color Picker v${process.env.npm_package_version || '1.0.0'}
 * (c) ${new Date().getFullYear()} Matt Shultz
 * Released under the MIT License.
 */`,
        };
    },

    // Define global constants
    define: {
        __DEV__: process.env.NODE_ENV !== 'production' ? 'true' : 'false',
        __VERSION__: JSON.stringify(process.env.npm_package_version || '1.0.0'),
    },

    // Don't watch in production
    watch: process.env.NODE_ENV === 'development' ? ['src/**/*'] : false,

    // Bundle size analysis
    metafile: process.env.ANALYZE === 'true',

    // Skip node_modules bundling
    skipNodeModulesBundle: true,

    // Next.js needs this at the top of a component that runs in the browser, and
    // the bundler takes it out if it's in the source
    async onSuccess() {
        for (const file of ['dist/adapters/react.mjs', 'dist/adapters/react.cjs']) {
            await writeFile(file, `'use client';\n${await readFile(file, 'utf8')}`);
        }
    },
});
