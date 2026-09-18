export type AudioSegment = {
  src: string;
  startMs: number;
  endMs: number;
};

export type AudioPlayerState = {
  isPlaying: boolean;
  isBuffering: boolean;
  currentTimeMs: number;
  error: string | null;
};

export type AudioPlayerOptions = {
  createAudio?: (src: string) => HTMLAudioElement;
  requestFrame?: (callback: FrameRequestCallback) => number;
  cancelFrame?: (handle: number) => void;
  onSegmentEnd?: () => void;
};

export type SetSegmentOptions = {
  play?: boolean;
};

const INITIAL_STATE: AudioPlayerState = {
  isPlaying: false,
  isBuffering: false,
  currentTimeMs: 0,
  error: null,
};

export class AudioPlayer {
  onSegmentEnd: (() => void) | null;
  readonly #createAudio: (src: string) => HTMLAudioElement;
  readonly #requestFrame: (callback: FrameRequestCallback) => number;
  readonly #cancelFrame: (handle: number) => void;
  readonly #listeners = new Set<(state: AudioPlayerState) => void>();
  #audio: HTMLAudioElement | null = null;
  #segment: AudioSegment | null = null;
  #frame = 0;
  #state = { ...INITIAL_STATE };

  constructor(options: AudioPlayerOptions = {}) {
    this.#createAudio = options.createAudio ?? ((src) => new Audio(src));
    this.#requestFrame =
      options.requestFrame ?? ((callback) => requestAnimationFrame(callback));
    this.#cancelFrame =
      options.cancelFrame ?? ((handle) => cancelAnimationFrame(handle));
    this.onSegmentEnd = options.onSegmentEnd ?? null;
  }

  get state(): Readonly<AudioPlayerState> {
    return this.#state;
  }

  subscribe(listener: (state: AudioPlayerState) => void): () => void {
    this.#listeners.add(listener);
    listener({ ...this.#state });
    return () => this.#listeners.delete(listener);
  }

  setSegment(
    segment: AudioSegment | null,
    options: SetSegmentOptions = {},
  ): void {
    const continuePlaying = options.play === true && segment !== null;
    if (!continuePlaying) {
      this.pause();
    }

    const sourceChanged = segment?.src !== this.#segment?.src;
    this.#segment = segment;

    if (!segment) {
      this.#disposeAudio();
      this.#setState({ ...INITIAL_STATE });
      return;
    }

    if (sourceChanged || !this.#audio) {
      this.#disposeAudio();
      this.#audio = this.#createAudio(segment.src);
      this.#audio.preload = 'auto';
      this.#bindAudioEvents(this.#audio);
    }

    this.#seek(segment.startMs);
    this.#setState({
      isPlaying: continuePlaying,
      isBuffering: false,
      currentTimeMs: segment.startMs,
      error: null,
    });

    if (continuePlaying) {
      void this.play();
    }
  }

  async play(): Promise<void> {
    if (!this.#audio || !this.#segment) {
      return;
    }

    const currentTimeMs = this.#audio.currentTime * 1_000;
    if (
      currentTimeMs < this.#segment.startMs ||
      currentTimeMs >= this.#segment.endMs
    ) {
      this.#seek(this.#segment.startMs);
    }

    try {
      await this.#audio.play();
      this.#setState({ ...this.#state, isPlaying: true, error: null });
      this.#startTicking();
    } catch (error) {
      this.#setState({
        ...this.#state,
        isPlaying: false,
        isBuffering: false,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  pause(): void {
    this.#audio?.pause();
    this.#stopTicking();
    if (this.#state.isPlaying || this.#state.isBuffering) {
      this.#setState({
        ...this.#state,
        isPlaying: false,
        isBuffering: false,
      });
    }
  }

  toggle(): void {
    if (this.#state.isPlaying) {
      this.pause();
    } else {
      void this.play();
    }
  }

  reset(): void {
    this.pause();
    if (this.#segment) {
      this.#seek(this.#segment.startMs);
      this.#setState({
        ...this.#state,
        currentTimeMs: this.#segment.startMs,
        error: null,
      });
    }
  }

  destroy(): void {
    this.onSegmentEnd = null;
    this.#listeners.clear();
    this.#segment = null;
    this.#disposeAudio();
    this.#state = { ...INITIAL_STATE };
  }

  #bindAudioEvents(audio: HTMLAudioElement): void {
    audio.addEventListener('waiting', this.#handleWaiting);
    audio.addEventListener('canplay', this.#handleCanPlay);
    audio.addEventListener('ended', this.#handleEnded);
    audio.addEventListener('error', this.#handleError);
  }

  #unbindAudioEvents(audio: HTMLAudioElement): void {
    audio.removeEventListener('waiting', this.#handleWaiting);
    audio.removeEventListener('canplay', this.#handleCanPlay);
    audio.removeEventListener('ended', this.#handleEnded);
    audio.removeEventListener('error', this.#handleError);
  }

  #disposeAudio(): void {
    this.#stopTicking();
    if (!this.#audio) {
      return;
    }
    this.#audio.pause();
    this.#unbindAudioEvents(this.#audio);
    this.#audio.removeAttribute('src');
    this.#audio.load();
    this.#audio = null;
  }

  #seek(timeMs: number): void {
    if (this.#audio) {
      this.#audio.currentTime = timeMs / 1_000;
    }
  }

  #startTicking(): void {
    this.#stopTicking();
    this.#frame = this.#requestFrame(this.#tick);
  }

  #stopTicking(): void {
    if (this.#frame !== 0) {
      this.#cancelFrame(this.#frame);
      this.#frame = 0;
    }
  }

  #tick = (): void => {
    if (!this.#audio || !this.#segment || !this.#state.isPlaying) {
      return;
    }

    const currentTimeMs = this.#audio.currentTime * 1_000;
    if (currentTimeMs >= this.#segment.endMs) {
      this.#completeSegment();
      return;
    }

    this.#setState({ ...this.#state, currentTimeMs });
    this.#frame = this.#requestFrame(this.#tick);
  };

  #completeSegment(): void {
    const completed = this.#segment;
    if (!completed) {
      this.pause();
      return;
    }

    this.onSegmentEnd?.();

    if (this.#segment !== completed) {
      if (this.#state.isPlaying) {
        this.#startTicking();
      }
      return;
    }

    this.#seek(completed.endMs);
    this.pause();
    this.#setState({
      ...this.#state,
      currentTimeMs: completed.endMs,
    });
  }

  #handleWaiting = (): void => {
    this.#setState({ ...this.#state, isBuffering: true });
  };

  #handleCanPlay = (): void => {
    this.#setState({ ...this.#state, isBuffering: false });
  };

  #handleEnded = (): void => {
    this.#completeSegment();
  };

  #handleError = (): void => {
    this.#stopTicking();
    this.#setState({
      ...this.#state,
      isPlaying: false,
      isBuffering: false,
      error: 'Unable to play narration',
    });
  };

  #setState(state: AudioPlayerState): void {
    this.#state = state;
    for (const listener of this.#listeners) {
      listener({ ...state });
    }
  }
}
