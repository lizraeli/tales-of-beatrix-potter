import { defineBook } from '@story-engine/book-schema';

export default defineBook({
  id: 'sample-book',
  title: 'The Little Lantern',
  author: 'Example Author',
  language: 'en',
  attribution: 'Sample content for Story Engine development.',
  palette: {
    night: '#172033',
    dawn: '#f7d9a0',
    cream: '#fffaf0',
  },
  sizeMap: {
    body: 'clamp(1.2rem, 2.5vw, 1.8rem)',
    title: 'clamp(2rem, 6vw, 4rem)',
  },
  opening: {
    title: 'The Little Lantern',
    subtitle: 'A two-page sample book',
    startLabel: 'Begin',
    background: 'night',
    color: 'cream',
  },
  audioTracks: [
    {
      id: 'story',
      src: './audio/the-little-lantern.mp3',
    },
  ],
  pages: [
    {
      id: 'page-1',
      blocks: [
        {
          kind: 'heading',
          content: ['The Little Lantern'],
          size: 'title',
          align: 'center',
        },
        {
          kind: 'paragraph',
          content: [
            'At the edge of the forest stood a ',
            {
              type: 'text',
              text: 'little lantern',
              marks: ['emphasis'],
            },
            '.',
          ],
          size: 'body',
        },
      ],
      background: 'night',
      color: 'cream',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
    },
    {
      id: 'page-2',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'When morning came, its flame grew small.',
            { type: 'lineBreak' },
            {
              type: 'text',
              text: 'The sun would light the way.',
              marks: ['strong'],
            },
          ],
          size: 'body',
        },
      ],
      background: 'dawn',
      color: '#2b2118',
      layout: 'narrow',
      textAlign: 'left',
      verticalAlign: 'center',
    },
  ],
});
