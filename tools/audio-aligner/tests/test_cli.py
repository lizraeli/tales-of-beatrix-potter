import json

from story_audio_aligner.cli import main


def test_cli_prints_help(capsys):
    assert main([]) == 0
    assert "Prepare narration timing data" in capsys.readouterr().out


def test_validate_command_checks_manifests_without_loading_model(tmp_path, capsys):
    audio_path = tmp_path / "story.mp3"
    audio_path.touch()
    book_path = tmp_path / "book.source.json"
    recordings_path = tmp_path / "recordings.json"
    book_path.write_text(
        json.dumps(
            {
                "schemaVersion": 1,
                "id": "book",
                "title": "Book",
                "audioTracks": [{"id": "story", "src": "./story.mp3"}],
                "pages": [{"id": "page-1", "narrationText": "Hello"}],
            }
        )
    )
    recordings_path.write_text(
        json.dumps(
            {
                "schemaVersion": 1,
                "tracks": [
                    {
                        "trackId": "story",
                        "file": "story.mp3",
                        "pageIds": ["page-1"],
                    }
                ],
            }
        )
    )

    assert (
        main(
            [
                "validate",
                "--book",
                str(book_path),
                "--recordings",
                str(recordings_path),
            ]
        )
        == 0
    )
    assert 'Validated "Book"' in capsys.readouterr().out
