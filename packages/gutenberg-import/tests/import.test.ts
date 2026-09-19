import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import { compileBook } from '@story-engine/book-schema';

import { importGutenbergFile } from '../src/index';
import { parseGutenbergHtml } from '../src/parse';
import { toBookDefinition } from '../src/emit';

const fixtureHtml = fileURLToPath(
  new URL('./fixtures/sample.html', import.meta.url),
);

describe('Gutenberg import', () => {
  it('pairs each figure with the following paragraph and skips front matter', async () => {
    const html = await readFile(fixtureHtml, 'utf8');
    const imported = parseGutenbergHtml(html, fixtureHtml);

    expect(imported.title).toBe('The Tale of Sample Rabbit');
    expect(imported.author).toBe('Beatrix Potter');
    expect(imported.bookId).toBe('the-tale-of-sample-rabbit');
    expect(imported.openingAsset?.fileName).toBe('opening.jpg');
    expect(imported.pages).toHaveLength(6);
    expect(imported.pages[1]?.blocks[0]?.content).toEqual([
      'Flopsy,',
      { type: 'lineBreak' },
      'Mopsy,',
      { type: 'lineBreak' },
      'and Peter.',
    ]);
    expect(imported.pages[2]?.asset?.fileName).toBe('fir-tree.jpg');
    expect(imported.pages[3]?.asset).toBeUndefined();
    expect(imported.pages[4]?.asset?.fileName).toBe('net.jpg');
    expect(imported.pages[5]?.blocks.at(-1)).toEqual({
      kind: 'heading',
      content: ['THE END'],
    });
    expect(
      imported.pages[5]?.blocks[0]?.content.some(
        (part) =>
          typeof part === 'object' &&
          part.type === 'text' &&
          part.marks.includes('emphasis'),
      ),
    ).toBe(true);
  });

  it('emits a valid book.ts and copies images', async () => {
    const directory = await mkdtemp(path.join(tmpdir(), 'gutenberg-import-'));
    const outPath = path.join(directory, 'src', 'book.ts');
    const publicDir = path.join(directory, 'public');

    const result = await importGutenbergFile({
      htmlPath: fixtureHtml,
      outPath,
      publicDir,
      id: 'sample-rabbit',
    });

    expect(result.book.id).toBe('sample-rabbit');
    expect(result.copiedAssets).toHaveLength(3);
    expect(compileBook(result.book).pages).toHaveLength(6);

    const source = await readFile(outPath, 'utf8');
    expect(source).toContain("import { defineBook } from '@story-engine/book-schema'");
    expect(source).toContain("id: \"sample-rabbit\"");
    expect(source).toContain('className: "illustrated"');
  });

  it('refuses to overwrite an existing book without --force', async () => {
    const directory = await mkdtemp(path.join(tmpdir(), 'gutenberg-import-'));
    const outPath = path.join(directory, 'book.ts');

    await importGutenbergFile({
      htmlPath: fixtureHtml,
      outPath,
      publicDir: path.join(directory, 'public'),
    });

    await expect(
      importGutenbergFile({
        htmlPath: fixtureHtml,
        outPath,
        publicDir: path.join(directory, 'public'),
      }),
    ).rejects.toThrow(/Pass --force/);
  });

  it('imports the saved Peter Rabbit Gutenberg page when present', async () => {
    const htmlPath = path.resolve(
      path.dirname(fileURLToPath(import.meta.url)),
      '../../../inspiration/peter-rabbit-web-page/The Tale of Peter Rabbit _ Project Gutenberg.html',
    );
    const { existsSync } = await import('node:fs');
    if (!existsSync(htmlPath)) {
      return;
    }

    const html = await readFile(htmlPath, 'utf8');
    const imported = parseGutenbergHtml(html, htmlPath, { id: 'peter-rabbit' });
    const book = toBookDefinition(imported);

    expect(book.title).toBe('The Tale of Peter Rabbit');
    expect(book.author).toBe('Beatrix Potter');
    expect(book.pages.length).toBeGreaterThan(20);
    expect(book.pages.some((page) => page.media !== undefined)).toBe(true);
    expect(compileBook(book).pages[0]?.narrationText).toContain(
      'Once upon a time',
    );
  });
});
