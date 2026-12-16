import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Builds src/index.html into ONE self-contained file: dist/index.html.
// `npm run engine` copies it to engine/template.html, which tools/build.py fills with guide data.
export default defineConfig({
  root: 'src',
  base: './',
  plugins: [viteSingleFile({ removeViteModuleLoader: true })],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    target: 'es2022',
    minify: true,         // readable source lives in src/
    cssMinify: false,
    modulePreload: false,
    reportCompressedSize: false,
  },
});
