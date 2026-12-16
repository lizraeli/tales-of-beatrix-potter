export const BOOK_SCHEMA_VERSION = 1 as const;

export type BookSchemaVersion = typeof BOOK_SCHEMA_VERSION;
export type Identifier = string;
export type CssColor = string;
export type CssFontSize = string;

export type InlineMark = 'emphasis' | 'strong';

export type TextRun = {
  type: 'text';
  text: string;
  marks?: readonly InlineMark[];
};

export type LineBreak = {
  type: 'lineBreak';
};

export type InlineContent = string | TextRun | LineBreak;
export type NormalizedInlineContent = TextRun | LineBreak;

export type BlockKind = 'paragraph' | 'heading' | 'quote';
export type TextAlign = 'left' | 'center' | 'right';

export type TextBlock = {
  kind: BlockKind;
  content: readonly InlineContent[];
  size?: CssFontSize;
  weight?: number;
  align?: TextAlign;
  uppercase?: boolean;
  nowrap?: boolean;
  fill?: boolean;
};

export type NormalizedTextBlock = Omit<TextBlock, 'content'> & {
  content: readonly NormalizedInlineContent[];
};

type MediaBase = {
  src: string;
  role: 'background' | 'illustration';
};

export type ImageMedia = MediaBase & {
  type: 'image';
  alt: string;
};

export type VideoMedia = MediaBase & {
  type: 'video';
  label: string;
  autoplay?: boolean;
  loop?: boolean;
  muted?: boolean;
};

export type PageMedia = ImageMedia | VideoMedia;

export type PageLayout = 'full' | 'prose' | 'narrow' | 'illustrated';
export type VerticalAlign = 'top' | 'center';

export type PageDefinition = {
  id: Identifier;
  blocks: readonly TextBlock[];
  media?: readonly PageMedia[];
  background?: CssColor;
  color?: CssColor;
  className?: string;
  layout?: PageLayout;
  textAlign?: TextAlign;
  verticalAlign?: VerticalAlign;
};

export type WordTiming = {
  charStart: number;
  charEnd: number;
  startMs: number;
  endMs: number;
};

export type AlignmentStatus = 'aligned' | 'lowConfidence';

export type PageAudio = {
  trackId: Identifier;
  startMs: number;
  endMs: number;
  confidence: number;
  status: AlignmentStatus;
  wordTimings: readonly WordTiming[];
};

export type NormalizedPage = Omit<PageDefinition, 'blocks'> & {
  blocks: readonly NormalizedTextBlock[];
  narrationText: string;
  audio?: PageAudio;
};

export type AudioTrack = {
  id: Identifier;
  src: string;
};

export type OpeningScreen = {
  title?: string;
  subtitle?: string;
  startLabel?: string;
  background?: CssColor;
  color?: CssColor;
  media?: ImageMedia;
};

// Shown after the story; the narrator is also credited on the cover.
export type BookCredits = {
  text: string;
  href: string;
  reader?: string;
  recording?: string;
  recordingHref?: string;
};

export type BookDefinition = {
  id: Identifier;
  title: string;
  author: string;
  language: 'en';
  attribution?: string;
  credits?: BookCredits;
  allowRestart?: boolean;
  palette?: Readonly<Record<string, CssColor>>;
  sizeMap?: Readonly<Record<string, CssFontSize>>;
  opening?: OpeningScreen;
  audioTracks?: readonly AudioTrack[];
  pages: readonly PageDefinition[];
};

export type BookManifest = Omit<BookDefinition, 'pages'> & {
  schemaVersion: BookSchemaVersion;
  pages: readonly NormalizedPage[];
};

export const RECORDINGS_SCHEMA_VERSION = 1 as const;
export type RecordingsSchemaVersion = typeof RECORDINGS_SCHEMA_VERSION;

export type RecordingTrack = {
  trackId: Identifier;
  file: string;
  pageIds: readonly Identifier[];
};

export type RecordingsManifest = {
  schemaVersion: RecordingsSchemaVersion;
  tracks: readonly RecordingTrack[];
};

