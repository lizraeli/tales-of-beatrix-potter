import type { LibraryCatalog } from '@story-engine/book-schema';
import './style.css';

const app = document.querySelector<HTMLElement>('#app');
if (!app) {
  throw new Error('Missing #app container');
}
const root = app;

function renderError(message: string): void {
  const status = document.createElement('p');
  status.className = 'gallery-status';
  status.textContent = message;
  root.replaceChildren(status);
}

function renderCatalog(catalog: LibraryCatalog): void {
  const header = document.createElement('header');
  header.className = 'gallery-header';

  const heading = document.createElement('h1');
  heading.textContent = 'Stories';
  header.appendChild(heading);

  const intro = document.createElement('p');
  intro.className = 'gallery-intro';
  intro.textContent = 'Choose a book to open its cover.';
  header.appendChild(intro);

  const list = document.createElement('ul');
  list.className = 'gallery-list';

  for (const story of catalog.stories) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.className = 'gallery-card';
    link.href = story.href;

    if (story.cover) {
      const image = document.createElement('img');
      image.className = 'gallery-card__cover';
      image.src = story.cover.src;
      image.alt = story.cover.alt;
      link.appendChild(image);
    }

    const title = document.createElement('h2');
    title.className = 'gallery-card__title';
    title.textContent = story.title;
    link.appendChild(title);

    const author = document.createElement('p');
    author.className = 'gallery-card__author';
    author.textContent = story.author;
    link.appendChild(author);

    item.appendChild(link);
    list.appendChild(item);
  }

  root.replaceChildren(header, list);
}

const response = await fetch('/library.json', { cache: 'no-store' });
if (!response.ok) {
  renderError('The story catalog could not be loaded.');
} else {
  const catalog = (await response.json()) as LibraryCatalog;
  if (!Array.isArray(catalog.stories) || catalog.stories.length === 0) {
    renderError('No stories are listed in the catalog yet.');
  } else {
    renderCatalog(catalog);
  }
}
