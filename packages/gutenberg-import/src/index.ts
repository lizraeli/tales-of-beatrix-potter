import {
  assertValidBookDefinition,
  type BookDefinition,
} from '@story-engine/book-schema';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { collectAssets, copyAssets } from './assets.js';
import { emitBookSource, toBookDefinition } from './emit.js';
import { parseGutenbergHtml } from './parse.js';

export type ImportGutenbergOptions = {
  htmlPath: string;
  outPath: string;
  publicDir?: string;
  id?: string;
  force?: boolean;
};

export type ImportGutenbergResult = {
  book: BookDefinition;
  outPath: string;
  copiedAssets: string[];
  warnings: string[];
};

export async function importGutenbergFile(
  options: ImportGutenbergOptions,
): Promise<ImportGutenbergResult> {
  const html = await readFile(options.htmlPath, 'utf8');
  const imported = parseGutenbergHtml(html, options.htmlPath, {
    ...(options.id ? { id: options.id } : {}),
  });
  const book = toBookDefinition(imported);
  assertValidBookDefinition(book);

  const outPath = path.resolve(options.outPath);
  const publicDir = path.resolve(
    options.publicDir ?? defaultPublicDir(outPath),
  );

  await mkdir(path.dirname(outPath), { recursive: true });
  if (!options.force && existsSync(outPath)) {
    throw new Error(
      `Output already exists: ${outPath}. Pass --force to replace it.`,
    );
  }

  await writeFile(outPath, emitBookSource(book), 'utf8');
  const copiedAssets = await copyAssets(
    collectAssets(imported.openingAsset, imported.pages),
    publicDir,
  );

  return {
    book,
    outPath,
    copiedAssets,
    warnings: imported.warnings,
  };
}

function defaultPublicDir(outPath: string): string {
  const parent = path.dirname(outPath);
  if (path.basename(parent) === 'src') {
    return path.join(path.dirname(parent), 'public');
  }
  return path.join(parent, 'public');
}

export { emitBookSource, parseGutenbergHtml, toBookDefinition };
