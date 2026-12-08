# Arena stage — provenance

The duel and aftermath backdrops (`src/client/assets/arena/arena-daylight.webp`)
are the one backdrop in the app that is not rendered from scene files. Full
chain, in order:

1. **Stage design (original work).** Our coding agent designed and built the
   desert arena — mesas, gate, pillars, braziers, octagonal fight floor — as a
   3D scene in Blender (Kenney-style flat shapes, Mortal-Kombat-style frontal
   stage perspective) and rendered it headlessly.
   → `source-blender-render.png` (plain render, no AI involvement).
2. **MiniMax-generated backdrop (disclosed).** Candidate backdrops were
   generated with MiniMax H3 from prompts describing that stage design. The
   shipped image is the `arena_t2i_seed707707.png` candidate: a text-to-image
   generation (seed 707707) chosen for its open fight floor — every character
   placement lands on sand at every crop.
   → `source-t2i-seed707707.png`.
   An earlier reference-mode candidate of the Blender render
   (`source-ref-seed222222.png`) is kept for the record; it was superseded
   because its cluttered foreground left figures floating.
3. **Daylight grade (this repo).** A deterministic ImageMagick
   brightness/saturation lift — → `grade.sh` (run it to regenerate the
   shipped asset).
   → `src/client/assets/arena/arena-daylight.webp` (1600×900, ~40 KB).

## Why this is allowed / how it's disclosed

The submission write-up states plainly that all character and UI art is
procedural (single base mesh + Freestyle ink + Kenney CC0), and that the
arena backdrop is an AI-generated image derived from our Blender stage
design — source image, grade recipe, and the origin render all live here so
anyone can verify the chain.

## Regenerating the shipped asset

```sh
./grade.sh   # requires ImageMagick 7 (`magick`)
```