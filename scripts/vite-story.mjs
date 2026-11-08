import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vite';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/**
 * Marks the page's module script as render-blocking.
 *
 * Both the gallery and the stories build their content in JavaScript after
 * fetching data. Without this the browser paints an empty page first, so a
 * cross-page view transition would have nothing to morph into (the cover
 * illustration). Blocking the first paint until the script has run (the previous
 * page stays visible meanwhile) lets the new page's content be captured.
 *
 * Done here because Vite drops a `blocking` attribute written in index.html.
 */
export function renderBlockingEntry() {
  return {
    name: 'story-engine:render-blocking-entry',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        return html.replace(
          /<script type="module"(?![^>]*\bblocking=)([^>]*)>/g,
          (match, rest) =>
            rest.includes('/@vite/')
              ? match
              : `<script type="module" blocking="render"${rest}>`,
        );
      },
    },
  };
}

export function storyAppConfig(options = {}) {
  const appDir = path.basename(process.cwd());
  const base = options.base ?? `/${appDir}/`;

  return defineConfig({
    base,
    plugins: [renderBlockingEntry(), ...(options.plugins ?? [])],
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
