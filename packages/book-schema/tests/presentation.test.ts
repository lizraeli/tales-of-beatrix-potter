import { describe, expect, it } from 'vitest';

import { compileBook } from '../src/content';
import { applyPresentation } from '../src/presentation';
import type { BookDefinition, BookManifest } from '../src/types';

function makeDefinition(overrides: Partial<BookDefinition> = {}): BookDefinition {
  return {
    id: 'demo',
    title: 'Demo',
    author: 'Beatrix Potter',
    language: 'en',
    opening: { title: 'Demo', subtitle: 'Old subtitle' },
    pages: [
      {
        id: 'page-01',
        blocks: [{ kind: 'paragraph', content: ['Hello there.'] }],
        layout: 'prose',
        className: 'old-class',
      },
      {
        id: 'page-02',
        blocks: [{ kind: 'paragraph', content: ['Goodbye.'] }],
      },
    ],
    ...overrides,
  };
}

function prepare(definition: BookDefinition): BookManifest {
  const manifest = compileBook(definition);
  return {
    ...manifest,
    pages: manifest.pages.map((page) => ({
      ...page,
      audio: {
        trackId: 'story',
        startMs: 0,
        endMs: 1000,
        confidence: 1,
        status: 'aligned' as const,
        wordTimings: [{ charStart: 0, charEnd: 5, startMs: 0, endMs: 500 }],
      },
    })),
  };
}

describe('applyPresentation', () => {
  it('refreshes cover and page presentation while keeping narration data', () => {
    const prepared = prepare(makeDefinition());
    const authored = compileBook(
      makeDefinition({
        opening: { title: 'Demo', subtitle: 'New subtitle' },
        pages: [
          {
            id: 'page-01',
            blocks: [{ kind: 'paragraph', content: ['Hello there.'] }],
            layout: 'illustrated',
          },
          {
            id: 'page-02',
            blocks: [{ kind: 'paragraph', content: ['Goodbye.'] }],
          },
        ],
      }),
    );

    const { book, staleTextPageIds } = applyPresentation(prepared, authored);

    expect(book.opening?.subtitle).toBe('New subtitle');
    expect(book.pages[0]?.layout).toBe('illustrated');
    expect(book.pages[0]).not.toHaveProperty('className');
    expect(book.pages[0]?.audio).toEqual(prepared.pages[0]?.audio);
    expect(staleTextPageIds).toEqual([]);
  });

  it('keeps prepared text and reports pages whose text changed', () => {
    const prepared = prepare(makeDefinition());
    const authored = compileBook(
      makeDefinition({
        pages: [
          {
            id: 'page-01',
            blocks: [{ kind: 'paragraph', content: ['Hello again.'] }],
          },
          {
            id: 'page-02',
            blocks: [{ kind: 'paragraph', content: ['Goodbye.'] }],
          },
        ],
      }),
    );

    const { book, staleTextPageIds } = applyPresentation(prepared, authored);

    expect(book.pages[0]?.narrationText).toBe('Hello there.');
    expect(book.pages[0]?.audio).toBeDefined();
    expect(staleTextPageIds).toEqual(['page-01']);
  });

  it('leaves pages that are missing from the authored book untouched', () => {
    const prepared = prepare(makeDefinition());
    const authored = compileBook(
      makeDefinition({
        pages: [
          {
            id: 'page-01',
            blocks: [{ kind: 'paragraph', content: ['Hello there.'] }],
          },
        ],
      }),
    );

    const { book } = applyPresentation(prepared, authored);

    expect(book.pages).toHaveLength(2);
    expect(book.pages[1]).toEqual(prepared.pages[1]);
  });
});
