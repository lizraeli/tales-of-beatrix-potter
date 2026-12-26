# The Tales of Beatrix Potter

An illustrated, narrated web collection of Beatrix Potter's public-domain tales (texts and illustrations from Project Gutenberg, narration from LibriVox). Each story is a tap-based web book with synchronized word-by-word audio highlighting, clickable glossary definitions, and offline PWA support.

The repo is structured as a monorepo. Each story is a small Vite app under `apps/`, and the shared reader engine and tooling live in `packages/` (under the `@story-engine/*` workspace scope):

- `book-schema` — typed `book.ts` sources and the compiled JSON manifest
- `browser-engine` — the tap-based book reader
- `gutenberg-import` — turns saved Project Gutenberg HTML into a draft `book.ts`
- `tools/audio-aligner` — offline CTC alignment; writes word timings into `book.json`

The browser loads static files from `public/`.

## Requirements

- Node.js 22.12+
- Python 3.12 for the aligner (PyTorch)
- FFmpeg on `PATH` (the aligner uses it to decode MP3s)
- ImageMagick `magick` on `PATH` (optional — converts illustration backgrounds to transparency and regenerates the PWA icons)

On macOS:

```bash
brew install ffmpeg imagemagick
```

Clone the repo, then:

```bash
npm install
```

## Try a book locally

Stories are picked by name. Omitting the name lists what exists:

```bash
npm run dev -- peter-rabbit
npm run dev -- tom-kitten
```

Each story is served under its id (http://localhost:5173/peter-rabbit/, http://localhost:5173/tom-kitten/). In dev, the shared packages resolve from source, so edits to `packages/browser-engine` or `packages/book-schema` reload without a separate build step.

The reader loads `generated/book.json` from that story’s base path. If that file is missing or broken, it falls back to the text-only book compiled from `src/book.ts`. A few bad word timings will still leave the play button available; the rest of the narration still loads.

When `generated/book.json` loads, the reader also refreshes the look of the book from `src/book.ts`: the cover (`opening`), title and palette, and each page's `media`, `layout`, `className`, colours and alignment. Edits to those show up on reload without re-running `align`. Page text and narration timings still come from `book.json`. If the text of a page in `book.ts` no longer matches, the browser console warns which pages are stale; run `npm run prepare-book -- <story> --force` to refresh them.

## Gallery

`apps/gallery` is the combined site’s home page. It lists every story that has a `src/book.ts`. The catalog is generated from those books (`id`, `title`, `author`, opening cover) and written to `apps/gallery/public/library.json`.

```bash
npm run catalog
npm run dev --workspace @story-engine/gallery
```

That shows the grid at http://localhost:5173/. Cover images are served from each story’s `public/` folder.

The gallery can be developed using the follow command:

```bash
npm run dev-gallery
```

This builds every story once, then starts the gallery dev server. The gallery reloads when `apps/gallery` changes. Each story is served from `apps/<story-id>/dist` at `/<story-id>/` and stays as built. Run that story’s build again to see changes to it.

Build one static tree — gallery at `/`, each story at `/<story-id>/`:

```bash
npm run build-gallery
npm run preview-gallery
```

The output is `dist/`. Upload that folder to a static host. Add a new story by creating `apps/<story-id>/` as today; the next `build-gallery` includes it in the catalog.

### Transition between the gallery and a story

Opening a story from the gallery, and going back with “All stories”, cross-fades
the two pages. This uses cross-document view transitions, so it works in Chrome and
Edge 126+ and Safari 18.2+; other browsers simply navigate without the effect. It
is turned off when the system asks for reduced motion.

How it fits together:

- Both `apps/gallery/src/style.css` and the engine’s `styles.css` opt in with
  `@view-transition { navigation: auto }` and set the cross-fade length
  (`::view-transition-old(root)` / `::view-transition-new(root)`). Both are needed
  because the incoming page renders the transition. Change the duration in both.
- Both pages build their content in JavaScript, so `scripts/vite-story.mjs` marks
  the entry script `blocking="render"`. The browser keeps showing the previous page
  until the new one has rendered its content, so the fade never goes through an
  empty page. (Vite drops the attribute if it is written in `index.html`.)

### Fonts

Two fonts, both SIL OFL, are shared by the gallery and every story and served from
the site root:

- **Goudy Bookletter 1911** (one regular file) for the gallery, the cover, and the
  reading toolbar. It has no bold or italic, so those styles are synthesised.
- **Literata** (a variable regular and a variable italic) for the story text. The
  weight range in `fonts.css` is `200 900`, so headings that use it get a real bold.

Files and licences live in `apps/gallery/public/fonts/`, and `fonts.css` there holds
the `@font-face` rules. `sharedFonts()` in `scripts/vite-story.mjs` links that
stylesheet and preloads both regular files in every page, and it serves `/fonts/`
in each story’s dev server, which otherwise only knows its own `/<story-id>/`
folder. `build-gallery` precaches every `.woff2` under `fonts/`, so keep only the
files the site uses.

The gallery and each story’s `style.css` still list `'Goudy Bookletter 1911'` first
(`font-family` and `--story-font-family`). The engine overrides that on
`.story-text` with Literata, and sets Goudy again on `.story-opening`, which shares
the `.story-text` element. A story built alone (`npm run build --workspace …`) does
not include the fonts and falls back to the system fonts.

### Installable app (PWA)

The built site can be installed as an app and opened offline.

- `apps/gallery/public/manifest.webmanifest` describes the app (name, colours, icons). `apps/gallery/index.html` links it, plus `theme-color` and the iOS touch icon.
- `build-gallery` ends by generating `dist/sw.js` with Workbox (`scripts/build-service-worker.mjs`). The gallery and both story entry points register it in production builds only, so `npm run dev` never runs a worker.
- Cached when the app is first loaded: the gallery page, its icons and manifest, `library.json`, and every story’s cover image.
- Cached the first time a story is opened: its page, scripts, styles, illustrations and `generated/book.json`. Pages and `book.json` are fetched from the network first and fall back to the cached copy offline; hashed scripts and styles are served from the cache; illustrations are served from the cache and refreshed in the background.
- Audio is not cached. Narration needs a connection; text and images work offline.
- New deploys replace the old caches automatically, and the new worker takes over on the next load.

The worker is registered at `/sw.js` with scope `/`, so the site must be served from the domain root.

Two things to remember when editing `scripts/build-service-worker.mjs`: functions given as `urlPattern` are copied into `sw.js` as text, so they cannot use variables or imports from the script; and the worker only covers the combined site, not a story built alone with `npm run build --workspace`.

The icons come from a Peter Rabbit illustration (`peter19.png`). To regenerate them (needs ImageMagick), run `bash scripts/make-pwa-icons.sh`; they are written to `apps/gallery/public/icons/`. To test, run `npm run build-gallery && npm run preview-gallery`, then use DevTools → Application (Manifest, Service Workers, and the Offline checkbox).

## Story commands

Most repo commands take the story id after `--`:

```bash
npm run dev -- <story>
npm run compile -- <story>
npm run align -- <story>
npm run prepare-book -- <story>      # compile and align
npm run validate-audio -- <story>
npm run transparent-images -- <story>
npm run generate-glossary -- <story>
```

Examples:

```bash
npm run compile -- tom-kitten
npm run align -- tom-kitten --force
npm run transparent-images -- tom-kitten --keep-originals
npm run generate-glossary -- peter-rabbit
```

The script is named `prepare-book` rather than `prepare` so npm does not run it as an install lifecycle hook.

`generate-glossary` asks Gemini (`gemini-4-hydrogen`, thinking level `high`) for uncommon words in the story and writes them to `glossary/dictionary.json`. It needs `GEMINI_API_KEY` in `.env`, and it sends the story text to Google. Omit the story id to run every story. A story already listed in that file is skipped. Pass `--force` to ask again; a word that is already stored keeps its sentence. The command does not change page text or narration timings. The reader loads this file and underlines those words; tapping one shows its definition.

## Build a book for the web

A story app is a static site. The build expects prepared assets in `public/` — images, audio, and (for narration) `public/generated/book.json`.

```bash
npm run compile -- tom-kitten
npm run align -- tom-kitten          # skip if book.json is already up to date
npm run build --workspace @story-engine/tom-kitten
```

The output is in `apps/tom-kitten/dist/`. That build is rooted at `/tom-kitten/`. For a site that includes the gallery and every story, use `npm run build-gallery` (see Gallery above).

To preview one story:

```bash
npm run preview --workspace @story-engine/tom-kitten
```

Open the story path (http://localhost:4173/tom-kitten/). Preview requires an HTTP server because the reader fetches `generated/book.json` at runtime.

To build every workspace package (not the combined gallery):

```bash
npm run build
```

That runs `build` in every workspace. To build one story, use `--workspace` as above.

## Align audio - requires setup

The aligner runs in a Python venv inside `tools/audio-aligner`. Set this up once:

```bash
cd tools/audio-aligner
python3.12 -m venv .venv
source .venv/bin/activate
pip install -e '.[dev,alignment]'
cd ../..
```

Keep that venv active when aligning. From the repo root:

```bash
npm run compile -- tom-kitten
npm run align -- tom-kitten
```

Compile writes `public/generated/book.source.json` and, when the book declares `audioTracks`, also `public/generated/recordings.json`. Align reads those and writes `public/generated/book.json` with page boundaries and word timings.

If `book.json` already exists, pass `--force` to replace it:

```bash
npm run align -- tom-kitten --force
```

The aligner can also be invoked directly (same as `npm run align`):

```bash
python -m story_audio_aligner align \
  --book apps/tom-kitten/public/generated/book.source.json \
  --recordings apps/tom-kitten/public/generated/recordings.json \
  --out apps/tom-kitten/public/generated/book.json
```

Model downloads may need a Hugging Face token. Pages the aligner marks as `lowConfidence` should be checked against the recording before publishing.

## What goes in a story folder

Each story under `apps/<story-id>/` looks roughly like this:

```text
apps/tom-kitten/
  src/book.ts              # the book (defineBook)
  src/main.ts              # starts the reader
  public/                  # static assets (copied into dist/ on build)
    tom04.png              # illustrations
    audio/                 # narration MP3
    generated/
      book.source.json     # compiled text manifest (from compile)
      recordings.json      # maps audio file → page ids (from compile)
      book.json            # text + word timings (from align)
```

In `book.ts`, declare narration with `audioTracks`:

```ts
audioTracks: [
  {
    id: 'story',
    src: '/audio/childrensshortworks021_tomkitten_tk_64kb.mp3',
  },
],
```

Place the MP3 at `public/audio/...` to match that URL; `src` must start with `/`. Compile writes `recordings.json` from the track and page list.

`npm run compile` handles one whole-story track. If the book declares more than one, it writes `book.source.json` and then stops with an error. For audio split across files:

```bash
npm run book:compile -- apps/my-story/src/book.ts \
  --out apps/my-story/public/generated/book.source.json
```

Then write `public/generated/recordings.json` by hand (format in `tools/audio-aligner/README.md`) and run `npm run align -- my-story`. `prepare-book` does not work for these books, because it runs `compile` first.

The narration MP3s and each story’s `public/generated/book.json` are committed. `book.source.json` and `recordings.json` stay gitignored; compile can recreate them. A fresh clone already has word timings. After a page-text edit, run `npm run prepare-book -- <story> --force` and commit the updated `book.json`.

## Adding a new book

A story is any folder under `apps/` that contains `src/book.ts`. There is no list to update: the story commands, the gallery catalog and `build-gallery` all find stories by that file.

The folder name is the story id. It is the name the story commands take, the URL path (`/<story-id>/`), and the last part of the package name (`@story-engine/<story-id>`). Use the same value for `id` in `book.ts`.

The site is a Beatrix Potter collection: the gallery heading (`apps/gallery/src/main.ts`) and the installed app's name (`apps/gallery/public/manifest.webmanifest`) both read "The Tales of Beatrix Potter", so every story appears under that title.

**1. Draft from Gutenberg HTML** (optional):

```bash
npm run import-gutenberg -- path/to/pg14837-images.html \
  --out apps/my-story/src/book.ts \
  --id my-story
```

This produces a first-pass `book.ts` and copies images into `public/`. The draft still needs editorial work: trim front matter, fix image pairing, polish alt text.

When writing or editing `book.ts` by hand:

- The book `id`, page ids and audio track ids use lowercase letters, digits and single hyphens.
- `language` must be `'en'`.
- `opening.media` is the cover. The gallery card shows it; without it the card has a title and author only.

**2. Convert JPEG plate backgrounds to transparency:**

```bash
npm run transparent-images -- my-story
```

**3. Scaffold the Vite app** — copy these files from an existing story (`peter-rabbit` or `tom-kitten`):

- `package.json`
- `tsconfig.json`
- `vite.config.mjs`
- `index.html`
- `src/main.ts`
- `src/style.css`
- `src/vite-env.d.ts`

Then make two edits:

- In `package.json`, set `name` to `@story-engine/<folder-name>`. `build-gallery` builds each story by that name and fails if it does not match the folder.
- In `index.html`, set the `<title>`.

Run `npm install` afterwards so `package-lock.json` picks up the new workspace.

`vitest.config.ts` and `src/book.test.ts` are optional. If you copy the test, rewrite it: it checks the other book's page count and image paths.

`vite.config.mjs` only calls `storyAppConfig()` from `scripts/vite-story.mjs`, which sets the Vite `base` to `/<folder-name>/` so the story can sit next to the gallery. `src/style.css` holds the story's typography and theme: set `--story-*` colour and font variables on `#app`, and page-transition variables (`--story-page-transition-*`) on `:root`. Layout for illustrated pages comes from the engine via `layout: 'illustrated'` in `book.ts`; see `packages/browser-engine/README.md` for the full list of variables.

**4. Add narration** (optional) — add an MP3 under `public/audio/`, add `audioTracks` to `book.ts`, then compile and align as above (`npm run prepare-book -- my-story` does both). Commit the resulting `public/generated/book.json`. Without that file the reader shows the book as text only.

**5. Glossary** (optional) — `npm run generate-glossary -- my-story` adds that story’s uncommon words to `glossary/dictionary.json`. See Story commands above.

**6. Run it:**

```bash
npm run dev -- my-story
```

To see it in the gallery while the gallery reloads on change, run `npm run dev-gallery`. For the static site that includes the gallery and every story, run `npm run build-gallery && npm run preview-gallery`.

## Included stories

| Story               | App folder                | Package name                        |
|---------------------|---------------------------|-------------------------------------|
| Gallery             | `apps/gallery`            | `@story-engine/gallery`             |
| Peter Rabbit        | `apps/peter-rabbit`       | `@story-engine/peter-rabbit`        |
| Tom Kitten          | `apps/tom-kitten`         | `@story-engine/tom-kitten`          |
| Jemima Puddle-Duck  | `apps/jemima-puddle-duck` | `@story-engine/jemima-puddle-duck`  |

Each story's narration is a single LibriVox MP3 mapped across its pages (34 pages for Peter Rabbit, 37 for Tom Kitten, 61 for Jemima Puddle-Duck). Extra intro or outro in an MP3 can misalign the first and last pages; trimming the audio to story-only often improves alignment.

## Tests and typecheck

From the repo root:

```bash
npm test
npm run typecheck
```

Per-workspace, same pattern as build:

```bash
npm run test --workspace @story-engine/book-schema
npm run typecheck --workspace @story-engine/tom-kitten
```

## More detail

- `packages/book-schema/README.md` — authoring, `narrationText`, compile output
- `packages/browser-engine/README.md` — reader API and behavior
- `packages/gutenberg-import/README.md` — importer flags and limits
- `tools/audio-aligner/README.md` — aligner CLI, recording manifest format

## License

The project's original software is licensed under the [MIT License](LICENSE).
This does not change the public-domain status of the story text, illustrations,
or LibriVox recordings. The bundled fonts retain their own licenses.
