import { existsSync } from 'node:fs';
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

describe('Jemima Puddle-Duck book', () => {
  it('compiles into complete, valid pages', () => {
    const manifest = compileBook(bookDefinition);

    expect(manifest.pages).toHaveLength(61);
    expect(validateBookManifest(manifest)).toEqual([]);
    expect(manifest.pages[30]?.narrationText).toContain(
      'When she came out, the sandy whiskered gentleman was sitting on a log reading the newspaper',
    );
    expect(manifest.pages.at(-1)?.narrationText).toContain('THE END');
  });

  it('declares accessible artwork and the shared story recording', () => {
    const manifest = compileBook(bookDefinition);
    const media = manifest.pages.flatMap((page) => page.media ?? []);

    expect(media).toHaveLength(26);
    expect(
      media.every(
        (item) => item.type !== 'image' || item.alt.trim().length > 0,
      ),
    ).toBe(true);
    expect(manifest.opening?.media?.src).toBe('/1.png');
    expect(manifest.audioTracks).toEqual([
      { id: 'story', src: '/audio/audio.mp3' },
    ]);
  });

  it('reads generated aligned narration when present', async () => {
    const bookJsonPath = path.join(
      path.dirname(fileURLToPath(import.meta.url)),
      '../public/generated/book.json',
    );
    if (!existsSync(bookJsonPath)) {
      return;
    }

    const raw = await readFile(bookJsonPath, 'utf8');

    const prepared: unknown = JSON.parse(raw);
    assertValidBookManifest(prepared);
    expect(prepared.pages.some((page) => page.audio !== undefined)).toBe(true);
  });
});
