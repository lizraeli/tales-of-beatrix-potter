import {
  findGlossarySpans,
  narrationTextFromBlocks,
  type Glossary,
  type GlossarySpan,
  type InlineMark,
  type NormalizedTextBlock,
  type TextRun,
  type WordTiming,
} from '@story-engine/book-schema';

import { findActiveWordIndex } from './timings.js';
import { resolveSize } from './theme.js';

function markedNode(
  text: string,
  marks: readonly InlineMark[] | undefined,
): Node {
  let node: Node = document.createTextNode(text);
  for (const mark of marks ?? []) {
    const wrapper = document.createElement(mark === 'strong' ? 'strong' : 'em');
    wrapper.appendChild(node);
    node = wrapper;
  }

  return node;
}

const GLOSSARY_POPOVER_ID = 'story-glossary-popover';

type TextPiece = {
  text: string;
  absoluteStart: number;
  timingIndex: number;
  glossaryIndex: number;
};

function appendTextRun({
  container,
  run,
  runStart,
  timings,
  glossarySpans,
}: {
  container: HTMLElement;
  run: TextRun;
  runStart: number;
  timings: readonly WordTiming[];
  glossarySpans: readonly GlossarySpan[];
}): void {
  const runEnd = runStart + run.text.length;
  const boundaries = new Set([0, run.text.length]);

  for (const timing of timings) {
    if (timing.charEnd <= runStart || timing.charStart >= runEnd) {
      continue;
    }

    boundaries.add(Math.max(0, timing.charStart - runStart));
    boundaries.add(Math.min(run.text.length, timing.charEnd - runStart));
  }
  for (const span of glossarySpans) {
    if (span.end <= runStart || span.start >= runEnd) {
      continue;
    }
    boundaries.add(Math.max(0, span.start - runStart));
    boundaries.add(Math.min(run.text.length, span.end - runStart));
  }

  const pieces: TextPiece[] = [];
  const sortedBoundaries = [...boundaries].sort((left, right) => left - right);
  for (let index = 0; index < sortedBoundaries.length - 1; index += 1) {
    const start = sortedBoundaries[index]!;
    const end = sortedBoundaries[index + 1]!;
    const text = run.text.slice(start, end);
    if (text.length === 0) {
      continue;
    }
    const absoluteStart = runStart + start;
    const timingIndex = timings.findIndex(
      (timing) =>
        absoluteStart >= timing.charStart && absoluteStart < timing.charEnd,
    );
    const glossaryIndex = glossarySpans.findIndex(
      (span) => absoluteStart >= span.start && absoluteStart < span.end,
    );
    pieces.push({ text, absoluteStart, timingIndex, glossaryIndex });
  }

  let group: TextPiece[] = [];
  function flushGroup(): void {
    if (group.length === 0) {
      return;
    }
    appendGlossaryGroup({ container, pieces: group, marks: run.marks, glossarySpans });
    group = [];
  }

  for (const piece of pieces) {
    if (piece.glossaryIndex < 0) {
      flushGroup();
      appendPlainPiece({ container, piece, marks: run.marks });
      continue;
    }
    if (group.length > 0 && group[0]!.glossaryIndex !== piece.glossaryIndex) {
      flushGroup();
    }
    group.push(piece);
  }
  flushGroup();
}

function appendPlainPiece({
  container,
  piece,
  marks,
}: {
  container: HTMLElement;
  piece: TextPiece;
  marks: readonly InlineMark[] | undefined;
}): void {
  if (piece.timingIndex < 0) {
    container.appendChild(markedNode(piece.text, marks));
    return;
  }

  const span = document.createElement('span');
  span.className = 'story-word';
  span.dataset.wordIndex = String(piece.timingIndex);
  span.appendChild(markedNode(piece.text, marks));
  container.appendChild(span);
}

function appendGlossaryGroup({
  container,
  pieces,
  marks,
  glossarySpans,
}: {
  container: HTMLElement;
  pieces: readonly TextPiece[];
  marks: readonly InlineMark[] | undefined;
  glossarySpans: readonly GlossarySpan[];
}): void {
  const glossaryIndex = pieces[0]?.glossaryIndex ?? -1;
  const span = glossarySpans[glossaryIndex];
  if (!span) {
    return;
  }

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'story-glossary';
  button.dataset.definition = span.definition;
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-controls', GLOSSARY_POPOVER_ID);
  for (const piece of pieces) {
    appendPlainPiece({ container: button, piece, marks });
  }
  container.appendChild(button);
}

function createBlockElement(block: NormalizedTextBlock): HTMLElement {
  if (block.kind === 'heading') {
    return document.createElement('h2');
  }

  if (block.kind === 'quote') {
    return document.createElement('blockquote');
  }

  return document.createElement('p');
}

export type RenderedNarration = {
  update: (currentTimeMs: number) => void;
  clear: () => void;
};

function readingBottom({
  scrollContainer,
  overlay,
}: {
  scrollContainer: HTMLElement;
  overlay?: HTMLElement | undefined;
}): number {
  const scrollBottom = scrollContainer.getBoundingClientRect().bottom;
  if (!overlay || overlay.hidden) {
    return scrollBottom - 50;
  }

  return Math.min(scrollBottom - 50, overlay.getBoundingClientRect().top);
}

export function renderNarratedBlocks({
  container,
  blocks,
  timings,
  sizeMap,
  scrollContainer,
  overlay,
  glossary,
}: {
  container: HTMLElement;
  blocks: readonly NormalizedTextBlock[];
  timings: readonly WordTiming[];
  sizeMap: Readonly<Record<string, string>>;
  scrollContainer: HTMLElement;
  overlay?: HTMLElement;
  glossary?: Glossary;
}): RenderedNarration {
  container.replaceChildren();
  const glossarySpans = glossary
    ? findGlossarySpans({
        pageText: narrationTextFromBlocks(blocks),
        glossary,
      })
    : [];
  let characterOffset = 0;

  blocks.forEach((block, blockIndex) => {
    const element = createBlockElement(block);
    element.className = `story-block story-block--${block.kind}`;
    const fontSize = resolveSize(block.size, sizeMap);
    element.style.fontSize = fontSize;
    element.dataset.baseFontSize = fontSize;
    if (block.weight !== undefined) {
      element.style.fontWeight = String(block.weight);
    }
    if (block.align) {
      element.style.textAlign = block.align;
    }
    if (block.uppercase) {
      element.style.textTransform = 'uppercase';
    }
    if (block.nowrap) {
      element.dataset.nowrap = 'true';
    }
    if (block.fill) {
      element.dataset.fill = 'true';
    }

    for (const content of block.content) {
      if (content.type === 'lineBreak') {
        element.appendChild(document.createElement('br'));
        characterOffset += 1;
      } else {
        appendTextRun({
          container: element,
          run: content,
          runStart: characterOffset,
          timings,
          glossarySpans,
        });
        characterOffset += content.text.length;
      }
    }

    container.appendChild(element);
    if (blockIndex < blocks.length - 1) {
      characterOffset += 2;
    }
  });

  let activeIndex = -1;

  function setActive(index: number, active: boolean): void {
    if (index < 0) {
      return;
    }

    container
      .querySelectorAll<HTMLElement>(`[data-word-index="${index}"]`)
      .forEach((element) =>
        element.classList.toggle('story-word--active', active),
      );
  }

  return {
    update(currentTimeMs) {
      const nextIndex = findActiveWordIndex(timings, currentTimeMs);
      if (nextIndex === activeIndex) {
        return;
      }

      setActive(activeIndex, false);
      activeIndex = nextIndex;
      setActive(activeIndex, true);

      const activeElement = container.querySelector<HTMLElement>(
        `[data-word-index="${activeIndex}"]`,
      );
      if (
        !activeElement ||
        typeof activeElement.scrollIntoView !== 'function'
      ) {
        return;
      }

      const activeRect = activeElement.getBoundingClientRect();
      const scrollRect = scrollContainer.getBoundingClientRect();
      if (
        activeRect.top < scrollRect.top ||
        activeRect.bottom > readingBottom({ scrollContainer, overlay })
      ) {
        activeElement.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    },
    clear() {
      setActive(activeIndex, false);
      activeIndex = -1;
    },
  };
}
