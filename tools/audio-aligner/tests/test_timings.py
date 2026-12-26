import pytest

from story_audio_aligner.models import PageText, WordTiming
from story_audio_aligner.timings import (
    fix_preamble_outliers,
    join_page_texts,
    map_words_to_pages,
    normalize_word_timings,
    postprocess_page_boundaries,
)


def test_join_and_map_words_to_pages_rebases_only_character_offsets():
    pages = [
        PageText("page-1", "Hello world"),
        PageText("page-2", "Next"),
    ]
    timings = [
        WordTiming(0, 5, 500, 700),
        WordTiming(6, 11, 710, 900),
        WordTiming(13, 17, 1_000, 1_200),
    ]

    assert join_page_texts(pages) == "Hello world\n\nNext"

    mapped = map_words_to_pages("story", timings, pages)
    assert mapped[0] is not None
    assert mapped[1] is not None
    assert mapped[0].word_timings[1].char_start == 6
    assert mapped[1].word_timings[0].char_start == 0
    assert mapped[1].word_timings[0].start_ms == 1_000
    assert mapped[0].confidence == 1


def test_mapping_reports_partial_alignment_confidence():
    mapped = map_words_to_pages(
        "story",
        [WordTiming(0, 5, 100, 200)],
        [PageText("page-1", "Hello world")],
    )

    assert mapped[0] is not None
    assert mapped[0].confidence == 0.5
    assert mapped[0].to_manifest(0.6)["status"] == "lowConfidence"


def test_postprocessing_pads_clamps_and_prevents_overlap():
    pages = [PageText("page-1", "One"), PageText("page-2", "Two")]
    mapped = map_words_to_pages(
        "story",
        [
            WordTiming(0, 3, 50, 500),
            WordTiming(5, 8, 550, 990),
        ],
        pages,
    )

    postprocess_page_boundaries(mapped, track_duration_ms=1_000)

    assert mapped[0] is not None
    assert mapped[1] is not None
    assert (mapped[0].start_ms, mapped[0].end_ms) == (0, 525)
    assert (mapped[1].start_ms, mapped[1].end_ms) == (525, 1_000)


def test_fix_preamble_outliers_moves_only_leading_large_gaps():
    timings = [
        WordTiming(0, 3, 100, 200),
        WordTiming(4, 7, 5_000, 5_200),
        WordTiming(8, 13, 5_300, 5_500),
    ]

    assert fix_preamble_outliers(timings) == 1
    assert (timings[0].start_ms, timings[0].end_ms) == (4_800, 5_000)
    assert (timings[1].start_ms, timings[1].end_ms) == (5_000, 5_200)


def test_fix_preamble_outliers_moves_every_leading_word_before_the_cluster():
    timings = [
        WordTiming(0, 2, 7_520, 7_580),
        WordTiming(3, 6, 26_720, 26_760),
        WordTiming(7, 11, 43_740, 44_040),
        WordTiming(12, 14, 44_100, 44_160),
    ]

    assert fix_preamble_outliers(timings) == 2
    assert (timings[0].start_ms, timings[0].end_ms) == (43_340, 43_540)
    assert (timings[1].start_ms, timings[1].end_ms) == (43_540, 43_740)
    assert (timings[2].start_ms, timings[2].end_ms) == (43_740, 44_040)


def test_normalize_word_timings_expands_zero_length_without_overtaking_the_next_word():
    timings = [
        WordTiming(0, 1, 100, 100),
        WordTiming(2, 5, 100, 250),
        WordTiming(6, 9, 400, 300),
    ]

    normalize_word_timings(timings)

    assert (timings[0].start_ms, timings[0].end_ms) == (100, 100)
    assert (timings[1].start_ms, timings[1].end_ms) == (100, 250)
    assert (timings[2].start_ms, timings[2].end_ms) == (300, 400)


def test_postprocessing_rejects_overlapping_spoken_words():
    pages = [PageText("page-1", "One"), PageText("page-2", "Two")]
    mapped = map_words_to_pages(
        "story",
        [
            WordTiming(0, 3, 100, 600),
            WordTiming(5, 8, 500, 800),
        ],
        pages,
    )

    with pytest.raises(ValueError, match="Adjacent page word timings overlap"):
        postprocess_page_boundaries(mapped, track_duration_ms=1_000)
