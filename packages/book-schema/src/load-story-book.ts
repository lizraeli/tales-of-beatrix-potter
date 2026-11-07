import { compileBook } from './content.js';
import { resolveBookPublicUrls } from './library.js';
import { applyPresentation } from './presentation.js';
import type { BookDefinition, BookManifest } from './types.js';
import {
  assertValidBookManifest,
  validateBookManifest,
} from './validation.js';

export async function loadStoryBook(
  bookDefinition: BookDefinition,
  baseUrl: string,
): Promise<BookManifest> {
  let book: BookManifest;

  try {
    const response = await fetch(`${baseUrl}generated/book.json`, {
      cache: 'no-store',
    });
    if (!response.ok) {
      throw new Error(`Prepared book returned ${response.status}`);
    }
    const preparedBook: unknown = await response.json();
    const issues = validateBookManifest(preparedBook);
    if (issues.length > 0) {
      console.warn(
        'Prepared book has word-timing issues; loading narration anyway.',
        issues,
      );
    }
    assertValidBookManifest(preparedBook);
    book = refreshPresentation(preparedBook, bookDefinition);
  } catch (error) {
    console.info(
      'Prepared narration is unavailable; loading the text-only book.',
      error,
    );
    book = compileBook(bookDefinition);
  }

  return resolveBookPublicUrls(book, baseUrl);
}

// The prepared book only changes when audio is re-aligned. Apply look-and-feel
// edits from book.ts (cover, layout, media, colors) on top of it so they show
// up without a re-align.
function refreshPresentation(
  prepared: BookManifest,
  bookDefinition: BookDefinition,
): BookManifest {
  let authored: BookManifest;
  try {
    authored = compileBook(bookDefinition);
  } catch (error) {
    console.warn(
      'book.ts is invalid; using the prepared book as generated.',
      error,
    );
    return prepared;
  }

  const { book, staleTextPageIds } = applyPresentation(prepared, authored);
  if (staleTextPageIds.length > 0) {
    console.warn(
      `Text in book.ts differs from the prepared book on page(s) ${staleTextPageIds.join(', ')}. ` +
        'Run `npm run prepare-book -- <story> --force` to refresh text and narration timings.',
    );
  }

  try {
    assertValidBookManifest(book);
    return book;
  } catch (error) {
    console.warn(
      'Refreshed presentation is invalid; using the prepared book as generated.',
      error,
    );
    return prepared;
  }
}
