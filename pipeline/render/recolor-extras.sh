#!/usr/bin/env bash
# Provenance for the ad-hoc ImageMagick recolors that fed render-crowd.py.
# These were originally inline shell commands recovered from session history;
# the derived PNGs are already committed under ../assets-anim-chars, so this
# script exists for reproducibility, not as a required step.
#
# Usage: cd to this directory, then: bash recolor-extras.sh
# Requires: ImageMagick 7 (magick). Inputs are the untouched Kenney base skins.
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKINS_P="$HERE/../assets-anim-chars/protagonists/Skins"
SKINS_S="$HERE/../assets-anim-chars/survivors/Skins"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# --- adventurer-teal.png: intermediate for recolor-final.py's adventurer-camp.
# Green shirt family (hue 0.14–0.33, any saturation) rotated toward teal.
cd "$SKINS_P"
magick adventurer.png -colorspace HSL -channel R -separate +channel hue.png
magick adventurer.png -colorspace HSL -channel G -separate +channel sat.png
magick hue.png -fx "(r>=0.14 && r<=0.33) ? 1 : 0" mask-h.png
magick sat.png -threshold 10% mask-s.png
magick mask-h.png mask-s.png -compose Multiply -composite -blur 0x0.4 -level 20%,80% mask-green.png
magick adventurer.png -modulate 100,195,152 shifted.png
magick adventurer.png shifted.png mask-green.png -composite adventurer-teal.png
rm -f hue.png sat.png mask-h.png mask-s.png mask-green.png shifted.png

# --- survivorMaleB-ember.png (ember-c): pale-blue shirt -> ember amber.
cd "$SKINS_S"
magick survivorMaleB.png -colorspace HSL -channel R -separate +channel "$TMP/mb-hue.png"
magick survivorMaleB.png -colorspace HSL -channel G -separate +channel "$TMP/mb-sat.png"
magick "$TMP/mb-hue.png" -fx "(r>=0.44 && r<=0.78) ? 1 : 0" "$TMP/mb-maskh.png"
magick "$TMP/mb-sat.png" -threshold 8% "$TMP/mb-masks.png"
magick "$TMP/mb-maskh.png" "$TMP/mb-masks.png" -compose Multiply -composite -blur 0x0.4 -level 20%,80% "$TMP/mb-mask.png"
magick survivorMaleB.png -modulate 100,550,0 "$TMP/mb-shift2.png"
magick survivorMaleB.png "$TMP/mb-shift2.png" "$TMP/mb-mask.png" -composite survivorMaleB-ember.png

# --- skater-tidee.png (tide-e): red jacket -> cyan-blue.
cd "$SKINS_P"
magick skater-masculine.png -colorspace HSL -channel R -separate +channel "$TMP/sm-hue.png"
magick skater-masculine.png -colorspace HSL -channel G -separate +channel "$TMP/sm-sat.png"
magick "$TMP/sm-hue.png" -fx "(r>=0.94 || r<=0.05) ? 1 : 0" "$TMP/sm-maskh.png"
magick "$TMP/sm-sat.png" -threshold 30% "$TMP/sm-masks.png"
magick "$TMP/sm-maskh.png" "$TMP/sm-masks.png" -compose Multiply -composite -blur 0x0.4 -level 20%,80% "$TMP/sm-mask.png"
magick skater-masculine.png -modulate 100,115,214 "$TMP/sm-shift.png"
magick skater-masculine.png "$TMP/sm-shift.png" "$TMP/sm-mask.png" -composite skater-tidee.png

# --- survivorFemaleA-tide.png (tide-f): dark-red hair/jacket -> navy.
cd "$SKINS_S"
magick survivorFemaleA.png -colorspace HSL -channel R -separate +channel "$TMP/sf-hue.png"
magick survivorFemaleA.png -colorspace HSL -channel G -separate +channel "$TMP/sf-sat.png"
magick "$TMP/sf-hue.png" -fx "(r>=0.97 || r<=0.04) ? 1 : 0" "$TMP/sf-maskh.png"
magick "$TMP/sf-sat.png" -threshold 40% "$TMP/sf-masks.png"
magick "$TMP/sf-maskh.png" "$TMP/sf-masks.png" -compose Multiply -composite -blur 0x0.4 -level 20%,80% "$TMP/sf-mask.png"
magick survivorFemaleA.png -modulate 100,90,222 "$TMP/sf-shift.png"
magick survivorFemaleA.png "$TMP/sf-shift.png" "$TMP/sf-mask.png" -composite survivorFemaleA-tide.png

# --- cyborg-ember.png (ember-f): steel-blue armor (low-sat hue 0.52–0.62) -> bronze.
# Rendered with an extra multiply tint (1.0, 0.55, 0.18) in render-crowd.py.
cd "$SKINS_P"
magick cyborg-feminine.png -colorspace HSL -channel R -separate +channel "$TMP/cy-hue.png"
magick cyborg-feminine.png -colorspace HSL -channel G -separate +channel "$TMP/cy-sat.png"
magick "$TMP/cy-hue.png" -fx "(r>=0.52 && r<=0.62) ? 1 : 0" "$TMP/cy-maskh.png"
magick "$TMP/cy-sat.png" -fx "(r>0.06 && r<0.40) ? 1 : 0" "$TMP/cy-masks.png"
magick "$TMP/cy-maskh.png" "$TMP/cy-masks.png" -compose Multiply -composite -blur 0x0.4 -level 20%,80% "$TMP/cy-mask.png"
magick cyborg-feminine.png -modulate 100,150,32 "$TMP/cy-shift.png"
magick cyborg-feminine.png "$TMP/cy-shift.png" "$TMP/cy-mask.png" -composite cyborg-ember.png

echo "recolor-extras: all derived skins rewritten"