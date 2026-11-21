// Inline SVG icons for the toolbar. The narration icons are rendered once and
// toggled with CSS via `data-playing`; all icons stay themeable through
// `currentColor`.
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

// Book icon from Lucide (book-text)
// https://lucide.dev/icons/book-text
// Portions Copyright (c) Cole Bemis, as part of Feather (MIT).
// All other copyright (c) Lucide Contributors.
// Released under the ISC License.
export const BOOK_ICON = `<svg class="story-title__icon" ${ICON_ATTRIBUTES}><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/><path d="M8 11h8"/><path d="M8 7h6"/></svg>`;

// Back icon from Lucide (chevron-left)
// https://lucide.dev/icons/chevron-left
// Portions Copyright (c) Cole Bemis, as part of Feather (MIT).
// All other copyright (c) Lucide Contributors.
// Released under the ISC License.
export const BACK_ICON = `<svg class="story-library__icon" ${ICON_ATTRIBUTES}><path d="m15 18-6-6 6-6"/></svg>`;

// Play icon from Lucide (circle-play)
// https://lucide.dev/icons/circle-play
// Portions Copyright (c) Cole Bemis, as part of Feather (MIT).
// All other copyright (c) Lucide Contributors.
// Released under the ISC License.
export const PLAY_ICON = `<svg class="story-audio__icon story-audio__play" ${ICON_ATTRIBUTES}><circle cx="12" cy="12" r="10"/><polygon points="10,8 16,12 10,16"/></svg>`;

// Pause icon from Lucide (circle-pause)
// https://lucide.dev/icons/circle-pause
// Portions Copyright (c) Cole Bemis, as part of Feather (MIT).
// All other copyright (c) Lucide Contributors.
// Released under the ISC License.
export const PAUSE_ICON = `<svg class="story-audio__icon story-audio__pause" ${ICON_ATTRIBUTES}><circle cx="12" cy="12" r="10"/><line x1="10" y1="9" x2="10" y2="15"/><line x1="14" y1="9" x2="14" y2="15"/></svg>`;
