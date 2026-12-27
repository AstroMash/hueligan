import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            '@huetopia/huetils': resolve(__dirname, '../huetils/src'),
            'hueligan/react': resolve(__dirname, '../hueligan/src/adapters/react.jsx'),
        },
    },
});
