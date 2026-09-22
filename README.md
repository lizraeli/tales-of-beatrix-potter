# Story Engine

Story Engine is a monorepo for tap-based web books with synchronized narration. The user turns the page with taps or the keyboard, and when a prepared recording exists, the reader plays it and highlights each word as it plays.

Each story is a small Vite app under `apps/`. The shared pieces live in `packages/`:

- `book-schema` — typed `book.ts` sources and the compiled JSON manifest
- `browser-engine` — the tap-based book reader
- `gutenberg-import` — turns saved Project Gutenberg HTML into a draft `book.ts`
- `tools/audio-aligner` — offline CTC alignment; writes word timings into `book.json`

The browser loads static files from `public/`.

## Requirements

- Node.js 22.12+
- Python 3.12 for the aligner (PyTorch)
- FFmpeg on `PATH` (the aligner uses it to decode MP3s)
- ImageMagick `magick` on `PATH` (optional — converts illustration backgrounds to transparency)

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

That starts the story’s Vite dev server (usually http://localhost:5173). In dev, the shared packages resolve from source, so edits to `packages/browser-engine` or `packages/book-schema` reload without a separate build step.

The reader tries to load `/generated/book.json` first. If that file is missing or broken, it falls back to the text-only book compiled from `src/book.ts`. A few bad word timings will still leave the play button available; the rest of the narration still loads.

## Story commands

Most repo commands take the story id after `--`:

```bash
npm run dev -- <story>
npm run compile -- <story>
npm run align -- <story>
npm run prepare-book -- <story>      # compile and align
npm run validate-audio -- <story>
npm run transparent-images -- <story>
```

Examples:

```bash
npm run compile -- tom-kitten
npm run align -- tom-kitten --force
npm run transparent-images -- tom-kitten --keep-originals
```

The script is named `prepare-book` rather than `prepare` so npm does not run it as an install lifecycle hook.

## Build a book for the web

A story app is a static site. The build expects prepared assets in `public/` — images, audio, and (for narration) `public/generated/book.json`.

```bash
npm run compile -- tom-kitten
npm run align -- tom-kitten          # skip if book.json is already up to date
npm run build --workspace @story-engine/tom-kitten
```

The output is in `apps/tom-kitten/dist/`. Upload that folder to any static host (Netlify, Cloudflare Pages, S3, nginx, etc.).

To preview the build locally:

```bash
npm run preview --workspace @story-engine/tom-kitten
```

Preview requires an HTTP server because the reader fetches `/generated/book.json` at runtime.

To build everything in the monorepo (both stories plus the packages):

```bash
npm run build
```

That runs `build` in every workspace. To build one story, use `--workspace` as above.

**Subpath hosting:** asset URLs are rooted at `/` (`/audio/...`, `/generated/book.json`). For a URL like `example.com/books/tom-kitten/`, set Vite’s `base` in that app’s config first.

## Align audio - requires setuop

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

Place the MP3 at `public/audio/...` to match that URL. Compile writes `recordings.json` from the track and page list. Hand-edit the manifest only when audio is split across multiple files.

Audio and generated manifests are gitignored. Keep them locally or in the deploy pipeline.

## Adding a new book

**1. Draft from Gutenberg HTML** (optional):

```bash
npm run import-gutenberg -- path/to/pg14837-images.html \
  --out apps/my-story/src/book.ts \
  --id my-story
```

This produces a first-pass `book.ts` and copies images into `public/`. The draft still needs editorial work: trim front matter, fix image pairing, polish alt text.

**2. Convert JPEG plate backgrounds to transparency:**

```bash
npm run transparent-images -- my-story
```

**3. Scaffold the Vite app** — copy an existing story (`peter-rabbit` or `tom-kitten`): `package.json`, `vite.config.mjs`, `index.html`, `src/main.ts`, `src/style.css`. Wire `vite.config.mjs` through `storyAppConfig()` from `scripts/vite-story.mjs`.

**4. Add narration** — add an MP3 under `public/audio/`, add `audioTracks` to `book.ts`, then compile and align as above.

**5. Run it:**

```bash
npm run dev -- my-story
```

## Peter Rabbit and Tom Kitten

Both are fully wired examples:

| Story        | App folder              | Package name                    |
|--------------|-------------------------|---------------------------------|
| Peter Rabbit | `apps/peter-rabbit`     | `@story-engine/peter-rabbit`    |
| Tom Kitten   | `apps/tom-kitten`       | `@story-engine/tom-kitten`      |

Peter Rabbit’s narration is a single MP3 mapped to all 34 pages. Tom Kitten has 37 pages and a LibriVox recording. Extra intro or outro in the MP3 can misalign the first and last pages; trimming the audio to story-only often improves alignment.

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
