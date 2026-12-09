#!/usr/bin/env bash
# Generates the gallery's PWA icons from a Peter Rabbit illustration (peter19.png).
# Requires ImageMagick (`magick`). Run from the repo root:
#   bash scripts/make-pwa-icons.sh
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
source_image="$repo_root/apps/peter-rabbit/public/peter19.png"
out_dir="$repo_root/apps/gallery/public/icons"
background="#fffaf0"

if ! command -v magick >/dev/null 2>&1; then
  echo "ImageMagick (magick) is required." >&2
  exit 1
fi

mkdir -p "$out_dir"

# make_icon <output> <canvas size> <art height as a percentage of the canvas>
make_icon() {
  local output="$1" size="$2" percent="$3"
  local art_height=$(( size * percent / 100 ))
  magick "$source_image" \
    -filter Lanczos -resize "x${art_height}" \
    -background "$background" -gravity center -extent "${size}x${size}" \
    -alpha remove -alpha off \
    "$out_dir/$output"
}

make_icon icon-192.png 192 86
make_icon icon-512.png 512 86
# Maskable icons are cropped to a circle-ish safe zone, so keep the art smaller.
make_icon maskable-512.png 512 68
make_icon apple-touch-icon.png 180 86

echo "Wrote icons to $out_dir"
