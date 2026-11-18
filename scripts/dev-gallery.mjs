#!/usr/bin/env node

// Builds each story once, then starts the gallery dev server.
// The gallery reloads on its own changes. Story pages are the builds written
// to apps/<story-id>/dist and do not reload.

import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { listStories } from './catalog.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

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

const stories = listStories();
process.stdout.write(
  `Building ${stories.length} ${stories.length === 1 ? 'story' : 'stories'} for the gallery dev server\n`,
);

for (const storyId of stories) {
  const code = await run('npm', [
    'run',
    'build',
    '--workspace',
    `@story-engine/${storyId}`,
  ]);
  if (code !== 0) {
    process.exit(code);
  }
}

process.stdout.write(
  'Starting the gallery dev server. Story pages stay as built; the gallery reloads on change.\n',
);

const code = await run('npm', [
  'run',
  'dev',
  '--workspace',
  '@story-engine/gallery',
]);
process.exit(code);
