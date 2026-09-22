import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vite';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export default defineConfig({
  root: repoRoot,
  build: {
    outDir: 'dist',
    emptyOutDir: false,
  },
  preview: {
    port: 4173,
  },
});
