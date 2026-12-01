import {defineConfig} from 'vite';

export default defineConfig({
  // The server serves this library below /openworld, including all worker bundles.
  base: '/openworld/',
  publicDir: false,
  build: {
    target: 'es2022',
    outDir: 'public/openworld',
    emptyOutDir: true,
    lib: {
      entry: {mapdev:'src/openworld/mapdev.ts',openworld:'src/openworld/main.ts',scenes:'src/openworld/scene-review.ts'},
      formats: ['es'],
      fileName: (_format,entryName) => entryName+'.js'
    },
    chunkSizeWarningLimit: 2000
  }
});
