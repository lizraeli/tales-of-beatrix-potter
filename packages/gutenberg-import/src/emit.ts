import type {
  BookDefinition,
  InlineContent,
  PageDefinition,
} from '@story-engine/book-schema';

import { pageId } from './identifiers.js';
import type { GutenbergImport, GutenbergInline } from './types.js';

export function toBookDefinition(imported: GutenbergImport): BookDefinition {
  const pages = imported.pages.map((page, index) => {
    const hasLineBreaks = page.blocks.some((block) =>
      block.content.some(
        (part) => typeof part === 'object' && part.type === 'lineBreak',
      ),
    );
    const definition: PageDefinition = {
      id: pageId(index, imported.pages.length),
      blocks: page.blocks.map((block) => ({
        kind: block.kind,
        content: block.content.map(toInlineContent),
        size: block.kind === 'heading' ? 'large' : 'lg',
        ...(block.kind === 'heading' ? { align: 'center' as const } : {}),
      })),
      background: 'paper',
      color: 'ink',
      layout: page.asset ? 'prose' : hasLineBreaks ? 'narrow' : 'prose',
      textAlign: hasLineBreaks && !page.asset ? 'center' : 'left',
      verticalAlign: 'center',
    };

    if (page.asset) {
      definition.media = [
        {
          type: 'image',
          role: 'illustration',
          src: page.asset.publicSrc,
          alt: page.asset.alt,
        },
      ];
      definition.className = 'illustrated';
    }

    return definition;
  });

  return {
    id: imported.bookId,
    title: imported.title,
    author: imported.author,
    language: 'en',
    ...(imported.attribution ? { attribution: imported.attribution } : {}),
    allowRestart: true,
    palette: {
      paper: '#fffaf0',
      ink: '#27231d',
    },
    sizeMap: {
      lg: 'clamp(1.25rem, 3vw, 2.15rem)',
      large: 'clamp(1.8rem, 5vw, 3.5rem)',
    },
    opening: {
      title: imported.openingTitle ?? imported.title,
      startLabel: 'Begin reading',
      background: 'paper',
      color: 'ink',
      ...(imported.openingSubtitle
        ? { subtitle: imported.openingSubtitle }
        : {}),
      ...(imported.openingAsset
        ? {
            media: {
              type: 'image' as const,
              role: 'illustration' as const,
              src: imported.openingAsset.publicSrc,
              alt: imported.openingAsset.alt,
            },
          }
        : {}),
    },
    pages,
  };
}

export function emitBookSource(book: BookDefinition): string {
  return `import { defineBook } from '@story-engine/book-schema';\n\nexport default defineBook(${printValue(book, 0)});\n`;
}

function toInlineContent(part: GutenbergInline): InlineContent {
  if (typeof part === 'string') {
    return part;
  }
  if (part.type === 'lineBreak') {
    return { type: 'lineBreak' };
  }
  return { type: 'text', text: part.text, marks: part.marks };
}

function printValue(value: unknown, indent: number): string {
  const pad = '  '.repeat(indent);
  const inner = '  '.repeat(indent + 1);

  if (typeof value === 'string') {
    return JSON.stringify(value);
  }
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  if (Array.isArray(value)) {
    if (value.length === 0) {
      return '[]';
    }
    const items = value
      .map((item) => `${inner}${printValue(item, indent + 1)},`)
      .join('\n');
    return `[\n${items}\n${pad}]`;
  }
  if (value && typeof value === 'object') {
    const entries = Object.entries(value).filter(
      ([, entry]) => entry !== undefined,
    );
    if (entries.length === 0) {
      return '{}';
    }
    const fields = entries
      .map(([key, entry]) => `${inner}${printKey(key)}: ${printValue(entry, indent + 1)},`)
      .join('\n');
    return `{\n${fields}\n${pad}}`;
  }
  return 'undefined';
}

function printKey(key: string): string {
  return /^[A-Za-z_][A-Za-z0-9_]*$/.test(key) ? key : JSON.stringify(key);
}
