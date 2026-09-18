"""Data objects shared by the alignment pipeline."""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class ContentToken:
    text: str
    char_start: int
    char_end: int


@dataclass(frozen=True)
class PageText:
    page_id: str
    narration_text: str


@dataclass
class WordTiming:
    char_start: int
    char_end: int
    start_ms: int
    end_ms: int

    def to_manifest(self) -> dict[str, int]:
        return {
            "charStart": self.char_start,
            "charEnd": self.char_end,
            "startMs": self.start_ms,
            "endMs": self.end_ms,
        }


@dataclass
class PageTiming:
    page_id: str
    track_id: str
    start_ms: int
    end_ms: int
    confidence: float
    word_timings: list[WordTiming]

    def to_manifest(self, confidence_threshold: float) -> dict[str, object]:
        return {
            "trackId": self.track_id,
            "startMs": self.start_ms,
            "endMs": self.end_ms,
            "confidence": round(self.confidence, 4),
            "status": (
                "aligned"
                if self.confidence >= confidence_threshold
                else "lowConfidence"
            ),
            "wordTimings": [timing.to_manifest() for timing in self.word_timings],
        }


@dataclass(frozen=True)
class AlignmentResult:
    word_timings: list[WordTiming]
    duration_ms: int


@dataclass(frozen=True)
class RecordingTrack:
    track_id: str
    audio_path: Path
    page_ids: list[str]


@dataclass(frozen=True)
class AlignmentInputs:
    book: dict[str, object]
    tracks: list[RecordingTrack]


@dataclass(frozen=True)
class TrackReport:
    track_id: str
    aligned_pages: int
    requested_pages: int
    low_confidence_pages: int
    duration_ms: int


@dataclass(frozen=True)
class PreparedBook:
    manifest: dict[str, object]
    reports: list[TrackReport]
