#!/usr/bin/env node

import { pathToFileURL } from 'node:url';

import { compileBookFile } from './compiler.js';

type CompileArguments = {
  inputPath: string;
  outputPath: string;
};

function usage(): string {
  return [
    'Usage:',
    '  story-book compile <book.ts> --out <book.source.json>',
  ].join('\n');
}

function parseCompileArguments(args: readonly string[]): CompileArguments {
  if (args[0] !== 'compile') {
    throw new Error(usage());
  }

  const inputPath = args[1];
  const outIndex = args.indexOf('--out');
  const outputPath = outIndex >= 0 ? args[outIndex + 1] : undefined;

  if (!inputPath || !outputPath) {
    throw new Error(usage());
  }

  return { inputPath, outputPath };
}

export async function main(args = process.argv.slice(2)): Promise<number> {
  try {
    const { inputPath, outputPath } = parseCompileArguments(args);
    const manifest = await compileBookFile(inputPath, outputPath);
    process.stdout.write(
      `Compiled "${manifest.title}" (${manifest.pages.length} pages) to ${outputPath}\n`,
    );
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
