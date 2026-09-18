import {
  BOOK_SCHEMA_VERSION,
  BROWSER_ENGINE_VERSION,
} from '@story-engine/browser-engine';

const app = document.querySelector<HTMLElement>('#app');

if (!app) {
  throw new Error('Missing #app container');
}

app.textContent = `Story Engine scaffold (engine ${BROWSER_ENGINE_VERSION}, schema ${BOOK_SCHEMA_VERSION})`;
