"""Thin, lazily imported adapter around ctc-forced-aligner."""

from __future__ import annotations

from pathlib import Path
from typing import Any

from story_audio_aligner.models import AlignmentResult, WordTiming
from story_audio_aligner.timings import fix_preamble_outliers
from story_audio_aligner.tokenize import alignable_tokens

SAMPLING_FREQUENCY = 16_000


class AlignmentDependencyError(RuntimeError):
    pass


def _dependencies() -> tuple[Any, ...]:
    try:
        import torch
        from ctc_forced_aligner import (
            generate_emissions,
            get_alignments,
            get_spans,
            load_alignment_model,
            load_audio,
            postprocess_results,
            preprocess_text,
        )
    except ImportError as error:
        raise AlignmentDependencyError(
            "Alignment dependencies are not installed. Run "
            "`pip install -e 'tools/audio-aligner[alignment]'` from the "
            "repository root."
        ) from error

    return (
        torch,
        generate_emissions,
        get_alignments,
        get_spans,
        load_alignment_model,
        load_audio,
        postprocess_results,
        preprocess_text,
    )


def load_english_model(device: str = "cpu") -> tuple[Any, Any]:
    """Load the pinned English-compatible CTC model once for a CLI run."""
    dependencies = _dependencies()
    torch = dependencies[0]
    load_alignment_model = dependencies[4]
    return load_alignment_model(device=device, dtype=torch.float32)


def align_track(
    model: Any,
    tokenizer: Any,
    audio_path: Path,
    narration_text: str,
) -> AlignmentResult:
    """Align one audio track to its concatenated canonical page text."""
    (
        _,
        generate_emissions,
        get_alignments,
        get_spans,
        _,
        load_audio,
        postprocess_results,
        preprocess_text,
    ) = _dependencies()

    source_tokens = alignable_tokens(narration_text)
    if not source_tokens:
        return AlignmentResult(word_timings=[], duration_ms=0)

    clean_text = " ".join(cleaned for _, cleaned in source_tokens)
    tokens_starred, text_starred = preprocess_text(
        clean_text,
        romanize=True,
        language="eng",
    )
    audio_waveform = load_audio(str(audio_path), model.dtype, model.device)
    duration_ms = int(audio_waveform.size(0) / SAMPLING_FREQUENCY * 1_000)
    emissions, stride = generate_emissions(model, audio_waveform, batch_size=4)
    segments, scores, blank_token = get_alignments(
        emissions=emissions,
        tokens=tokens_starred,
        tokenizer=tokenizer,
    )
    spans = get_spans(
        tokens=tokens_starred,
        segments=segments,
        blank=blank_token,
    )
    timestamps = postprocess_results(text_starred, spans, stride, scores)

    word_timings: list[WordTiming] = []
    for (token_and_word, timestamp) in zip(source_tokens, timestamps, strict=False):
        token, _ = token_and_word
        word_timings.append(
            WordTiming(
                char_start=token.char_start,
                char_end=token.char_end,
                start_ms=int(timestamp["start"] * 1_000),
                end_ms=int(timestamp["end"] * 1_000),
            )
        )

    fix_preamble_outliers(word_timings)
    return AlignmentResult(
        word_timings=word_timings,
        duration_ms=duration_ms,
    )
