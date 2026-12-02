import { defineConfig } from 'vite';
import { resolve } from 'path';

const site = resolve(__dirname, 'site');

// `vite build` -> library in dist/. `vite build --mode site` / `vite` -> website from site/.
export default defineConfig(({ command, mode }) => {
  if (mode === 'site' || command === 'serve') {
    return {
      root: site,
      base: './',
      build: {
        outDir: resolve(__dirname, 'dist-site'),
        emptyOutDir: true,
        rollupOptions: {
          input: {
            index: resolve(site, 'index.html'),
            examples: resolve(site, 'examples.html'),
            api: resolve(site, 'api.html'),
          },
        },
      },
    };
  }
  return {
    publicDir: false,
    build: {
      lib: {
        entry: resolve(__dirname, 'src/ColorLetters.js'),
        name: 'ColorLetters',
        formats: ['es', 'umd'],
        fileName: (format) => `color-letters.${format === 'umd' ? 'umd.cjs' : 'es.js'}`,
      },
      rollupOptions: {
        external: ['splitting'],
        output: { globals: { splitting: 'Splitting' } },
      },
    },
  };
});
