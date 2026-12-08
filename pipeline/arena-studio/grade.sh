#!/usr/bin/env bash
# Regenerates src/client/assets/arena/arena-daylight.webp from the
# ComfyUI-polished source render. See PROVENANCE.md for the full chain.
set -euo pipefail
cd "$(dirname "$0")"

SRC=source-ref-seed222222.png
OUT=../../src/client/assets/arena/arena-daylight.webp

# Daylight grade: the source is a sunset; a straight brightness/saturation
# lift turns it into a warm mid-afternoon — sun stays a real sun, the flat
# cartoon colors stay saturated. (Earlier night-grade and blue-screen
# variants were rejected: the night wash fought the art, the screen blends
# blew it out.)
magick "$SRC" \
  -modulate 118,108,100 \
  -resize 1600x \
  -quality 82 -define webp:method=6 \
  "$OUT"

identify "$OUT"