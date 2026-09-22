import { createStoryEngine } from '@story-engine/browser-engine';
import '@story-engine/browser-engine/styles.css';
import { loadStoryBook } from '@story-engine/book-schema';

import bookDefinition from './book';
import './style.css';

const app = document.querySelector<HTMLElement>('#app');
if (!app) {
  throw new Error('Missing #app container');
}

const book = await loadStoryBook(bookDefinition, import.meta.env.BASE_URL);
const engine = createStoryEngine({
  container: app,
  book,
  autoAdvanceOnAudioEnd: true,
  autoAdvanceDelayMs: 1000,
  libraryHref: '/',
});
engine.start();
