import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  prefetchNextPageMedia,
  resetMediaPrefetchCache,
} from '../src/prefetch-media';
import {
  buildSizeMap,
  deriveTextColor,
  resolveColor,
  resolveSize,
} from '../src/theme';
import { makeBook } from './fixtures';

describe('theme', () => {
  it('resolves book tokens and raw values', () => {
    const sizes = buildSizeMap({ display: '72px' });

    expect(resolveColor('paper', { paper: '#ffffff' })).toBe('#ffffff');
    expect(resolveColor('#123456', {})).toBe('#123456');
    expect(resolveSize('display', sizes)).toBe('72px');
    expect(resolveSize('18px', sizes)).toBe('18px');
    expect(deriveTextColor('#ffffff')).toBe('#29261f');
    expect(deriveTextColor('#111111')).toBe('#fffdf7');
  });
});

describe('media prefetching', () => {
  beforeEach(() => {
    resetMediaPrefetchCache();
  });

  it('prefetches next-page images once', () => {
    const sources: string[] = [];
    vi.stubGlobal(
      'Image',
      class {
        set src(value: string) {
          sources.push(value);
        }
      },
    );
    const book = makeBook();

    prefetchNextPageMedia(book, 0);
    prefetchNextPageMedia(book, 0);

    expect(sources).toEqual(['./page-2.webp']);
    vi.unstubAllGlobals();
  });
});
