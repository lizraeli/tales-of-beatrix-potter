import { readFile } from 'node:fs/promises';

import {
  assertValidBookManifest,
  compileBook,
  validateBookManifest,
} from '@story-engine/book-schema';
import { describe, expect, it } from 'vitest';

import bookDefinition from './book';

describe('Peter Rabbit book', () => {
  it('compiles into complete, valid pages', () => {
    const manifest = compileBook(bookDefinition);

    expect(manifest.pages).toHaveLength(34);
    expect(validateBookManifest(manifest)).toEqual([]);
    expect(manifest.pages[13]?.narrationText).toContain(
      'It was a blue jacket with brass buttons, quite new.',
    );
    expect(manifest.pages[23]?.narrationText).toContain(
      'Peter began to cry.',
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
    expect(manifest.audioTracks).toEqual([
      { id: 'story', src: '/audio/peter_rabbit.mp3' },
    ]);
  });

  it('accepts generated aligned narration when present', async () => {
    let raw: string;
    try {
      raw = await readFile(
        new URL('../public/generated/book.json', import.meta.url),
        'utf8',
      );
    } catch {
      return;
    }

    const prepared: unknown = JSON.parse(raw);
    assertValidBookManifest(prepared);
    expect(prepared.pages.some((page) => page.audio !== undefined)).toBe(true);
  });
});
