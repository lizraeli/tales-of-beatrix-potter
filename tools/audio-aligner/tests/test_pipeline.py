import json
from pathlib import Path

import pytest

from story_audio_aligner.models import (
    AlignmentInputs,
    AlignmentResult,
    RecordingTrack,
    WordTiming,
)
from story_audio_aligner.pipeline import prepare_book, write_prepared_book


def make_book(track_ids=("story",)):
    return {
        "schemaVersion": 1,
        "id": "test-book",
        "title": "Test Book",
        "author": "Author",
        "language": "en",
        "audioTracks": [
            {"id": track_id, "src": f"./audio/{track_id}.mp3"}
            for track_id in track_ids
        ],
        "pages": [
            {
                "id": "page-1",
                "blocks": [],
                "narrationText": "Hello",
            },
            {
                "id": "page-2",
                "blocks": [],
                "narrationText": "World",
            },
        ],
    }


def fake_model_loader(device):
    assert device == "cpu"
    return object(), object()


def test_prepare_book_supports_one_track_spanning_pages(tmp_path):
    inputs = AlignmentInputs(
        book=make_book(),
        tracks=[
            RecordingTrack(
                track_id="story",
                audio_path=tmp_path / "story.mp3",
                page_ids=["page-1", "page-2"],
            )
        ],
    )

    def fake_aligner(model, tokenizer, audio_path, text):
        assert text == "Hello\n\nWorld"
        return AlignmentResult(
            word_timings=[
                WordTiming(0, 5, 100, 200),
                WordTiming(7, 12, 400, 500),
            ],
            duration_ms=600,
        )

    prepared = prepare_book(
        inputs,
        model_loader=fake_model_loader,
        track_aligner=fake_aligner,
    )
    pages = prepared.manifest["pages"]

    assert pages[0]["audio"]["trackId"] == "story"
    assert pages[1]["audio"]["wordTimings"][0] == {
        "charStart": 0,
        "charEnd": 5,
        "startMs": 400,
        "endMs": 500,
    }
    assert prepared.reports[0].aligned_pages == 2


def test_prepare_book_supports_separate_page_tracks(tmp_path):
    inputs = AlignmentInputs(
        book=make_book(("page-one", "page-two")),
        tracks=[
            RecordingTrack("page-one", tmp_path / "one.mp3", ["page-1"]),
            RecordingTrack("page-two", tmp_path / "two.mp3", ["page-2"]),
        ],
    )

    prepared = prepare_book(
        inputs,
        model_loader=fake_model_loader,
        track_aligner=lambda model, tokenizer, path, text: AlignmentResult(
            [WordTiming(0, len(text), 20, 80)],
            100,
        ),
    )
    pages = prepared.manifest["pages"]

    assert pages[0]["audio"]["trackId"] == "page-one"
    assert pages[1]["audio"]["trackId"] == "page-two"

    realigned = prepare_book(
        inputs,
        track_id="page-one",
        base_manifest=prepared.manifest,
        model_loader=fake_model_loader,
        track_aligner=lambda model, tokenizer, path, text: AlignmentResult(
            [WordTiming(0, len(text), 30, 90)],
            100,
        ),
    )

    assert realigned.manifest["pages"][0]["audio"]["wordTimings"][0][
        "startMs"
    ] == 30
    assert realigned.manifest["pages"][1]["audio"]["trackId"] == "page-two"


def test_write_prepared_book_requires_force_to_replace(tmp_path):
    prepared = prepare_book(
        AlignmentInputs(
            book=make_book(),
            tracks=[RecordingTrack("story", Path("story.mp3"), ["page-1"])],
        ),
        model_loader=fake_model_loader,
        track_aligner=lambda model, tokenizer, path, text: AlignmentResult(
            [WordTiming(0, 5, 20, 80)],
            100,
        ),
    )
    output_path = tmp_path / "book.json"

    write_prepared_book(prepared, output_path)
    with pytest.raises(FileExistsError):
        write_prepared_book(prepared, output_path)
    write_prepared_book(prepared, output_path, force=True)

    assert json.loads(output_path.read_text())["pages"][0]["audio"]
