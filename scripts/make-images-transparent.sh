#!/usr/bin/env bash
set -euo pipefail

# Flood-fill near-white paper from each corner so Beatrix Potter plates sit on
# the story background. Writes PNG next to each JPEG/GIF. Existing PNGs are
# left alone.
#
# Usage: make-images-transparent.sh <input_dir> [--keep-originals]

if [[ $# -lt 1 || $1 == -* ]]; then
  echo "Usage: $0 <input_dir> [--keep-originals]" >&2
  exit 1
fi

INPUT_DIR="$1"
shift
KEEP_ORIGINALS=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    --keep-originals)
      KEEP_ORIGINALS=1
      ;;
    *)
      echo "Unknown option: $1" >&2
      echo "Usage: $0 <input_dir> [--keep-originals]" >&2
      exit 1
      ;;
  esac
  shift
done

if [[ ! -d "$INPUT_DIR" ]]; then
  echo "Not a directory: $INPUT_DIR" >&2
  exit 1
fi

shopt -s nullglob
images=(
  "$INPUT_DIR"/*.jpg
  "$INPUT_DIR"/*.jpeg
  "$INPUT_DIR"/*.gif
  "$INPUT_DIR"/*.JPG
  "$INPUT_DIR"/*.JPEG
  "$INPUT_DIR"/*.GIF
)

if [[ ${#images[@]} -eq 0 ]]; then
  echo "No JPEG or GIF images in $INPUT_DIR"
  exit 0
fi

if ! command -v magick >/dev/null 2>&1; then
  echo "ImageMagick \`magick\` is required on PATH." >&2
  exit 1
fi

converted=0
for img in "${images[@]}"; do
  base="$(basename "$img")"
  out="$INPUT_DIR/${base%.*}.png"
  magick "$img" \
    -alpha set \
    -bordercolor white -border 1 \
    -fuzz 1% -fill none \
    -draw "color 0,0 floodfill" \
    -draw "color %[fx:w-1],0 floodfill" \
    -draw "color 0,%[fx:h-1] floodfill" \
    -draw "color %[fx:w-1],%[fx:h-1] floodfill" \
    -shave 1x1 \
    "$out"
  echo "Converted $img -> $out"
  converted=$((converted + 1))
  if [[ $KEEP_ORIGINALS -eq 0 ]]; then
    rm "$img"
  fi
done

echo "Converted $converted image(s)."
