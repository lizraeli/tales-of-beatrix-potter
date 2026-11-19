import { defineBook } from '@story-engine/book-schema';

export default defineBook({
  id: 'jemima-puddle-duck',
  title: 'The Tale of Jemima Puddle-Duck',
  author: 'Beatrix Potter',
  language: 'en',
  attribution:
    'Originally published by Frederick Warne & Co. in 1908. Text and illustrations are public domain.',
  credits: {
    text: 'Text and illustrations prepared for Project Gutenberg by Robert Cicconetti, Emmy, and the Online Distributed Proofreading Team.',
    href: 'https://www.gutenberg.org/ebooks/14814',
    reader: 'Brad Bush',
    recording: 'The Great Big Treasury of Beatrix Potter',
    recordingHref: 'https://librivox.org/great-big-treasury-of-beatrix-potter/',
  },
  allowRestart: true,
  palette: {
    paper: '#fffaf0',
    ink: '#27231d',
  },
  sizeMap: {
    lg: 'clamp(1.1rem, 2.5vw, 1.8rem)',
    large: 'clamp(1.8rem, 5vw, 3.5rem)',
  },
  opening: {
    title: 'The Tale of Jemima Puddle-Duck',
    subtitle: 'By Beatrix Potter',
    startLabel: 'Begin reading',
    background: 'paper',
    color: 'ink',
    media: {
      type: 'image',
      role: 'illustration',
      src: '/1.png',
      alt: 'Jemima Puddle-duck walks through the wood beside the sandy-whiskered gentleman.',
    },
  },
  audioTracks: [{ id: 'story', src: '/audio/audio.mp3' }],
  pages: [
    {
      id: 'page-01',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'What a funny sight it is to see a brood of ducklings with a hen!',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'illustrated',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/8.png',
          alt: "The farmer's wife stands in the hen-house doorway while a hen watches a brood of ducklings.",
        },
      ],
    },
    {
      id: 'page-02',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            "—Listen to the story of Jemima Puddle-duck, who was annoyed because the farmer's wife would not let her hatch her own eggs.",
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
            'Her sister-in-law, Mrs. Rebeccah Puddle-duck, was perfectly willing to leave the hatching to some one else—"I have not the patience to sit on a nest for twenty-eight days; and no more have you, Jemima. You would let them go cold; you know you would!"',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'illustrated',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/11.png',
          alt: 'Jemima Puddle-duck faces Mrs. Rebeccah Puddle-duck and the hens in the barn.',
        },
      ],
    },
    {
      id: 'page-04',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"I wish to hatch my own eggs; I will hatch them all by myself," quacked Jemima Puddle-duck.',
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
      id: 'page-05',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'She tried to hide her eggs; but they were always found and carried off.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'illustrated',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/12.png',
          alt: 'Jemima Puddle-duck watches a boy carry off her eggs by the garden gate.',
        },
      ],
    },
    {
      id: 'page-06',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Jemima Puddle-duck became quite desperate. She determined to make a nest right away from the farm.',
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
      id: 'page-07',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'She set off on a fine spring afternoon along the cart-road that leads over the hill.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'illustrated',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/15.png',
          alt: 'Jemima Puddle-duck sets off along the cart-road in her shawl and poke bonnet.',
        },
      ],
    },
    {
      id: 'page-08',
      blocks: [
        {
          kind: 'paragraph',
          content: ['She was wearing a shawl and a poke bonnet.'],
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
      id: 'page-09',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'When she reached the top of the hill, she saw a wood in the distance.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'illustrated',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/16.png',
          alt: 'Jemima Puddle-duck stands at the top of the hill and looks toward the distant wood.',
        },
      ],
    },
    {
      id: 'page-10',
      blocks: [
        {
          kind: 'paragraph',
          content: ['She thought that it looked a safe quiet spot.'],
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
            'Jemima Puddle-duck was not much in the habit of flying. She ran downhill a few yards flapping her shawl, and then she jumped off into the air.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'illustrated',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/19.png',
          alt: 'Jemima Puddle-duck flaps her shawl and jumps off into the air.',
        },
      ],
    },
    {
      id: 'page-12',
      blocks: [
        {
          kind: 'paragraph',
          content: ['She flew beautifully when she had got a good start.'],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'illustrated',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/20.png',
          alt: 'Jemima Puddle-duck flies over the tree-tops in her poke bonnet.',
        },
      ],
    },
    {
      id: 'page-13',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'She skimmed along over the tree-tops until she saw an open place in the middle of the wood, where the trees and brushwood had been cleared.',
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
      id: 'page-14',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Jemima alighted rather heavily, and began to waddle about in search of a convenient dry nesting-place. She rather fancied a tree-stump amongst some tall fox-gloves.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'illustrated',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/23.png',
          alt: 'Jemima Puddle-duck looks through the tall fox-gloves at the sandy-whiskered gentleman reading a newspaper.',
        },
      ],
    },
    {
      id: 'page-15',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'But—seated upon the stump, she was startled to find an elegantly dressed gentleman reading a newspaper.',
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
      id: 'page-16',
      blocks: [
        {
          kind: 'paragraph',
          content: ['He had black prick ears and sandy coloured whiskers.'],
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
            '"Quack?" said Jemima Puddle-duck, with her head and her bonnet on one side—"Quack?"',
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
      id: 'page-18',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'The gentleman raised his eyes above his newspaper and looked curiously at Jemima—',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'illustrated',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/24.png',
          alt: 'The sandy-whiskered gentleman sits on a stump reading his newspaper while Jemima Puddle-duck speaks to him.',
        },
      ],
    },
    {
      id: 'page-19',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"Madam, have you lost your way?" said he. He had a long bushy tail which he was sitting upon, as the stump was somewhat damp.',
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
      id: 'page-20',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Jemima thought him mighty civil and handsome. She explained that she had not lost her way, but that she was trying to find a convenient dry nesting-place.',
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
      id: 'page-21',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"Ah! is that so? indeed!" said the gentleman with sandy whiskers, looking curiously at Jemima. He folded up the newspaper, and put it in his coat-tail pocket.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'illustrated',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/27.png',
          alt: 'Jemima Puddle-duck tells her troubles to the gentleman with sandy whiskers.',
        },
      ],
    },
    {
      id: 'page-22',
      blocks: [
        {
          kind: 'paragraph',
          content: ['Jemima complained of the superfluous hen.'],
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
      id: 'page-23',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"Indeed! how interesting! I wish I could meet with that fowl. I would teach it to mind its own business!"',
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
            '"But as to a nest—there is no difficulty: I have a sackful of feathers in my wood-shed. No, my dear madam, you will be in nobody\'s way. You may sit there as long as you like," said the bushy long-tailed gentleman.',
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
      id: 'page-25',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'He led the way to a very retired, dismal-looking house amongst the fox-gloves.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'illustrated',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/28.png',
          alt: 'The bushy long-tailed gentleman leads Jemima Puddle-duck to his house amongst the fox-gloves.',
        },
      ],
    },
    {
      id: 'page-26',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'It was built of faggots and turf, and there were two broken pails, one on top of another, by way of a chimney.',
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
      id: 'page-27',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"This is my summer residence; you would not find my earth—my winter house—so convenient," said the hospitable gentleman.',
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
      id: 'page-28',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'There was a tumble-down shed at the back of the house, made of old soap-boxes. The gentleman opened the door, and showed Jemima in.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'illustrated',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/31.png',
          alt: 'The sandy-whiskered gentleman opens the shed door and shows Jemima Puddle-duck in.',
        },
      ],
    },
    {
      id: 'page-29',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'The shed was almost quite full of feathers—it was almost suffocating; but it was comfortable and very soft.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'illustrated',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/32.png',
          alt: 'Jemima Puddle-duck settles into a nest in the shed full of feathers.',
        },
      ],
    },
    {
      id: 'page-30',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Jemima Puddle-duck was rather surprised to find such a vast quantity of feathers. But it was very comfortable; and she made a nest without any trouble at all.',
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
            'When she came out, the sandy whiskered gentleman was sitting on a log reading the newspaper—at least he had it spread out, but he was looking over the top of it.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'illustrated',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/35.png',
          alt: 'The sandy whiskered gentleman sits on a log and looks over his newspaper as Jemima Puddle-duck comes out of the shed.',
        },
      ],
    },
    {
      id: 'page-32',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'He was so polite, that he seemed almost sorry to let Jemima go home for the night. He promised to take great care of her nest until she came back again next day.',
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
      id: 'page-33',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'He said he loved eggs and ducklings; he should be proud to see a fine nestful in his wood-shed.',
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
      id: 'page-34',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Jemima Puddle-duck came every afternoon; she laid nine eggs in the nest. They were greeny white and very large. The foxy gentleman admired them immensely. He used to turn them over and count them when Jemima was not there.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'illustrated',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/36.png',
          alt: "The foxy gentleman turns over Jemima Puddle-duck's eggs in the nest of feathers.",
        },
      ],
    },
    {
      id: 'page-35',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'At last Jemima told him that she intended to begin to sit next day—"and I will bring a bag of corn with me, so that I need never leave my nest until the eggs are hatched. They might catch cold," said the conscientious Jemima.',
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
      id: 'page-36',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"Madam, I beg you not to trouble yourself with a bag; I will provide oats. But before you commence your tedious sitting, I intend to give you a treat. Let us have a dinner-party all to ourselves!',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'illustrated',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/39.png',
          alt: 'The hospitable gentleman with sandy whiskers bows and asks Jemima Puddle-duck to a dinner-party.',
        },
      ],
    },
    {
      id: 'page-37',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"May I ask you to bring up some herbs from the farm-garden to make a savoury omelette? Sage and thyme, and mint and two onions, and some parsley. I will provide lard for the stuff—lard for the omelette," said the hospitable gentleman with sandy whiskers.',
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
      id: 'page-38',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Jemima Puddle-duck was a simpleton: not even the mention of sage and onions made her suspicious.',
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
      id: 'page-39',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'She went round the farm-garden, nibbling off snippets of all the different sorts of herbs that are used for stuffing roast duck.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'illustrated',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/40.png',
          alt: 'Jemima Puddle-duck nibbles herbs in the farm-garden.',
        },
      ],
    },
    {
      id: 'page-40',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'And she waddled into the kitchen, and got two onions out of a basket.',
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
      id: 'page-41',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'The collie-dog Kep met her coming out, "What are you doing with those onions? Where do you go every afternoon by yourself, Jemima Puddle-duck?"',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'illustrated',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/43.png',
          alt: 'Kep meets Jemima Puddle-duck at the kitchen door and asks about her onions.',
        },
      ],
    },
    {
      id: 'page-42',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Jemima was rather in awe of the collie; she told him the whole story.',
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
      id: 'page-43',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'The collie listened, with his wise head on one side; he grinned when she described the polite gentleman with sandy whiskers.',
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
      id: 'page-44',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'He asked several questions about the wood, and about the exact position of the house and shed.',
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
      id: 'page-45',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Then he went out, and trotted down the village. He went to look for two fox-hound puppies who were out at walk with the butcher.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'illustrated',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/44.png',
          alt: "Kep trots down the village to the two fox-hound puppies waiting by the butcher's cart.",
        },
      ],
    },
    {
      id: 'page-46',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Jemima Puddle-duck went up the cart-road for the last time, on a sunny afternoon. She was rather burdened with bunches of herbs and two onions in a bag.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'illustrated',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/47.png',
          alt: 'Jemima Puddle-duck carries a bag of herbs and onions up the cart-road.',
        },
      ],
    },
    {
      id: 'page-47',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'She flew over the wood, and alighted opposite the house of the bushy long-tailed gentleman.',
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
      id: 'page-48',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'He was sitting on a log; he sniffed the air, and kept glancing uneasily round the wood. When Jemima alighted he quite jumped.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'illustrated',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/48.png',
          alt: 'The bushy long-tailed gentleman glances uneasily round the wood as Jemima Puddle-duck arrives, while Kep and the puppies hide behind a tree.',
        },
      ],
    },
    {
      id: 'page-49',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"Come into the house as soon as you have looked at your eggs. Give me the herbs for the omelette. Be sharp!"',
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
      id: 'page-50',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'He was rather abrupt. Jemima Puddle-duck had never heard him speak like that.',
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
      id: 'page-51',
      blocks: [
        {
          kind: 'paragraph',
          content: ['She felt surprised, and uncomfortable.'],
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
      id: 'page-52',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'While she was inside she heard pattering feet round the back of the shed. Some one with a black nose sniffed at the bottom of the door, and then locked it.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'illustrated',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/51.png',
          alt: 'Kep and the two fox-hound puppies creep round the back of the shed.',
        },
      ],
    },
    {
      id: 'page-53',
      blocks: [
        {
          kind: 'paragraph',
          content: ['Jemima became much alarmed.'],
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
      id: 'page-54',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'A moment afterwards there were most awful noises—barking, baying, growls and howls, squealing and groans.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'illustrated',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/52.png',
          alt: 'The fox-hound puppies chase the foxy-whiskered gentleman through the wood.',
        },
      ],
    },
    {
      id: 'page-55',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'And nothing more was ever seen of that foxy-whiskered gentleman.',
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
      id: 'page-56',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Presently Kep opened the door of the shed, and let out Jemima Puddle-duck.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'illustrated',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/55.png',
          alt: 'Kep opens the shed and lets Jemima Puddle-duck out, while a fox-hound puppy waits inside.',
        },
      ],
    },
    {
      id: 'page-57',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Unfortunately the puppies rushed in and gobbled up all the eggs before he could stop them.',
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
      id: 'page-58',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'He had a bite on his ear and both the puppies were limping.',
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
      id: 'page-59',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Jemima Puddle-duck was escorted home in tears on account of those eggs.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'illustrated',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/57.png',
          alt: 'Kep and the fox-hound puppies escort Jemima Puddle-duck home.',
        },
      ],
    },
    {
      id: 'page-60',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'She laid some more in June, and she was permitted to keep them herself: but only four of them hatched.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'illustrated',
      textAlign: 'left',
      verticalAlign: 'center',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/58.png',
          alt: 'Jemima Puddle-duck stands in the farmyard with the four ducklings she hatched.',
        },
      ],
    },
    {
      id: 'page-61',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Jemima Puddle-duck said that it was because of her nerves; but she had always been a bad sitter.',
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
    },
  ],
});
