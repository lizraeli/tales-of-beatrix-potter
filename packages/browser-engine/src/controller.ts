import {
  assertValidBookManifest,
  type BookManifest,
  type Glossary,
  type NormalizedPage,
} from '@story-engine/book-schema';

import { AudioPlayer } from './audio-player.js';
import { prefetchNextPageMedia } from './prefetch-media.js';
import { createRenderer, type StoryRenderer } from './renderer.js';
import { ScreenWakeLock } from './screen-wake-lock.js';
import type { PageDirection } from './view-transition.js';

export type StoryEngineOptions = {
  container: HTMLElement;
  book: unknown;
  audioPlayer?: AudioPlayer;
  screenWakeLock?: ScreenWakeLock;
  autoAdvanceOnAudioEnd?: boolean;
  autoAdvanceDelayMs?: number;
  libraryHref?: string;
  glossary?: Glossary;
};

export type StoryEngineState = {
  started: boolean;
  pageIndex: number | null;
  pageId: string | null;
};

export type StoryEngine = {
  start: () => void;
  next: () => void;
  previous: () => void;
  goTo: (pageId: string) => void;
  home: () => void;
  restart: () => void;
  getState: () => StoryEngineState;
  destroy: () => void;
};

function isInteractiveTarget(target: EventTarget | null): boolean {
  return (
    target instanceof Element &&
    target.closest(
      'button, a, input, textarea, select, [contenteditable="true"]',
    ) !== null
  );
}

export function createStoryEngine({
  container,
  book: input,
  audioPlayer = new AudioPlayer(),
  screenWakeLock = new ScreenWakeLock(),
  autoAdvanceOnAudioEnd = false,
  autoAdvanceDelayMs,
  libraryHref,
  glossary,
}: StoryEngineOptions): StoryEngine {
  assertValidBookManifest(input);
  const book: BookManifest = input;
  const tracksById = new Map(
    (book.audioTracks ?? []).map((track) => [track.id, track]),
  );

  let started = false;
  let showingCredits = false;
  let currentPageIndex: number | null = null;
  let hasStartedController = false;
  let renderer: StoryRenderer;
  let autoAdvanceTimer: ReturnType<typeof setTimeout> | null = null;

  function updateWakeLock(): void {
    if (audioPlayer.state.isPlaying || autoAdvanceTimer !== null) {
      screenWakeLock.acquire();
    } else {
      screenWakeLock.release();
    }
  }

  function clearAutoAdvanceTimer(): void {
    if (autoAdvanceTimer === null) {
      return;
    }
    clearTimeout(autoAdvanceTimer);
    autoAdvanceTimer = null;
    updateWakeLock();
  }

  function pageIndexFromHash(): number | 'credits' | null {
    const rawId = window.location.hash.slice(1);
    if (!rawId) {
      return null;
    }
    let pageId: string;
    try {
      pageId = decodeURIComponent(rawId);
    } catch {
      return null;
    }
    const index = book.pages.findIndex((page) => page.id === pageId);
    if (index >= 0) {
      return index;
    }
    if (pageId === 'credits' && book.credits) {
      return 'credits';
    }
    return null;
  }

  function replaceHash(pageId: string | null): void {
    const url = pageId
      ? `#${encodeURIComponent(pageId)}`
      : `${window.location.pathname}${window.location.search}`;
    history.replaceState(null, '', url);
  }

  function audioSegmentForPage(page: NormalizedPage) {
    if (!page.audio) {
      return null;
    }
    const track = tracksById.get(page.audio.trackId);
    if (!track) {
      return null;
    }
    return {
      src: track.src,
      startMs: page.audio.startMs,
      endMs: page.audio.endMs,
    };
  }

  function renderPageAt(
    pageIndex: number,
    requestedDirection?: PageDirection,
    updateHash = true,
    play = false,
  ): void {
    clearAutoAdvanceTimer();
    showingCredits = false;
    if (!started || pageIndex < 0 || pageIndex >= book.pages.length) {
      return;
    }

    const previousIndex = currentPageIndex;
    const direction =
      requestedDirection ??
      (previousIndex === null
        ? 'none'
        : pageIndex > previousIndex
          ? 'forward'
          : pageIndex < previousIndex
            ? 'backward'
            : 'none');
    const page = book.pages[pageIndex]!;
    const segment = audioSegmentForPage(page);

    renderer.renderPage(page, pageIndex, direction);
    currentPageIndex = pageIndex;
    audioPlayer.setSegment(segment, { play: play && segment !== null });
    prefetchNextPageMedia(book, pageIndex);

    if (updateHash) {
      replaceHash(page.id);
    }
  }

  function handleSegmentEnd(): void {
    if (!autoAdvanceOnAudioEnd || currentPageIndex === null) {
      return;
    }

    const fromIndex = currentPageIndex;
    const nextIndex = fromIndex + 1;
    if (nextIndex >= book.pages.length) {
      return;
    }

    const delayMs =
      typeof autoAdvanceDelayMs === 'number' &&
      Number.isFinite(autoAdvanceDelayMs)
        ? Math.max(0, autoAdvanceDelayMs)
        : 0;

    const advance = (): void => {
      autoAdvanceTimer = null;
      if (currentPageIndex !== fromIndex) {
        return;
      }
      renderPageAt(nextIndex, 'forward', true, true);
    };

    if (delayMs === 0) {
      advance();
      return;
    }

    clearAutoAdvanceTimer();
    autoAdvanceTimer = setTimeout(advance, delayMs);
  }

  function begin(): void {
    if (started) {
      return;
    }
    started = true;
    renderPageAt(0, 'none');
  }

  function openCredits(
    direction: PageDirection = 'forward',
    updateHash = true,
  ): void {
    clearAutoAdvanceTimer();
    showingCredits = true;
    currentPageIndex = book.pages.length - 1;
    audioPlayer.setSegment(null);
    renderer.renderCredits(direction);
    if (updateHash) {
      replaceHash('credits');
    }
  }

  function next(): void {
    if (currentPageIndex === null || showingCredits) {
      return;
    }
    if (currentPageIndex >= book.pages.length - 1) {
      if (book.credits) {
        openCredits('forward');
      }
      return;
    }
    renderPageAt(currentPageIndex + 1, 'forward');
  }

  function previous(): void {
    if (showingCredits && currentPageIndex !== null) {
      renderPageAt(currentPageIndex, 'backward');
      return;
    }
    if (currentPageIndex === null) {
      return;
    }
    renderPageAt(currentPageIndex - 1, 'backward');
  }

  function home(): void {
    clearAutoAdvanceTimer();
    showingCredits = false;
    audioPlayer.setSegment(null);
    currentPageIndex = null;
    replaceHash(null);

    if (book.opening) {
      started = false;
      renderer.renderOpening(book.opening);
    } else {
      started = true;
      renderPageAt(0, 'none');
    }
  }

  function restart(): void {
    started = true;
    renderPageAt(0, 'backward');
  }

  function goTo(pageId: string): void {
    const pageIndex = book.pages.findIndex((page) => page.id === pageId);
    if (pageIndex < 0) {
      throw new RangeError(`Unknown page ID: ${pageId}`);
    }
    started = true;
    renderPageAt(pageIndex);
  }

  audioPlayer.onSegmentEnd = handleSegmentEnd;

  renderer = createRenderer(container, book, {
    onStart: begin,
    onPrevious: previous,
    onNext: next,
    onHome: home,
    onRestart: restart,
    onToggleAudio: () => {
      if (!audioPlayer.state.isPlaying) {
        screenWakeLock.acquire();
      }
      audioPlayer.toggle();
    },
  }, {
    ...(libraryHref ? { libraryHref } : {}),
    ...(glossary ? { glossary } : {}),
  });

  const unsubscribeAudio = audioPlayer.subscribe((state) => {
    renderer.setAudioState(state);
    renderer.updateNarration(state.currentTimeMs);
    updateWakeLock();
  });

  function handleKeyDown(event: KeyboardEvent): void {
    if (!started || isInteractiveTarget(event.target)) {
      return;
    }
    if (event.key === 'ArrowRight' || event.key === ' ') {
      event.preventDefault();
      next();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      previous();
    }
  }

  function handleHashChange(): void {
    const pageIndex = pageIndexFromHash();
    if (pageIndex === 'credits') {
      if (showingCredits) {
        return;
      }
      started = true;
      openCredits('none', false);
      return;
    }
    if (
      pageIndex === null ||
      (pageIndex === currentPageIndex && !showingCredits)
    ) {
      return;
    }
    started = true;
    renderPageAt(pageIndex, undefined, false);
  }

  function start(): void {
    if (hasStartedController) {
      return;
    }
    hasStartedController = true;
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('hashchange', handleHashChange);

    const deepLinkedPage = pageIndexFromHash();
    if (deepLinkedPage === 'credits') {
      started = true;
      openCredits('none', false);
    } else if (deepLinkedPage !== null) {
      started = true;
      renderPageAt(deepLinkedPage, 'none', false);
    } else if (book.opening) {
      renderer.renderOpening(book.opening);
    } else {
      started = true;
      renderPageAt(0, 'none');
    }
  }

  return {
    start,
    next,
    previous,
    goTo,
    home,
    restart,
    getState() {
      return {
        started,
        pageIndex: currentPageIndex,
        pageId:
          currentPageIndex === null ? null : book.pages[currentPageIndex]!.id,
      };
    },
    destroy() {
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('hashchange', handleHashChange);
      clearAutoAdvanceTimer();
      unsubscribeAudio();
      audioPlayer.destroy();
      screenWakeLock.destroy();
      renderer.destroy();
      hasStartedController = false;
    },
  };
}
