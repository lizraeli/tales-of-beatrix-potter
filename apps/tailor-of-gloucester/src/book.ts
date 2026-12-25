import { defineBook } from '@story-engine/book-schema';

export default defineBook({
  id: 'tailor-of-gloucester',
  title: 'The Tailor of Gloucester',
  author: 'Beatrix Potter',
  language: 'en',
  attribution:
    'Originally published by Frederick Warne & Co. in 1903. Text and illustrations are public domain.',
  credits: {
    text: 'Text and illustrations prepared for Project Gutenberg by Robert Cicconetti, Emmy, and the Online Distributed Proofreading Team.',
    href: 'https://www.gutenberg.org/ebooks/14868',
    reader: 'Maria Kasper',
    recording: 'Christmas Short Works Collection 2019',
    recordingHref:
      'https://librivox.org/christmas-short-works-collection-2019-by-various/',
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
    title: 'The Tailor of Gloucester',
    subtitle: 'By Beatrix Potter',
    startLabel: 'Begin reading',
    background: 'paper',
    color: 'ink',
    media: {
      type: 'image',
      role: 'illustration',
      src: '/4.png',
      alt: 'The Mayor of Gloucester walks with his bride in the snow.',
    },
  },
  audioTracks: [
    {
      id: 'story',
      src: '/audio/csw19_tailorofgloucester_potter_mk_128kb.mp3',
    },
  ],
  pages: [
    {
      id: 'page-01',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'In the time of swords and periwigs and full-skirted coats with flowered lappets—when gentlemen wore ruffles, and gold-laced waistcoats of paduasoy and taffeta—there lived a tailor in Gloucester.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-02',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'He sat in the window of a little shop in Westgate Street, cross-legged on a table, from morning till dark.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-03',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'All day long while the light lasted he sewed and snippeted, piecing out his satin and pompadour, and lutestring; stuffs had strange names, and were very expensive in the days of the Tailor of Gloucester.',
          ],
          size: 'lg',
        }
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
          alt: 'The Tailor of Gloucester sits cross-legged on his worktable and sews beside the shop window.',
        },
      ]
    },
    {
      id: 'page-04',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'But although he sewed fine silk for his neighbours, he himself was very, very poor—a little old man in spectacles, with a pinched face, old crooked fingers, and a suit of thread-bare clothes.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-05',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'He cut his coats without waste, according to his embroidered cloth; they were very small ends and snippets that lay about upon the table—"Too narrow breadths for nought—except waistcoats for mice," said the tailor.',
          ],
          size: 'lg',
        }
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
          alt: 'The mice gather in the shop and try on scraps of cloth for waistcoats.',
        },
      ]
    },
    {
      id: 'page-06',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'One bitter cold day near Christmastime the tailor began to make a coat—a coat of cherry-coloured corded silk embroidered with pansies and roses, and a cream coloured satin waistcoat—trimmed with gauze and green worsted chenille—for the Mayor of Gloucester.',
          ],
          size: 'lg',
        }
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
          alt: 'A well-dressed lady mouse in a bonnet and flowered gown holds a looking-glass.',
        },
      ]
    },
    {
      id: 'page-07',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'The tailor worked and worked, and he talked to himself. He measured the silk, and turned it round and round, and trimmed it into shape with his shears; the table was all littered with cherry-coloured snippets.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-08',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"No breadth at all, and cut on the cross; it is no breadth at all; tippets for mice and ribbons for mobs! for mice!" said the Tailor of Gloucester.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-09',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'When the snow-flakes came down against the small leaded window-panes and shut out the light, the tailor had done his day\'s work; all the silk and satin lay cut out upon the table.',
          ],
          size: 'lg',
        }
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
          alt: 'The tailor leaves the shop, with cherry-coloured silk cuttings spread across the table.',
        },
      ]
    },
    {
      id: 'page-10',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'There were twelve pieces for the coat and four pieces for the waistcoat; and there were pocket flaps and cuffs, and buttons all in order. For the lining of the coat there was fine yellow taffeta; and for the button-holes of the waistcoat, there was cherry-coloured twist. And everything was ready to sew together in the morning, all measured and sufficient—except that there was wanting just one single skein of cherry-coloured twisted silk.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-11',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'The tailor came out of his shop at dark, for he did not sleep there at nights; he fastened the window and locked the door, and took away the key. No one lived there at night but little brown mice, and they run in and out without any keys!',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-12',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'For behind the wooden wainscots of all the old houses in Gloucester, there are little mouse staircases and secret trap-doors; and the mice run from house to house through those long narrow passages; they can run all over the town without going into the streets.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-13',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'But the tailor came out of his shop, and shuffled home through the snow. He lived quite near by in College Court, next the doorway to College Green; and although it was not a big house, the tailor was so poor he only rented the kitchen.',
          ],
          size: 'lg',
        }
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
          alt: 'The tailor walks home through the snow along a narrow Gloucester street.',
        },
      ]
    },
    {
      id: 'page-14',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'He lived alone with his cat; it was called Simpkin.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-15',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Now all day long while the tailor was out at work, Simpkin kept house by himself; and he also was fond of the mice, though he gave them no satin for coats!',
          ],
          size: 'lg',
        }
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
          alt: 'Simpkin sits on a chair in the kitchen and peers into an open drawer.',
        },
      ]
    },
    {
      id: 'page-16',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"Miaw?" said the cat when the tailor opened the door. "Miaw?"',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-17',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'The tailor replied—"Simpkin, we shall make our fortune, but I am worn to a ravelling. Take this groat (which is our last fourpence) and Simpkin, take a china pipkin; buy a penn\'orth of bread, a penn\'orth of milk and a penn\'orth of sausages. And oh, Simpkin, with the last penny of our fourpence buy me one penn\'orth of cherry-coloured silk. But do not lose the last penny of the fourpence, Simpkin, or I am undone and worn to a thread-paper, for I have NO MORE TWIST."',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-18',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Then Simpkin again said, "Miaw?" and took the groat and the pipkin, and went out into the dark.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-19',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'The tailor was very tired and beginning to be ill. He sat down by the hearth and talked to himself about that wonderful coat.',
          ],
          size: 'lg',
        }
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
          alt: 'The tailor sits asleep in a chair beside the kitchen fire.',
        },
      ]
    },
    {
      id: 'page-20',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"I shall make my fortune—to be cut bias—the Mayor of Gloucester is to be married on Christmas Day in the morning, and he hath ordered a coat and an embroidered waistcoat—to be lined with yellow taffeta—and the taffeta sufficeth; there is no more left over in snippets than will serve to make tippets for mice——"',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-21',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Then the tailor started; for suddenly, interrupting him, from the dresser at the other side of the kitchen came a number of little noises—',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-22',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Tip tap, tip tap, tip tap tip!',
              marks: ['emphasis'],
            },
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-23',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"Now what can that be?" said the Tailor of Gloucester, jumping up from his chair. The dresser was covered with crockery and pipkins, willow pattern plates, and tea-cups and mugs.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-24',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'The tailor crossed the kitchen, and stood quite still beside the dresser, listening, and peering through his spectacles. Again from under a tea-cup, came those funny little noises—',
          ],
          size: 'lg',
        }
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
          alt: 'The tailor leans over the dresser and looks under the crockery.',
        },
      ]
    },
    {
      id: 'page-25',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Tip tap, tip tap, Tip tap tip!',
              marks: ['emphasis'],
            },
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-26',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"This is very peculiar," said the Tailor of Gloucester; and he lifted up the tea-cup which was upside down.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-27',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Out stepped a little live lady mouse, and made a curtsey to the tailor! Then she hopped away down off the dresser, and under the wainscot.',
          ],
          size: 'lg',
        }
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
          alt: 'A lady mouse in a white apron and bonnet curtsies in front of a tea-cup.',
        },
      ]
    },
    {
      id: 'page-28',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'The tailor sat down again by the fire, warming his poor cold hands, and mumbling to himself——',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-29',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"The waistcoat is cut out from peach-coloured satin—tambour stitch and rose-buds in beautiful floss silk. Was I wise to entrust my last fourpence to Simpkin? One-and-twenty button-holes of cherry-coloured twist!"',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-30',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'But all at once, from the dresser, there came other little noises:',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-31',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Tip tap, tip tap, tip tap tip!',
              marks: ['emphasis'],
            },
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-32',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"This is passing extraordinary!" said the Tailor of Gloucester, and turned over another tea-cup, which was upside down.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-33',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Out stepped a little gentleman mouse, and made a bow to the tailor!',
          ],
          size: 'lg',
        }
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
          alt: 'A gentleman mouse in a blue coat bows in front of a large bowl.',
        },
      ]
    },
    {
      id: 'page-34',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'And then from all over the dresser came a chorus of little tappings, all sounding together, and answering one another, like watch-beetles in an old worm-eaten window-shutter—',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-35',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Tip tap, tip tap, tip tap tip',
              marks: ['emphasis'],
            },
            '!',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-36',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'And out from under tea-cups and from under bowls and basins, stepped other and more little mice who hopped away down off the dresser and under the wainscot.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-37',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'The tailor sat down, close over the fire, lamenting—"One-and-twenty button-holes of cherry-coloured silk! To be finished by noon of Saturday: and this is Tuesday evening. Was it right to let loose those mice, undoubtedly the property of Simpkin? Alack, I am undone, for I have no more twist!"',
          ],
          size: 'lg',
        }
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
          alt: 'More mice in aprons and caps stand together on the kitchen dresser.',
        },
      ]
    },
    {
      id: 'page-38',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'The little mice came out again, and listened to the tailor; they took notice of the pattern of that wonderful coat. They whispered to one another about the taffeta lining, and about little mouse tippets.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-39',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'And then all at once they all ran away together down the passage behind the wainscot, squeaking and calling to one another, as they ran from house to house; and not one mouse was left in the tailor\'s kitchen when Simpkin came back with the pipkin of milk!',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-40',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Simpkin opened the door and bounced in, with an angry "G-r-r-miaw!" like a cat that is vexed: for he hated the snow, and there was snow in his ears, and snow in his collar at the back of his neck. He put down the loaf and the sausages upon the dresser, and sniffed.',
          ],
          size: 'lg',
        }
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
          alt: 'Simpkin comes in through the door carrying a loaf and a bundle.',
        },
      ]
    },
    {
      id: 'page-41',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"Simpkin," said the tailor, "where is my twist?"',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-42',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'But Simpkin set down the pipkin of milk upon the dresser, and looked suspiciously at the tea-cups. He wanted his supper of little fat mouse!',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-43',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"Simpkin," said the tailor, "where is my TWIST?"',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-44',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'But Simpkin hid a little parcel privately in the tea-pot, and spit and growled at the tailor; and if Simpkin had been able to talk, he would have asked: "Where is my MOUSE?"',
          ],
          size: 'lg',
        }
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
          alt: 'Simpkin stands among the kitchen pots and hides a small parcel.',
        },
      ]
    },
    {
      id: 'page-45',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"Alack, I am undone!" said the Tailor of Gloucester, and went sadly to bed.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-46',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'All that night long Simpkin hunted and searched through the kitchen, peeping into cupboards and under the wainscot, and into the tea-pot where he had hidden that twist; but still he found never a mouse!',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-47',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Whenever the tailor muttered and talked in his sleep, Simpkin said "Miaw-ger-r-w-s-s-ch!" and made strange horrid noises, as cats do at night.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-48',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'For the poor old tailor was very ill with a fever, tossing and turning in his four-post bed; and still in his dreams he mumbled—"No more twist! no more twist!"',
          ],
          size: 'lg',
        }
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
          alt: 'The tailor lies ill in his four-post bed while Simpkin sits beside him.',
        },
      ]
    },
    {
      id: 'page-49',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'All that day he was ill, and the next day, and the next; and what should become of the cherry-coloured coat? In the tailor\'s shop in Westgate Street the embroidered silk and satin lay cut out upon the table—one-and-twenty button-holes—and who should come to sew them, when the window was barred, and the door was fast locked?',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-50',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'But that does not hinder the little brown mice; they run in and out without any keys through all the old houses in Gloucester!',
          ],
          size: 'lg',
        }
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
          alt: 'A mouse sits sewing with a needle while other mice watch from a hole in the wall.',
        },
      ]
    },
    {
      id: 'page-51',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Out of doors the market folks went trudging through the snow to buy their geese and turkeys, and to bake their Christmas pies; but there would be no Christmas dinner for Simpkin and the poor old Tailor of Gloucester.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-52',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'The tailor lay ill for three days and nights; and then it was Christmas Eve, and very late at night. The moon climbed up over the roofs and chimneys, and looked down over the gateway into College Court. There were no lights in the windows, nor any sound in the houses; all the city of Gloucester was fast asleep under the snow.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-53',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'And still Simpkin wanted his mice, and he mewed as he stood beside the four-post bed.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-54',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'But it is in the old story that all the beasts can talk, in the night between Christmas Eve and Christmas Day in the morning (though there are very few folk that can hear them, or know what it is that they say).',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-55',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'When the Cathedral clock struck twelve there was an answer—like an echo of the chimes—and Simpkin heard it, and came out of the tailor\'s door, and wandered about in the snow.',
          ],
          size: 'lg',
        }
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
          alt: 'Simpkin runs out through the snowy gateway into College Court.',
        },
      ]
    },
    {
      id: 'page-56',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'From all the roofs and gables and old wooden houses in Gloucester came a thousand merry voices singing the old Christmas rhymes—all the old songs that ever I heard of, and some that I don\'t know, like Whittington\'s bells.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-57',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'First and loudest the cocks cried out: "Dame, get up, and bake your pies!"',
          ],
          size: 'lg',
        }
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
          alt: 'Simpkin sits in the snowy street between the old houses of Gloucester.',
        },
      ]
    },
    {
      id: 'page-58',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"Oh, dilly, dilly, dilly!" sighed Simpkin.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-59',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'And now in a garret there were lights and sounds of dancing, and cats came from over the way.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-60',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"Hey, diddle, diddle, the cat and the fiddle! All the cats in Gloucester—except me," said Simpkin.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-61',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Under the wooden eaves the starlings and sparrows sang of Christmas pies; the jack-daws woke up in the Cathedral tower; and although it was the middle of the night the throstles and robins sang; the air was quite full of little twittering tunes.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-62',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'But it was all rather provoking to poor hungry Simpkin!',
          ],
          size: 'lg',
        }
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
          alt: 'Simpkin walks through the snow past the snow-covered houses of Gloucester.',
        },
      ]
    },
    {
      id: 'page-63',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Particularly he was vexed with some little shrill voices from behind a wooden lattice. I think that they were bats, because they always have very small voices—especially in a black frost, when they talk in their sleep, like the Tailor of Gloucester.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-64',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'They said something mysterious that sounded like—',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-65',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"Buz, quoth the blue fly, hum, quoth the bee,',
            { type: 'lineBreak' },
            'Buz and hum they cry, and so do we!"',
            { type: 'lineBreak' },
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'narrow',
      textAlign: 'center',
      verticalAlign: 'center'
    },
    {
      id: 'page-66',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'and Simpkin went away shaking his ears as if he had a bee in his bonnet.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-67',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'From the tailor\'s shop in Westgate came a glow of light; and when Simpkin crept up to peep in at the window it was full of candles. There was a snippeting of scissors, and snappeting of thread; and little mouse voices sang loudly and gaily—',
          ],
          size: 'lg',
        }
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
          alt: 'The mice sit sewing by candlelight at a table in the tailor\'s shop.',
        },
      ]
    },
    {
      id: 'page-68',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"Four-and-twenty tailors',
            { type: 'lineBreak' },
            'Went to catch a snail,',
            { type: 'lineBreak' },
            'The best man amongst them',
            { type: 'lineBreak' },
            'Durst not touch her tail,',
            { type: 'lineBreak' },
            'She put out her horns',
            { type: 'lineBreak' },
            'Like a little kyloe cow,',
            { type: 'lineBreak' },
            'Run, tailors, run! or she\'ll have you all e\'en now!"',
            { type: 'lineBreak' },
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'narrow',
      textAlign: 'center',
      verticalAlign: 'center'
    },
    {
      id: 'page-69',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Then without a pause the little mouse voices went on again—',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-70',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"Sieve my lady\'s oatmeal,',
            { type: 'lineBreak' },
            'Grind my lady\'s flour,',
            { type: 'lineBreak' },
            'Put it in a chestnut,',
            { type: 'lineBreak' },
            'Let it stand an hour——"',
            { type: 'lineBreak' },
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'narrow',
      textAlign: 'center',
      verticalAlign: 'center'
    },
    {
      id: 'page-71',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"Mew! Mew!" interrupted Simpkin, and he scratched at the door. But the key was under the tailor\'s pillow, he could not get in.',
          ],
          size: 'lg',
        }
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
          alt: 'Simpkin looks in at the shop window while two mice hold up a piece of red cloth.',
        },
      ]
    },
    {
      id: 'page-72',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'The little mice only laughed, and tried another tune—',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-73',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"Three little mice sat down to spin,',
            { type: 'lineBreak' },
            'Pussy passed by and she peeped in.',
            { type: 'lineBreak' },
            'What are you at, my fine little men?',
            { type: 'lineBreak' },
            'Making coats for gentlemen.',
            { type: 'lineBreak' },
            'Shall I come in and cut off your threads?',
            { type: 'lineBreak' },
            'Oh, no, Miss Pussy, you\'d bite off our heads!"',
            { type: 'lineBreak' },
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'narrow',
      textAlign: 'center',
      verticalAlign: 'center'
    },
    {
      id: 'page-74',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"Mew! Mew!" cried Simpkin. "Hey diddle dinketty?" answered the little mice—',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-75',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"Hey diddle dinketty, poppetty pet!',
            { type: 'lineBreak' },
            'The merchants of London they wear scarlet;',
            { type: 'lineBreak' },
            'Silk in the collar, and gold in the hem,',
            { type: 'lineBreak' },
            'So merrily march the merchantmen!"',
            { type: 'lineBreak' },
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'narrow',
      textAlign: 'center',
      verticalAlign: 'center'
    },
    {
      id: 'page-76',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'They clicked their thimbles to mark the time, but none of the songs pleased Simpkin; he sniffed and mewed at the door of the shop.',
          ],
          size: 'lg',
        }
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
          alt: 'The mice sing and sew together in the shop, holding candles and cloth.',
        },
      ]
    },
    {
      id: 'page-77',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"And then I bought',
            { type: 'lineBreak' },
            'A pipkin and a popkin,',
            { type: 'lineBreak' },
            'A slipkin and a slopkin,',
            { type: 'lineBreak' },
            'All for one farthing——',
            { type: 'lineBreak' },
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'narrow',
      textAlign: 'center',
      verticalAlign: 'center'
    },
    {
      id: 'page-78',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'and upon the kitchen dresser!" added the rude little mice.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-79',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"Mew! scratch! scratch!" scuffled Simpkin on the window-sill; while the little mice inside sprang to their feet, and all began to shout at once in little twittering voices: "No more twist! No more twist!" And they barred up the window shutters and shut out Simpkin.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-80',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'But still through the nicks in the shutters he could hear the click of thimbles, and little mouse voices singing—',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-81',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"No more twist! No more twist!"',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-82',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Simpkin came away from the shop and went home, considering in his mind. He found the poor old tailor without fever, sleeping peacefully.',
          ],
          size: 'lg',
        }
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
          alt: 'Simpkin sits on a chair and looks at the tailor sleeping peacefully in bed.',
        },
      ]
    },
    {
      id: 'page-83',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Then Simpkin went on tip-toe and took a little parcel of silk out of the tea-pot, and looked at it in the moonlight; and he felt quite ashamed of his badness compared with those good little mice!',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-84',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'When the tailor awoke in the morning, the first thing which he saw upon the patchwork quilt, was a skein of cherry-coloured twisted silk, and beside his bed stood the repentant Simpkin!',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-85',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"Alack, I am worn to a ravelling," said the Tailor of Gloucester, "but I have my twist!"',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-86',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'The sun was shining on the snow when the tailor got up and dressed, and came out into the street with Simpkin running before him.',
          ],
          size: 'lg',
        }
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
          alt: 'The tailor and Simpkin walk through a snowy Gloucester street toward the shop.',
        },
      ]
    },
    {
      id: 'page-87',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'The starlings whistled on the chimney stacks, and the throstles and robins sang—but they sang their own little noises, not the words they had sung in the night.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-88',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            '"Alack," said the tailor, "I have my twist; but no more strength—nor time—than will serve to make me one single button-hole; for this is Christmas Day in the Morning! The Mayor of Gloucester shall be married by noon—and where is his cherry-coloured coat?"',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-89',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'He unlocked the door of the little shop in Westgate Street, and Simpkin ran in, like a cat that expects something.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-90',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'But there was no one there! Not even one little brown mouse!',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-91',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'The boards were swept clean; the little ends of thread and the little silk snippets were all tidied away, and gone from off the floor.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-92',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'But upon the table—oh joy! the tailor gave a shout—there, where he had left plain cuttings of silk—there lay the most beautifullest coat and embroidered satin waistcoat that ever were worn by a Mayor of Gloucester.',
          ],
          size: 'lg',
        }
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
          alt: 'The tailor and Simpkin find the finished cherry-coloured coat lying on the shop table.',
        },
      ]
    },
    {
      id: 'page-93',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'There were roses and pansies upon the facings of the coat; and the waistcoat was worked with poppies and corn-flowers.',
          ],
          size: 'lg',
        }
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
          alt: 'The embroidered coat and waistcoat lie finished, with a note that reads NO MORE TWIST.',
        },
      ]
    },
    {
      id: 'page-94',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Everything was finished except just one single cherry-coloured button-hole, and where that button-hole was wanting there was pinned a scrap of paper with these words—in little teeny weeny writing—',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-95',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'NO MORE TWIST',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'narrow',
      textAlign: 'center',
      verticalAlign: 'center'
    },
    {
      id: 'page-96',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'And from then began the luck of the Tailor of Gloucester; he grew quite stout, and he grew quite rich.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-97',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'He made the most wonderful waistcoats for all the rich merchants of Gloucester, and for all the fine gentlemen of the country round.',
          ],
          size: 'lg',
        }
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
          alt: 'The mice gather around the finished embroidered clothes, lace, and sewing things.',
        },
      ]
    },
    {
      id: 'page-98',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Never were seen such ruffles, or such embroidered cuffs and lappets! But his button-holes were the greatest triumph of it all.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-99',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'The stitches of those button-holes were so neat—',
            {
              type: 'text',
              text: 'so',
              marks: ['emphasis'],
            },
            ' neat—I wonder how they could be stitched by an old man in spectacles, with crooked old fingers, and a tailor\'s thimble.',
          ],
          size: 'lg',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    },
    {
      id: 'page-100',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'The stitches of those button-holes were so small—',
            {
              type: 'text',
              text: 'so',
              marks: ['emphasis'],
            },
            ' small—they looked as if they had been made by little mice!',
          ],
          size: 'lg',
        },
        {
          kind: 'heading',
          content: [
            'THE END',
          ],
          size: 'large',
          align: 'center',
        }
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'center'
    }
  ],
});
