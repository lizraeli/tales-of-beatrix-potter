import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  prefersReducedMotion,
  withPageTransition,
} from '../src/view-transition';

afterEach(() => {
  vi.unstubAllGlobals();
  delete (document as Document & { startViewTransition?: unknown })
    .startViewTransition;
});

describe('page transitions', () => {
  it('updates synchronously when reduced motion is requested', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const transition = vi.fn();
    Object.assign(document, { startViewTransition: transition });
    const update = vi.fn();

    expect(prefersReducedMotion()).toBe(true);
    withPageTransition(update, 'forward');

    expect(update).toHaveBeenCalledOnce();
    expect(transition).not.toHaveBeenCalled();
  });

  it('supplies directional types to supported browsers', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    const transition = vi.fn(
      (options: { update: () => void; types: string[] }) => options.update(),
    );
    Object.assign(document, { startViewTransition: transition });
    const update = vi.fn();

    withPageTransition(update, 'backward');

    expect(update).toHaveBeenCalledOnce();
    expect(transition.mock.calls[0]?.[0].types).toEqual(['page-backward']);
  });
});
