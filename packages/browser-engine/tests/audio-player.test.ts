import { describe, expect, it, vi } from 'vitest';

import { AudioPlayer, type AudioPlayerState } from '../src/audio-player';

class FakeAudio extends EventTarget {
  currentTime = 0;
  preload = '';
  readonly play = vi.fn(async () => undefined);
  readonly pause = vi.fn();
  readonly load = vi.fn();
  readonly removeAttribute = vi.fn();

  constructor(readonly source: string) {
    super();
  }
}

function setupPlayer() {
  const audios: FakeAudio[] = [];
  const frames: FrameRequestCallback[] = [];
  const cancelledFrames: number[] = [];
  const player = new AudioPlayer({
    createAudio: (src) => {
      const audio = new FakeAudio(src);
      audios.push(audio);
      return audio as unknown as HTMLAudioElement;
    },
    requestFrame: (callback) => {
      frames.push(callback);
      return frames.length;
    },
    cancelFrame: (handle) => cancelledFrames.push(handle),
  });
  return { player, audios, frames, cancelledFrames };
}

describe('AudioPlayer', () => {
  it('seeks, reports playback time, and stops at the page boundary', async () => {
    const { player, audios, frames } = setupPlayer();
    const states: AudioPlayerState[] = [];
    player.subscribe((state) => states.push(state));
    player.setSegment({ src: 'story.mp3', startMs: 1_000, endMs: 2_000 });

    expect(audios[0]?.currentTime).toBe(1);
    await player.play();
    expect(player.state.isPlaying).toBe(true);

    audios[0]!.currentTime = 1.5;
    frames.at(-1)!(0);
    expect(player.state.currentTimeMs).toBe(1_500);

    audios[0]!.currentTime = 2.1;
    frames.at(-1)!(0);
    expect(player.state).toMatchObject({
      isPlaying: false,
      currentTimeMs: 2_000,
    });
    expect(audios[0]?.pause).toHaveBeenCalled();
    expect(states.length).toBeGreaterThan(3);
  });

  it('reuses a shared track but resets for each page', () => {
    const { player, audios } = setupPlayer();

    player.setSegment({ src: 'story.mp3', startMs: 100, endMs: 500 });
    player.setSegment({ src: 'story.mp3', startMs: 600, endMs: 900 });

    expect(audios).toHaveLength(1);
    expect(audios[0]?.currentTime).toBe(0.6);
    expect(player.state.currentTimeMs).toBe(600);
  });

  it('reports buffering and disposes audio when a page has no narration', () => {
    const { player, audios } = setupPlayer();
    player.setSegment({ src: 'story.mp3', startMs: 0, endMs: 500 });

    audios[0]?.dispatchEvent(new Event('waiting'));
    expect(player.state.isBuffering).toBe(true);
    audios[0]?.dispatchEvent(new Event('canplay'));
    expect(player.state.isBuffering).toBe(false);

    player.setSegment(null);
    expect(audios[0]?.removeAttribute).toHaveBeenCalledWith('src');
    expect(player.state).toEqual({
      isPlaying: false,
      isBuffering: false,
      currentTimeMs: 0,
      error: null,
    });
  });

  it('continues into the next slice when a segment-end handler advances', async () => {
    const { player, audios, frames } = setupPlayer();
    player.onSegmentEnd = () => {
      player.setSegment(
        { src: 'story.mp3', startMs: 2_000, endMs: 3_000 },
        { play: true },
      );
    };
    player.setSegment({ src: 'story.mp3', startMs: 1_000, endMs: 2_000 });
    await player.play();

    audios[0]!.currentTime = 2.05;
    frames.at(-1)!(0);
    await Promise.resolve();

    expect(audios).toHaveLength(1);
    expect(audios[0]?.currentTime).toBe(2);
    expect(player.state).toMatchObject({
      isPlaying: true,
      currentTimeMs: 2_000,
    });
  });
});
