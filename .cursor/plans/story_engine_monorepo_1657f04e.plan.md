---
name: Story Engine Monorepo
overview: Build a framework-free TypeScript page-book engine and a separately runnable Python CTC alignment tool in one monorepo, connected by static normalized book manifests. Adapt Peter Rabbit as the demonstration book, using complete pages and a single whole-story MP3 with page-relative text offsets and recording-absolute timestamps.
todos:
  - id: scaffold-workspaces
    content: Scaffold npm workspaces, the Python tool package, shared configuration, and root scripts.
    status: completed
  - id: define-book-contract
    content: Implement structured book/page/audio types, canonical narration normalization, validation, and source-manifest compilation.
    status: completed
  - id: build-audio-aligner
    content: Extract and test the database-free CTC alignment CLI that emits prepared static manifests.
    status: completed
  - id: build-browser-engine
    content: Implement complete-page rendering, navigation, audio playback, timed highlighting, theming, and accessibility.
    status: completed
  - id: adapt-demo-verify
    content: Convert Peter Rabbit, wire its whole-story recording contract, document the workflow, and run end-to-end verification.
    status: pending
isProject: false
---

# Story Engine Monorepo Implementation Plan

## Architecture

```mermaid
flowchart LR
  BookSource["Typed book.ts"] --> Compiler["Book compiler"]
  Compiler --> SourceManifest["Normalized source JSON"]
  RecordingManifest["Recording-to-page manifest"] --> Aligner["Python CTC aligner"]
  StoryMp3["Whole-story MP3"] --> Aligner
  SourceManifest --> Aligner
  Aligner --> PreparedBook["Prepared book.json"]
  PreparedBook --> DemoApp["Vite demo app"]
  DemoApp --> BrowserEngine["Framework-free browser engine"]
```

Use npm workspaces for TypeScript packages/apps and an isolated Python virtual environment for the ML tool. The browser package will never import Python or ML dependencies; the aligner will consume and emit JSON only.

## 1. Scaffold independent workspace packages

- Add root workspace scripts and shared TypeScript/Vitest configuration in [`package.json`](package.json), [`tsconfig.base.json`](tsconfig.base.json), and [`vitest.config.ts`](vitest.config.ts).
- Create [`packages/book-schema`](packages/book-schema) for public types, deterministic content normalization, `defineBook`, validation, and compilation from authored TypeScript to normalized JSON.
- Create [`packages/browser-engine`](packages/browser-engine) as the dependency-free runtime library, [`tools/audio-aligner`](tools/audio-aligner) as the Python CLI/package, and [`apps/peter-rabbit`](apps/peter-rabbit) as the Vite demonstration app.
- Keep generated manifests and audio files out of source control where appropriate, while tracking examples and recording metadata.

## 2. Define the static contract and authoring pipeline

- Model books as metadata, palette/size tokens, optional opening screen, ordered complete `Page[]`, and reusable audio tracks. A page contains structured blocks, controlled inline formatting, optional media/layout, canonical `narrationText`, and optional aligned audio metadata.
- Represent audio uniformly with book-level tracks and page-level `{ trackId, startMs, endMs, wordTimings }`. A whole-story MP3 uses one shared track with absolute timestamps; per-page recordings use one track per page with the same browser API.
- Use controlled DOM-safe inline runs rather than arbitrary HTML. Generate `narrationText` deterministically by joining inline text and blocks with documented separators; make this exact string the only input to alignment and the basis for character offsets.
- Implement a compiler CLI that imports a typed book definition, validates stable page/track IDs and media references, and emits a normalized source manifest. Add fixtures proving normalization, serialization, and invalid-book diagnostics.

## 3. Extract a database-free English CTC aligner

- Adapt the pure alignment stages from [`inspiration/intertext/backend/scripts/align_audio.py`](inspiration/intertext/backend/scripts/align_audio.py): tokenization/cleaning, CTC emissions and spans, mapping timestamps back to source characters, preamble correction, page splitting, boundary padding, and confidence/status calculation.
- Replace SQLAlchemy and novel/chapter lookup with a CLI that accepts normalized source JSON plus a recording manifest mapping each audio track to an ordered list of page IDs. Align every track against the concatenated `narrationText` of its pages and emit a prepared `book.json`.
- Preserve page-relative `charStart`/`charEnd` and track-absolute `startMs`/`endMs`, matching Intertext’s proven segment behavior. Validate monotonic boundaries, character ranges, missing/duplicate pages, missing audio, and low-confidence output.
- Pin the CTC/model dependencies, default to English CPU alignment, support `--track` and `--force`, and document the expected Peter Rabbit MP3 location. Keep pure transformations separately testable without loading the model; add one opt-in alignment smoke test.

## 4. Build the complete-page browser engine

- Simplify Peter Rabbit’s [`controller.ts`](inspiration/peter-rabbit/src/engine/controller.ts) into direct page-index navigation: opening/start, previous/next edge controls, ArrowLeft/ArrowRight/Space, stable hash deep links, restart/home, and no append-chain replay.
- Adapt [`renderer.ts`](inspiration/peter-rabbit/src/engine/renderer.ts), [`theme.ts`](inspiration/peter-rabbit/src/engine/theme.ts), text fitting, media prefetching, and View Transition fallback for full-page replacement. Allow vertical page scrolling; keep navigation in dedicated left/right edge zones so reading/scrolling and controls do not accidentally turn pages.
- Port Intertext’s playback lifecycle from [`useAudioPlayer.ts`](inspiration/intertext/frontend/src/hooks/useAudioPlayer.ts) to a framework-free `AudioPlayer`: seek to page start, expose play/pause/buffering/current time, stop at page end, and pause/reset on every page change.
- Render structured inline content as timed spans while preserving emphasis. Port timing lookup behavior from [`NarratedText/utils.ts`](inspiration/intertext/frontend/src/pages/ReadingScreen/components/NarratedText/utils.ts), update only the active word, apply a themeable highlight, and scroll it into view only when needed.
- Provide accessible default controls with CSS custom-property theming: actual buttons for navigation/audio, visible focus states, labels and playback state, media alt text, page announcements, and reduced-motion behavior. Ensure control taps stop propagation into page navigation.

## 5. Adapt Peter Rabbit and verify the end-to-end workflow

- Convert [`inspiration/peter-rabbit/src/books/peter-rabbit/content.ts`](inspiration/peter-rabbit/src/books/peter-rabbit/content.ts) into complete authored pages: collapse each append chain to its terminal text and combine related illustration-only beats with their text page where appropriate.
- Reuse the public-domain artwork, opening treatment, palette, and book-specific styles while standardizing media types and supplying alt text. Configure one `story` audio track pointing to the user-provided full narration MP3.
- Make the demo load the prepared static manifest through the public engine API. It must remain readable without aligned audio; after running the aligner, play controls and synchronized highlighting appear from the generated data.
- Port relevant Peter Rabbit controller/renderer/theme/text-fit tests and Intertext timing tests. Add browser-engine tests for edge navigation, scrolling, control event isolation, audio seek/end/reset, highlighting, missing audio, shared versus per-page tracks, reduced motion, and accessibility semantics.
- Document author-to-reader commands and artifact ownership in [`README.md`](README.md): install, compile a book, add recording metadata, align audio, inspect low-confidence pages, run the demo, test, and build. Verify TypeScript builds/tests, Python tests, a production demo build, and a manual full-story page/audio/highlight pass.