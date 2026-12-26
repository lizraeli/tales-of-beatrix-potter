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

describe('Tailor of Gloucester book', () => {
  it('compiles into complete, valid pages', () => {
    const manifest = compileBook(bookDefinition);

    expect(manifest.pages).toHaveLength(100);
    expect(validateBookManifest(manifest)).toEqual([]);
    expect(manifest.pages[49]?.narrationText).toContain(
      'But that does not hinder the little brown mice; they run in and out without any keys through all the old houses in Gloucester!',
    );
    expect(manifest.pages.at(-1)?.narrationText).toContain('THE END');
    expect(manifest.credits).toEqual({
      text: 'Text and illustrations prepared for Project Gutenberg by Robert Cicconetti, Emmy, and the Online Distributed Proofreading Team.',
      href: 'https://www.gutenberg.org/ebooks/14868',
      reader: 'Maria Kasper',
      recording: 'Christmas Short Works Collection 2019',
      recordingHref:
        'https://librivox.org/christmas-short-works-collection-2019-by-various/',
    });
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
    expect(manifest.opening?.media?.src).toBe('/4.png');
    expect(manifest.opening?.media?.alt.trim().length).toBeGreaterThan(0);
    expect(manifest.audioTracks).toEqual([
      {
        id: 'story',
        src: '/audio/csw19_tailorofgloucester_potter_mk_128kb.mp3',
      },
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
