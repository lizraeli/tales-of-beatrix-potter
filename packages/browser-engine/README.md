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
navigate; controls and links never trigger page turns. Pass `libraryHref` to
show an “All stories” link on the cover that returns to the gallery (for
example `'/'` on the combined site).

Narrated pages seek to their prepared start time when Play is pressed and stop
at their end time. Changing pages with the edge controls or keyboard always
pauses and resets narration. Pass `autoAdvanceOnAudioEnd: true` to turn to the
next page automatically when a playing slice ends and continue if that page has
audio. `autoAdvanceDelayMs` waits that many milliseconds after the slice ends
before turning; it is ignored unless auto-advance is enabled. Audio tracks
shared by many pages reuse the same browser audio element.

## Styling

Import the provided stylesheet, then override custom properties on the reader
container:

```css
#app {
  --story-font-family: Georgia, serif;
  --story-highlight: rgba(255, 194, 72, 0.45);
  --story-control-background: rgba(255, 255, 255, 0.78);
  --story-control-color: #29261f;
}
```

The default UI includes focusable controls, page announcements, media
alternative text, and reduced-motion fallbacks.
