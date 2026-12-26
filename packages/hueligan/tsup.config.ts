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
        'adapters/angular': 'src/adapters/angular.ts',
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

    // Source maps for debugging
    sourcemap: true,

    // Clean output directory before building, but keep the stylesheets build:styles just made
    clean: ['!*.css'],

    // Minification settings
    minify: process.env.NODE_ENV === 'production',

    // Keep function names for better debugging
    keepNames: true,

    // Tree-shaking
    treeshake: true,

    // External dependencies - exclude scripts and node modules
    external: ['react', 'vue', '@angular/core', /^node:/, /scripts\//],

    // Don't bundle node_modules
    noExternal: [],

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
 * Whicker Color Picker v${process.env.npm_package_version || '1.0.0'}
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
});
