import { defineBook } from '@story-engine/book-schema';

export default defineBook({
  id: 'tom-kitten',
  title: 'The Tale of Tom Kitten',
  author: 'Beatrix Potter',
  language: 'en',
  attribution:
    'Originally published by Frederick Warne & Co. in 1907. Text and illustrations are public domain.',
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
    title: 'The Tale of Tom Kitten',
    subtitle: 'By Beatrix Potter · Frederick Warne & Co., 1907',
    startLabel: 'Begin reading',
    background: 'paper',
    color: 'ink',
    media: {
      type: 'image',
      role: 'illustration',
      src: '/tom04.png',
      alt: 'Mrs. Tabitha Twitchit and her kittens in the garden.',
    },
  },
  audioTracks: [
    {
      id: 'story',
      src: '/audio/peterrabbitandothertales_02_potter_128kb.mp3',
    },
  ],
  pages: [
    {
      id: 'page-01',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Once upon a time there were three little kittens, and their names were Mittens, Tom Kitten, and Moppet.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/tom11.png',
          alt: 'Mittens, Tom Kitten, and Moppet playing on the doorstep.',
        },
      ],
      className: 'illustrated',
    },
    {
      id: 'page-02',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'They had dear little fur coats of their own; and they tumbled about the doorstep and played in the dust.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
    },
    {
      id: 'page-03',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'But one day their mother—Mrs. Tabitha Twitchit—expected friends to tea; so she fetched the kittens indoors, to wash and dress them, before the fine company arrived.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
    },
    {
      id: 'page-04',
      blocks: [
        {
          kind: 'paragraph',
          content: ['First she scrubbed their faces (this one is Moppet).'],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/tom12.png',
          alt: 'Mrs. Tabitha scrubbing Moppet’s face.',
        },
      ],
      className: 'illustrated',
    },
    {
      id: 'page-05',
      blocks: [
        {
          kind: 'paragraph',
          content: ['Then she brushed their fur, (this one is Mittens).'],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/tom15.png',
          alt: 'Mrs. Tabitha brushing Mittens.',
        },
      ],
      className: 'illustrated',
    },
    {
      id: 'page-06',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Then she combed their tails and whiskers (this is Tom Kitten).',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/tom16.png',
          alt: 'Mrs. Tabitha combing Tom Kitten’s tail and whiskers.',
        },
      ],
      className: 'illustrated',
    },
    {
      id: 'page-07',
      blocks: [
        {
          kind: 'paragraph',
          content: ['Tom was very naughty, and he scratched.'],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
    },
    {
      id: 'page-08',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Mrs. Tabitha dressed Moppet and Mittens in clean pinafores and tuckers; and then she took all sorts of elegant uncomfortable clothes out of a chest of drawers, in order to dress up her son Thomas.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/tom19.png',
          alt: 'Mrs. Tabitha taking clothes from a chest of drawers to dress Tom.',
        },
      ],
      className: 'illustrated',
    },
    {
      id: 'page-09',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Tom Kitten was very fat, and he had grown; several buttons burst off. His mother sewed them on again.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/tom20.png',
          alt: 'Tom Kitten bursting the buttons of his fine clothes.',
        },
      ],
      className: 'illustrated',
    },
    {
      id: 'page-10',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'When the three kittens were ready, Mrs. Tabitha unwisely turned them out into the garden, to be out of the way while she made hot buttered toast.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
    },
    {
      id: 'page-11',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"Now keep your frocks clean, children! You must walk on your hind legs. Keep away from the dirty ash-pit, and from Sally Henny Penny, and from the pig-stye and the Puddle-Ducks."',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/tom23.png',
          alt: 'Mrs. Tabitha sending the kittens into the garden.',
        },
      ],
      className: 'illustrated',
    },
    {
      id: 'page-12',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Moppet and Mittens walked down the garden path unsteadily. Presently they trod upon their pinafores and fell on their noses.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/tom24.png',
          alt: 'Moppet and Mittens walking unsteadily down the garden path.',
        },
      ],
      className: 'illustrated',
    },
    {
      id: 'page-13',
      blocks: [
        {
          kind: 'paragraph',
          content: ['When they stood up there were several green smears!'],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
    },
    {
      id: 'page-14',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"Let us climb up the rockery, and sit on the garden wall," said Moppet.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
    },
    {
      id: 'page-15',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            "They turned their pinafores back to front, and went up with a skip and a jump; Moppet's white tucker fell down into the road.",
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/tom27.png',
          alt: 'The kittens climbing the rockery with their pinafores back to front.',
        },
      ],
      className: 'illustrated',
    },
    {
      id: 'page-16',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Tom Kitten was quite unable to jump when walking upon his hind legs in trousers. He came up the rockery by degrees, breaking the ferns, and shedding buttons right and left.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
    },
    {
      id: 'page-17',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'He was all in pieces when he reached the top of the wall.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/tom28.png',
          alt: 'Tom Kitten in pieces at the top of the wall, his hat falling off.',
        },
      ],
      className: 'illustrated',
    },
    {
      id: 'page-18',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Moppet and Mittens tried to pull him together; his hat fell off, and the rest of his buttons burst.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/tom31.png',
          alt: 'Moppet and Mittens trying to pull Tom together.',
        },
      ],
      className: 'illustrated',
    },
    {
      id: 'page-19',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'While they were in difficulties, there was a pit pat paddle pat! and the three Puddle-Ducks came along the hard high road, marching one behind the other and doing the goose step—pit pat paddle pat! pit pat waddle pat!',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/tom32.png',
          alt: 'The three Puddle-Ducks marching along the road.',
        },
      ],
      className: 'illustrated',
    },
    {
      id: 'page-20',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'They stopped and stood in a row, and stared up at the kittens. They had very small eyes and looked surprised.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/tom35.png',
          alt: 'The Puddle-Ducks staring up at the kittens.',
        },
      ],
      className: 'illustrated',
    },
    {
      id: 'page-21',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Then the two duck-birds, Rebeccah and Jemima Puddle-Duck, picked up the hat and tucker and put them on.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/tom36.png',
          alt: 'Rebeccah and Jemima Puddle-Duck putting on the hat and tucker.',
        },
      ],
      className: 'illustrated',
    },
    {
      id: 'page-22',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            "Mittens laughed so that she fell off the wall. Moppet and Tom descended after her; the pinafores and all the rest of Tom's clothes came off on the way down.",
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/tom39.png',
          alt: 'Mittens falling off the wall, with Moppet and Tom following.',
        },
      ],
      className: 'illustrated',
    },
    {
      id: 'page-23',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"Come! Mr. Drake Puddle-Duck," said Moppet—"Come and help us to dress him! Come and button up Tom!"',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
    },
    {
      id: 'page-24',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Mr. Drake Puddle-Duck advanced in a slow sideways manner, and picked up the various articles.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/tom40.png',
          alt: 'Mr. Drake Puddle-Duck picking up Tom’s clothes.',
        },
      ],
      className: 'illustrated',
    },
    {
      id: 'page-25',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'But he put them on ',
            {
              type: 'text',
              text: 'himself!',
              marks: ['emphasis'],
            },
            ' They fitted him even worse than Tom Kitten.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/tom43.png',
          alt: 'Mr. Drake Puddle-Duck wearing Tom Kitten’s clothes.',
        },
      ],
      className: 'illustrated',
    },
    {
      id: 'page-26',
      blocks: [
        {
          kind: 'paragraph',
          content: ['"It\'s a very fine morning!" said Mr. Drake Puddle-Duck.'],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
    },
    {
      id: 'page-27',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'And he and Jemima and Rebeccah Puddle-Duck set off up the road, keeping step—pit pat, paddle pat! pit pat, waddle pat!',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/tom44.png',
          alt: 'The Puddle-Ducks setting off up the road in Tom’s clothes.',
        },
      ],
      className: 'illustrated',
    },
    {
      id: 'page-28',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Then Tabitha Twitchit came down the garden and found her kittens on the wall with no clothes on.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/tom47.png',
          alt: 'Mrs. Tabitha finding the kittens on the wall with no clothes on.',
        },
      ],
      className: 'illustrated',
    },
    {
      id: 'page-29',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'She pulled them off the wall, smacked them, and took them back to the house.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/tom48.png',
          alt: 'Mrs. Tabitha pulling the kittens off the wall.',
        },
      ],
      className: 'illustrated',
    },
    {
      id: 'page-30',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"My friends will arrive in a minute, and you are not fit to be seen; I am affronted," said Mrs. Tabitha Twitchit.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
    },
    {
      id: 'page-31',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'She sent them upstairs; and I am sorry to say she told her friends that they were in bed with the measles; which was not true.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/tom51.png',
          alt: 'Mrs. Tabitha telling her friends the kittens are in bed with the measles.',
        },
      ],
      className: 'illustrated',
    },
    {
      id: 'page-32',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Quite the contrary; they were not in bed: ',
            {
              type: 'text',
              text: 'not',
              marks: ['emphasis'],
            },
            ' in the least.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/tom52.png',
          alt: 'The three kittens making a commotion upstairs.',
        },
      ],
      className: 'illustrated',
    },
    {
      id: 'page-33',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Somehow there were very extraordinary noises over-head, which disturbed the dignity and repose of the tea party.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/tom55.png',
          alt: 'The tea party disturbed by noises overhead.',
        },
      ],
      className: 'illustrated',
    },
    {
      id: 'page-34',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'And I think that some day I shall have to make another, larger, book, to tell you more about Tom Kitten!',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
    },
    {
      id: 'page-35',
      blocks: [
        {
          kind: 'paragraph',
          content: ['As for the Puddle-Ducks—they went into a pond.'],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
    },
    {
      id: 'page-36',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'The clothes all came off directly, because there were no buttons.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/tom57.png',
          alt: 'The Puddle-Ducks in a pond as the clothes come off.',
        },
      ],
      className: 'illustrated',
    },
    {
      id: 'page-37',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'And Mr. Drake Puddle-Duck, and Jemima and Rebeccah, have been looking for them ever since.',
          ],
          size: 'lg',
        },
        {
          kind: 'heading',
          content: ['THE END'],
          size: 'large',
          align: 'center',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/tom58.png',
          alt: 'The Puddle-Ducks looking for the lost clothes.',
        },
      ],
      className: 'illustrated',
    },
  ],
});
