# Story Audio Aligner

The audio aligner is an offline Python tool. It reads a normalized Story Engine
book plus a recording manifest, runs English CTC forced alignment, and writes a
prepared book manifest containing page audio boundaries and word timings. It
does not require a database and is not shipped to browsers.

The CTC library decodes audio with the `ffmpeg` binary on `PATH`. Install that
separately (`brew install ffmpeg` on macOS) before aligning.

## Installation

Use Python 3.12. Create a virtual environment in this directory, activate it,
and install the package in editable mode:

```bash
cd tools/audio-aligner
python3.12 -m venv .venv
source .venv/bin/activate
pip install -e '.[dev]'
```

Install the pinned model and ML dependencies when performing real alignment:

```bash
pip install -e '.[dev,alignment]'
```

`.[dev,alignment]` is a pip extra defined in `pyproject.toml`, not a
requirements file. After this install, `python -m story_audio_aligner` works
from any directory as long as the virtual environment stays active.

Model downloads may also require a Hugging Face access token.

## Recording manifest

The browser-facing audio URL is declared in the authored book. Compile writes a
recording manifest next to `book.source.json` for the usual one-MP3 case,
mapping that track onto every page and resolving `/audio/story.mp3` to a local
file. The aligner still accepts a hand-written manifest when pages are split
across files:

```json
{
  "schemaVersion": 1,
  "tracks": [
    {
      "trackId": "story",
      "file": "../audio/story.mp3",
      "pageIds": ["page-1", "page-2"]
    }
  ]
}
```

`file` is resolved relative to the recording manifest. Pages may be distributed
across chapter files or separate page files by declaring more tracks. A page
may belong to at most one track.

## Commands

From the repository root, with `tools/audio-aligner/.venv` activated:

```bash
python -m story_audio_aligner validate \
  --book path/to/book.source.json \
  --recordings path/to/recordings.json

python -m story_audio_aligner align \
  --book path/to/book.source.json \
  --recordings path/to/recordings.json \
  --out path/to/book.json
```

Peter Rabbit, from the repository root:

```bash
npm run align -- peter-rabbit
```

or equivalently:

```bash
python -m story_audio_aligner align \
  --book apps/peter-rabbit/public/generated/book.source.json \
  --recordings apps/peter-rabbit/public/generated/recordings.json \
  --out apps/peter-rabbit/public/generated/book.json
```

Use `--track <id>` to align one track and `--force` to replace an existing
output. When both are used, timings for other tracks in the existing output are
preserved. The default device is `cpu`; `--device` can select another device
supported by PyTorch.

Output character offsets are relative to each page's canonical
`narrationText`. Timestamps remain absolute within the referenced recording, so
one MP3 can span any number of pages.
