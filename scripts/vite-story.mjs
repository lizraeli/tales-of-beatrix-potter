import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vite';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function storyAppConfig(options = {}) {
  const appDir = path.basename(process.cwd());
  const base = options.base ?? `/${appDir}/`;

  return defineConfig({
    base,
    plugins: options.plugins,
    server: {
      port: 5173,
      open: base,
      fs: {
        allow: [repoRoot],
      },
    },
    resolve: {
      alias: {
        '@story-engine/browser-engine/styles.css': path.join(
          repoRoot,
          'packages/browser-engine/src/styles.css',
        ),
        '@story-engine/browser-engine': path.join(
          repoRoot,
          'packages/browser-engine/src/index.ts',
        ),
        '@story-engine/book-schema': path.join(
          repoRoot,
          'packages/book-schema/src/index.ts',
        ),
      },
    },
    optimizeDeps: {
      exclude: [
        '@story-engine/browser-engine',
        '@story-engine/book-schema',
      ],
    },
  });
}
