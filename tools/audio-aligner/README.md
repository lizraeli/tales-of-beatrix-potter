# Story Audio Aligner

The audio aligner is an offline Python tool. It reads a normalized Story Engine
book plus a recording manifest, runs English CTC forced alignment, and writes a
prepared book manifest containing page audio boundaries and word timings. It
does not require a database and is not shipped to browsers.

## Installation

Create a virtual environment and install the test-only package:

```bash
python3 -m venv tools/audio-aligner/.venv
tools/audio-aligner/.venv/bin/pip install -e 'tools/audio-aligner[dev]'
```

Install the pinned model and ML dependencies when performing real alignment:

```bash
tools/audio-aligner/.venv/bin/pip install -e \
  'tools/audio-aligner[dev,alignment]'
```

Model downloads may also require a Hugging Face access token.

## Recording manifest

The browser-facing audio URL is declared in the authored book. A separate
recording manifest maps that track ID to a local file and its narrated pages:

```json
{
  "schemaVersion": 1,
  "tracks": [
    {
      "trackId": "story",
      "file": "audio/story.mp3",
      "pageIds": ["page-1", "page-2"]
    }
  ]
}
```

`file` is resolved relative to the recording manifest. Pages may be distributed
across chapter files or separate page files by declaring more tracks. A page
may belong to at most one track.

## Commands

```bash
tools/audio-aligner/.venv/bin/story-align validate \
  --book path/to/book.source.json \
  --recordings path/to/recordings.json

tools/audio-aligner/.venv/bin/story-align align \
  --book path/to/book.source.json \
  --recordings path/to/recordings.json \
  --out path/to/book.json
```

Use `--track <id>` to align one track and `--force` to replace an existing
output. When both are used, timings for other tracks in the existing output are
preserved. The default device is `cpu`; `--device` can select another device
supported by PyTorch.

Output character offsets are relative to each page's canonical
`narrationText`. Timestamps remain absolute within the referenced recording, so
one MP3 can span any number of pages.
