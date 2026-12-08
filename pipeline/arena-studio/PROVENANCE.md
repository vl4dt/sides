# Arena stage — provenance

The aftermath scene's backdrop (`src/client/assets/arena/aftermath-night.webp`)
is the one backdrop in the app that involves a generative pass. Full chain,
in order:

1. **Stage design (original work).** The desert arena — mesas, gate, pillars,
   braziers, octagonal fight floor — was designed and built as a 3D scene in
   Blender (Kenney-style flat shapes, Mortal-Kombat-style frontal stage
   perspective) and rendered headlessly.
   → `source-blender-render.png` (plain render, no AI involvement).
2. **AI polish pass (disclosed).** The render was passed through ComfyUI
   (MiniMax H3, reference mode, seed 222222) as an img2img *finish* polish —
   geometry and composition come from step 1, the model only restyles surface
   detail.
   → `source-ref-seed222222.png`.
3. **Night grade (this repo).** The polished image is graded toward the
   game's indigo night with a deterministic ImageMagick recipe —
   → `grade.sh` (run it to regenerate the shipped asset).
   → `src/client/assets/arena/aftermath-night.webp` (1600×900, ~32 KB).

The grade is a multiply-composited indigo gradient (night sky at the top,
near-black at the bottom) plus a small brightness/saturation lift. The
original sunset disc ends up as a pale orb high in the indigo sky that reads
as a moon.

## Why this is allowed / how it's disclosed

The submission write-up states plainly that all character and scenery art is
procedural (single base mesh + Freestyle ink + Kenney CC0), and that the
aftermath arena backdrop is a Blender stage finished with an img2img polish
pass — source render, polished image, and the grade recipe all live here so
anyone can verify the chain.

## Regenerating the shipped asset

```sh
./grade.sh   # requires ImageMagick 7 (`magick`)
```