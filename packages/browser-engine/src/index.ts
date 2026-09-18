export { BOOK_SCHEMA_VERSION } from '@story-engine/book-schema';
export {
  AudioPlayer,
  type AudioPlayerOptions,
  type AudioPlayerState,
  type AudioSegment,
  type SetSegmentOptions,
} from './audio-player.js';
export {
  createStoryEngine,
  type StoryEngine,
  type StoryEngineOptions,
  type StoryEngineState,
} from './controller.js';
export { findActiveWordIndex } from './timings.js';
export {
  buildSizeMap,
  DEFAULT_SIZE_MAP,
  deriveTextColor,
  resolveColor,
  resolveSize,
} from './theme.js';

export const BROWSER_ENGINE_VERSION = '0.0.0';
