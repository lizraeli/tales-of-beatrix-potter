#!/usr/bin/env bash
# Prepare per-run files that depend on secrets injected at agent start.
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$repo_root"

# generate-glossary loads GEMINI_API_KEY from .env, which is gitignored.
if [[ -n "${GEMINI_API_KEY:-}" ]]; then
  if [[ ! -f .env ]]; then
    printf 'GEMINI_API_KEY=%s\n' "$GEMINI_API_KEY" > .env
  elif ! grep -q '^GEMINI_API_KEY=' .env; then
    printf '\nGEMINI_API_KEY=%s\n' "$GEMINI_API_KEY" >> .env
  fi
fi
