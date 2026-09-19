import 'tsx/esm';

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { compileBook } from './content.js';
import {
  recordingsFromManifest,
  serializeRecordings,
} from './recordings.js';
import type { BookManifest } from './types.js';

type BookModule = {
  default?: unknown;
  book?: unknown;
};

export type CompileBookFileOptions = {
  recordingsPath?: string;
  publicDir?: string;
};

export async function loadBookDefinition(inputPath: string): Promise<unknown> {
  const absolutePath = resolve(inputPath);
  const module = (await import(pathToFileURL(absolutePath).href)) as BookModule;
  const definition = module.default ?? module.book;

  if (definition === undefined) {
    throw new Error(
      `Book module must export its definition as default or as "book": ${absolutePath}`,
    );
  }

  return definition;
}

export function serializeBook(manifest: BookManifest): string {
  return `${JSON.stringify(manifest, null, 2)}\n`;
}

export async function compileBookFile(
  inputPath: string,
  outputPath: string,
  options: CompileBookFileOptions = {},
): Promise<BookManifest> {
  const definition = await loadBookDefinition(inputPath);
  const manifest = compileBook(definition);
  const absoluteOutputPath = resolve(outputPath);

  await mkdir(dirname(absoluteOutputPath), { recursive: true });
  await writeFile(absoluteOutputPath, serializeBook(manifest), 'utf8');

  if (options.recordingsPath !== undefined) {
    if (options.publicDir === undefined) {
      throw new Error('compile --recordings also requires --public');
    }
    const recordings = recordingsFromManifest(manifest, {
      recordingsPath: resolve(options.recordingsPath),
      publicDir: resolve(options.publicDir),
    });
    if (recordings) {
      const recordingsPath = resolve(options.recordingsPath);
      await mkdir(dirname(recordingsPath), { recursive: true });
      await writeFile(recordingsPath, serializeRecordings(recordings), 'utf8');
    }
  }

  return manifest;
}

