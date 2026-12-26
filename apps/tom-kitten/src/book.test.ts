import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  assertValidBookManifest,
  compileBook,
  validateBookManifest,
} from '@story-engine/book-schema';
import { describe, expect, it } from 'vitest';

import bookDefinition from './book';

describe('Tom Kitten book', () => {
  it('compiles into complete, valid pages', () => {
    const manifest = compileBook(bookDefinition);

    expect(manifest.id).toBe('tom-kitten');
    expect(manifest.pages).toHaveLength(37);
    expect(validateBookManifest(manifest)).toEqual([]);
    expect(manifest.pages[0]?.narrationText).toContain(
      'Once upon a time there were three little kittens',
    );
    expect(manifest.pages.at(-1)?.narrationText).toContain('THE END');
  });

  it('pairs illustrations with matching story pages', () => {
    const manifest = compileBook(bookDefinition);
    const media = manifest.pages.flatMap((page) => page.media ?? []);

    expect(media).toHaveLength(25);
    expect(
      media.every(
        (item) => item.type !== 'image' || item.alt.trim().length > 0,
      ),
    ).toBe(true);
    expect(manifest.opening?.media?.src).toBe('/tom04.png');
    expect(manifest.pages[0]?.media?.[0]?.src).toBe('/tom11.png');
    expect(manifest.pages[4]?.media?.[0]?.src).toBe('/tom15.png');
  });

  it('reads generated aligned narration', async () => {
    const bookJsonPath = path.join(
      path.dirname(fileURLToPath(import.meta.url)),
      '../public/generated/book.json',
    );
    const raw = await readFile(bookJsonPath, 'utf8');

    const prepared: unknown = JSON.parse(raw);
    assertValidBookManifest(prepared);
    expect(prepared.pages.some((page) => page.audio !== undefined)).toBe(true);
  });
});
