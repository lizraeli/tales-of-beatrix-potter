import { describe, expect, it } from 'vitest';

import {
  BOOK_SCHEMA_VERSION,
  compileBook,
  defineBook,
  type BookDefinition,
} from '../src';

const book = defineBook({
  id: 'test-book',
  title: 'Test Book',
  author: 'Test Author',
  language: 'en',
  pages: [
    {
      id: 'page-1',
      blocks: [
        {
          kind: 'heading',
          content: ['Chapter One'],
        },
        {
          kind: 'paragraph',
          content: [
            'Hello ',
            { type: 'text', text: 'world', marks: ['strong'] },
            { type: 'lineBreak' },
            'Again.',
          ],
        },
      ],
    },
  ],
} satisfies BookDefinition);

describe('compileBook', () => {
  it('normalizes shorthand text and emits canonical narration text', () => {
    const manifest = compileBook(book);

    expect(manifest.schemaVersion).toBe(BOOK_SCHEMA_VERSION);
    expect(manifest.pages[0]?.narrationText).toBe(
      'Chapter One\n\nHello world\nAgain.',
    );
    expect(manifest.pages[0]?.blocks[1]?.content).toEqual([
      { type: 'text', text: 'Hello ' },
      { type: 'text', text: 'world', marks: ['strong'] },
      { type: 'lineBreak' },
      { type: 'text', text: 'Again.' },
    ]);
  });

  it('does not mutate the authored definition', () => {
    compileBook(book);

    expect(book.pages[0]?.blocks[0]?.content[0]).toBe('Chapter One');
  });
});
