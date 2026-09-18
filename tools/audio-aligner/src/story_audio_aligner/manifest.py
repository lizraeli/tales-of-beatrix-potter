"""Load and validate normalized books and recording manifests."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from story_audio_aligner.models import AlignmentInputs, PageText, RecordingTrack


class ManifestError(ValueError):
    def __init__(self, issues: list[str]):
        super().__init__("Invalid alignment inputs:\n- " + "\n- ".join(issues))
        self.issues = issues


def read_json_object(path: Path) -> dict[str, Any]:
    try:
        value = json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        raise ManifestError([f"file does not exist: {path}"]) from None
    except json.JSONDecodeError as error:
        raise ManifestError([f"{path} is not valid JSON: {error}"]) from error

    if not isinstance(value, dict):
        raise ManifestError([f"{path} must contain a JSON object"])
    return value


def _non_empty_string(value: object) -> bool:
    return isinstance(value, str) and bool(value.strip())


def _validate_book(
    book: dict[str, Any],
    issues: list[str],
) -> tuple[dict[str, dict[str, Any]], set[str]]:
    if book.get("schemaVersion") != 1:
        issues.append("book.schemaVersion must be 1")

    raw_pages = book.get("pages")
    pages_by_id: dict[str, dict[str, Any]] = {}
    if not isinstance(raw_pages, list) or not raw_pages:
        issues.append("book.pages must be a non-empty array")
    else:
        for index, page in enumerate(raw_pages):
            path = f"book.pages[{index}]"
            if not isinstance(page, dict):
                issues.append(f"{path} must be an object")
                continue
            page_id = page.get("id")
            if not _non_empty_string(page_id):
                issues.append(f"{path}.id must be a non-empty string")
                continue
            if page_id in pages_by_id:
                issues.append(f'{path}.id duplicates "{page_id}"')
            pages_by_id[page_id] = page
            if not isinstance(page.get("narrationText"), str):
                issues.append(f"{path}.narrationText must be a string")

    raw_tracks = book.get("audioTracks", [])
    declared_track_ids: set[str] = set()
    if not isinstance(raw_tracks, list):
        issues.append("book.audioTracks must be an array")
    else:
        for index, track in enumerate(raw_tracks):
            path = f"book.audioTracks[{index}]"
            if not isinstance(track, dict):
                issues.append(f"{path} must be an object")
                continue
            track_id = track.get("id")
            if not _non_empty_string(track_id):
                issues.append(f"{path}.id must be a non-empty string")
                continue
            if track_id in declared_track_ids:
                issues.append(f'{path}.id duplicates "{track_id}"')
            declared_track_ids.add(track_id)

    return pages_by_id, declared_track_ids


def _validate_recordings(
    recordings: dict[str, Any],
    recordings_path: Path,
    pages_by_id: dict[str, dict[str, Any]],
    declared_track_ids: set[str],
    issues: list[str],
    check_audio_files: bool,
    audio_track_filter: str | None,
) -> list[RecordingTrack]:
    if recordings.get("schemaVersion") != 1:
        issues.append("recordings.schemaVersion must be 1")

    raw_tracks = recordings.get("tracks")
    if not isinstance(raw_tracks, list) or not raw_tracks:
        issues.append("recordings.tracks must be a non-empty array")
        return []

    tracks: list[RecordingTrack] = []
    seen_track_ids: set[str] = set()
    assigned_page_ids: set[str] = set()
    for index, track in enumerate(raw_tracks):
        path = f"recordings.tracks[{index}]"
        if not isinstance(track, dict):
            issues.append(f"{path} must be an object")
            continue

        track_id = track.get("trackId")
        audio_file = track.get("file")
        page_ids = track.get("pageIds")
        if not _non_empty_string(track_id):
            issues.append(f"{path}.trackId must be a non-empty string")
            continue
        if track_id not in declared_track_ids:
            issues.append(
                f'{path}.trackId "{track_id}" is not declared by the book'
            )
        if track_id in seen_track_ids:
            issues.append(f'{path}.trackId duplicates "{track_id}"')
        seen_track_ids.add(track_id)

        if not _non_empty_string(audio_file):
            issues.append(f"{path}.file must be a non-empty string")
            continue
        audio_path = (recordings_path.parent / audio_file).resolve()
        should_check_file = (
            check_audio_files
            and (audio_track_filter is None or track_id == audio_track_filter)
        )
        if should_check_file and not audio_path.is_file():
            issues.append(f"{path}.file does not exist: {audio_path}")

        if not isinstance(page_ids, list) or not page_ids:
            issues.append(f"{path}.pageIds must be a non-empty array")
            continue

        valid_page_ids: list[str] = []
        local_page_ids: set[str] = set()
        for page_index, page_id in enumerate(page_ids):
            page_path = f"{path}.pageIds[{page_index}]"
            if not _non_empty_string(page_id):
                issues.append(f"{page_path} must be a non-empty string")
                continue
            if page_id not in pages_by_id:
                issues.append(f'{page_path} references unknown page "{page_id}"')
                continue
            if page_id in local_page_ids:
                issues.append(f'{page_path} duplicates "{page_id}"')
                continue
            if page_id in assigned_page_ids:
                issues.append(
                    f'{page_path} assigns page "{page_id}" to multiple tracks'
                )
                continue
            narration_text = pages_by_id[page_id].get("narrationText")
            if not isinstance(narration_text, str) or not narration_text.strip():
                issues.append(f'{page_path} references page "{page_id}" with no narration')
                continue
            local_page_ids.add(page_id)
            assigned_page_ids.add(page_id)
            valid_page_ids.append(page_id)

        tracks.append(
            RecordingTrack(
                track_id=track_id,
                audio_path=audio_path,
                page_ids=valid_page_ids,
            )
        )

    return tracks


def load_alignment_inputs(
    book_path: Path,
    recordings_path: Path,
    *,
    check_audio_files: bool = True,
    track_id: str | None = None,
) -> AlignmentInputs:
    book = read_json_object(book_path)
    recordings = read_json_object(recordings_path)
    issues: list[str] = []
    pages_by_id, declared_track_ids = _validate_book(book, issues)
    tracks = _validate_recordings(
        recordings,
        recordings_path,
        pages_by_id,
        declared_track_ids,
        issues,
        check_audio_files,
        track_id,
    )

    if issues:
        raise ManifestError(issues)
    return AlignmentInputs(book=book, tracks=tracks)


def pages_for_track(
    book: dict[str, object],
    track: RecordingTrack,
) -> list[PageText]:
    raw_pages = book["pages"]
    assert isinstance(raw_pages, list)
    pages_by_id = {
        page["id"]: page
        for page in raw_pages
        if isinstance(page, dict) and isinstance(page.get("id"), str)
    }
    return [
        PageText(
            page_id=page_id,
            narration_text=str(pages_by_id[page_id]["narrationText"]),
        )
        for page_id in track.page_ids
    ]
