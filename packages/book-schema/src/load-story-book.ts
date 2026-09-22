import { compileBook } from './content.js';
import { resolveBookPublicUrls } from './library.js';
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
    book = preparedBook;
  } catch (error) {
    console.info(
      'Prepared narration is unavailable; loading the text-only book.',
      error,
    );
    book = compileBook(bookDefinition);
  }

  return resolveBookPublicUrls(book, baseUrl);
}
