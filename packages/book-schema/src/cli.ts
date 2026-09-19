#!/usr/bin/env node

import { pathToFileURL } from 'node:url';

import { compileBookFile } from './compiler.js';

type CompileArguments = {
  inputPath: string;
  outputPath: string;
  recordingsPath?: string;
  publicDir?: string;
};

function usage(): string {
  return [
    'Usage:',
    '  story-book compile <book.ts> --out <book.source.json> [--recordings <recordings.json> --public <publicDir>]',
  ].join('\n');
}

function optionalFlag(args: readonly string[], name: string): string | undefined {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : undefined;
}

function parseCompileArguments(args: readonly string[]): CompileArguments {
  if (args[0] !== 'compile') {
    throw new Error(usage());
  }

  const inputPath = args[1];
  const outputPath = optionalFlag(args, '--out');
  const recordingsPath = optionalFlag(args, '--recordings');
  const publicDir = optionalFlag(args, '--public');

  if (!inputPath || !outputPath) {
    throw new Error(usage());
  }
  if ((recordingsPath === undefined) !== (publicDir === undefined)) {
    throw new Error('compile --recordings and --public must be used together');
  }

  return {
    inputPath,
    outputPath,
    ...(recordingsPath !== undefined && publicDir !== undefined
      ? { recordingsPath, publicDir }
      : {}),
  };
}

export async function main(args = process.argv.slice(2)): Promise<number> {
  try {
    const { inputPath, outputPath, recordingsPath, publicDir } =
      parseCompileArguments(args);
    const manifest = await compileBookFile(inputPath, outputPath, {
      ...(recordingsPath !== undefined ? { recordingsPath } : {}),
      ...(publicDir !== undefined ? { publicDir } : {}),
    });
    process.stdout.write(
      `Compiled "${manifest.title}" (${manifest.pages.length} pages) to ${outputPath}\n`,
    );
    if (recordingsPath !== undefined && (manifest.audioTracks?.length ?? 0) > 0) {
      process.stdout.write(`Wrote recordings manifest to ${recordingsPath}\n`);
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
