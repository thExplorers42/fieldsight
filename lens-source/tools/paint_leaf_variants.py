"""Paint Leaf Scout's leaf textures from one CC0 leaf scan (ambientCG Leaf001).

Run with Blender's Python (it ships numpy):
  Blender -b --python tools/paint_leaf_variants.py -- <Leaf001 dir> <out dir>

Outputs RGBA PNGs (alpha from the scan's opacity map):
  leaf_row.png        both scanned leaves, brightened, for the row's foliage cards
  leaf_healthy.png    left leaf only (512x1024), the healthy reference and healthy targets
  leaf_spots.png      same leaf with synthetic leaf-spot lesions (tan centre, dark ring, yellow halo)
  leaf_yellowing.png  same leaf with synthetic interveinal yellowing (veins stay green)

Symptoms are painted procedurally and labelled "synthetic sample" in the Lens. They
illustrate what a grower might notice; they are not a diagnostic reference.
"""
import sys
from pathlib import Path

import bpy
import numpy as np

argv = sys.argv[sys.argv.index("--") + 1:]
src, out = Path(argv[0]), Path(argv[1])
out.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(7)


def load(path):
    img = bpy.data.images.load(str(path))
    w, h = img.size
    px = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(px)
    return px.reshape(h, w, 4)  # row 0 = bottom (Blender convention)


def save(arr, path):
    h, w, _ = arr.shape
    img = bpy.data.images.new(path.stem, w, h, alpha=True)
    img.pixels.foreach_set(np.clip(arr, 0, 1).astype(np.float32).ravel())
    img.filepath_raw = str(path)
    img.file_format = "PNG"
    img.save()


def blur(a, r):
    """Separable box blur (applied twice, close to a Gaussian)."""
    for _ in range(2):
        for axis in (0, 1):
            c = np.cumsum(np.pad(a, [(r + 1, r) if i == axis else (0, 0) for i in range(a.ndim)], mode="edge"), axis=axis)
            hi = np.take(c, range(2 * r + 1, c.shape[axis]), axis=axis)
            lo = np.take(c, range(0, c.shape[axis] - 2 * r - 1), axis=axis)
            a = (hi - lo) / (2 * r + 1)
    return a


def smooth_noise(h, w, cells, seed):
    g = np.random.default_rng(seed).random((cells + 1, cells + 1))
    ys, xs = np.linspace(0, cells, h), np.linspace(0, cells, w)
    y0, x0 = np.floor(ys).astype(int).clip(0, cells - 1), np.floor(xs).astype(int).clip(0, cells - 1)
    fy, fx = (ys - y0)[:, None], (xs - x0)[None, :]
    fy, fx = fy * fy * (3 - 2 * fy), fx * fx * (3 - 2 * fx)
    a, b = g[y0][:, x0], g[y0][:, x0 + 1]
    c, d = g[y0 + 1][:, x0], g[y0 + 1][:, x0 + 1]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


color = load(src / "Leaf001_1K-PNG_Color.png")
opacity = load(src / "Leaf001_1K-PNG_Opacity.png")[..., 0]
rgb = color[..., :3]
# The additive SPECS display drops dark values: lift the foliage a little.
rgb = np.clip(rgb * 1.12 + 0.03, 0, 1)

row = np.dstack([rgb, opacity])
save(row, out / "leaf_row.png")

# Left leaf only: a single-leaf texture for the leaves under scrutiny.
leaf = row[:, :512].copy()
h, w = leaf.shape[:2]
alpha = leaf[..., 3]
save(leaf, out / "leaf_healthy.png")

# ---- leaf spot: scattered round lesions with a tan centre, darker ring and a yellow halo
spots = leaf.copy()
yy, xx = np.mgrid[0:h, 0:w]
interior = blur(alpha, 18)
cand = np.argwhere((interior > 0.97) & (yy > h * 0.18) & (yy < h * 0.86))
centres = []
while len(centres) < 9:
    y, x = cand[rng.integers(len(cand))]
    if all((y - cy) ** 2 + (x - cx) ** 2 > 70 ** 2 for cy, cx in centres):
        centres.append((y, x))
wobble = smooth_noise(h, w, 40, 3)
for i, (cy, cx) in enumerate(centres):
    r = rng.uniform(13, 24)
    d = np.sqrt((yy - cy) ** 2 + (xx - cx) ** 2) / r + (wobble - 0.5) * 0.35
    halo = np.clip(1.0 - (d - 1.0) / 1.1, 0, 1) * (d > 0.9)
    ring = np.exp(-((d - 0.92) / 0.12) ** 2)
    core = np.clip((1.0 - d) / 0.25, 0, 1)
    yellow = np.array([0.93, 0.86, 0.36])
    tan = np.array([0.66, 0.48, 0.26]) + (rng.random() - 0.5) * 0.06
    brown = np.array([0.42, 0.27, 0.14])
    c = spots[..., :3]
    c[:] = c * (1 - 0.75 * halo[..., None]) + yellow * 0.75 * halo[..., None]
    c[:] = c * (1 - core[..., None]) + tan * core[..., None]
    c[:] = c * (1 - 0.8 * ring[..., None]) + brown * 0.8 * ring[..., None]
save(spots, out / "leaf_spots.png")

# ---- interveinal yellowing: tissue between veins turns yellow, veins stay green
yel = leaf.copy()
lum = yel[..., :3] @ np.array([0.3, 0.59, 0.11])
veins = np.clip(blur(np.clip((lum - blur(lum, 6)) * 14.0, 0, 1), 2) * 1.8, 0, 1)  # veins are lighter than the blade
midrib = np.exp(-((xx - w * 0.5) / (w * 0.07)) ** 2)        # the midrib band stays greenest
margin = 1.0 - np.clip(blur(alpha, 60) * 1.15, 0, 1)        # stronger toward the leaf edge
tipward = np.clip((yy / h - 0.25) / 0.6, 0, 1)              # and toward the tip
patch = smooth_noise(h, w, 6, 11)
mottle = smooth_noise(h, w, 28, 12)
amount = 0.3 + 1.0 * margin + 0.35 * tipward + 0.5 * (patch - 0.5) + 0.35 * (mottle - 0.5)
amount = np.clip(amount, 0, 0.93) * (1 - 0.8 * veins) * (1 - 0.55 * midrib)
target = np.array([0.95, 0.87, 0.34]) * (0.85 + 0.3 * lum[..., None])
yel[..., :3] = yel[..., :3] * (1 - amount[..., None]) + target * amount[..., None]
save(yel, out / "leaf_yellowing.png")
print("painted", sorted(p.name for p in out.glob("leaf_*.png")))
