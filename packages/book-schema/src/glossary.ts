import type { ModelOutput } from './glossary-request.js';

const STORY_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CONFIDENCE_LEVELS = new Set(['low', 'medium', 'high']);
const LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;

export type GlossaryConfidence = 'low' | 'medium' | 'high';

export type GlossaryEntry = {
  word: string;
  definition: string;
  example: string;
  confidence: GlossaryConfidence;
  confidenceNote: string;
  firstSeenIn: string;
};

export type Glossary = {
  stories: readonly string[];
  entries: readonly GlossaryEntry[];
};

export type GlossarySpan = {
  start: number;
  end: number;
  word: string;
  definition: string;
};

export type GlossarySelection = {
  entries: readonly GlossaryEntry[];
  rejected: readonly string[];
};

export class GlossaryValidationError extends Error {
  readonly issues: readonly string[];

  constructor(issues: readonly string[]) {
    super(`Invalid glossary:\n- ${issues.join('\n- ')}`);
    this.name = 'GlossaryValidationError';
    this.issues = issues;
  }
}

type UnknownRecord = Record<string, unknown>;

type NormalizedText = {
  normalized: string;
  starts: readonly number[];
  originalLength: number;
};

export function joinStoryText(
  pages: readonly { narrationText: string }[],
): string {
  return pages.map((page) => page.narrationText).join('\n\n');
}

export function glossaryWordKey(word: string): string {
  return normalize(word).normalized;
}

export function parseGlossary(value: unknown): Glossary {
  const { glossary, issues } = readGlossary(value);
  if (issues.length > 0 || glossary === null) {
    throw new GlossaryValidationError(issues);
  }
  return glossary;
}

export function validateGlossary(value: unknown): readonly string[] {
  return readGlossary(value).issues;
}

function readGlossary(value: unknown): {
  glossary: Glossary | null;
  issues: readonly string[];
} {
  if (!isRecord(value)) {
    return { glossary: null, issues: ['glossary must be an object'] };
  }

  const storyIssues: string[] = [];
  const entryIssues: string[] = [];
  const stories = readStoryIds({ value: value.stories, issues: storyIssues });
  const entries = readStoredEntries({
    value: value.entries,
    issues: entryIssues,
  });
  const issues = [...storyIssues, ...entryIssues];
  if (storyIssues.length === 0 && entryIssues.length === 0) {
    issues.push(...duplicateEntryIssues({ entries, stories }));
  }

  if (issues.length > 0) {
    return { glossary: null, issues };
  }

  return { glossary: { stories, entries }, issues };
}

export function selectGlossaryEntries({
  storyText,
  modelOutput,
  storyId,
}: {
  storyText: string;
  modelOutput: ModelOutput;
  storyId: string;
}): GlossarySelection {
  if (!STORY_ID_PATTERN.test(storyId)) {
    throw new GlossaryValidationError([
      'story id must contain only lowercase letters, digits, and single hyphens',
    ]);
  }

  const normalizedStory = normalize(storyText);
  const entries: GlossaryEntry[] = [];
  const rejected: string[] = [];
  const seen = new Set<string>();

  modelOutput.vocabulary.forEach((item, index) => {
    const path = `vocabulary[${index}]`;
    const word = item.word.trim();
    const definition = item.definition.trim();
    const example = item.example_from_story.trim();
    if (word.length === 0 || definition.length === 0 || example.length === 0) {
      rejected.push(`${path} has an empty field`);
      return;
    }
    const key = glossaryWordKey(word);
    if (seen.has(key)) {
      rejected.push(`${path} repeats "${word}"`);
      return;
    }

    const normalizedWord = normalize(word);
    const normalizedExample = normalize(example);
    if (
      !containsExcerpt({ story: normalizedStory, excerpt: normalizedExample })
    ) {
      rejected.push(
        `${path} "${word}" example is not an excerpt of the story: "${normalizedExample.normalized}"`,
      );
      return;
    }

    if (
      findBoundedSpans({ page: normalizedExample, phrase: normalizedWord })
        .length === 0
    ) {
      rejected.push(`${path} "${word}" example does not contain the word`);
      return;
    }

    seen.add(key);
    entries.push({
      word,
      definition,
      example,
      confidence: item.confidence,
      confidenceNote: item.confidence_note.trim(),
      firstSeenIn: storyId,
    });
  });

  return { entries, rejected };
}

export function findGlossarySpans({
  pageText,
  glossary,
}: {
  pageText: string;
  glossary: Glossary;
}): readonly GlossarySpan[] {
  const normalizedPage = normalize(pageText);
  const candidates: GlossarySpan[] = [];

  for (const entry of glossary.entries) {
    if (
      entry.definition.trim().length === 0 ||
      entry.word.trim().length === 0
    ) {
      continue;
    }

    const normalizedWord = normalize(entry.word);
    for (const span of findBoundedSpans({
      page: normalizedPage,
      phrase: normalizedWord,
    })) {
      candidates.push({
        start: span.start,
        end: span.end,
        word: entry.word,
        definition: entry.definition,
      });
    }
  }

  return firstSpanPerWord(preferLongerSpans(candidates));
}

function firstSpanPerWord(spans: readonly GlossarySpan[]): GlossarySpan[] {
  const seen = new Set<string>();
  return spans.filter((span) => {
    const key = glossaryWordKey(span.word);
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

function readStoryIds({
  value,
  issues,
}: {
  value: unknown;
  issues: string[];
}): readonly string[] {
  if (!Array.isArray(value)) {
    issues.push('stories must be an array');
    return [];
  }

  const stories: string[] = [];
  const seen = new Set<string>();
  value.forEach((storyId, index) => {
    if (typeof storyId !== 'string' || !STORY_ID_PATTERN.test(storyId)) {
      issues.push(
        `stories[${index}] must contain only lowercase letters, digits, and single hyphens`,
      );
      return;
    }

    if (seen.has(storyId)) {
      issues.push(`stories[${index}] repeats "${storyId}"`);
      return;
    }
    seen.add(storyId);
    stories.push(storyId);
  });
  return stories;
}

function readStoredEntries({
  value,
  issues,
}: {
  value: unknown;
  issues: string[];
}): readonly GlossaryEntry[] {
  if (!Array.isArray(value)) {
    issues.push('entries must be an array');
    return [];
  }

  const entries: GlossaryEntry[] = [];
  value.forEach((entry, index) => {
    const path = `entries[${index}]`;
    if (!isRecord(entry)) {
      issues.push(`${path} must be an object`);
      return;
    }

    const word = readRequiredString({
      value: entry.word,
      path: `${path}.word`,
      issues,
    });
    const definition = readRequiredString({
      value: entry.definition,
      path: `${path}.definition`,
      issues,
    });
    const example = readRequiredString({
      value: entry.example,
      path: `${path}.example`,
      issues,
    });
    const confidence = readConfidence({
      value: entry.confidence,
      path: `${path}.confidence`,
      issues,
    });
    const confidenceNote = readNote({
      value: entry.confidenceNote,
      path: `${path}.confidenceNote`,
      issues,
    });
    const firstSeenIn = readStoryId({
      value: entry.firstSeenIn,
      path: `${path}.firstSeenIn`,
      issues,
    });
    if (
      word === null ||
      definition === null ||
      example === null ||
      confidence === null ||
      confidenceNote === null ||
      firstSeenIn === null
    ) {
      return;
    }

    entries.push({
      word,
      definition,
      example,
      confidence,
      confidenceNote,
      firstSeenIn,
    });
  });
  return entries;
}

function duplicateEntryIssues({
  entries,
  stories,
}: {
  entries: readonly GlossaryEntry[];
  stories: readonly string[];
}): readonly string[] {
  const issues: string[] = [];
  const seen = new Set<string>();
  entries.forEach((entry, index) => {
    const key = glossaryWordKey(entry.word);
    if (seen.has(key)) {
      issues.push(`entries[${index}] repeats "${entry.word}"`);
      return;
    }
    seen.add(key);
    if (!stories.includes(entry.firstSeenIn)) {
      issues.push(
        `entries[${index}].firstSeenIn "${entry.firstSeenIn}" is not in stories`,
      );
    }
  });
  return issues;
}

function readRequiredString({
  value,
  path,
  issues,
}: {
  value: unknown;
  path: string;
  issues: string[];
}): string | null {
  if (typeof value !== 'string' || value.trim().length === 0) {
    issues.push(`${path} must be a non-empty string`);
    return null;
  }
  return value.trim();
}

function readNote({
  value,
  path,
  issues,
}: {
  value: unknown;
  path: string;
  issues: string[];
}): string | null {
  if (typeof value !== 'string') {
    issues.push(`${path} must be a string`);
    return null;
  }
  return value.trim();
}

function readConfidence({
  value,
  path,
  issues,
}: {
  value: unknown;
  path: string;
  issues: string[];
}): GlossaryConfidence | null {
  if (typeof value !== 'string' || !CONFIDENCE_LEVELS.has(value)) {
    issues.push(`${path} must be low, medium, or high`);
    return null;
  }
  return value as GlossaryConfidence;
}

function readStoryId({
  value,
  path,
  issues,
}: {
  value: unknown;
  path: string;
  issues: string[];
}): string | null {
  if (typeof value !== 'string' || !STORY_ID_PATTERN.test(value)) {
    issues.push(
      `${path} must contain only lowercase letters, digits, and single hyphens`,
    );
    return null;
  }
  return value;
}

function containsExcerpt({
  story,
  excerpt,
}: {
  story: NormalizedText;
  excerpt: NormalizedText;
}): boolean {
  if (excerpt.normalized.length === 0) {
    return false;
  }
  return story.normalized.indexOf(excerpt.normalized) >= 0;
}

function findBoundedSpans({
  page,
  phrase,
}: {
  page: NormalizedText;
  phrase: NormalizedText;
}): readonly { start: number; end: number }[] {
  if (
    phrase.normalized.length === 0 ||
    phrase.normalized.length > page.normalized.length
  ) {
    return [];
  }

  const spans: { start: number; end: number }[] = [];
  let from = 0;
  while (from <= page.normalized.length - phrase.normalized.length) {
    const index = page.normalized.indexOf(phrase.normalized, from);
    if (index < 0) {
      break;
    }

    const afterIndex = index + phrase.normalized.length;
    // A hyphen keeps "black-currant" one word. An apostrophe keeps "don't"
    // one word, and a quotation mark around 'Kertyschoo!' does not.
    if (
      !isJoinedToLetters({
        text: page.normalized,
        start: index,
        end: afterIndex,
      })
    ) {
      const start = page.starts[index];
      const end =
        afterIndex >= page.starts.length
          ? page.originalLength
          : page.starts[afterIndex];
      if (start !== undefined && end !== undefined && end > start) {
        spans.push({ start, end });
      }
    }
    from = index + 1;
  }
  return spans;
}

function preferLongerSpans(
  candidates: readonly GlossarySpan[],
): GlossarySpan[] {
  const ordered = [...candidates].sort(
    (left, right) =>
      right.end - right.start - (left.end - left.start) ||
      left.start - right.start,
  );
  const accepted: GlossarySpan[] = [];
  for (const candidate of ordered) {
    const overlaps = accepted.some(
      (span) => candidate.start < span.end && span.start < candidate.end,
    );
    if (!overlaps) {
      accepted.push(candidate);
    }
  }
  accepted.sort((left, right) => left.start - right.start);
  return accepted;
}

function isJoinedToLetters({
  text,
  start,
  end,
}: {
  text: string;
  start: number;
  end: number;
}): boolean {
  return (
    joinedBefore({ text, index: start }) || joinedAfter({ text, index: end })
  );
}

function joinedBefore({
  text,
  index,
}: {
  text: string;
  index: number;
}): boolean {
  return joinedAt({ mark: text[index - 1], further: text[index - 2] });
}

function joinedAfter({
  text,
  index,
}: {
  text: string;
  index: number;
}): boolean {
  return joinedAt({ mark: text[index], further: text[index + 1] });
}

function joinedAt({
  mark,
  further,
}: {
  mark: string | undefined;
  further: string | undefined;
}): boolean {
  if (mark === undefined) {
    return false;
  }
  if (LETTER_OR_DIGIT.test(mark)) {
    return true;
  }
  if (mark !== '-' && mark !== "'") {
    return false;
  }
  return further !== undefined && LETTER_OR_DIGIT.test(further);
}

function normalize(text: string): NormalizedText {
  let normalized = '';
  const starts: number[] = [];
  for (let index = 0; index < text.length; ) {
    const codePoint = text.codePointAt(index);
    if (codePoint === undefined) {
      break;
    }
    const char = String.fromCodePoint(codePoint);
    const mapped = normalizeChar(char);
    for (let offset = 0; offset < mapped.length; offset += 1) {
      starts.push(index);
    }
    normalized += mapped;
    index += char.length;
  }
  return { normalized, starts, originalLength: text.length };
}

function normalizeChar(char: string): string {
  if (char === '\u2018' || char === '\u2019' || char === '\u02BC') {
    return "'";
  }
  return char.toLowerCase();
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
