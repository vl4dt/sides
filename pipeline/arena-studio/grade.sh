#!/usr/bin/env bash
# Regenerates src/client/assets/arena/arena-daylight.webp from the shipped
# source image. See PROVENANCE.md for the full chain.
set -euo pipefail
cd "$(dirname "$0")"

SRC=source-t2i-seed707707.png
OUT=../../src/client/assets/arena/arena-daylight.webp

# Daylight grade: a light brightness/saturation lift over the source's golden
# hour — the flat cartoon colors stay saturated, the sun stays a real sun.
# (Earlier night-grade and blue-screen variants were rejected: the night wash
# fought the art, the screen blends blew it out.)
magick "$SRC" \
  -modulate 110,106,100 \
  -resize 1600x \
  -quality 82 -define webp:method=6 \
  "$OUT"

identify "$OUT"