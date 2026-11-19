import {
  BOOK_SCHEMA_VERSION,
  type BookCredits,
  type BookDefinition,
  type BookManifest,
  type InlineContent,
  type NormalizedInlineContent,
  type NormalizedPage,
  type NormalizedTextBlock,
  type OpeningScreen,
  type PageDefinition,
  type PageMedia,
  type TextBlock,
} from './types.js';
import { assertValidBookDefinition } from './validation.js';

export function defineBook<const T extends BookDefinition>(book: T): T {
  return book;
}

export function normalizeInlineContent(
  content: InlineContent,
): NormalizedInlineContent {
  if (typeof content === 'string') {
    return { type: 'text', text: content };
  }

  if (content.type === 'lineBreak') {
    return { type: 'lineBreak' };
  }

  return content.marks
    ? { type: 'text', text: content.text, marks: [...content.marks] }
    : { type: 'text', text: content.text };
}

export function normalizeBlock(block: TextBlock): NormalizedTextBlock {
  return {
    ...block,
    content: block.content.map(normalizeInlineContent),
  };
}

export function textFromBlock(block: NormalizedTextBlock): string {
  return block.content
    .map((content) => (content.type === 'lineBreak' ? '\n' : content.text))
    .join('');
}

export function narrationTextFromBlocks(
  blocks: readonly NormalizedTextBlock[],
): string {
  return blocks.map(textFromBlock).join('\n\n');
}

function cloneMedia(media: PageMedia): PageMedia {
  return { ...media };
}

function cloneOpening(opening: OpeningScreen): OpeningScreen {
  return {
    ...opening,
    ...(opening.media ? { media: { ...opening.media } } : {}),
  };
}

export function normalizePage(page: PageDefinition): NormalizedPage {
  const blocks = page.blocks.map(normalizeBlock);
  return {
    id: page.id,
    blocks,
    narrationText: narrationTextFromBlocks(blocks),
    ...(page.media ? { media: page.media.map(cloneMedia) } : {}),
    ...(page.background !== undefined ? { background: page.background } : {}),
    ...(page.color !== undefined ? { color: page.color } : {}),
    ...(page.className !== undefined ? { className: page.className } : {}),
    ...(page.layout !== undefined ? { layout: page.layout } : {}),
    ...(page.textAlign !== undefined ? { textAlign: page.textAlign } : {}),
    ...(page.verticalAlign !== undefined
      ? { verticalAlign: page.verticalAlign }
      : {}),
  };
}

function cloneCredits(credits: BookCredits): BookCredits {
  return {
    text: credits.text,
    href: credits.href,
    ...(credits.reader !== undefined &&
    credits.recording !== undefined &&
    credits.recordingHref !== undefined
      ? {
          reader: credits.reader,
          recording: credits.recording,
          recordingHref: credits.recordingHref,
        }
      : {}),
  };
}

export function compileBook(book: unknown): BookManifest {
  assertValidBookDefinition(book);

  return {
    schemaVersion: BOOK_SCHEMA_VERSION,
    id: book.id,
    title: book.title,
    author: book.author,
    language: book.language,
    ...(book.attribution !== undefined
      ? { attribution: book.attribution }
      : {}),
    ...(book.credits ? { credits: cloneCredits(book.credits) } : {}),
    ...(book.allowRestart !== undefined
      ? { allowRestart: book.allowRestart }
      : {}),
    ...(book.palette ? { palette: { ...book.palette } } : {}),
    ...(book.sizeMap ? { sizeMap: { ...book.sizeMap } } : {}),
    ...(book.opening ? { opening: cloneOpening(book.opening) } : {}),
    ...(book.audioTracks
      ? {
          audioTracks: book.audioTracks.map((track) => ({ ...track })),
        }
      : {}),
    pages: book.pages.map(normalizePage),
  };
}
