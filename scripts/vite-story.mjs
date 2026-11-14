import { createReadStream, existsSync, statSync } from 'node:fs';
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

const FONTS_URL_PREFIX = '/fonts/';
const FONTS_DIR = path.join(repoRoot, 'apps', 'gallery', 'public', 'fonts');
const PRELOADED_FONTS = [
  `${FONTS_URL_PREFIX}goudy-bookletter-1911/static/goudy-bookletter-1911-latin-400-normal.woff2`,
  `${FONTS_URL_PREFIX}literata/variable/literata-latin-opsz-normal.woff2`,
];

const FONT_CONTENT_TYPES = {
  '.css': 'text/css',
  '.woff2': 'font/woff2',
};

/**
 * Shares one copy of the site's fonts with every app.
 *
 * The files live in `apps/gallery/public/fonts` and are served from the site
 * root, so the gallery and all stories use the same URL (one download, one cache
 * entry). This plugin
 *  - links `/fonts/fonts.css` and preloads the regular fonts in every page's head, so
 *    new stories get the font without editing their index.html (tags added here
 *    are not rewritten with the story's base path), and
 *  - serves `/fonts/` from the gallery's public folder in dev, where each story
 *    runs under its own `/<story-id>/` base and has no such folder.
 */
export function sharedFonts() {
  return {
    name: 'story-engine:shared-fonts',
    transformIndexHtml() {
      return [
        {
          tag: 'link',
          attrs: { rel: 'stylesheet', href: `${FONTS_URL_PREFIX}fonts.css` },
          injectTo: 'head-prepend',
        },
        ...PRELOADED_FONTS.map((href) => ({
          tag: 'link',
          attrs: {
            rel: 'preload',
            as: 'font',
            type: 'font/woff2',
            href,
            crossorigin: true,
          },
          injectTo: 'head-prepend',
        })),
      ];
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const url = request.url?.split('?')[0] ?? '';
        if (!url.startsWith(FONTS_URL_PREFIX)) {
          next();
          return;
        }
        const relative = decodeURIComponent(url.slice(FONTS_URL_PREFIX.length));
        const file = path.resolve(FONTS_DIR, relative);
        const type = FONT_CONTENT_TYPES[path.extname(file)];
        if (
          !relative ||
          !type ||
          relative.includes('\0') ||
          !file.startsWith(`${FONTS_DIR}${path.sep}`) ||
          !existsSync(file) ||
          !statSync(file).isFile()
        ) {
          next();
          return;
        }
        response.setHeader('Content-Type', type);
        createReadStream(file).pipe(response);
      });
    },
  };
}

export function storyAppConfig(options = {}) {
  const appDir = path.basename(process.cwd());
  const base = options.base ?? `/${appDir}/`;

  return defineConfig({
    base,
    plugins: [
      renderBlockingEntry(),
      sharedFonts(),
      ...(options.plugins ?? []),
    ],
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
