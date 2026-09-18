import type { BookManifest } from '@story-engine/book-schema';

const prefetchedSources = new Set<string>();

export function prefetchMediaSource(src: string): void {
  if (prefetchedSources.has(src) || typeof Image === 'undefined') {
    return;
  }
  prefetchedSources.add(src);
  const image = new Image();
  image.src = src;
}

export function prefetchNextPageMedia(
  book: BookManifest,
  currentPageIndex: number,
): void {
  const nextPage = book.pages[currentPageIndex + 1];
  for (const media of nextPage?.media ?? []) {
    if (media.type === 'image') {
      prefetchMediaSource(media.src);
    }
  }
}

export function resetMediaPrefetchCache(): void {
  prefetchedSources.clear();
}
