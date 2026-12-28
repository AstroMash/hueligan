import { defineConfig } from 'tsup';

// With Hueligan inside, for a page that has no build step
export default defineConfig({
    entry: { browser: 'src/index.js' },
    format: ['esm'],
    target: 'es2022',
    platform: 'browser',
    outExtension: () => ({ js: '.mjs' }),
    noExternal: [/.*/],
    splitting: false,
    minify: true,
});
