import {
  compileBook,
  type BookManifest,
} from '@story-engine/book-schema';

export function makeBook(options: {
  opening?: boolean;
  audio?: boolean;
  audioOnEveryPage?: boolean;
} = {}): BookManifest {
  const source = compileBook({
    id: 'test-book',
    title: 'Test Book',
    author: 'Test Author',
    language: 'en',
    allowRestart: true,
    ...(options.opening
      ? {
          opening: {
            title: 'Test Book',
            subtitle: 'A test story',
            startLabel: 'Start reading',
            background: '#222222',
            color: '#ffffff',
          },
        }
      : {}),
    audioTracks: [{ id: 'story', src: './audio/story.mp3' }],
    pages: [
      {
        id: 'page-1',
        blocks: [
          {
            kind: 'paragraph',
            content: [
              'Hello ',
              { type: 'text', text: 'world.', marks: ['strong'] },
            ],
          },
        ],
        background: '#fffaf0',
        layout: 'prose',
      },
      {
        id: 'page-2',
        blocks: [
          {
            kind: 'paragraph',
            content: ['The second page.'],
          },
        ],
        media: [
          {
            type: 'image',
            role: 'illustration',
            src: './page-2.webp',
            alt: 'The second page',
          },
        ],
        background: '#222222',
        color: '#ffffff',
      },
    ],
  });

  if (!options.audio && !options.audioOnEveryPage) {
    return source;
  }

  return {
    ...source,
    pages: [
      {
        ...source.pages[0]!,
        audio: {
          trackId: 'story',
          startMs: 100,
          endMs: 900,
          confidence: 1,
          status: 'aligned',
          wordTimings: [
            { charStart: 0, charEnd: 5, startMs: 150, endMs: 400 },
            { charStart: 6, charEnd: 12, startMs: 450, endMs: 850 },
          ],
        },
      },
      options.audioOnEveryPage
        ? {
            ...source.pages[1]!,
            audio: {
              trackId: 'story',
              startMs: 900,
              endMs: 1_600,
              confidence: 1,
              status: 'aligned',
              wordTimings: [
                { charStart: 0, charEnd: 3, startMs: 950, endMs: 1_200 },
                { charStart: 4, charEnd: 16, startMs: 1_250, endMs: 1_550 },
              ],
            },
          }
        : source.pages[1]!,
    ],
  };
}
