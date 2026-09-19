import { relative, resolve, sep } from 'node:path';

import { RECORDINGS_SCHEMA_VERSION, type BookManifest, type RecordingsManifest } from './types.js';

export type RecordingsFromManifestOptions = {
  recordingsPath: string;
  publicDir: string;
};

export function recordingsFromManifest(
  manifest: BookManifest,
  options: RecordingsFromManifestOptions,
): RecordingsManifest | undefined {
  const tracks = manifest.audioTracks ?? [];
  if (tracks.length === 0) {
    return undefined;
  }
  if (tracks.length > 1) {
    throw new Error(
      'Automatic recordings.json supports one whole-story audio track. Split pages across files with a hand-written manifest.',
    );
  }

  const track = tracks[0];
  if (!track) {
    return undefined;
  }
  if (!track.src.startsWith('/')) {
    throw new Error(
      `audioTracks src must be a public URL starting with "/": ${track.src}`,
    );
  }

  const pageIds = manifest.pages
    .filter((page) => page.narrationText.trim().length > 0)
    .map((page) => page.id);
  if (pageIds.length === 0) {
    throw new Error('Cannot build recordings.json: the book has no narratable pages.');
  }

  const audioPath = resolve(options.publicDir, track.src.slice(1));
  const file = relative(resolve(options.recordingsPath, '..'), audioPath)
    .split(sep)
    .join('/');

  return {
    schemaVersion: RECORDINGS_SCHEMA_VERSION,
    tracks: [
      {
        trackId: track.id,
        file,
        pageIds,
      },
    ],
  };
}

export function serializeRecordings(manifest: RecordingsManifest): string {
  return `${JSON.stringify(manifest, null, 2)}\n`;
}
