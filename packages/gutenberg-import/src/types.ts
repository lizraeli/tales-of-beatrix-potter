export type GutenbergAsset = {
  sourcePath: string;
  fileName: string;
  publicSrc: string;
  alt: string;
};

export type GutenbergImport = {
  bookId: string;
  title: string;
  author: string;
  attribution?: string;
  openingTitle?: string;
  openingSubtitle?: string;
  openingAsset?: GutenbergAsset;
  pages: GutenbergPage[];
  warnings: string[];
};

export type GutenbergPage = {
  blocks: GutenbergBlock[];
  asset?: GutenbergAsset;
};

export type GutenbergBlock = {
  kind: 'paragraph' | 'heading';
  content: GutenbergInline[];
};

export type GutenbergInline =
  | string
  | { type: 'lineBreak' }
  | { type: 'text'; text: string; marks: Array<'emphasis' | 'strong'> };
