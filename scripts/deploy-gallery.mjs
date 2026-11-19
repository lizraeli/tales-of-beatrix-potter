#!/usr/bin/env node

import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
);
const project = process.env.VERCEL_PROJECT;

if (!project) {
  process.stderr.write('Set VERCEL_PROJECT in .env\n');
  process.exit(1);
}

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

let code = await run(process.execPath, [
  '--import',
  'tsx',
  path.join(repoRoot, 'scripts', 'build-gallery.mjs'),
]);
if (code !== 0) {
  process.exit(code);
}

const args = ['deploy', 'dist', '--yes', '--project', project];
if (process.argv.includes('--prod')) {
  args.push('--prod');
}

code = await run('vercel', args);
process.exit(code);
