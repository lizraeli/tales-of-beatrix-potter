import { createStoryEngine } from '@story-engine/browser-engine';
import '@story-engine/browser-engine/styles.css';
import {
  assertValidBookManifest,
  compileBook,
  validateBookManifest,
} from '@story-engine/book-schema';

import bookDefinition from './book';
import './style.css';

const app = document.querySelector<HTMLElement>('#app');
if (!app) {
  throw new Error('Missing #app container');
}

async function loadBook() {
  try {
    const response = await fetch('/generated/book.json', { cache: 'no-store' });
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
    return preparedBook;
  } catch (error) {
    console.info(
      'Prepared narration is unavailable; loading the text-only book.',
      error,
    );
    return compileBook(bookDefinition);
  }
}

const book = await loadBook();
const engine = createStoryEngine({
  container: app,
  book,
  autoAdvanceOnAudioEnd: true,
  autoAdvanceDelayMs: 1000,
});
engine.start();
