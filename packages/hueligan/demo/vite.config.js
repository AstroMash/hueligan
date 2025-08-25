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
                // Use the modern Sass API
                api: 'modern',
                // Optional: add import paths if needed
                importers: [],
            },
        },
    },
});
