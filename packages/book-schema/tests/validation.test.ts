import { describe, expect, it } from 'vitest';

import {
  assertValidBookManifest,
  BookValidationError,
  compileBook,
  validateBookDefinition,
  validateBookManifest,
} from '../src';

describe('book validation', () => {
  it('reports duplicate stable identifiers and invalid media', () => {
    const issues = validateBookDefinition({
      id: 'Not Stable',
      title: '',
      author: 'Author',
      language: 'fr',
      audioTracks: [
        { id: 'story', src: './story.mp3' },
        { id: 'story', src: '' },
      ],
      pages: [
        {
          id: 'page-1',
          blocks: [],
          media: [
            {
              type: 'image',
              role: 'illustration',
              src: './page.webp',
            },
          ],
        },
        {
          id: 'page-1',
          blocks: [{ kind: 'paragraph', content: [] }],
        },
      ],
    });

    expect(issues).toEqual(
      expect.arrayContaining([
        expect.stringContaining('id must contain lowercase'),
        'title must be a non-empty string',
        'language must be "en"',
        'audioTracks[1].id duplicates "story"',
        'audioTracks[1].src must be a non-empty string',
        'pages[0].media[0].alt must be a string',
        'pages[1].id duplicates "page-1"',
        'pages[1].blocks[0].content must be a non-empty array',
      ]),
    );
  });

  it('throws an actionable aggregate error before normalization', () => {
    expect(() => compileBook({ id: 'broken' })).toThrow(BookValidationError);
    expect(() => compileBook({ id: 'broken' })).toThrow(
      /title must be a non-empty string/,
    );
  });

  it('validates canonical text and prepared audio against declared tracks', () => {
    const manifest = compileBook({
      id: 'audio-book',
      title: 'Audio Book',
      author: 'Author',
      language: 'en',
      audioTracks: [{ id: 'story', src: './story.mp3' }],
      pages: [
        {
          id: 'page-1',
          blocks: [{ kind: 'paragraph', content: ['Hello'] }],
        },
      ],
    });

    expect(validateBookManifest(manifest)).toEqual([]);

    const issues = validateBookManifest({
      ...manifest,
      pages: [
        {
          ...manifest.pages[0],
          narrationText: 'Drifted',
          audio: {
            trackId: 'missing',
            startMs: 100,
            endMs: 50,
            confidence: 2,
            status: 'unknown',
            wordTimings: [],
          },
        },
      ],
    });

    expect(issues).toEqual(
      expect.arrayContaining([
        expect.stringContaining(
          'narrationText must exactly match its normalized blocks',
        ),
        expect.stringContaining(
          'trackId must reference a declared audio track',
        ),
        expect.stringContaining('finite, increasing audio bounds'),
        expect.stringContaining('confidence must be between 0 and 1'),
        expect.stringContaining(
          'status must be "aligned" or "lowConfidence"',
        ),
      ]),
    );
  });

  it('accepts zero-length and touching CTC word timestamps', () => {
    const manifest = compileBook({
      id: 'timed-book',
      title: 'Timed Book',
      author: 'Author',
      language: 'en',
      audioTracks: [{ id: 'story', src: './story.mp3' }],
      pages: [
        {
          id: 'page-1',
          blocks: [{ kind: 'paragraph', content: ['Hello world'] }],
        },
      ],
    });

    const prepared = {
      ...manifest,
      pages: [
        {
          ...manifest.pages[0],
          audio: {
            trackId: 'story',
            startMs: 0,
            endMs: 1000,
            confidence: 1,
            status: 'aligned',
            wordTimings: [
              { charStart: 0, charEnd: 5, startMs: 100, endMs: 100 },
              { charStart: 6, charEnd: 11, startMs: 100, endMs: 400 },
            ],
          },
        },
      ],
    };

    expect(validateBookManifest(prepared)).toEqual([]);
    expect(() => assertValidBookManifest(prepared)).not.toThrow();
  });

  it('still loads a prepared book when one word timing is imperfect', () => {
    const manifest = compileBook({
      id: 'timed-book',
      title: 'Timed Book',
      author: 'Author',
      language: 'en',
      audioTracks: [{ id: 'story', src: './story.mp3' }],
      pages: [
        {
          id: 'page-1',
          blocks: [{ kind: 'paragraph', content: ['Hello world'] }],
        },
      ],
    });

    const prepared = {
      ...manifest,
      pages: [
        {
          ...manifest.pages[0],
          audio: {
            trackId: 'story',
            startMs: 0,
            endMs: 1000,
            confidence: 1,
            status: 'aligned',
            wordTimings: [
              { charStart: 0, charEnd: 5, startMs: 150, endMs: 80 },
              { charStart: 6, charEnd: 11, startMs: 200, endMs: 400 },
            ],
          },
        },
      ],
    };

    expect(validateBookManifest(prepared).some((issue) =>
      issue.includes('wordTimings[0] timestamps'),
    )).toBe(true);
    expect(() => assertValidBookManifest(prepared)).not.toThrow();
  });
});
