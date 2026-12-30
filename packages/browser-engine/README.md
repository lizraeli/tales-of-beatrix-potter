# Browser Engine

`@story-engine/browser-engine` is a framework-free reader for normalized Story
Engine manifests. It renders complete pages, provides edge navigation and
keyboard controls, and synchronizes prepared narration timings with highlighted
text.

```ts
import { createStoryEngine } from '@story-engine/browser-engine';
import '@story-engine/browser-engine/styles.css';

const response = await fetch('/book.json');
const book: unknown = await response.json();

const engine = createStoryEngine({
  container: document.querySelector('#app')!,
  book,
  autoAdvanceOnAudioEnd: true,
  autoAdvanceDelayMs: 500,
});

engine.start();
```

The engine validates the manifest before rendering. Page IDs are used as stable
URL fragments. Left and right edge buttons, ArrowLeft, ArrowRight, and Space
navigate; controls and links never trigger page turns. When a book declares
`credits`, turning past the last page opens them, and the left edge returns to
the end of the story. Pass `libraryHref` to
show an “All stories” back link in the top-left corner of the cover that returns
to the gallery (for example `'/'` on the combined site). The link is hidden while
reading.

The cover is laid out as one screen: the opening illustration on top, then the
title, subtitle and a wide start button. The button is filled with the page’s
text colour (exposed as `--story-text-color` on the engine container).

Narrated pages seek to their prepared start time when Play is pressed and stop
at their end time. While narration is playing, the reader asks the browser to
keep the screen awake so a phone does not dim or lock during a hands-off listen. Changing
pages with the edge controls or keyboard always pauses and resets narration.
Pass `autoAdvanceOnAudioEnd: true` to turn to the next page automatically when a
playing slice ends and continue if that page has audio. `autoAdvanceDelayMs`
waits that many milliseconds after the slice ends before turning; it is ignored
unless auto-advance is enabled. The screen stays awake during that wait. Audio
tracks shared by many pages reuse the same browser audio element.

Pass `glossary` (a validated `Glossary` from `@story-engine/book-schema`) to
underline the first match of each word or phrase on each page. Tapping an
underlined span opens a popover with its definition without pausing narration
or turning the page.

## Styling

Import the provided stylesheet, then override custom properties. Theme
variables go on the reader container:

```css
#app {
  --story-font-family: Georgia, serif;
  --story-highlight: rgba(255, 194, 72, 0.45);
  --story-control-background: rgba(255, 255, 255, 0.78);
  --story-control-color: #29261f;
}
```

### Page transitions

Page turns use the View Transitions API. The `::view-transition-*`
pseudo-elements hang off the document root, not the reader container, so they
only see custom properties declared on `:root`. The engine sets its defaults on
`:root`; override them on `:root` as well. Values set on `#app` are ignored by
the transition.

```css
:root {
  --story-page-transition-duration: 400ms;
  --story-page-transition-easing: ease-in-out;
}
```

| Variable | Default | Applies to |
|----------|---------|------------|
| `--story-page-transition-duration` | `250ms` | Text, background, illustrations |
| `--story-page-transition-easing` | `ease-in-out` | Same |
| `--story-page-transition-forward-old` | `story-hide` | Outgoing text when going forward |
| `--story-page-transition-forward-new` | `story-slide-in-right` | Incoming text when going forward |
| `--story-page-transition-backward-old` | `story-hide` | Outgoing text when going back |
| `--story-page-transition-backward-new` | `story-slide-in-left` | Incoming text when going back |
| `--story-page-transition-media-old` | `story-fade-out` | Outgoing background / illustration |
| `--story-page-transition-media-new` | `story-fade-in` | Incoming background / illustration |

By default the outgoing text is hidden for the whole transition (`story-hide`),
so the incoming text slides in on its own instead of overlapping the old page.
Background and illustrations crossfade.

Built-in `@keyframes` names you can assign: `story-hide`,
`story-slide-out-left`, `story-slide-in-right`, `story-slide-out-right`,
`story-slide-in-left`, `story-fade-out`, `story-fade-in`. `story-hide` keeps
the layer invisible for the full duration; use `none` to disable the animation
on a layer, which leaves that snapshot fully visible. Slides move the text 10%
of its width.

Restore the outgoing slide, so the old text slides away as the new text slides
in:

```css
:root {
  --story-page-transition-forward-old: story-slide-out-left;
  --story-page-transition-backward-old: story-slide-out-right;
}
```

Fade-only text (no slide):

```css
:root {
  --story-page-transition-forward-old: story-fade-out;
  --story-page-transition-forward-new: story-fade-in;
  --story-page-transition-backward-old: story-fade-out;
  --story-page-transition-backward-new: story-fade-in;
}
```

Set the outgoing and incoming names deliberately: a fade or slide on the
outgoing text overlaps the incoming text for part of the transition, while
`story-hide` avoids that overlap.

Transitions are skipped when the visitor prefers reduced motion, on deep links,
and on restart.

The default UI includes focusable controls, page announcements, media
alternative text, and reduced-motion fallbacks.
