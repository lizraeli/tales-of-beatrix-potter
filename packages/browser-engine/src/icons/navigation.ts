// Inline SVG icons for the previous and next page buttons. They inherit the
// page colour through `currentColor`.

const CHEVRON_ATTRIBUTES = [
  'class="story-nav__icon"',
  'xmlns="http://www.w3.org/2000/svg"',
  'viewBox="0 0 24 24"',
  'fill="none"',
  'stroke="currentColor"',
  'stroke-width="2"',
  'stroke-linecap="round"',
  'stroke-linejoin="round"',
  'aria-hidden="true"',
  'focusable="false"',
].join(' ');

export const PREVIOUS_ICON = `<svg ${CHEVRON_ATTRIBUTES}><polyline points="15 18 9 12 15 6"/></svg>`;

export const NEXT_ICON = `<svg ${CHEVRON_ATTRIBUTES}><path d="M9 6L15 12L9 18"/></svg>`;
