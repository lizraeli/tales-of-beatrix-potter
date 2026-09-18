import { defineBook } from '@story-engine/book-schema';

export default defineBook({
  id: 'peter-rabbit',
  title: 'The Tale of Peter Rabbit',
  author: 'Beatrix Potter',
  language: 'en',
  attribution:
    'Originally published by Frederick Warne & Co. in 1902. Text and illustrations are public domain.',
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
    title: 'The Tale of Peter Rabbit',
    subtitle: 'By Beatrix Potter · Frederick Warne & Co., 1902',
    startLabel: 'Begin reading',
    background: 'paper',
    color: 'ink',
    media: {
      type: 'image',
      role: 'illustration',
      src: '/peter02.png',
      alt: 'Peter Rabbit beneath the title of the story.',
    },
  },
  audioTracks: [
    {
      id: 'story',
      src: '/audio/peter_rabbit.mp3',
    },
  ],
  pages: [
    {
      id: 'page-01',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Once upon a time there were four little Rabbits, and their names were—',
          ],
          size: 'lg',
        },
        {
          kind: 'paragraph',
          content: [
            'Flopsy,',
            {
              type: 'lineBreak',
            },
            'Mopsy,',
            {
              type: 'lineBreak',
            },
            'Cotton-tail,',
            {
              type: 'lineBreak',
            },
            'and Peter.',
          ],
          size: 'lg',
          nowrap: true,
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'narrow',
      textAlign: 'center',
      verticalAlign: 'center',
    },
    {
      id: 'page-02',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'They lived with their Mother in a sand-bank, underneath the root of a very big fir-tree.',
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
          src: '/peter08.png',
          alt: 'The rabbit family beneath the roots of a fir tree.',
        },
      ],
      className: 'peter-page--illustrated',
    },
    {
      id: 'page-03',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            "'Now my dears,' said old Mrs. Rabbit one morning, 'you may go into the fields or down the lane, but don't go into Mr. McGregor's garden: your Father had an accident there; he was put in a pie by Mrs. McGregor.'",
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
          src: '/peter11.png',
          alt: 'Mrs. Rabbit warning her children about Mr. McGregor.',
        },
      ],
      className: 'peter-page--illustrated',
    },
    {
      id: 'page-04',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            "'Now run along, and don't get into mischief. I am going out.'",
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
          src: '/peter12.png',
          alt: 'Mrs. Rabbit setting out with her basket and umbrella.',
        },
      ],
      className: 'peter-page--illustrated',
    },
    {
      id: 'page-05',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            "Then old Mrs. Rabbit took a basket and her umbrella, and went through the wood to the baker's. She bought a loaf of brown bread and five currant buns.",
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
          src: '/peter15.png',
          alt: 'Mrs. Rabbit walking through the wood to the baker.',
        },
      ],
      className: 'peter-page--illustrated',
    },
    {
      id: 'page-06',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Flopsy, Mopsy, and Cotton-tail, who were good little bunnies, went down the lane to gather blackberries:',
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
          src: '/peter16.png',
          alt: 'Flopsy, Mopsy, and Cotton-tail gathering blackberries.',
        },
      ],
      className: 'peter-page--illustrated',
    },
    {
      id: 'page-07',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            "But Peter, who was very naughty, ran straight away to Mr. McGregor's garden, and squeezed under the gate!",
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
          src: '/peter19.png',
          alt: 'Peter Rabbit squeezing beneath the garden gate.',
        },
      ],
      className: 'peter-page--illustrated',
    },
    {
      id: 'page-08',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'First he ate some lettuces and some French beans; and then he ate some radishes;',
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
          src: '/peter20.png',
          alt: 'Peter eating vegetables in Mr. McGregor’s garden.',
        },
      ],
      className: 'peter-page--illustrated',
    },
    {
      id: 'page-09',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'And then, feeling rather sick, he went to look for some parsley.',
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
          src: '/peter23.png',
          alt: 'Peter looking among the garden plants for parsley.',
        },
      ],
      className: 'peter-page--illustrated',
    },
    {
      id: 'page-10',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'But round the end of a cucumber frame, whom should he meet but Mr. McGregor!',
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
          src: '/peter24.png',
          alt: 'Peter encountering Mr. McGregor in the garden.',
        },
      ],
      className: 'peter-page--illustrated',
    },
    {
      id: 'page-11',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            "Mr. McGregor was on his hands and knees planting out young cabbages, but he jumped up and ran after Peter, waving a rake and calling out, 'Stop thief!'",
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
          src: '/peter27.png',
          alt: 'Mr. McGregor chasing Peter with a rake.',
        },
      ],
      className: 'peter-page--illustrated',
    },
    {
      id: 'page-12',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Peter was most dreadfully frightened; he rushed all over the garden, for he had forgotten the way back to the gate.',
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
          src: '/peter28.png',
          alt: 'A frightened Peter running through the garden.',
        },
      ],
      className: 'peter-page--illustrated',
    },
    {
      id: 'page-13',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'He lost one of his shoes among the cabbages, and the other shoe amongst the potatoes.',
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
            'After losing them, he ran on four legs and went faster, so that I think he might have got away altogether if he had not unfortunately run into a gooseberry net, and got caught by the large buttons on his jacket. It was a blue jacket with brass buttons, quite new.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'top',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/peter31.png',
          alt: 'Peter caught by his jacket buttons in a gooseberry net.',
        },
      ],
      className: 'peter-page--illustrated',
    },
    {
      id: 'page-15',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Peter gave himself up for lost, and shed big tears; but his sobs were overheard by some friendly sparrows, who flew to him in great excitement, and implored him to exert himself.',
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
          src: '/peter32.png',
          alt: 'Sparrows encouraging Peter to free himself.',
        },
      ],
      className: 'peter-page--illustrated',
    },
    {
      id: 'page-16',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Mr. McGregor came up with a sieve, which he intended to pop upon the top of Peter; but Peter wriggled out just in time, leaving his jacket behind him.',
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
          src: '/peter35.png',
          alt: 'Peter escaping as Mr. McGregor approaches with a sieve.',
        },
      ],
      className: 'peter-page--illustrated',
    },
    {
      id: 'page-17',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'And rushed into the tool-shed, and jumped into a can. It would have been a beautiful thing to hide in, if it had not had so much water in it.',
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
          src: '/peter36.png',
          alt: 'Peter hiding in a watering can inside the tool shed.',
        },
      ],
      className: 'peter-page--illustrated',
    },
    {
      id: 'page-18',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Mr. McGregor was quite sure that Peter was somewhere in the tool-shed, perhaps hidden underneath a flower-pot. He began to turn them over carefully, looking under each.',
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
          src: '/peter39.png',
          alt: 'Mr. McGregor searching beneath flowerpots.',
        },
      ],
      className: 'peter-page--illustrated',
    },
    {
      id: 'page-19',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            "Presently Peter sneezed—'Kertyschoo!' Mr. McGregor was after him in no time.",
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
          src: '/peter40.png',
          alt: 'Peter fleeing Mr. McGregor after sneezing.',
        },
      ],
      className: 'peter-page--illustrated',
    },
    {
      id: 'page-20',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'And tried to put his foot upon Peter, who jumped out of a window, upsetting three plants. The window was too small for Mr. McGregor, and he was tired of running after Peter. He went back to his work.',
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
            'Peter sat down to rest; he was out of breath and trembling with fright, and he had not the least idea which way to go. Also he was very damp with sitting in that can.',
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
          src: '/peter43.png',
          alt: 'A damp and exhausted Peter resting.',
        },
      ],
      className: 'peter-page--illustrated',
    },
    {
      id: 'page-22',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'After a time he began to wander about, going lippity—lippity—not very fast, and looking all round.',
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
      id: 'page-23',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'He found a door in a wall; but it was locked, and there was no room for a fat little rabbit to squeeze underneath.',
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
          src: '/peter44.png',
          alt: 'An old mouse carrying peas and beans.',
        },
      ],
      className: 'peter-page--illustrated',
    },
    {
      id: 'page-24',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'An old mouse was running in and out over the stone doorstep, carrying peas and beans to her family in the wood. Peter asked her the way to the gate, but she had such a large pea in her mouth that she could not answer. She only shook her head at him. Peter began to cry.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'top',
    },
    {
      id: 'page-25',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Then he tried to find his way straight across the garden, but he became more and more puzzled. Presently, he came to a pond where Mr. McGregor filled his water-cans. A white cat was staring at some gold-fish, she sat very, very still, but now and then the tip of her tail twitched as if it were alive. Peter thought it best to go away without speaking to her; he had heard about cats from his cousin, little Benjamin Bunny.',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'top',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/peter47.png',
          alt: 'A white cat watching goldfish beside the pond.',
        },
      ],
      className: 'peter-page--illustrated',
    },
    {
      id: 'page-26',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'He went back towards the tool-shed, but suddenly, quite close to him, he heard the noise of a hoe—scr-r-ritch, scratch, scratch, scritch. Peter scuttered underneath the bushes. But presently, as nothing happened, he came out, and climbed upon a wheelbarrow and peeped over. The first thing he saw was Mr. McGregor hoeing onions. His back was turned towards Peter, and beyond him was the gate!',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'top',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/peter48.png',
          alt: 'Peter peeping over a wheelbarrow toward the gate.',
        },
      ],
      className: 'peter-page--illustrated',
    },
    {
      id: 'page-27',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Peter got down very quietly off the wheelbarrow; and started running as fast as he could go, along a straight walk behind some black-currant bushes. Mr. McGregor caught sight of him at the corner, but Peter did not care. He slipped underneath the gate, and was safe at last in the wood outside the garden.',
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
          src: '/peter51.png',
          alt: 'Peter running toward safety beyond the garden gate.',
        },
      ],
      className: 'peter-page--illustrated',
    },
    {
      id: 'page-28',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Mr. McGregor hung up the little jacket and the shoes for a scare-crow to frighten the blackbirds.',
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
          src: '/peter52.png',
          alt: 'Peter’s jacket and shoes hung as a scarecrow.',
        },
      ],
      className: 'peter-page--illustrated',
    },
    {
      id: 'page-29',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'Peter never stopped running or looked behind him till he got home to the big fir-tree.',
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
      id: 'page-30',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'He was so tired that he flopped down upon the nice soft sand on the floor of the rabbit-hole and shut his eyes. His mother was busy cooking; she wondered what he had done with his clothes. It was the second little jacket and pair of shoes that Peter had lost in a fortnight!',
          ],
          size: 'lg',
        },
      ],
      background: 'paper',
      color: 'ink',
      layout: 'prose',
      textAlign: 'left',
      verticalAlign: 'top',
      media: [
        {
          type: 'image',
          role: 'illustration',
          src: '/peter55.png',
          alt: 'Peter returning home exhausted to the rabbit hole.',
        },
      ],
      className: 'peter-page--illustrated',
    },
    {
      id: 'page-31',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'I am sorry to say that Peter was not very well during the evening.',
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
          src: '/peter57.png',
          alt: 'Peter tucked into bed while his mother tends him.',
        },
      ],
      className: 'peter-page--illustrated',
    },
    {
      id: 'page-32',
      blocks: [
        {
          kind: 'paragraph',
          content: [
            'His mother put him to bed, and made some camomile tea; and she gave a dose of it to Peter!',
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
          content: ["'One table-spoonful to be taken at bed-time.'"],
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
            'But Flopsy, Mopsy, and Cotton-tail had bread and milk and blackberries for supper.',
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
          src: '/peter58.png',
          alt: 'Flopsy, Mopsy, and Cotton-tail eating their supper.',
        },
      ],
      className: 'peter-page--illustrated',
    },
  ],
});
