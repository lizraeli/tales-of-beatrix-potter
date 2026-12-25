import { afterEach, describe, expect, it, vi } from 'vitest';

import type { Glossary } from '@story-engine/book-schema';

import { AudioPlayer } from '../src/audio-player';
import { createStoryEngine, type StoryEngine } from '../src/controller';
import { ScreenWakeLock } from '../src/screen-wake-lock';
import { makeBook } from './fixtures';

const engines: StoryEngine[] = [];

afterEach(() => {
  vi.useRealTimers();
  for (const engine of engines.splice(0)) {
    engine.destroy();
  }
  document.body.replaceChildren();
  history.replaceState(null, '', '/');
});

function createContainer(): HTMLElement {
  const container = document.createElement('div');
  document.body.appendChild(container);
  return container;
}

describe('story controller', () => {
  it('shows a glossary definition without turning the page and closes it on page turn', () => {
    const container = createContainer();
    const glossary: Glossary = {
      stories: ['test-book'],
      entries: [
        {
          word: 'world',
          definition: 'The earth.',
          example: 'Hello world.',
          confidence: 'medium',
          confidenceNote: 'Could also refer to a single planet.',
          firstSeenIn: 'test-book',
        },
      ],
    };
    const engine = createStoryEngine({
      container,
      book: makeBook(),
      glossary,
    });
    engines.push(engine);
    engine.start();

    const button = container.querySelector<HTMLButtonElement>('.story-glossary');
    expect(button?.textContent).toBe('world');
    button?.click();

    expect(engine.getState().pageId).toBe('page-1');
    const popover = container.querySelector<HTMLElement>('.story-glossary-popover');
    expect(popover?.textContent).toBe('The earth.');
    expect(popover?.textContent).not.toContain('Could also refer');
    expect(popover?.dataset.placement === 'above' || popover?.dataset.placement === 'below').toBe(
      true,
    );
    expect(popover?.style.getPropertyValue('--glossary-arrow-left')).not.toBe('');
    expect(button?.getAttribute('aria-expanded')).toBe('true');

    container.querySelector<HTMLButtonElement>('.story-nav--next')?.click();
    expect(engine.getState().pageId).toBe('page-2');
    expect(button?.getAttribute('aria-expanded')).toBe('false');
  });

  it('gates navigation behind the opening then uses edge buttons', () => {
    const container = createContainer();
    const engine = createStoryEngine({
      container,
      book: makeBook({ opening: true }),
    });
    engines.push(engine);
    engine.start();

    expect(engine.getState()).toEqual({
      started: false,
      pageIndex: null,
      pageId: null,
    });
    expect(container.querySelector('.story-opening__title')?.textContent).toBe(
      'Test Book',
    );
    expect(container.querySelector('.story-library')).toBeNull();
    expect(
      container.querySelector<HTMLButtonElement>('.story-nav--next')?.hidden,
    ).toBe(true);

    container.querySelector<HTMLButtonElement>('.story-start')?.click();
    expect(engine.getState().pageId).toBe('page-1');
    expect(location.hash).toBe('#page-1');

    container.querySelector<HTMLButtonElement>('.story-nav--next')?.click();
    expect(engine.getState().pageId).toBe('page-2');
    expect(container.querySelector('img')?.alt).toBe('The second page');

    container.querySelector<HTMLButtonElement>('.story-nav--previous')?.click();
    expect(engine.getState().pageId).toBe('page-1');
  });

  it('links the cover back to the library when libraryHref is set', () => {
    const container = createContainer();
    const engine = createStoryEngine({
      container,
      book: makeBook({ opening: true }),
      libraryHref: '/',
    });
    engines.push(engine);
    engine.start();

    const library =
      container.querySelector<HTMLAnchorElement>('.story-library');
    expect(library?.textContent).toBe('All stories');
    expect(library?.getAttribute('href')).toBe('/');
    // It sits in the top corner, outside the scrolling cover text.
    expect(library?.closest('.story-main')).toBeNull();
    expect(library?.hidden).toBe(false);

    container.querySelector<HTMLButtonElement>('.story-start')?.click();
    expect(library?.hidden).toBe(true);

    engine.home();
    expect(library?.hidden).toBe(false);
  });

  it('places the cover illustration above the title and start button', () => {
    const container = createContainer();
    const book = makeBook({ opening: true });
    book.opening!.media = {
      type: 'image',
      role: 'illustration',
      src: './images/cover.png',
      alt: 'Cover illustration',
    };
    const engine = createStoryEngine({ container, book });
    engines.push(engine);
    engine.start();

    const order = Array.from(
      container.querySelector('.story-opening')!.children,
    ).map((child) => child.className);
    expect(order[0]).toBe('story-opening__media');
    expect(order[1]).toBe('story-opening__title');
    expect(order.at(-1)).toBe('story-start');
  });

  it('clears page layout attributes when returning to the cover', () => {
    const container = createContainer();
    const book = makeBook({ opening: true });
    // @ts-expect-error - we're mutating the book for the test
    book.pages[0] = {
      ...book.pages[0]!,
      layout: 'illustrated',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: './images/page.png',
          alt: 'Page illustration',
        },
      ],
    };
    const engine = createStoryEngine({ container, book });
    engines.push(engine);
    engine.start();

    container.querySelector<HTMLButtonElement>('.story-start')?.click();
    expect(container.dataset.layout).toBe('illustrated');

    engine.home();

    expect(container.dataset.opening).toBe('true');
    expect(container.dataset.layout).toBeUndefined();
    expect(container.dataset.textAlign).toBeUndefined();
    expect(container.dataset.verticalAlign).toBeUndefined();
    expect(container.dataset.page).toBeUndefined();
  });

  it('sets data-layout to illustrated for illustrated pages', () => {
    const container = createContainer();
    const book = makeBook();
    // @ts-expect-error - we're mutating the book for the test
    book.pages[0] = {
      ...book.pages[0]!,
      layout: 'illustrated',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: './images/page.png',
          alt: 'Page illustration',
        },
      ],
    };
    const engine = createStoryEngine({ container, book });
    engines.push(engine);
    engine.start();

    expect(container.dataset.layout).toBe('illustrated');
  });

  it('renders the opening illustration in the cover text flow', () => {
    const container = createContainer();
    const book = makeBook({ opening: true });
    book.opening!.media = {
      type: 'image',
      role: 'illustration',
      src: './images/cover.png',
      alt: 'Cover illustration',
    };
    const engine = createStoryEngine({ container, book });
    engines.push(engine);
    engine.start();

    const illustration = container.querySelector<HTMLImageElement>(
      '.story-opening__media',
    );
    expect(illustration?.getAttribute('src')).toBe('./images/cover.png');
    expect(illustration?.closest('.story-opening')).not.toBeNull();
    expect(container.querySelector('.story-media-layer img')).toBeNull();
  });

  it('supports stable deep links and keyboard navigation', () => {
    history.replaceState(null, '', '#page-2');
    const container = createContainer();
    const engine = createStoryEngine({ container, book: makeBook() });
    engines.push(engine);
    engine.start();

    expect(engine.getState().pageId).toBe('page-2');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    expect(engine.getState().pageId).toBe('page-1');

    const title = container.querySelector<HTMLButtonElement>('.story-title')!;
    title.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    expect(engine.getState().pageId).toBe('page-1');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
    expect(engine.getState().pageId).toBe('page-2');
  });

  it('exposes accessible controls and page announcements', () => {
    const container = createContainer();
    const engine = createStoryEngine({ container, book: makeBook() });
    engines.push(engine);
    engine.start();

    expect(
      container.querySelector('button[aria-label="Previous page"]'),
    ).not.toBeNull();
    expect(
      container.querySelector('button[aria-label="Next page"]'),
    ).not.toBeNull();
    expect(container.querySelector('[aria-live="polite"]')?.textContent).toBe(
      'Page 1 of 2',
    );
  });

  it('plays page audio and pauses it during navigation', async () => {
    class FakeAudio extends EventTarget {
      currentTime = 0;
      preload = '';
      readonly play = vi.fn(async () => undefined);
      readonly pause = vi.fn();
      readonly load = vi.fn();
      readonly removeAttribute = vi.fn();
    }
    const audio = new FakeAudio();
    const player = new AudioPlayer({
      createAudio: () => audio as unknown as HTMLAudioElement,
      requestFrame: () => 1,
      cancelFrame: () => undefined,
    });
    const container = createContainer();
    const engine = createStoryEngine({
      container,
      book: makeBook({ audio: true }),
      audioPlayer: player,
    });
    engines.push(engine);
    engine.start();

    const play = container.querySelector<HTMLButtonElement>('.story-audio')!;
    expect(play.hidden).toBe(false);
    expect(play.querySelectorAll('svg')).toHaveLength(2);
    expect(play.dataset.playing).toBe('false');
    play.click();
    await Promise.resolve();
    expect(audio.play).toHaveBeenCalled();
    expect(play.getAttribute('aria-pressed')).toBe('true');
    expect(play.dataset.playing).toBe('true');
    expect(play.getAttribute('aria-label')).toBe('Pause narration');

    container.querySelector<HTMLButtonElement>('.story-nav--next')?.click();
    expect(audio.pause).toHaveBeenCalled();
    expect(play.hidden).toBe(true);
  });

  it('keeps the screen awake while narration is playing', async () => {
    class FakeAudio extends EventTarget {
      currentTime = 0;
      preload = '';
      readonly play = vi.fn(async () => undefined);
      readonly pause = vi.fn();
      readonly load = vi.fn();
      readonly removeAttribute = vi.fn();
    }
    class FakeSentinel extends EventTarget {
      released = false;
      async release(): Promise<void> {
        this.released = true;
        this.dispatchEvent(new Event('release'));
      }
    }
    const sentinels: FakeSentinel[] = [];
    const request = vi.fn(async () => {
      const sentinel = new FakeSentinel();
      sentinels.push(sentinel);
      return sentinel;
    });
    const audio = new FakeAudio();
    const player = new AudioPlayer({
      createAudio: () => audio as unknown as HTMLAudioElement,
      requestFrame: () => 1,
      cancelFrame: () => undefined,
    });
    const screenWakeLock = new ScreenWakeLock({ request });
    const container = createContainer();
    const engine = createStoryEngine({
      container,
      book: makeBook({ audio: true }),
      audioPlayer: player,
      screenWakeLock,
    });
    engines.push(engine);
    engine.start();

    container.querySelector<HTMLButtonElement>('.story-audio')?.click();
    await Promise.resolve();
    await Promise.resolve();
    expect(request).toHaveBeenCalledTimes(1);
    expect(sentinels[0]?.released).toBe(false);

    container.querySelector<HTMLButtonElement>('.story-audio')?.click();
    await Promise.resolve();
    expect(sentinels[0]?.released).toBe(true);
  });

  it('auto-advances and keeps playing when a page slice ends', async () => {
    class FakeAudio extends EventTarget {
      currentTime = 0;
      preload = '';
      readonly play = vi.fn(async () => undefined);
      readonly pause = vi.fn();
      readonly load = vi.fn();
      readonly removeAttribute = vi.fn();
    }
    const audio = new FakeAudio();
    const frames: FrameRequestCallback[] = [];
    const player = new AudioPlayer({
      createAudio: () => audio as unknown as HTMLAudioElement,
      requestFrame: (callback) => {
        frames.push(callback);
        return frames.length;
      },
      cancelFrame: () => undefined,
    });
    const container = createContainer();
    const engine = createStoryEngine({
      container,
      book: makeBook({ audio: true, audioOnEveryPage: true }),
      audioPlayer: player,
      autoAdvanceOnAudioEnd: true,
    });
    engines.push(engine);
    engine.start();

    container.querySelector<HTMLButtonElement>('.story-audio')?.click();
    await Promise.resolve();
    expect(engine.getState().pageId).toBe('page-1');

    audio.currentTime = 0.95;
    frames.at(-1)?.(0);
    await Promise.resolve();

    expect(engine.getState().pageId).toBe('page-2');
    expect(player.state.isPlaying).toBe(true);
    expect(audio.currentTime).toBe(0.9);
    expect(
      container.querySelector<HTMLButtonElement>('.story-audio')?.hidden,
    ).toBe(false);

    audio.currentTime = 1.7;
    frames.at(-1)?.(0);
    await Promise.resolve();

    expect(engine.getState().pageId).toBe('page-2');
    expect(player.state.isPlaying).toBe(false);
  });

  it('waits autoAdvanceDelayMs before turning the page', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });

    class FakeAudio extends EventTarget {
      currentTime = 0;
      preload = '';
      readonly play = vi.fn(async () => undefined);
      readonly pause = vi.fn();
      readonly load = vi.fn();
      readonly removeAttribute = vi.fn();
    }
    const audio = new FakeAudio();
    const frames: FrameRequestCallback[] = [];
    const player = new AudioPlayer({
      createAudio: () => audio as unknown as HTMLAudioElement,
      requestFrame: (callback) => {
        frames.push(callback);
        return frames.length;
      },
      cancelFrame: () => undefined,
    });
    const container = createContainer();
    const engine = createStoryEngine({
      container,
      book: makeBook({ audio: true, audioOnEveryPage: true }),
      audioPlayer: player,
      autoAdvanceOnAudioEnd: true,
      autoAdvanceDelayMs: 500,
    });
    engines.push(engine);
    engine.start();

    container.querySelector<HTMLButtonElement>('.story-audio')?.click();
    await Promise.resolve();

    audio.currentTime = 0.95;
    frames.at(-1)?.(0);
    await Promise.resolve();

    expect(engine.getState().pageId).toBe('page-1');
    expect(player.state.isPlaying).toBe(false);

    await vi.advanceTimersByTimeAsync(499);
    expect(engine.getState().pageId).toBe('page-1');

    await vi.advanceTimersByTimeAsync(1);
    await Promise.resolve();

    expect(engine.getState().pageId).toBe('page-2');
    expect(player.state.isPlaying).toBe(true);
  });

  it('keeps the screen awake during the auto-advance wait', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });

    class FakeAudio extends EventTarget {
      currentTime = 0;
      preload = '';
      readonly play = vi.fn(async () => undefined);
      readonly pause = vi.fn();
      readonly load = vi.fn();
      readonly removeAttribute = vi.fn();
    }
    class FakeSentinel extends EventTarget {
      released = false;
      async release(): Promise<void> {
        this.released = true;
        this.dispatchEvent(new Event('release'));
      }
    }
    const sentinels: FakeSentinel[] = [];
    const request = vi.fn(async () => {
      const sentinel = new FakeSentinel();
      sentinels.push(sentinel);
      return sentinel;
    });
    const audio = new FakeAudio();
    const frames: FrameRequestCallback[] = [];
    const player = new AudioPlayer({
      createAudio: () => audio as unknown as HTMLAudioElement,
      requestFrame: (callback) => {
        frames.push(callback);
        return frames.length;
      },
      cancelFrame: () => undefined,
    });
    const container = createContainer();
    const engine = createStoryEngine({
      container,
      book: makeBook({ audio: true, audioOnEveryPage: true }),
      audioPlayer: player,
      screenWakeLock: new ScreenWakeLock({ request }),
      autoAdvanceOnAudioEnd: true,
      autoAdvanceDelayMs: 500,
    });
    engines.push(engine);
    engine.start();

    container.querySelector<HTMLButtonElement>('.story-audio')?.click();
    await Promise.resolve();
    await Promise.resolve();

    audio.currentTime = 0.95;
    frames.at(-1)?.(0);
    await Promise.resolve();

    expect(player.state.isPlaying).toBe(false);
    expect(sentinels[0]?.released).toBe(false);

    await vi.advanceTimersByTimeAsync(500);
    await Promise.resolve();
    expect(engine.getState().pageId).toBe('page-2');
    expect(player.state.isPlaying).toBe(true);
    expect(sentinels[0]?.released).toBe(false);
  });

  it('omits the opening narrator credit when only text credits are provided', () => {
    const container = createContainer();
    const engine = createStoryEngine({
      container,
      book: {
        ...makeBook({ opening: true }),
        credits: {
          text: 'Prepared for Project Gutenberg by Ada.',
          href: 'https://www.gutenberg.org/ebooks/1',
        },
      },
    });
    engines.push(engine);
    engine.start();

    expect(container.querySelector('.story-opening__narrator')).toBeNull();
  });

  it('credits the narrator on the cover and after the last page', () => {
    const container = createContainer();
    const engine = createStoryEngine({
      container,
      book: {
        ...makeBook({ opening: true }),
        attribution: 'First published in 1902.',
        credits: {
          text: 'Prepared for Project Gutenberg by Ada.',
          href: 'https://www.gutenberg.org/ebooks/1',
          reader: 'Ada Reader',
          recording: 'A Treasury',
          recordingHref: 'https://librivox.org/example/',
        },
      },
      libraryHref: '/',
    });
    engines.push(engine);
    engine.start();

    const narrator = container.querySelector('.story-opening__narrator');
    expect(narrator?.textContent).toBe('Narrated by Ada Reader for LibriVox');
    expect(narrator?.previousElementSibling?.className).toBe(
      'story-opening__subtitle',
    );
    expect(narrator?.nextElementSibling?.className).toBe('story-start');
    const recording = narrator?.querySelector('a');
    expect(recording?.textContent).toBe('Ada Reader');
    expect(recording?.getAttribute('href')).toBe('https://librivox.org/example/');
    expect(recording?.target).toBe('_blank');

    container.querySelector<HTMLButtonElement>('.story-start')?.click();
    container.querySelector<HTMLButtonElement>('.story-nav--next')?.click();
    expect(engine.getState().pageId).toBe('page-2');
    expect(
      container.querySelector<HTMLButtonElement>('.story-nav--next')?.disabled,
    ).toBe(false);

    container.querySelector<HTMLButtonElement>('.story-nav--next')?.click();
    expect(location.hash).toBe('#credits');
    expect(container.querySelector('.story-credits__title')?.textContent).toBe(
      'Credits',
    );
    expect(container.textContent).toContain('First published in 1902.');
    expect(container.textContent).toContain('Ada Reader');
    const source = container.querySelector<HTMLAnchorElement>(
      'a[href="https://www.gutenberg.org/ebooks/1"]',
    );
    expect(source?.textContent).toBe('Project Gutenberg');
    expect(source?.target).toBe('_blank');
    expect(
      container.querySelector<HTMLAnchorElement>('.story-library')?.hidden,
    ).toBe(false);
    expect(container.querySelector<HTMLElement>('.story-toolbar')?.hidden).toBe(
      true,
    );

    container.querySelector<HTMLButtonElement>('.story-nav--previous')?.click();
    expect(engine.getState().pageId).toBe('page-2');
    expect(container.querySelector('.story-credits')).toBeNull();

    container.querySelector<HTMLButtonElement>('.story-nav--next')?.click();
    container.querySelector<HTMLButtonElement>('.story-start')?.click();
    expect(engine.getState().pageId).toBe('page-1');
  });
});
