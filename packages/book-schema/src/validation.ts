import type { BookDefinition, BookManifest } from './types.js';

const IDENTIFIER_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const BLOCK_KINDS = new Set(['paragraph', 'heading', 'quote']);
const INLINE_MARKS = new Set(['emphasis', 'strong']);
const MEDIA_ROLES = new Set(['background', 'illustration']);
const PAGE_LAYOUTS = new Set(['full', 'prose', 'narrow', 'illustrated']);
const TEXT_ALIGNS = new Set(['left', 'center', 'right']);
const VERTICAL_ALIGNS = new Set(['top', 'center']);

type UnknownRecord = Record<string, unknown>;

export class BookValidationError extends Error {
  readonly issues: readonly string[];

  constructor(issues: readonly string[]) {
    super(`Invalid book definition:\n- ${issues.join('\n- ')}`);
    this.name = 'BookValidationError';
    this.issues = issues;
  }
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function validateCredits(credits: unknown, issues: string[]): void {
  if (!isRecord(credits)) {
    issues.push('credits must be an object');
    return;
  }
  if (!isNonEmptyString(credits.text)) {
    issues.push('credits.text must be a non-empty string');
  }
  if (!isNonEmptyString(credits.href)) {
    issues.push('credits.href must be a non-empty string');
  }
  const narration = ['reader', 'recording', 'recordingHref'] as const;
  const present = narration.filter((field) => credits[field] !== undefined);
  if (present.length > 0 && present.length < narration.length) {
    issues.push(
      'credits narration requires reader, recording, and recordingHref',
    );
  }
  for (const field of narration) {
    validateOptionalString(credits[field], `credits.${field}`, issues);
  }
}

function validateOptionalString(
  value: unknown,
  path: string,
  issues: string[],
): void {
  if (value !== undefined && !isNonEmptyString(value)) {
    issues.push(`${path} must be a non-empty string`);
  }
}

function validateStringMap(
  value: unknown,
  path: string,
  issues: string[],
): void {
  if (value === undefined) {
    return;
  }
  if (!isRecord(value)) {
    issues.push(`${path} must be an object`);
    return;
  }
  for (const [key, entry] of Object.entries(value)) {
    if (!isNonEmptyString(entry)) {
      issues.push(`${path}.${key} must be a non-empty string`);
    }
  }
}

function validateIdentifier(
  value: unknown,
  path: string,
  issues: string[],
): value is string {
  if (!isNonEmptyString(value) || !IDENTIFIER_PATTERN.test(value)) {
    issues.push(
      `${path} must contain lowercase letters, numbers, and single hyphens only`,
    );
    return false;
  }
  return true;
}

function validateMedia(value: unknown, path: string, issues: string[]): void {
  if (!isRecord(value)) {
    issues.push(`${path} must be an object`);
    return;
  }

  if (!['image', 'video'].includes(String(value.type))) {
    issues.push(`${path}.type must be "image" or "video"`);
  }
  if (!MEDIA_ROLES.has(String(value.role))) {
    issues.push(`${path}.role must be "background" or "illustration"`);
  }
  if (!isNonEmptyString(value.src)) {
    issues.push(`${path}.src must be a non-empty string`);
  }
  if (value.type === 'image' && typeof value.alt !== 'string') {
    issues.push(`${path}.alt must be a string`);
  }
  if (value.type === 'video' && !isNonEmptyString(value.label)) {
    issues.push(`${path}.label must be a non-empty string`);
  }
  for (const property of ['autoplay', 'loop', 'muted'] as const) {
    if (
      value[property] !== undefined &&
      typeof value[property] !== 'boolean'
    ) {
      issues.push(`${path}.${property} must be a boolean`);
    }
  }
}

function validateInlineContent(
  value: unknown,
  path: string,
  issues: string[],
): void {
  if (typeof value === 'string') {
    return;
  }
  if (!isRecord(value)) {
    issues.push(`${path} must be text or an inline-content object`);
    return;
  }

  if (value.type === 'lineBreak') {
    return;
  }
  if (value.type !== 'text' || typeof value.text !== 'string') {
    issues.push(`${path} must be a text run or line break`);
    return;
  }

  if (value.marks !== undefined) {
    if (!Array.isArray(value.marks)) {
      issues.push(`${path}.marks must be an array`);
      return;
    }
    for (const [index, mark] of value.marks.entries()) {
      if (!INLINE_MARKS.has(String(mark))) {
        issues.push(
          `${path}.marks[${index}] must be "emphasis" or "strong"`,
        );
      }
    }
  }
}

function validateBlock(value: unknown, path: string, issues: string[]): void {
  if (!isRecord(value)) {
    issues.push(`${path} must be an object`);
    return;
  }
  if (!BLOCK_KINDS.has(String(value.kind))) {
    issues.push(`${path}.kind must be "paragraph", "heading", or "quote"`);
  }
  if (!Array.isArray(value.content) || value.content.length === 0) {
    issues.push(`${path}.content must be a non-empty array`);
    return;
  }
  for (const [index, content] of value.content.entries()) {
    validateInlineContent(content, `${path}.content[${index}]`, issues);
  }
  validateOptionalString(value.size, `${path}.size`, issues);
  if (
    value.weight !== undefined &&
    (typeof value.weight !== 'number' || !Number.isFinite(value.weight))
  ) {
    issues.push(`${path}.weight must be a finite number`);
  }
  if (
    value.align !== undefined &&
    !TEXT_ALIGNS.has(String(value.align))
  ) {
    issues.push(`${path}.align must be "left", "center", or "right"`);
  }
  for (const property of ['uppercase', 'nowrap', 'fill'] as const) {
    if (
      value[property] !== undefined &&
      typeof value[property] !== 'boolean'
    ) {
      issues.push(`${path}.${property} must be a boolean`);
    }
  }
}

function validatePage(
  value: unknown,
  index: number,
  pageIds: Set<string>,
  issues: string[],
): void {
  const path = `pages[${index}]`;
  if (!isRecord(value)) {
    issues.push(`${path} must be an object`);
    return;
  }

  if (validateIdentifier(value.id, `${path}.id`, issues)) {
    if (pageIds.has(value.id)) {
      issues.push(`${path}.id duplicates "${value.id}"`);
    }
    pageIds.add(value.id);
  }

  if (!Array.isArray(value.blocks)) {
    issues.push(`${path}.blocks must be an array`);
  } else {
    for (const [blockIndex, block] of value.blocks.entries()) {
      validateBlock(block, `${path}.blocks[${blockIndex}]`, issues);
    }
  }

  if (value.media !== undefined) {
    if (!Array.isArray(value.media)) {
      issues.push(`${path}.media must be an array`);
    } else {
      for (const [mediaIndex, media] of value.media.entries()) {
        validateMedia(media, `${path}.media[${mediaIndex}]`, issues);
      }
    }
  }

  validateOptionalString(value.background, `${path}.background`, issues);
  validateOptionalString(value.color, `${path}.color`, issues);
  validateOptionalString(value.className, `${path}.className`, issues);
  if (
    value.layout !== undefined &&
    !PAGE_LAYOUTS.has(String(value.layout))
  ) {
    issues.push(`${path}.layout must be "full", "prose", "narrow", or "illustrated"`);
  }
  if (
    value.textAlign !== undefined &&
    !TEXT_ALIGNS.has(String(value.textAlign))
  ) {
    issues.push(`${path}.textAlign must be "left", "center", or "right"`);
  }
  if (
    value.verticalAlign !== undefined &&
    !VERTICAL_ALIGNS.has(String(value.verticalAlign))
  ) {
    issues.push(`${path}.verticalAlign must be "top" or "center"`);
  }

  const hasBlocks = Array.isArray(value.blocks) && value.blocks.length > 0;
  const hasMedia = Array.isArray(value.media) && value.media.length > 0;
  if (!hasBlocks && !hasMedia) {
    issues.push(`${path} must contain blocks or media`);
  }
}

export function validateBookDefinition(book: unknown): readonly string[] {
  const issues: string[] = [];
  if (!isRecord(book)) {
    return ['book must be an object'];
  }

  validateIdentifier(book.id, 'id', issues);
  if (!isNonEmptyString(book.title)) {
    issues.push('title must be a non-empty string');
  }
  if (!isNonEmptyString(book.author)) {
    issues.push('author must be a non-empty string');
  }
  if (book.language !== 'en') {
    issues.push('language must be "en"');
  }
  validateOptionalString(book.attribution, 'attribution', issues);
  if (book.credits !== undefined) {
    validateCredits(book.credits, issues);
  }
  if (
    book.allowRestart !== undefined &&
    typeof book.allowRestart !== 'boolean'
  ) {
    issues.push('allowRestart must be a boolean');
  }
  validateStringMap(book.palette, 'palette', issues);
  validateStringMap(book.sizeMap, 'sizeMap', issues);

  if (book.opening !== undefined) {
    if (!isRecord(book.opening)) {
      issues.push('opening must be an object');
    } else {
      validateOptionalString(book.opening.title, 'opening.title', issues);
      validateOptionalString(book.opening.subtitle, 'opening.subtitle', issues);
      validateOptionalString(
        book.opening.startLabel,
        'opening.startLabel',
        issues,
      );
      validateOptionalString(
        book.opening.background,
        'opening.background',
        issues,
      );
      validateOptionalString(book.opening.color, 'opening.color', issues);
      if (book.opening.media !== undefined) {
        validateMedia(book.opening.media, 'opening.media', issues);
        if (
          isRecord(book.opening.media) &&
          book.opening.media.type !== 'image'
        ) {
          issues.push('opening.media.type must be "image"');
        }
      }
    }
  }

  const trackIds = new Set<string>();
  if (book.audioTracks !== undefined) {
    if (!Array.isArray(book.audioTracks)) {
      issues.push('audioTracks must be an array');
    } else {
      for (const [index, track] of book.audioTracks.entries()) {
        const path = `audioTracks[${index}]`;
        if (!isRecord(track)) {
          issues.push(`${path} must be an object`);
          continue;
        }
        if (validateIdentifier(track.id, `${path}.id`, issues)) {
          if (trackIds.has(track.id)) {
            issues.push(`${path}.id duplicates "${track.id}"`);
          }
          trackIds.add(track.id);
        }
        if (!isNonEmptyString(track.src)) {
          issues.push(`${path}.src must be a non-empty string`);
        }
      }
    }
  }

  if (!Array.isArray(book.pages) || book.pages.length === 0) {
    issues.push('pages must be a non-empty array');
  } else {
    const pageIds = new Set<string>();
    for (const [index, page] of book.pages.entries()) {
      validatePage(page, index, pageIds, issues);
    }
  }

  return issues;
}

export function assertValidBookDefinition(
  book: unknown,
): asserts book is BookDefinition {
  const issues = validateBookDefinition(book);
  if (issues.length > 0) {
    throw new BookValidationError(issues);
  }
}

function narrationTextFromUnknownBlocks(blocks: unknown): string | null {
  if (!Array.isArray(blocks)) {
    return null;
  }

  const blockTexts: string[] = [];
  for (const block of blocks) {
    if (!isRecord(block) || !Array.isArray(block.content)) {
      return null;
    }
    let blockText = '';
    for (const content of block.content) {
      if (!isRecord(content)) {
        return null;
      }
      if (content.type === 'lineBreak') {
        blockText += '\n';
      } else if (content.type === 'text' && typeof content.text === 'string') {
        blockText += content.text;
      } else {
        return null;
      }
    }
    blockTexts.push(blockText);
  }
  return blockTexts.join('\n\n');
}

function validateWordTimings(
  value: unknown,
  path: string,
  narrationLength: number,
  issues: string[],
): void {
  if (!Array.isArray(value)) {
    issues.push(`${path} must be an array`);
    return;
  }

  let previousCharEnd = 0;
  for (const [index, timing] of value.entries()) {
    const timingPath = `${path}[${index}]`;
    if (!isRecord(timing)) {
      issues.push(`${timingPath} must be an object`);
      continue;
    }

    const { charStart, charEnd, startMs, endMs } = timing;
    if (
      !Number.isInteger(charStart) ||
      !Number.isInteger(charEnd) ||
      Number(charStart) < previousCharEnd ||
      Number(charEnd) <= Number(charStart) ||
      Number(charEnd) > narrationLength
    ) {
      issues.push(
        `${timingPath} character offsets must be ordered within narrationText`,
      );
    }
    if (
      typeof startMs !== 'number' ||
      typeof endMs !== 'number' ||
      !Number.isFinite(startMs) ||
      !Number.isFinite(endMs) ||
      startMs < 0 ||
      endMs < startMs
    ) {
      issues.push(`${timingPath} timestamps must be finite and non-inverted`);
    }

    if (typeof charEnd === 'number') {
      previousCharEnd = charEnd;
    }
  }
}

function validatePageAudio(
  value: unknown,
  path: string,
  narrationLength: number,
  trackIds: ReadonlySet<string>,
  issues: string[],
): void {
  if (!isRecord(value)) {
    issues.push(`${path} must be an object`);
    return;
  }

  if (!isNonEmptyString(value.trackId) || !trackIds.has(value.trackId)) {
    issues.push(`${path}.trackId must reference a declared audio track`);
  }

  const startMs = value.startMs;
  const endMs = value.endMs;
  if (
    typeof startMs !== 'number' ||
    typeof endMs !== 'number' ||
    !Number.isFinite(startMs) ||
    !Number.isFinite(endMs) ||
    startMs < 0 ||
    endMs <= startMs
  ) {
    issues.push(`${path} must have finite, increasing audio bounds`);
  }
  if (
    typeof value.confidence !== 'number' ||
    !Number.isFinite(value.confidence) ||
    value.confidence < 0 ||
    value.confidence > 1
  ) {
    issues.push(`${path}.confidence must be between 0 and 1`);
  }
  if (!['aligned', 'lowConfidence'].includes(String(value.status))) {
    issues.push(`${path}.status must be "aligned" or "lowConfidence"`);
  }

  if (
    typeof startMs === 'number' &&
    typeof endMs === 'number' &&
    Number.isFinite(startMs) &&
    Number.isFinite(endMs)
  ) {
    validateWordTimings(
      value.wordTimings,
      `${path}.wordTimings`,
      narrationLength,
      issues,
    );
  }
}

export function validateBookManifest(manifest: unknown): readonly string[] {
  const issues = [...validateBookDefinition(manifest)];
  if (!isRecord(manifest)) {
    return issues;
  }

  if (manifest.schemaVersion !== 1) {
    issues.push('schemaVersion must be 1');
  }

  const trackIds = new Set<string>();
  if (Array.isArray(manifest.audioTracks)) {
    for (const track of manifest.audioTracks) {
      if (isRecord(track) && typeof track.id === 'string') {
        trackIds.add(track.id);
      }
    }
  }

  if (Array.isArray(manifest.pages)) {
    for (const [index, page] of manifest.pages.entries()) {
      if (!isRecord(page)) {
        continue;
      }
      const path = `pages[${index}]`;
      const expectedNarration = narrationTextFromUnknownBlocks(page.blocks);
      if (
        typeof page.narrationText !== 'string' ||
        expectedNarration === null ||
        page.narrationText !== expectedNarration
      ) {
        issues.push(
          `${path}.narrationText must exactly match its normalized blocks`,
        );
      }
      if (page.audio !== undefined && typeof page.narrationText === 'string') {
        validatePageAudio(
          page.audio,
          `${path}.audio`,
          page.narrationText.length,
          trackIds,
          issues,
        );
      }
    }
  }

  return issues;
}

function isWordTimingIssue(issue: string): boolean {
  return /\.wordTimings\[\d+\]/.test(issue);
}

export function assertValidBookManifest(
  manifest: unknown,
): asserts manifest is BookManifest {
  const issues = validateBookManifest(manifest).filter(
    (issue) => !isWordTimingIssue(issue),
  );
  if (issues.length > 0) {
    throw new BookValidationError(issues);
  }
}
