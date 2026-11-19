import { createReadStream, existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { storyAppConfig } from '../../scripts/vite-story.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const appsRoot = path.join(repoRoot, 'apps');

const CONTENT_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.gif': 'image/gif',
  '.html': 'text/html; charset=utf-8',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.mp3': 'audio/mpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

function storyIds() {
  if (!existsSync(appsRoot)) {
    return [];
  }
  return readdirSync(appsRoot, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isDirectory() &&
        !entry.name.startsWith('.') &&
        existsSync(path.join(appsRoot, entry.name, 'src', 'book.ts')),
    )
    .map((entry) => entry.name)
    .sort();
}

function contentType(file) {
  return CONTENT_TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream';
}

function storyIdFromPath(ids, pathname) {
  let match = null;
  for (const id of ids) {
    if (pathname === `/${id}` || pathname.startsWith(`/${id}/`)) {
      if (!match || id.length > match.length) {
        match = id;
      }
    }
  }
  return match;
}

function fileInside(root, relative) {
  const file = path.resolve(root, relative);
  if (file !== root && !file.startsWith(`${root}${path.sep}`)) {
    return null;
  }
  return file;
}

function serveFile(request, response, file) {
  const total = statSync(file).size;
  response.setHeader('Content-Type', contentType(file));
  response.setHeader('Accept-Ranges', 'bytes');
  response.setHeader('Cache-Control', 'no-cache');

  const rangeHeader = request.headers.range;
  const match = rangeHeader ? /^bytes=(\d*)-(\d*)$/.exec(rangeHeader) : null;
  if (match && (match[1] !== '' || match[2] !== '')) {
    const suffix = match[1] === '';
    const start = suffix ? Math.max(total - Number(match[2]), 0) : Number(match[1]);
    const end = suffix || match[2] === '' ? total - 1 : Number(match[2]);
    const cappedEnd = Math.min(end, total - 1);
    if (
      !Number.isInteger(start) ||
      !Number.isInteger(cappedEnd) ||
      start < 0 ||
      start >= total ||
      cappedEnd < start
    ) {
      response.statusCode = 416;
      response.setHeader('Content-Range', `bytes */${total}`);
      response.end();
      return;
    }
    response.statusCode = 206;
    response.setHeader('Content-Range', `bytes ${start}-${cappedEnd}/${total}`);
    response.setHeader('Content-Length', String(cappedEnd - start + 1));
    if (request.method === 'HEAD') {
      response.end();
      return;
    }
    const stream = createReadStream(file, { start, end: cappedEnd });
    stream.on('error', () => response.destroy());
    response.on('close', () => stream.destroy());
    stream.pipe(response);
    return;
  }

  response.statusCode = 200;
  response.setHeader('Content-Length', String(total));
  if (request.method === 'HEAD') {
    response.end();
    return;
  }
  const stream = createReadStream(file);
  stream.on('error', () => response.destroy());
  response.on('close', () => stream.destroy());
  stream.pipe(response);
}

// Serves each story's production build at /<story-id>/. Missing built files
// fall through so covers can still come from public/ before a story is built.
function serveStoryDist(ids) {
  return {
    name: 'serve-story-dist',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const url = request.url ?? '';
        const queryIndex = url.indexOf('?');
        const pathname = queryIndex === -1 ? url : url.slice(0, queryIndex);
        const search = queryIndex === -1 ? '' : url.slice(queryIndex);

        let decoded;
        try {
          decoded = decodeURIComponent(pathname);
        } catch {
          next();
          return;
        }
        if (decoded.includes('\0')) {
          next();
          return;
        }

        const id = storyIdFromPath(ids, decoded);
        if (!id) {
          next();
          return;
        }

        const distDir = path.resolve(appsRoot, id, 'dist');
        if (!existsSync(distDir) || !statSync(distDir).isDirectory()) {
          next();
          return;
        }

        if (decoded === `/${id}`) {
          response.statusCode = 302;
          response.setHeader('Location', `/${id}/${search}`);
          response.end();
          return;
        }

        const relative = decoded.slice(`/${id}/`.length);
        const rel = relative === '' ? 'index.html' : relative;
        const file = fileInside(distDir, rel);
        if (!file) {
          response.statusCode = 400;
          response.end();
          return;
        }
        if (!existsSync(file) || !statSync(file).isFile()) {
          if (rel === 'index.html') {
            response.statusCode = 404;
            response.end();
            return;
          }
          next();
          return;
        }
        serveFile(request, response, file);
      });
    },
  };
}

function serveStoryPublic(ids) {
  return {
    name: 'serve-story-public',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const url = request.url?.split('?')[0] ?? '';
        let decoded;
        try {
          decoded = decodeURIComponent(url);
        } catch {
          next();
          return;
        }
        if (decoded.includes('\0')) {
          next();
          return;
        }

        for (const id of ids) {
          const prefix = `/${id}/`;
          if (!decoded.startsWith(prefix)) {
            continue;
          }
          const relative = decoded.slice(prefix.length);
          if (!relative) {
            continue;
          }
          const publicDir = path.resolve(appsRoot, id, 'public');
          const file = fileInside(publicDir, relative);
          if (!file || !existsSync(file) || !statSync(file).isFile()) {
            continue;
          }
          serveFile(request, response, file);
          return;
        }
        next();
      });
    },
  };
}

const ids = storyIds();
const galleryRoot = path.dirname(fileURLToPath(import.meta.url));

const config = storyAppConfig({
  base: '/',
  plugins: [serveStoryDist(ids), serveStoryPublic(ids)],
});

config.build = {
  rollupOptions: {
    input: {
      main: path.join(galleryRoot, 'index.html'),
      about: path.join(galleryRoot, 'about', 'index.html'),
    },
  },
};

export default config;
