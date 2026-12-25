#!/usr/bin/env bash
# System packages for story import, plate conversion, and audio alignment.
set -euo pipefail

export DEBIAN_FRONTEND=noninteractive

sudo apt-get update
sudo apt-get install -y --no-install-recommends \
  build-essential \
  curl \
  ffmpeg \
  imagemagick \
  python3.12 \
  python3.12-dev \
  python3.12-venv \
  python3-pip \
  unzip

# Ubuntu 24.04 ships ImageMagick 6, which provides `convert` but not `magick`.
# The story image script requires `magick` on PATH.
if ! command -v magick >/dev/null 2>&1; then
  sudo tee /usr/local/bin/magick >/dev/null <<'EOF'
#!/bin/sh
exec convert "$@"
EOF
  sudo chmod +x /usr/local/bin/magick
fi

command -v ffmpeg >/dev/null
command -v magick >/dev/null
command -v python3.12 >/dev/null
command -v unzip >/dev/null
ffmpeg -version >/dev/null
magick -version >/dev/null || convert -version >/dev/null
python3.12 --version
python3.12 -c "import sysconfig; print(sysconfig.get_path('include'))"
test -f "$(python3.12 -c "import sysconfig; print(sysconfig.get_path('include'))")/Python.h"
