# Story Engine — agent notes

`README.md` is the project documentation. This file is the procedure for adding a Beatrix Potter story. Do not commit, push, or open a pull request unless the task asks for it.

A story is a folder `apps/<story-id>/` with a `src/book.ts`. The story commands, the gallery catalog, and `build-gallery` find stories from that file. Nothing else has to be registered.

The site is a Beatrix Potter collection. Leave the gallery heading in `apps/gallery/src/main.ts` and the app name in `apps/gallery/public/manifest.webmanifest` as they are. Do not edit `packages/`, `scripts/`, or any other app while adding a story. If the task cannot be finished without that, stop and report why.

## What the task provides

The task names a source folder. That folder must already contain:

- one saved Project Gutenberg HTML file
- the image files that HTML references, at the relative paths it uses
- one narration MP3 of the whole tale

Do not download HTML, images, or audio. If any of the three is missing, or an image path in the HTML does not resolve to a file, stop and report what is missing.

The task may also name the story id. If it does not, derive one from the title: lowercase letters, digits, and single hyphens, such as `benjamin-bunny`. Use that same id for the folder, the `id` in `book.ts`, and the package name `@story-engine/<story-id>`. Stop if `apps/<story-id>/` already exists.

## Steps

**1. Import.** From the repo root:

```bash
npm run import-gutenberg -- <source>/<file>.html \
  --out apps/<story-id>/src/book.ts \
  --id <story-id>
```

Read the importer's warnings. It makes one page per paragraph, attaches each figure to the following paragraph, and uses the last image before the story as the cover.

**2. Edit `book.ts`.** Finish this before aligning. Alignment timings follow the page text, so later text edits make them stale.

- Delete pages that are not the story: publication lines ("First published 1907"), copyright, and dedications. Keep from the first sentence of the story through the end.
- Keep the `THE END` heading on the last page.
- After deletions, renumber page ids so they stay sequential (`page-01`, `page-02`, …).
- Check each illustration against its page. The importer always attaches a figure to the next paragraph; move an image when it belongs to a different page.
- Replace every alt string. The importer's fallback looks like `Illustration (tom04)`. Write one sentence that says who is shown and what they are doing, ending with a period, and use the characters' names from the text. Look at the image.
- Keep the imported cover when it is a story illustration. If it is a Gutenberg cover or a publication page, use the first story illustration and note the swap.
- Set `attribution` to `Originally published by Frederick Warne & Co. in YEAR. Text and illustrations are public domain.` Take YEAR from a "First published YYYY" line in the HTML. If there is no year, stop and ask. Do not guess.
- Keep the imported `palette`, `sizeMap`, `allowRestart`, and page layouts.

**3. Scaffold the app.** Copy these files from `apps/tom-kitten/`, without overwriting `src/book.ts`:

- `package.json`
- `tsconfig.json`
- `vite.config.mjs`
- `index.html`
- `src/main.ts`
- `src/style.css`
- `src/vite-env.d.ts`
- `vitest.config.ts`

In `package.json`, set `name` to `@story-engine/<story-id>`. In `index.html`, set the `<title>` to the book's title. Leave `src/main.ts` and `src/style.css` unchanged. Then run `npm install` so the new workspace is linked.

**4. Plates.** `npm run transparent-images -- <story-id>` converts JPEG and GIF plates in `public/` to transparent PNGs and updates the paths in `book.ts`.

**5. Narration.** Copy the MP3 to `public/audio/`, keeping its filename when the name has no spaces. Add one track to `book.ts`:

```ts
audioTracks: [
  { id: 'story', src: '/audio/<filename>.mp3' },
],
```

`src` must start with `/`. Do not add a second track. Do not trim, split, or rename the audio beyond removing spaces.

**6. Test.** Add `src/book.test.ts`, modelled on `apps/peter-rabbit/src/book.test.ts`. Assert the page count, a sentence from a middle page, `THE END` on the last page, a non-empty alt on every image, the cover `src`, and the single audio track. Also read `public/generated/book.json` and assert that some page has `audio`. Fail if that file is missing.

**7. Align.** `npm run prepare-book -- <story-id>` compiles and aligns. The aligner venv is expected to exist already (`tools/audio-aligner/.venv`, set up in `README.md`). If the command reports that the venv is missing, stop. Do not create the venv or install Python packages.

The aligner prints a line like `story: aligned 37/37 pages (0 low confidence)`. If any page is low confidence, stop and report that line and the page ids. Leave the generated files in place. Do not trim the MP3 and do not run again with `--force` hoping for a different result.

If the task itself says the recording has a spoken intro, outro, or more than one tale, stop before this step and report that.

## Checks

All of these must pass before you stop:

```bash
npm test --workspace @story-engine/<story-id>
npm run typecheck --workspace @story-engine/<story-id>
npm run build --workspace @story-engine/<story-id>
```

Do not run `npm run dev` to check the story. It serves until interrupted. The build output is `apps/<story-id>/dist/`.

`public/generated/` is gitignored. The MP3 and the PNGs are part of the story and stay in the working tree.

## Report

Leave the changes uncommitted. Report:

- the story id and the files added
- the page count and illustration count
- pages deleted as front matter, images moved, and the cover chosen
- the publication year used
- the aligner's summary line
- the result of the three checks
- that a person still needs to read the story in a browser and listen to the narration against the highlighting, especially the first and last pages
