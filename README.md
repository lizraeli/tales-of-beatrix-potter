# Story Engine

Story Engine is a monorepo for building tap-based web books with synchronized
narration. Books render one complete page at a time, navigate through accessible
left/right edge controls or the keyboard, and can highlight each word as a
prepared recording plays.

The browser reader and offline audio tooling are intentionally separate:

- `packages/book-schema` defines typed book sources and normalized manifests.
- `packages/browser-engine` is the framework-free browser reader.
- `tools/audio-aligner` prepares page boundaries and word timings from audio.
- `apps/peter-rabbit` is the reference book and Vite application.

## Requirements

- Node.js 22.12 or newer
- Python 3.12 (PyTorch for the aligner is not currently installed on 3.13)
- FFmpeg on `PATH` (used by the CTC aligner to decode MP3s)
- Enough local disk space for PyTorch and the CTC alignment model

On macOS:

```bash
brew install ffmpeg
```

## Install and test

```bash
npm install
npm test
npm run typecheck
npm run build
```

## Align audio

Create a virtual environment inside the aligner package, activate it, and
install the package plus its alignment extras:

```bash
cd tools/audio-aligner
python3.12 -m venv .venv
source .venv/bin/activate
pip install -e '.[dev,alignment]'
```

Return to the repository root. Keep the virtual environment active, then run
the aligner as a Python module:

```bash
cd ../..
npm run peter:compile
python -m story_audio_aligner align \
  --book apps/peter-rabbit/public/generated/book.source.json \
  --recordings apps/peter-rabbit/recordings.json \
  --out apps/peter-rabbit/public/generated/book.json
```

Pass `--force` to replace an existing `book.json`. After the virtual
environment exists, `npm run peter:align` is a shortcut for the same command.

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
npm run dev
```

The app loads `public/generated/book.json` when aligned narration is available.
If it is absent or structurally invalid, the same application falls back to the
typed text-only book. Individual imperfect word timings do not discard the rest
of the prepared narration. While narration is playing, the reader waits 500ms
after a page’s audio ends, then turns the page and continues.

## Authoring another book

Create a TypeScript module with a default `defineBook(...)` export. Each page
contains its complete structured blocks and optional media. Compile it with:

```bash
npm run book:compile -- path/to/book.ts --out path/to/book.source.json
```

The compiler generates canonical `narrationText`; do not manually reproduce or
edit that string. Create a recording manifest which maps declared audio track
IDs to local files and ordered page IDs. With the aligner virtual environment
activated, run:

```bash
python -m story_audio_aligner validate \
  --book path/to/book.source.json \
  --recordings path/to/recordings.json

python -m story_audio_aligner align \
  --book path/to/book.source.json \
  --recordings path/to/recordings.json \
  --out path/to/book.json
```

The aligner reports pages below the confidence threshold as `lowConfidence`.
Review those pages against the recording before publishing. Character offsets
in the result are page-relative; timestamps are absolute within the referenced
track, allowing a single recording to span an entire story.

See `packages/book-schema/README.md`, `packages/browser-engine/README.md`, and
`tools/audio-aligner/README.md` for package-level details.
