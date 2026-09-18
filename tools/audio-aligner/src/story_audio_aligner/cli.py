"""Command-line entry point for the offline audio aligner."""

from __future__ import annotations

import argparse
import sys
from collections.abc import Sequence
from pathlib import Path

from story_audio_aligner import __version__
from story_audio_aligner.ctc import AlignmentDependencyError
from story_audio_aligner.manifest import (
    ManifestError,
    load_alignment_inputs,
    read_json_object,
)
from story_audio_aligner.pipeline import prepare_book, write_prepared_book


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="story-align",
        description="Prepare narration timing data for Story Engine books.",
    )
    parser.add_argument(
        "--version",
        action="version",
        version=f"%(prog)s {__version__}",
    )

    subparsers = parser.add_subparsers(dest="command")
    validate_parser = subparsers.add_parser(
        "validate",
        help="Validate a source book and recording manifest.",
    )
    _add_input_arguments(validate_parser)

    align_parser = subparsers.add_parser(
        "align",
        help="Align recordings and emit a prepared book manifest.",
    )
    _add_input_arguments(align_parser)
    align_parser.add_argument("--out", type=Path, required=True)
    align_parser.add_argument("--track", help="Align only one declared track ID.")
    align_parser.add_argument("--force", action="store_true")
    align_parser.add_argument("--device", default="cpu")
    align_parser.add_argument(
        "--confidence-threshold",
        type=float,
        default=0.6,
    )
    return parser


def _add_input_arguments(parser: argparse.ArgumentParser) -> None:
    parser.add_argument("--book", type=Path, required=True)
    parser.add_argument("--recordings", type=Path, required=True)


def main(argv: Sequence[str] | None = None) -> int:
    parser = build_parser()
    arguments = list(argv) if argv is not None else None
    if arguments == []:
        parser.print_help()
        return 0

    args = parser.parse_args(arguments)
    if args.command is None:
        parser.print_help()
        return 0

    try:
        if args.command == "validate":
            inputs = load_alignment_inputs(args.book, args.recordings)
            print(
                f'Validated "{inputs.book.get("title", inputs.book.get("id"))}" '
                f"with {len(inputs.tracks)} recording track(s)."
            )
            return 0

        if not 0 <= args.confidence_threshold <= 1:
            raise ValueError("--confidence-threshold must be between 0 and 1")

        inputs = load_alignment_inputs(
            args.book,
            args.recordings,
            track_id=args.track,
        )
        base_manifest = (
            read_json_object(args.out)
            if args.track is not None and args.force and args.out.exists()
            else None
        )
        prepared = prepare_book(
            inputs,
            track_id=args.track,
            device=args.device,
            confidence_threshold=args.confidence_threshold,
            base_manifest=base_manifest,
        )
        write_prepared_book(prepared, args.out, force=args.force)

        for report in prepared.reports:
            print(
                f"{report.track_id}: aligned "
                f"{report.aligned_pages}/{report.requested_pages} pages "
                f"({report.low_confidence_pages} low confidence)"
            )
        print(f"Wrote prepared book to {args.out}")
        return 0
    except (
        AlignmentDependencyError,
        FileExistsError,
        ManifestError,
        OSError,
        ValueError,
    ) as error:
        print(error, file=sys.stderr)
        return 1
