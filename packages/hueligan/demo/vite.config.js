import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
    root: __dirname,
    base: '/hueligan/',
    resolve: {
        alias: {
            '@huetopia/huetils': resolve(__dirname, '../../huetils/src'),
            hueligan: resolve(__dirname, '../src/index.js'),
            'hueligan-src': resolve(__dirname, '../src'),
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
