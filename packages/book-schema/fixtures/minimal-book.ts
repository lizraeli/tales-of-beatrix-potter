import { defineBook } from '../src';

export default defineBook({
  id: 'minimal-book',
  title: 'A Minimal Book',
  author: 'Story Engine',
  language: 'en',
  audioTracks: [{ id: 'story', src: './audio/story.mp3' }],
  pages: [
    {
      id: 'page-1',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Once upon a time, ',
            { type: 'text', text: 'a page turned.', marks: ['emphasis'] },
            { type: 'lineBreak' },
            'The story continued.',
          ],
        },
      ],
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: './images/page-1.webp',
          alt: 'An open book',
        },
      ],
      background: '#fffaf0',
      color: '#222222',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
    },
  ],
});
