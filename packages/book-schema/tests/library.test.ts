import { describe, expect, it } from 'vitest';

import { compileBook } from '../src/content';
import {
  libraryEntryFromManifest,
  resolveBookPublicUrls,
  resolvePublicSrc,
} from '../src/library';
import type { BookDefinition } from '../src/types';

const book: BookDefinition = {
  id: 'demo',
  title: 'Demo',
  author: 'Beatrix Potter',
  language: 'en',
  audioTracks: [{ id: 'story', src: '/audio/story.mp3' }],
  opening: {
    title: 'Demo',
    subtitle: 'A subtitle',
    media: {
      type: 'image',
      role: 'illustration',
      src: '/cover.png',
      alt: 'Cover art',
    },
  },
  pages: [
    {
      id: 'page-01',
      blocks: [{ kind: 'paragraph', content: ['Hello.'] }],
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/page.png',
          alt: 'A page',
        },
      ],
    },
  ],
};

describe('resolvePublicSrc', () => {
  it('prefixes root-relative paths with the app base', () => {
    expect(resolvePublicSrc('/audio/story.mp3', '/tom-kitten/')).toBe(
      '/tom-kitten/audio/story.mp3',
    );
  });

  it('leaves absolute and relative URLs unchanged', () => {
    expect(resolvePublicSrc('https://cdn.example/a.png', '/tom-kitten/')).toBe(
      'https://cdn.example/a.png',
    );
    expect(resolvePublicSrc('page.png', '/tom-kitten/')).toBe('page.png');
  });
});

describe('resolveBookPublicUrls', () => {
  it('rewrites audio and image paths for a subpath deploy', () => {
    const resolved = resolveBookPublicUrls(compileBook(book), '/demo/');

    expect(resolved.audioTracks?.[0]?.src).toBe('/demo/audio/story.mp3');
    expect(resolved.opening?.media?.src).toBe('/demo/cover.png');
    expect(resolved.pages[0]?.media?.[0]?.src).toBe('/demo/page.png');
  });
});

describe('libraryEntryFromManifest', () => {
  it('builds a catalog card from the compiled book', () => {
    const entry = libraryEntryFromManifest(compileBook(book), 'demo');

    expect(entry).toEqual({
      id: 'demo',
      title: 'Demo',
      author: 'Beatrix Potter',
      subtitle: 'A subtitle',
      href: '/demo/',
      cover: {
        src: '/demo/cover.png',
        alt: 'Cover art',
      },
    });
  });
});
