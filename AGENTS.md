# Story Engine — agent notes

`README.md` is the project documentation. This file is the procedure for adding a Beatrix Potter story. Do not commit, push, or open a pull request unless the task asks for it.

A story is a folder `apps/<story-id>/` with a `src/book.ts`. The story commands, the gallery catalog, and `build-gallery` find stories from that file. Nothing else has to be registered.

The site is a Beatrix Potter collection. Leave the gallery heading in `apps/gallery/src/main.ts` and the app name in `apps/gallery/public/manifest.webmanifest` as they are. Do not edit `packages/`, `scripts/`, or any other app while adding a story. If the task cannot be finished without that, stop and report why.

## What the task provides

The task names either a prepared source folder, or the links needed to create one.

A prepared source folder must already contain:

- one saved Project Gutenberg HTML file
- the image files that HTML references, at the relative paths it uses
- one narration MP3 of the whole tale

When the task gives Gutenberg and LibriVox links instead, create `inspiration/<story-id>/` and download into it. Stop if that folder already exists. `inspiration/` is gitignored; leave the downloaded files there.

Take the Gutenberg ebook number from the task. It may be an ebook page (`https://www.gutenberg.org/ebooks/14868`), a cache zip URL, or a `*-images.html` URL. Download this zip:

```text
https://www.gutenberg.org/cache/epub/<ebook-number>/pg<ebook-number>-h.zip
```

Unpack it into `inspiration/<story-id>/`. The zip contains `pg<ebook-number>-images.html` and an `images/` folder. That HTML is the same file as the online `*-images.html` page, and the image paths stay relative. Use `pg<ebook-number>-images.html` for import.

Do not download `https://www.gutenberg.org/files/<ebook-number>/<ebook-number>-h.zip`. That archive unpacks an older `*-h.htm` file, which the importer rejects. Do not save the online HTML by itself: the pictures are separate files.

Download the narration MP3 from the URL in the task into the same folder. Keep the original filename when it has no spaces.

The importer accepts HTML with a `#pg-header` or the marker `START OF THE PROJECT GUTENBERG`. A saved `*-images.html` file is the usual form. Older `*-h.htm` files may use `START OF THIS PROJECT GUTENBERG` and no `#pg-header`; if import rejects the file, stop and report that.

Check every `img` `src`. When an `img` sits inside a link, also check the link `href`: that is often the full plate, and the `src` is only a thumbnail (`*-tb.jpg`). If a download fails, the zip has no `*-images.html`, the MP3 is missing, or a referenced image path does not resolve to a file, stop and report what is missing.

Do not download any other Gutenberg formats, and do not fetch pages beyond the zip, the MP3, and a LibriVox collection page needed for the recording title.

The task may also name the story id. If it does not, derive one from the title: lowercase letters, digits, and single hyphens, such as `benjamin-bunny`. Use that same id for the folder, the `id` in `book.ts`, and the package name `@story-engine/<story-id>`. Stop if `apps/<story-id>/` already exists.

The task may also name the LibriVox reader, recording title, and recording URL. If the recording title is missing and the task gives the collection URL, read the title from that page. If the reader, recording title, or recording URL is still missing, stop and ask. Do not guess them from the MP3 filename.

## Steps

**1. Import.** From the repo root:

```bash
npm run import-gutenberg -- <source>/<file>.html \
  --out apps/<story-id>/src/book.ts \
  --id <story-id>
```

Read the importer's warnings. It makes one page per paragraph, starting at the first non-empty `<p>`. That paragraph is often front matter ("Author of…", "First published 1907", a dedication, or a Gutenberg title line), so the draft may begin before the story. The importer attaches each figure to the following paragraph, and uses the last image before that first paragraph as the cover.

A node is a figure when it has `class="fig"` or a direct child `img`. `class="figcenter"` is imported when the `img` is a direct child, as in Tom Kitten. A plate whose `img` is inside a link is skipped with no warning, even when the wrapper is `class="fig"` or `class="figcenter"`. Two figures in a row keep only the later plate; the earlier one is dropped with no warning.

After import, compare the HTML plates with `book.ts` and `public/`. Restore every missing story plate: copy the full image into `public/` (use the link `href` when the `src` is a thumbnail) and attach it to the following paragraph. Leave the publisher emblem and other non-story images off the pages. Move any plate that belongs on a different page in step 2. Do not edit `packages/` to change the importer.

If import copied no images, create `public/` when you copy the missing plates.

**2. Edit `book.ts`.** Finish this before aligning. Alignment timings follow the page text, so later text edits make them stale.

- Delete pages that are not the story: Gutenberg boilerplate, title-page fragments, publication lines ("First published 1907"), copyright, dedications, and publisher emblems. Keep from the first sentence of the story through the end.
- Keep the `THE END` heading on the last page. If the source has none, add it there.
- After deletions, renumber page ids so they stay sequential (`page-01`, `page-02`, …).
- Check each illustration against its page. The importer always attaches a figure to the next paragraph; move an image when it belongs to a different page. When two plates sat in a row, they usually belong on two neighbouring pages.
- Replace every alt string. Gutenberg alt text may be a short label, a story sentence, or the importer fallback `Illustration (tom04)`. Write one sentence that says who is shown and what they are doing, ending with a period, and use the characters' names from the text. Look at the image.
- Keep the imported cover when it is a story illustration. If the cover is missing, or it is a Gutenberg cover, a title-page ornament, a publication page, or a publisher emblem, use the frontispiece (the story illustration on the title page) and note the swap.
- If `opening.title` is only the first heading of a split title page, set it to the book's title.
- Set `attribution` to `Originally published by Frederick Warne & Co. in YEAR. Text and illustrations are public domain.` Take YEAR from a "First published YYYY" line in the HTML. If there is no such line, use the year printed with Frederick Warne on the title page. If the HTML has no year at all, stop and ask. Do not guess.
- Add `credits`, matching the other stories. Set `text` from the HTML "Produced by" / credits line, and `href` to `https://www.gutenberg.org/ebooks/<number>` from the ebook number in the HTML. Set `reader`, `recording`, and `recordingHref` from the task. All three narration fields are required together. If the HTML has no ebook number or credits line, stop and ask.
- Keep the imported `palette`, `sizeMap`, `allowRestart`, and page layouts.

**3. Glossary.** `npm run generate-glossary -- <story-id>` adds this story's uncommon words to `glossary/dictionary.json`. The command matches the page text, so run it only after that text is finished. A later text edit makes the saved excerpts stale.

`.env` must already exist, and `GEMINI_API_KEY` must already be in it. The npm script loads `.env` before the glossary command runs. If `.env` is missing, or the command reports that the key is missing, stop and report that. Do not invent a key. The command sends the story text to Google. It does not change page text, pictures, or narration timings, and it does not need the MP3.

A story already listed in `glossary/dictionary.json` is skipped. Do not pass `--force` to ask again hoping for a different list. Leave `glossary/dictionary.json` in the working tree.

**4. Scaffold the app.** Copy these files from `apps/tom-kitten/`, without overwriting `src/book.ts`:

- `package.json`
- `tsconfig.json`
- `vite.config.mjs`
- `index.html`
- `src/main.ts`
- `src/style.css`
- `src/vite-env.d.ts`
- `vitest.config.ts`

In `package.json`, set `name` to `@story-engine/<story-id>`. In `index.html`, set the `<title>` to the book's title. Leave `src/main.ts` and `src/style.css` unchanged. Then run `npm install` so the new workspace is linked.

**5. Plates.** `npm run transparent-images -- <story-id>` converts JPEG and GIF plates in `public/` to transparent PNGs and updates the paths in `book.ts`. The command needs ImageMagick `magick` on `PATH`. If `magick` is missing, stop and report that. Do not install it.

**6. Narration.** Create `public/audio/` if it does not exist. Copy the MP3 there, keeping its filename when the name has no spaces. Add one track to `book.ts`:

```ts
audioTracks: [
  { id: 'story', src: '/audio/<filename>.mp3' },
],
```

`src` must start with `/`. Do not add a second track. Do not trim, split, or rename the audio beyond removing spaces.

**7. Test.** Add `src/book.test.ts`, modelled on `apps/jemima-puddle-duck/src/book.test.ts`. Assert the page count, a sentence from a middle page, `THE END` on the last page, a non-empty alt on every image, the cover `src`, the `credits` object, and the single audio track. Also read `public/generated/book.json` and assert that some page has `audio`. Resolve that path with `fileURLToPath` (do not use a blanket `try/catch` around `new URL(..., import.meta.url)`, which throws under Vitest's jsdom and hides errors).

**8. Align.** `npm run prepare-book -- <story-id>` compiles and aligns. The aligner venv is expected to exist already (`tools/audio-aligner/.venv`, set up in `README.md`). FFmpeg must be on `PATH`. If the command reports that the venv is missing, or that FFmpeg is missing, stop. Do not create the venv or install Python packages or FFmpeg. If model download fails, stop and report that; a Hugging Face token may be required.

The aligner prints a line like `story: aligned 37/37 pages (0 low confidence)`. If any page is low confidence, stop and report that line and the page ids. Leave the generated files in place. `public/generated/book.json` is committed with the story. If that file already exists, pass `--force` to replace it. Do not trim the MP3 and do not run again with `--force` hoping for a different result.

If the task itself says the recording has a spoken intro, outro, or more than one tale, stop before this step and report that.

## Checks

All of these must pass before you stop:

```bash
npm test --workspace @story-engine/<story-id>
npm run typecheck --workspace @story-engine/<story-id>
npm run build --workspace @story-engine/<story-id>
```

Do not run `npm run dev` to check the story. It serves until interrupted. The build output is `apps/<story-id>/dist/`.

`public/generated/book.source.json` and `public/generated/recordings.json` are gitignored. The MP3, the PNGs, `public/generated/book.json`, and `glossary/dictionary.json` stay in the working tree.

## Report

Leave the changes uncommitted. Report:

- the story id and the files added, including `public/generated/book.json`
- the source folder, and the Gutenberg zip and MP3 URLs when those files were downloaded
- the page count and illustration count
- pages deleted as front matter, plates restored after import, images moved, and the cover chosen
- the publication year used
- the credits used
- the aligner's summary line
- the glossary command's summary line (`added`, `kept`, `rejected`)
- the result of the three checks
- that a person still needs to read the story in a browser and listen to the narration against the highlighting, especially the first and last pages, and tap a few underlined words to read the definitions
