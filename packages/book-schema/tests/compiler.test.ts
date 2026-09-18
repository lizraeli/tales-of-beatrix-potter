import { readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { mkdtemp } from 'node:fs/promises';

import { describe, expect, it } from 'vitest';

import { compileBookFile, serializeBook } from '../src/compiler';

describe('book compiler', () => {
  it('loads a TypeScript definition and writes deterministic JSON', async () => {
    const outputDirectory = await mkdtemp(resolve(tmpdir(), 'story-book-'));
    const outputPath = resolve(outputDirectory, 'book.source.json');
    const inputPath = resolve(import.meta.dirname, '../fixtures/minimal-book.ts');

    const manifest = await compileBookFile(inputPath, outputPath);
    const output = await readFile(outputPath, 'utf8');

    expect(manifest.title).toBe('A Minimal Book');
    expect(manifest.pages[0]?.narrationText).toBe(
      'Once upon a time, a page turned.\nThe story continued.',
    );
    expect(output).toBe(serializeBook(manifest));
    expect(output.endsWith('\n')).toBe(true);
  });
});
