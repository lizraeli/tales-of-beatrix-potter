import type {
  BookManifest,
  CssFontSize,
} from '@story-engine/book-schema';

export const DEFAULT_SIZE_MAP: Readonly<Record<string, CssFontSize>> = {
  small: 'clamp(0.95rem, 1.5vw, 1.15rem)',
  body: 'clamp(1.2rem, 2.8vw, 2rem)',
  large: 'clamp(1.6rem, 4vw, 3rem)',
  title: 'clamp(2.4rem, 7vw, 5.5rem)',
};

export function buildSizeMap(
  overrides?: Readonly<Record<string, CssFontSize>>,
): Readonly<Record<string, CssFontSize>> {
  return { ...DEFAULT_SIZE_MAP, ...overrides };
}

export function resolveColor(
  color: string,
  palette: BookManifest['palette'],
): string {
  return palette?.[color] ?? color;
}

export function resolveSize(
  size: string | undefined,
  sizeMap: Readonly<Record<string, CssFontSize>>,
): CssFontSize {
  if (!size) {
    return sizeMap.body ?? DEFAULT_SIZE_MAP.body!;
  }
  return sizeMap[size] ?? size;
}

export function deriveTextColor(background: string): string {
  const match = /^#([\da-f]{6})$/i.exec(background);
  if (!match) {
    return '#29261f';
  }

  const hex = match[1]!;
  const red = Number.parseInt(hex.slice(0, 2), 16);
  const green = Number.parseInt(hex.slice(2, 4), 16);
  const blue = Number.parseInt(hex.slice(4, 6), 16);
  const luminance = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
  return luminance > 0.55 ? '#29261f' : '#fffdf7';
}
