import json

import pytest

from story_audio_aligner.manifest import (
    ManifestError,
    load_alignment_inputs,
    pages_for_track,
)


def write_json(path, value):
    path.write_text(json.dumps(value), encoding="utf-8")


def valid_book():
    return {
        "schemaVersion": 1,
        "id": "test-book",
        "title": "Test Book",
        "audioTracks": [{"id": "story", "src": "./audio/story.mp3"}],
        "pages": [
            {"id": "page-1", "narrationText": "Hello"},
            {"id": "page-2", "narrationText": "World"},
        ],
    }


def test_load_alignment_inputs_resolves_audio_and_page_order(tmp_path):
    audio_path = tmp_path / "audio" / "story.mp3"
    audio_path.parent.mkdir()
    audio_path.touch()
    book_path = tmp_path / "book.source.json"
    recordings_path = tmp_path / "recordings.json"
    write_json(book_path, valid_book())
    write_json(
        recordings_path,
        {
            "schemaVersion": 1,
            "tracks": [
                {
                    "trackId": "story",
                    "file": "audio/story.mp3",
                    "pageIds": ["page-2", "page-1"],
                }
            ],
        },
    )

    inputs = load_alignment_inputs(book_path, recordings_path)

    assert inputs.tracks[0].audio_path == audio_path
    assert [page.page_id for page in pages_for_track(inputs.book, inputs.tracks[0])] == [
        "page-2",
        "page-1",
    ]


def test_manifest_rejects_unknown_and_multiply_assigned_pages(tmp_path):
    audio_path = tmp_path / "story.mp3"
    audio_path.touch()
    book = valid_book()
    book["audioTracks"].append({"id": "other", "src": "./other.mp3"})
    book_path = tmp_path / "book.source.json"
    recordings_path = tmp_path / "recordings.json"
    write_json(book_path, book)
    write_json(
        recordings_path,
        {
            "schemaVersion": 1,
            "tracks": [
                {
                    "trackId": "story",
                    "file": "story.mp3",
                    "pageIds": ["page-1"],
                },
                {
                    "trackId": "other",
                    "file": "story.mp3",
                    "pageIds": ["page-1", "missing"],
                },
            ],
        },
    )

    with pytest.raises(ManifestError) as error:
        load_alignment_inputs(book_path, recordings_path)

    assert 'assigns page "page-1" to multiple tracks' in str(error.value)
    assert 'references unknown page "missing"' in str(error.value)
