#!/usr/bin/env bash
# Regenerates src/client/assets/arena/aftermath-night.webp from the
# ComfyUI-polished source render. See PROVENANCE.md for the full chain.
set -euo pipefail
cd "$(dirname "$0")"

SRC=source-ref-seed222222.png
OUT=../../src/client/assets/arena/aftermath-night.webp

# Night grade: multiply the image with an indigo gradient (deep indigo at the
# top → near-black at the bottom), then a small brightness/saturation lift so
# the sand and brazier flames stay readable. The setting sun becomes a pale
# orb in the indigo sky that reads as a moon.
magick "$SRC" \
  \( -size 2048x1152 gradient:'#3A2E6E-#120E2E' \) \
  -compose multiply -composite \
  -modulate 107,106,100 \
  -resize 1600x \
  -quality 92 -define webp:method=6 \
  "$OUT"

identify "$OUT"