import type { WordTiming } from '@story-engine/book-schema';

export function findActiveWordIndex(
  timings: readonly WordTiming[],
  currentTimeMs: number,
): number {
  let low = 0;
  let high = timings.length - 1;

  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    const timing = timings[middle]!;
    if (currentTimeMs < timing.startMs) {
      high = middle - 1;
    } else if (timing.endMs <= timing.startMs) {
      if (currentTimeMs === timing.startMs) {
        return middle;
      }
      low = middle + 1;
    } else if (currentTimeMs >= timing.endMs) {
      low = middle + 1;
    } else {
      return middle;
    }
  }

  return -1;
}
