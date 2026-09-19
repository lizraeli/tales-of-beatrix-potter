#!/usr/bin/env node

import { pathToFileURL } from 'node:url';

import { importGutenbergFile } from './index.js';

type CliArguments = {
  htmlPath: string;
  outPath: string;
  publicDir?: string;
  id?: string;
  force: boolean;
};

function usage(): string {
  return [
    'Usage:',
    '  import-gutenberg <book.html> --out <book.ts> [--public <dir>] [--id <id>] [--force]',
  ].join('\n');
}

function readOption(
  args: readonly string[],
  name: string,
): string | undefined {
  const index = args.indexOf(name);
  if (index < 0) {
    return undefined;
  }
  return args[index + 1];
}

function parseArguments(args: readonly string[]): CliArguments {
  const htmlPath = args.find((arg) => !arg.startsWith('--'));
  const outPath = readOption(args, '--out');
  if (!htmlPath || !outPath) {
    throw new Error(usage());
  }

  const parsed: CliArguments = {
    htmlPath,
    outPath,
    force: args.includes('--force'),
  };
  const publicDir = readOption(args, '--public');
  const id = readOption(args, '--id');
  if (publicDir) {
    parsed.publicDir = publicDir;
  }
  if (id) {
    parsed.id = id;
  }
  return parsed;
}

export async function main(args = process.argv.slice(2)): Promise<number> {
  try {
    const options = parseArguments(args);
    const result = await importGutenbergFile(options);
    for (const warning of result.warnings) {
      process.stderr.write(`${warning}\n`);
    }
    process.stdout.write(
      `Wrote ${result.book.pages.length} pages to ${result.outPath}\n`,
    );
    if (result.copiedAssets.length > 0) {
      process.stdout.write(
        `Copied ${result.copiedAssets.length} image(s) to ${options.publicDir ?? 'the book public directory'}\n`,
      );
    }
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`${message}\n`);
    return 1;
  }
}

const entryPath = process.argv[1];
if (entryPath && import.meta.url === pathToFileURL(entryPath).href) {
  process.exitCode = await main();
}
