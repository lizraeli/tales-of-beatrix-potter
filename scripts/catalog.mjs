#!/usr/bin/env node

import { existsSync, readdirSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { compileBook } from '../packages/book-schema/src/content.ts';
import { loadBookDefinition } from '../packages/book-schema/src/compiler.ts';
import {
  LIBRARY_SCHEMA_VERSION,
  libraryEntryFromManifest,
  serializeLibraryCatalog,
} from '../packages/book-schema/src/library.ts';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appsRoot = path.join(repoRoot, 'apps');

export function listStories() {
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

export async function writeLibraryCatalog(
  outPath = path.join(appsRoot, 'gallery', 'public', 'library.json'),
) {
  const stories = [];
  for (const storyId of listStories()) {
    const definition = await loadBookDefinition(
      path.join(appsRoot, storyId, 'src', 'book.ts'),
    );
    const manifest = compileBook(definition);
    stories.push(libraryEntryFromManifest(manifest, storyId));
  }

  const catalog = {
    schemaVersion: LIBRARY_SCHEMA_VERSION,
    stories,
  };

  await mkdir(path.dirname(outPath), { recursive: true });
  await writeFile(outPath, serializeLibraryCatalog(catalog), 'utf8');
  return { outPath, catalog };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  const { outPath, catalog } = await writeLibraryCatalog();
  process.stdout.write(
    `Wrote ${catalog.stories.length} ${catalog.stories.length === 1 ? 'story' : 'stories'} to ${outPath}\n`,
  );
}
