import { describe, expect, it } from 'vitest';

import { compileBook } from '../src/content';
import { recordingsFromManifest } from '../src/recordings';
import type { BookDefinition } from '../src/types';

describe('recordingsFromManifest', () => {
  const book: BookDefinition = {
    id: 'demo',
    title: 'Demo',
    author: 'Author',
    language: 'en',
    audioTracks: [{ id: 'story', src: '/audio/story.mp3' }],
    pages: [
      {
        id: 'page-01',
        blocks: [{ kind: 'paragraph', content: ['Hello.'] }],
      },
      {
        id: 'page-02',
        blocks: [{ kind: 'paragraph', content: ['Goodbye.'] }],
      },
    ],
  };

  it('maps a public audio URL onto all narratable pages', () => {
    const manifest = compileBook(book);
    const recordings = recordingsFromManifest(manifest, {
      recordingsPath: '/books/demo/public/generated/recordings.json',
      publicDir: '/books/demo/public',
    });

    expect(recordings).toEqual({
      schemaVersion: 1,
      tracks: [
        {
          trackId: 'story',
          file: '../audio/story.mp3',
          pageIds: ['page-01', 'page-02'],
        },
      ],
    });
  });

  it('returns undefined when the book has no audio tracks', () => {
    const manifest = compileBook({ ...book, audioTracks: undefined });
    expect(
      recordingsFromManifest(manifest, {
        recordingsPath: '/books/demo/public/generated/recordings.json',
        publicDir: '/books/demo/public',
      }),
    ).toBeUndefined();
  });

  it('rejects more than one audio track', () => {
    const manifest = compileBook({
      ...book,
      audioTracks: [
        { id: 'story', src: '/audio/a.mp3' },
        { id: 'other', src: '/audio/b.mp3' },
      ],
    });

    expect(() =>
      recordingsFromManifest(manifest, {
        recordingsPath: '/books/demo/public/generated/recordings.json',
        publicDir: '/books/demo/public',
      }),
    ).toThrow(/one whole-story audio track/);
  });
});
