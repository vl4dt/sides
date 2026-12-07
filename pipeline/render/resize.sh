#!/usr/bin/env bash
# Downscale freshly rendered 400×400 sprites to the shipped 240×240 size.
# NEVER trim: the sprites' canvas offsets are load-bearing (SpriteFigure
# translates the defeat pose down 10% to land it on the ground).
#
# Usage: bash resize.sh [sprite ...]   (default: all *-e-*/ *-f-* crowd sprites)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$HERE/../../src/client/assets/kenney/characters"
if [ "$#" -gt 0 ]; then
  FILES=("$@")
else
  mapfile -t FILES < <(cd "$OUT" && ls ember-e-*.png ember-f-*.png tide-e-*.png tide-f-*.png)
fi
cd "$OUT"
for f in "${FILES[@]}"; do
  magick "$f" -resize 240x240 "$f"
  echo "resized $f"
done