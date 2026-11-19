import type { BookManifest, NormalizedPage } from './types.js';

// Fields that only affect how a book looks. They are safe to refresh from the
// authored `book.ts` without re-running audio alignment. Text blocks,
// `narrationText`, and `audio` are not listed: word timings depend on the exact
// text, so those only change when the aligner runs.
const BOOK_PRESENTATION_FIELDS = [
  'title',
  'author',
  'language',
  'attribution',
  'credits',
  'allowRestart',
  'palette',
  'sizeMap',
  'opening',
] as const satisfies readonly (keyof BookManifest)[];

const PAGE_PRESENTATION_FIELDS = [
  'media',
  'background',
  'color',
  'className',
  'layout',
  'textAlign',
  'verticalAlign',
] as const satisfies readonly (keyof NormalizedPage)[];

function overlayFields<T extends object>(
  base: T,
  source: T,
  fields: readonly (keyof T)[],
): T {
  const result = { ...base } as Record<keyof T, unknown>;
  for (const field of fields) {
    if (source[field] === undefined) {
      delete result[field];
    } else {
      result[field] = source[field];
    }
  }
  return result as T;
}

export type PresentationOverlayResult = {
  book: BookManifest;
  // IDs of pages whose text differs between the authored and prepared books.
  staleTextPageIds: readonly string[];
};

/**
 * Applies look-and-feel edits from `book.ts` to the prepared book.
 *
 * `prepared` is generated/book.json (from `align`): it has word timings but
 * may be out of date. `authored` is the current `book.ts`, compiled. This
 * copies cover, layout, media and colour fields from `authored` onto
 * `prepared`, keeping page text and narration timings from `prepared`.
 *
 * Pages are matched by id. A page present in only one book (added or removed
 * since the last `align`) is left exactly as `prepared` has it.
 */
export function applyPresentation(
  prepared: BookManifest,
  authored: BookManifest,
): PresentationOverlayResult {
  const authoredPages = new Map(authored.pages.map((page) => [page.id, page]));
  const staleTextPageIds: string[] = [];

  const pages = prepared.pages.map((page) => {
    const authoredPage = authoredPages.get(page.id);
    if (!authoredPage) {
      return page;
    }
    if (authoredPage.narrationText !== page.narrationText) {
      staleTextPageIds.push(page.id);
    }
    return overlayFields(page, authoredPage, PAGE_PRESENTATION_FIELDS);
  });

  return {
    book: {
      ...overlayFields(prepared, authored, BOOK_PRESENTATION_FIELDS),
      pages,
    },
    staleTextPageIds,
  };
}
