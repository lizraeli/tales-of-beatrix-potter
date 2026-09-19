# Story Engine

Story Engine is a monorepo for building tap-based web books with synchronized
narration. Books render one complete page at a time, navigate through accessible
left/right edge controls or the keyboard, and can highlight each word as a
prepared recording plays.

The browser reader and offline audio tooling are intentionally separate:

- `packages/book-schema` defines typed book sources and normalized manifests.
- `packages/browser-engine` is the framework-free browser reader.
- `packages/gutenberg-import` turns saved Project Gutenberg HTML into a draft `book.ts`.
- `tools/audio-aligner` prepares page boundaries and word timings from audio.
- `apps/<story>` contains one Vite book application per story.

## Requirements

- Node.js 22.12 or newer
- Python 3.12 (PyTorch for the aligner is not currently installed on 3.13)
- FFmpeg on `PATH` (used by the CTC aligner to decode MP3s)
- ImageMagick `magick` on `PATH` (optional; used to knock white paper out of illustrations)
- Enough local disk space for PyTorch and the CTC alignment model

On macOS:

```bash
brew install ffmpeg imagemagick
```

## Install and test

```bash
npm install
npm test
npm run typecheck
npm run build
```

## Stories

Each story lives in `apps/<story-id>` and is expected to provide:

- `src/book.ts` — typed `defineBook(...)` source, including `audioTracks` when narration exists
- `public/generated/` — compiler and aligner output (`book.source.json`, `recordings.json`, `book.json`)

Root commands take the story directory name after `--`. If the name is omitted,
the command lists the stories that currently exist.

```bash
npm run dev -- peter-rabbit
npm run compile -- peter-rabbit
npm run align -- peter-rabbit
npm run prepare-book -- peter-rabbit
npm run validate-audio -- peter-rabbit
npm run transparent-images -- peter-rabbit
```

`npm run dev -- <story>` starts that book’s Vite app and resolves the shared
engine packages from source, so TypeScript and CSS edits in
`packages/book-schema` and `packages/browser-engine` reload without a separate
build. Pass extra aligner flags through after the story name, for example
`npm run align -- peter-rabbit --force`. `npm run transparent-images -- <story>`
converts JPEG/GIF plates in that story’s `public/` directory to transparent
PNGs and rewrites matching paths in `book.ts`. Pass `--keep-originals` to leave
the source files in place.

`prepare-book` is named that way because npm treats a script named `prepare` as
an install lifecycle hook.

## Align audio

Create a virtual environment inside the aligner package, activate it, and
install the package plus its alignment extras:

```bash
cd tools/audio-aligner
python3.12 -m venv .venv
source .venv/bin/activate
pip install -e '.[dev,alignment]'
```

Return to the repository root. Keep the virtual environment active, then compile
and align a story:

```bash
cd ../..
npm run compile -- peter-rabbit
python -m story_audio_aligner align \
  --book apps/peter-rabbit/public/generated/book.source.json \
  --recordings apps/peter-rabbit/public/generated/recordings.json \
  --out apps/peter-rabbit/public/generated/book.json
```

After the virtual environment exists, `npm run align -- peter-rabbit` is a
shortcut for the same command. Pass `--force` to replace an existing `book.json`.

`python -m story_audio_aligner` works because `pip install -e` registered the
package in the active environment. You do not need to invoke a binary from
inside `.venv/bin`.

Model downloads may also require a Hugging Face access token.

## Peter Rabbit

The authored book is in `apps/peter-rabbit/src/book.ts`. Its recording manifest
maps all pages to one local narration:

```text
apps/peter-rabbit/public/audio/peter_rabbit.mp3
```

Audio and generated manifests are ignored by Git.

Start the reader:

```bash
npm run dev -- peter-rabbit
```

The app loads `public/generated/book.json` when aligned narration is available.
If it is absent or structurally invalid, the same application falls back to the
typed text-only book. Individual imperfect word timings do not discard the rest
of the prepared narration. While narration is playing, the reader waits after a
page’s audio ends, then turns the page and continues.

## Authoring another book

A saved Project Gutenberg HTML ebook can be turned into a first-draft
`book.ts`:

```bash
npm run import-gutenberg -- path/to/pg.html \
  --out apps/<story-id>/src/book.ts \
  --id <story-id>
```

That copies nearby images into `apps/<story-id>/public` when the output path is
`src/book.ts`. The result still needs editorial review: alt text, opening
artwork, and layout. After the JPEG plates are in `public/`, knock out the
white paper and switch `book.ts` paths to PNG with:

```bash
npm run transparent-images -- <story-id>
```

Pass `--keep-originals` to leave the JPEG/GIF files in place. Then create the
rest of the Vite app:

- `package.json` depending on `@story-engine/book-schema` and `@story-engine/browser-engine`
- `vite.config.mjs` that calls `storyAppConfig()` from `scripts/vite-story.mjs`
- `src/book.ts` whose default export is `defineBook(...)`
- `src/main.ts` that loads `/generated/book.json` and starts the reader
- `index.html` and any public artwork or narration files

Each page contains its complete structured blocks and optional media. Compile
with:

```bash
npm run compile -- <story-id>
```

or with explicit paths:

```bash
npm run book:compile -- path/to/book.ts --out path/to/book.source.json
```

The compiler generates canonical `narrationText`; do not manually reproduce or
edit that string. When the book declares a single `audioTracks` entry whose
`src` is a public URL (`/audio/...`), compile also writes
`public/generated/recordings.json` mapping that file onto every page. Then use:

```bash
npm run validate-audio -- <story-id>
npm run align -- <story-id>
```

The aligner reports pages below the confidence threshold as `lowConfidence`.
Review those pages against the recording before publishing. Character offsets
in the result are page-relative; timestamps are absolute within the referenced
track, allowing a single recording to span an entire story.

See `packages/book-schema/README.md`, `packages/browser-engine/README.md`, and
`tools/audio-aligner/README.md` for package-level details.
