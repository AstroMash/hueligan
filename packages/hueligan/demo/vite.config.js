import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
    root: __dirname,
    base: '/whicker/', // For GitHub Pages deployment
    resolve: {
        alias: {
            // Map 'whicker' imports to the source during development
            whicker: resolve(__dirname, '../src/index.js'),
            '@': resolve(__dirname, 'src'),
        },
    },
    build: {
        outDir: 'dist',
        emptyOutDir: true,
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
            },
        },
    },
    server: {
        port: 3000,
        open: true,
        host: true,
    },
    css: {
        preprocessorOptions: {
            scss: {
                // Use @use instead of @import for modern Sass
                // And only add if the file doesn't already have it
                additionalData: (content, filename) => {
                    // Skip adding to files that already have @use statements
                    if (content.includes('@use')) {
                        return content;
                    }
                    // Skip adding to the variables file itself
                    if (filename.includes('variables.scss')) {
                        return content;
                    }
                    // Use @use with namespace for modern Sass
                    return `@use "../src/scss/variables" as vars;\n${content}`;
                },
            },
        },
    },
});
