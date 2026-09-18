"""Orchestrate track alignment and static prepared-book output."""

from __future__ import annotations

import json
from collections.abc import Callable
from copy import deepcopy
from pathlib import Path
from typing import Any

from story_audio_aligner.ctc import align_track, load_english_model
from story_audio_aligner.manifest import pages_for_track
from story_audio_aligner.models import (
    AlignmentInputs,
    AlignmentResult,
    PreparedBook,
    TrackReport,
)
from story_audio_aligner.timings import (
    DEFAULT_CONFIDENCE_THRESHOLD,
    join_page_texts,
    map_words_to_pages,
    postprocess_page_boundaries,
)

ModelLoader = Callable[[str], tuple[Any, Any]]
TrackAligner = Callable[[Any, Any, Path, str], AlignmentResult]


def prepare_book(
    inputs: AlignmentInputs,
    *,
    track_id: str | None = None,
    device: str = "cpu",
    confidence_threshold: float = DEFAULT_CONFIDENCE_THRESHOLD,
    model_loader: ModelLoader = load_english_model,
    track_aligner: TrackAligner = align_track,
    base_manifest: dict[str, object] | None = None,
) -> PreparedBook:
    """Align selected recordings and attach page audio to a copied manifest."""
    selected_tracks = [
        track
        for track in inputs.tracks
        if track_id is None or track.track_id == track_id
    ]
    if track_id is not None and not selected_tracks:
        raise ValueError(f'Recording manifest has no track "{track_id}"')

    prepared = deepcopy(base_manifest if base_manifest is not None else inputs.book)
    if prepared.get("id") != inputs.book.get("id"):
        raise ValueError("Existing output belongs to a different book")

    raw_pages = prepared.get("pages")
    source_pages = inputs.book.get("pages")
    if not isinstance(raw_pages, list) or not isinstance(source_pages, list):
        raise ValueError("Existing output does not contain a valid page list")
    prepared_page_ids = [
        page.get("id") for page in raw_pages if isinstance(page, dict)
    ]
    source_page_ids = [
        page.get("id") for page in source_pages if isinstance(page, dict)
    ]
    if prepared_page_ids != source_page_ids:
        raise ValueError("Existing output pages do not match the source book")

    pages_by_id = {
        page["id"]: page
        for page in raw_pages
        if isinstance(page, dict) and isinstance(page.get("id"), str)
    }

    model, tokenizer = model_loader(device)
    reports: list[TrackReport] = []

    for track in selected_tracks:
        pages = pages_for_track(inputs.book, track)
        result = track_aligner(
            model,
            tokenizer,
            track.audio_path,
            join_page_texts(pages),
        )
        if result.duration_ms <= 0:
            raise ValueError(f'Track "{track.track_id}" has no audio duration')

        page_timings = map_words_to_pages(
            track.track_id,
            result.word_timings,
            pages,
        )
        postprocess_page_boundaries(page_timings, result.duration_ms)

        aligned_count = 0
        low_confidence_count = 0
        for page, timing in zip(pages, page_timings, strict=True):
            output_page = pages_by_id[page.page_id]
            output_page.pop("audio", None)
            if timing is None:
                continue
            output_page["audio"] = timing.to_manifest(confidence_threshold)
            aligned_count += 1
            if timing.confidence < confidence_threshold:
                low_confidence_count += 1

        reports.append(
            TrackReport(
                track_id=track.track_id,
                aligned_pages=aligned_count,
                requested_pages=len(pages),
                low_confidence_pages=low_confidence_count,
                duration_ms=result.duration_ms,
            )
        )

    return PreparedBook(manifest=prepared, reports=reports)


def write_prepared_book(
    prepared: PreparedBook,
    output_path: Path,
    *,
    force: bool = False,
) -> None:
    if output_path.exists() and not force:
        raise FileExistsError(
            f"Output already exists: {output_path}. Pass --force to replace it."
        )
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(
        json.dumps(prepared.manifest, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
