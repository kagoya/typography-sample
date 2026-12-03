import { defineConfig } from 'vite';
import { writeFileSync } from 'node:fs';

export default defineConfig({
  base: '/typography-sample/',
  build: { outDir: 'docs' },
  plugins: [{
    name: 'github-pages-static',
    closeBundle() { writeFileSync(new URL('./docs/.nojekyll', import.meta.url), ''); },
  }],
});
