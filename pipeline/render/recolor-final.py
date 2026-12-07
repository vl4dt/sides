# Camp-cohesive recolors for the SIDES cast (flat-color Kenney atlases).
# Each rule remaps one hue family so every character reads as its camp:
# ember = warm, tide = cool. Output names are new files; originals untouched.
import numpy as np
from PIL import Image

import os
SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets-anim-chars')


def rgba(path):
    return np.array(Image.open(path).convert('RGBA')).astype(np.float32) / 255.0


def save(arr, path):
    Image.fromarray((np.clip(arr, 0, 1) * 255).astype(np.uint8), 'RGBA').save(path)


def to_hsv(rgb):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    mx = np.max(rgb[..., :3], axis=-1)
    mn = np.min(rgb[..., :3], axis=-1)
    diff = mx - mn
    h = np.zeros_like(mx)
    nz = diff > 1e-6
    rm = np.where(nz, (mx - r) / np.where(nz, diff, 1), 0)
    gm = np.where(nz, (mx - g) / np.where(nz, diff, 1), 0)
    bm = np.where(nz, (mx - b) / np.where(nz, diff, 1), 0)
    h = np.where(mx == r, bm - gm, h)
    h = np.where(mx == g, 2.0 + rm - bm, h)
    h = np.where(mx == b, 4.0 + gm - rm, h)
    h = (h / 6.0) % 1.0
    h = np.where(nz, h, 0.0)
    s = np.where(mx > 1e-6, diff / np.where(mx > 1e-6, mx, 1), 0)
    return h, s, mx


def from_hsv(h, s, v, rgb):
    i = np.floor(h * 6.0)
    f = h * 6.0 - i
    p = v * (1 - s)
    q = v * (1 - f * s)
    t = v * (1 - (1 - f) * s)
    i = (i.astype(int) % 6)
    out = np.zeros_like(rgb)
    for ch in range(3):
        base = np.select(
            [i == 0, i == 1, i == 2, i == 3, i == 4, i == 5],
            [v, q, p, p, t, v],
            default=v,
        )
        alt = np.select(
            [i == 0, i == 1, i == 2, i == 3, i == 4, i == 5],
            [t, v, v, q, p, p],
            default=v,
        )
        # value channel is v; mix per sector
        lo = np.select(
            [i == 0, i == 1, i == 2, i == 3, i == 4, i == 5],
            [v, p, p, p, p, v],
            default=v,
        )
        mid = np.select(
            [i == 0, i == 1, i == 2, i == 3, i == 4, i == 5],
            [t, v, v, q, p, p],
            default=v,
        )
        out[..., ch] = np.where(ch == 0, lo, lo)  # placeholder, replaced below
    # simpler: use the standard sector formulas per channel
    r = np.select(
        [i == 0, i == 1, i == 2, i == 3, i == 4, i == 5],
        [v, q, p, p, t, v],
        default=v,
    )
    g = np.select(
        [i == 0, i == 1, i == 2, i == 3, i == 4, i == 5],
        [t, v, v, q, p, p],
        default=v,
    )
    b = np.select(
        [i == 0, i == 1, i == 2, i == 3, i == 4, i == 5],
        [p, p, t, v, v, q],
        default=p,
    )
    out[..., 0] = r
    out[..., 1] = g
    out[..., 2] = b
    return out


def remap(path_in, path_out, rules):
    arr = rgba(path_in)
    rgb = arr[..., :3]
    h, s, v = to_hsv(rgb)
    hd = h * 360.0
    for rule in rules:
        m = rule['mask'](hd, s, v)
        if not m.any():
            print(f'  !! rule matched nothing in {path_in}: {rule["name"]}')
            continue
        nh = np.where(m, rule['h'](hd, s, v) / 360.0, h)
        ns = np.where(m, rule['s'](s, v), s)
        nv = np.where(m, rule['v'](s, v), v)
        new = from_hsv(nh, ns, nv, rgb)
        rgb = np.where(m[..., None], new, rgb)
        print(f'  {rule["name"]}: {int(m.sum())} px')
    arr[..., :3] = rgb
    save(arr, path_out)
    print(f'wrote {path_out}')


D = np.pi / 180

# --- ember champion: skater-masculine, all cool hues -> warm -------------
remap(
    f'{SRC}/protagonists/Skins/skater-masculine.png',
    f'{SRC}/protagonists/Skins/skater-warm.png',
    [
        {
            'name': 'cool->warm',
            'mask': lambda h, s, v: (h >= 130) & (h <= 270) & (s > 0.04),
            'h': lambda h, s, v: np.where(s > 0.35, 22.0, 25.0),
            's': lambda s, v: np.where(s > 0.35, 0.72, s * 0.55),
            'v': lambda s, v: v,
        },
    ],
)

# --- tide champion: adventurer, shirt greener-cyan, pants tan->indigo ---
remap(
    f'{SRC}/protagonists/Skins/adventurer-teal.png',
    f'{SRC}/protagonists/Skins/adventurer-camp.png',
    [
        {
            'name': 'shirt teal->cyan-blue',
            'mask': lambda h, s, v: (h >= 150) & (h <= 190) & (s > 0.2),
            'h': lambda h, s, v: np.full_like(h, 202.0),
            's': lambda s, v: np.full_like(s, 0.55),
            'v': lambda s, v: v,
        },
        {
            'name': 'pants tan->indigo',
            'mask': lambda h, s, v: (h >= 20) & (h <= 45) & (s > 0.3) & (v > 0.42),
            'h': lambda h, s, v: np.full_like(h, 222.0),
            's': lambda s, v: np.full_like(s, 0.55),
            'v': lambda s, v: v * 0.78,
        },
    ],
)

# --- ember-b: criminal green shirt -> amber orange ------------------------
remap(
    f'{SRC}/protagonists/Skins/criminal-masculine.png',
    f'{SRC}/protagonists/Skins/criminal-ember.png',
    [
        {
            'name': 'green->amber',
            'mask': lambda h, s, v: (h >= 130) & (h <= 200) & (s > 0.3),
            'h': lambda h, s, v: np.full_like(h, 26.0),
            's': lambda s, v: np.full_like(s, 0.78),
            'v': lambda s, v: np.minimum(v * 1.25, 0.85),
        },
    ],
)

# --- tide-b: skater-feminine red jacket -> tide cyan ----------------------
remap(
    f'{SRC}/protagonists/Skins/skater-feminine.png',
    f'{SRC}/protagonists/Skins/skater-tide.png',
    [
        {
            'name': 'red->cyan',
            'mask': lambda h, s, v: ((h <= 8) | (h >= 350)) & (s > 0.7),
            'h': lambda h, s, v: np.full_like(h, 190.0),
            's': lambda s, v: np.full_like(s, 0.62),
            'v': lambda s, v: v,
        },
    ],
)

# --- ember-d: survivorFemaleA blue jeans -> warm dark brown ---------------
remap(
    f'{SRC}/protagonists/Skins/../../survivors/Skins/survivorFemaleA.png',
    f'{SRC}/survivors/Skins/survivorFemale-ember.png',
    [
        {
            'name': 'jeans blue->brown',
            'mask': lambda h, s, v: (h >= 190) & (h <= 235) & (s > 0.3),
            'h': lambda h, s, v: np.full_like(h, 22.0),
            's': lambda s, v: np.full_like(s, 0.5),
            'v': lambda s, v: v * 0.6,
        },
    ],
)

print('DONE')