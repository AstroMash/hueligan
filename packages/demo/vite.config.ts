import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            '@huetopia/huetils': resolve(__dirname, '../huetils/src'),
            '@huetopia/hueligan': resolve(__dirname, '../hueligan/src'),
            '@huetopia/gradiator': resolve(__dirname, '../gradiator/src'),
        },
    },
});
