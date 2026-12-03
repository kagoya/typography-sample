import { defineConfig } from 'vite';
import { writeFileSync } from 'node:fs';
import editor from '@animatorkit/editor/vite';

export default defineConfig({
  base: '/typography-sample/',
  resolve: { dedupe: ['animejs', 'tweaks', 'three'] },
  build: { outDir: 'docs' },
  plugins: [editor({ docked: true }), {
    name: 'github-pages-static',
    apply: 'build',
    closeBundle() { writeFileSync(new URL('./docs/.nojekyll', import.meta.url), ''); },
  }],
});
