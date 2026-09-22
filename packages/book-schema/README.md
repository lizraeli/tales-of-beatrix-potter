# Book schema

`@story-engine/book-schema` defines the authored and prepared book contracts
shared by the browser engine and offline narration tools.

## Authoring

Books are typed TypeScript modules whose default export is created with
`defineBook`. Inline text may be written as a string or as a marked text run.
Raw HTML is intentionally unsupported.

Compile a definition into normalized JSON from the repository root:

```bash
npm run compile -- <story-id>
npm run book:compile -- path/to/book.ts --out path/to/book.source.json
```

The compiler validates identifiers and content, expands string shorthand into
explicit text runs, and adds a `narrationText` string to every page.

## Canonical narration text

`narrationText` is the contract between page rendering and audio alignment:

- adjacent inline items are concatenated without a separator;
- a `lineBreak` becomes `\n`;
- text blocks are separated by `\n\n`;
- inline marks do not alter text or character offsets.

Alignment tools must use this emitted string directly. They must not derive
their own text from the authored TypeScript.

## Audio

The source manifest declares reusable audio tracks. Compile maps a single
whole-story track onto every page and writes `recordings.json` next to
`book.source.json`, resolving `/audio/story.mp3` to the file in `public/`.
Hand-write a recordings manifest only when pages are split across files.

Reader apps prefix those public URLs with Vite’s `base` at load time so a story
can be served from `/<story-id>/` on a combined site.

An alignment tool may add a page `audio` object containing a track ID, page
bounds, confidence/status, and word timings. Character offsets are page-relative;
timestamps are absolute within the referenced track.
