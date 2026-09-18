export type PageDirection = 'forward' | 'backward' | 'none';

type ViewTransitionDocument = Document & {
  startViewTransition?: (
    options:
      | (() => void)
      | {
          update: () => void;
          types?: string[];
        },
  ) => unknown;
};

export function prefersReducedMotion(): boolean {
  return (
    typeof matchMedia !== 'undefined' &&
    matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function withPageTransition(
  update: () => void,
  direction: PageDirection,
): void {
  const startViewTransition = (document as ViewTransitionDocument)
    .startViewTransition;

  if (
    !startViewTransition ||
    direction === 'none' ||
    prefersReducedMotion()
  ) {
    update();
    return;
  }

  startViewTransition.call(document, {
    update,
    types: [`page-${direction}`],
  });
}
