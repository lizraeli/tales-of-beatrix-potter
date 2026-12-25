import { afterEach, describe, expect, it, vi } from 'vitest';

import { ScreenWakeLock } from '../src/screen-wake-lock';

class FakeSentinel extends EventTarget {
  released = false;

  async release(): Promise<void> {
    this.released = true;
    this.dispatchEvent(new Event('release'));
  }
}

describe('ScreenWakeLock', () => {
  const locks: ScreenWakeLock[] = [];
  const originalVisibility = Object.getOwnPropertyDescriptor(
    Document.prototype,
    'visibilityState',
  );

  afterEach(() => {
    for (const lock of locks.splice(0)) {
      lock.destroy();
    }
    if (originalVisibility) {
      Object.defineProperty(document, 'visibilityState', originalVisibility);
    } else {
      Reflect.deleteProperty(document, 'visibilityState');
    }
  });

  function setup() {
    const sentinels: FakeSentinel[] = [];
    const request = vi.fn(async () => {
      const sentinel = new FakeSentinel();
      sentinels.push(sentinel);
      return sentinel;
    });
    const lock = new ScreenWakeLock({ request });
    locks.push(lock);
    return { lock, request, sentinels };
  }

  it('requests a lock on acquire and releases it on release', async () => {
    const { lock, request, sentinels } = setup();

    lock.acquire();
    await Promise.resolve();
    expect(request).toHaveBeenCalledTimes(1);

    lock.acquire();
    await Promise.resolve();
    expect(request).toHaveBeenCalledTimes(1);

    lock.release();
    await Promise.resolve();
    expect(sentinels[0]?.released).toBe(true);
  });

  it('releases a lock that arrives after playback has already stopped', async () => {
    let resolveRequest: ((sentinel: FakeSentinel) => void) | undefined;
    const request = vi.fn(
      () =>
        new Promise<FakeSentinel>((resolve) => {
          resolveRequest = resolve;
        }),
    );
    const lock = new ScreenWakeLock({ request });
    locks.push(lock);

    lock.acquire();
    lock.release();
    const sentinel = new FakeSentinel();
    resolveRequest?.(sentinel);
    await Promise.resolve();
    await Promise.resolve();

    expect(sentinel.released).toBe(true);
  });

  it('requests the lock again when the page becomes visible', async () => {
    const { lock, request, sentinels } = setup();
    lock.acquire();
    await Promise.resolve();
    expect(request).toHaveBeenCalledTimes(1);

    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => 'hidden',
    });
    await sentinels[0]?.release();
    document.dispatchEvent(new Event('visibilitychange'));

    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => 'visible',
    });
    document.dispatchEvent(new Event('visibilitychange'));
    await Promise.resolve();

    expect(request).toHaveBeenCalledTimes(2);
  });

  it('does nothing when the Wake Lock API is missing', () => {
    const lock = new ScreenWakeLock();
    locks.push(lock);
    expect(() => {
      lock.acquire();
      lock.release();
    }).not.toThrow();
  });
});
