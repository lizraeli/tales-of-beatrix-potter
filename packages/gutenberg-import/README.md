# Gutenberg import

Turns a saved Project Gutenberg HTML ebook into a first-draft Story Engine
`book.ts`, and copies nearby images into a public directory.

The importer targets illustrated ebookmaker HTML: a `#pg-header`, story
paragraphs, and `.fig` images. Each `<p>` becomes a page. A figure is attached
only to the following paragraph. Front matter before the first paragraph is
skipped, except the last pre-story image which becomes the opening
illustration. `THE END` is appended to the last page.

Alt text, audio, and layout polish are left for hand editing. After import,
`npm run transparent-images -- <story-id>` converts JPEG/GIF plates in
`public/` to transparent PNGs and updates `book.ts` paths.

```bash
npm run import-gutenberg -- path/to/pg.html --out apps/tom-kitten/src/book.ts --id tom-kitten
```

Pass `--public` to choose the image output directory. If omitted, images go to
`public/` next to `src/book.ts`. Pass `--force` to replace an existing file.
