import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import typescript from '@rollup/plugin-typescript';
import postcss from 'rollup-plugin-postcss';
import { defineConfig } from 'rollup';
import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';

export default defineConfig({
    input: 'src/index.ts',
    output: [
        {
            dir: 'dist',
            format: 'esm',
            sourcemap: true,
            preserveModules: true,
            preserveModulesRoot: 'src',
        },
    ],
    external: [/^react(-dom)?($|\/)/, '@huetopia/huetils'],
    plugins: [
        resolve(),
        commonjs(),
        typescript({
            tsconfig: './tsconfig.json',
            declaration: true,
            declarationDir: './dist/types',
            // Without these it reuses an old cache and can skip files.
            composite: false,
            incremental: false,
        }),
        postcss({
            // The postcss.config.js at the top renames classes, and then the picker can't find them.
            config: false,
            plugins: [
                tailwindcss({
                    // Minimal Tailwind config just for our components
                    content: ['./src/**/*.{ts,tsx}'],
                    theme: {
                        extend: {
                            colors: {
                                primary: '#014957',
                                secondary: '#bbbfc5',
                                border: '#dfe1e6',
                            },
                        },
                    },
                    // No need to safelist since this is build-time only
                }),
                autoprefixer(),
            ],
            extract: 'hueligan.css', // Extract to a single CSS file
            modules: false, // We'll use our own scoping
            minimize: true,
            inject: false, // We'll handle injection ourselves
        }),
    ],
});
