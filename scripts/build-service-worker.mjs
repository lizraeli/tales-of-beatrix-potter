import path from 'node:path';

import { generateSW } from 'workbox-build';

/**
 * Generates `sw.js` at the root of the assembled site.
 *
 * Precached at install: the gallery shell, the about page, its icons and
 * manifest, and the cover image of every story. Everything else is cached as it
 * is used, so a story's files are downloaded the first time that story is
 * opened. Audio has no rule and always comes from the network.
 */
export async function buildServiceWorker({ siteRoot, catalog }) {
  const coverPaths = catalog.stories
    .map((story) => story.cover?.src)
    .filter(Boolean)
    .map((src) => src.replace(/^\//, ''));

  const { count, size, warnings } = await generateSW({
    swDest: path.join(siteRoot, 'sw.js'),
    globDirectory: siteRoot,
    globPatterns: [
      'index.html',
      'about/index.html',
      'beatrix-potter.jpg',
      'library.json',
      'manifest.webmanifest',
      'icons/*.png',
      'fonts/fonts.css',
      'fonts/**/*.woff2',
      'assets/**/*.{js,css}',
      ...coverPaths,
    ],
    inlineWorkboxRuntime: true,
    cleanupOutdatedCaches: true,
    clientsClaim: true,
    skipWaiting: true,
    sourcemap: false,
    // urlPattern functions are stringified into sw.js, so they must be
    // self-contained: no references to module-level variables or imports.
    runtimeCaching: [
      {
        // Story pages: fresh when online, cached copy when offline.
        urlPattern: ({ request, url }) =>
          request.mode === 'navigate' && url.pathname !== '/',
        handler: 'NetworkFirst',
        options: {
          cacheName: 'story-pages',
          networkTimeoutSeconds: 3,
        },
      },
      {
        // Hashed JS and CSS never change for a given URL.
        urlPattern: ({ url }) => /\/assets\/.+\.(?:js|css)$/.test(url.pathname),
        handler: 'CacheFirst',
        options: {
          cacheName: 'story-assets',
          expiration: { maxEntries: 60 },
        },
      },
      {
        // Prepared book data: fresh when online, cached copy when offline.
        urlPattern: ({ url }) => url.pathname.endsWith('/generated/book.json'),
        handler: 'NetworkFirst',
        options: {
          cacheName: 'story-books',
          networkTimeoutSeconds: 3,
        },
      },
      {
        // Illustrations keep their file names, so refresh them in the background.
        urlPattern: ({ url }) => /\.(?:png|jpe?g|gif|webp|svg)$/i.test(url.pathname),
        handler: 'StaleWhileRevalidate',
        options: {
          cacheName: 'story-images',
          expiration: { maxEntries: 200 },
        },
      },
    ],
  });

  for (const warning of warnings) {
    process.stderr.write(`service worker: ${warning}\n`);
  }

  return { count, size };
}
