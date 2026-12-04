import { afterEach, describe, expect, it, vi } from 'vitest';

import type { Glossary } from '@story-engine/book-schema';

import { renderNarratedBlocks } from '../src/narrated-text';
import { findActiveWordIndex } from '../src/timings';
import { makeBook } from './fixtures';

afterEach(() => {
  vi.restoreAllMocks();
});

function mockRect(
  element: HTMLElement,
  rect: Pick<DOMRect, 'top' | 'bottom'>,
): void {
  vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({
    x: 0,
    y: rect.top,
    width: 100,
    height: rect.bottom - rect.top,
    top: rect.top,
    right: 100,
    bottom: rect.bottom,
    left: 0,
    toJSON() {
      return {};
    },
  });
}

describe('narrated text', () => {
  it('finds active words using half-open timing ranges', () => {
    const timings = makeBook({ audio: true }).pages[0]!.audio!.wordTimings;

    expect(findActiveWordIndex(timings, 149)).toBe(-1);
    expect(findActiveWordIndex(timings, 150)).toBe(0);
    expect(findActiveWordIndex(timings, 399)).toBe(0);
    expect(findActiveWordIndex(timings, 400)).toBe(-1);
    expect(findActiveWordIndex(timings, 450)).toBe(1);
  });

  it('treats a zero-length word as active at its start time', () => {
    expect(
      findActiveWordIndex(
        [{ charStart: 0, charEnd: 1, startMs: 200, endMs: 200 }],
        200,
      ),
    ).toBe(0);
    expect(
      findActiveWordIndex(
        [{ charStart: 0, charEnd: 1, startMs: 200, endMs: 200 }],
        201,
      ),
    ).toBe(-1);
  });

  it('preserves inline formatting while activating timed spans', () => {
    const page = makeBook({ audio: true }).pages[0]!;
    const container = document.createElement('article');
    const scrollContainer = document.createElement('main');
    scrollContainer.appendChild(container);

    const narration = renderNarratedBlocks({
      container,
      blocks: page.blocks,
      timings: page.audio!.wordTimings,
      sizeMap: { body: '20px' },
      scrollContainer,
    });

    expect(container.textContent).toBe('Hello world.');
    expect(container.querySelectorAll('.story-word')).toHaveLength(2);
    expect(container.querySelector('strong .story-word')).toBeNull();
    expect(container.querySelector('.story-word strong')?.textContent).toBe(
      'world.',
    );

    narration.update(500);
    expect(
      container.querySelector('[data-word-index="1"]')?.classList,
    ).toContain('story-word--active');

    narration.update(900);
    expect(container.querySelector('.story-word--active')).toBeNull();
  });

  it('underlines a glossary word without changing the page text or the highlight', () => {
    const page = makeBook({ audio: true }).pages[0]!;
    const container = document.createElement('article');
    const scrollContainer = document.createElement('main');
    scrollContainer.appendChild(container);
    const glossary: Glossary = {
      stories: ['test-book'],
      entries: [
        {
          word: 'world',
          definition: 'The earth.',
          example: 'Hello world.',
          confidence: 'high',
          confidenceNote: '',
          firstSeenIn: 'test-book',
        },
      ],
    };

    const narration = renderNarratedBlocks({
      container,
      blocks: page.blocks,
      timings: page.audio!.wordTimings,
      sizeMap: { body: '20px' },
      scrollContainer,
      glossary,
    });

    const button = container.querySelector('button.story-glossary');
    expect(container.textContent).toBe('Hello world.');
    expect(button?.textContent).toBe('world');
    expect(button?.getAttribute('aria-expanded')).toBe('false');
    expect(button?.nextSibling?.textContent).toBe('.');

    narration.update(500);
    expect(button?.querySelector('.story-word--active')?.textContent).toBe(
      'world',
    );
  });

  it('scrolls a word into view when it sits behind the overlay', () => {
    const page = makeBook({ audio: true }).pages[0]!;
    const container = document.createElement('article');
    const scrollContainer = document.createElement('main');
    const overlay = document.createElement('footer');
    scrollContainer.appendChild(container);

    const narration = renderNarratedBlocks({
      container,
      blocks: page.blocks,
      timings: page.audio!.wordTimings,
      sizeMap: { body: '20px' },
      scrollContainer,
      overlay,
    });

    const word = container.querySelector<HTMLElement>('[data-word-index="1"]')!;
    const scrollIntoView = vi.fn();
    word.scrollIntoView = scrollIntoView;
    mockRect(scrollContainer, { top: 0, bottom: 800 });
    mockRect(overlay, { top: 700, bottom: 800 });
    mockRect(word, { top: 720, bottom: 748 });

    narration.update(500);
    expect(scrollIntoView).toHaveBeenCalledWith({
      block: 'center',
      behavior: 'smooth',
    });
  });

  it('leaves a word in place when it is above the overlay', () => {
    const page = makeBook({ audio: true }).pages[0]!;
    const container = document.createElement('article');
    const scrollContainer = document.createElement('main');
    const overlay = document.createElement('footer');
    scrollContainer.appendChild(container);

    const narration = renderNarratedBlocks({
      container,
      blocks: page.blocks,
      timings: page.audio!.wordTimings,
      sizeMap: { body: '20px' },
      scrollContainer,
      overlay,
    });

    const word = container.querySelector<HTMLElement>('[data-word-index="1"]')!;
    const scrollIntoView = vi.fn();
    word.scrollIntoView = scrollIntoView;
    mockRect(scrollContainer, { top: 0, bottom: 800 });
    mockRect(overlay, { top: 700, bottom: 800 });
    mockRect(word, { top: 400, bottom: 428 });

    narration.update(500);
    expect(scrollIntoView).not.toHaveBeenCalled();
  });
});
