import { defineConfig, type Options } from 'tsup';

const shared: Options = {
    target: 'es2022',
    platform: 'browser',
    treeshake: true,
    splitting: false,
    outExtension: ({ format }) => ({ js: `.${format === 'cjs' ? 'cjs' : 'mjs'}` }),
};

export default defineConfig([
    {
        ...shared,
        entry: ['src/index.js'],
        format: ['esm', 'cjs'],
        dts: {
            resolve: true,
            compilerOptions: { allowJs: true, checkJs: false, strict: false, target: 'ES2022' },
        },
        clean: true,
        external: ['hueligan'],
        // huetils isn't on npm, so its code goes in here
        noExternal: ['@hueligan/huetils'],
    },
    {
        ...shared,
        // With Hueligan inside, for a page that has no build step
        entry: { browser: 'src/index.js' },
        format: ['esm'],
        noExternal: [/.*/],
        minify: true,
    },
]);
