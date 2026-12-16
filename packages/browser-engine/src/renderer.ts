import type {
  BookManifest,
  Glossary,
  NormalizedPage,
  OpeningScreen,
  PageMedia,
} from '@story-engine/book-schema';

import type { AudioPlayerState } from './audio-player.js';
import { NEXT_ICON, PREVIOUS_ICON } from './icons/navigation.js';
import {
  BACK_ICON,
  BOOK_ICON,
  PAUSE_ICON,
  PLAY_ICON,
} from './icons/toolbar.js';
import {
  renderNarratedBlocks,
  type RenderedNarration,
} from './narrated-text.js';
import { createTextFitter } from './text-fit.js';
import { buildSizeMap, deriveTextColor, resolveColor } from './theme.js';
import { withPageTransition, type PageDirection } from './view-transition.js';

export type RendererCallbacks = {
  onStart: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onHome: () => void;
  onRestart: () => void;
  onToggleAudio: () => void;
};

export type StoryRenderer = {
  renderOpening: (opening: OpeningScreen) => void;
  renderPage: (
    page: NormalizedPage,
    pageIndex: number,
    direction: PageDirection,
  ) => void;
  renderCredits: (direction: PageDirection) => void;
  setAudioState: (state: Readonly<AudioPlayerState>) => void;
  updateNarration: (currentTimeMs: number) => void;
  destroy: () => void;
};

function createButton(className: string, label: string): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.setAttribute('aria-label', label);
  return button;
}

function createExternalLink(href: string, label: string): HTMLAnchorElement {
  const link = document.createElement('a');
  link.href = href;
  link.textContent = label;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

function createLibraryLink(href: string): HTMLAnchorElement {
  const link = document.createElement('a');
  link.className = 'story-library';
  link.href = href;
  link.innerHTML = BACK_ICON;
  link.append('All stories');
  return link;
}

function renderMedia(
  container: HTMLElement,
  mediaItems: readonly PageMedia[],
): void {
  container.replaceChildren();
  for (const media of mediaItems) {
    if (media.type === 'video') {
      const element = document.createElement('video');
      element.className = `story-media story-media--${media.role}`;
      element.src = media.src;
      element.autoplay = media.autoplay ?? false;
      element.loop = media.loop ?? false;
      element.muted = media.muted ?? false;
      element.playsInline = true;
      element.setAttribute('aria-label', media.label);
      container.appendChild(element);
    } else {
      const element = document.createElement('img');
      element.className = `story-media story-media--${media.role}`;
      element.src = media.src;
      element.alt = media.alt;
      container.appendChild(element);
    }
  }
}

export type RendererOptions = {
  libraryHref?: string;
  glossary?: Glossary;
};

export function createRenderer(
  container: HTMLElement,
  book: BookManifest,
  callbacks: RendererCallbacks,
  options: RendererOptions = {},
): StoryRenderer {
  container.classList.add('story-engine');
  container.dataset.book = book.id;

  const background = document.createElement('div');
  background.className = 'story-background';
  background.setAttribute('aria-hidden', 'true');

  const media = document.createElement('div');
  media.className = 'story-media-layer';

  const main = document.createElement('main');
  main.className = 'story-main';
  main.tabIndex = -1;

  const text = document.createElement('article');
  text.className = 'story-text';
  main.appendChild(text);

  const previous = createButton(
    'story-nav story-nav--previous',
    'Previous page',
  );
  previous.innerHTML = PREVIOUS_ICON;
  previous.addEventListener('click', callbacks.onPrevious);

  const next = createButton('story-nav story-nav--next', 'Next page');
  next.innerHTML = NEXT_ICON;
  next.addEventListener('click', callbacks.onNext);

  const footer = document.createElement('footer');
  footer.className = 'story-toolbar';

  const home = createButton('story-title', `Return to ${book.title} cover`);
  // The title text and the book icon are both always present; CSS shows the text
  // on wide screens and the icon on narrow ones.
  const homeLabel = document.createElement('span');
  homeLabel.className = 'story-title__text';
  homeLabel.textContent = book.title;
  home.title = 'Back to cover';
  home.innerHTML = BOOK_ICON;
  home.append(homeLabel);
  home.addEventListener('click', callbacks.onHome);

  const actions = document.createElement('div');
  actions.className = 'story-toolbar__actions';

  const audio = createButton('story-audio', 'Play narration');
  audio.innerHTML = PLAY_ICON + PAUSE_ICON;
  audio.dataset.playing = 'false';
  audio.addEventListener('click', callbacks.onToggleAudio);

  const indicator = document.createElement('span');
  indicator.className = 'story-page-indicator';

  const audioStatus = document.createElement('span');
  audioStatus.className = 'story-visually-hidden';
  audioStatus.setAttribute('role', 'status');
  audioStatus.setAttribute('aria-live', 'polite');

  actions.append(audio);
  footer.append(home, actions, indicator);

  const pageAnnouncement = document.createElement('div');
  pageAnnouncement.className = 'story-visually-hidden';
  pageAnnouncement.setAttribute('aria-live', 'polite');
  pageAnnouncement.setAttribute('aria-atomic', 'true');

  const glossaryPopover = document.createElement('div');
  glossaryPopover.id = 'story-glossary-popover';
  glossaryPopover.className = 'story-glossary-popover';
  glossaryPopover.popover = 'auto';
  const glossaryPopoverText = document.createElement('p');
  glossaryPopoverText.className = 'story-glossary-popover__text';
  const glossaryPopoverArrow = document.createElement('span');
  glossaryPopoverArrow.className = 'story-glossary-popover__arrow';
  glossaryPopoverArrow.setAttribute('aria-hidden', 'true');
  glossaryPopover.append(glossaryPopoverText, glossaryPopoverArrow);
  let glossaryAnchor: HTMLButtonElement | null = null;

  function glossaryPopoverOpen(): boolean {
    try {
      return glossaryPopover.matches(':popover-open');
    } catch {
      return false;
    }
  }

  function hideGlossary(): void {
    glossaryAnchor?.setAttribute('aria-expanded', 'false');
    glossaryAnchor = null;
    if (glossaryPopoverOpen()) {
      glossaryPopover.hidePopover();
    }
  }

  function placeGlossary(anchor: HTMLElement): void {
    const anchorRect = anchor.getBoundingClientRect();
    const popoverRect = glossaryPopover.getBoundingClientRect();
    const margin = 8;
    const arrowWidth = 12;
    const arrowReach = arrowWidth / 2;
    const nudge = 4;
    const style = getComputedStyle(anchor);
    const paddingTop = Number.parseFloat(style.paddingTop) || 0;
    const paddingBottom = Number.parseFloat(style.paddingBottom) || 0;
    const fontSize = Number.parseFloat(style.fontSize) || 0;
    const lineHeight = Number.parseFloat(style.lineHeight);
    const leading = Number.isFinite(lineHeight)
      ? Math.max(0, (lineHeight - fontSize) / 2)
      : 0;
    const textTop = anchorRect.top + paddingTop + leading;
    const textBottom = anchorRect.bottom - paddingBottom - leading;
    let placement: 'above' | 'below' = 'above';
    let top = textTop - popoverRect.height - arrowReach - nudge;
    if (top < margin) {
      placement = 'below';
      top = textBottom + arrowReach + nudge;
    }
    let left = anchorRect.left;
    if (left + popoverRect.width > window.innerWidth - margin) {
      left = window.innerWidth - margin - popoverRect.width;
    }
    left = Math.max(margin, left);
    const anchorCenter = anchorRect.left + anchorRect.width / 2;
    const arrowInset = 16;
    const maxArrowLeft = Math.max(
      arrowInset,
      popoverRect.width - arrowInset - arrowWidth,
    );
    const arrowLeft = Math.min(
      maxArrowLeft,
      Math.max(arrowInset, anchorCenter - left - arrowWidth / 2),
    );
    glossaryPopover.dataset.placement = placement;
    glossaryPopover.style.setProperty('--glossary-arrow-left', `${arrowLeft}px`);
    glossaryPopover.style.top = `${Math.max(margin, top)}px`;
    glossaryPopover.style.left = `${left}px`;
  }

  function glossaryAnchorVisible(anchor: HTMLElement): boolean {
    const anchorRect = anchor.getBoundingClientRect();
    const scrollRect = main.getBoundingClientRect();
    return (
      anchorRect.bottom > scrollRect.top && anchorRect.top < scrollRect.bottom
    );
  }

  function showGlossary(anchor: HTMLButtonElement): void {
    const definition = anchor.dataset.definition;
    if (!definition) {
      return;
    }
    text.querySelectorAll('.story-glossary').forEach((button) => {
      button.setAttribute('aria-expanded', 'false');
    });
    glossaryAnchor = anchor;
    anchor.setAttribute('aria-expanded', 'true');
    glossaryPopoverText.textContent = definition;
    if (
      typeof glossaryPopover.showPopover === 'function' &&
      !glossaryPopoverOpen()
    ) {
      glossaryPopover.showPopover();
    }
    placeGlossary(anchor);
  }

  text.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }
    const button = target.closest<HTMLButtonElement>('.story-glossary');
    if (!button || !text.contains(button)) {
      return;
    }
    if (glossaryAnchor === button && glossaryPopoverOpen()) {
      hideGlossary();
      return;
    }
    showGlossary(button);
  });

  glossaryPopover.addEventListener('toggle', (event) => {
    if (!(event instanceof ToggleEvent) || event.newState !== 'closed') {
      return;
    }
    glossaryAnchor?.setAttribute('aria-expanded', 'false');
    glossaryAnchor = null;
  });

  main.addEventListener('scroll', () => {
    if (!glossaryAnchor || !glossaryPopoverOpen()) {
      return;
    }
    if (!glossaryAnchorVisible(glossaryAnchor)) {
      hideGlossary();
      return;
    }
    placeGlossary(glossaryAnchor);
  });

  // Lives outside `main` so it stays pinned to the top corner of the cover.
  const library = options.libraryHref
    ? createLibraryLink(options.libraryHref)
    : null;

  container.replaceChildren(
    glossaryPopover,
    background,
    media,
    main,
    previous,
    next,
    footer,
    ...(library ? [library] : []),
    pageAnnouncement,
    audioStatus,
  );

  const sizeMap = buildSizeMap(book.sizeMap);
  const textFitter = createTextFitter(text, main);
  let renderedNarration: RenderedNarration | null = null;
  let activePageClasses: string[] = [];

  function syncToolbarHeight(): void {
    const height = footer.hidden ? 0 : footer.offsetHeight;
    container.style.setProperty('--story-toolbar-height', `${height}px`);
  }

  const toolbarObserver =
    typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(syncToolbarHeight);
  toolbarObserver?.observe(footer);
  syncToolbarHeight();

  function setPageClasses(className?: string): void {
    for (const activeClass of activePageClasses) {
      container.classList.remove(activeClass);
    }
    activePageClasses = className?.split(/\s+/).filter(Boolean) ?? [];
    for (const activeClass of activePageClasses) {
      container.classList.add(activeClass);
    }
  }

  function setColors(backgroundColor?: string, textColor?: string): void {
    const usesPaper = !backgroundColor || backgroundColor === 'paper';
    const resolvedBackground = resolveColor(
      backgroundColor ?? '#fffaf0',
      book.palette,
    );
    const effectiveBackground = usesPaper
      ? `var(--story-paper, ${resolvedBackground})`
      : resolvedBackground;
    background.style.backgroundColor = effectiveBackground;
    container.style.setProperty('--story-page-background', effectiveBackground);

    const usesInk = textColor === 'ink' || (!textColor && usesPaper);
    const resolvedText = textColor
      ? resolveColor(textColor, book.palette)
      : deriveTextColor(resolvedBackground);
    const effectiveText = usesInk
      ? `var(--story-ink, ${resolvedText})`
      : resolvedText;
    container.style.color = effectiveText;
    // Lets controls such as the cover's start button fill with the text colour.
    container.style.setProperty('--story-text-color', effectiveText);
  }

  function showReadingControls(visible: boolean): void {
    previous.hidden = !visible;
    next.hidden = !visible;
    footer.hidden = !visible;
    if (library) {
      library.hidden = visible;
    }
    syncToolbarHeight();
  }

  function renderOpening(opening: OpeningScreen): void {
    hideGlossary();
    renderedNarration?.clear();
    renderedNarration = null;
    setPageClasses();
    setColors(opening.background, opening.color);
    renderMedia(media, []);
    text.replaceChildren();
    text.className = 'story-text story-opening';
    delete container.dataset.page;
    delete container.dataset.layout;
    delete container.dataset.textAlign;
    delete container.dataset.verticalAlign;
    delete container.dataset.credits;
    container.dataset.opening = 'true';
    showReadingControls(false);

    // Cover illustration, title and credits come before the start button.
    if (opening.media) {
      const illustration = document.createElement('img');
      illustration.className = 'story-opening__media';
      illustration.src = opening.media.src;
      illustration.alt = opening.media.alt;
      text.appendChild(illustration);
    }

    const heading = document.createElement('h1');
    heading.className = 'story-opening__title';
    heading.textContent = opening.title ?? book.title;
    text.appendChild(heading);

    if (opening.subtitle) {
      const subtitle = document.createElement('p');
      subtitle.className = 'story-opening__subtitle';
      subtitle.textContent = opening.subtitle;
      text.appendChild(subtitle);
    }

    const credits = book.credits;
    if (credits?.reader && credits.recordingHref) {
      const narrator = document.createElement('p');
      narrator.className = 'story-opening__narrator';
      narrator.append(
        'Narrated by ',
        createExternalLink(credits.recordingHref, credits.reader),
        ' for LibriVox',
      );
      text.appendChild(narrator);
    }

    const start = createButton('story-start', opening.startLabel ?? 'Begin');
    start.textContent = opening.startLabel ?? 'Begin';
    start.addEventListener('click', callbacks.onStart, { once: true });
    text.appendChild(start);

    main.scrollTop = 0;
  }

  function renderPage(
    page: NormalizedPage,
    pageIndex: number,
    direction: PageDirection,
  ): void {
    const update = () => {
      delete container.dataset.opening;
      delete container.dataset.credits;
      container.dataset.page = page.id;
      container.dataset.layout = page.layout ?? 'full';
      container.dataset.textAlign = page.textAlign ?? 'left';
      container.dataset.verticalAlign = page.verticalAlign ?? 'center';
      text.className = 'story-text';
      setPageClasses(page.className);
      setColors(page.background, page.color);
      renderMedia(media, page.media ?? []);
      showReadingControls(true);

      hideGlossary();
      renderedNarration?.clear();
      renderedNarration = renderNarratedBlocks({
        container: text,
        blocks: page.blocks,
        timings: page.audio?.wordTimings ?? [],
        sizeMap,
        scrollContainer: main,
        overlay: footer,
        ...(options.glossary ? { glossary: options.glossary } : {}),
      });

      main.scrollTop = 0;
      previous.disabled = pageIndex === 0;
      next.disabled =
        pageIndex === book.pages.length - 1 && book.credits === undefined;
      audio.hidden = page.audio === undefined;
      indicator.textContent = `${pageIndex + 1} / ${book.pages.length}`;
      pageAnnouncement.textContent = `Page ${pageIndex + 1} of ${book.pages.length}`;
      textFitter.fit();
    };

    withPageTransition(update, direction);
  }

  function renderCredits(direction: PageDirection): void {
    const update = () => {
      hideGlossary();
      renderedNarration?.clear();
      renderedNarration = null;
      setPageClasses();
      setColors(book.opening?.background ?? '#fffaf0', book.opening?.color);
      renderMedia(media, []);
      text.replaceChildren();
      text.className = 'story-text story-credits';
      delete container.dataset.page;
      delete container.dataset.layout;
      delete container.dataset.textAlign;
      delete container.dataset.verticalAlign;
      delete container.dataset.opening;
      container.dataset.credits = 'true';

      previous.hidden = false;
      previous.disabled = false;
      next.hidden = true;
      footer.hidden = true;
      if (library) {
        library.hidden = false;
      }
      syncToolbarHeight();

      const heading = document.createElement('h1');
      heading.className = 'story-credits__title';
      heading.textContent = 'Credits';
      text.appendChild(heading);

      if (book.attribution) {
        const publication = document.createElement('p');
        publication.textContent = book.attribution;
        text.appendChild(publication);
      }

      const credits = book.credits;
      if (credits) {
        const prepared = document.createElement('p');
        prepared.append(`${credits.text} `);
        prepared.appendChild(
          createExternalLink(credits.href, 'Project Gutenberg'),
        );
        prepared.append('.');
        text.appendChild(prepared);

        if (credits.reader && credits.recording && credits.recordingHref) {
          const narration = document.createElement('p');
          narration.append(`Read by ${credits.reader} for LibriVox, in `);
          narration.appendChild(
            createExternalLink(credits.recordingHref, credits.recording),
          );
          narration.append('.');
          text.appendChild(narration);
        }
      }

      if (book.allowRestart !== false) {
        const again = createButton('story-start', 'Read again');
        again.textContent = 'Read again';
        again.addEventListener('click', callbacks.onRestart);
        text.appendChild(again);
      }

      main.scrollTop = 0;
      pageAnnouncement.textContent = 'Credits';
    };

    withPageTransition(update, direction);
  }

  function setAudioState(state: Readonly<AudioPlayerState>): void {
    audio.dataset.playing = String(state.isPlaying);
    audio.setAttribute(
      'aria-label',
      state.isPlaying ? 'Pause narration' : 'Play narration',
    );
    audio.title = state.isPlaying ? 'Pause narration' : 'Play narration';
    audio.dataset.buffering = String(state.isBuffering);
    audio.setAttribute('aria-pressed', String(state.isPlaying));
    audioStatus.textContent =
      state.error ?? (state.isBuffering ? 'Buffering narration' : '');
  }

  return {
    renderOpening,
    renderPage,
    renderCredits,
    setAudioState,
    updateNarration(currentTimeMs) {
      renderedNarration?.update(currentTimeMs);
    },
    destroy() {
      hideGlossary();
      renderedNarration?.clear();
      textFitter.destroy();
      toolbarObserver?.disconnect();
      container.replaceChildren();
      container.classList.remove('story-engine', ...activePageClasses);
      delete container.dataset.book;
      delete container.dataset.page;
      delete container.dataset.opening;
      delete container.dataset.credits;
      delete container.dataset.layout;
      delete container.dataset.textAlign;
      delete container.dataset.verticalAlign;
      container.style.removeProperty('color');
      container.style.removeProperty('--story-toolbar-height');
    },
  };
}
