#!/usr/bin/env bash
# Idempotent repo bootstrap for Cloud Agent Builds.
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$repo_root"

node -e '
  const [major, minor] = process.versions.node.split(".").map(Number);
  if (major < 22 || (major === 22 && minor < 12)) {
    console.error(`Node.js 22.12+ is required, found ${process.versions.node}`);
    process.exit(1);
  }
'

npm ci

aligner_dir="$repo_root/tools/audio-aligner"
venv_python="$aligner_dir/.venv/bin/python"

if [[ ! -x "$venv_python" ]]; then
  python3.12 -m venv "$aligner_dir/.venv"
fi

"$venv_python" -m pip install --upgrade pip
"$venv_python" -m pip install -e "$aligner_dir/[dev,alignment]"

# Cache the CTC model on disk so the first story alignment does not download it.
"$venv_python" - <<'PY'
from ctc_forced_aligner import load_alignment_model

load_alignment_model(device="cpu")
print("Cached alignment model MahmoudAshraf/mms-300m-1130-forced-aligner")
PY

command -v ffmpeg >/dev/null
command -v magick >/dev/null
test -x "$venv_python"
