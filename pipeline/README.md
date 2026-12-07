# SIDES sprite pipeline

Everything needed to rebuild or extend the Toy Arena cast sprites — kept in
the repo so a fresh machine (or a reboot) never means re-deriving anything.
All source assets are **Kenney, CC0 1.0** (license files ship inside
`assets-anim-chars/*/License.txt`; credit Kenney in any public write-up).

## Layout

```
pipeline/
  assets-anim-chars/        # Kenney source packs (CC0), trimmed to what we use
    protagonists/           #   models + animation GLBs + base skins (+ derived ones)
    survivors/              #   skins only — UVs match the protagonists mesh
  render/
    final-render-final.py   # renders the champion/roster cast (9 poses for
                            #   champions, 6 for citizens) — ALL characters
    render-crowd.py         # renders the crowd citizens (*-e/*-f) with
                            #   per-character camera azimuths (18/30/35/40°)
    render-props.py         # desert scenery (saguaro cacti, boulders, dry
                            #   brush) — same ink/light rig, primitive-built
    recolor-final.py        # HSV hue-family skin recolors (numpy + Pillow)
    recolor-extras.sh       # provenance for the 5 ad-hoc magick recolors
    resize.sh               # 400px render -> 240×240 ship size (NEVER trim)
```

## Prerequisites

- `blender` ≥ 4.x headless with EEVEE + Freestyle (developed on 5.0.1)
- ImageMagick 7 (`magick`)
- `python3` with `numpy` and `Pillow` (recolor only; the render scripts run
  *inside* Blender: `blender -b -P script.py`)

## Rebuilding / extending

1. **Skins** (only when adding or changing a character): edit the `CAST` map
   at the top of `render-crowd.py` / `final-render-final.py`. A character is
   `(mesh, skin PNG, optional multiply tint)`. One base mesh
   (`character-large.glb`) for the whole cast — identity comes from painted
   skins, never body type (mixed meshes made heads read as mismatched sizes).
   For a recolor, copy the hue-mask recipe pattern from `recolor-extras.sh`:
   isolate the hue family in HSL space, build a mask, composite a `-modulate`
   rotation through it.
2. **Render**: `blender -b -P render/render-crowd.py` (or
   `final-render-final.py`). Writes 400×400 PNGs straight into
   `src/client/assets/kenney/characters/`.
3. **Ship size**: `bash render/resize.sh` → 240×240. **Never `-trim`**: the
   canvas offsets are load-bearing (the defeat pose is translated down 10%
   in `SpriteFigure` to land on the ground).
4. **Wire it up**: add the character to `SpriteChar` + `CAMP_ROSTER` in
   `src/client/components/scene/cast.ts` and an import block + `SPRITES`
   entry in `SpriteFigure.tsx` (poses are `Partial`, so 6-pose citizens are
   fine). Then gates: `tsc --build`, `npm run lint`, `npm run test:unit`.

## Render conventions (the parts that bit — see also docs/ART-SPEC-sides.md §3.5)

- Engine `BLENDER_EEVEE` (not `..._NEXT` on 5.0); Freestyle silhouette+border,
  thickness 3.0 absolute, ink `(0.02, 0.015, 0.055)`.
- GLB "skin" materials import untextured — wire the PNG into the Principled
  BSDF with a TexImage node, `Closest` interpolation.
- Anim GLBs share the model's skeleton: bind the imported action to the
  model's armature, set `action_slot`, skip zero-length "Targeting Pose"
  actions, and **delete every object the anim import creates**.
- Ortho camera, 6° elevation, ¾ azimuth (25° for the main cast; crowd
  citizens vary 18–40° so back rows never repeat a viewpoint).
- Sprites render facing **screen-left**; `facing={1}` mirrors for the
  scene's left half.
- Verify a rebuild against committed art: point `OUT` at a scratch dir,
  render one character, then
  `magick compare -metric RMSE new-idle.png shipped-idle.png null:` —
  expect `0 (0)` for a byte-faithful pipeline.

## Source asset provenance

Kenney "Animated Characters: Protagonists" + "Animated Characters:
Survivors". If `assets-anim-chars/` is ever lost, re-download from
kenney.nl: the product page embeds a `data-download-id`; fetch
`https://kenney.nl/download-link/<id>` with a browser UA **and** the page as
referer, then curl the returned signed URL (it expires). Unpack the GLB
folders + Skins only (~13MB total) into `assets-anim-chars/`.