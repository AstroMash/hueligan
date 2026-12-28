import { resolve } from 'node:path';
import { defineConfig } from 'vite';

const source = (path) => resolve(import.meta.dirname, '..', path);

// Uses the packages' source, so there's nothing to build first
export default defineConfig({
    resolve: {
        alias: {
            '@hueligan/huetils': source('huetils/src'),
            'hueligan/element': source('hueligan/src/element.js'),
            hueligan: source('hueligan/src/index.js'),
            blendalism: source('blendalism/src/index.js'),
        },
    },
    build: {
        target: 'es2022',
        rollupOptions: { input: ['./index.html', './blendalism/index.html'] },
    },
    css: { postcss: {} },
});
