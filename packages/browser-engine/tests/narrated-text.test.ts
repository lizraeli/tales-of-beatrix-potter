import { describe, expect, it } from 'vitest';

import { renderNarratedBlocks } from '../src/narrated-text';
import { findActiveWordIndex } from '../src/timings';
import { makeBook } from './fixtures';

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
});
