#!/usr/bin/env node

import { spawn } from 'node:child_process';
import { cp, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { listStories, writeLibraryCatalog } from './catalog.mjs';
import { buildServiceWorker } from './build-service-worker.mjs';

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
);
const siteRoot = path.join(repoRoot, 'dist');

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: repoRoot,
      stdio: 'inherit',
      env: process.env,
    });
    child.on('error', reject);
    child.on('exit', (code, signal) => {
      if (signal) {
        reject(new Error(`${command} exited via ${signal}`));
        return;
      }
      resolve(code ?? 1);
    });
  });
}

let code = await run('npm', [
  'run',
  'build',
  '--workspace',
  '@story-engine/book-schema',
]);
if (code !== 0) {
  process.exit(code);
}

const { outPath, catalog } = await writeLibraryCatalog();
process.stdout.write(
  `Catalog: ${catalog.stories.length} stories → ${path.relative(repoRoot, outPath)}\n`,
);

code = await run('npm', [
  'run',
  'build',
  '--workspace',
  '@story-engine/gallery',
]);
if (code !== 0) {
  process.exit(code);
}

for (const storyId of listStories()) {
  code = await run('npm', [
    'run',
    'build',
    '--workspace',
    `@story-engine/${storyId}`,
  ]);
  if (code !== 0) {
    process.exit(code);
  }
}

await rm(siteRoot, { recursive: true, force: true });
await mkdir(siteRoot, { recursive: true });
await cp(path.join(repoRoot, 'apps', 'gallery', 'dist'), siteRoot, {
  recursive: true,
});

for (const storyId of listStories()) {
  await cp(
    path.join(repoRoot, 'apps', storyId, 'dist'),
    path.join(siteRoot, storyId),
    { recursive: true },
  );
}

const { count, size } = await buildServiceWorker({ siteRoot, catalog });
process.stdout.write(
  `Service worker: precaching ${count} files (${(size / 1024).toFixed(0)} KiB)\n`,
);

process.stdout.write(`Gallery created in ${siteRoot}\n`);
