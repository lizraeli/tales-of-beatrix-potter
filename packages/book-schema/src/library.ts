import type { BookManifest, ImageMedia, PageMedia } from './types.js';

export const LIBRARY_SCHEMA_VERSION = 1 as const;

export type LibraryCover = {
  src: string;
  alt: string;
};

export type LibraryStory = {
  id: string;
  title: string;
  author: string;
  subtitle?: string;
  href: string;
  cover?: LibraryCover;
};

export type LibraryCatalog = {
  schemaVersion: typeof LIBRARY_SCHEMA_VERSION;
  stories: readonly LibraryStory[];
};

export function resolvePublicSrc(src: string, baseUrl: string): string {
  if (!src.startsWith('/') || src.startsWith('//')) {
    return src;
  }
  const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  return `${base}${src.slice(1)}`;
}

function resolveMedia<T extends { src: string }>(media: T, baseUrl: string): T {
  return { ...media, src: resolvePublicSrc(media.src, baseUrl) };
}

export function resolveBookPublicUrls(
  book: BookManifest,
  baseUrl: string,
): BookManifest {
  return {
    ...book,
    ...(book.audioTracks
      ? {
          audioTracks: book.audioTracks.map((track) => ({
            ...track,
            src: resolvePublicSrc(track.src, baseUrl),
          })),
        }
      : {}),
    ...(book.opening
      ? {
          opening: {
            ...book.opening,
            ...(book.opening.media
              ? {
                  media: resolveMedia(book.opening.media, baseUrl) as ImageMedia,
                }
              : {}),
          },
        }
      : {}),
    pages: book.pages.map((page) =>
      page.media
        ? {
            ...page,
            media: page.media.map(
              (item) => resolveMedia(item, baseUrl) as PageMedia,
            ),
          }
        : page,
    ),
  };
}

export function libraryEntryFromManifest(
  manifest: BookManifest,
  storyId: string,
): LibraryStory {
  const baseUrl = `/${storyId}/`;
  const coverMedia = manifest.opening?.media;
  return {
    id: storyId,
    title: manifest.title,
    author: manifest.author,
    href: baseUrl,
    ...(manifest.opening?.subtitle
      ? { subtitle: manifest.opening.subtitle }
      : {}),
    ...(coverMedia
      ? {
          cover: {
            src: resolvePublicSrc(coverMedia.src, baseUrl),
            alt: coverMedia.alt,
          },
        }
      : {}),
  };
}

export function serializeLibraryCatalog(catalog: LibraryCatalog): string {
  return `${JSON.stringify(catalog, null, 2)}\n`;
}
