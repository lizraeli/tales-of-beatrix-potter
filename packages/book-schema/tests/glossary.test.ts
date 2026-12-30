import { describe, expect, it } from 'vitest';

import {
  findGlossarySpans,
  GlossaryValidationError,
  glossaryWordKey,
  joinStoryText,
  parseGlossary,
  selectGlossaryEntries,
  type Glossary,
  type GlossaryEntry,
} from '../src';
import { modelOutputSchema } from '../src/glossary-request';

const STORY = [
  'She bought a loaf of brown bread and five currant buns.',
  'But round the end of a cucumber frame, whom should he meet but Mr. McGregor!',
  'along a straight walk behind some black-currant bushes.',
  'Presently Peter sneezed—\u2018Kertyschoo!\u2019',
  'going lippity\u2014lippity\u2014not very fast.',
  'run into a gooseberry net, and got caught.',
  'Peter had lost in a fortnight!',
].join(' ');

function glossaryEntry(
  word: string,
  definition = `${word} defined.`,
): GlossaryEntry {
  return {
    word,
    definition,
    example: word,
    confidence: 'high',
    confidenceNote: '',
    firstSeenIn: 'peter-rabbit',
  };
}

function glossary(entries: readonly GlossaryEntry[]): Glossary {
  return { stories: ['peter-rabbit'], entries };
}

function vocabularyItem({
  word,
  example,
  confidence = 'high',
}: {
  word: string;
  example: string;
  confidence?: 'low' | 'medium' | 'high';
}) {
  return {
    word,
    definition: `${word} defined.`,
    example_from_story: example,
    confidence,
    confidence_note: confidence === 'high' ? '' : 'another meaning is possible',
  };
}

describe('joinStoryText', () => {
  it('joins page narration with a blank line', () => {
    expect(
      joinStoryText([
        { narrationText: 'Once upon a time.' },
        { narrationText: 'THE END' },
      ]),
    ).toBe('Once upon a time.\n\nTHE END');
  });
});

describe('glossaryWordKey', () => {
  it('ignores capitals and curly apostrophes', () => {
    expect(glossaryWordKey('Presently')).toBe(glossaryWordKey('presently'));
    expect(glossaryWordKey('sneezed\u2019')).toBe(glossaryWordKey("sneezed'"));
  });
});

describe('selectGlossaryEntries', () => {
  it('keeps a word whose excerpt appears in the story', () => {
    const { entries, rejected } = selectGlossaryEntries({
      storyText: STORY,
      modelOutput: {
        vocabulary: [
          vocabularyItem({ word: 'currant', example: 'five currant buns' }),
          vocabularyItem({
            word: 'fortnight',
            example: 'lost in a fortnight',
            confidence: 'medium',
          }),
        ],
      },
      storyId: 'peter-rabbit',
    });

    expect(rejected).toEqual([]);
    expect(entries.map((item) => item.word)).toEqual(['currant', 'fortnight']);
    expect(entries[1]).toMatchObject({
      confidence: 'medium',
      confidenceNote: 'another meaning is possible',
      firstSeenIn: 'peter-rabbit',
    });
  });

  it('matches a curly apostrophe in the story to a straight one in the excerpt', () => {
    const { entries, rejected } = selectGlossaryEntries({
      storyText: 'Presently Peter sneezed\u2014\u2018Kertyschoo!\u2019',
      modelOutput: {
        vocabulary: [
          vocabularyItem({
            word: 'Kertyschoo',
            example: "sneezed—'Kertyschoo!'",
          }),
        ],
      },
      storyId: 'peter-rabbit',
    });

    expect(rejected).toEqual([]);
    expect(entries[0]?.word).toBe('Kertyschoo');
  });

  it('rejects a word that is not in the story', () => {
    const { entries, rejected } = selectGlossaryEntries({
      storyText: STORY,
      modelOutput: {
        vocabulary: [
          vocabularyItem({ word: 'chamomile', example: 'five currant buns' }),
        ],
      },
      storyId: 'peter-rabbit',
    });

    expect(entries).toEqual([]);
    expect(rejected[0]).toContain('does not contain the word');
  });

  it('rejects an excerpt that was not copied from the story', () => {
    const { entries, rejected } = selectGlossaryEntries({
      storyText: STORY,
      modelOutput: {
        vocabulary: [
          vocabularyItem({ word: 'currant', example: 'a handful of currants' }),
        ],
      },
      storyId: 'peter-rabbit',
    });

    expect(entries).toEqual([]);
    expect(rejected[0]).toContain('not an excerpt');
  });

  it('rejects a repeated word without dropping the first one', () => {
    const { entries, rejected } = selectGlossaryEntries({
      storyText: STORY,
      modelOutput: {
        vocabulary: [
          vocabularyItem({ word: 'currant', example: 'five currant buns' }),
          vocabularyItem({ word: 'Currant', example: 'five currant buns' }),
        ],
      },
      storyId: 'peter-rabbit',
    });

    expect(entries.map((item) => item.word)).toEqual(['currant']);
    expect(rejected[0]).toContain('repeats');
  });

  it('rejects model output that does not match the schema', () => {
    expect(() => modelOutputSchema.parse({})).toThrow();
    expect(() =>
      modelOutputSchema.parse({
        vocabulary: [{ word: 'currant', definition: 'A fruit.' }],
      }),
    ).toThrow();
  });
});

describe('findGlossarySpans', () => {
  it('underlines a phrase as one span and keeps the following punctuation outside it', () => {
    const page = 'round the end of a cucumber frame, and lost in a fortnight!';
    const spans = findGlossarySpans({
      pageText: page,
      glossary: glossary([
        glossaryEntry('cucumber frame'),
        glossaryEntry('fortnight'),
      ]),
    });

    expect(spans.map((span) => page.slice(span.start, span.end))).toEqual([
      'cucumber frame',
      'fortnight',
    ]);
    expect(page[spans[1]!.end]).toBe('!');
  });

  it('does not underline currant inside black-currant', () => {
    const page = 'five currant buns behind some black-currant bushes.';
    const spans = findGlossarySpans({
      pageText: page,
      glossary: glossary([
        glossaryEntry('currant'),
        glossaryEntry('black-currant'),
      ]),
    });

    expect(spans.map((span) => page.slice(span.start, span.end))).toEqual([
      'currant',
      'black-currant',
    ]);
  });

  it('matches a capitalized word, prefers the longer overlapping phrase, and keeps only the first match of each word', () => {
    const page =
      'Presently he ran into a gooseberry net. Later, presently, he stopped.';
    const spans = findGlossarySpans({
      pageText: page,
      glossary: glossary([
        glossaryEntry('Presently', 'Soon.'),
        glossaryEntry('net'),
        glossaryEntry('gooseberry net'),
      ]),
    });

    expect(spans.map((span) => page.slice(span.start, span.end))).toEqual([
      'Presently',
      'gooseberry net',
    ]);
    expect(spans[0]?.definition).toBe('Soon.');
  });

  it('underlines the next occurrence when the first is inside a longer phrase', () => {
    const page = 'a gooseberry net and a net';
    const spans = findGlossarySpans({
      pageText: page,
      glossary: glossary([
        glossaryEntry('net'),
        glossaryEntry('gooseberry net'),
      ]),
    });

    expect(spans.map((span) => page.slice(span.start, span.end))).toEqual([
      'gooseberry net',
      'net',
    ]);
    expect(spans[1]?.start).toBe(page.lastIndexOf('net'));
  });

  it('underlines lippity—lippity as one span', () => {
    const page = 'going lippity\u2014lippity\u2014not very fast.';
    const spans = findGlossarySpans({
      pageText: page,
      glossary: glossary([
        glossaryEntry('lippity\u2014lippity'),
        glossaryEntry('lippity'),
      ]),
    });

    expect(spans.map((span) => page.slice(span.start, span.end))).toEqual([
      'lippity\u2014lippity',
    ]);
  });

  it('skips an entry with an empty definition', () => {
    const spans = findGlossarySpans({
      pageText: 'lost in a fortnight',
      glossary: glossary([
        { ...glossaryEntry('fortnight'), definition: '   ' },
      ]),
    });

    expect(spans).toEqual([]);
  });
});

describe('parseGlossary', () => {
  const saved = {
    stories: ['peter-rabbit'],
    entries: [
      {
        word: ' fortnight ',
        definition: ' A fortnight is two weeks. ',
        example: ' lost in a fortnight ',
        confidence: 'medium',
        confidenceNote: ' could mean a week ',
        firstSeenIn: 'peter-rabbit',
      },
    ],
  };

  it('returns the saved glossary with trimmed fields', () => {
    expect(parseGlossary(saved)).toEqual({
      stories: ['peter-rabbit'],
      entries: [
        {
          word: 'fortnight',
          definition: 'A fortnight is two weeks.',
          example: 'lost in a fortnight',
          confidence: 'medium',
          confidenceNote: 'could mean a week',
          firstSeenIn: 'peter-rabbit',
        },
      ],
    });
  });

  it('rejects a file with the wrong shape', () => {
    expect(() => parseGlossary({ entries: [] })).toThrow(
      GlossaryValidationError,
    );
    expect(() =>
      parseGlossary({
        stories: ['peter-rabbit'],
        entries: [{ ...saved.entries[0], confidence: 'certain' }],
      }),
    ).toThrow(GlossaryValidationError);
  });

  it('rejects a repeated word and a story id that was never sent', () => {
    const issues = [
      ...parseIssues({
        stories: ['peter-rabbit'],
        entries: [saved.entries[0], { ...saved.entries[0], word: 'Fortnight' }],
      }),
      ...parseIssues({
        stories: ['peter-rabbit'],
        entries: [{ ...saved.entries[0], firstSeenIn: 'tom-kitten' }],
      }),
    ];

    expect(issues.some((issue) => issue.includes('repeats'))).toBe(true);
    expect(issues.some((issue) => issue.includes('tom-kitten'))).toBe(true);
  });
});

function parseIssues(value: unknown): readonly string[] {
  try {
    parseGlossary(value);
  } catch (error) {
    if (error instanceof GlossaryValidationError) {
      return error.issues;
    }
    throw error;
  }
  return [];
}
