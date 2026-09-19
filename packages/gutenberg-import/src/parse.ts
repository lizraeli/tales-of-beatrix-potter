import { JSDOM } from 'jsdom';
import path from 'node:path';

import { displayAuthor, slugifyIdentifier } from './identifiers.js';
import type {
  GutenbergAsset,
  GutenbergImport,
  GutenbergInline,
  GutenbergPage,
} from './types.js';

const START_MARKER = 'START OF THE PROJECT GUTENBERG';
const END_MARKER = 'END OF THE PROJECT GUTENBERG';

export function parseGutenbergHtml(
  html: string,
  htmlPath: string,
  options: { id?: string } = {},
): GutenbergImport {
  const dom = new JSDOM(html);
  const { document } = dom.window;
  const warnings: string[] = [];

  if (!looksLikeGutenberg(document)) {
    throw new Error(
      'This file does not look like a Project Gutenberg HTML ebook. Expected a #pg-header or START marker.',
    );
  }

  const title =
    metaContent(document, 'dc.title') ??
    textContent(document.querySelector('#pg-title-no-subtitle')) ??
    textContent(document.querySelector('h1')) ??
    '';
  if (!title) {
    throw new Error('Could not find a title in the Gutenberg HTML.');
  }

  const creator =
    metaContent(document, 'dc.creator') ??
    textContent(document.querySelector('#pg-header-authlist')) ??
    'Unknown';
  const author = displayAuthor(creator.replace(/^Author\s*:\s*/i, ''));
  const attribution = metaContent(document, 'dc.rights') ?? undefined;
  const bookId = options.id ?? slugifyIdentifier(title);

  const nodes = storyNodes(document);
  if (nodes.length === 0) {
    throw new Error('Could not find story content between Gutenberg markers.');
  }

  const firstParagraphIndex = nodes.findIndex(
    (node) => node.tagName === 'P' && paragraphContent(node).length > 0,
  );
  if (firstParagraphIndex < 0) {
    throw new Error('The Gutenberg HTML does not contain any story paragraphs.');
  }

  const openingFigures = nodes
    .slice(0, firstParagraphIndex)
    .filter((node) => isFigure(node))
    .map((node) => figureAsset(node, htmlPath, warnings))
    .filter((asset): asset is GutenbergAsset => asset !== undefined);
  const openingAsset = openingFigures.at(-1);
  const openingTitle = textContent(document.querySelector('h1')) || title;

  const pages: GutenbergPage[] = [];
  let pendingAsset: GutenbergAsset | undefined;

  for (const node of nodes.slice(firstParagraphIndex)) {
    if (isFigure(node)) {
      pendingAsset = figureAsset(node, htmlPath, warnings);
      continue;
    }

    if (node.tagName === 'P') {
      const content = paragraphContent(node);
      if (content.length === 0) {
        continue;
      }
      pages.push({
        blocks: [{ kind: 'paragraph', content }],
        ...(pendingAsset ? { asset: pendingAsset } : {}),
      });
      pendingAsset = undefined;
      continue;
    }

    if (isHeading(node)) {
      const headingText = normalizeSpace(node.textContent ?? '');
      if (!headingText) {
        continue;
      }
      if (/^the end\.?$/i.test(headingText) && pages.length > 0) {
        pages[pages.length - 1]!.blocks.push({
          kind: 'heading',
          content: [headingText.replace(/\.$/, '').toUpperCase()],
        });
        continue;
      }
      pages.push({
        blocks: [{ kind: 'heading', content: [headingText] }],
        ...(pendingAsset ? { asset: pendingAsset } : {}),
      });
      pendingAsset = undefined;
    }
  }

  if (pendingAsset) {
    const lastPage = pages.at(-1);
    if (lastPage && !lastPage.asset) {
      lastPage.asset = pendingAsset;
    } else {
      warnings.push(
        `Unused illustration ${pendingAsset.fileName} at the end of the story.`,
      );
    }
  }

  if (pages.length === 0) {
    throw new Error('No pages could be derived from the Gutenberg HTML.');
  }

  return {
    bookId,
    title,
    author,
    ...(attribution ? { attribution } : {}),
    openingTitle,
    openingSubtitle: `By ${author}`,
    ...(openingAsset ? { openingAsset } : {}),
    pages,
    warnings,
  };
}

function looksLikeGutenberg(document: Document): boolean {
  return (
    document.querySelector('#pg-header') !== null ||
    document.body.textContent?.includes(START_MARKER) === true
  );
}

function metaContent(document: Document, name: string): string | undefined {
  const value = document
    .querySelector(`meta[name="${name}"]`)
    ?.getAttribute('content')
    ?.trim();
  return value || undefined;
}

function storyNodes(document: Document): Element[] {
  const header = document.querySelector('#pg-header');
  const footer =
    document.querySelector('#pg-footer') ??
    [...document.body.children].find((node) =>
      (node.textContent ?? '').includes(END_MARKER),
    );

  const nodes: Element[] = [];
  let current: ChildNode | null = header
    ? header.nextSibling
    : document.body.firstChild;

  while (current && current !== footer) {
    if (current instanceof document.defaultView!.Element) {
      const element = current as Element;
      if (!isBoilerplate(element)) {
        nodes.push(element);
      }
    }
    current = current.nextSibling;
  }

  return nodes;
}

function isBoilerplate(element: Element): boolean {
  const text = normalizeSpace(element.textContent ?? '');
  return (
    element.id === 'pg-start-separator' ||
    element.id === 'pg-end-separator' ||
    text.includes(START_MARKER) ||
    text.includes(END_MARKER)
  );
}

function isFigure(element: Element): boolean {
  return (
    element.classList.contains('fig') ||
    element.querySelector(':scope > img') !== null
  );
}

function isHeading(element: Element): boolean {
  return (
    /^H[1-6]$/.test(element.tagName) ||
    ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].some((name) =>
      element.classList.contains(name),
    )
  );
}

function figureAsset(
  element: Element,
  htmlPath: string,
  warnings: string[],
): GutenbergAsset | undefined {
  const image = element.querySelector('img');
  const src = image?.getAttribute('src')?.trim();
  if (!image || !src) {
    warnings.push('Skipped a figure that did not contain an image source.');
    return undefined;
  }

  const fileName = path.basename(src.split('?')[0] ?? src);
  const altRaw = image.getAttribute('alt')?.trim() ?? '';
  const alt =
    altRaw && altRaw.toLowerCase() !== '[illustration]'
      ? altRaw
      : `Illustration (${path.parse(fileName).name})`;

  return {
    sourcePath: path.resolve(path.dirname(htmlPath), src),
    fileName,
    publicSrc: `/${fileName}`,
    alt,
  };
}

function paragraphContent(paragraph: Element): GutenbergInline[] {
  const parts: GutenbergInline[] = [];

  const appendText = (
    text: string,
    marks?: Array<'emphasis' | 'strong'>,
  ): void => {
    const normalized = text.replace(/\s+/g, ' ');
    if (!normalized || normalized === ' ') {
      if (normalized === ' ' && parts.length > 0) {
        const last = parts.at(-1);
        if (typeof last === 'string') {
          parts[parts.length - 1] = `${last} `;
        }
      }
      return;
    }
    if (marks && marks.length > 0) {
      parts.push({ type: 'text', text: normalized, marks });
      return;
    }
    parts.push(normalized);
  };

  const visit = (node: ChildNode, marks: Array<'emphasis' | 'strong'>): void => {
    if (node.nodeType === node.TEXT_NODE) {
      appendText(node.textContent ?? '', marks.length > 0 ? marks : undefined);
      return;
    }
    if (!(node instanceof paragraph.ownerDocument.defaultView!.Element)) {
      return;
    }
    const element = node as Element;
    if (element.tagName === 'BR') {
      parts.push({ type: 'lineBreak' });
      return;
    }
    const nextMarks = [...marks];
    if (element.tagName === 'EM' || element.tagName === 'I') {
      nextMarks.push('emphasis');
    }
    if (element.tagName === 'STRONG' || element.tagName === 'B') {
      nextMarks.push('strong');
    }
    for (const child of element.childNodes) {
      visit(child, nextMarks);
    }
  };

  for (const child of paragraph.childNodes) {
    visit(child, []);
  }

  return trimInlineContent(parts);
}

function trimInlineContent(parts: GutenbergInline[]): GutenbergInline[] {
  const trimmed = [...parts];
  while (trimmed.length > 0 && isEmptyInline(trimmed[0])) {
    trimmed.shift();
  }
  while (trimmed.length > 0 && isEmptyInline(trimmed.at(-1))) {
    trimmed.pop();
  }

  return trimmed
    .map((part, index) => {
      if (typeof part !== 'string') {
        return part;
      }
      const previous = trimmed[index - 1];
      const next = trimmed[index + 1];
      let text = part;
      if (
        index === 0 ||
        (typeof previous === 'object' && previous.type === 'lineBreak')
      ) {
        text = text.trimStart();
      }
      if (
        index === trimmed.length - 1 ||
        (typeof next === 'object' && next.type === 'lineBreak')
      ) {
        text = text.trimEnd();
      }
      return text;
    })
    .filter((part) => !isEmptyInline(part));
}

function isEmptyInline(part: GutenbergInline | undefined): boolean {
  return part === undefined || part === '' || part === ' ';
}

function textContent(element: Element | null): string | undefined {
  const value = normalizeSpace(element?.textContent ?? '');
  return value || undefined;
}

function normalizeSpace(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}
