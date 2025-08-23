import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    'whicker': 'src/index.js',
    'whicker-element': 'src/element.js'
  },
  format: ['esm', 'cjs', 'iife'],
  outDir: 'dist',
  clean: true,
  dts: true,
  splitting: false,
  sourcemap: true,
  minify: true,
  target: 'es2020',
  globalName: 'Whicker',
  outExtension({ format }) {
    return {
      js: format === 'cjs' ? '.cjs' : format === 'esm' ? '.mjs' : '.js'
    };
  }
});
