#!/usr/bin/env node

import { spawn } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const COMMANDS = [
  'dev',
  'compile',
  'align',
  'prepare-book',
  'transparent-images',
  'validate-audio',
];

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appsRoot = path.join(repoRoot, 'apps');

function listStories() {
  if (!existsSync(appsRoot)) {
    return [];
  }

  return readdirSync(appsRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .filter((name) =>
      existsSync(path.join(appsRoot, name, 'src', 'book.ts')),
    )
    .sort();
}

function usage(message) {
  const stories = listStories();
  const storyList =
    stories.length > 0
      ? stories.map((name) => `  ${name}`).join('\n')
      : '  (none found under apps/*/src/book.ts)';

  const text = [
    message,
    '',
    'Usage: npm run <command> -- <story> [args...]',
    '',
    `Commands: ${COMMANDS.join(', ')}`,
    '',
    'Stories:',
    storyList,
    '',
    'Example: npm run dev -- peter-rabbit',
  ]
    .filter((line) => line !== undefined)
    .join('\n');

  process.stderr.write(`${text}\n`);
}

function storyPaths(story) {
  const root = path.join(appsRoot, story);
  return {
    root,
    book: path.join(root, 'src', 'book.ts'),
    public: path.join(root, 'public'),
    recordings: path.join(root, 'public', 'generated', 'recordings.json'),
    source: path.join(root, 'public', 'generated', 'book.source.json'),
    prepared: path.join(root, 'public', 'generated', 'book.json'),
  };
}

function alignerPython() {
  const unix = path.join(
    repoRoot,
    'tools',
    'audio-aligner',
    '.venv',
    'bin',
    'python',
  );
  const windows = path.join(
    repoRoot,
    'tools',
    'audio-aligner',
    '.venv',
    'Scripts',
    'python.exe',
  );
  if (existsSync(unix)) {
    return unix;
  }
  if (existsSync(windows)) {
    return windows;
  }
  return null;
}

function run(command, args, cwd = repoRoot) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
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

async function compileStory(paths) {
  return run(process.execPath, [
    '--import',
    'tsx',
    path.join(repoRoot, 'packages', 'book-schema', 'src', 'cli.ts'),
    'compile',
    paths.book,
    '--out',
    paths.source,
    '--recordings',
    paths.recordings,
    '--public',
    paths.public,
  ]);
}

async function runAligner(subcommand, paths, extraArgs) {
  const python = alignerPython();
  if (!python) {
    usage(
      'The audio aligner virtual environment is missing. Create it in tools/audio-aligner first.',
    );
    return 1;
  }

  if (!existsSync(paths.recordings)) {
    usage(
      `Missing recordings manifest: ${path.relative(repoRoot, paths.recordings)}. Run \`npm run compile -- <story>\` first.`,
    );
    return 1;
  }

  const args = [
    '-m',
    'story_audio_aligner',
    subcommand,
    '--book',
    paths.source,
    '--recordings',
    paths.recordings,
  ];
  if (subcommand === 'align') {
    args.push('--out', paths.prepared);
  }
  args.push(...extraArgs);
  return run(python, args);
}

async function devStory(paths) {
  const vite = path.join(repoRoot, 'node_modules', 'vite', 'bin', 'vite.js');
  return run(process.execPath, [vite], paths.root);
}

async function rewritePublicImageExtensions(paths) {
  const pngs = new Set(
    readdirSync(paths.public).filter((name) => name.toLowerCase().endsWith('.png')),
  );
  if (pngs.size === 0) {
    return;
  }

  const sources = [paths.book, path.join(paths.root, 'src', 'book.test.ts')];
  const pattern = /(['"])(\/[^'"]+)\.(jpg|jpeg|gif)\1/gi;

  for (const file of sources) {
    if (!existsSync(file)) {
      continue;
    }
    const original = await readFile(file, 'utf8');
    const next = original.replace(pattern, (match, quote, base) => {
      const pngName = `${path.basename(base)}.png`;
      return pngs.has(pngName) ? `${quote}${base}.png${quote}` : match;
    });
    if (next !== original) {
      await writeFile(file, next);
      process.stdout.write(`Updated image paths in ${path.relative(repoRoot, file)}\n`);
    }
  }
}

async function transparentImages(paths, extraArgs) {
  if (!existsSync(paths.public)) {
    usage(`Missing public directory: ${path.relative(repoRoot, paths.public)}`);
    return 1;
  }

  const script = path.join(repoRoot, 'scripts', 'make-images-transparent.sh');
  const code = await run('bash', [script, paths.public, ...extraArgs]);
  if (code !== 0) {
    return code;
  }
  await rewritePublicImageExtensions(paths);
  return 0;
}

async function main(argv) {
  const [command, story, ...extraArgs] = argv;

  if (!command || !COMMANDS.includes(command)) {
    usage(command ? `Unknown command "${command}".` : 'Choose a command and story.');
    return 1;
  }

  if (!story || story.startsWith('-')) {
    usage(`Choose a story for \`${command}\`.`);
    return 1;
  }

  const paths = storyPaths(story);
  if (!existsSync(paths.book)) {
    usage(`Unknown story "${story}".`);
    return 1;
  }

  switch (command) {
    case 'compile':
      return compileStory(paths);
    case 'align':
      return runAligner('align', paths, extraArgs);
    case 'validate-audio':
      return runAligner('validate', paths, extraArgs);
    case 'prepare-book': {
      const compileCode = await compileStory(paths);
      if (compileCode !== 0) {
        return compileCode;
      }
      return runAligner('align', paths, extraArgs);
    }
    case 'dev':
      return devStory(paths);
    case 'transparent-images':
      return transparentImages(paths, extraArgs);
    default:
      usage(`Unknown command "${command}".`);
      return 1;
  }
}

process.exitCode = await main(process.argv.slice(2));
