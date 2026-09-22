import { createReadStream, existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { storyAppConfig } from '../../scripts/vite-story.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const appsRoot = path.join(repoRoot, 'apps');

function storyIds() {
  if (!existsSync(appsRoot)) {
    return [];
  }
  return readdirSync(appsRoot, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isDirectory() &&
        existsSync(path.join(appsRoot, entry.name, 'src', 'book.ts')),
    )
    .map((entry) => entry.name);
}

function contentType(file) {
  if (file.endsWith('.png')) {
    return 'image/png';
  }
  if (file.endsWith('.jpg') || file.endsWith('.jpeg')) {
    return 'image/jpeg';
  }
  if (file.endsWith('.webp')) {
    return 'image/webp';
  }
  if (file.endsWith('.gif')) {
    return 'image/gif';
  }
  if (file.endsWith('.json')) {
    return 'application/json';
  }
  if (file.endsWith('.mp3')) {
    return 'audio/mpeg';
  }
  return 'application/octet-stream';
}

function serveStoryPublic() {
  const ids = storyIds();
  return {
    name: 'serve-story-public',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const url = request.url?.split('?')[0] ?? '';
        for (const id of ids) {
          const prefix = `/${id}/`;
          if (!url.startsWith(prefix)) {
            continue;
          }
          const relative = decodeURIComponent(url.slice(prefix.length));
          if (!relative || relative.includes('\0')) {
            continue;
          }
          const publicDir = path.resolve(appsRoot, id, 'public');
          const file = path.resolve(publicDir, relative);
          if (file !== publicDir && !file.startsWith(`${publicDir}${path.sep}`)) {
            continue;
          }
          if (!existsSync(file) || !statSync(file).isFile()) {
            continue;
          }
          response.setHeader('Content-Type', contentType(file));
          createReadStream(file).pipe(response);
          return;
        }
        next();
      });
    },
  };
}

export default storyAppConfig({
  base: '/',
  plugins: [serveStoryPublic()],
});
