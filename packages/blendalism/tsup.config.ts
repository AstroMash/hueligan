import { readFile, writeFile } from 'node:fs/promises';
import { defineConfig } from 'tsup';

export default defineConfig({
    entry: {
        index: 'src/index.js',
        react: 'src/adapters/react.js',
        vue: 'src/adapters/vue.js',
    },
    format: ['esm', 'cjs'],
    target: 'es2022',
    platform: 'browser',
    treeshake: true,
    // Shared, so a page that uses two of them has one editor
    splitting: true,
    clean: true,
    outExtension: ({ format }) => ({ js: `.${format === 'cjs' ? 'cjs' : 'mjs'}` }),
    dts: {
        resolve: true,
        compilerOptions: {
            allowJs: true,
            checkJs: false,
            strict: false,
            target: 'ES2022',
        },
    },
    external: ['hueligan', 'react', 'vue'],
    // huetils isn't on npm, so its code goes in here
    noExternal: ['@hueligan/huetils'],

    // Next.js needs this at the top, and the bundler takes it out of the source
    async onSuccess() {
        for (const file of ['dist/react.mjs', 'dist/react.cjs']) {
            await writeFile(file, `'use client';\n${await readFile(file, 'utf8')}`);
        }
    },
});
