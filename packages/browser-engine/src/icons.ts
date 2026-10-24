// Inline SVG icons for the narration button. Both are rendered once and toggled
// with CSS via `data-playing`, so they stay themeable through `currentColor`.
//
// The viewBox is cropped to "1 1 22 22" so the outer edge of the ring (radius 10
// plus half the 2px stroke) lands exactly on the edge of the round button.

const ICON_ATTRIBUTES = [
  'xmlns="http://www.w3.org/2000/svg"',
  'viewBox="1 1 22 22"',
  'fill="none"',
  'stroke="currentColor"',
  'stroke-width="1.25"',
  'stroke-linecap="round"',
  'stroke-linejoin="round"',
  'aria-hidden="true"',
  'focusable="false"',
].join(' ');

export const PLAY_ICON = `<svg class="story-audio__icon story-audio__play" ${ICON_ATTRIBUTES}><circle cx="12" cy="12" r="10"/><polygon points="10,8 16,12 10,16"/></svg>`;

export const PAUSE_ICON = `<svg class="story-audio__icon story-audio__pause" ${ICON_ATTRIBUTES}><circle cx="12" cy="12" r="10"/><line x1="10" y1="9" x2="10" y2="15"/><line x1="14" y1="9" x2="14" y2="15"/></svg>`;
