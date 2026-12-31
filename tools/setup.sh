#!/usr/bin/env bash
# Installs what is missing and checks that a picture can be drawn. Safe to run again.
cd "$(dirname "$0")/.." || exit 1
PY=${PYTHON:-python3}
pipi(){ $PY -m pip install -q "$@" 2>/dev/null || $PY -m pip install -q --break-system-packages "$@" 2>/dev/null || $PY -m pip install -q --user "$@"; }
$PY -c 'import numpy,PIL,scipy,playwright' 2>/dev/null || pipi numpy pillow scipy playwright
if ! command -v ffmpeg >/dev/null; then
  if command -v apt-get >/dev/null; then (apt-get update -qq && apt-get install -y -qq ffmpeg || sudo apt-get install -y -qq ffmpeg) >/dev/null 2>&1
  elif command -v brew >/dev/null; then brew install ffmpeg
  elif command -v winget >/dev/null; then winget install -e --id Gyan.FFmpeg; fi
fi
command -v ffmpeg >/dev/null || echo "MISSING: ffmpeg. Install it from https://ffmpeg.org/download.html"
$PY tools/check.py && exit 0
echo "Installing a browser for drawing..."
$PY -m playwright install --with-deps chromium 2>/dev/null || $PY -m playwright install chromium
$PY tools/check.py && exit 0
command -v apt-get >/dev/null && { (apt-get install -y -qq chromium || sudo apt-get install -y -qq chromium) >/dev/null 2>&1; $PY tools/check.py && exit 0; }
echo "No browser could be installed. Install Google Chrome and run this again."; exit 1
