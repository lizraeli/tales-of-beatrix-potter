export type ScreenWakeLockSentinel = {
  release: () => Promise<void>;
  addEventListener: (type: 'release', listener: () => void) => void;
};

export type ScreenWakeLockOptions = {
  request?: () => Promise<ScreenWakeLockSentinel>;
  document?: Document;
};

function defaultRequest(): (() => Promise<ScreenWakeLockSentinel>) | null {
  const wakeLock = navigator.wakeLock;
  if (!wakeLock) {
    return null;
  }
  return () => wakeLock.request('screen');
}

export class ScreenWakeLock {
  readonly #request: (() => Promise<ScreenWakeLockSentinel>) | null;
  readonly #document: Document;
  #wanted = false;
  #requesting = false;
  #sentinel: ScreenWakeLockSentinel | null = null;

  constructor(options: ScreenWakeLockOptions = {}) {
    this.#document = options.document ?? document;
    this.#request = options.request ?? defaultRequest();
    this.#document.addEventListener(
      'visibilitychange',
      this.#handleVisibilityChange,
    );
  }

  acquire(): void {
    if (this.#wanted) {
      return;
    }
    this.#wanted = true;
    void this.#ensureHeld();
  }

  release(): void {
    this.#wanted = false;
    const sentinel = this.#sentinel;
    this.#sentinel = null;
    if (sentinel) {
      void sentinel.release().catch(() => undefined);
    }
  }

  destroy(): void {
    this.release();
    this.#document.removeEventListener(
      'visibilitychange',
      this.#handleVisibilityChange,
    );
  }

  #handleVisibilityChange = (): void => {
    if (this.#document.visibilityState === 'visible' && this.#wanted) {
      void this.#ensureHeld();
    }
  };

  async #ensureHeld(): Promise<void> {
    if (
      !this.#wanted ||
      this.#sentinel ||
      this.#requesting ||
      !this.#request ||
      this.#document.visibilityState !== 'visible'
    ) {
      return;
    }

    this.#requesting = true;
    try {
      const sentinel = await this.#request();
      if (!this.#wanted) {
        await sentinel.release().catch(() => undefined);
        return;
      }
      this.#sentinel = sentinel;
      sentinel.addEventListener('release', () => {
        if (this.#sentinel === sentinel) {
          this.#sentinel = null;
          if (this.#wanted && this.#document.visibilityState === 'visible') {
            void this.#ensureHeld();
          }
        }
      });
    } catch {
      // Browsers may refuse the lock in low-power mode, or when the
      // document is hidden. Playback continues without it.
    } finally {
      this.#requesting = false;
    }
  }
}
