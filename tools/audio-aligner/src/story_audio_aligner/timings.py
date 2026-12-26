"""Pure transformations from track-level timings to page-level timings."""

from __future__ import annotations

from story_audio_aligner.models import PageText, PageTiming, WordTiming
from story_audio_aligner.tokenize import alignable_tokens

PAGE_SEPARATOR = "\n\n"
DEFAULT_CONFIDENCE_THRESHOLD = 0.6
DEFAULT_PADDING_MS = 100
DEFAULT_PREAMBLE_GAP_MS = 2_000


def join_page_texts(pages: list[PageText]) -> str:
    return PAGE_SEPARATOR.join(page.narration_text for page in pages)


def fix_preamble_outliers(
    timings: list[WordTiming],
    gap_threshold_ms: int = DEFAULT_PREAMBLE_GAP_MS,
) -> int:
    """Move leading words incorrectly matched to introductory speech forward."""
    if len(timings) < 2:
        return 0

    cluster_start = None
    for index in range(len(timings) - 1):
        gap = timings[index + 1].start_ms - timings[index].end_ms
        if gap <= gap_threshold_ms:
            cluster_start = index
            break

    if cluster_start is None or cluster_start == 0:
        return 0

    anchor_ms = timings[cluster_start].start_ms
    for index in range(cluster_start - 1, -1, -1):
        timings[index].end_ms = anchor_ms
        timings[index].start_ms = max(0, anchor_ms - 200)
        anchor_ms = timings[index].start_ms
    return cluster_start


def normalize_word_timings(timings: list[WordTiming]) -> None:
    """Keep CTC output playable without inventing overlap between neighbors."""
    for index, timing in enumerate(timings):
        start_ms = max(0, timing.start_ms)
        end_ms = timing.end_ms
        if end_ms < start_ms:
            start_ms, end_ms = max(0, end_ms), start_ms
        next_start = timings[index + 1].start_ms if index + 1 < len(timings) else None
        if end_ms <= start_ms:
            end_ms = start_ms + 1
            if next_start is not None and end_ms > next_start:
                end_ms = max(start_ms, next_start)
        timing.start_ms = start_ms
        timing.end_ms = end_ms


def map_words_to_pages(
    track_id: str,
    track_timings: list[WordTiming],
    pages: list[PageText],
) -> list[PageTiming | None]:
    """Rebase character offsets per page while retaining track-absolute time."""
    results: list[PageTiming | None] = []
    timing_index = 0
    page_char_offset = 0

    for page in pages:
        page_end = page_char_offset + len(page.narration_text)
        page_word_timings: list[WordTiming] = []

        while (
            timing_index < len(track_timings)
            and track_timings[timing_index].char_start < page_end
        ):
            timing = track_timings[timing_index]
            if timing.char_start >= page_char_offset:
                page_word_timings.append(
                    WordTiming(
                        char_start=timing.char_start - page_char_offset,
                        char_end=timing.char_end - page_char_offset,
                        start_ms=timing.start_ms,
                        end_ms=timing.end_ms,
                    )
                )
            timing_index += 1

        expected_count = len(alignable_tokens(page.narration_text))
        if expected_count == 0 or not page_word_timings:
            results.append(None)
        else:
            normalize_word_timings(page_word_timings)
            results.append(
                PageTiming(
                    page_id=page.page_id,
                    track_id=track_id,
                    start_ms=page_word_timings[0].start_ms,
                    end_ms=page_word_timings[-1].end_ms,
                    confidence=min(1.0, len(page_word_timings) / expected_count),
                    word_timings=page_word_timings,
                )
            )

        page_char_offset = page_end + len(PAGE_SEPARATOR)

    return results


def postprocess_page_boundaries(
    page_timings: list[PageTiming | None],
    track_duration_ms: int,
    padding_ms: int = DEFAULT_PADDING_MS,
) -> None:
    """Pad and clamp page slices while keeping every timed word audible."""
    for timing in page_timings:
        if timing is None:
            continue
        timing.start_ms = max(0, timing.start_ms - padding_ms)
        timing.end_ms = min(track_duration_ms, timing.end_ms + padding_ms)

    aligned_timings = [timing for timing in page_timings if timing is not None]
    for previous, current in zip(
        aligned_timings,
        aligned_timings[1:],
        strict=False,
    ):
        if previous.end_ms <= current.start_ms:
            continue

        previous_word_end = previous.word_timings[-1].end_ms
        current_word_start = current.word_timings[0].start_ms
        if previous_word_end > current_word_start:
            raise ValueError("Adjacent page word timings overlap")

        boundary = (previous_word_end + current_word_start) // 2
        previous.end_ms = boundary
        current.start_ms = boundary
